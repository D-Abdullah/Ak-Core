// Checks the skill ak-plan with the shared rules, and that the two copies of its script are one script.
// Usage: node tooling/claude/project/skills/ak-plan/check.mjs
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

run('ak-plan');
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
if (read('../../../../../.claude/skills/ak-plan/plan.mjs') !== read('plan.mjs')) {
  console.log('FAILED ak-plan: the two copies of plan.mjs differ');
  process.exitCode = 1;
}
