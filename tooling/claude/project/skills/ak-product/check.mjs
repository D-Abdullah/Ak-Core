// Runs the shared skill check on ak-product. The skill speaks of a copied project, so each place of client material
// and each script it names must be in the folder tree that the copy gets. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-product/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const has = (path) => existsSync(new URL(path, repo));

// Files of a copied project that the person or a script makes there.
for (const path of ['ai/INTAKE.md', 'docs/01-client/received/', 'docs/01-client/CLIENT-FILE.md', 'docs/02-business/README.md', 'private/', 'docs/15-plan/DECISIONS.md',
  'scripts/docs/new.mjs', 'scripts/docs/check.mjs']) MAY_BE_MISSING.add(path);

run('ak-product');
const skill = readFileSync(new URL('.claude/skills/ak-product/SKILL.md', repo), 'utf8');
const found = [];
for (const path of ['tooling/copy/tree/docs/01-client/received/README.md', 'tooling/copy/tree/private/README.md', 'tooling/copy/tree/docs/15-plan/DECISIONS.md',
  'tooling/copy/tree/docs/standards/templates/client-file.md', 'tooling/copy/scripts/docs/new.mjs', 'tooling/copy/scripts/docs/check.mjs', 'docs/standards/01-client-file.md']) {
  if (!has(path)) found.push(`gone from the copy: ${path}`);
}
for (const [, file] of skill.matchAll(/\]\((references\/[^)]+)\)/g)) if (!has(`.claude/skills/ak-product/${file}`)) found.push(`a link to a missing file: ${file}`);
for (const word of ['**The owner\'s, never yours:**', '[[OPEN:', '**Nothing is sent by you**', 'stay both', 'private/', 'lets Arabic pass in this one file', 'docs/02-business/MARKET-<code>.md', 'waiting for a professional', 'the word `assumption`']) {
  if (!skill.includes(word)) found.push(`the skill no longer says: ${word}`);
}
// The sentence about Arabic is only true while the copy gets this entry.
if (!readFileSync(new URL('tooling/copy/manifest.json', repo), 'utf8').includes('"path": "docs/01-client/CLIENT-FILE.md"')) found.push('a copy no longer lets Arabic pass in CLIENT-FILE.md');
for (const p of found) console.log(`FAILED ak-product: ${p}`);
if (found.length) process.exitCode = 1;
