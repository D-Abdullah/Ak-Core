// Runs the shared skill check on ak-accessibility. The skill speaks of a copied project, so each path it names must
// exist in the skeleton, the tree or the design system, and what it says about the starter page must still be true.
// The shared rules are in ../ak/check.mjs. Usage: node tooling/claude/project/skills/ak-accessibility/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const has = (path) => existsSync(new URL(path, repo));

// A file that the project makes, the folders of the design system, the example where the copy puts it.
for (const path of ['scripts/app/access.test.mjs', 'design/ak-default/', 'design/ak-default/qa/', 'docs/00-ak-core/page-example/', 'infra/docker/Dockerfile']) MAY_BE_MISSING.add(path);

const found = [];
const need = (path, text, why) => {
  if (!has(path) || (text && !read(path).includes(text))) found.push(why);
};
need('design/ak-default/qa/package.json', '"axe-core": "4.10.3"', 'the design system pins another axe: the skill names 4.10.3');
need('design/ak-default/qa/package-lock.json', 'node_modules/axe-core', 'the lock file of the runner has no axe');
need('tooling/copy/skeleton/scripts/app/flow-test.sh', '', 'flow-test.sh is gone');
need('tooling/copy/skeleton/infra/docker/Dockerfile', ' AS page-test', 'no page-test stage');
need('tooling/copy/skeleton/infra/docker/compose.local.yml', '\n  lock:', 'no lock service');
need('tooling/copy/skeleton/apps/web/src/index.html', '<base href="/"', 'the skeleton has no base address now: the skip link text is out of date');
need('tooling/copy/skeleton/apps/web/src/app/app.ts', "'language'", 'the language is stored under another key: the test sets it');
for (const hook of ['.ak-empty', '.ak-list__item', 'button[type=submit]', '#label']) {
  const html = read('tooling/copy/skeleton/apps/web/src/app/app.html');
  const word = hook.replace(/^button\[type=submit\]$/, 'type="submit"').replace(/^#label$/, 'id="label"').replace(/^\./, '');
  if (!html.includes(word)) found.push(`the starter page has no ${hook}: the test waits for it`);
}
need('tooling/copy/page-example/files/apps/web/src/app/requests/requests-page.html', 'ak-skip-link', 'the page example has no skip link now');

run('ak-accessibility');
for (const p of found) console.log(`FAILED ak-accessibility: ${p}`);
if (found.length) process.exitCode = 1;
