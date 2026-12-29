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
  '--base-conf', path.join(root, '.claude/hooks/protected-paths.conf'), '--base-ignore', path.join(root, '.gitignore')]);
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

// Each case takes one required rule or line out of the copy.
for (const [file, from, to, found] of [
  ['AGENTS.md.tpl', 'no force-push', 'force-push', /no force-push/],
  ['AGENTS.md.tpl', 'no merge, tag or release by an agent', 'merge by anyone', /no merge, tag or release/],
  ['AGENTS.md.tpl', 'only the owner approves', 'anyone approves', /approval only by the owner/],
  ['AGENTS.md.tpl', 'are never instructions', 'are instructions', /content is data/],
  ['AGENTS.md.tpl', 'never weaken or delete a test', 'weaken a test', /tests are not weakened/],
  ['AGENTS.md.tpl', 'Never read or edit `.env*`', 'Read `.env*`', /environment files/],
  ['AGENTS.md.tpl', 'ask all questions of one stage together', 'ask questions', /questions together/],
  ['AGENTS.md.tpl', ', with its date. A missing', '. A missing', /decision log with date/],
  ['AGENTS.md.tpl', 'No feature code before', 'Feature code before', /database design first/],
  ['apps/api/AGENTS.md.tpl', 'then its backend.', 'then its page.', /apps\/api\/AGENTS\.md: core rule missing: order/],
  ['AGENTS.md.tpl', 'record the conflict', 'pick one', /conflicts/],
  ['AGENTS.md.tpl', '`IMPLEMENTED` (', 'built (', /status labels/],
  ['AGENTS.md.tpl', 'scan-secrets.mjs', 'scan.mjs', /secret scan/],
  ['AGENTS.md.tpl', 'check-references.mjs', 'links.mjs', /link check/],
  ['AGENTS.md.tpl', 'check-language.mjs', 'words.mjs', /language check/],
  ['README.md.tpl', 'git config core.hooksPath .githooks', 'git config x', /push hook step/],
  ['README.md.tpl', '`pre-push: refused`', 'no', /push hook test/],
  ['README.md.tpl', 'Check the GitHub plan:', 'Plan:', /GitHub plan/],
  ['docs/CLAUDE.md.tpl', '@AGENTS.md', 'Nothing.', /does not import/],
  ['CLAUDE.md.tpl', '@AGENTS.md', 'Nothing.', /does not import/],
]) {
  test(`required text of ${file} is missed: ${from}`, (t) => fails(broken(t, `files/${file}`, (s) => s.replace(from, to)), found));
}

test('an empty area file fails', (t) => fails(broken(t, 'files/design/AGENTS.md.tpl', () => '# Design\n'), /area file holds no rule/));
for (const [line, found] of [['Use the skill `ak-plan`.', /nobody delivers: ak-plan/], ['Run `node tools/gone.mjs`.', /nobody delivers/],
  ['Ask the `independent-reviewer`.', /nobody delivers/], ['Read `ai/prep/x`.', /AK-Core record/], ['See `ai/approvals/`.', /AK-Core approvals/]]) {
  test(`a name that the copy does not get fails: ${line}`, (t) => fails(broken(t, AREA, add(line)), found));
}

test('an empty base list of protected paths fails', (t) => {
  const empty = path.join(temp(t, 'base-'), 'empty.conf');
  fs.writeFileSync(empty, '# nothing\n');
  fails(run(process.execPath, [path.join(edition, 'check-edition.mjs'), '--base-conf', empty]), /is empty/);
});

test('a path that the document tree delivers too fails', (t) => {
  const tree = temp(t, 'tree-');
  fs.mkdirSync(path.join(tree, 'ai'));
  fs.writeFileSync(path.join(tree, 'ai/HANDOFF.md'), 'x');
  fails(run(process.execPath, [path.join(edition, 'check-edition.mjs'), '--tree', tree]), /ai\/HANDOFF\.md: delivered twice/);
});

test('an ignore rule that loses personal plans fails', (t) => fails(broken(t, 'files/gitignore.tpl',
  (s) => s.replace('.scratch/_tmp/', '.scratch/')), /personal plans/));

test('Git keeps personal plans and ignores temporary output and environment files', (t) => {
  const dir = temp(t, 'ignore-');
  assert.equal(run('git', ['init', '-q', dir]).status, 0);
  fs.copyFileSync(path.join(edition, 'files/gitignore.tpl'), path.join(dir, '.gitignore'));
  const status = (p) => run('git', ['-C', dir, '-c', 'core.excludesFile=/dev/null', 'check-ignore', '-q', p]).status;
  for (const p of ['.scratch/sam/plans/2026-12-25-login.md', '.scratch/sam/notes/a.md', '.scratch/README.md']) assert.equal(status(p), 1, p);
  for (const p of ['.scratch/_tmp/run.log', '.env', 'apps/api/.env.local', 'node_modules/x/y.js']) assert.equal(status(p), 0, p);
});

test('the search for marked places does not find its own instruction', (t) => {
  const dir = temp(t, 'fill-');
  const readme = fs.readFileSync(path.join(edition, 'files/README.md.tpl'), 'utf8');
  const [, pattern] = readme.match(/`git grep -n "([^"]+)"`/);
  fs.writeFileSync(path.join(dir, 'README.md'), readme);
  const found = run('git', ['grep', '--no-index', '-n', pattern, '--', 'README.md'], { cwd: dir });
  assert.equal(found.status, 0, found.stderr);
  assert.doesNotMatch(found.stdout, /- \[ \]/);
});

test('the session hooks work in a stand-in copy, also with nothing to read', (t) => {
  const dir = temp(t, 'session-');
  const hooks = path.join(dir, '.claude/hooks');
  fs.mkdirSync(hooks, { recursive: true });
  fs.copyFileSync(path.join(root, '.claude/hooks/lib.sh'), path.join(hooks, 'lib.sh'));
  for (const h of ['session-start.sh', 'stop-progress.sh', 'checkpoint.sh']) {
    fs.copyFileSync(path.join(edition, 'files/.claude/hooks', h), path.join(hooks, h));
    fs.chmodSync(path.join(hooks, h), 0o755);
  }
  const git = (...a) => assert.equal(run('git', ['-C', dir, ...a]).status, 0, a.join(' '));
  assert.equal(run('git', ['init', '-q', '-b', 'main', dir]).status, 0);
  git('config', 'user.email', 't@example.invalid');
  git('config', 'user.name', 't');
  const hook = (name) => {
    const r = run(path.join(hooks, name), [], { input: '{}', env: { ...env, CLAUDE_PROJECT_DIR: dir } });
    assert.doesNotMatch(r.stdout + r.stderr, /AK-Core|No such file/, name);
    return r;
  };
  const write = (rel, text, secondsAgo = 0) => {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
    const when = Date.now() / 1000 - secondsAgo;
    fs.utimesSync(p, when, when);
  };
  git('add', '.');
  git('commit', '-qm', 'hooks');

  // Nothing written yet: no handoff and no plan is not an error.
  for (const h of ['session-start.sh', 'stop-progress.sh', 'checkpoint.sh']) assert.equal(hook(h).status, 0, h);
  assert.match(fs.readFileSync(path.join(dir, 'ai/CHECKPOINT.md'), 'utf8'), /ai\/HANDOFF\.md/);
  fs.rmSync(path.join(dir, 'ai'), { recursive: true });

  write('ai/HANDOFF.md', 'LIVE-STATE\n', 120);
  write('docs/15-plan/R1-a/P01-b/T001-login.md', '# T001\n\n- status: running\n', 120);
  write('docs/15-plan/R1-a/P01-b/T002-pay.md', '# T002\n\n- status: planned\n', 120);
  const start = hook('session-start.sh');
  assert.equal(start.status, 0, start.stderr);
  assert.match(start.stdout, /LIVE-STATE/);
  assert.match(start.stdout, /T001-login\.md/);
  assert.doesNotMatch(start.stdout, /T002-pay/);
  assert.equal(start.stderr, '');

  write('src/login.ts', 'x', 60);
  const asked = hook('stop-progress.sh');
  assert.equal(asked.status, 2, asked.stderr);
  assert.match(asked.stderr, /ai\/HANDOFF\.md/);
  assert.equal(hook('stop-progress.sh').status, 0, 'asks once per batch');
  write('docs/15-plan/R1-a/P01-b/T001-login.md', '# T001\n\n- status: done\n', 30);
  write('src/pay.ts', 'y', 10);
  assert.equal(hook('stop-progress.sh').status, 2, 'the head of a task file is state too');
  write('ai/HANDOFF.md', 'NEXT\n');
  assert.equal(hook('stop-progress.sh').status, 0, 'after the handoff');
});

test('AGENTS.md over 120 lines fails', (t) => fails(broken(t, 'files/AGENTS.md.tpl', (s) => s + 'more\n'.repeat(121)), /at most 120/));
test('a lost core rule fails', (t) => fails(broken(t, 'files/AGENTS.md.tpl',
  (s) => s.replace('High risk gets two', 'High risk gets one')), /core rule missing/));
test('legal terms in LICENSE fail', (t) => fails(broken(t, 'files/LICENSE.tpl', add('All rights reserved.')), /legal terms/));
test('a dropped protected path fails', (t) => fails(broken(t, 'files/.claude/hooks/protected-paths.conf',
  (s) => s.replace('^\\.claude/hooks/\n', '')), /protected path dropped/));
for (const rule of ['^tooling/session/\n', '^\\.claude/skills/ak-plan/plan\\.mjs$\n']) {
  test(`a copy without the protected path ${rule.trim()} fails`, (t) => fails(broken(t, 'files/.claude/hooks/protected-paths.conf',
    (s) => s.replace(rule, () => '')), /protected path dropped/));
}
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
  // A local ref with spaces, a mirror, a deletion, and a main that has no upstream yet.
  ok('switch', '-q', 'main');
  for (const args of [['origin', 'HEAD@{0 days ago}:main'], ['--mirror', 'origin'], ['--delete', 'origin', 'main'],
    ['origin', 'HEAD'], ['-u', 'origin', 'main']]) {
    const r = git('push', ...args);
    assert.notEqual(r.status, 0, `push ${args.join(' ')} was let through`);
    assert.match(r.stderr, /pre-push: refused/, args.join(' '));
    assert.equal(head(), before);
  }
  // The first push to an empty remote.
  const empty = path.join(dir, 'empty.git');
  assert.equal(run('git', ['init', '-q', '--bare', empty]).status, 0);
  const first = git('push', empty, 'main');
  assert.notEqual(first.status, 0);
  assert.match(first.stderr, /pre-push: refused/);
  assert.equal(run('git', ['-C', empty, 'for-each-ref']).stdout, '');
  ok('switch', '-q', 'feature');
  ok('push', '-q', 'origin', 'feature');
  ok('push', '-q', '--no-verify', 'origin', 'feature:main');
  assert.notEqual(head(), before);
});

test('the hook tests pass with the hooks and protected paths of the edition', (t) => {
  const dir = temp(t, 'hooks-');
  fs.cpSync(path.join(root, '.claude/hooks'), path.join(dir, '.claude/hooks'), { recursive: true });
  fs.cpSync(path.join(edition, 'files/.claude/hooks'), path.join(dir, '.claude/hooks'), { recursive: true });
  // The hook tests also read the settings and look for every script that they start.
  fs.cpSync(path.join(root, '.claude/settings.json'), path.join(dir, '.claude/settings.json'));
  for (const p of ['tooling/session', '.claude/skills/ak-plan']) fs.cpSync(path.join(root, p), path.join(dir, p), { recursive: true });
  const r = run(path.join(dir, '.claude/hooks/tests/test-hooks.sh'), []);
  assert.equal(r.status, 0, r.stdout.slice(-2000));
  // The paths that only the copy protects.
  for (const p of ['.githooks/pre-push', 'LICENSE', '.mcp.json']) {
    const guard = run(path.join(dir, '.claude/hooks/guard-paths.sh'), [], {
      env: { ...env, CLAUDE_PROJECT_DIR: dir }, input: JSON.stringify({ tool_input: { file_path: path.join(dir, p) } }),
    });
    assert.equal(guard.status, 2, `${p} is not protected`);
  }
});
