// Runs the shared skill check on ak-tests. The skill speaks of a copied project, so each path it names must exist
// in the skeleton or the tree, and the traps it warns of must still be true. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-tests/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const has = (path) => existsSync(new URL(path, repo));
const skeleton = 'tooling/copy/skeleton/';

const HERE = [
  'libs/', 'apps/web/src', 'apps/README.md', 'scripts/app/', 'scripts/app/flow-test.sh', 'scripts/app/outage-test.sh',
  'scripts/app/border-test.mjs', 'scripts/app/page.test.mjs', 'libs/domain/ping/src/ping.testkit.ts', 'infra/docker/Dockerfile',
];
// Also: names that are parts of a path, a package, and files that stand elsewhere here.
for (const path of [...HERE, 'contracts/ping', 'domain/ping', 'dist/', 'src/…ts', '@playwright/test', 'tooling/patterns/README.md', '.github/workflows/ci.yml']) MAY_BE_MISSING.add(path);

const found = HERE.filter((path) => !has(`${skeleton}${path}`)).map((path) => `not in the skeleton: ${path}`);
if (!has('tooling/copy/skeleton-patterns/README.md')) found.push('the copy has no tooling/patterns/README.md');
if (!/include: \['\{apps,libs\}\/\*\*\/dist\/\*\*\/\*\.test\.js'\]/.test(read(`${skeleton}vitest.config.mjs`))) found.push('Vitest no longer runs the compiled files');
if (!/CMD \["node", "--test", "--test-reporter=spec", "scripts\/app\/page\.test\.mjs"\]/.test(read(`${skeleton}infra/docker/Dockerfile`))) found.push('the page-test image starts other files now');
const root = read(`${skeleton}package.json`);
for (const pin of ['"vitest": "5.1.2"', '"playwright": "1.66.1"']) if (!root.includes(pin)) found.push(`another version: the skill names ${pin}`);
if (/coverage|@playwright\/test/.test(root)) found.push('the skeleton has a coverage tool or the Playwright runner now');
const workflow = 'tooling/copy/tree/.github/workflows/ci.yml';
if (!has(workflow) || !read(workflow).includes('docker compose run --rm --build tools')) found.push('ci.yml of a new project is gone or no longer runs the tests');
if (has(workflow) && /flow-test|outage-test|page-test/.test(read(workflow))) found.push('ci.yml starts the application now; the skill says it does not');
if (has(`${skeleton}scripts/app/pictures`)) found.push('the skeleton has stored pictures now');
if (!read(`${skeleton}apps/README.md`).includes('## A test that fails sometimes')) found.push('apps/README.md lost the loop for a flaky test');

run('ak-tests');
for (const p of found) console.log(`FAILED ak-tests: ${p}`);
if (found.length) process.exitCode = 1;
