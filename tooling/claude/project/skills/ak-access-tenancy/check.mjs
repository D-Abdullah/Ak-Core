// Runs the shared skill check on ak-access-tenancy. The skill speaks of a copied project, so each path of the application
// that it names must exist in the skeleton or in the folder tree that the copy gets, and the tested example must still
// fit the skeleton: both differences apply, and the statements about what is missing are still true.
// The shared rules are in ../ak/check.mjs. It does not run the example; that needs a database (references/sign-in.md).
// Usage: node tooling/claude/project/skills/ak-access-tenancy/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const has = (path) => existsSync(new URL(path, repo));
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const SKELETON = 'tooling/copy/skeleton/';
const PLATFORM = `${SKELETON}libs/kernel/backend/platform/src/`;
const ASSETS = 'tooling/claude/project/skills/ak-access-tenancy/assets/';

/** Where a path of a copied project is kept here. */
const HOMES = [SKELETON, 'tooling/copy/tree/', 'tooling/copy/'];
const HERE = [
  'apps/README.md', 'apps/', 'libs/domain', 'libs/kernel', 'libs/kernel/backend/platform/README.md', 'apps/api/src/tenant-tables.test.ts',
  'docs/11-security/', 'libs/domain/ping/src/ping.tenant.test.ts', 'apps/api/src/main.ts',
];
for (const path of HERE) MAY_BE_MISSING.add(path);
MAY_BE_MISSING.add('apps/api/src/access.test.ts'); // comes with the example

/** What `references/sign-in.md` promises: every file it copies is there, and joining by hand leaves no registration out. */
function installs(guide) {
  const found = [];
  for (const [, asset] of guide.matchAll(/\bassets\/([\w.-]+)/g)) if (!has(`${ASSETS}${asset}`)) found.push(`sign-in.md names a missing file: assets/${asset}`);
  for (const word of ['{ provide: APP_GUARD, useClass: AccessGuard }', '{ provide: TenantResolver, useClass: SessionCallers }', '200 means that the guard is not registered', 'Decision of the owner, open']) {
    if (!guide.includes(word)) found.push(`sign-in.md no longer says: ${word}`);
  }
  // Every file of the difference stands in the table for joining by hand.
  for (const [, path] of read(`${ASSETS}platform.diff`).matchAll(/^--- a\/(\S+)$/gm)) {
    const name = path === 'libs/contracts/platform/src/index.ts' ? 'ERROR_TITLES' : path.split('/').at(-1);
    if (!guide.includes(name)) found.push(`sign-in.md leaves out a place: ${path}`);
  }
  return found;
}

/** The old side of a difference must stand in the skeleton word for word, or `git apply` refuses it in a new copy. */
function doesNotFit(name) {
  const found = [];
  let file = '';
  let lines = [];
  let at = 0;
  for (const line of read(`${ASSETS}${name}`).split('\n')) {
    const start = /^@@ -(\d+)/.exec(line);
    if (line.startsWith('--- a/')) {
      file = line.slice(6);
      lines = has(`${SKELETON}${file}`) ? read(`${SKELETON}${file}`).split('\n') : [];
      if (!lines.length) found.push(`${name}: not in the skeleton: ${file}`);
    } else if (start) at = Number(start[1]) - 1;
    else if (/^[ -]/.test(line) && !line.startsWith('---')) {
      if (lines.length && lines[at] !== line.slice(1)) {
        found.push(`${name} no longer fits ${file}, line ${at + 1}`);
        lines = [];
      }
      at += 1;
    }
  }
  return found;
}

const problems = (skill) => {
  const found = [];
  for (const path of HERE) if (!HOMES.some((home) => has(`${home}${path}`))) found.push(`not in the skeleton or the tree: ${path}`);
  // What the skill says about the starting application. When one of these changes, the text has to change too.
  if (has(`${PLATFORM}access.ts`) || has(`${PLATFORM}sessions.ts`)) found.push('the skeleton has sign-in now, and the skill says that it has none');
  const platform = read(`${PLATFORM}index.ts`) + read(`${PLATFORM}database.ts`);
  for (const word of ['TenantResolver', 'openTestApplication', 'currentContext', 'runInContext', 'rowRules', 'inTenant', 'tenantRows']) if (!platform.includes(word)) found.push(`the platform no longer has ${word}`);
  for (const heading of ['## 2. multi-tenant-isolation', '## 3. authentication-oidc-oauth', '## 4. authorization-rbac-abac']) if (!skill.includes(`\n${heading}\n`)) found.push(`the heading is gone: ${heading}`);
  for (const word of [
    'has no sign-in and no permissions', 'inside a company everybody may still do everything', 'The session decides the tenant, never the caller', 'Closed by default',
    'The server decides each time', 'the same for "not yours", "of another company" and "never existed"', 'allowed and refused, own tenant and other tenant', 'two separate reviewers',
    'Never `BYPASSRLS`', 'Never a `GRANT` in a migration', 'Every page has its decision too', 'not ready for real customers before step 6',
    'fails for an address without a mark or without a row', 'never stands in a path', '`changeMember` ends every session',
  ]) if (!skill.includes(word)) found.push(`the skill no longer says: ${word}`);
  return found;
};

run('ak-access-tenancy');
const skill = read('.claude/skills/ak-access-tenancy/SKILL.md');
const guide = read('.claude/skills/ak-access-tenancy/references/sign-in.md');
const found = [...problems(skill), ...doesNotFit('platform.diff'), ...doesNotFit('samples.diff'), ...installs(guide)];
const broken = {
  'promises permissions that are not there': skill.replace('has no sign-in and no permissions', 'is ready'),
  'open by default': skill.replace('Closed by default', 'Marked where needed'),
  'the tenant from the caller': skill.replace('The session decides the tenant, never the caller', 'The header names the tenant'),
  'tells that a row exists': skill.replace('the same for "not yours", "of another company" and "never existed"', 'or 403'),
  'only one direction tested': skill.replace('allowed and refused, own tenant and other tenant', 'refused'),
  'a way around the wall': skill.replace('Never `BYPASSRLS`', 'Use `BYPASSRLS`'),
  'an entry of the catalog is lost': skill.replace('## 4. authorization-rbac-abac', '## 4. Roles'),
};
for (const [label, text] of Object.entries(broken)) if (problems(text).length <= problems(skill).length) found.push(`a broken skill passed (${label})`);
for (const [label, before, after] of [
  ['the guard is not registered', '{ provide: APP_GUARD, useClass: AccessGuard }', 'the guard'],
  ['a file that is not there', 'assets/page-access.ts', 'assets/pages.ts'],
  ['a place left out', '`health.ts`', 'health'],
]) if (!installs(guide.replaceAll(before, after)).length) found.push(`a broken guide passed (${label})`);
for (const p of found) console.log(`FAILED ak-access-tenancy: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-access-tenancy: the paths and the example fit the skeleton, ${Object.keys(broken).length} broken skills are refused`);
