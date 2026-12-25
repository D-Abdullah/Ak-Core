// Tests for check-edition.mjs and for the pre-push hook of the edition (node:test, no dependencies; Node >= 22).
// Run: node --test tooling/copy/edition/check-edition.test.mjs
// The last test runs the hook tests of this repository against the list of protected paths of the edition.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const edition = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(edition, '../../..');
// Inherited GIT_* variables would send the writes of a test into another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const run = (cmd, args, options = {}) => spawnSync(cmd, args, { encoding: 'utf8', env, ...options });

const temp = (t, name) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), name));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const check = (dir) => run(process.execPath, [path.join(edition, 'check-edition.mjs'), '--dir', dir,
  '--base-conf', path.join(root, '.claude/hooks/protected-paths.conf')]);
// A copy of the real edition with one change, so that each case fails for its own reason only.
const broken = (t, file, change) => {
  const dir = temp(t, 'edition-');
  fs.cpSync(edition, dir, { recursive: true });
  const p = path.join(dir, file);
  const before = fs.readFileSync(p, 'utf8');
  const after = change(before);
  assert.notEqual(after, before, 'the fault was not put in');
  fs.writeFileSync(p, after);
  return check(dir);
};
const fails = (r, re) => { assert.equal(r.status, 1, r.stderr); assert.match(r.stderr, re); };
const add = (line) => (text) => `${text}${line}\n`;
const AREA = 'files/apps/web/AGENTS.md.tpl';

test('the edition passes', () => {
  const r = check(edition);
  assert.equal(r.status, 0, r.stderr);
});

for (const line of ['Work starts at stage AK0.', 'Record it with `ak approve`.', 'This repository is public.',
  'No client names, ever.', 'Backend and data first.', 'Read `AK-CORE.md`.',
'The design track starts only after `DATA_FROZEN`.', 'See CR-046.']) {
  test(`AK-Core-only rule fails: ${line}`, (t) => fails(broken(t, AREA, add(line)), /AK-Core-only rule/));
}

for (const link of ['[x](../../../AK-Core/README.md)', '[x](/etc/hosts)', '[x](../../docs/spec.md)',
  '[x](https://github.com/example/AK-Core)', '[x]: ../../../outside.md', '@../../../CLAUDE.md', '[x](../../README.md#no-such-part)']) {
  test(`link that leaves the copy fails: ${link}`, (t) => fails(broken(t, AREA, add(link)), /leaves the copy|does not get|no such heading/));
}

for (const line of ['Branch protection keeps `main` safe.', '`main` is protected on GitHub.', 'Protected branches require a review.']) {
  test(`reliance on protected branches fails: ${line}`, (t) => fails(broken(t, 'files/README.md.tpl', add(line)), /relies on protected branches/));
}

test('AGENTS.md over 120 lines fails', (t) => fails(broken(t, 'files/AGENTS.md.tpl', (s) => s + 'more\n'.repeat(121)), /at most 120/));
test('a lost core rule fails', (t) => fails(broken(t, 'files/AGENTS.md.tpl',
  (s) => s.replace('High risk gets two', 'High risk gets one')), /core rule missing/));
test('legal terms in LICENSE fail', (t) => fails(broken(t, 'files/LICENSE.tpl', add('All rights reserved.')), /legal terms/));
test('a dropped protected path fails', (t) => fails(broken(t, 'files/.claude/hooks/protected-paths.conf',
  (s) => s.replace('^\\.claude/hooks/\n', '')), /protected path dropped/));
test('a file without a map entry fails', (t) => fails(broken(t, 'map.json',
  (s) => s.replace(/^.*"STATUS\.md\.tpl".*\n/m, '')), /not listed in map\.json/));

test('the pre-push hook refuses main and master, lets a branch through, and is no lock', (t) => {
  const dir = temp(t, 'prepush-');
  const remote = path.join(dir, 'remote.git');
  const work = path.join(dir, 'work');
  const git = (...a) => run('git', ['-C', work, ...a]);
  const ok = (...a) => { const r = git(...a); assert.equal(r.status, 0, `${a.join(' ')}: ${r.stderr}`); };
  assert.equal(run('git', ['init', '-q', '--bare', remote]).status, 0);
  assert.equal(run('git', ['init', '-q', '-b', 'main', work]).status, 0);
  fs.mkdirSync(path.join(work, '.githooks'));
  fs.copyFileSync(path.join(edition, 'files/.githooks/pre-push'), path.join(work, '.githooks/pre-push'));
  ok('config', 'user.email', 't@example.invalid');
  ok('config', 'user.name', 't');
  ok('add', '.');
  ok('commit', '-qm', 'first');
  ok('remote', 'add', 'origin', remote);
  ok('push', '-q', 'origin', 'main');
  ok('config', 'core.hooksPath', '.githooks');
  // The test of the first-day list, in its state: main was just pushed and there is nothing new.
  const firstDay = git('push', '--dry-run', 'origin', 'HEAD:master');
  assert.notEqual(firstDay.status, 0, firstDay.stderr);
  assert.match(firstDay.stderr, /pre-push: refused/);
  ok('switch', '-qc', 'feature');
  ok('commit', '-qm', 'second', '--allow-empty');
  ok('branch', '-f', 'main', 'feature');
  const head = () => run('git', ['-C', remote, 'rev-parse', 'refs/heads/main']).stdout;
  const before = head();
  for (const args of [['origin', 'feature:main'], ['origin', 'HEAD:master'], ['origin', ':main'], ['--all', 'origin'],
    ['--dry-run', 'origin', 'HEAD:main'], ['--force', 'origin', 'feature:main'], ['origin', 'feature', 'feature:main']]) {
    const r = git('push', ...args);
    assert.notEqual(r.status, 0, `push ${args.join(' ')} was let through`);
    assert.match(r.stderr, /pre-push: refused[\s\S]*not a lock/);
    assert.equal(head(), before);
  }
  ok('push', '-q', 'origin', 'feature');
  ok('push', '-q', '--no-verify', 'origin', 'feature:main');
  assert.notEqual(head(), before);
});

test('the hook tests pass with the protected paths of the edition', (t) => {
  const dir = temp(t, 'hooks-');
  fs.cpSync(path.join(root, '.claude/hooks'), path.join(dir, '.claude/hooks'), { recursive: true });
  fs.copyFileSync(path.join(edition, 'files/.claude/hooks/protected-paths.conf'), path.join(dir, '.claude/hooks/protected-paths.conf'));
  const r = run(path.join(dir, '.claude/hooks/tests/test-hooks.sh'), []);
  assert.equal(r.status, 0, r.stdout.slice(-2000));
  // The two paths that only the copy protects.
  for (const p of ['.githooks/pre-push', 'LICENSE']) {
    const guard = run(path.join(dir, '.claude/hooks/guard-paths.sh'), [], {
      env: { ...env, CLAUDE_PROJECT_DIR: dir }, input: JSON.stringify({ tool_input: { file_path: path.join(dir, p) } }),
    });
    assert.equal(guard.status, 2, `${p} is not protected`);
  }
});
