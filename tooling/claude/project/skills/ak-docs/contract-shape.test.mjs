// node --test tooling/claude/project/skills/ak-docs/contract-shape.test.mjs
// AK-Core holds no Zod, so a stand-in takes its place: it has a `toJSONSchema` that treats one kind of schema as
// Zod treats a type without a JSON Schema, by the option `unrepresentable`. The script was also run with Zod 4.6.7.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL(process.env.SHAPE ?? 'contract-shape.mjs', import.meta.url));
const made = [];
after(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });

const STAND_IN = `export const z = {
  toJSONSchema(schema, params) {
    if (schema._zod !== 'date') return { type: schema._zod, side: params.io };
    const how = params.unrepresentable;
    const result = typeof how === 'function' ? how({ path: ['properties', 'when'], message: 'Date cannot be represented in JSON Schema' }) : how;
    if (result !== 'any') throw new Error('Date cannot be represented in JSON Schema');
    return {};
  },
};`;

function run(exported, ...flags) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'shape-'));
  made.push(dir);
  const put = (name, text) => {
    mkdirSync(path.join(dir, path.dirname(name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  };
  put('node_modules/zod/package.json', '{"name":"zod","type":"module","exports":"./index.js"}');
  put('node_modules/zod/index.js', STAND_IN);
  put('package.json', '{"type":"module"}');
  put('dist/index.js', exported);
  return spawnSync('node', [script, ...flags, dir], { encoding: 'utf8' });
}

test('schemas that can be shown pass, input side unless asked', () => {
  const r = run("export const a = { _zod: 'string' };");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).a.side, 'input');
  assert.equal(JSON.parse(run("export const a = { _zod: 'string' };", '--output').stdout).a.side, 'output');
});

// R06: a type that cannot be shown is named with its field.
test('a type without a JSON Schema is named and nothing passes', () => {
  const r = run("export const a = { _zod: 'string' }; export const visitSchema = { _zod: 'date' };");
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /visitSchema\.properties\.when: Date cannot be represented/);
  assert.equal(r.stdout, '');
});

test('an export that is skipped is named', () => {
  const r = run("export const a = { _zod: 'string' }; export const all = { b: { _zod: 'date' } }; export const page = () => 1; export const MAX = 3;");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /skipped export all /);
  assert.match(r.stderr, /skipped export page /);
  assert.doesNotMatch(r.stderr, /MAX/);
});

test('a package without a schema, or not built, is refused', () => {
  assert.equal(run('export const x = 1;').status, 2);
  assert.equal(spawnSync('node', [script, path.join(os.tmpdir(), 'no-such-contract')], { encoding: 'utf8' }).status, 2);
});
