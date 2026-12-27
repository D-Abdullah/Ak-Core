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
/** A migration that runs without a transaction, the only place for CONCURRENTLY. */
const apart = (body, number = 1) => migration(body, number).replace('Interface {\n', 'Interface {\n  transaction = false as const;\n');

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
  'a required rule under its short name': 'ALTER TABLE orders ADD NOT NULL code',
  'a required rule with a name': 'ALTER TABLE orders ADD CONSTRAINT nn NOT NULL code',
  'a default that can be empty': "ALTER TABLE orders ADD COLUMN z text NOT NULL DEFAULT nullif('a','a')",
  'a default from a case without an answer': "ALTER TABLE orders ADD COLUMN z text NOT NULL DEFAULT CASE WHEN false THEN 'a' END",
  'a default read from an empty document': "ALTER TABLE orders ADD COLUMN z text NOT NULL DEFAULT ('{}'::jsonb ->> 'a')",
  'a default past the end of a list': "ALTER TABLE orders ADD COLUMN z text NOT NULL DEFAULT (ARRAY['a'])[2]",
  'a rule on a table whose quoted name looks like another': 'CREATE TABLE "public.orders" (id int); CREATE UNIQUE INDEX ux ON orders (code)',
  'a rule on a table that differs in capital letters': 'CREATE TABLE "Orders" (id int); CREATE UNIQUE INDEX ux ON orders (code)',
  'a rule on a table of another schema': 'CREATE TABLE archive.orders (id int); CREATE UNIQUE INDEX ux ON orders (code)',
  'a name that stops at its dot': 'CREATE TABLE public. (id int)',
  'a temporary table with the name of a full one': 'CREATE TEMP TABLE orders (id int); CREATE UNIQUE INDEX ux ON orders (code)',
  'another place to look for tables': 'SET search_path = archive',
  'a backfill whose condition sits in a list': "UPDATE orders SET note = 'x' WHERE ARRAY[true AND note IS NULL AND true] IS NOT NULL",
  'a function body between plain quotes': "CREATE FUNCTION f() RETURNS void LANGUAGE sql AS 'SELECT 1'",
  'a function body in the form without quotes': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql BEGIN ATOMIC DELETE FROM orders; END',
  'a function that calls an unknown one': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql AS $$ SELECT wipe() $$',
  'a function that calls a quoted system function': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql AS $$ SELECT "lo_unlink"(1) $$',
  'a function with two languages in its text': 'CREATE FUNCTION f() RETURNS TABLE (language sql) LANGUAGE c AS $$ x $$',
  'a view that calls a system function': 'CREATE VIEW v AS SELECT pg_terminate_backend(1)',
  'a comment that is not one text': "COMMENT ON TABLE orders IS 'a' || 'b'",
  'an index without a pause, inside a transaction': 'CREATE INDEX CONCURRENTLY ix ON orders (code)',
};

/** SQL whose characters PostgreSQL reads in another way than a plain reader would. */
const SPELLINGS = {
  'a function body with character codes': "CREATE FUNCTION f() RETURNS void LANGUAGE plpgsql AS E'BEGIN \\x44ELETE FROM orders; END'",
  'a function body in two strings': "CREATE FUNCTION f() RETURNS void LANGUAGE plpgsql AS 'BEGIN DEL'\n'ETE FROM orders; END'",
  'a string that goes on after a comment': "COMMENT ON TABLE a IS 'one' -- more\n 'two'",
  'a dollar tag with a letter outside a to z': "COMMENT ON TABLE orders IS $\u00e9$ ' $\u00e9$; DELETE FROM orders; --'",
  'a string with Unicode codes': "COMMENT ON TABLE a IS U&'\\0044'",
  'a name with Unicode codes': 'CREATE TABLE U&"\\006frders" (id int)',
  'a bit string': "COMMENT ON TABLE a IS B'01'",
  'a backslash in an E string': "COMMENT ON TABLE a IS E'it\\' ; DELETE FROM orders; --'",
  'a space that is not one for PostgreSQL': 'CREATE TABLE a\u00a0 (id int)',
  'a byte order mark': '\ufeffCREATE TABLE a (id int)',
  'a character with no meaning': 'CREATE TABLE a (id int) \\',
  'a lone dollar sign': 'CREATE TABLE a (id int) $',
  'brackets that do not match': 'CREATE TABLE a (id int[)]',
};
for (const [what, sql] of Object.entries(SPELLINGS)) {
  test(`refuses to read ${what}`, () => {
    const found = refusals(`await runner.query(${JSON.stringify(sql)});`);
    assert.equal(found[0]?.kind, 'refused', sql);
    assert.match(found[0].message, /^cannot read the SQL text: /);
  });
}
test('ends a line comment where PostgreSQL ends it', () => {
  assert.notDeepEqual(refusals(`await runner.query(${JSON.stringify('-- note\rDROP TABLE orders')});`), []);
});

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

/** Code beside the SQL that would run something else than the `up` that was read. `M` is the migration. */
const BESIDE = {
  'a field that puts another up in place': ['  readonly x = Object.assign(this, { up: async () => {} });', ''],
  'a field up beside the method': ['  up = async () => {};', ''],
  'a static field': ['  static x = 1;', ''],
  'a getter': ['  get transaction() { return false; }', ''],
  'a name of its own, which changes the order': ["  name = 'Other1000000000000';", ''],
  'a transaction setting that is worked out': ['  transaction = Math.random() > 1;', ''],
  'a second up between quotes': ["  async 'up'() {}", ''],
  'a second up with a character code': ['  async \\u0075p() {}', ''],
  'a changed instance in a constant': ['', 'const x = Object.assign(Object.getPrototypeOf(new M()), { up: async () => {} });'],
  'the class handed to a function': ['', 'const x = swap(M);'],
  'the class under a second name': ['', 'const Other = M;'],
  'the class exported under another name': ['', 'export { M as Other };'],
  'a loop beside the class': ['', 'for (const k of [1]) swap(k);'],
  'a namespace of the same name': ['', 'namespace M { export const x = 1; }'],
  'a prototype taken from the list': ['', 'const { migrations: [Taken] } = parts;'],
  'an own object with an up': ['', 'const other = { up: async () => {} };'],
  'a value written over up': ['', 'const x = (target: { up: unknown }) => { target.up = 1; };'],
  'Reflect': ['', "const x = Reflect.set(parts, 'a', 1);"],
  'code from text': ['', "const x = eval('1');"],
};
for (const [what, [member, beside]] of Object.entries(BESIDE)) {
  test(`refuses ${what}`, () => {
    const safe = migration(query('CREATE TABLE a (id int)'), 1).replace('Interface {\n', () => `Interface {\n${member}\n`);
    assert.notDeepEqual(check(`${safe}${beside.replace(/\bM\b/g, 'M1800000000001')}\nexport const parts = { migrations: [M1800000000001] };`), []);
  });
}

test('refuses a helper that is replaced, and a migration that another file changes', () => {
  const helper = 'async function run(r: QueryRunner, text: string) { await r.query(text); }';
  const body = "await run(runner, 'CREATE TABLE a (id int)');";
  assert.deepEqual(check(migration(body, 1, helper)), []);
  assert.notDeepEqual(check(migration(body, 1, `${helper}\nconst x = (run = other);`)), []);
  const safe = migration(query('CREATE TABLE a (id int)'), 1);
  assert.notDeepEqual(check(safe, "import { M1800000000001 } from './m0.js';\nexport const x = change(new M1800000000001());"), []);
});

test('reads the settings of the connection under every spelling of their names', () => {
  const imported = "import { Old } from './old.js';\n";
  for (const text of [
    `${imported}export const parts = { entities: [], ['migrations']: [Old] };`,
    `${imported}export const parts = { entities: [], ['migra' + 'tions']: [Old] };`,
    `${imported}const KEY = 'migrations';\nexport const parts = { [KEY]: [Old] };`,
    `${imported}export const parts = { \\u006digrations: [Old] };`,
    `${imported}export class Options { migrations = [Old]; }`,
    `${imported}export const parts = { get migrations() { return [Old]; } };`,
    `${imported}Object.defineProperty(options, 'migrations', { value: [Old] });`,
    "import { KEY } from './key.js';\nexport const parts = new DataSource({ type: 'postgres', [KEY]: [] });",
    "export const options = { ['synchronize']: true };",
    "export const options = { migrationsTransactionMode: 'none' };",
  ]) {
    assert.notDeepEqual(check(text), [], text);
  }
});

test('lets the harmless parts of a file with a migration pass', () => {
  const file = `import { Entity } from 'typeorm';\n${migration(query('CREATE TABLE a (id int)'), 1).replace('Interface {\n', "Interface {\n  readonly name = 'M1800000000001';\n  transaction = true as const;\n")}
type Text = string;
interface Part { a: Text }
enum State { open = 'open' }
const KEY = /^[a-z]+$/;
@Entity('a')
export class Row { id!: string; label = 'x'; constructor(readonly part?: Part) {} get up2() { return KEY.test(this.id); } }
export const make = (part: Part) => Object.freeze({ kind: 'a', ...part, state: State.open });
export function read(row: Row) { return row.label; }
export const parts = { entities: [Row], migrations: [M1800000000001] };`;
  assert.deepEqual(check(file), []);
});

const HARMLESS = {
  'a computed key in a query, in a file that names DataSource':
    "import { DataSource } from 'typeorm';\nexport const find = (db: DataSource, field: string) => db.getRepository('a').find({ where: { [field]: 1 } });",
  'an ordinary class with up and down': 'export class Counter { n = 0; up() { this.n += 1; } down(by: number) { this.n -= by; } }',
  'a method synchronize': 'export class Calendar { synchronize() { return 1; } run() { return this.synchronize(); } }',
  'Object.prototype.hasOwnProperty': 'export const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);',
};
for (const [what, source] of Object.entries(HARMLESS)) {
  test(`lets ${what} pass`, () => {
    assert.deepEqual(check(source, migration(query('CREATE TABLE a (id int)'))), []);
  });
}

test('still refuses a worked-out key that reaches a connection through a name', () => {
  for (const source of [
    "import { KEY } from './key.js';\nconst options = { [KEY]: true };\nexport const db = new DataSource(options);",
    "import { KEY } from './key.js';\nconst more = { [KEY]: true };\nexport const db = new DataSource({ type: 'postgres', ...more });",
    "import { KEY } from './key.js';\nexport const parts: DatabaseParts = { entities: [], [KEY]: [] };",
  ]) {
    assert.notDeepEqual(check(source, migration(query('CREATE TABLE a (id int)'))), [], source);
  }
});

/** Ways in the same file by which a worked-out key can reach a connection. `K` is from another file. */
const SAME_FILE = {
  'a spread of a spread': 'const o = { [K]: true }; const p = { ...o }; export const db = new DataSource(p);',
  'a name of a name': 'const o = { [K]: true }; const p = o; export const db = new DataSource(p);',
  'Object.assign into the object': 'const p = {}; Object.assign(p, { [K]: true }); export const db = new DataSource(p);',
  'a later assignment': 'let p = {}; p = { [K]: true }; export const db = new DataSource(p);',
  'a spread handed to the call': 'const more = { [K]: true }; const options = { ...more }; export const db = new DataSource(options);',
  'a name without a value at first': 'let options; options = { [K]: true }; export const db = new DataSource(options);',
  'a field of a class': 'export class A { options = { [K]: true }; open() { return new DataSource(this.options); } }',
  'a field set in a method': 'export class A { set() { this.options = { [K]: true }; } open() { return new DataSource(this.options); } }',
  'Object.assign as the argument': 'const more = { [K]: true }; export const db = new DataSource(Object.assign({}, more));',
  'Object.freeze': 'export const db = new DataSource(Object.freeze({ [K]: true }));',
  'the type DataSourceOptions': 'export const options: DataSourceOptions = { [K]: true };',
  'super of a class that extends DataSource': 'export class Db extends DataSource { constructor() { super({ [K]: true }); } }',
  'a class that implements DatabaseParts': 'export class P implements DatabaseParts { [K] = []; }',
  'two names that hold each other': 'let a = { [K]: true }; let b = a; a = b; export const db = new DataSource(a);',
};
for (const [what, source] of Object.entries(SAME_FILE)) {
  test(`refuses a worked-out key that reaches a connection through ${what}`, () => {
    const found = check(`import { K } from './key.js';\n${source}`, migration(query('CREATE TABLE a (id int)')));
    assert.notDeepEqual(found, []);
  });
}

test('lets a property name that is also the name of an object pass', () => {
  const source = 'export const find = (k: string) => { const extra = { [k]: 1 }; return [extra, new DataSource({ extra: { max: 1 } })]; };';
  assert.deepEqual(check(source, migration(query('CREATE TABLE a (id int)'))), []);
});

test('lets the title of a test be the name of a setting', () => {
  assert.deepEqual(check("describe('migrations', () => { it('synchronize', () => {}); });", migration(query('CREATE TABLE a (id int)'))), []);
});

/** Other ways to the same ends: strings, comments, quoted names, and what else a statement may carry. */
const MORE_SQL = {
  'a default that is worked out to nothing': "ALTER TABLE orders ALTER COLUMN note SET DEFAULT nullif('a', 'a')",
  'a default from a CASE without an answer': "ALTER TABLE orders ALTER COLUMN note SET DEFAULT CASE WHEN false THEN 'a' END",
  'a setting changed in a function body': "CREATE FUNCTION f() RETURNS void LANGUAGE plpgsql AS $$ BEGIN SET session_replication_role = replica; END $$",
  'a setting as an option of a function': "CREATE FUNCTION f() RETURNS void LANGUAGE sql SET session_replication_role = replica AS $$ SELECT 1 $$",
  'a call hidden behind INTO in a body': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql AS $$ INSERT INTO log (id) SELECT wipe() $$',
  'a quoted call behind INTO': 'CREATE FUNCTION f() RETURNS void LANGUAGE plpgsql AS $$ DECLARE x int; BEGIN SELECT 1 INTO "wipe" (1); END $$',
  'a function with its removal after a nested comment': 'CREATE FUNCTION f() RETURNS void LANGUAGE sql AS $$ /* /* */ */ DELETE FROM orders $$',
  'a removal after a comment that hides its end': "CREATE TABLE a (id int); -- '\nDROP TABLE orders; -- '",
  'a removal after a quoted name with two quotes': 'CREATE TABLE "a""; --" (id int); DROP TABLE orders',
  'a removal behind an E string': "COMMENT ON TABLE a IS E'\\\\'; DROP TABLE orders; --'",
  'a name written with unicode escapes': 'CREATE TABLE U&"a" (id int); CREATE UNIQUE INDEX ux ON U&"\\006frders" (id)',
  'a removal in a CTE of an INSERT': 'INSERT INTO log WITH gone AS (DELETE FROM orders RETURNING id) SELECT id FROM gone',
  'a removal in a CTE of a backfill': "WITH gone AS (DELETE FROM orders RETURNING id) UPDATE a SET note = 'x' WHERE note IS NULL",
  'a removal in the FROM of a backfill': 'UPDATE a SET note = g.id FROM (SELECT wipe() AS id) g WHERE note IS NULL',
  'a condition of another table': "UPDATE orders SET note = 'x' FROM other WHERE other.note IS NULL",
  'a condition that is turned around': "UPDATE orders SET note = 'x' WHERE NOT note IS NULL",
  'a condition compared with false': "UPDATE orders SET note = 'x' WHERE note IS NULL = false",
  'a condition on a quoted other column': 'UPDATE orders SET note = 1 WHERE "Note" IS NULL',
  'a quoted table that only looks new': 'CREATE TABLE "Orders" (id int); CREATE UNIQUE INDEX ux ON orders (id)',
  'a table of another schema': 'CREATE TABLE new.orders (id int); CREATE UNIQUE INDEX ux ON orders (id)',
  'a temporary table with the name of a real one': 'CREATE TEMP TABLE orders (id int); CREATE UNIQUE INDEX ux ON public.orders (id)',
  'a body that replaces a function': 'CREATE OR REPLACE FUNCTION f() RETURNS int LANGUAGE sql AS $$ SELECT 1 $$',
  'a rule of the rewriter': 'CREATE RULE r AS ON INSERT TO orders DO INSTEAD NOTHING',
  'a table that inherits': 'CREATE TABLE a (id int) INHERITS (orders)',
  'a statement prepared from text': "PREPARE p AS DELETE FROM orders; EXECUTE p",
  'a block of code': 'DO $$ BEGIN PERFORM 1; END $$',
  'the end of the transaction': 'COMMIT; CREATE TABLE a (id int)',
  'a changed setting': 'SET standard_conforming_strings = off',
};
for (const [what, sql] of Object.entries(MORE_SQL)) {
  test(`refuses ${what}`, () => assert.notDeepEqual(refusals(`await runner.query(${JSON.stringify(sql)});`), [], sql));
}

/** The same for the file around the SQL: [what the migration does, what stands beside it]. */
const MORE_FILES = {
  'a tagged text': ['await runner.query(String.raw`CREATE TABLE a (id int)`);', ''],
  'a query under a computed name': ["await runner['query']('CREATE TABLE a (id int)');", ''],
  'a runner under another name': ["const r = runner; await r.query('DROP TABLE a');", ''],
  'the manager of the runner': ["await runner.manager.query('CREATE TABLE a (id int)');", ''],
  'a text that is replaced': ["await runner.query('CREATE TABLE a (id int)'.replace('CREATE TABLE a (id int)', 'DROP TABLE a'));", ''],
  'a text that a helper changes': ["await run(runner, 'CREATE TABLE a (id int)');", 'async function run(r: QueryRunner, text: string) { text = other; await r.query(text); }'],
  'a text declared with let': ['await runner.query(TEXT);', "let TEXT = 'CREATE TABLE a (id int)';"],
  'a text from a list': ['await runner.query(TEXTS[0]);', "const TEXTS = ['CREATE TABLE a (id int)'];"],
  'a condition': ["if (ready) await runner.query('CREATE TABLE a (id int)');", ''],
  'a loop': ["for (const t of ['a']) await runner.query('CREATE TABLE a (id int)');", ''],
  'a helper replaced in a list': ["await run(runner, 'CREATE TABLE a (id int)');", 'async function run(r: QueryRunner, text: string) { await r.query(text); }\nconst x = ([run] = [other]);'],
  'a helper replaced by a short assignment': ["await run(runner, 'CREATE TABLE a (id int)');", 'async function run(r: QueryRunner, text: string) { await r.query(text); }\nconst x = (run &&= other);'],
  'a helper replaced in an object': ["await run(runner, 'CREATE TABLE a (id int)');", 'async function run(r: QueryRunner, text: string) { await r.query(text); }\nconst x = ({ a: run } = other);'],
  'a helper that counts': ["await run(runner, 'CREATE TABLE a (id int)');", 'async function run(r: QueryRunner, text: string) { await r.query(text); }\nconst x = run++;'],
};
for (const [what, [body, beside]] of Object.entries(MORE_FILES)) {
  test(`refuses ${what}`, () => assert.notDeepEqual(check(migration(body, 1, beside)), []));
}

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
  assert.deepEqual(check(apart(index, 1), migration(attach, 2)), []);
  assert.notDeepEqual(check(apart(index + attach, 1)), []);
});

test('allows CONCURRENTLY only alone, without a transaction, with a name, and never "if not exists"', () => {
  const index = 'CREATE INDEX CONCURRENTLY ix ON orders (code)';
  assert.deepEqual(check(apart(query(index))), []);
  for (const file of [
    migration(query(index)),
    apart(query(index) + query('ALTER TABLE orders ADD COLUMN a int')),
    apart(query(`${index}; CREATE INDEX CONCURRENTLY iy ON orders (note)`)),
    apart(query('ALTER TABLE orders ADD COLUMN a int')),
    apart(query('CREATE INDEX CONCURRENTLY ON orders (code)')),
    // After a failed build it would skip the broken index and call the migration done.
    apart(query('CREATE INDEX CONCURRENTLY IF NOT EXISTS ix ON orders (code)')),
  ]) {
    assert.notDeepEqual(check(file), [], file);
  }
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
    "CREATE FUNCTION log_it() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN INSERT INTO a (id, note) VALUES (NEW.id, 'x'); INSERT INTO public.a (id) SELECT count(*) FROM a; RETURN NULL; END $$",
    'CREATE FUNCTION twice(n int) RETURNS TABLE (a int, b numeric(4, 2)) LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$ SELECT n, round(n) $$',
    "COMMENT ON TABLE a IS 'DROP TABLE is only text here'",
    "INSERT INTO a (id, code) VALUES (gen_random_uuid(), 'y') ON CONFLICT (id) DO NOTHING",
    'ALTER TABLE a ADD CONSTRAINT a_shop FOREIGN KEY (shop_id) REFERENCES shops (id), ADD CONSTRAINT a_note CHECK (note <> code), ADD UNIQUE (note)',
    "ALTER TABLE orders ADD COLUMN tags text[] NOT NULL DEFAULT ARRAY['a','b'], ADD COLUMN more text[] NOT NULL DEFAULT '{}'::text[]",
    "ALTER TABLE orders ADD COLUMN due timestamp with time zone NOT NULL DEFAULT now() + interval '1 day', ADD COLUMN low int NOT NULL DEFAULT -1",
    "UPDATE orders SET due = now() WHERE due IS NULL; UPDATE orders SET extra = nullif(note, '') WHERE extra IS NULL",
    'CREATE TABLE "public"."b" (id int); CREATE UNIQUE INDEX b_id ON public.b (id)',
    'CREATE VIEW open_orders AS SELECT id, note FROM orders WHERE note IS NOT NULL',
    "COMMENT ON COLUMN a.code IS 'it''s the code'; COMMENT ON FUNCTION count_it() IS NULL",
    'CREATE SEQUENCE numbers START WITH 10 INCREMENT BY 2; CREATE EXTENSION IF NOT EXISTS citext',
    "ALTER TYPE mood ADD VALUE IF NOT EXISTS 'calm' AFTER 'drop'",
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
