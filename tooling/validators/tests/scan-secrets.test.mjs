// Tests for tooling/validators/scan-secrets.mjs (node:test, no dependencies; Node >= 22).
// Run: node --test 'tooling/validators/tests/*.test.mjs'
// Every fake value is joined at run time, so this file never holds a string that looks like a secret.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scanner = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'scan-secrets.mjs');
const j = (...p) => p.join('');
const FAKES = {
  'AWS access key id': j('AK', 'IA', 'ABCDEFGHIJKLMNOP'),
  'GitHub personal access token': j('gh', 'p_', 'a'.repeat(36)),
  'GitHub token': j('gh', 'o_', 'b'.repeat(36)),
  'GitHub fine-grained token': j('github', '_pat_', 'c'.repeat(40)),
  'Slack token': j('xo', 'xb-', '1234567890-abcdef'),
  'private key block': j('-----BEGIN ', 'OPENSSH ', 'PRIVATE KEY-----'),
  'bearer token': j('Bea', 'rer ', 'd'.repeat(30)),
  'postgres password': j('PG', 'PASSWORD=', 'example'),
  'connection string with a password': j('postgres', '://user:', 'example@', 'host/db'),
  JWT: j('ey', 'J', 'a'.repeat(12), '.', 'b'.repeat(12), '.', 'c'.repeat(12)),
  'Anthropic or OpenAI key': j('sk', '-ant-', 'e'.repeat(30)),
  'Google API key': j('AI', 'za', 'f'.repeat(35)),
  'npm token': j('np', 'm_', 'g'.repeat(36)),
  'Stripe live key': j('sk', '_live_', 'h'.repeat(24)),
  'Context7 key': j('ctx7', 'sk-', 'i'.repeat(24)),
  'age identity': j('AGE-', 'SECRET-KEY-1', 'J'.repeat(58)),
};

const git = (dir, ...a) => {
  const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
};
const repo = (t, files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-secrets-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-q');
  git(dir, 'config', 'user.name', 'test');
  git(dir, 'config', 'user.email', 'test@example.invalid');
  git(dir, 'config', 'commit.gpgsign', 'false');
  git(dir, 'config', 'core.hooksPath', '/dev/null');
  write(dir, files);
  return dir;
};
const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
};
const commit = (dir, msg) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', msg); };
const scan = (dir, ...a) => {
  const r = spawnSync(process.execPath, [scanner, '--root', dir, ...a], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr };
};

for (const [type, value] of Object.entries(FAKES)) {
  test(`finds and does not print: ${type}`, (t) => {
    const r = scan(repo(t, { 'docs/a.md': `first line\nvalue ${value} end\n` }));
    assert.equal(r.status, 1, r.out);
    assert.ok(r.out.includes(`SECRET docs/a.md:2 ${type} sha256=`), r.out);
    assert.ok(!r.out.includes(value), 'the value must never be printed');
  });
}

test('ordinary code and prose pass', (t) => {
  const r = scan(repo(t, { 'a.ts': 'const token: string = readToken();\n// the password field is required\n' }));
  assert.equal(r.status, 0, r.out);
});

test('a secret-bearing file name is reported and the file is not read', (t) => {
  const r = scan(repo(t, { 'app/.env.local': `${FAKES['npm token']}\n`, 'app/.env.example': 'A=\n' }));
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /SECRET-FILE app\/\.env\.local/);
  assert.doesNotMatch(r.out, /npm token|\.env\.example/);
});

test('ignored files are not scanned', (t) => {
  const r = scan(repo(t, { '.gitignore': 'private/\n', 'private/a.txt': FAKES['npm token'] }));
  assert.equal(r.status, 0, r.out);
});

test('a known fake passes only by its exact value', (t) => {
  const v = FAKES['npm token'];
  const sha256 = createHash('sha256').update(v).digest('hex');
  const allow = { 'tooling/validators/scan-secrets.allow.json': JSON.stringify({ knownFakes: [{ sha256, reason: 'test' }] }) };
  const ok = scan(repo(t, { ...allow, 'a.txt': v }));
  assert.equal(ok.status, 0, ok.out);
  assert.match(ok.out, /"knownFakes":1/);
  const other = scan(repo(t, { ...allow, 'a.txt': v.replace('g', 'z') }));
  assert.equal(other.status, 1, other.out);
});

test('--commits finds a secret that a later commit removed', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  write(dir, { 'a.txt': `${FAKES['npm token']}\n` }); commit(dir, 'add');
  write(dir, { 'a.txt': 'clean\n' }); commit(dir, 'remove');
  assert.equal(scan(dir).status, 0);
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /"commitsScanned":2/);
});

test('an unknown base or argument is an error, never a pass', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start');
  assert.equal(scan(dir, '--commits', 'missing').status, 2);
  assert.equal(scan(dir, '--bad').status, 2);
});
