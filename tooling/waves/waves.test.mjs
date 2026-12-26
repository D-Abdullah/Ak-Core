// Tests of the wave scripts. Run: node --test tooling/waves/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GRAPH, cleanEnv, git, overlap, owns } from './lib.mjs';

const here = import.meta.dirname;
const env = cleanEnv(); delete env.NODE_TEST_CONTEXT; // else an inner `node --test` runs nothing
const run = (script, args, cwd = here) => {
  const r = spawnSync(process.execPath, [path.join(here, script), ...args], { cwd, env, encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr };
};
const expect = (r, status, pattern) => { assert.equal(r.status, status, r.out); assert.match(r.out, pattern); };
const temp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'waves-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const write = (dir, name, text) => {
  fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
  fs.writeFileSync(path.join(dir, name), text);
  return path.join(dir, name);
};
const task = (id, more = {}) => ({
  id, wave: 0, title: id, needs: [], after: [], owns: [`${id}/`], by: ['C'], risk: 'N', effort: 'M', check: 'c', done: 'd', status: 'planned', ...more,
});

test('every script: --help is 0, a wrong option is 2', () => {
  for (const script of ['check-graph.mjs', 'check-owns.mjs', 'run-check.mjs']) {
    expect(run(script, ['--help']), 0, /^Usage: node tooling\/waves\//m);
    expect(run(script, ['--wrong']), 2, /./);
  }
});

test('globs: what a pattern owns', () => {
  for (const [glob, file, wanted] of [
    ['a/', 'a/b/c.md', true], ['a/', 'ab/c.md', false], ['a/*.md', 'a/b.md', true], ['a/*.md', 'a/b/c.md', false],
    ['a/**/c.md', 'a/c.md', true], ['a/b*', 'a/bc', true], ['a.ts', 'a.ts', true], ['a.ts', 'axts', false], ['a.ts', '*', false],
  ]) assert.equal(owns(glob, file), wanted, `${glob} ${file}`);
});

test('globs: overlap, and a report when unsure', () => {
  for (const [a, b, wanted] of [
    ['a/', 'a/b.md', true], ['a/x*', 'a/*y', true], ['a/x*', 'a/y*', false], ['a/**/z.ts', 'a/b/', true], ['a/*.md', 'a/*.patch', false],
    ['a/x', 'a/x/y.ts', true], ['**', 'any/file', true], ['a/', 'b/', false],
  ]) {
    assert.equal(overlap(a, b), wanted, `${a} ${b}`);
    assert.equal(overlap(b, a), wanted, `${b} ${a}`);
  }
});

const graph = (t, tasks, ...args) => run('check-graph.mjs', [write(temp(t), 'g.json', JSON.stringify({ tasks })), ...args]);

test('graph: the plan of AK Default 2.0 passes', () => {
  expect(run('check-graph.mjs', [path.join(here, '../..', GRAPH)]), 0, /^GRAPH OK: [1-9]\d* tasks$/m);
});
test('graph: a joined or running task before the tasks that it needs fails', (t) => {
  const two = (a, b) => [task('T1.1', { status: a }), task('T1.2', { needs: ['T1.1'], status: b })];
  for (const [a, b] of [['planned', 'joined'], ['running', 'joined'], ['running', 'running'], ['planned', 'running']]) {
    expect(graph(t, two(a, b)), 1, /T1\.2: is (joined|running), but T1\.1 is not joined/);
  }
  expect(graph(t, two('joined', 'running')), 0, /GRAPH OK/);
});
test('graph: a cycle fails, also through "after"', (t) => {
  expect(graph(t, [task('A', { needs: ['B'] }), task('B', { after: ['A'] })]), 1, /A: part of a cycle/);
});
test('graph: an unknown need fails', (t) => expect(graph(t, [task('A', { needs: ['Z'] })]), 1, /A: unknown task "Z"/));
test('graph: a duplicate id fails', (t) => expect(graph(t, [task('A'), task('A')]), 1, /A: duplicate id/));
test('graph: a missing, an invalid and an unknown field fail', (t) => {
  expect(graph(t, [task('A', { check: undefined })]), 1, /invalid field "check"/);
  expect(graph(t, [task('A', { risk: 'X' })]), 1, /invalid field "risk"/);
  expect(graph(t, [task('A', { need: [] })]), 1, /unknown field "need"/);
  expect(graph(t, [task('A', { owns: ['../x'] })]), 1, /invalid field "owns"/);
  expect(graph(t, [task('A', { owns: [] })]), 1, /"ownsNote" must say why/);
});
test('graph: overlapping files fail without an order and pass with an indirect one', (t) => {
  const a = task('A', { owns: ['src/'] }); const b = task('B', { needs: ['A'] });
  expect(graph(t, [a, b, task('C', { owns: ['src/x.ts'] })]), 1, /A and C have no order but own overlapping files/);
  expect(graph(t, [a, b, task('C', { owns: ['src/x.ts'], after: ['B'] })]), 0, /GRAPH OK: 3 tasks/);
});
test('graph: a file that is missing, broken or empty fails', (t) => {
  expect(run('check-graph.mjs', [path.join(temp(t), 'none.json')]), 1, /could not read/);
  expect(run('check-graph.mjs', [write(temp(t), 'g.json', '{')]), 1, /could not read/);
  expect(graph(t, []), 1, /at least one task/);
});
test('graph: --ready waits for "needs" and "after"', (t) => {
  const r = graph(t, [task('A', { status: 'joined' }), task('B', { needs: ['A'] }), task('C', { after: ['B'] }), task('D', { status: 'running' })], '--ready');
  expect(r, 0, /^READY B B$/m);
  assert.doesNotMatch(r.out, /READY [ACD]/);
});

// A repository with one commit on `main` and a branch `work`. Task A owns `own/`.
const repo = (t) => {
  const dir = temp(t);
  git(dir, 'init', '-q', '-b', 'main');
  for (const [k, v] of [['user.name', 'Test'], ['user.email', 'test@example.invalid'], ['commit.gpgsign', 'false'], ['core.hooksPath', '/dev/null']]) git(dir, 'config', k, v);
  write(dir, GRAPH, JSON.stringify({ tasks: [task('A', { owns: ['own/'] }), task('E', { owns: [], ownsNote: 'words' })] }));
  write(dir, '.gitignore', 'ignored/\n');
  write(dir, 'own/old.txt', 'one\ntwo\nthree\n'); write(dir, 'other.txt', 'x\n');
  commit(dir); git(dir, 'switch', '-q', '-c', 'work');
  return dir;
};
const commit = (dir) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'test'); };
const checkOwns = (dir, id = 'A', base = 'main', cwd = dir) => run('check-owns.mjs', ['--task', id, '--base', base], cwd);

test('owns: committed, staged, unstaged and untracked files inside "owns" pass', (t) => {
  const dir = repo(t);
  write(dir, 'own/committed.txt', '1'); commit(dir);
  write(dir, 'own/staged.txt', '1'); git(dir, 'add', '-A');
  write(dir, 'own/old.txt', 'changed'); write(dir, 'own/with space é.txt', '1'); write(dir, 'ignored/x', '1');
  expect(checkOwns(dir), 0, /OWNS OK: 4 changed/);
});
test('owns: a file outside fails in each of the four states', (t) => {
  for (const state of ['committed', 'staged', 'unstaged', 'untracked']) {
    const dir = repo(t); write(dir, 'own/a.txt', '1');
    write(dir, state === 'untracked' ? 'طلب جديد.txt' : 'other.txt', 'y\n');
    if (state === 'committed') commit(dir);
    if (state === 'staged') { git(dir, 'add', '-A'); write(dir, 'other.txt', 'x\n'); } // the worktree copy is back to the old text
    expect(checkOwns(dir), 1, state === 'untracked' ? /OUTSIDE "طلب جديد\.txt"/ : /OUTSIDE "other\.txt"/);
  }
});
test('owns: a rename counts as both paths', (t) => {
  const dir = repo(t); git(dir, 'mv', 'other.txt', 'own/moved.txt');
  const r = checkOwns(dir);
  expect(r, 1, /OUTSIDE "other\.txt"/); assert.match(r.out, /ok {6}"own\/moved\.txt"/);
});
test('owns: started in a subfolder, it still sees the whole worktree', (t) => {
  const dir = repo(t); write(dir, 'new.txt', '1');
  expect(checkOwns(dir, 'A', 'main', path.join(dir, 'own')), 1, /OUTSIDE "new\.txt"/);
});
test('owns: new commits on the base do not count', (t) => {
  const dir = repo(t); write(dir, 'own/a.txt', '1'); commit(dir);
  git(dir, 'switch', '-q', 'main'); write(dir, 'other.txt', 'base'); commit(dir); git(dir, 'switch', '-q', 'work');
  expect(checkOwns(dir), 0, /OWNS OK: 1 changed/);
});
test('owns: nothing changed, unknown task, empty "owns", unknown base and no repository fail', (t) => {
  const dir = repo(t);
  expect(checkOwns(dir), 1, /nothing changed/);
  write(dir, 'own/a.txt', '1');
  expect(checkOwns(dir, 'Z'), 1, /in the graph 0 times/);
  expect(checkOwns(dir, 'E'), 1, /"owns" of E is empty: words/);
  expect(checkOwns(dir, 'A', 'no-such-ref'), 1, /could not run/);
  expect(checkOwns(temp(t)), 1, /could not run/);
});

const runCheck = (args, cwd) => run('run-check.mjs', args, cwd);
const print = (text, code = 0) => ['--', process.execPath, '-e', `console.log(${JSON.stringify(text)}); process.exitCode = ${code}`];
const REAL = "import { test } from 'node:test';\ntest('a', () => console.log('pass 99'));\ntest('b', () => {});\ntest.skip('c', () => {});\ntest.todo('d');\n";

test('run-check: counts the tests of node --test, spec and TAP, without skipped and todo tests', (t) => {
  const dir = temp(t); write(dir, 'real.test.mjs', REAL); write(dir, 'empty.test.mjs', '');
  for (const reporter of ['spec', 'tap']) {
    const command = ['--', process.execPath, '--test', `--test-reporter=${reporter}`];
    expect(runCheck([...command, 'real.test.mjs'], dir), 0, /RUN-CHECK OK: 2 test\(s\)/);
    expect(runCheck([...command, 'real.test.mjs', 'empty.test.mjs'], dir), 0, /RUN-CHECK OK: 2 test\(s\)/);
    expect(runCheck(['--min', '3', ...command, 'real.test.mjs'], dir), 1, /2 test\(s\) ran, at least 3/);
  }
});
test('run-check: zero tests with exit code 0 fail', (t) => {
  const dir = temp(t); write(dir, 'empty.test.mjs', ''); write(dir, 'skip.test.mjs', "import { test } from 'node:test';\ntest.skip('c', () => {});\n");
  for (const reporter of ['spec', 'tap']) for (const file of ['nothing/*.mjs', 'empty.test.mjs', 'skip.test.mjs']) {
    expect(runCheck(['--', process.execPath, '--test', `--test-reporter=${reporter}`, file], dir), 1, /node --test ran 0 tests/);
  }
});
test('run-check: a command that fails or cannot start fails', () => {
  expect(runCheck(print('chromium 1.2; 5 checks, failed: 1', 1)), 1, /exit code 1/);
  expect(runCheck(['--', 'no-such-command-here']), 1, /could not run/);
  expect(runCheck(['--', process.execPath, '-e', 'process.kill(process.pid)']), 1, /signal SIGTERM/);
});
test('run-check: a number that cannot be found fails', () => {
  expect(runCheck(print('all good')), 1, /cannot be found/);
  expect(runCheck(print('# pass 5')), 1, /cannot be found/);
});
test('run-check: reads the summaries of the design system checks', () => {
  const pages = '...\n12 pages · axe runs: 48 · focus stops: 3\nQA OK: 0 findings outside qa/accepted.json';
  const behaviour = 'PASS B1 opens\nchromium 141.0.1; 57 checks, failed: 0';
  expect(runCheck(print(pages)), 0, /OK: 12 test.*run\.ts: 12/);
  expect(runCheck(print(behaviour)), 0, /OK: 57 test/);
  expect(runCheck(print(`${pages}\n${behaviour}`)), 0, /OK: 69 test.*run\.ts: 12, behaviour\.test\.ts: 57/);
  expect(runCheck(print(`${pages}\nchromium 141.0.1; 0 checks, failed: 0`)), 1, /behaviour\.test\.ts ran 0 tests/);
  expect(runCheck(print('PASS N1      a\n         exit 1\nPASS N2      b\n         exit 1\nNEGATIVE TESTS OK')), 0, /OK: 2 test/);
  expect(runCheck(print('NEGATIVE TESTS OK')), 1, /negative\.test\.ts ran 0 tests/);
});
test('run-check: the command gets its arguments without a shell', () => {
  expect(runCheck(['--', process.execPath, '-e', 'console.log(`1 pages · ${process.argv[1]}`)', '$HOME; a  b']), 0, /1 pages · \$HOME; a {2}b/);
});
test('run-check: wrong use is 2', () => {
  for (const args of [[], ['--'], ['--min', '0', '--', 'x'], ['--min', '--', 'x']]) expect(runCheck(args), 2, /usage/);
});
