// Tests of review.mjs on throwaway repositories. Each refusal has a case that only that refusal stops.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOL = path.join(HERE, 'review.mjs');
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
const temp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'review-test-')); made.push(d); return d; };
// Built at run time, so that this file holds nothing that looks like a key.
const FAKE_KEY = `AKIA${'Z'.repeat(16)}`;
const ENV_FILE = ['.', 'env'].join('');
const REQUEST = ['Request', 'Done when', 'Applies', 'How to run', 'Test users and sample data', 'Known gaps']
  .map((s) => `## ${s}\ntext for ${s}\n`).join('\n');

const run = (dir, ...args) => spawnSync(process.execPath, [TOOL, ...args], { cwd: dir, encoding: 'utf8' });
const git = (dir, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
const commit = (dir, files, message = 'change') => {
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    if (text === null) fs.rmSync(path.join(dir, name)); else fs.writeFileSync(path.join(dir, name), text);
  }
  git(dir, 'add', '-A', '-f', ...Object.keys(files)); git(dir, 'commit', '-qm', message);
  return git(dir, 'rev-parse', 'HEAD');
};
// A repository with a base commit, one change and a passed check.
const fixture = (change = { 'src/total.js': 'export const total = 2;\n' }, { request = REQUEST, base: extra = {}, check = true } = {}) => {
  const dir = temp(); git(dir, 'init', '-q');
  const base = commit(dir, { '.gitignore': '.scratch/\n', 'src/total.js': 'export const total = 1;\n', 'src/cart.js': "import { total } from './total.js';\n", ...extra });
  const head = commit(dir, change, 'WRITER_REASONING it is correct because I say so');
  const file = path.join(temp(), 'request.md'); fs.writeFileSync(file, request);
  if (check) assert.equal(run(dir, 'check', '--name', 'unit', '--', 'true').status, 0);
  return { dir, base, head, file };
};
const pack = (f, ...more) => run(f.dir, 'pack', '--base', f.base, '--request', f.file, ...more);
const refused = (r, pattern) => { assert.equal(r.status, 1, r.stdout); assert.match(r.stderr, pattern); };

test('the pack holds the task, the diff, the checks, the callers and one core list, without commit messages', () => {
  const f = fixture(); const r = pack(f);
  assert.equal(r.status, 0, r.stderr);
  const dir = r.stdout.trim();
  const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8');
  assert.match(read('pack.md'), /text for Done when[\s\S]*src\/total\.js:1[\s\S]*src\/cart\.js:1[\s\S]*unit: `true` exit 0/);
  const core = fs.readFileSync(path.join(HERE, 'standards.md'), 'utf8').split(/^(?=## )/m).find((p) => p.startsWith('## Core')).trim();
  assert.ok(read('pack.md').includes(core));
  assert.ok(read('codex-input.md').includes(core));
  // Codex gets all in one text; the other two are sent to the pack that holds the same list.
  assert.match(read('codex-input.md'), /\+export const total = 2;/);
  assert.match(read('claude-brief.md'), /pack\.md/);
  assert.match(read('person.md'), /pack\.md/);
  for (const n of fs.readdirSync(dir)) assert.doesNotMatch(read(n), /WRITER_REASONING/);
});

test('refuses a result of another commit', () => {
  const f = fixture(); commit(f.dir, { 'src/total.js': 'export const total = 3;\n' });
  refused(pack(f), /belongs to commit/);
});
test('refuses without a result, and with a failed one', () => {
  refused(pack(fixture(undefined, { check: false })), /no check results/);
  const f = fixture();
  assert.equal(run(f.dir, 'check', '--name', 'bad', '--', 'false').status, 1);
  refused(pack(f), /"bad" failed/);
});
test('refuses a tree that is not committed, for a check and for a pack', () => {
  const f = fixture(); fs.writeFileSync(path.join(f.dir, 'loose.js'), 'x\n');
  refused(run(f.dir, 'check', '--name', 'unit', '--', 'true'), /uncommitted/);
  refused(pack(f), /uncommitted/);
});
test('refuses a request with a part missing or a part that does not belong', () => {
  refused(pack(fixture(undefined, { request: REQUEST.replace('## Known gaps\ntext for Known gaps\n', '') })), /no "Known gaps"/);
  refused(pack(fixture(undefined, { request: `${REQUEST}\n## Why it is right\nbecause\n` })), /does not belong/);
  refused(pack(fixture(undefined, { request: `trust me\n${REQUEST}` })), /outside its sections/);
});
test('refuses a deleted environment file, a secret in the request and a secret on a removed line', () => {
  refused(pack(fixture({ [ENV_FILE]: null }, { base: { [ENV_FILE]: 'A=1\n' } })), /may hold a secret/);
  refused(pack(fixture(undefined, { request: REQUEST.replace('text for How to run', FAKE_KEY) })), /would hold a secret/);
  const removed = pack(fixture({ 'src/key.js': 'export {};\n' }, { base: { 'src/key.js': `const k = '${FAKE_KEY}';\n` } }));
  refused(removed, /would hold a secret/);
  assert.doesNotMatch(removed.stdout + removed.stderr, new RegExp(FAKE_KEY));
});
test('a high-risk file cannot be called normal', () => {
  refused(pack(fixture({ 'src/auth/session.js': 'export {};\n' }), '--lane', 'normal'), /cannot be reviewed as normal/);
});
test('pages need eight pictures of this commit', () => {
  const f = fixture({ 'src/Cart.tsx': 'export {};\n' });
  refused(pack(f), /give --pictures/);
  const dir = temp();
  fs.writeFileSync(path.join(dir, 'commit.txt'), f.base);
  refused(pack(f, '--pictures', dir), /not from this commit/);
  fs.writeFileSync(path.join(dir, 'commit.txt'), f.head);
  const names = ['phone', 'desktop'].flatMap((s) => ['ar', 'en'].flatMap((l) => ['light', 'dark'].map((m) => `cart-${s}-${l}-${m}.png`)));
  names.slice(1).forEach((n) => fs.writeFileSync(path.join(dir, n), ''));
  refused(pack(f, '--pictures', dir), /picture is missing/);
  fs.writeFileSync(path.join(dir, names[0]), '');
  assert.equal(pack(f, '--pictures', dir).status, 0);
});

const findings = (head, extra = {}) => ({
  head, reviewer: 'one', result: 'pass', summary: 's', findings: [], seeIt: ['open it'], ownerDecisions: [],
  coverage: Array.from({ length: 10 }, (_, i) => ({ standard: i + 1, state: 'checked', note: 'read' })), ...extra,
});
const finding = { id: 'F1', severity: 'major', file: 'a', line: 1, title: 't', case: 'c', evidence: 'e', recommendation: 'r', testToProve: null, confidence: 'likely' };
const pageOf = (f, lane, ...reports) => {
  const dir = pack(f, ...(lane ? ['--lane', lane] : [])).stdout.trim();
  const files = reports.map((r, i) => { const p = path.join(temp(), `${i}.json`); fs.writeFileSync(p, JSON.stringify(r)); return p; });
  return run(f.dir, 'page', dir, ...files);
};

test('the owner page shows result, steps, majors, gaps and decisions', () => {
  const f = fixture();
  const r = pageOf(f, null, findings(f.head, { result: 'fix-first', findings: [finding], ownerDecisions: ['price'] }));
  assert.equal(r.status, 3);
  assert.match(r.stdout, /Result: fix first[\s\S]*open it[\s\S]*major: t \(a:1\)[\s\S]*Not checked:\n- none[\s\S]*price/);
  assert.equal(pageOf(f, null, findings(f.head)).status, 0);
  // The same place from two reviewers is one line that keeps both titles.
  const both = pageOf(f, 'high', findings(f.head, { result: 'fix-first', findings: [finding] }),
    findings(f.head, { reviewer: 'two', result: 'fix-first', findings: [{ ...finding, title: 'u' }] }));
  assert.match(both.stdout, /- major: t \/ u \(a:1\)\n\nNot checked/);
});
test('refuses findings that are incomplete or contradict themselves', () => {
  const f = fixture();
  const bad = (extra, pattern) => refused(pageOf(f, null, findings(f.head, extra)), pattern);
  bad({ head: f.base }, /another commit/);
  bad({ reviewer: ' ' }, /not named/);
  bad({ coverage: findings('').coverage.slice(1) }, /ten standards/);
  bad({ coverage: findings('').coverage.map((c) => ({ ...c, note: '' })) }, /needs a note/);
  bad({ findings: [finding] }, /pass cannot hold/);
  bad({ extra: 1 }, /unknown field/);
  bad({ result: 'fine' }, /must be one of/);
  bad({ findings: [{ ...finding, line: 'x' }] }, /wrong type/);
  bad({ summary: undefined }, /is missing/);
});
test('high-risk work needs two reviewers, and a gap is never a pass', () => {
  const f = fixture();
  refused(pageOf(f, 'high', findings(f.head)), /two different reviewers/);
  const dir = pack(f, '--lane', 'high').stdout.trim();
  const one = path.join(temp(), 'one.json'); fs.writeFileSync(one, JSON.stringify(findings(f.head)));
  assert.equal(run(f.dir, 'verify', dir, one).status, 0);
  refused(run(f.dir, 'verify', dir), /usage: verify/);
  fs.writeFileSync(one, JSON.stringify(findings(f.base)));
  refused(run(f.dir, 'verify', dir, one), /another commit/);
  refused(pageOf(f, 'high', findings(f.head), findings(f.head)), /two different reviewers/);
  const gap = findings('').coverage.map((c) => (c.standard === 3 ? { ...c, state: 'not-checked', note: 'no server' } : c));
  const r = pageOf(f, 'high', findings(f.head, { coverage: gap }), findings(f.head, { reviewer: 'two', coverage: gap }));
  assert.equal(r.status, 3);
  assert.match(r.stdout, /could not judge[\s\S]*standard 3: no server/);
});

test('refuses wrong use instead of guessing', () => {
  const f = fixture();
  const base = ['pack', '--base', f.base, '--request', f.file];
  refused(run(f.dir, 'pack', '--request', f.file), /base is missing/);
  refused(run(f.dir, 'pack', '--base', 'no-such-ref', '--request', f.file), /git merge-base failed/);
  refused(run(f.dir, 'pack', '--base', f.head, '--request', f.file), /change is empty/);
  refused(run(f.dir, 'pack', '--base', f.base), /request file is missing/);
  refused(run(f.dir, ...base, '--force', 'yes'), /unknown or incomplete option/);
  refused(run(f.dir, ...base, '--lane', 'low'), /normal or high/);
  refused(run(f.dir, ...base, '--kind', 'games'), /unknown kind/);
  refused(run(f.dir, 'check', '--', 'true'), /usage: check/);
  refused(run(f.dir, 'page', 'only-the-folder'), /usage: page/);
  refused(run(f.dir, 'page', pack(f).stdout.trim(), f.file), /not readable JSON/);
});
test('refuses a check that moves the commit, a .scratch that Git sees, and a secret elsewhere in the repository', () => {
  const f = fixture();
  const move = ['git', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'x'];
  refused(run(f.dir, 'check', '--name', 'moves', '--', ...move), /commit changed/);
  refused(run(fixture(undefined, { base: { '.gitignore': '' }, check: false }).dir, 'check', '--name', 'unit', '--', 'true'), /not ignored/);
  // The changed files are clean; only the scan of the whole repository sees this one.
  refused(pack(fixture(undefined, { base: { 'src/old.js': `const k = '${FAKE_KEY}';\n` } })), /secret scan did not pass/);
});

// No Codex call is made here: this checks what the adapter would send.
test('the Codex form stands alone and its schema fits strict structured output', () => {
  const walk = (s) => {
    if (s.properties) {
      assert.deepEqual([...s.required].sort(), Object.keys(s.properties).sort());
      assert.equal(s.additionalProperties, false);
      Object.values(s.properties).forEach(walk);
    }
    if (s.items) walk(s.items);
  };
  const f = fixture();
  const dir = pack(f).stdout.trim();
  walk(JSON.parse(fs.readFileSync(path.join(dir, 'findings.schema.json'), 'utf8')));
  const input = fs.readFileSync(path.join(dir, 'codex-input.md'), 'utf8');
  for (const part of [/## What counts as a finding/, /## Core/, /## Done when/, /## Checks on/, /## Diff\ndiff --git/, /\nMATERIAL-[0-9a-f]{16}>>>\n$/]) assert.match(input, part);
  // The empty form says that nothing was looked at, so handing it in unchanged cannot pass.
  refused(run(f.dir, 'page', dir, path.join(dir, 'findings.json')), /not named/);
});
