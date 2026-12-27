// Runs the shared skill check on ak-review, and checks that a batch gets its one clean-up pass before the
// review reads it. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-review/check.mjs
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

// Before the pack, or the reviewer would never see what the clean-up changed.
const noCleanUp = (text) => {
  const at = text.indexOf('clean-up pass');
  return at >= 0 && at < text.indexOf('review.mjs pack') ? [] : ['no clean-up pass before the review pack'];
};

run('ak-review');
const skill = readFileSync(new URL('SKILL.md', import.meta.url), 'utf8');
const found = noCleanUp(skill);
if (!noCleanUp(skill.replaceAll('clean-up pass', 'pass')).length) found.push('a skill without the clean-up pass passed');
for (const p of found) console.log(`FAILED ak-review: ${p}`);
if (found.length) process.exitCode = 1;
else console.log('OK ak-review: one clean-up pass stands before the review pack');
