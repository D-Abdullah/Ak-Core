// Checks the skill codex-task with the shared rules of skills, and against the adapter that it sends the reader to: the
// default base, the word the prompt file needs and the exit codes are still what the skill says.
// Usage: node tooling/claude/project/skills/codex-task/check.mjs
// It does not judge the advice; the trial runs do that.
import { readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

// The adapter makes this folder of local logs at its first run.
MAY_BE_MISSING.add('ai/runs/');

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

/** What is wrong with this text of the skill, given this text of the adapter. */
export function faults(skill, adapter) {
  const found = [];
  if (/^disable-model-invocation:/m.test(skill)) found.push('it is closed to Claude; it must be quiet, not closed');
  // The command may stand only as the bare name in backticks, or before "is refused" or "is denied"; anything else
  // counts as a call, also with options before "exec". It cannot tell an order to run the bare name from a ban on it.
  const named = skill.replace(/`codex exec`|\bcodex exec(?= is (?:refused|denied)\b)/g, '');
  if (/\bcodex(?: +-{1,2}\S+(?: +(?!(?:exec|e)\b)[^\s-]\S*)?)* +(?:exec|e)\b/.test(named)) found.push('it gives a command that calls Codex without the adapter');
  if (!skill.includes('tooling/agents/run-codex-task.sh <task-id> <prompt-file> <base-ref>')) found.push('the command does not name the base');
  const base = /BASE="\$\{3:-([^}]+)\}"/.exec(adapter)?.[1];
  if (base !== 'origin/main' || !skill.includes('from the main branch of the remote')) found.push(`the default base of the adapter is no longer what the skill says (${base ?? 'not found'})`);
  const word = /grep -qiE '([a-z]+)' "\$PROMPT"/.exec(adapter)?.[1];
  if (!word || !skill.includes(`the word "${word}"`)) found.push(`the skill does not name the word the prompt file needs (${word ?? 'not found'})`);
  const codes = /Exit: ([\s\S]*?)\n#? *(?:other|set )/.exec(adapter)?.[1].match(/\b\d+(?= [a-zA-Z])/g)?.filter((c) => c !== '0') ?? [];
  if (!codes.length) found.push('the adapter no longer lists its exit codes where this check reads them');
  for (const code of codes) if (!new RegExp(`\\bexit ${code}\\b`, 'i').test(skill)) found.push(`the adapter can end with exit ${code}, and the skill does not say what then`);
  return found;
}

run('codex-task');
const skill = read('SKILL.md');
const adapter = read('../../../../agents/run-codex-task.sh');
const found = faults(skill, adapter);
// The check must be able to turn red.
const broken = {
  'a closed skill': faults(skill.replace('name: codex-task', 'name: codex-task\ndisable-model-invocation: true'), adapter),
  'a direct call': faults(`${skill}\ncodex exec -s read-only -\n`, adapter),
  'a direct call with a quoted prompt': faults(`${skill}\nRun \`codex exec "review the diff"\`.\n`, adapter),
  'a direct call in a code block': faults(`${skill}\n\`\`\`bash\ncodex exec review\n\`\`\`\n`, adapter),
  'a direct call inside a sentence': faults(`${skill}\nThen run codex exec review the diff and wait.\n`, adapter),
  'a direct call in a list': faults(`${skill}\n- codex exec review\n`, adapter),
  'a direct call after timeout': faults(`${skill}\ntimeout 60 codex exec review\n`, adapter),
  'a direct call with an option first': faults(`${skill}\nRun codex -s read-only exec "x".\n`, adapter),
  'a command without the base': faults(skill.replace(' <base-ref>', ''), adapter),
  'another default base': faults(skill, adapter.replace(':-origin/main}', ':-origin/next}')),
  'a missing exit code': faults(skill.replaceAll('Exit 124', 'Late'), adapter),
};
// Only a clean skill can be broken on purpose: beside real faults these answers would mean nothing.
if (!found.length) {
  for (const [label, list] of Object.entries(broken)) if (!list.length) found.push(`a broken text passed (${label})`);
  // A sentence that forbids the call stays allowed.
  if (faults(`${skill}\nNever run \`codex exec\` yourself: a direct codex exec is refused.\n`, adapter).length) found.push('a sentence that forbids the direct call is refused');
}
for (const fault of found) console.log(`FAILED codex-task: ${fault}`);
if (found.length) process.exitCode = 1;
