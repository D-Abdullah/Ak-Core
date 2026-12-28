// Runs the shared skill check on ak-web-performance. The skill speaks of a copied project, so each path of the
// application it names must exist in the skeleton, and what it says about the skeleton must still be true.
// The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-web-performance/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

const HERE = ['apps/web/src/app/recorder.ts', 'infra/caddy/Caddyfile.local', 'apps/web/angular.json'];
for (const path of HERE) MAY_BE_MISSING.add(path);
MAY_BE_MISSING.add('apps/web/public/'); // the project makes it

const found = HERE.filter((path) => !existsSync(new URL(`tooling/copy/skeleton/${path}`, repo))).map((path) => `not in the skeleton: ${path}`);
const angular = read('tooling/copy/skeleton/apps/web/angular.json');
if (angular.includes('"budgets"')) found.push('the skeleton has budgets now: the skill says it has none');
if (angular.includes('"assets"')) found.push('the skeleton copies public files now: the skill says it does not');
if (/^\s*encode\b/m.test(read('tooling/copy/skeleton/infra/caddy/Caddyfile.local'))) found.push('the skeleton compresses now: the skill says it does not');
if (!/LCP: 4000, CLS: 0\.25, INP: 500/.test(read('tooling/copy/skeleton/apps/web/src/app/recorder.ts'))) found.push('the limits of the recorder changed');
for (const pin of ['lighthouse-ci', 'chrome-devtools-mcp']) if (!existsSync(new URL(`tooling/tools/trials/${pin}.md`, repo))) found.push(`no trial record of ${pin}`);

run('ak-web-performance');
for (const p of found) console.log(`FAILED ak-web-performance: ${p}`);
if (found.length) process.exitCode = 1;
