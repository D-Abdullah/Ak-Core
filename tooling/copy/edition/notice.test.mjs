// The README of a project copy names the MIT notice of AK-Core. Run: node --test tooling/copy/edition/notice.test.mjs
// It does not test the other checks of the edition; check-edition.test.mjs does.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const temps = [];
after(() => temps.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

/** Runs the edition check on a copy of the edition whose README `change` has edited. */
function withReadme(change) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-notice-'));
  temps.push(dir);
  fs.cpSync(path.join(here, 'files'), path.join(dir, 'files'), { recursive: true });
  fs.copyFileSync(path.join(here, 'map.json'), path.join(dir, 'map.json'));
  const readme = path.join(dir, 'files/README.md.tpl');
  fs.writeFileSync(readme, change(fs.readFileSync(readme, 'utf8')));
  return spawnSync(process.execPath, [path.join(here, 'check-edition.mjs'), '--dir', dir, '--tree', path.join(here, '../tree')], { encoding: 'utf8' });
}

test('the edition as it is passes', () => {
  const r = withReadme((text) => text);
  assert.equal(r.status, 0, r.stderr);
});

test('a README that does not link the notice fails', () => {
  const r = withReadme((text) => text.replaceAll('(docs/00-ak-core/LICENSE-AK-Core.txt)', '(LICENSE)'));
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stderr, /core rule missing: licence notice of AK-Core/);
});

test('a first-day list without the notice fails', () => {
  const r = withReadme((text) => text.split('\n').filter((line) => !/^- \[ \] Keep /.test(line)).join('\n'));
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stderr, /core rule missing: licence notice kept on the first day/);
});
