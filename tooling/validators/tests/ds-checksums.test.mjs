// Tests for tooling/validators/ds-checksums.sh (node:test, no dependencies; Node >= 22): the list describes the staged blobs (PRB-DS-253).
// Run: node --test 'tooling/validators/tests/*.test.mjs'   (AK_CHECKSUMS=<file> tests another version of the script)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const script = process.env.AK_CHECKSUMS ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'ds-checksums.sh');
// Without the caller's GIT_* variables: a GIT_INDEX_FILE or GIT_DIR of another repository would make these tests write into that one (RC101-R2-03).
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_'))), GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const sha = (b) => createHash('sha256').update(b).digest('hex');

/** A small repository with design/ak-default; `files` are the bytes in the folder, everything is staged. */
const repo = (t, { files = { 'a.css': 'a {}\n', 'sub/b c.md': 'text\n' }, attributes, config = [] } = {}) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ds-checksums-'))); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...a) => { const r = spawnSync('git', a, { cwd: root, env, maxBuffer: 1 << 26 }); assert.equal(r.status, 0, `git ${a.join(' ')}: ${r.stderr}`); return r.stdout; };
  git('init', '-q'); for (const c of config) git('config', ...c);
  if (attributes) fs.writeFileSync(path.join(root, '.gitattributes'), attributes);
  const ds = path.join(root, 'design', 'ak-default');
  for (const [f, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(ds, f)), { recursive: true }); fs.writeFileSync(path.join(ds, f), text); }
  git('add', '-A');
  return { ds, git, list: path.join(ds, 'SHA256SUMS'), run: (...a) => { const r = spawnSync('bash', [script, ...a], { cwd: root, env, encoding: 'utf8' }); return { status: r.status, out: r.stdout + r.stderr }; } };
};
const blobs = (r) => Object.fromEntries(r.git('ls-files', 'design/ak-default').toString().trim().split('\n').map((f) => f.replace(/^"|"$/g, '')).filter((f) => !f.endsWith('SHA256SUMS')).map((f) => [f.replace('design/ak-default/', ''), sha(r.git('cat-file', 'blob', `:${f}`))]));
const listed = (r) => Object.fromEntries(fs.readFileSync(r.list, 'utf8').trim().split('\n').map((l) => [l.slice(66), l.slice(0, 64)]));

test('the list has the hash of each staged blob, and --check accepts it', (t) => {
  const r = repo(t); const w = r.run(); assert.equal(w.status, 0, w.out); assert.deepEqual(listed(r), blobs(r));
  r.git('add', '-A'); const c = r.run('--check'); assert.equal(c.status, 0, c.out);
  assert.equal(spawnSync('sha256sum', ['-c', '--quiet', 'SHA256SUMS'], { cwd: r.ds }).status, 0);
});

const refused = (r) => { const w = r.run(); assert.equal(w.status, 1, `it wrote a list: ${w.out}`); assert.match(w.out, /not the bytes that are staged.*a\.css/s); assert.ok(!fs.existsSync(r.list)); };

test('refused: git stores LF, the folder has CRLF', (t) => {
  const r = repo(t, { files: { 'a.css': 'a {}\r\n' }, attributes: '* text=auto\n' });
  assert.equal(r.git('cat-file', 'blob', ':design/ak-default/a.css').toString(), 'a {}\n'); // the difference is real, and git diff does not show it
  r.git('diff', '--quiet'); refused(r);
});

test('refused: a clean filter stores other bytes than the folder has', (t) => {
  const r = repo(t, { attributes: '*.css filter=up\n', config: [['filter.up.clean', 'tr a-z A-Z'], ['filter.up.smudge', 'tr A-Z a-z']] });
  assert.equal(r.git('cat-file', 'blob', ':design/ak-default/a.css').toString(), 'A {}\n'); r.git('diff', '--quiet'); refused(r);
});

test('refused: a change that git was told not to look at (assume-unchanged)', (t) => {
  const r = repo(t); r.git('update-index', '--assume-unchanged', 'design/ak-default/a.css'); fs.writeFileSync(path.join(r.ds, 'a.css'), 'b {}\n'); r.git('diff', '--quiet'); refused(r);
});

test('--check fails when the list describes the folder and not the blobs', (t) => {
  const r = repo(t, { files: { 'a.css': 'a {}\r\n' }, attributes: 'a.css text\n' });
  fs.writeFileSync(r.list, `${sha('a {}\r\n')}  a.css\n`); r.git('add', '-A'); const c = r.run('--check'); assert.equal(c.status, 1, c.out); assert.match(c.out, /a\.css/);
});

test('changes that are not staged are refused, as before', (t) => {
  const r = repo(t); fs.writeFileSync(path.join(r.ds, 'a.css'), 'c {}\n'); const w = r.run(); assert.equal(w.status, 1); assert.match(w.out, /not staged/);
});

// RC101-R2-01: the commit takes the staged list, and git diff does not show each difference between it and the list in the folder
test('--check fails when the staged list differs from the list in the folder (assume-unchanged), whichever of the two is wrong', (t) => {
  const r = repo(t); assert.equal(r.run().status, 0); const good = fs.readFileSync(r.list, 'utf8'), wrong = good.replace(/^[0-9a-f]{64}/, '0'.repeat(64)); assert.notEqual(good, wrong);
  const set = (staged, folder) => { r.git('update-index', '--no-assume-unchanged', 'design/ak-default/SHA256SUMS'); fs.writeFileSync(r.list, staged); r.git('add', '-A'); r.git('update-index', '--assume-unchanged', 'design/ak-default/SHA256SUMS'); fs.writeFileSync(r.list, folder); r.git('diff', '--quiet'); return r.run('--check'); };
  r.git('add', '-A'); for (const [staged, folder] of [[wrong, good], [good, wrong], [good.trimEnd(), good], [good, good.trimEnd()]]) { const c = set(staged, folder); assert.equal(c.status, 1, c.out); }
  const c = set(good, good); assert.equal(c.status, 0, c.out);
});

test('--check fails when a clean filter stages another list than the folder has', (t) => {
  const r = repo(t, { attributes: 'SHA256SUMS filter=up\n', config: [['filter.up.clean', 'tr a-z A-Z'], ['filter.up.smudge', 'tr A-Z a-z']] });
  assert.equal(r.run().status, 0); r.git('add', '-A'); r.git('diff', '--quiet'); assert.match(r.git('cat-file', 'blob', ':design/ak-default/SHA256SUMS').toString(), /A\.CSS/);
  const c = r.run('--check'); assert.equal(c.status, 1, c.out); assert.match(c.out, /staged SHA256SUMS/);
});

test('these tests leave another repository alone when the caller has GIT_INDEX_FILE, GIT_DIR and the like (RC101-R2-03)', (t) => {
  const { NODE_TEST_CONTEXT, ...clean } = env; // with it, the inner node --test would run nothing
  for (const vars of [(d) => ({ GIT_INDEX_FILE: path.join(d, 'index') }), (d) => ({ GIT_DIR: d, GIT_WORK_TREE: path.join(d, '..') }), (d) => ({ GIT_OBJECT_DIRECTORY: path.join(d, 'objects') }), (d) => ({ GIT_COMMON_DIR: d })]) {
    const victim = repo(t, { files: { 'sentinel.txt': 'sentinel\n' } }), dir = path.join(victim.ds, '..', '..', '.git'), v = vars(dir);
    const state = () => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).sort().map((f) => `${path.relative(dir, f)} ${sha(fs.readFileSync(f))}`).join('\n');
    const before = state(); const r = spawnSync(process.execPath, ['--test', '--test-name-pattern', 'the list has the hash', fileURLToPath(import.meta.url)], { env: { ...clean, ...v }, encoding: 'utf8' });
    assert.ok(state() === before, `the other repository changed with ${Object.keys(v)}`); assert.equal(r.status, 0, `${Object.keys(v)}: ${r.stdout}${r.stderr}`); assert.match(r.stdout, /pass 1\b/); }
});
