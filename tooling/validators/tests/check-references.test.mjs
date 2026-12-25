// Tests for tooling/validators/check-references.mjs (node:test, no dependencies; Node >= 22).
// Run: node --test 'tooling/validators/tests/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const checker = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-references.mjs');
const fence = '```';

const run = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-refs-'));
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
  const r = spawnSync(process.execPath, [checker, '--root', dir, '--strict-ids'], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: r.status, summary: JSON.parse(r.stdout.split('\n')[0]), out: r.stdout };
};

const defined = '| FR-001 | A defined requirement |\n\nSee FR-001.\n';

test('IDs inside example fences are exempt and counted in the summary', () => {
  const doc = `${defined}\n${fence}yaml example\nrequirementRefs: [FR-031, FR-032]\n${fence}\n\n${fence}json example\n{ "scope": "FR-088" }\n${fence}\n`;
  const r = run({ 'a.md': doc });
  assert.equal(r.status, 0, r.out);
  assert.equal(r.summary.exampleReferencesExempted, 3);
  assert.equal(r.summary.unresolvedIdReferences, 0);
  assert.doesNotMatch(r.out, /UNRESOLVED-ID/);
});

test('IDs in ordinary fences and prose are still reported', () => {
  const doc = `${defined}\n${fence}yaml\nrequirementRefs: [FR-031]\n${fence}\n\nProse cites FR-099.\n`;
  const r = run({ 'a.md': doc });
  assert.equal(r.status, 1);
  assert.equal(r.summary.exampleReferencesExempted, 0);
  assert.equal(r.summary.unresolvedIdReferences, 2);
  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-031/);
  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-099/);
});

test('the example flag ends with its fence', () => {
  const doc = `${defined}\n${fence}yaml example\nx: FR-031\n${fence}\n\nAfter the fence FR-032 is real text.\n`;
  const r = run({ 'a.md': doc });
  assert.equal(r.status, 1);
  assert.equal(r.summary.exampleReferencesExempted, 1);
  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-032/);
});

// Links: a folder with files, as a Git repository or not. GIT_* variables of a hook must not reach these calls.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const links = (t, files, { git = true, tracked = [] } = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-refs-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  for (const args of git ? [['init', '-q'], ['config', 'user.name', 'Test'], ['config', 'user.email', 'test@example.invalid'], ...tracked.map((f) => ['add', '-f', f])] : []) {
    assert.equal(spawnSync('git', args, { cwd: dir, env }).status, 0, args.join(' '));
  }
  const r = spawnSync(process.execPath, [checker, '--root', dir], { env, encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr };
};
const broken = '[gone](gone.md)\n';

test('a broken link in an ignored folder or file does not count', (t) => {
  const r = links(t, { '.gitignore': 'tmp/\nnotes.md\n', 'a.md': 'text\n', 'tmp/deep/b.md': broken, 'notes.md': broken });
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /"files":1,/);
});

test('a broken link in an untracked file that is not ignored counts', (t) => {
  const r = links(t, { '.gitignore': 'tmp/\n', 'new folder/طلب.md': broken, 'tmp/b.md': broken });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /BROKEN-LINK new folder\/طلب\.md:1/);
  assert.doesNotMatch(r.out, /BROKEN-LINK tmp/);
});

test('a tracked file inside an ignored folder still counts', (t) => {
  const r = links(t, { '.gitignore': 'tmp/\n', 'tmp/kept.md': broken, 'tmp/b.md': broken }, { tracked: ['tmp/kept.md'] });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /BROKEN-LINK tmp\/kept\.md:1/);
  assert.doesNotMatch(r.out, /BROKEN-LINK tmp\/b\.md/);
});

test('a link to an existing file that Git ignores is broken', (t) => {
  const r = links(t, { '.gitignore': 'tmp/\nnotes.md\n', 'a.md': '[x](tmp/deep/b.md)\n[y](notes.md)\n[z](kept.md)\n', 'tmp/deep/b.md': 'x\n', 'notes.md': 'x\n', 'kept.md': 'x\n' });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /"brokenLinks":2,/);
  assert.match(r.out, /BROKEN-LINK a\.md:1 .*Git ignores the target/);
});

test('outside a Git repository every folder is read', (t) => {
  const r = links(t, { '.gitignore': 'tmp/\n', 'tmp/b.md': broken }, { git: false });
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /BROKEN-LINK tmp\/b\.md:1/);
});
