// Runs the shared skill check on ak-requirements, and tries what the skill says about the tools of a copied project:
// which lines the trace reads as a requirement. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-requirements/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';
import { definedIn } from '../../../../copy/scripts/docs/lib.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

// Files and scripts of a copied project.
for (const path of ['docs/15-plan/DECISIONS.md', 'docs/04-requirements/', 'docs/01-client/README.md', 'docs/01-client/NEW-WISHES.md',
  'docs/03-product/PRD.md', 'scripts/docs/new.mjs', 'scripts/docs/check.mjs', 'scripts/docs/trace.mjs', 'scripts/report/notes.mjs']) MAY_BE_MISSING.add(path);

run('ak-requirements');
const skill = read('.claude/skills/ak-requirements/SKILL.md');
const found = [];
const table = JSON.parse(read('tooling/copy/scripts/docs/kinds.json'));
if (table.trace.requirements.join() !== 'docs/04-requirements/') found.push('the trace reads other folders than the skill says');
for (const line of ['| FR-001 | text |', '### FR-001 text', '- FR-001: text']) if (definedIn(line, table.trace.pattern) !== 'FR-001') found.push(`the trace no longer reads: ${line}`);
if (definedIn('The API has FR-001 here.', table.trace.pattern)) found.push('the trace now reads an ID in running text');
if (!read('tooling/copy/tree/docs/01-client/README.md').includes('## The client asks for something new')) found.push('the heading for a new wish is gone');
if (!existsSync(new URL('tooling/copy/scripts/report/notes.mjs', repo))) found.push('notes.mjs is gone');
for (const word of ['is never edited silently', 'A recommendation is not an answer', 'Never as their wish', 'own records or everyone', 'change-request', 'check-language.allow.json', 'waiting for a professional', 'check by hand']) {
  if (!skill.includes(word)) found.push(`the skill no longer says: ${word}`);
}
for (const p of found) console.log(`FAILED ak-requirements: ${p}`);
if (found.length) process.exitCode = 1;
