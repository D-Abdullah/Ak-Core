// Tests for tooling/validators/check-root.mjs (node:test, no dependencies; Node >= 22).
// Run: node --test 'tooling/validators/tests/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, '..', 'check-root.mjs');
// Inherited GIT_* variables would send the writes of a test into another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const run = (dir, ...extra) => spawnSync(process.execPath, [checker, '--root', dir, ...extra], { encoding: 'utf8', env });
const repo = (t, files, { init = true, add = true } = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-root-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const f of files) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), f === '.gitignore' ? 'ignored.md\n' : 'x\n'); }
  if (init) assert.equal(spawnSync('git', ['init', '-q', dir], { env }).status, 0);
  if (init && add) assert.equal(spawnSync('git', ['-C', dir, 'add', '-A'], { env }).status, 0);
  return dir;
};
const GOOD = ['README.md', 'AGENTS.md', 'LICENSE', 'package.json', 'pnpm-lock.yaml', 'tsconfig.json', 'Dockerfile', '.gitignore', '.mcp.json', 'docs/BRS.md', 'docs/a b/PRD.pdf'];

test('entry files, tool files and documents in folders pass', (t) => {
  const r = run(repo(t, GOOD));
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { rootFiles: 9, findings: 0 });
});
for (const name of ['BRS.md', 'client brief.docx', 'PRD', 'offer.pdf', 'screen.PNG', 'fix.patch', 'readme.md'])
  test(`${name} in the root fails, tracked and new`, (t) => {
    for (const add of [true, false]) {
      const r = run(repo(t, [...GOOD, name], { add }));
      assert.equal(r.status, 1);
      assert.ok(r.stderr.startsWith(`${name}: `), r.stderr);
    }
  });
test('a file that Git ignores does not count', (t) => {
  assert.equal(run(repo(t, [...GOOD, 'ignored.md'])).status, 0);
});
test('no Git, no files and an unknown argument are errors, not a pass', (t) => {
  assert.equal(run(repo(t, GOOD, { init: false })).status, 2);
  assert.equal(run(repo(t, [])).status, 2);
  assert.equal(run(repo(t, GOOD), '--what').status, 2);
});
test('the root of this repository is clean', () => {
  const r = run(path.join(here, '..', '..', '..'));
  assert.equal(r.status, 0, r.stderr);
});
