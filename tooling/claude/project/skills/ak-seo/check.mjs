// Runs the shared skill check on ak-seo. The skill speaks of a copied project, so each path of the application it
// names must exist in the skeleton, and what it says about the skeleton must still be true.
// The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-seo/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

const HERE = ['apps/web/angular.json', 'scripts/app/flow-test.sh', 'infra/caddy/404.html', 'infra/caddy/404.en.html', 'infra/caddy/web-test.sh'];
for (const path of HERE) MAY_BE_MISSING.add(path);
// A folder that the project makes, the example where the copy puts it, and a media type that looks like a path.
MAY_BE_MISSING.add('apps/web/public/').add('docs/00-ak-core/page-example/').add('application/ld+json');

/** What the skill says about the two files of the skeleton that a change would make untrue. Comments do not count. */
const drift = (index, caddy) => {
  const found = [];
  const html = index.replace(/<!--[\s\S]*?-->/g, '');
  if (/<meta\b[^>]*\bname\s*=\s*["']?description\b/i.test(html)) found.push('the skeleton has a meta description now: the skill says it has none');
  const active = caddy.replace(/(^|\s)#.*$/gm, '$1');
  if (!/\bstatus 404\b/.test(active)) found.push('the skeleton no longer answers a missing address with 404');
  if (/\btry_files\b.*\s\/index(\.csr)?\.html/.test(active)) found.push('the skeleton answers a missing address with a page of the application again');
  if (/^\s*handle_errors\b/m.test(active)) found.push('the skeleton has an error route now: the skill says not to');
  if (!/^\s*#\s*@client path /m.test(caddy)) found.push('the skeleton has no commented @client block: the skill says it has one');
  return found;
};

const index = read('tooling/copy/skeleton/apps/web/src/index.html');
const caddy = read('tooling/copy/skeleton/infra/caddy/Caddyfile.local');
const found = HERE.filter((path) => !existsSync(new URL(`tooling/copy/skeleton/${path}`, repo))).map((path) => `not in the skeleton: ${path}`);
if (!existsSync(new URL('tooling/copy/page-example/README.md', repo))) found.push('the page example is gone');
if (read('tooling/copy/skeleton/apps/web/angular.json').includes('"assets"')) found.push('the skeleton copies public files now: the skill says ng build does not');
// The 404 pages of the skeleton come first, so that a page of the project with the same name wins.
const copies = (docker) => /^COPY infra\/caddy\/404\.html infra\/caddy\/404\.en\.html \/srv\/\nCOPY --from=build \/repo\/apps\/web\/public\/ \/srv\/$/m.test(docker);
const docker = read('tooling/copy/skeleton/infra/docker/Dockerfile');
if (!copies(docker)) found.push('the web image does not copy the 404 pages and then apps/web/public/: the skill says it does');
if (copies(docker.replace(/^(COPY infra\/caddy\/404\.html.*\n)(COPY --from=build .*\n)/m, '$2$1'))) found.push('a changed skeleton passed (the 404 pages win over the project)');
if (copies(docker.replace(/^COPY infra\/caddy\/404\.html.*\n/m, ''))) found.push('a changed skeleton passed (no 404 pages in the image)');
found.push(...drift(index, caddy));
// Each changed skeleton must be noticed.
const broken = {
  'a description in single quotes': drift(index.replace('</head>', "<meta name='description' content='Home'></head>"), caddy),
  'the 404 status commented out': drift(index, caddy.replace(/status 404/g, '# status 404')),
  'a fallback to the home page': drift(index, caddy.replace('try_files {path} {path}/index.html\n\t\tfile_server', 'try_files {path} /index.html\n\t\tfile_server')),
  'an error route': drift(index, caddy.replace('\thandle /api/* {', '\thandle_errors 404 {\n\t}\n\thandle /api/* {')),
  'no @client block': drift(index, caddy.replace('@client path ', '@other path ')),
};
for (const [label, noticed] of Object.entries(broken)) if (noticed.length <= drift(index, caddy).length) found.push(`a changed skeleton passed (${label})`);

run('ak-seo');
for (const p of found) console.log(`FAILED ak-seo: ${p}`);
if (found.length) process.exitCode = 1;
