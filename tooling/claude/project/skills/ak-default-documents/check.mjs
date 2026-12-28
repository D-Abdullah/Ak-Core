// Runs the shared skill check on ak-default-documents, and checks that what the skill says about a copied project is
// still so in the sources of the copy. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-default-documents/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const found = [];

// Files and scripts of a copied project.
for (const path of ['scripts/docs/new.mjs', 'scripts/docs/check.mjs']) MAY_BE_MISSING.add(path);

run('ak-default-documents');
for (const path of ['docs/standards/README.md', 'design/ak-default/foundations/11-document-standards.md',
  'design/ak-default/components/TemplateDocument/README.md', 'tooling/copy/scripts/docs/new.mjs']) {
  if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
}
const skill = read('.claude/skills/ak-default-documents/SKILL.md');
for (const words of ['where the skill `change-request` is there, it leads', 'current and proposed text, impact by requirement IDs', 'Only the owner decides: nothing is applied without their written yes']) {
  if (!skill.includes(words)) found.push(`the skill no longer says: ${words}`);
}
if (!read('design/ak-default/source/build.ts').includes("join('tooling', 'claude', 'project', 'skills', 'ak-default-documents')")) {
  found.push('the build of the design system no longer scans this skill for words of one domain');
}

for (const p of found) console.log(`FAILED ak-default-documents: ${p}`);
if (found.length) process.exitCode = 1;
