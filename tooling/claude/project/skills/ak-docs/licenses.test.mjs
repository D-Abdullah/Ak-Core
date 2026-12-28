// node --test tooling/claude/project/skills/ak-docs/licenses.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL(process.env.LICENSES ?? 'licenses.mjs', import.meta.url));
const dir = mkdtempSync(path.join(os.tmpdir(), 'licenses-'));
after(() => rmSync(dir, { recursive: true, force: true }));

let count = 0;
function run(report, ...flags) {
  const file = path.join(dir, `report-${count++}.json`);
  writeFileSync(file, typeof report === 'string' ? report : JSON.stringify(report));
  return spawnSync('node', [script, ...flags, file], { encoding: 'utf8' });
}
const packages = (n) => Array.from({ length: n }, (_, i) => ({ name: `p${i}`, versions: ['1.0.0'] }));

test('a report with named licences passes and says where it came from', () => {
  const r = run({ MIT: packages(2) });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /"scope":"given file /);
});

// R04: nothing usable is never a pass, and nothing is printed for it.
test('a report without usable packages is refused', () => {
  for (const report of [{}, { MIT: [] }, { MIT: [{ name: 'a', versions: [] }] }, { MIT: [{ name: 'a' }] }, { MIT: [{ versions: ['1'] }] }, { MIT: packages(1), ISC: 'x' }, 'null', '[]', 'no json']) {
    const r = run(report);
    assert.equal(r.status, 2, `${JSON.stringify(report)}: ${r.stdout}${r.stderr}`);
    assert.equal(r.stdout, '', JSON.stringify(report));
    assert.match(r.stderr, /^licenses: /, JSON.stringify(report));
  }
});

// R05
test('every package without a known licence is named', () => {
  const r = run({ Unknown: packages(12), MIT: packages(1) });
  assert.equal(r.status, 1, r.stderr);
  for (let i = 0; i < 12; i++) assert.match(r.stdout, new RegExp(`no licence known: p${i}@1\\.0\\.0 `));
});
test('a word that says there is none is not a licence', () => {
  for (const name of ['NONE', 'none', 'N/A', 'undefined', 'null', '', ' ']) assert.equal(run({ [name]: packages(1) }).status, 1, `"${name}"`);
  assert.equal(run({ Unlicense: packages(1) }).status, 0);
});
test('a long group of a known licence is counted, and --all shows it', () => {
  assert.match(run({ MIT: packages(12) }).stdout, /4 more \(--all shows them\)/);
  assert.match(run({ MIT: packages(12) }, '--all').stdout, /p9@1\.0\.0/);
});
test('--prod does not label a given report', () => {
  const r = run({ MIT: packages(1) }, '--prod');
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /cannot filter/);
});
