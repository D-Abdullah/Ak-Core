// Runs the shared skill check on ak-backend. The skill speaks of a copied project, so each path it names must exist
// where this repository keeps that part of a copy, what it states about the skeleton must be read from the code, and
// the examples that need no package, and the timetable, run here in plain Node with stand-ins. The NestJS, database
// and queue libraries themselves are not run. Planted faults must each be refused.
// The `ts` examples are run as code, by design: a change of one of them is reviewed as code.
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
const PLATFORM = `${SKELETON}libs/kernel/backend/platform/`;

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
    'apps/worker/src/worker.module.ts',
    'apps/worker/src/settings-registry.ts',
    'apps/worker/package.json',
    'apps/worker/tsconfig.json',
    'libs/contracts/platform/src/catalogue.ts',
    'libs/contracts/platform/src/index.ts',
    'infra/docker/compose.local.yml',
    'eslint.config.mjs',
  ].map((path) => [path, `${SKELETON}${path}`]),
);
HERE['docs/standards/templates/module.md'] = 'tooling/copy/tree/docs/standards/templates/module.md';
HERE['libs/kernel/backend/platform/src/timetable.ts'] = `${PLATFORM}src`; // the file that a project adds
for (const path of Object.keys(HERE)) MAY_BE_MISSING.add(path);
// Names of packages and of kinds of folders, which are not paths of the project.
for (const name of ['@nestjs/common', '@nestjs/core', 'adapters/', 'libs/kernel/']) MAY_BE_MISSING.add(name);
// The module that the reader makes, and the files of it and of the platform that the pages name.
for (const path of ['libs/contracts/notes/', 'libs/domain/notes/', 'src/index.ts', 'jobs.ts', 'index.ts', 'platform.module.ts', 'for-each-tenant.ts', 'tooling/debug-kit/alerts.mjs', 'errors.mjs']) {
  MAY_BE_MISSING.add(path);
}

const PAGES = [
  'bullmq-job-engineering', 'nestjs-background-workers', 'nestjs-guards-and-policies', 'nestjs-module-architecture',
  'nestjs-rest-api-engineering', 'nestjs-validation-and-errors', 'nodejs-runtime-engineering', 'redis-cache-design',
  'typescript-strict-engineering', 'valkey-redis-operations',
].map((name) => `${OWN}references/${name}.md`);
const WORKERS = `${OWN}references/nestjs-background-workers.md`;

const SOURCES = [
  `${PLATFORM}src/database.ts`,
  `${PLATFORM}src/http.ts`,
  `${PLATFORM}src/jobs.ts`,
  `${PLATFORM}src/refused.ts`,
  `${SKELETON}libs/contracts/platform/src/index.ts`,
  `${SKELETON}apps/worker/src/main.ts`,
  `${SKELETON}apps/worker/src/worker.module.ts`,
  `${SKELETON}apps/worker/src/settings-registry.ts`,
  `${SKELETON}tooling/eslint/providers.mjs`,
  `${SKELETON}infra/docker/compose.local.yml`,
  `${OWN}SKILL.md`,
  ...PAGES,
];

/** What the skill says about the skeleton, read from the code. A string is looked for, a pattern is matched. */
const FACTS = [
  [`${PLATFORM}src/database.ts`, 'const TIMEOUT_MS = 5000;'],
  [`${PLATFORM}src/database.ts`, 'max: 10'],
  [`${PLATFORM}src/http.ts`, "const BODY_LIMIT = '16kb';"],
  // A line that runs, not one that was commented out.
  [`${PLATFORM}src/http.ts`, /^\s*app\.useGlobalPipes\(new StandardSchemaValidationPipe\(\{ transform: true \}\)\);$/m],
  [`${PLATFORM}src/jobs.ts`, 'attempts: 10, delayMs: 1000'],
  [`${PLATFORM}src/jobs.ts`, 'port: Number(url.port || 6379)'],
  [`${PLATFORM}src/jobs.ts`, 'function connectionOf(valkeyUrl: string)'],
  [`${PLATFORM}src/refused.ts`, /^\s*status = 409,$/m],
  [`${SKELETON}libs/contracts/platform/src/index.ts`, /problemSchema = z\.object\(\{[^}]*^\s*code: z\.string\(\),$/m],
  [`${SKELETON}apps/worker/src/worker.module.ts`, 'PlatformModule.forRoot(dataSource, REGISTRY)'],
  // The worker's list imports each module with a setting, so a module without a job needs the package there too.
  [`${SKELETON}apps/worker/src/settings-registry.ts`, "from '@app/ping';"],
  [`${OWN}SKILL.md`, '| `apps/worker/package.json`, `apps/worker/tsconfig.json` | with a job, a switch or a number'],
  [`${SKELETON}apps/worker/src/main.ts`, 'z.url({ protocol: /^redis$/ })'],
  [`${SKELETON}tooling/eslint/providers.mjs`, "new Set(['@nestjs/common', '@nestjs/core', 'reflect-metadata', 'typeorm', 'zod', 'node:crypto'])"],
  [`${SKELETON}infra/docker/compose.local.yml`, 'image: valkey/valkey:9.2.2-'],
  [`${SKELETON}infra/docker/compose.local.yml`, '["valkey-server", "--appendonly", "yes", "--maxmemory-policy", "noeviction"]'],
];

const blocks = (text) => [...text.matchAll(/```ts\n([\s\S]*?)```/g)].map((one) => one[1]);

/** The one block that carries the mark. None or two are an error: the check never picks the first. */
function block(text, marker) {
  const found = blocks(text).filter((code) => code.includes(marker));
  if (found.length !== 1) throw new Error(`${found.length} examples carry ${marker}`);
  return found[0];
}

const STUBS = {
  platform: `import { AsyncLocalStorage } from 'node:async_hooks';
export const storage = new AsyncLocalStorage();
export const logged = [];
export const runInContext = (context, work) => storage.run(context, work);
export const log = { error: (fields, event) => logged.push({ ...fields, event, ...storage.getStore() }) };
export const newTraceId = () => Math.random().toString(16).slice(2);
export const RETRY = { attempts: 10, delayMs: 1000, jitter: 0.2 };
export const connectionOf = () => ({});
`,
  bullmq: `export const stored = new Map();
export const calls = [];
export class Queue {
  constructor(name) { this.name = name; }
  on() {}
  async getJobScheduler(id) { return stored.get(id); }
  async upsertJobScheduler(id, repeat, template) { calls.push(id); stored.set(id, { ...repeat, template: { opts: structuredClone(template.opts) } }); }
  async close() {}
}
export class Worker {
  on() {}
  async close() {}
}
`,
};

/** Runs the examples as a reader copies them, with stand-ins. */
async function examples(text, found) {
  const folder = mkdtempSync(join(tmpdir(), 'ak-backend-'));
  for (const [name, code] of Object.entries(STUBS)) writeFileSync(join(folder, `${name}.mjs`), code);
  const load = async (file, marker) => {
    const code = stripTypeScriptTypes(block(text[file], marker))
      .replace(/from '(@app\/contracts-platform|@app\/platform|\.\/jobs\.js|\.\/log\.js)'/g, "from './platform.mjs'")
      .replace("from 'bullmq'", "from './bullmq.mjs'");
    const path = join(folder, `${marker.replace(/\W/g, '')}.mjs`);
    writeFileSync(path, code);
    return import(pathToFileURL(path).href);
  };
  const expect = (ok, what) => {
    if (!ok) found.push(`an example is wrong: ${what}`);
  };
  const rejects = (work) => Promise.resolve().then(work).then(() => false, () => true);

  try {
    const stubs = await import(pathToFileURL(join(folder, 'platform.mjs')).href);

    const { forEachTenant } = await load(WORKERS, 'function forEachTenant');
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

    const queue = await import(pathToFileURL(join(folder, 'bullmq.mjs')).href);
    const { startTimetable } = await load(WORKERS, 'function startTimetable');
    const start = async (pattern, tz) => (await startTimetable({ valkeyUrl: 'redis://x', queuePrefix: 'p' }, { id: 'n', pattern, tz }, async () => {}))();
    await start('0 15 2 * * *', 'UTC');
    await start('0 15 2 * * *', 'UTC');
    expect(queue.calls.length === 1, 'an unchanged timetable is written once, not at every start');
    await start('0 15 3 * * *', 'UTC');
    await start('0 15 3 * * *', 'Europe/London');
    expect(queue.calls.length === 3, 'a changed pattern or zone is written');

    const { cached, cacheKey } = await load(`${OWN}references/redis-cache-design.md`, 'function cached');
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

    const { holdText } = await load(`${OWN}references/typescript-strict-engineering.md`, 'function holdText');
    expect(holdText('paid') === 'sold', 'a known state');
    expect(await rejects(() => holdText('lost')), 'an unknown state stops the run');

    const { inSlices } = await load(`${OWN}references/nodejs-runtime-engineering.md`, 'function inSlices');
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
}

/** Every problem of these texts. */
async function problemsOf(text) {
  const found = [];
  for (const [file, words] of FACTS) {
    const holds = typeof words === 'string' ? text[file].includes(words) : words.test(text[file]);
    if (!holds) found.push(`no longer true in the skeleton: ${words} in ${file}`);
  }
  if (text[`${SKELETON}infra/docker/compose.local.yml`].includes('--maxmemory"')) found.push('the skeleton now sets a maxmemory');
  for (const page of PAGES) {
    for (const code of blocks(text[page])) {
      if (/@(Body|Query)\((?!\{ schema)/.test(code)) found.push(`an example reads input without a schema: ${page}`);
      if (/pattern: '[^']*'(?!, tz: '[^']+')/.test(code)) found.push(`a timetable without a time zone: ${page}`);
    }
  }
  await examples(text, found);
  return found;
}

/** Each of these, planted in a copy of the texts, is refused. */
const DAMAGE = [
  [`${PLATFORM}src/http.ts`, '  app.useGlobalPipes(', '  // app.useGlobalPipes('],
  [`${SKELETON}libs/contracts/platform/src/index.ts`, '  code: z.string(),\n  traceId: traceIdSchema,', '  traceId: traceIdSchema,'],
  [`${PLATFORM}src/refused.ts`, 'status = 409', 'status = 422'],
  [`${OWN}references/nestjs-rest-api-engineering.md`, '@Body({ schema: createNoteSchema })', '@Body()'],
  [WORKERS, ", tz: 'UTC' }", ' }'],
  [WORKERS, 'if (stored?.pattern !== pattern', 'if (true || stored?.pattern !== pattern'],
  [`${OWN}references/redis-cache-design.md`, '=> `cache:${tenantId}:${what}:${id}`;', '=> `cache:${what}:${id}`;'],
  // A second block with the same mark.
  [WORKERS, '```ts\nimport { newTraceId }', '```ts\n// function forEachTenant\n```\n\n```ts\nimport { newTraceId }'],
];

run('ak-backend');
const text = Object.fromEntries(SOURCES.map((file) => [file, read(file)]));
const found = await problemsOf(text);
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
const versions = JSON.parse(read(`${PLATFORM}package.json`)).dependencies;
for (const [name, version] of [['@nestjs/common', '12.7.6'], ['typeorm', '1.1.4'], ['bullmq', '6.3.13'], ['zod', '4.6.7']]) {
  if (versions[name] !== version) found.push(`no longer pinned: ${name} ${version}`);
}
const clean = (await problemsOf(text)).length;
for (const [file, from, to] of DAMAGE) {
  if (!text[file].includes(from)) found.push(`a fault cannot be planted: ${from}`);
  else if ((await problemsOf({ ...text, [file]: text[file].replace(from, () => to) })).length <= clean) found.push(`a planted fault passed: ${file} with ${to}`);
}

for (const problem of found) console.log(`FAILED ak-backend: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-backend: the paths are in a copy, ${FACTS.length} facts of the skeleton hold, the examples run with stand-ins, ${DAMAGE.length} planted faults are refused`);
