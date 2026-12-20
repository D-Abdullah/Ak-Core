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
const ALLOW = 'tooling/validators/scan-secrets.allow.json';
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

// Inherited GIT_* variables would send the writes of a test into another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (dir, ...a) => {
  const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', env });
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
const scanEnv = (extra, dir, ...a) => {
  const r = spawnSync(process.execPath, [scanner, '--root', dir, ...a], { encoding: 'utf8', env: { ...env, ...extra } });
  return { status: r.status, out: r.stdout + r.stderr };
};
const scan = (dir, ...a) => scanEnv({}, dir, ...a);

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
  const names = ['app/.env', 'app/.env.local', 'app/.env.example', 'app/.env-prod', 'app/.envrc.local', 'prod.env', 'infra/secrets/a.txt', 'x/server.key'];
  const r = scan(repo(t, Object.fromEntries(names.map((n) => [n, `${FAKES['npm token']}\n`]))));
  assert.equal(r.status, 1, r.out);
  for (const n of names) assert.ok(r.out.includes(`SECRET-FILE ${n}\n`), `${n}\n${r.out}`);
  assert.doesNotMatch(r.out, /npm token/);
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

test('a secret after a line that looks like a patch header is found and never printed', (t) => {
  const [a, b] = [FAKES['npm token'], FAKES['Google API key']];
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  write(dir, { 'a.txt': `++ ${a}\n${b}\n` }); commit(dir, 'add');
  write(dir, { 'a.txt': 'clean\n' }); commit(dir, 'remove');
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /a\.txt:1 npm token/);
  assert.match(r.out, /a\.txt:2 Google API key/);
  assert.ok(!r.out.includes(a) && !r.out.includes(b), 'no value is printed');
});

test('a secret file that a later commit removed is reported by its name', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  write(dir, { 'home/.netrc': 'machine example.invalid\n' }); commit(dir, 'add');
  fs.rmSync(path.join(dir, 'home/.netrc')); commit(dir, 'remove');
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /SECRET-FILE commit [0-9a-f]{10} home\/\.netrc/);
});

test('attributes cannot hide a file in the history', (t) => {
  const dir = repo(t, { '.gitattributes': '*.txt -diff\n', 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  write(dir, { 'a.txt': `${FAKES['npm token']}\n` }); commit(dir, 'add');
  write(dir, { 'a.txt': 'clean\n' }); commit(dir, 'remove');
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /a\.txt:1 npm token/);
});

test('a secret in a commit message is found', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  write(dir, { 'a.txt': 'next\n' }); commit(dir, `message ${FAKES['npm token']}`);
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.ok(!r.out.includes(FAKES['npm token']));
});

test('a staged secret is found after the working tree was cleaned or the file deleted', (t) => {
  const dir = repo(t, { 'a.txt': `${FAKES['npm token']}\n`, 'b.txt': `${FAKES['Google API key']}\n` });
  git(dir, 'add', '-A');
  write(dir, { 'a.txt': 'clean\n' }); fs.rmSync(path.join(dir, 'b.txt'));
  const r = scan(dir);
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /SECRET staged a\.txt:1 npm token/);
  assert.match(r.out, /SECRET staged b\.txt:1 Google API key/);
});

test('a scan that starts in a subfolder covers the whole repository', (t) => {
  const dir = repo(t, { 'a.txt': FAKES['npm token'], 'sub/b.txt': 'clean\n' });
  assert.equal(scan(path.join(dir, 'sub')).status, 1);
});

test('UTF-16 text is scanned', (t) => {
  const dir = repo(t, {});
  fs.writeFileSync(path.join(dir, 'a.txt'), Buffer.from(FAKES['npm token'], 'utf16le'));
  assert.equal(scan(dir).status, 1);
});

test('a secret in a file name is reported without the name', (t) => {
  const r = scan(repo(t, { [`${FAKES['npm token']}.txt`]: 'clean\n' }));
  assert.equal(r.status, 1, r.out);
  assert.ok(!r.out.includes(FAKES['npm token']));
});

test('an allow list that is a link or is not valid stops the scan and prints nothing of it', (t) => {
  const canary = 'CANARY-TEXT';
  const outside = repo(t, { 'x.json': `${canary} not json` });
  const linked = repo(t, { 'a.txt': 'clean\n' });
  fs.mkdirSync(path.join(linked, 'tooling/validators'), { recursive: true });
  fs.symlinkSync(path.join(outside, 'x.json'), path.join(linked, ALLOW));
  const bad = repo(t, { [ALLOW]: `${canary} not json` });
  const shape = repo(t, { [ALLOW]: '{"knownFakes": {}}' });
  for (const dir of [linked, bad, shape]) {
    const r = scan(dir);
    assert.equal(r.status, 2, r.out);
    assert.ok(!r.out.includes(canary), r.out);
  }
});

test('a tracked folder replaced by a link is not followed', (t) => {
  const outside = repo(t, { 'b.txt': FAKES['npm token'] });
  const dir = repo(t, { 'sub/b.txt': 'clean\n' });
  git(dir, 'add', '-A');
  fs.rmSync(path.join(dir, 'sub'), { recursive: true });
  fs.symlinkSync(outside, path.join(dir, 'sub'));
  const r = scan(dir);
  assert.equal(r.status, 0, r.out);
});

test('a shallow clone is an error for --commits, never a pass', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); write(dir, { 'a.txt': 'next\n' }); commit(dir, 'next');
  const clone = path.join(repo(t, {}), 'clone');
  git(dir, 'clone', '-q', '--depth', '1', `file://${dir}`, clone);
  assert.equal(scan(clone, '--commits', 'HEAD').status, 2);
});

test('--commits refuses an allow list that is not committed', (t) => {
  const v = FAKES['npm token'];
  const dir = repo(t, { [ALLOW]: '{"knownFakes": []}', 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  write(dir, { 'a.txt': v }); commit(dir, 'add');
  const sha256 = createHash('sha256').update(v).digest('hex');
  write(dir, { [ALLOW]: JSON.stringify({ knownFakes: [{ sha256, reason: 'test' }] }) });
  assert.equal(scan(dir, '--commits', 'base').status, 2);
  commit(dir, 'exception');
  assert.equal(scan(dir, '--commits', 'base').status, 0);
});

test('an ambiguous base is an error, never a pass', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  write(dir, { 'a.txt': FAKES['npm token'] }); commit(dir, 'add');
  write(dir, { 'a.txt': 'clean\n' }); commit(dir, 'remove');
  git(dir, 'tag', 'origin/main');
  assert.equal(scan(dir, '--commits', 'origin/main').status, 2);
  assert.equal(scan(dir, '--commits', 'refs/remotes/origin/main').status, 1);
});

test('a token inside a longer file name is not printed', (t) => {
  const r = scan(repo(t, { [`backup_${FAKES['npm token']}.key`]: 'clean\n' }));
  assert.equal(r.status, 1, r.out);
  assert.ok(!r.out.includes(FAKES['npm token']), r.out);
});

test('a secret between NUL bytes, or in UTF-16 after other letters, is found', (t) => {
  const v = FAKES['npm token'];
  const le = Buffer.from(`\u4e2d${v}`, 'utf16le');
  const cases = { nul: Buffer.from(`field\0${v}\0next`), le, be: Buffer.from(le).swap16(), odd: Buffer.concat([Buffer.from('x'), le]) };
  for (const [name, bytes] of Object.entries(cases)) {
    const dir = repo(t, {});
    fs.writeFileSync(path.join(dir, 'a.bin'), bytes);
    const r = scan(dir);
    assert.equal(r.status, 1, `${name}: ${r.out}`);
    assert.ok(!r.out.includes(v), name);
  }
});

test('inherited git variables do not change which repository is scanned', (t) => {
  const other = repo(t, { 'a.txt': 'clean\n' });
  const dir = repo(t, { 'a.txt': FAKES['npm token'] });
  const r = scanEnv({ GIT_DIR: path.join(other, '.git'), GIT_WORK_TREE: other }, dir);
  assert.equal(r.status, 1, r.out);
});

test('a file name that is not valid UTF-8 is an error, never a pass', { skip: process.platform !== 'linux' }, (t) => {
  const dir = repo(t, {});
  fs.writeFileSync(Buffer.concat([Buffer.from(path.join(dir, 'a')), Buffer.from([0xff])]), FAKES['npm token']);
  assert.equal(scan(dir).status, 2);
});

test('a submodule entry with a secret file name is reported from the history', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  git(dir, 'update-index', '--add', '--cacheinfo', `160000,${'1'.repeat(40)},.env.example`); git(dir, 'commit', '-q', '-m', 'add');
  git(dir, 'rm', '-q', '--cached', '.env.example'); git(dir, 'commit', '-q', '-m', 'remove');
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /SECRET-FILE commit [0-9a-f]{10} \.env\.example/);
});

test('an allow list entry with a wrong type or an empty reason is an error', (t) => {
  const sha256 = 'a'.repeat(64);
  for (const e of [{ sha256: [sha256], reason: 'x' }, { sha256, reason: [] }, { sha256, reason: '  ' }, null]) {
    assert.equal(scan(repo(t, { [ALLOW]: JSON.stringify({ knownFakes: [e] }) })).status, 2, JSON.stringify(e));
  }
});

test('a token inside an ordinary file name is found, also after its removal', (t) => {
  const dir = repo(t, { 'a.txt': 'start\n' });
  commit(dir, 'start'); git(dir, 'tag', 'base');
  const name = `backup_${FAKES['npm token']}.txt`;
  write(dir, { [name]: 'clean\n' });
  assert.equal(scan(dir).status, 1);
  commit(dir, 'add'); fs.rmSync(path.join(dir, name)); commit(dir, 'remove');
  const r = scan(dir, '--commits', 'base');
  assert.equal(r.status, 1, r.out);
  assert.ok(!r.out.includes(FAKES['npm token']), r.out);
});

test('--commits refuses a committed allow list that was deleted', (t) => {
  const dir = repo(t, { [ALLOW]: '{"knownFakes": []}' });
  commit(dir, 'start'); fs.rmSync(path.join(dir, ALLOW));
  assert.equal(scan(dir, '--commits', 'HEAD').status, 2);
});

test('a token directly after other letters in the content is found', (t) => {
  const v = FAKES['GitHub personal access token'];
  for (const before of ['{"log":"line\\n', '\u001b[32m', 'backup_']) {
    const r = scan(repo(t, { 'a.json': `${before}${v}` }));
    assert.equal(r.status, 1, JSON.stringify(before) + r.out);
    assert.ok(!r.out.includes(v));
  }
});

test('a password after other letters is found, and no hash of it is printed', (t) => {
  const v = FAKES['postgres password'];
  for (const before of ['{"cmd":"set -e\\n', 'MY_']) {
    const r = scan(repo(t, { 'a.json': `${before}${v} psql"}` }));
    assert.equal(r.status, 1, JSON.stringify(before) + r.out);
    assert.ok(r.out.includes('postgres password sha256=withheld'), r.out);
  }
});

test('a password that starts with a backslash and S is found', (t) => {
  const r = scan(repo(t, { 'a.txt': j('PG', 'PASSWORD=', '\\Secret1') }));
  assert.equal(r.status, 1, r.out);
});

test('no hash confirms a guess of a password, in content or in a file name', (t) => {
  const name = `${FAKES['postgres password']}.txt`;
  const r = scan(repo(t, { [name]: 'x', 'b.txt': FAKES['connection string with a password'] }));
  assert.equal(r.status, 1, r.out);
  assert.ok(r.out.includes('connection string with a password sha256=withheld'), r.out);
  assert.ok(r.out.includes('<path withheld>'), r.out);
  assert.ok(!r.out.includes(createHash('sha256').update(name).digest('hex').slice(0, 16)), r.out);
});
