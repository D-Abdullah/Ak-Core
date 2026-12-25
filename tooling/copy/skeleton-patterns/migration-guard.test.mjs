// The migration guard: what it refuses, what it lets pass, and the ways around it that were tried. It needs
// the TypeScript of a project: run it from the root of one, or set PROJECT_ROOT.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { applyRecords, checkSources, tokenize } from './migration-guard.mjs';

const projectRoot = resolve(process.env.PROJECT_ROOT ?? '.');
const ts = createRequire(join(projectRoot, 'package.json'))('typescript');
const guard = fileURLToPath(new URL('./migration-guard.mjs', import.meta.url));

const HEAD = "import type { MigrationInterface, QueryRunner } from 'typeorm';\n";
/** A migration file around the given body of `up`; `number` orders it. */
const migration = (body, number = 1, extra = '') =>
  `${HEAD}${extra}\nexport class M180000000000${number} implements MigrationInterface {\n  async up(runner: QueryRunner): Promise<void> {\n${body}\n  }\n  async down(runner: QueryRunner): Promise<void> { await runner.query('DROP TABLE x'); }\n}\n`;
const query = (sql) => `await runner.query(\`${sql}\`);`;
const check = (...texts) => checkSources(ts, texts.map((text, i) => ({ path: `libs/a/src/m${i}.ts`, text }))).problems;
const refusals = (body, ...earlier) => check(...earlier, migration(body, 9));

const REFUSED = {
  'dropping a table': 'DROP TABLE orders',
  'dropping a table in small letters over several lines': 'drop\n  table\n  if exists\n  orders cascade',
  'dropping a column': 'ALTER TABLE orders DROP COLUMN note',
  'dropping a column without the word COLUMN': 'ALTER TABLE orders DROP note',
  'renaming a table': 'ALTER TABLE orders RENAME TO purchases',
  'renaming a column': 'ALTER TABLE orders RENAME COLUMN note TO text',
  'narrowing a type': 'ALTER TABLE orders ALTER COLUMN note TYPE varchar(10)',
  'a required column without a default': 'ALTER TABLE orders ADD COLUMN code text NOT NULL',
  'a required column with a NULL default': 'ALTER TABLE orders ADD COLUMN code text NOT NULL DEFAULT NULL',
  'a required column with a cast NULL default': "ALTER TABLE orders ADD code text DEFAULT (NULL::text) NOT NULL",
  'a unique column': 'ALTER TABLE orders ADD COLUMN code text UNIQUE',
  'a unique rule at once': 'ALTER TABLE orders ADD CONSTRAINT ux UNIQUE (code)',
  'a unique index on a full table': 'CREATE UNIQUE INDEX ux ON orders (code)',
  'a check rule at once': 'ALTER TABLE orders ADD CONSTRAINT ck CHECK (total > 0)',
  'a check rule without a name': 'ALTER TABLE orders ADD CHECK (total > 0)',
  'a foreign key at once': 'ALTER TABLE orders ADD FOREIGN KEY (shop_id) REFERENCES shops (id)',
  'a required rule at once': 'ALTER TABLE orders ALTER COLUMN note SET NOT NULL',
  'dropping a default': 'ALTER TABLE orders ALTER COLUMN note DROP DEFAULT',
  'deleting rows': 'DELETE FROM orders WHERE id = 1',
  'emptying a table': 'TRUNCATE orders',
  'overwriting a column': "UPDATE orders SET note = ''",
  'a backfill that also reaches filled rows': "UPDATE orders SET note = 'x' WHERE note IS NULL OR true",
  'a backfill hidden behind BETWEEN': "UPDATE orders SET note = 'x' WHERE total BETWEEN 1 AND note IS NULL",
  'a backfill of another column': "UPDATE orders SET note = 'x' WHERE code IS NULL",
  'an insert that overwrites': 'INSERT INTO orders (id) VALUES (1) ON CONFLICT (id) DO UPDATE SET total = 0',
  'a delete inside an insert': 'INSERT INTO a WITH d AS (DELETE FROM orders RETURNING *) SELECT * FROM d',
  'an unknown statement': 'VACUUM FULL orders',
  'a DO block': "DO $$ BEGIN EXECUTE 'DROP TABLE orders'; END $$",
  'a second statement in the same text': 'CREATE TABLE b (id int); DROP TABLE orders',
  'a function that deletes': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql AS $$ DELETE FROM orders $$',
  'a function that builds its SQL': "CREATE FUNCTION f() RETURNS void LANGUAGE plpgsql AS $$ BEGIN EXECUTE 'DR' || 'OP TABLE orders'; END $$",
  'a function that changes an old table': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql AS $$ UPDATE orders SET total = 0 $$',
  'a replaced function': 'CREATE OR REPLACE FUNCTION f() RETURNS void LANGUAGE sql AS $$ SELECT 1 $$',
  'a trigger on a full table': 'CREATE TRIGGER t BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION f()',
  'a table made from a query': 'CREATE TABLE copy AS SELECT * FROM orders',
  'a call of a function in a backfill': 'UPDATE orders SET note = wipe() WHERE note IS NULL',
  'a built-in name with another schema': 'UPDATE orders SET note = evil.now() WHERE note IS NULL',
  'a comment that splits a word': 'ALTER TABLE orders DR/**/OP COLUMN note',
  'text that does not end': "CREATE TABLE a (id int) 'open",
};

for (const [what, sql] of Object.entries(REFUSED)) {
  test(`refuses ${what}`, () => {
    assert.notDeepEqual(refusals(query(sql)), [], sql);
  });
}

/** Ways around the reading of the code: each is one way a removal could be hidden. */
const AROUND = {
  'SQL built from pieces in a constant': ["const sql = 'DR' + 'OP TABLE orders';\nawait runner.query(sql);", ''],
  'SQL written with character escapes': ["await runner.query('\\x44ROP \\u0054ABLE orders');", ''],
  'a helper of the same file that gets the SQL': ["await run(runner, 'DROP TABLE orders');", 'async function run(r: QueryRunner, text: string) { await r.query(text); }'],
  'a helper from another file': ['await dropOld(runner);', "import { dropOld } from './helpers.js';"],
  'the way down called from up': ['await this.down(runner);', ''],
  'a value from outside the file': ['await runner.query(`ALTER TABLE ${TABLE} ADD COLUMN a int`);', "import { TABLE } from './names.js';"],
  'the schema methods of the runner': ["await runner.dropTable('orders');", ''],
  'the query method under another name': ["const q = runner.query.bind(runner);\nawait q('DROP TABLE orders');", ''],
  'the runner method by its text': ["await runner['query']('DROP TABLE orders');", ''],
  'a call hidden in the parameters': ["await runner.query('CREATE TABLE a (id int)', [await runner.dropTable('orders')]);", ''],
  'a chain after a safe call': ["await runner.query('CREATE TABLE a (id int)').then(() => runner.dropTable('orders'));", ''],
  'a loop': ["for (const sql of ['DROP TABLE orders']) await runner.query(sql);", ''],
};

for (const [what, [body, extra]] of Object.entries(AROUND)) {
  test(`refuses ${what}`, () => {
    assert.notDeepEqual(check(migration(body, 9, extra)), [], body);
  });
}

test('refuses a migration that the list brings from elsewhere, and any other way to run one', () => {
  for (const text of [
    "import { Old } from './old.js';\nexport const parts = { entities: [], migrations: [Old] };",
    "export const parts = { entities: [], migrations: ['dist/migrations/*.js'] };",
    'declare const list: never[];\nexport const parts = { migrations: list };',
    "export const options = { synchronize: true };",
    'declare const d: { migrations: unknown[] };\nd.migrations.push(1);',
    'declare const d: { synchronize(): void };\nd.synchronize();',
  ]) {
    assert.notDeepEqual(check(text), [], text);
  }
});

test('refuses code that could replace the method that was read, and a list that names another class', () => {
  const safe = migration(query('CREATE TABLE a (id int)'), 1);
  for (const extra of [
    'M1800000000001.prototype.up = async () => {};',
    "Object.assign(M1800000000001.prototype, {});",
    'const x = () => M1800000000001.prototype;',
  ]) {
    assert.notDeepEqual(check(`${safe}\n${extra}`), [], extra);
  }
  assert.notDeepEqual(check(safe.replace('export class', '@Swap()\nexport class')), []);
  assert.notDeepEqual(check(`import { Old } from './old.js';\n${HEAD}function f() { ${safe.replace(HEAD, '').replace('export ', '').replace('M1800000000001', 'Old9999999999999')} }\nexport const parts = { migrations: [Old9999999999999] };`), []);
});

test('refuses a class that inherits, or a property in place of up', () => {
  assert.notDeepEqual(check(`${HEAD}class M1800000000001 extends Base implements MigrationInterface {}`), []);
  assert.notDeepEqual(check(`${HEAD}class M1800000000001 implements MigrationInterface { up = async () => {}; }`), []);
  assert.notDeepEqual(check(`${HEAD}class Unnumbered implements MigrationInterface { async up() {} }`), []);
});

test('counts a table that may have been there as a full one', () => {
  assert.notDeepEqual(refusals(query('CREATE TABLE IF NOT EXISTS orders (code text)') + query('CREATE UNIQUE INDEX ux ON orders (code)')), []);
  assert.notDeepEqual(refusals(query('CREATE UNIQUE INDEX ux ON orders (code)'), migration(query('CREATE TABLE orders (code text)'), 1)), []);
});

test('lets the two-step forms pass only across two migrations, in the order in which they run', () => {
  const add = query('ALTER TABLE orders ADD CONSTRAINT ck CHECK (total > 0) NOT VALID');
  const validate = query('ALTER TABLE orders VALIDATE CONSTRAINT ck');
  assert.deepEqual(check(migration(add, 1), migration(validate, 2)), []);
  assert.deepEqual(check(migration(validate, 2), migration(add, 1)), []);
  assert.notDeepEqual(check(migration(add + validate, 1)), []);
  assert.notDeepEqual(check(migration(validate, 1), migration(add, 2)), []);
  const index = query('CREATE UNIQUE INDEX CONCURRENTLY ux ON orders (code)');
  const attach = query('ALTER TABLE orders ADD CONSTRAINT ux UNIQUE USING INDEX ux');
  assert.deepEqual(check(migration(index, 1), migration(attach, 2)), []);
  assert.notDeepEqual(check(migration(index + attach, 1)), []);
});

test('lets safe changes pass', () => {
  const body = [
    'CREATE TABLE a (id uuid PRIMARY KEY, code text NOT NULL UNIQUE CHECK (length(code) > 0), note text)',
    'CREATE UNIQUE INDEX a_code ON a (code)',
    'CREATE INDEX orders_note ON orders (note)',
    "ALTER TABLE orders ADD COLUMN IF NOT EXISTS extra text, ADD COLUMN flag boolean NOT NULL DEFAULT false, ADD made timestamptz NOT NULL DEFAULT now()",
    'ALTER TABLE orders ALTER COLUMN note DROP NOT NULL',
    "UPDATE orders SET extra = lower(note) WHERE extra IS NULL AND note IS NOT NULL",
    "INSERT INTO a (id, code) VALUES (gen_random_uuid(), 'x') ON CONFLICT DO NOTHING",
    'CREATE FUNCTION count_it() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN UPDATE a SET note = TG_OP; RETURN NEW; END $$',
    "CREATE TRIGGER t AFTER INSERT ON a FOR EACH ROW EXECUTE FUNCTION count_it()",
    "COMMENT ON TABLE a IS 'DROP TABLE is only text here'",
    '-- DROP TABLE a\n/* TRUNCATE a /* nested */ DELETE */ CREATE TYPE mood AS ENUM (\'drop\')',
  ];
  assert.deepEqual(refusals(body.map((sql) => query(sql)).join('\n')), []);
  assert.deepEqual(check(migration("const T = 'a';\nawait helper(runner, `CREATE TABLE ${T} (id int)`);", 1, 'async function helper(r: QueryRunner, sql: string) { await r.query(sql); }')), []);
});

test('lifts a removal with a full record only, and only that statement', () => {
  const problems = refusals(query('ALTER TABLE orders DROP COLUMN note') + query('DROP TABLE other'));
  const record = { migration: 'M1800000000009', statement: 'ALTER TABLE orders DROP COLUMN note', date: '2027-01-02', reason: 'replaced by the column extra', unusedSince: '1.4.0' };
  const left = applyRecords(problems, [record], '2027-02-01');
  assert.equal(left.length, 1);
  assert.match(left[0].statement, /DROP TABLE other/);
  for (const broken of [{ ...record, reason: '' }, { ...record, date: '2027-13-01' }, { ...record, date: '2028-01-01' }, { ...record, unusedSince: ' ' }, { ...record, migration: 'M1800000000001' }]) {
    assert.ok(applyRecords(problems, [broken], '2027-02-01').length > 2, JSON.stringify(broken));
  }
  assert.equal(applyRecords([], [record], '2027-02-01').length, 1, 'a record that matches nothing is stale');
});

test('a record cannot lift what the guard cannot read', () => {
  const problems = refusals("await runner.dropTable('orders');");
  const record = { migration: 'M1800000000009', statement: problems[0].statement, date: '2027-01-02', reason: 'a long enough reason', unusedSince: '1.0.0' };
  assert.equal(applyRecords(problems, [record], '2027-02-01').filter((p) => p.statement === problems[0].statement).length, 1);
});

test('reads comments and quotes as PostgreSQL does', () => {
  assert.equal(tokenize("SELECT ';' ; SELECT 2").length, 2);
  assert.equal(tokenize('/* /* */ DROP TABLE a; */ SELECT 1').length, 1);
  assert.equal(tokenize('SELECT \'open'), null);
});

test('the command ends with 1 for a refusal and for a project without a migration', () => {
  const root = mkdtempSync(join(tmpdir(), 'guard-'));
  try {
    writeFileSync(join(root, 'package.json'), '{}');
    symlinkSync(join(projectRoot, 'node_modules'), join(root, 'node_modules'));
    mkdirSync(join(root, 'libs'));
    const run = () => spawnSync(process.execPath, [guard, '--root', root], { encoding: 'utf8' });
    const empty = run();
    assert.equal(empty.status, 1, empty.stderr);
    assert.match(empty.stdout, /no migration found/);
    writeFileSync(join(root, 'libs/m.ts'), migration(query('DROP TABLE orders')));
    const refused = run();
    assert.equal(refused.status, 1);
    assert.match(refused.stdout, /REFUSED libs\/m\.ts:\d+ \(M1800000000001\)/);
    writeFileSync(join(root, 'libs/m.ts'), migration(query('CREATE TABLE a (id int)')));
    assert.equal(run().status, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
