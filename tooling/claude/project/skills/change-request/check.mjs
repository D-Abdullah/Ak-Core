// Runs the shared skill check on change-request, and checks that what the skill says about a copied project is
// still so in the sources of the copy. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/change-request/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const found = [];

// Files and scripts of a copied project.
for (const path of ['docs/01-client/README.md', 'docs/15-plan/DECISIONS.md', 'scripts/docs/new.mjs', 'scripts/docs/check.mjs',
  'scripts/docs/trace.mjs', 'scripts/plan/check.mjs']) MAY_BE_MISSING.add(path);

run('change-request');
const decisions = read('tooling/copy/tree/docs/15-plan/DECISIONS.md');
for (const heading of ['## Approvals', '## Open questions', '## Decisions and changes']) {
  if (!decisions.includes(heading)) found.push(`DECISIONS.md of a copy lost the heading: ${heading}`);
}
if (!read('tooling/copy/tree/docs/01-client/README.md').includes('## The client asks for something new')) found.push('the heading for a new wish is gone');
if (!read('tooling/copy/scripts/plan/rules.mjs').includes('invented approval')) found.push('the plan check no longer refuses an unknown approval');
for (const path of ['tooling/copy/scripts/docs/trace.mjs', 'tooling/copy/scripts/plan/check.mjs']) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
const skill = read('.claude/skills/change-request/SKILL.md');
for (const words of ['**No clear answer**', 'nothing is applied. Ask again.', '**Refused:**', 'Nothing is applied and the approved text stays as it is. Stop.',
  'only from words that the owner really wrote', 'An agent never writes an approval that nobody gave.', 'Only after the checks passed, set `status: applied`',
  'cut the proposed text to that part, and only that is approved', 'the rest becomes a change request of its own and stays open']) {
  if (!skill.includes(words)) found.push(`the skill no longer says: ${words}`);
}

for (const p of found) console.log(`FAILED change-request: ${p}`);
if (found.length) process.exitCode = 1;
