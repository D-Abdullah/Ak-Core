// The commands as a person runs them, each in a folder of its own: what `errors` remembers and admits, `trace`
// and `errors` without the error catalogue, and the copy that `faults` works in. Docker is replaced by a stub
// that always fails, so the images and the planted faults themselves are not tried here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const KIT = fileURLToPath(new URL('.', import.meta.url));

function folder(t) {
  const path = mkdtempSync(join(tmpdir(), 'debug-kit-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}
function run(cwd, script, args, env = {}) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
  return { status, out: stdout, all: stdout + stderr };
}
const line = (time, code, traceId = 'a'.repeat(32)) =>
  `${JSON.stringify({ level: 'error', time, service: 'api', traceId, event: 'request.failed', code })}\n`;

test('errors remembers each input on its own', (t) => {
  const cwd = folder(t);
  const errors = (...args) => run(cwd, join(KIT, 'errors.mjs'), args);
  writeFileSync(join(cwd, 'new.log'), line('2026-12-25T12:00:00.000Z', 'JOB_FAILED'));
  writeFileSync(join(cwd, 'old.log'), line('2026-12-25T10:00:00.000Z', 'INTERNAL_ERROR'));
  assert.match(errors('new.log').out, /JOB_FAILED/);
  assert.match(errors('old.log').out, /INTERNAL_ERROR/);
  assert.match(errors('new.log').out, /Nothing new/);
  // The folder is the same two files, and a file that joins it later is new, however old its lines are.
  assert.match(errors('.').out, /Nothing new/);
  writeFileSync(join(cwd, 'older.log'), line('2026-12-25T08:00:00.000Z', 'SWEEP_FAILED'));
  assert.match(errors('.').out, /SWEEP_FAILED/);
  // The same name with other, older content is another log.
  writeFileSync(join(cwd, 'new.log'), line('2026-12-25T09:00:00.000Z', 'QUEUE_UNAVAILABLE'));
  assert.match(errors('new.log').out, /QUEUE_UNAVAILABLE/);
});

const info = (time) => `${JSON.stringify({ level: 'info', time, service: 'api', event: 'request.done', status: 200 })}\n`;

test('errors knows another log under the same name, and shows nothing of a growing one twice', (t) => {
  const cwd = folder(t);
  const errors = () => run(cwd, join(KIT, 'errors.mjs'), ['a.log']).out;
  const seen = line('2026-12-25T12:00:00.000Z', 'JOB_FAILED');
  writeFileSync(join(cwd, 'a.log'), seen);
  assert.match(errors(), /JOB_FAILED/);
  // Its newest line is newer than what was shown, its error is older.
  const other = line('2026-12-25T11:00:00.000Z', 'INTERNAL_ERROR') + info('2026-12-25T13:00:00.000Z');
  writeFileSync(join(cwd, 'a.log'), other);
  assert.match(errors(), /1 x INTERNAL_ERROR/);
  assert.match(errors(), /Nothing new/);
  writeFileSync(join(cwd, 'a.log'), other + info('2026-12-25T13:30:00.000Z'));
  assert.match(errors(), /Nothing new/);
  writeFileSync(join(cwd, 'a.log'), other + info('2026-12-25T13:30:00.000Z') + line('2026-12-25T14:00:00.000Z', 'SWEEP_FAILED'));
  const grown = errors();
  assert.match(grown, /1 x SWEEP_FAILED/);
  assert.doesNotMatch(grown, /INTERNAL_ERROR/);
});

test('errors reads what an older version remembered, and shows more rather than less', (t) => {
  const cwd = folder(t);
  const errors = () => run(cwd, join(KIT, 'errors.mjs'), ['--state', 'old.state', 'a.log']);
  const log = join(cwd, 'a.log');
  writeFileSync(log, line('2026-12-25T11:00:00.000Z', 'INTERNAL_ERROR') + info('2026-12-25T13:00:00.000Z'));
  writeFileSync(join(cwd, 'old.state'), JSON.stringify({ [log]: Date.parse('2026-12-25T12:00:00.000Z') }));
  const first = errors();
  assert.equal(first.status, 0, first.all);
  assert.match(first.out, /INTERNAL_ERROR/);
  assert.match(errors().out, /Nothing new/);
});

test('errors knows a Compose project again, whose services come in any order', { skip: process.platform === 'win32' }, (t) => {
  const cwd = folder(t);
  mkdirSync(join(cwd, 'stub'));
  writeFileSync(join(cwd, 'stub/docker'), '#!/bin/sh\ncat compose.out\n');
  chmodSync(join(cwd, 'stub/docker'), 0o755);
  const errors = (text) => {
    writeFileSync(join(cwd, 'compose.out'), text);
    const { status, out, all } = run(cwd, join(KIT, 'errors.mjs'), [], { PATH: `${join(cwd, 'stub')}${delimiter}${process.env.PATH}` });
    assert.equal(status, 0, all);
    return out;
  };
  const api = info('2026-12-25T10:00:00.000Z') + line('2026-12-25T12:00:00.000Z', 'JOB_FAILED');
  const worker = info('2026-12-25T10:00:01.000Z') + line('2026-12-25T11:00:00.000Z', 'SWEEP_FAILED');
  assert.match(errors(api + worker), /JOB_FAILED/);
  assert.match(errors(worker + api), /Nothing new/);
  // The project was removed and started again; its error is older than what was shown.
  assert.match(errors(line('2026-12-25T11:30:00.000Z', 'INTERNAL_ERROR') + info('2026-12-25T13:00:00.000Z')), /INTERNAL_ERROR/);
});

test('errors says what it read, and does not call an unreadable log quiet', (t) => {
  const cwd = folder(t);
  const errors = (...args) => run(cwd, join(KIT, 'errors.mjs'), args);
  writeFileSync(join(cwd, 'empty.log'), '');
  writeFileSync(join(cwd, 'crash.log'), 'api-1 crashed: segfault\n');
  writeFileSync(join(cwd, 'mixed.log'), `plain text\n{"level":\n${line('2026-12-25T10:00:00.000Z', 'JOB_FAILED')}`);
  for (const name of ['empty.log', 'crash.log']) {
    const result = errors(name);
    assert.equal(result.status, 1);
    assert.match(result.out, /No line could be read/);
    assert.doesNotMatch(result.out, /Nothing new|No warning and no error/);
  }
  const mixed = errors('mixed.log', 'crash.log');
  assert.equal(mixed.status, 0);
  assert.match(mixed.out, /Read 1 line\(s\); skipped 1 broken and 2 in another format/);
  assert.match(mixed.out, /Nothing readable in .*crash\.log/);
});

test('a line with a broken or a future time does not hide later errors', (t) => {
  const cwd = folder(t);
  const errors = () => run(cwd, join(KIT, 'errors.mjs'), ['a.log']).out;
  const first = line('not a time', 'JOB_FAILED') + line('2199-01-01T00:00:00.000Z', 'SWEEP_FAILED');
  writeFileSync(join(cwd, 'a.log'), first);
  assert.match(errors(), /JOB_FAILED/);
  writeFileSync(join(cwd, 'a.log'), first + line(new Date(Date.now() + 5000).toISOString(), 'INTERNAL_ERROR'));
  assert.match(errors(), /INTERNAL_ERROR/);
});

test('trace and errors work without the catalogue and say that its texts are missing', (t) => {
  const cwd = folder(t);
  cpSync(KIT, join(cwd, 'kit'), { recursive: true });
  const log = join(KIT, 'testdata/failed.log');
  const trace = run(cwd, 'kit/trace.mjs', ['5'.repeat(32), log]);
  assert.equal(trace.status, 0, trace.all);
  assert.match(trace.out, /First failure.*INTERNAL_ERROR/);
  assert.equal(trace.out.match(/texts of the error catalogue/g).length, 1);
  const errors = run(cwd, 'kit/errors.mjs', [log]);
  assert.equal(errors.status, 0, errors.all);
  assert.match(errors.out, /1 x INTERNAL_ERROR/);
  assert.equal(errors.out.match(/texts of the error catalogue/g).length, 1);
});

/** A project as the template makes it, with the kit in tooling/debug-kit. */
function project(t) {
  const root = folder(t);
  for (const name of ['apps', 'libs', 'design/ak-default/exports', 'node_modules', 'stub']) mkdirSync(join(root, name), { recursive: true });
  writeFileSync(join(root, 'compose.yaml'), 'services: {}\n');
  writeFileSync(join(root, 'apps/main.ts'), 'export {};\n');
  writeFileSync(join(root, 'design/ak-default/exports/a.css'), '');
  cpSync(KIT, join(root, 'tooling/debug-kit'), { recursive: true });
  writeFileSync(join(root, 'stub/docker'), '#!/bin/sh\necho "stub docker" >&2\nexit 9\n');
  chmodSync(join(root, 'stub/docker'), 0o755);
  const faults = (...args) => run(root, 'tooling/debug-kit/faults.mjs', args, { PATH: `${join(root, 'stub')}${delimiter}${process.env.PATH}` });
  return { root, faults };
}

test('faults copies a project into its default folder, more than once', (t) => {
  const { root, faults } = project(t);
  const copy = join(root, '.scratch/debug-kit/test-copy');
  for (let i = 0; i < 2; i += 1) {
    const { all } = faults('good');
    // It gets as far as Docker, which is the stub.
    assert.match(all, /stub docker/);
    assert.ok(existsSync(join(copy, 'apps/main.ts')) && existsSync(join(copy, 'design/ak-default/exports/a.css')));
    assert.ok(!existsSync(join(copy, 'node_modules')) && !existsSync(join(copy, '.scratch')));
    writeFileSync(join(copy, 'left-over'), '');
  }
  faults('good');
  assert.ok(!existsSync(join(copy, 'left-over')));
});

test('faults does not empty a folder that it did not make', (t) => {
  const { root, faults } = project(t);
  mkdirSync(join(root, 'mine/good'), { recursive: true });
  writeFileSync(join(root, 'mine/good/notes.txt'), 'keep');
  const before = readdirSync(root).sort();
  for (const args of [['--work', '.'], ['--work', 'mine'], ['--out', 'mine']]) {
    const { status, all } = faults('good', ...args);
    assert.notEqual(status, 0);
    assert.match(all, /was not made by this script/);
  }
  assert.equal(readFileSync(join(root, 'mine/good/notes.txt'), 'utf8'), 'keep');
  assert.deepEqual(readdirSync(root).filter((name) => name !== '.scratch').sort(), before);
});

test('faults refuses a symbolic link as --work or --out, at its end and in the middle', { skip: process.platform === 'win32' }, (t) => {
  const { root, faults } = project(t);
  // It looks like a folder of an earlier run, so only the link itself stands between it and being written to.
  const elsewhere = folder(t);
  writeFileSync(join(elsewhere, '.made-by-faults'), '');
  writeFileSync(join(elsewhere, 'keep.txt'), 'keep');
  // In .scratch, which the copy leaves out.
  mkdirSync(join(root, '.scratch'));
  symlinkSync(elsewhere, join(root, '.scratch/link'));
  symlinkSync(join(elsewhere, 'not-there'), join(root, '.scratch/dangling'));
  const cases = [['--work', 'link/copy'], ['--work', 'link'], ['--work', 'dangling'], ['--out', 'link'], ['--out', 'link/logs']];
  const wrong = cases.flatMap(([option, path]) => {
    const { status, all } = faults('good', option, `.scratch/${path}`);
    return status !== 0 && /symbolic link/.test(all) && !/stub docker/.test(all) ? [] : [`${option} ${path}`];
  });
  assert.deepEqual(wrong, [], 'not refused');
  assert.ok(lstatSync(join(root, '.scratch/link')).isSymbolicLink() && lstatSync(join(root, '.scratch/dangling')).isSymbolicLink());
  assert.deepEqual(readdirSync(elsewhere).sort(), ['.made-by-faults', 'keep.txt']);
});
