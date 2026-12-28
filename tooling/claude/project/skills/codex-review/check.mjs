// Checks the skill codex-review with the shared rules of skills, and against the adapter that it sends the reader to:
// each way the adapter can end without a review is named, and the skill opens for Claude but calls Codex in no other way.
// Usage: node tooling/claude/project/skills/codex-review/check.mjs
// It does not judge the advice; the trial runs do that.
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

/** What is wrong with this text of the skill, given this text of the adapter. */
export function faults(skill, adapter) {
  const found = [];
  if (/^disable-model-invocation:/m.test(skill)) found.push('it is closed to Claude; it must be quiet, not closed');
  // A call: an argument follows (option, quoted text, variable, file), or a line of the text starts with it.
  if (/\bcodex (?:exec|e) +["'$<-]|^[ \t]*(?:\$ )?codex (?:exec|e)\b/m.test(skill)) found.push('it gives a command that calls Codex without the adapter');
  for (const words of ['tooling/agents/run-codex-review.sh pack', 'never report it as a pass', 'independent-reviewer', 'Do not wait']) {
    if (!skill.includes(words)) found.push(`it no longer says: ${words}`);
  }
  const codes = /Exit codes: ([\s\S]*?)\n# [A-Z]/.exec(adapter)?.[1].match(/\b\d+(?= [a-zA-Z])/g)?.filter((c) => c !== '0') ?? [];
  if (!codes.length) found.push('the adapter no longer lists its exit codes where this check reads them');
  for (const code of codes) if (!new RegExp(`\\bexit ${code}\\b`, 'i').test(skill)) found.push(`the adapter can end with exit ${code}, and the skill does not say what then`);
  return found;
}

run('codex-review');
const skill = read('SKILL.md');
const adapter = read('../../../../agents/run-codex-review.sh');
const found = faults(skill, adapter);
// The check must be able to turn red.
const broken = {
  'a closed skill': faults(skill.replace('name: codex-review', 'name: codex-review\ndisable-model-invocation: true'), adapter),
  'a direct call': faults(`${skill}\ncodex exec -s read-only -\n`, adapter),
  'a direct call with a quoted prompt': faults(`${skill}\nRun \`codex exec "review the diff"\`.\n`, adapter),
  'a direct call in a code block': faults(`${skill}\n\`\`\`bash\ncodex exec review\n\`\`\`\n`, adapter),
  'a missing exit code': faults(skill.replaceAll('exit 124', 'late'), adapter),
  'a new exit code of the adapter': faults(skill, adapter.replace('124 timeout.', '124 timeout; 9 other.')),
};
for (const [label, list] of Object.entries(broken)) if (list.length <= found.length) found.push(`a broken text passed (${label})`);
// A sentence that forbids the call stays allowed.
if (faults(`${skill}\nNever run \`codex exec\` yourself: a direct codex exec is refused.\n`, adapter).length > found.length) found.push('a sentence that forbids the direct call is refused');
for (const fault of found) console.log(`FAILED codex-review: ${fault}`);
if (found.length) process.exitCode = 1;
