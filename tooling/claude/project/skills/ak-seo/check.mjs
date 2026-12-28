// Runs the shared skill check on ak-seo. The skill speaks of a copied project, so each path of the application it
// names must exist in the skeleton, and what it says about the skeleton must still be true.
// The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-seo/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

const HERE = ['apps/web/angular.json', 'scripts/app/flow-test.sh'];
for (const path of HERE) MAY_BE_MISSING.add(path);
// A folder that the project makes, the example where the copy puts it, and a media type that looks like a path.
MAY_BE_MISSING.add('apps/web/public/').add('docs/00-ak-core/page-example/').add('application/ld+json');

const found = HERE.filter((path) => !existsSync(new URL(`tooling/copy/skeleton/${path}`, repo))).map((path) => `not in the skeleton: ${path}`);
if (!existsSync(new URL('tooling/copy/page-example/README.md', repo))) found.push('the page example is gone');
if (read('tooling/copy/skeleton/apps/web/angular.json').includes('"assets"')) found.push('the skeleton copies public files now: the skill says it does not');
if (/name="description"/.test(read('tooling/copy/skeleton/apps/web/src/index.html'))) found.push('the skeleton has a meta description now: the skill says it has none');
const caddy = read('tooling/copy/skeleton/infra/caddy/Caddyfile.local');
if (!caddy.includes('try_files {path} /index.html')) found.push('the skeleton answers a missing address differently now');

run('ak-seo');
for (const p of found) console.log(`FAILED ak-seo: ${p}`);
if (found.length) process.exitCode = 1;
