// Checks the skill codex-task with the shared rules of skills, and against the adapter that it sends the reader to: the
// default base, the word the prompt file needs and the exit codes are still what the skill says.
// Usage: node tooling/claude/project/skills/codex-task/check.mjs
// It does not judge the advice; the trial runs do that.
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

/** What is wrong with this text of the skill, given this text of the adapter. */
export function faults(skill, adapter) {
  const found = [];
  if (/^disable-model-invocation:/m.test(skill)) found.push('it is closed to Claude; it must be quiet, not closed');
  if (/\bcodex exec +-/.test(skill)) found.push('it gives a command that calls Codex without the adapter');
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
  'a command without the base': faults(skill.replace(' <base-ref>', ''), adapter),
  'another default base': faults(skill, adapter.replace(':-origin/main}', ':-origin/next}')),
  'a missing exit code': faults(skill.replaceAll('Exit 124', 'Late'), adapter),
};
for (const [label, list] of Object.entries(broken)) if (list.length <= found.length) found.push(`a broken text passed (${label})`);
for (const fault of found) console.log(`FAILED codex-task: ${fault}`);
if (found.length) process.exitCode = 1;
