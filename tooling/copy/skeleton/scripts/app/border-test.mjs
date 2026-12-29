// Proves that the border rule works: plants a wrong import, expects lint to refuse it with the way to fix it,
// and removes the file again. A rule that silently does nothing fails here.
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { Linter } from 'eslint';
import providers from '../../tooling/eslint/providers.mjs';

const planted = [
  // A module may not go around tenantRows, whatever it calls its connection.
  [
    'libs/domain/ping/src/planted.ts',
    "import type { DataSource } from 'typeorm';\nexport const all = (db: DataSource) => db.getRepository('pings').find();\n",
    'tenantRows',
  ],
  // A contracts library may not use the kernel.
  ['libs/contracts/ping/src/planted.ts', "export * from '@app/platform';\n", 'can only depend on libs tagged with'],
  // No library is reached by a relative path.
  ['libs/domain/ping/src/planted.ts', "export * from '../../../kernel/backend/platform/src/log.js';\n", 'cannot be imported by a relative or absolute path'],
  // The browser may not use server code.
  ['apps/web/src/planted.ts', "export * from '@app/platform';\n", 'can only depend on libs tagged with'],
];

let failed = 0;
for (const [file, source, expected] of planted) {
  writeFileSync(file, source, { flag: 'wx' });
  try {
    const lint = spawnSync('node_modules/.bin/eslint', [file], { encoding: 'utf8' });
    const output = `${lint.stdout}${lint.stderr}`;
    const passed = lint.status === 1 && output.includes(expected) && output.includes('How to fix:');
    if (!passed) failed += 1;
    process.stdout.write(`${passed ? 'refused' : 'NOT REFUSED'}: ${source.trim()} in ${file}\n${output}\n`);
  } finally {
    rmSync(file);
  }
}
process.stdout.write(`${planted.length - failed} of ${planted.length} planted imports were refused\n`);

// Ways around tenantRows. Lint must refuse every line of the first list and no line of the second.
const around = [
  "import { Repository } from 'typeorm';",
  "import type { BaseEntity as Base } from 'typeorm';",
  "import * as orm from 'typeorm';",
  "import type { TreeRepository } from 'typeorm/repository/TreeRepository.js';",
  "import { InjectRepository } from '@nestjs/typeorm';",
  "import { seedPings } from './ping.sample.js';",
  "export { Repository as Rows } from 'typeorm';",
  "export type Hidden = import('typeorm').Repository<PingRow>;",
  "export const lazy = () => import('typeorm');",
  "export const union = (db: DataSource | EntityManager) => db.query('SELECT 1');",
  "export const maybe = (m?: EntityManager) => m?.find(PingRow);",
  "export const generic = <T extends EntityManager>(m: T) => m.find(PingRow);",
  "export const both = (m: EntityManager & { extra: string }) => m.find(PingRow);",
  "export class Mine extends DataSource { all() { return this.query('SELECT 1'); } }",
  "export const mine = (db: Mine) => db.query('SELECT 1');",
  "export const renamed = ({ manager: m }: DataSource) => m.query('SELECT 1');",
  "export const taken = (m: EntityManager) => { const { find } = m; return find; };",
  "export const given = ({ query }: DataSource) => query;",
  "export const rest = ({ ...all }: DataSource) => all;",
  "export const byName = (db: DataSource, name: 'query') => db[name]('SELECT 1');",
  "export const builder = (db: DataSource) => db.createQueryBuilder();",
  // A part of a connection, and a type that only has its form, are the connection too.
  "export const picked = (db: Pick<DataSource, 'query'>) => db.query('SELECT 1');",
  "export const pickedManager = (m: Pick<EntityManager, 'find'>) => m.find(PingRow);",
  "export const pickedRows = (r: Pick<ReturnType<DataSource['getRepository']>, 'find'>) => r.find();",
  "export const omitted = (db: Omit<DataSource, 'destroy'>) => db.query('SELECT 1');",
  "export const readOnly = (db: Readonly<DataSource>) => db.query('SELECT 1');",
  "export const partial = (db: Partial<DataSource>) => db.query?.('SELECT 1');",
  "export const pickedAndTaken = ({ query }: Pick<DataSource, 'query'>) => query;",
  "interface Asks { query(sql: string): Promise<unknown> } export const asked = (db: Asks) => db.query('SELECT 1');",
  "interface Finds { find(row: typeof PingRow): Promise<PingRow[]> } export const found = (m: Finds) => m.find(PingRow);",
  "interface Adds { insert(row: object): Promise<unknown> } export const added = (r: Adds) => r.insert({});",
  "export const inPlace = (db: { query: (sql: string) => Promise<unknown> }) => db.query('SELECT 1');",
  "interface Holds { manager: Asks } export const held = (db: Holds) => db.manager.query('SELECT 1');",
  "export const byNameToo = (db: Asks, name: 'query') => db[name]('SELECT 1');",
];
const allowed = [
  "import { DataSource, EntityManager, In } from 'typeorm';",
  "import { tenantRows } from '@app/platform';",
  "import { PingRow } from './ping.entity.js';",
  "export const good = (db: DataSource) => db.transaction((m) => tenantRows(m, PingRow).find({ id: 'ASC' }, 1));",
  "export const plain = ({ manager }: DataSource) => tenantRows(manager, PingRow);",
  "export const some = In(['a']);",
  // Words that a connection has too, on things that are none.
  "export const inList = (list: string[]) => list.find((one) => one === 'a');",
  "interface Named { name: string; options: object } export const named = (one: Named) => [one.name, one.options];",
  "interface Closes { close(): Promise<void> } export const closed = (one: Closes) => one.close();",
  "interface Finder { find(text: string): string } export const looked = (one: Finder) => one.find('a').length;",
  "export const forgets = (map: Map<string, string>) => map.delete('a');",
  "export const own = (m: EntityManager) => tenantRows(m, PingRow).update({}, {});",
  "export const passes = (db: Pick<DataSource, 'transaction'>) => db.transaction((m) => tenantRows(m, PingRow).find({ id: 'ASC' }, 1));",
];
// One log format: no bare console, and no log or report with a code that the catalogue does not know.
const inWorker = (line) => `import { log } from '@app/platform';\n${line}\n`;
const loud = [
  ['libs/domain/ping/src/planted.ts', "console.log('x');\n", 'no-console'],
  ['libs/kernel/backend/platform/src/planted.ts', "// eslint-disable-next-line\nconsole.log('x');\n", 'no-console'],
  ['apps/web/src/planted.ts', "console.error('x');\n", 'no-console'],
  ['apps/worker/src/planted.ts', inWorker("log.error({ code: 'NO_SUCH_CODE' }, 'a.b');"), 'logs/known-code'],
  ['apps/worker/src/planted.ts', inWorker("log.warn({ count: 1 }, 'a.b');"), 'logs/known-code'],
  ['apps/worker/src/planted.ts', inWorker("log.error('something broke');"), 'logs/known-code'],
  ['apps/web/src/planted.ts', "declare const recorder: { report(line: object): void };\nrecorder.report({ code: 'CLIENT_TYPO' });\n", 'logs/known-code'],
];
let unrefused = 0;
for (const [path, source, ruleId] of loud) {
  writeFileSync(path, source, { flag: 'wx' });
  try {
    const lint = spawnSync('node_modules/.bin/eslint', ['--format', 'json', path], { encoding: 'utf8' });
    const hit = JSON.parse(lint.stdout)[0].messages.some((m) => m.ruleId === ruleId);
    if (!hit) unrefused += 1;
    process.stdout.write(`${hit ? 'refused' : 'NOT REFUSED'} (${ruleId}): ${source.trim()} in ${path}\n`);
  } finally {
    rmSync(path);
  }
}
process.stdout.write(`${loud.length - unrefused} of ${loud.length} planted log lines were refused\n`);

const file = 'libs/domain/ping/src/planted.ts';
writeFileSync(file, `${[...allowed, ...around].join('\n')}\n`, { flag: 'wx' });
let refused;
try {
  const lint = spawnSync('node_modules/.bin/eslint', ['--format', 'json', file], { encoding: 'utf8' });
  const messages = JSON.parse(lint.stdout)[0].messages.filter((m) => m.ruleId === 'tenant/rows-only');
  refused = new Set(messages.map((m) => m.line));
} finally {
  rmSync(file);
}
const wrong = [
  ...allowed.filter((_, i) => refused.has(i + 1)).map((line) => `REFUSED BUT ALLOWED: ${line}`),
  ...around.filter((_, i) => !refused.has(allowed.length + i + 1)).map((line) => `NOT REFUSED: ${line}`),
];
for (const line of wrong) process.stdout.write(`${line}\n`);
process.stdout.write(`${around.length} ways around tenantRows planted, ${wrong.length} wrong answers\n`);
// Outside services stay behind their adapters: each planted line outside `adapters/` must be refused, and the
// same kind of line inside one must pass.
const outside = [
  "import Stripe from 'stripe';",
  "import type { SES } from '@aws-sdk/client-ses';",
  "import { request } from 'node:https';",
  "import { createRequire } from 'node:module';",
  "export * from 'openai';",
  "export const lazy = () => import('nodemailer');",
  "export const hidden = (name: string) => import(name);",
  "export type Client = import('twilio').Twilio;",
  "export const call = () => fetch('https://provider.example');",
  "export const taken = fetch;",
  "export const around = () => globalThis['fetch']('https://provider.example');",
  "export const loaded = () => process.getBuiltinModule('node:http');",
  "export const old = () => require('stripe');",
  "export const text = () => eval('1');",
  "export const made = () => new Function('return 1');",
  "const p = process; export const got = p.getBuiltinModule('node:https');",
  "import Stripe from '../../../../../node_modules/stripe';",
  "// eslint-disable-next-line\nimport again from 'stripe';",
  "import { FakePaymentProvider } from './adapters/fake-payment-provider.js';",
  "import { thing } from '@app/ping/dist/stock/adapters/fake-payment-provider.js';",
];
let inside = 0;
for (const [i, line] of outside.entries()) {
  const path = 'libs/domain/ping/src/stock/planted.ts';
  writeFileSync(path, `${line}\n`, { flag: 'wx' });
  try {
    const lint = spawnSync('node_modules/.bin/eslint', ['--format', 'json', path], { encoding: 'utf8' });
    const hit = JSON.parse(lint.stdout)[0].messages.some((m) => m.ruleId === 'providers/inside-adapters');
    if (!hit) inside += 1;
    process.stdout.write(`${hit ? 'refused' : 'NOT REFUSED'} (${i + 1}): ${line}\n`);
  } finally {
    rmSync(path);
  }
}
const adapter = 'libs/domain/ping/src/stock/adapters/planted.ts';
writeFileSync(adapter, "export const call = () => fetch('https://provider.example');\n", { flag: 'wx' });
try {
  const lint = spawnSync('node_modules/.bin/eslint', ['--format', 'json', adapter], { encoding: 'utf8' });
  if (JSON.parse(lint.stdout)[0].messages.some((m) => m.ruleId === 'providers/inside-adapters')) {
    inside += 1;
    process.stdout.write('REFUSED BUT ALLOWED: a call inside an adapter\n');
  }
} finally {
  rmSync(adapter);
}
process.stdout.write(`${outside.length} ways to a provider planted, ${inside} wrong answers\n`);

/** Plants all files at once and lints them in one run; the rules that spoke, by file. */
function lintPlanted(files) {
  const written = [];
  try {
    for (const [path, source] of files) {
      writeFileSync(path, `${source}\n`, { flag: 'wx' });
      written.push(path);
    }
    const lint = spawnSync('node_modules/.bin/eslint', ['--format', 'json', ...written], { encoding: 'utf8' });
    const results = JSON.parse(lint.stdout);
    return written.map((path) => results.find((one) => one.filePath.endsWith(`/${path}`)).messages.map((m) => m.ruleId ?? m.message));
  } finally {
    for (const path of written) rmSync(path);
  }
}

// The module that wires an adapter may name it in its decorator and nowhere else: anything more could hand
// it to every file that imports the module.
const FAKE = "import { FakePaymentProvider } from './adapters/fake-payment-provider.js';\n";
const passedOn = [
  `${FAKE}export { FakePaymentProvider };`,
  `${FAKE}export { FakePaymentProvider as Provider };`,
  `${FAKE}export default FakePaymentProvider;`,
  `${FAKE}export const Provider = FakePaymentProvider;`,
  `${FAKE}const Provider = FakePaymentProvider;\nexport { Provider };`,
  `${FAKE}export class Provider extends FakePaymentProvider {}`,
  `${FAKE}export const make = () => new FakePaymentProvider();`,
  `${FAKE}export type Provider = FakePaymentProvider;`,
  "import * as all from './adapters/fake-payment-provider.js';\nexport { all };",
  "export import all = require('./adapters/fake-payment-provider.js');",
  "export * from './adapters/fake-payment-provider.js';",
  "export const lazy = () => import('./adapters/fake-payment-provider.js');",
  "export type Provider = import('./adapters/fake-payment-provider.js').FakePaymentProvider;",
];
const wired = `import { Module } from '@nestjs/common';\n${FAKE}@Module({ providers: [{ provide: 'x', useFactory: () => new FakePaymentProvider() }] })\nexport class PlantedModule {}`;
let handedOver = 0;
const answers = lintPlanted([...passedOn, wired].map((source, i) => [`libs/domain/ping/src/stock/planted-${i}.module.ts`, source]));
for (const [i, source] of [...passedOn, wired].entries()) {
  const refusal = answers[i].includes('providers/inside-adapters');
  const right = refusal === (source !== wired);
  if (!right) handedOver += 1;
  process.stdout.write(`${right ? (refusal ? 'refused' : 'allowed') : refusal ? 'REFUSED BUT ALLOWED' : 'NOT REFUSED'}: ${source.replaceAll('\n', ' ')}\n`);
}
process.stdout.write(`${passedOn.length} ways to pass an adapter on planted, ${handedOver} wrong answers\n`);

// Every file that the compiler takes is checked, whatever its ending.
const endings = ['ts', 'mts', 'cts', 'tsx'];
const everyFault = "import Stripe from 'stripe';\nimport { Repository } from 'typeorm';\nconsole.log(Stripe, Repository);";
let unseen = 0;
for (const [i, rules] of lintPlanted(endings.map((ending) => [`libs/domain/ping/src/stock/planted-${ending}.${ending}`, everyFault])).entries()) {
  const missing = ['providers/inside-adapters', 'tenant/rows-only', 'no-console'].filter((id) => !rules.includes(id));
  unseen += missing.length;
  process.stdout.write(`${missing.length ? `NOT REFUSED by ${missing.join(', ')}` : 'refused by all three rules'}: a .${endings[i]} file\n`);
}

// A project may itself lie below a folder named `adapters`; only a folder inside the project counts.
const linter = new Linter({ cwd: '/work/adapters/app' });
const speaks = (filename) =>
  linter.verify("import Stripe from 'stripe';", [{ files: ['**/*.ts'], plugins: { providers }, rules: { 'providers/inside-adapters': 'error' } }], filename).length > 0;
const placed = speaks('/work/adapters/app/libs/a.ts') && !speaks('/work/adapters/app/libs/adapters/a.ts');
process.stdout.write(`${placed ? 'refused' : 'NOT REFUSED'}: a provider in a project below a folder named adapters\n`);

// A database that only grows: the guard reads every migration, and then must refuse a planted one. It is
// named here without a fallback, so that a missing guard fails the run.
const guard = () => spawnSync(process.execPath, ['tooling/patterns/migration-guard.mjs'], { encoding: 'utf8' });
const clean = guard();
process.stdout.write(`${clean.stdout}${clean.stderr}`);
const drop = 'libs/domain/ping/src/planted-migration.ts';
writeFileSync(
  drop,
  "export class Planted9999999999999 {\n  async up(runner: { query(sql: string): Promise<void> }) {\n    await runner.query('alter table pings drop column label');\n  }\n}\n",
  { flag: 'wx' },
);
let stopped;
try {
  stopped = guard();
} finally {
  rmSync(drop);
}
const guarded = clean.status === 0 && stopped.status === 1 && stopped.stdout.includes('drops a column');
process.stdout.write(`${guarded ? 'refused' : 'NOT REFUSED'}: a planted migration that drops a column\n`);
// The code rules: the project passes them as it is, and a planted file that is too long is refused. Named
// without a fallback as well.
const rules = () => spawnSync(process.execPath, ['tooling/code-rules/check.mjs'], { encoding: 'utf8' });
const tidy = rules();
process.stdout.write(`${tidy.stdout}${tidy.stderr}`);
const long = 'libs/domain/ping/src/planted-long.ts';
writeFileSync(long, `// Planted.\n${'let planted = 1;\n'.repeat(400)}`, { flag: 'wx' });
let tooLong;
try {
  tooLong = rules();
} finally {
  rmSync(long);
}
const ruled = tidy.status === 0 && tooLong.status === 1 && tooLong.stdout.includes('401 lines');
process.stdout.write(`${ruled ? 'refused' : 'NOT REFUSED'}: a planted file that is too long\n`);

process.exit(ruled && failed === 0 && unrefused === 0 && wrong.length === 0 && guarded && inside === 0 && handedOver === 0 && unseen === 0 && placed ? 0 : 1);
