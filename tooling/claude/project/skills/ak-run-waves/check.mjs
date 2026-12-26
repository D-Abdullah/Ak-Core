// Runs the shared skill check on ak-run-waves, and checks that the example task graph in the skill
// has the fields that tooling/waves/ accepts, and that the brief of a writer carries the lessons
// and the state at the end of a batch names all it has to. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-run-waves/check.mjs
import { readFileSync } from 'node:fs';
import { fieldProblems } from '../../../../waves/lib.mjs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

// The briefs folder is temporary and is made when a wave runs.
MAY_BE_MISSING.add('.claude/worktrees/');

const problems = (text) => {
  const block = /```json\n([\s\S]*?)```/.exec(text)?.[1];
  if (!block) return ['no example graph'];
  try { return JSON.parse(block).tasks.flatMap(fieldProblems); } catch (e) { return [`the example graph does not parse: ${e.message}`]; }
};

// A writer sees no conversation, so the lessons that fit its task reach it only through the brief.
const noLessons = (text) => (/^Goal: [\s\S]*?^Lessons: .*run-log\.mjs lessons[\s\S]*?^Report, /m.test(text) ? [] : ['the brief has no line for the lessons']);

// What the next session needs from the state file, and where the owner reads what waits for him.
const STATE = ['joined', 'running', 'held with reason', 'next', 'what waits for the owner', '"Waiting for the owner" in `STATUS.md`'];
const stateLine = (text) => /^\d+\. Update the state file .*$/m.exec(text)?.[0] ?? '';
const lost = (text) => STATE.filter((part) => !stateLine(text).includes(part)).map((part) => `the state at the end of a batch does not name ${part}`);

run('ak-run-waves');
const skill = readFileSync(new URL('SKILL.md', import.meta.url), 'utf8');
const found = problems(skill);
if (!problems(skill.replace('"owns"', '"own"')).length) found.push('a broken example graph passed');
found.push(...noLessons(skill));
if (!noLessons(skill.replace(/^Lessons: .*\n/m, '')).length) found.push('a brief without lessons passed');
found.push(...lost(skill));
for (const part of STATE) {
  if (!lost(skill.replace(stateLine(skill), stateLine(skill).replace(part, ''))).length) found.push(`a skill that lost "${part}" passed`);
}
for (const p of found) console.log(`FAILED ak-run-waves: ${p}`);
if (found.length) process.exitCode = 1;
else console.log('OK ak-run-waves: the example graph has valid fields, a broken one is refused, the brief carries lessons, the state keeps its parts');
