// Runs the shared skill check on ak-backend. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, what it states about the skeleton must be read from the code, and
// the examples that need no package run here in plain Node with stand-ins. The NestJS, database and queue examples
// are not run.
// Usage: node tooling/claude/project/skills/ak-backend/check.mjs
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const SKELETON = 'tooling/copy/skeleton/';
const OWN = 'tooling/claude/project/skills/ak-backend/';

/** A path of a copied project, and where it is kept here. */
const HERE = Object.fromEntries(
  [
    'libs/domain/ping',
    'libs/domain/ping/src/stock/',
    'libs/kernel/backend/platform',
    'libs/kernel/backend/platform/README.md',
    'apps/README.md',
    'apps/api',
    'apps/worker',
    'apps/api/src/database.ts',
    'apps/api/src/api.module.ts',
    'apps/api/src/settings-registry.ts',
    'apps/api/package.json',
    'apps/api/tsconfig.json',
    'apps/worker/src/main.ts',
    'libs/contracts/platform/src/catalogue.ts',
    'libs/contracts/platform/src/index.ts',
    'infra/docker/compose.local.yml',
    'eslint.config.mjs',
  ].map((path) => [path, `${SKELETON}${path}`]),
);
HERE['docs/standards/templates/module.md'] = 'tooling/copy/tree/docs/standards/templates/module.md';
for (const path of Object.keys(HERE)) MAY_BE_MISSING.add(path);
// Names of packages and of kinds of folders, which are not paths of the project.
for (const name of ['@nestjs/common', '@nestjs/core', 'adapters/', 'libs/kernel/']) MAY_BE_MISSING.add(name);
// The module that the reader makes.
for (const path of ['libs/contracts/notes/', 'libs/domain/notes/', 'src/index.ts']) MAY_BE_MISSING.add(path);

const FILES = ['SKILL.md', ...[
  'bullmq-job-engineering', 'nestjs-background-workers', 'nestjs-guards-and-policies', 'nestjs-module-architecture',
  'nestjs-rest-api-engineering', 'nestjs-validation-and-errors', 'nodejs-runtime-engineering', 'redis-cache-design',
  'typescript-strict-engineering', 'valkey-redis-operations',
].map((name) => `references/${name}.md`)];

const found = [];
run('ak-backend');
const texts = Object.fromEntries(FILES.map((file) => [file, read(`${OWN}${file}`)]));
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);

// What the skill says about the skeleton, read from the code.
const platform = `${SKELETON}libs/kernel/backend/platform/`;
const versions = JSON.parse(read(`${platform}package.json`)).dependencies;
for (const [name, version] of [['@nestjs/common', '12.7.6'], ['typeorm', '1.1.4'], ['bullmq', '6.3.13'], ['zod', '4.6.7']]) {
  if (versions[name] !== version) found.push(`no longer pinned: ${name} ${version}`);
}
const facts = [
  [`${platform}src/database.ts`, 'const TIMEOUT_MS = 5000;'],
  [`${platform}src/database.ts`, 'max: 10'],
  [`${platform}src/http.ts`, "const BODY_LIMIT = '16kb';"],
  [`${platform}src/http.ts`, 'new StandardSchemaValidationPipe({ transform: true })'],
  [`${platform}src/jobs.ts`, 'attempts: 10, delayMs: 1000'],
  [`${platform}src/jobs.ts`, 'port: Number(url.port || 6379)'],
  [`${SKELETON}apps/worker/src/main.ts`, 'PlatformModule.forRoot(dataSource),'],
  [`${SKELETON}apps/worker/src/main.ts`, 'z.url({ protocol: /^redis$/ })'],
  [`${SKELETON}tooling/eslint/providers.mjs`, "new Set(['@nestjs/common', '@nestjs/core', 'reflect-metadata', 'typeorm', 'zod', 'node:crypto'])"],
  [`${SKELETON}infra/docker/compose.local.yml`, 'image: valkey/valkey:9.2.2-'],
  [`${SKELETON}infra/docker/compose.local.yml`, '["valkey-server", "--appendonly", "yes", "--maxmemory-policy", "noeviction"]'],
];
for (const [file, words] of facts) if (!read(file).includes(words)) found.push(`no longer true in the skeleton: ${words} in ${file}`);
if (read(`${SKELETON}infra/docker/compose.local.yml`).includes('--maxmemory"')) found.push('the skeleton now sets a maxmemory');

// The examples that need no package, as a reader copies them.
const folder = mkdtempSync(join(tmpdir(), 'ak-backend-'));
writeFileSync(
  join(folder, 'platform.mjs'),
  `import { AsyncLocalStorage } from 'node:async_hooks';
export const storage = new AsyncLocalStorage();
export const logged = [];
export const runInContext = (context, work) => storage.run(context, work);
export const log = { error: (fields, event) => logged.push({ ...fields, event, ...storage.getStore() }) };
export const newTraceId = () => Math.random().toString(16).slice(2);
`,
);
async function load(file, marker) {
  const block = [...texts[file].matchAll(/```ts\n([\s\S]*?)```/g)].map((one) => one[1]).find((code) => code.includes(marker));
  if (!block) throw new Error(`no example with ${marker} in ${file}`);
  const code = stripTypeScriptTypes(block).replace(/from '@app\/(contracts-platform|platform)'/g, "from './platform.mjs'");
  const path = join(folder, `${marker.replace(/\W/g, '')}.mjs`);
  writeFileSync(path, code);
  return import(pathToFileURL(path).href);
}
const expect = (ok, what) => {
  if (!ok) found.push(`an example is wrong: ${what}`);
};
const rejects = (work) => Promise.resolve().then(work).then(() => false, () => true);

try {
  const stubs = await import(pathToFileURL(join(folder, 'platform.mjs')).href);

  const { forEachTenant } = await load('references/nestjs-background-workers.md', 'function forEachTenant');
  const seen = [];
  await forEachTenant([], async () => seen.push('never'));
  expect(seen.length === 0, 'no tenant, no work');
  const failing = await rejects(() =>
    forEachTenant(['a', 'b', 'c'], async () => {
      const { tenantId } = stubs.storage.getStore();
      if (tenantId === 'b') throw new Error('planted');
      seen.push(tenantId);
    }),
  );
  expect(failing && seen.join() === 'a,c', 'one failing tenant does not stop the others, and the run fails');
  expect(stubs.logged.length === 1 && stubs.logged[0].tenantId === 'b', 'the failure is logged under its tenant');

  const { cached, cacheKey } = await load('references/redis-cache-design.md', 'function cached');
  const data = new Map();
  let down = false;
  const up = () => {
    if (down) throw new Error('down');
  };
  const store = {
    get: async (key) => (up(), data.get(key) ?? null),
    set: async (key, value) => (up(), void data.set(key, value)),
    delete: async (key) => (up(), void data.delete(key)),
  };
  const list = { safeParse: (value) => (Array.isArray(value) ? { success: true, data: value } : { success: false }) };
  const faults = [];
  let loads = 0;
  const ask = (tenant, answer) => cached(store, cacheKey(tenant, 'notes.list', 'all'), 30, list, async () => (loads++, answer), (error) => faults.push(error));
  // An Arabic word, written as escapes: the file itself holds English only.
  const arabic = '\u0645\u0644\u0627\u062d\u0638\u0629';
  expect((await ask('a', [arabic])).join() === arabic && (await ask('a', ['new'])).join() === arabic, 'Arabic text comes back from the store');
  expect((await ask('b', [])).length === 0 && (await ask('b', ['x'])).length === 0 && loads === 2, 'two tenants are apart, and an empty list is an answer');
  data.set(cacheKey('a', 'notes.list', 'all'), '{"old":"shape"}');
  expect((await ask('a', ['fresh'])).join() === 'fresh', 'an old shape is loaded again');
  data.set(cacheKey('a', 'notes.list', 'all'), 'not json');
  expect((await ask('a', ['fresh2'])).join() === 'fresh2' && faults.length === 1, 'a broken entry is reported and loaded again');
  down = true;
  expect((await ask('a', ['from the database'])).join() === 'from the database' && faults.length === 3, 'a store that is down changes nothing but speed');
  down = false;
  data.clear();
  expect(await rejects(() => cached(store, 'k', 30, list, async () => Promise.reject(new Error('db')), () => {})), 'a failed load is an error');
  await cached(store, 'k', 30, list, async () => undefined, () => faults.push('set'));
  expect(!data.has('k'), 'undefined is not stored');

  const { holdText } = await load('references/typescript-strict-engineering.md', 'function holdText');
  expect(holdText('paid') === 'sold', 'a known state');
  expect(await rejects(() => holdText('lost')), 'an unknown state stops the run');

  const { inSlices } = await load('references/nodejs-runtime-engineering.md', 'function inSlices');
  const slices = [];
  await inSlices([1, 2, 3, 4, 5], 2, (slice) => void slices.push(slice.join('')));
  expect(slices.join() === '12,34,5', 'slices keep every item');
  await inSlices([], 2, () => expect(false, 'no slice for no items'));
  expect(await rejects(() => inSlices([1], 0, () => {})), 'a size of 0 is refused');
  let ran = 0;
  setImmediate(() => (ran = 1));
  let between = 0;
  await inSlices([1, 2], 1, () => void (between = ran));
  expect(between === 1, 'other work runs between two slices');
} catch (error) {
  found.push(`an example does not run: ${error.message}`);
} finally {
  rmSync(folder, { recursive: true, force: true });
}

for (const problem of found) console.log(`FAILED ak-backend: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-backend: the paths are in a copy, ${facts.length} facts of the skeleton hold, 4 examples run with stand-ins`);
