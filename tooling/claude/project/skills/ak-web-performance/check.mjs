// Runs the shared skill check on ak-web-performance. The skill speaks of a copied project, so each path of the
// application it names must exist in the skeleton, and what it says about the skeleton must still be true.
// The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-web-performance/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

const HERE = ['apps/web/src/app/recorder.ts', 'infra/caddy/Caddyfile.local', 'infra/caddy/web-test.sh', 'apps/web/angular.json'];
for (const path of HERE) MAY_BE_MISSING.add(path);
MAY_BE_MISSING.add('apps/web/public/'); // the project makes it

/** What the skill says the web server and its image do. Comments do not count. */
const serving = (caddy, docker) => {
  const active = caddy.replace(/(^|\s)#.*$/gm, '$1');
  const found = [];
  if (!/^\s*encode zstd gzip\s*$/m.test(active)) found.push('the skeleton does not compress: the skill says it does');
  if (!active.includes('header @hashed Cache-Control "public, max-age=31536000, immutable"')) found.push('the skeleton keeps no hashed file for a year: the skill says it does');
  const hashed = active.match(/^\t@hashed \{\n([\s\S]*?)^\t\}/m)?.[1] ?? '';
  if (!/^\t\tfile \{/m.test(hashed)) found.push('the skeleton marks a hashed name for a year also when no file is there');
  if (!/^COPY --from=build \/repo\/apps\/web\/public\/ \/srv\/$/m.test(docker)) found.push('the web image does not copy apps/web/public/: the skill says it does');
  return found;
};

const found = HERE.filter((path) => !existsSync(new URL(`tooling/copy/skeleton/${path}`, repo))).map((path) => `not in the skeleton: ${path}`);
const angular = read('tooling/copy/skeleton/apps/web/angular.json');
if (angular.includes('"budgets"')) found.push('the skeleton has budgets now: the skill says it has none');
if (angular.includes('"assets"')) found.push('the skeleton copies public files now: the skill says ng build does not');
const caddy = read('tooling/copy/skeleton/infra/caddy/Caddyfile.local');
const docker = read('tooling/copy/skeleton/infra/docker/Dockerfile');
found.push(...serving(caddy, docker));
// Each changed skeleton must be noticed.
const broken = {
  'compression commented out': serving(caddy.replace(/^(\s*)encode zstd gzip$/gm, '$1# encode zstd gzip'), docker),
  'no long cache': serving(caddy.replace('header @hashed Cache-Control', 'header @hashed X-Cache'), docker),
  'public files not copied': serving(caddy, docker.replace('COPY --from=build /repo/apps/web/public/ /srv/', '')),
  'a hashed name without a file': serving(caddy.replace(/\t\tfile \{\n\t\t\troot \/srv\n\t\t\}\n/, ''), docker),
};
for (const [label, noticed] of Object.entries(broken)) if (noticed.length <= serving(caddy, docker).length) found.push(`a changed skeleton passed (${label})`);
if (!/LCP: 4000, CLS: 0\.25, INP: 500/.test(read('tooling/copy/skeleton/apps/web/src/app/recorder.ts'))) found.push('the limits of the recorder changed');
for (const pin of ['lighthouse-ci', 'chrome-devtools-mcp']) if (!existsSync(new URL(`tooling/tools/trials/${pin}.md`, repo))) found.push(`no trial record of ${pin}`);

run('ak-web-performance');
for (const p of found) console.log(`FAILED ak-web-performance: ${p}`);
if (found.length) process.exitCode = 1;
