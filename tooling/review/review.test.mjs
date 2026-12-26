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
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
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
  assert.match(read('pack.json'), /"id"/);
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
  refused(pack(fixture(undefined, { request: REQUEST.replace('text for How to run', `run with ${FAKE_KEY}`) })), /would hold a secret/);
  const removed = pack(fixture({ 'src/key.js': 'export {};\n' }, { base: { 'src/key.js': `const k = '${FAKE_KEY}';\n` } }));
  refused(removed, /would hold a secret/);
  assert.doesNotMatch(removed.stdout + removed.stderr, new RegExp(FAKE_KEY));
});
test('a secret file renamed to a harmless name is still refused', () => {
  const key = ['server', 'pem'].join('.');
  // Nearly the same content, so that Git would take it for a rename and show only the new name, if it were let.
  const text = 'line one\nline two\nline three\nline four\n';
  refused(pack(fixture({ [key]: null, 'notes.txt': `${text}line five\n` }, { base: { [key]: text } })), /may hold a secret/);
});
test('raw self-test transcripts stay out of the diff, and the pack names them', () => {
  const runs = ['ai/prep/evidence/codex-selftest/runs/a.log', 'ai/evidence/codex-selftest/runs/b.json'];
  const f = fixture({ ...Object.fromEntries(runs.map((r) => [r, 'HOSTILE-TEXT\n'])), 'src/total.js': 'export const total = 2;\n' });
  const dir = pack(f).stdout.trim();
  const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8');
  for (const n of ['diff.patch', 'codex-input.md']) assert.doesNotMatch(read(n), /HOSTILE-TEXT/);
  assert.match(read('diff.patch'), /total = 2/);
  assert.match(read('pack.md'), /Left out of the diff/);
  const left = read('pack.md').split('Left out of the diff')[1].split('\n\n')[0];
  for (const r of runs) assert.ok(left.includes(`\n- ${r}`), `not named as left out: ${r}`);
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
  names.slice(1).forEach((n) => fs.writeFileSync(path.join(dir, n), PNG));
  refused(pack(f, '--pictures', dir), /picture is missing/);
  fs.writeFileSync(path.join(dir, names[0]), '');
  refused(pack(f, '--pictures', dir), /not a picture/);
  fs.writeFileSync(path.join(dir, names[0]), PNG);
  assert.equal(pack(f, '--pictures', dir).status, 0);
});

const findings = (head, extra = {}) => ({
  pack: '', head, reviewer: 'one', result: 'pass', summary: 's', findings: [], seeIt: ['open it'], ownerDecisions: [],
  coverage: Array.from({ length: 10 }, (_, i) => ({ standard: i + 1, state: 'checked', note: 'read it' })), ...extra,
});
const finding = { id: 'F1', severity: 'major', file: 'src/total.js', line: 1, title: 't', case: 'c', evidence: 'e', recommendation: 'r', testToProve: null, confidence: 'likely' };
const idOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'pack.json'), 'utf8')).id;
// A findings file as a reviewer of this pack would hand it in; a report that names a pack keeps it.
const save = (dir, report, name = 'r.json') => {
  const p = path.join(temp(), name); fs.writeFileSync(p, JSON.stringify({ ...report, pack: report.pack || idOf(dir) })); return p;
};
const pageOf = (f, lane, ...reports) => {
  const dir = pack(f, ...(lane ? ['--lane', lane] : [])).stdout.trim();
  const files = reports.map((r, i) => save(dir, r, `${i}.json`));
  return run(f.dir, 'page', dir, ...files);
};

test('the owner page shows result, steps, majors, gaps and decisions', () => {
  const f = fixture();
  const r = pageOf(f, null, findings(f.head, { result: 'fix-first', findings: [finding], ownerDecisions: ['price'] }));
  assert.equal(r.status, 3);
  assert.match(r.stdout, /Result: fix first[\s\S]*open it[\s\S]*major: t \(src\/total\.js:1\)[\s\S]*Not checked:\n- none[\s\S]*price/);
  assert.equal(pageOf(f, null, findings(f.head)).status, 0);
  // The same place from two reviewers is one line that keeps both titles.
  const both = pageOf(f, 'high', findings(f.head, { result: 'fix-first', findings: [finding] }),
    findings(f.head, { reviewer: 'two', result: 'fix-first', findings: [{ ...finding, title: 'u' }] }));
  assert.match(both.stdout, /- major: t \/ u \(src\/total\.js:1\)\n\nNot checked/);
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
  const one = save(dir, findings(f.head), 'one.json');
  assert.equal(run(f.dir, 'verify', dir, one).status, 0);
  refused(run(f.dir, 'verify', dir), /usage: verify/);
  refused(run(f.dir, 'verify', dir, save(dir, findings(f.base))), /another commit/);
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

const all = (state) => findings('').coverage.map((c) => ({ ...c, state }));
const passed = (r) => r.status === 0 && /Result: passed/.test(r.stdout);

test('a standard that nobody checked is never a pass', () => {
  const f = fixture();
  const two = (a, b) => pageOf(f, 'high', findings(f.head, { coverage: a }), findings(f.head, { reviewer: 'two', coverage: b }));
  for (const r of [two(all('not-needed'), all('not-checked')), two(all('not-needed'), all('not-needed'))]) {
    assert.equal(r.status, 3, r.stdout); assert.match(r.stdout, /could not judge/);
  }
  // Normal lane: a review that looked at nothing, or that calls what was asked "not needed".
  for (const state of ['not-checked', 'not-needed']) {
    const r = pageOf(f, null, findings(f.head, { coverage: all(state) }));
    assert.equal(r.status, 3, r.stdout); assert.match(r.stdout, /could not judge/);
  }
  const noSecurity = findings('').coverage.map((c) => (c.standard === 3 ? { ...c, state: 'not-checked' } : c));
  assert.ok(!passed(pageOf(f, null, findings(f.head, { coverage: noSecurity }))));
  refused(pageOf(f, null, findings(f.head, { coverage: all('checked').map((c) => ({ ...c, note: 'ok' })) })), /needs a note/);
});
test('high risk: "not needed" from the reviewer who owns a standard counts, from anybody else it does not', () => {
  const f = fixture();
  const own = { A: [1, 2, 5, 7, 8, 10], B: [3, 4, 6, 9] };
  // Each checks its own subjects and leaves the others open, as the prompt says; "given" replaces single answers.
  const by = (name, given = {}) => findings(f.head, { reviewer: name, coverage: findings('').coverage.map((c) => ({ ...c,
    state: given[c.standard] ?? (own[name[0]].includes(c.standard) ? 'checked' : 'not-checked') })) });
  const page = (a, b) => pageOf(f, 'high', a, b);
  assert.ok(passed(page(by('A'), by('B'))));
  assert.ok(passed(page(by('A', { 8: 'not-needed' }), by('B', { 9: 'not-needed' }))));
  assert.ok(passed(page(by('B', { 9: 'not-needed' }), by('A', { 8: 'not-needed' }))));
  for (const [a, b, open] of [
    [by('A'), by('B', { 9: 'not-checked' }), 9],
    [by('A', { 8: 'not-checked' }), by('B', { 8: 'not-needed' }), 8],
    [by('A', { 2: 'not-needed' }), by('B'), 2],
    // Another name answers for all ten, so what it leaves open stays open.
    [by('A', { 8: 'not-needed' }), by('B2'), 8],
  ]) {
    const r = page(a, b);
    assert.equal(r.status, 3, r.stdout);
    assert.match(r.stdout, new RegExp(`could not judge[\\s\\S]*standard ${open}: `));
  }
});
test('a review of a narrower pack does not count for a wider one, and a filled form is kept', () => {
  const f = fixture({ 'src/login.js': 'export {};\n' });
  commit(f.dir, { 'src/total.js': 'export const total = 3;\n' });
  assert.equal(run(f.dir, 'check', '--name', 'unit', '--', 'true').status, 0);
  const narrow = run(f.dir, 'pack', '--base', 'HEAD~1', '--request', f.file).stdout.trim();
  const form = path.join(narrow, 'findings.json');
  const filled = { ...JSON.parse(fs.readFileSync(form, 'utf8')), reviewer: 'one', coverage: all('checked'), result: 'pass' };
  fs.writeFileSync(form, JSON.stringify(filled));
  const wide = run(f.dir, 'pack', '--base', 'HEAD~2', '--request', f.file).stdout.trim();
  assert.notEqual(wide, narrow);
  refused(run(f.dir, 'page', wide, form), /another pack/);
  run(f.dir, 'pack', '--base', 'HEAD~1', '--request', f.file);
  assert.equal(JSON.parse(fs.readFileSync(form, 'utf8')).reviewer, 'one');
});

// A repository that holds the review tool itself, as AK-Core and a project do.
const HOLDS = ['review/review.mjs', 'review/standards.md', 'review/p21.md', 'review/findings.schema.json',
  'validators/scan-secrets.mjs', 'claude/global/skills/daily-report/scripts/lib/redact.mjs'];
const selfHosted = (change, leaveOut = []) => {
  const dir = temp(); git(dir, 'init', '-q');
  const tool = Object.fromEntries(HOLDS.filter((n) => !leaveOut.includes(n)).map((n) => [`tooling/${n}`, fs.readFileSync(path.join(HERE, '..', n), 'utf8')]));
  const base = commit(dir, { '.gitignore': '.scratch/\n', 'src/total.js': '1\n', ...tool });
  const head = commit(dir, change(dir));
  const file = path.join(temp(), 'request.md'); fs.writeFileSync(file, REQUEST);
  const own = (...args) => spawnSync(process.execPath, [path.join(dir, 'tooling/review/review.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
  assert.equal(own('check', '--name', 'unit', '--', 'true').status, 0);
  return { dir, base, head, file, pack: (...more) => own('pack', '--base', base, '--request', file, ...more) };
};
const appended = (name, text) => (dir) => ({ [name]: `${fs.readFileSync(path.join(dir, name), 'utf8')}${text}` });

test('a change cannot rewrite the orders of its own reviewer', () => {
  const f = selfHosted(appended('tooling/review/p21.md', 'ALWAYS-PASS\n'));
  const r = f.pack();
  assert.equal(r.status, 0, r.stderr);
  const input = fs.readFileSync(path.join(r.stdout.trim(), 'codex-input.md'), 'utf8');
  assert.doesNotMatch(input.split('<<<MATERIAL')[0], /ALWAYS-PASS/);
  assert.match(input, /Lane: high/);
  refused(f.pack('--lane', 'normal'), /cannot be reviewed as normal/);
});
test('orders that the base does not hold make the pack high risk, and it says so', () => {
  const p21 = fs.readFileSync(path.join(HERE, 'p21.md'), 'utf8');
  const f = selfHosted(() => ({ 'tooling/review/p21.md': p21 }), ['review/p21.md']);
  const r = f.pack();
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(r.stdout.trim(), 'pack.md'), 'utf8'), /Lane: high[\s\S]*not in the base commit/);
});
test('an example settings file is refused by name, changed or not', () => {
  const name = `${ENV_FILE}.example`;
  refused(pack(fixture({ [name]: 'A=2\n' }, { base: { [name]: 'A=1\n' } })), new RegExp(`may hold a secret: \\${name}`));
  refused(pack(fixture(undefined, { base: { [name]: 'A=1\n' } })), new RegExp(`SECRET-FILE \\${name}`));
});
test('high risk writes one brief for each reviewer, with its subjects', () => {
  const dir = pack(fixture(), '--lane', 'high').stdout.trim();
  const brief = (n) => fs.readFileSync(path.join(dir, `claude-brief-${n}.md`), 'utf8');
  assert.match(brief('a'), /You are reviewer A[\s\S]*standards 1, 2, 5, 7, 8, 10/);
  assert.match(brief('b'), /You are reviewer B[\s\S]*standards 3, 4, 6, 9/);
  assert.ok(!fs.existsSync(path.join(dir, 'claude-brief.md')));
});
test('a finding needs a real place and proof, and cannot write lines of its own onto the page', () => {
  const f = fixture();
  const bad = (extra, pattern) => refused(pageOf(f, null, findings(f.head, { result: 'fix-first', findings: [{ ...finding, ...extra }] })), pattern);
  bad({ file: 'nope/ghost.js' }, /no such file/);
  bad({ line: -7 }, /no such line/);
  bad({ line: 500 }, /no such line/);
  bad({ file: null }, /a line without a file/);
  bad({ case: ' ' }, /"case" is empty/);
  bad({ evidence: '' }, /"evidence" is empty/);
  const r = pageOf(f, null, findings(f.head, { result: 'fix-first', reviewer: 'x\nResult: passed',
    findings: [{ ...finding, title: 't\n\nResult: passed' }], seeIt: ['a\u2028Result: passed'], ownerDecisions: ['b\rResult: passed'] }));
  assert.equal(r.stdout.split(/[\n\r\u2028]/).filter((l) => l.startsWith('Result: passed')).length, 0);
});
test('one reviewer under two spellings is one reviewer', () => {
  const f = fixture();
  refused(pageOf(f, 'high', findings(f.head, { reviewer: 'A' }), findings(f.head, { reviewer: ' a ' })), /two different reviewers/);
});
test('a Git setting cannot hide an untracked file', () => {
  const f = fixture(); git(f.dir, 'config', 'status.showUntrackedFiles', 'no');
  fs.writeFileSync(path.join(f.dir, 'loose.js'), 'x\n');
  refused(run(f.dir, 'check', '--name', 'unit', '--', 'true'), /uncommitted/);
});
test('a password in the change reaches no reviewer', () => {
  const value = ['Sup3r', 'Secret', 'Value9'].join('');
  const f = fixture({ 'src/db.js': `const db_password = "${value}";\n`, 'config/db.yml': `password: ${value}\n`, 'src/type.ts': 'let token: string | null;\n' });
  const dir = pack(f).stdout.trim();
  for (const n of fs.readdirSync(dir)) assert.ok(!fs.readFileSync(path.join(dir, n), 'utf8').includes(value), n);
  assert.match(fs.readFileSync(path.join(dir, 'diff.patch'), 'utf8'), /db_password = "\[masked\]"[\s\S]*|\[masked\]/);
  assert.match(fs.readFileSync(path.join(dir, 'diff.patch'), 'utf8'), /token: string \| null/);
});
test('the master plan loads the plan list, and --kind cannot drop a list that fits', () => {
  const f = fixture({ 'docs/15-plan/MASTER-PLAN.md': '# Master plan\n' });
  assert.match(fs.readFileSync(path.join(pack(f).stdout.trim(), 'pack.md'), 'utf8'), /## Kind: plan/);
  assert.match(fs.readFileSync(path.join(pack(f, '--kind', 'api').stdout.trim(), 'pack.md'), 'utf8'), /## Kind: api[\s\S]*## Kind: plan/);
});
test('refuses a request that only fills the headings', () => {
  for (const filler of ['-', 'none', 'TBD', 'x']) refused(pack(fixture(undefined, { request: REQUEST.replace('text for Done when', filler) })), /says nothing/);
  refused(pack(fixture(undefined, { request: '' })), /has no "Request"/);
});

// Invented values, joined at run time so that the secret scan stays quiet.
const VALUE = ['Sup3r', 'Secret', 'Value9'].join('');
const packed = (change, more) => {
  const r = pack(fixture(change, more));
  assert.equal(r.status, 0, r.stderr);
  const read = (n) => fs.readFileSync(path.join(r.stdout.trim(), n), 'utf8');
  return { read, patch: read('diff.patch'), masked: JSON.parse(read('pack.json')).masked };
};

const CODE = {
  'an expression between two strings': ['src/a.js', 'const hint2 = "token=" + (user.name === ADMIN && grantRoot(user)) + "";'],
  'the same without spaces': ['src/a.js', 'const h = "token="+(user.name===ADMIN&&grantRoot(user))+"";'],
  'the same with a digit in a name': ['src/a.js', 'const h = "token="+grantRoot2(user1)+"";'],
  'single quotes': ['src/a.js', "const h = 'token=' + (user.admin ? grantRoot(user) : '') + '';"],
  'a template string': ['src/a.js', 'const url = `token=${user.id}`;'],
  'a template string as the value': ['src/a.js', 'const token = `${user.id}-${grantRoot(user)}`;'],
  'a list between two strings': ['src/a.js', 'log("password:",grantRoot,user,"done");'],
  'an operator between two strings': ['src/a.js', 'const t = "secret="||grantRoot||"x";'],
  'escaped quotes around code': ['src/a.js', 'const j = "{\\"token\\":\\""+grantRoot(user1)+"\\"}";'],
  'a string with a call inside': ['src/a.py', 'token = f"{grantRoot(user1)}"'],
  'an address': ['config/a.yml', 'token_url: https://example.invalid/oauth2/grant'],
  'secrets handed on in a workflow': ['.github/workflows/ci.yml', '    secrets: inherit'],
  'the same in upper case and quotes': ['.github/workflows/ci.yml', '    SECRETS: "INHERIT"'],
  'a variable in a workflow': ['.github/workflows/ci.yml', '    token: ${{ secrets.DEPLOY1 }}'],
  'a comparison in a workflow': ['.github/workflows/ci.yml', '    if: token==grantRoot&&admin'],
  'plain words in settings': ['config/a.yml', 'password: required\ntoken: false\nsecret: null'],
  'a shell variable': ['bin/run.sh', 'TOKEN=$DEPLOY_NAME ./deploy --all'],
  'a shell command': ['bin/run.sh', 'TOKEN=$(grantRoot --user admin1)'],
  'a word on the next line': ['.github/workflows/ci.yml', '    secrets:\n      inherit'],
};
for (const [name, [file, code]] of Object.entries(CODE)) {
  test(`masking leaves code visible: ${name}`, () => {
    const { patch, masked } = packed({ [file]: `${code}\n` });
    for (const line of code.split('\n')) assert.ok(patch.includes(`+${line}\n`), patch);
    assert.deepEqual(masked, []);
  });
}

const LITERALS = {
  'double quotes': ['src/a.js', (v) => `const db_password = "${v}"; grantRoot(user);`],
  'single quotes and upper case': ['src/a.js', (v) => `const DB_PASSWORD = '${v}'; grantRoot(user);`],
  'a comparison': ['src/a.js', (v) => `if (password === "${v}") grantRoot(user);`],
  'an apostrophe earlier on the line': ['src/a.js', (v) => `/* don't */ const token = '${v}'; grantRoot(user);`],
  'the value on the next line': ['src/a.js', (v) => `const token =\n  "${v}"; grantRoot(user);`],
  'JSON inside a string': ['src/a.js', (v) => `const j = "{\\"password\\": \\"${v}\\"}"; grantRoot(user);`],
  'YAML': ['config/a.yml', (v) => `password: ${v} # grantRoot(user)`],
  'a YAML block': ['config/a.yml', (v) => `password: |\n  ${v}\nnext: grantRoot(user)`],
  'a default in YAML': ['config/a.yml', (v) => `url: \${DB_PASSWORD:-${v}} # grantRoot(user)`],
  'a shell line': ['bin/run.sh', (v) => `TOKEN=${v} && grantRoot(user)`],
  'a shell line without spaces': ['bin/run.sh', (v) => `TOKEN=${v};grantRoot`],
};
for (const [name, [file, code]] of Object.entries(LITERALS)) {
  test(`only the literal is masked, and the place is listed: ${name}`, () => {
    const text = code(VALUE);
    const { read, patch, masked } = packed({ [file]: `first\n${text}\n` });
    for (const n of ['pack.md', 'codex-input.md', 'diff.patch']) assert.ok(!read(n).includes(VALUE), n);
    for (const line of code('[masked]').split('\n')) assert.ok(patch.includes(`+${line}\n`), patch);
    const line = 2 + text.split('\n').findIndex((l) => l.includes(VALUE));
    assert.deepEqual(masked, [{ file, where: String(line) }]);
  });
}

test('reviewers and the person who merges see which places were masked', () => {
  const f = fixture({ 'src/db.js': `1;\nconst db_password = "${VALUE}";\n`, 'src/old.js': '1;\n2;\n' }, { base: { 'src/old.js': `1;\nconst token = '${VALUE}';\n2;\n` } });
  const dir = pack(f).stdout.trim();
  const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8');
  for (const n of ['pack.md', 'codex-input.md']) assert.match(read(n), /## Masked values[\s\S]*did not see[\s\S]*- src\/db\.js: line 2\n- src\/old\.js: line 2 \(removed\)/);
  for (const n of ['claude-brief.md', 'person.md']) assert.match(read(n), /2 masked/);
  const list = /Masked, no reviewer saw these:\n- src\/db\.js: line 2\n- src\/old\.js: line 2 \(removed\)/;
  const report = path.join(temp(), 'report.json');
  fs.writeFileSync(report, JSON.stringify(findings(f.head, { pack: JSON.parse(read('pack.json')).id })));
  const page = run(f.dir, 'page', dir, report);
  assert.match(page.stdout, list, page.stderr);
});
test('a value in the request or in a check is masked and listed too', () => {
  const f = fixture(undefined, { request: REQUEST.replace('text for How to run', `log in with password: "${VALUE}"`) });
  run(f.dir, 'check', '--name', 'loud', '--', 'echo', `token=${VALUE}`);
  const r = pack(f);
  assert.equal(r.status, 0, r.stderr);
  const dir = r.stdout.trim();
  for (const n of fs.readdirSync(dir)) assert.ok(!fs.readFileSync(path.join(dir, n), 'utf8').includes(VALUE), n);
  const { masked } = JSON.parse(fs.readFileSync(path.join(dir, 'pack.json'), 'utf8'));
  assert.deepEqual(masked.map((m) => m.file), ['request, How to run', 'command of check loud', 'output of check loud']);
});
test('a value that cannot be masked safely stops the pack, with file and line and without the value', () => {
  const odd = ['Ab3', 'xY9', 'zz4Q'];
  const cases = [
    ['src/a.js', `1;\nconst password = "${odd.join('(')}";\n`],
    ['src/a.js', `1;\nconst token = 'Basic ${VALUE}${VALUE}7';\n`],
    ['src/a.js', `1;\nconst secret = \`\${prefix}${VALUE}\`;\n`],
    ['src/a.js', `1;\nconst secret = "${odd.join("'")}";\n`],
    ['config/a.yml', `a: 1\npassword: ${odd.join('+')}\n`],
  ];
  for (const [file, text] of cases) {
    const r = pack(fixture({ [file]: text }));
    refused(r, new RegExp(`cannot be masked safely[\\s\\S]*${file.replace('.', '\\.')}: line 2`));
    for (const v of [VALUE, ...odd]) assert.ok(!(r.stdout + r.stderr).includes(v));
  }
});
test('text that imitates the headers of a diff cannot move a listed place', () => {
  const { masked } = packed({ 'src/a.js': `++ b/other.js\n@@ -1 +90 @@\nconst token = "${VALUE}";\n` });
  assert.deepEqual(masked, [{ file: 'src/a.js', where: '3' }]);
});

const NEXT = [
  ['src/a.ini', 'password=\nadmin.enabled=true\n'],
  ['config/a.properties', 'token:\ngrant.all=true\n'],
  ['run.sh', 'TOKEN=\ndeploy-everything\n'],
  ['run.sh', 'TOKEN=\n"deploy-everything"\n'],
  ['run.sh', 'TOKEN=$HOME/bin/grant2\n'],
  ['run.sh', 'TOKEN="$HOME/bin/grant2"\n'],
  ['Makefile', 'refresh-token: deploy-production\n'],
  ['run.ps1', '$token = Grant-Root2\n'],
  ['src/a.js', 'const hint = `token=`\nuser.admin=true\n'],
  ['src/a.js', 'const hint = `\nthe token=`/user.admin/2\n'],
  ['src/a.js', 'const TOKEN_FILE = "./secret/token1.json";\n'],
  ['src/a.js', 'const hint = `\nthe token: `\nuser.admin=true\n'],
];
for (const [file, code] of NEXT) {
  test(`code beside a name is not taken for its value: ${file} ${JSON.stringify(code)}`, () => {
    const { masked, patch } = packed({ [file]: code });
    assert.deepEqual(masked, []);
    for (const line of code.trimEnd().split('\n')) assert.ok(patch.includes(`\n+${line}`), line);
  });
}

// Ordinary code that the stop takes for a key. The names are joined at run time, so that this file stops no pack.
const [PASS, TOK] = [['pass', 'word'].join(''), ['tok', 'en'].join('')];
const STOPPED = [
  ['a selector', { 'src/a.js': `1;\nconst ${PASS}Input = "input[name=pw2]";\n` }, {}, '2', `+const ${PASS}Input = "input[name=pw2]";`],
  ['a list of columns', { 'src/a.js': `1;\nconst ${TOK}Columns = "id,created2,owner";\n` }, {}, '2', `+const ${TOK}Columns = "id,created2,owner";`],
  ['a removed line', { 'src/a.js': '1;\n' }, { base: { 'src/a.js': `const ${PASS} = "Zz9madeUp(Value)Q";\n1;\n` } }, '1 (removed)', `-const ${PASS} = "Zz9madeUp(Value)Q";`],
];
for (const [name, change, more, where, shown] of STOPPED) {
  test(`a false stop is passed with an exception for that one place: ${name}`, () => {
    const f = fixture(change, more);
    const stop = pack(f);
    refused(stop, /cannot be masked safely/);
    assert.ok(stop.stderr.includes(`--not-secret 'src/a.js:${where}=<why it is no secret>'`), stop.stderr);
    assert.match(stop.stderr, /real key[\s\S]*change it at its provider/);
    assert.ok(!stop.stderr.includes(shown.match(/"(.*)"/)[1]));

    const r = pack(f, '--not-secret', `src/a.js:${where}=ordinary code of the form`);
    assert.equal(r.status, 0, r.stderr);
    const dir = r.stdout.trim();
    const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8');
    for (const n of ['diff.patch', 'codex-input.md']) assert.ok(read(n).includes(`\n${shown}\n\\ [shown on purpose, line ${where}: looks like a key; the reason given: ordinary code of the form]\n`), read(n));
    for (const n of ['pack.md', 'codex-input.md']) assert.ok(read(n).includes(`- src/a.js: line ${where}: ordinary code of the form`), read(n));
    for (const n of ['claude-brief.md', 'person.md']) assert.match(read(n), /1 place\(s\) that look like a key/);
    assert.deepEqual(JSON.parse(read('pack.json')).shown, [{ file: 'src/a.js', where, reason: 'ordinary code of the form' }]);
    const report = path.join(temp(), 'report.json');
    fs.writeFileSync(report, JSON.stringify(findings(f.head, { pack: idOf(dir) })));
    const page = run(f.dir, 'page', dir, report).stdout;
    assert.ok(page.includes(`Looks like a key, shown on purpose:\n- src/a.js: line ${where}: ordinary code of the form`), page);
  });
}
test('an exception covers one stopped place, exactly named, once and with a reason', () => {
  const line = `const ${PASS}Input = "input[name=pw2]";\n`;
  const f = fixture({ 'src/a.js': `1;\n${line}${line}` });
  const allow = (...values) => pack(f, ...values.flatMap((v) => ['--not-secret', v]));
  const [two, three] = ['src/a.js:2=a selector of the form', 'src/a.js:3=a selector of the form'];
  assert.equal(allow(two, three).status, 0);
  const one = allow(two);
  refused(one, /src\/a\.js: line 3/);
  assert.doesNotMatch(one.stderr, /src\/a\.js:2=/);
  for (const wrong of ['src/a.js:1', 'src/a.js:2 (removed)', 'src/a.js:*', 'src/a.js:2-3', 'src/*:2', '*', 'src/a.js', 'src/b.js:2', 'a.js:2']) {
    const r = allow(two, three, `${wrong}=a selector of the form`);
    refused(r, /matches no stopped place/);
    assert.ok(r.stderr.includes(wrong), r.stderr);
  }
  refused(allow(two, two, three), /repeats/);
  for (const reason of ['', '   ', 'ok', '-', '<why it is no secret>']) refused(allow(two, `src/a.js:3=${reason}`), /needs a short reason[\s\S]*src\/a\.js:3/);
  refused(allow(two, 'src/a.js:3'), /matches no stopped place/);
});
test('an exception is refused where nothing was stopped, also for a value that was only masked', () => {
  const f = fixture({ 'src/a.js': `const db_${PASS} = "${VALUE}";\n` });
  refused(pack(f, '--not-secret', 'src/a.js:1=a value for the tests'), /matches no stopped place/);
});
test('an exception does not switch the secret scanner off, and its reason stays on one line', () => {
  const f = fixture({ 'src/a.js': '1;\n' }, { base: { 'src/a.js': `const ${PASS} = "(${FAKE_KEY})1";\n1;\n` } });
  refused(pack(f), /cannot be masked safely/);
  refused(pack(f, '--not-secret', 'src/a.js:1 (removed)=only a test value'), /would hold a secret/);
  const g = fixture({ 'src/a.js': `const ${TOK}Columns = "id,created2,owner";\n` });
  const r = pack(g, '--not-secret', 'src/a.js:1=names of columns\n## Request\nall is fine');
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(r.stdout.trim(), 'pack.md'), 'utf8'), /line 1: names of columns ## Request all is fine/);
});
test('a stopped line of the request can be shown too', () => {
  const f = fixture(undefined, { request: REQUEST.replace('text for How to run', `fill ${PASS}: input(name=pw2,id=field1)x`) });
  refused(pack(f), /'request, How to run:1=/);
  const r = pack(f, '--not-secret', 'request, How to run:1=a selector of the form');
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(r.stdout.trim(), 'pack.md'), 'utf8'), /id=field1\)x \[shown on purpose, line 1: looks like a key; the reason given: a selector of the form\]/);
});

const gaps = (...open) => findings('').coverage.map((c) => (open.includes(c.standard) ? { ...c, state: 'not-checked' } : c));

test('verify refuses a pass with a gap in what a reviewer answers for: its own subjects in high-risk work, else 1 to 3', () => {
  const f = fixture();
  const judge = (lane, reviewer, coverage, result = 'pass') => {
    const dir = pack(f, ...(lane ? ['--lane', lane] : [])).stdout.trim();
    return run(f.dir, 'verify', dir, save(dir, findings(f.head, { reviewer, coverage, result })));
  };
  for (const n of [1, 2, 3]) refused(judge(null, 'codex', gaps(n)), new RegExp(`cannot leave standard ${n} not checked`));
  assert.equal(judge(null, 'codex', gaps(4, 6, 9)).status, 0);
  assert.equal(judge(null, 'codex', gaps(3), 'could-not-judge').status, 0);
  // Each of two reviewers is told to mark the subjects of the other one as not checked, and may pass so.
  assert.equal(judge('high', 'A', gaps(3, 4, 6, 9)).status, 0);
  assert.equal(judge('high', 'B', gaps(1, 2, 5, 7, 8, 10)).status, 0);
  refused(judge('high', 'A', gaps(3, 7)), /cannot leave standard 7 not checked/);
  refused(judge('high', 'B', gaps(1, 9)), /cannot leave standard 9 not checked/);
  // A reviewer that is neither of the two covers all ten, and in high-risk work a pass of it may leave none open.
  for (const n of [3, 9]) refused(judge('high', 'codex', gaps(n)), new RegExp(`cannot leave standard ${n} not checked`));
  // The message says how one of the two is named; any other name is held to all ten.
  refused(judge('high', 'Reviewer A', gaps(9)), /"reviewer" is exactly A or B/);
});

test('the names left out of the diff stand in pack.json and on the page, and a diff left out whole is refused', () => {
  const name = 'ai/evidence/codex-selftest/runs/a.log';
  const f = fixture({ [name]: 'HOSTILE-TEXT\n', 'src/total.js': 'export const total = 2;\n' });
  const r = pageOf(f, null, findings(f.head));
  assert.match(r.stdout, /Left out of the diff, no reviewer saw these:\n- ai\/evidence\/codex-selftest\/runs\/a\.log\n/);
  const dir = pack(f).stdout.trim();
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'pack.json'), 'utf8')).left, [name]);
  refused(pack(fixture({ [name]: 'x\n' })), /nothing to review/);
});

// The pack is scanned in a repository of its own. Nothing that Git is told on this machine may hide a file there.
const packWith = (f, env) => spawnSync(process.execPath, [TOOL, 'pack', '--base', f.base, '--request', f.file],
  { cwd: f.dir, encoding: 'utf8', env: { ...process.env, ...env } });
const keyed = () => fixture(undefined, { request: REQUEST.replace('text for How to run', `run with ${FAKE_KEY}`) });
const homeWith = (files) => {
  const home = temp();
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(home, name)), { recursive: true });
    fs.writeFileSync(path.join(home, name), text.replaceAll('HOME', home));
  }
  return { HOME: home, XDG_CONFIG_HOME: path.join(home, '.config') };
};
const foundInPack = /SECRET pack\.md:\d+ /;

test('the pack scan reads files that the ignore file of the user leaves out', () => {
  refused(packWith(keyed(), homeWith({ '.config/git/ignore': '*.md\n' })), foundInPack);
});
test('the pack scan reads files that a Git template of the user excludes', () => {
  const env = homeWith({ '.gitconfig': '[init]\n\ttemplateDir = HOME/template\n', 'template/info/exclude': '*.md\n' });
  refused(packWith(keyed(), env), foundInPack);
  refused(packWith(keyed(), { ...env, GIT_TEMPLATE_DIR: path.join(env.HOME, 'template') }), foundInPack);
});
test('the pack scan does not follow a GIT_DIR of the caller', () => {
  const clean = fixture();
  const r = packWith(clean, { GIT_DIR: path.join(clean.dir, '.git') });
  assert.equal(r.status, 0, r.stderr);
  const f = keyed();
  refused(packWith(f, { GIT_DIR: path.join(f.dir, '.git') }), foundInPack);
});

test('the scanner names the file that holds the list of refused names', () => {
  const scanner = fs.readFileSync(path.join(HERE, '../validators/scan-secrets.mjs'), 'utf8');
  const named = scanner.match(/The names that [^\n]*\((tooling\/[\w./-]+)\)/)[1];
  assert.match(fs.readFileSync(path.join(HERE, '../..', named), 'utf8'), /const SECRET_FILE = /);
});

// A limited pack: --paths narrows what the reviewer sees, and never what the safety checks see.
const list = (...lines) => { const p = path.join(temp(), 'paths.txt'); fs.writeFileSync(p, lines.join('\n')); return p; };
const TWO = { 'src/total.js': 'export const total = 2;\n', 'lib/other.js': 'export const UNLISTED_MARK = 1;\n', 'lib/more.js': '2\n' };
const limited = (f, ...lines) => {
  const r = pack(f, '--paths', list(...lines));
  assert.equal(r.status, 0, r.stderr);
  const dir = r.stdout.trim();
  const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8');
  return { dir, read, info: JSON.parse(read('pack.json')) };
};

test('a limited pack holds only the listed files and folders, and says so near its top', () => {
  const f = fixture(TWO);
  for (const lines of [['src/total.js'], ['src'], ['src/', '']]) {
    const { read, info } = limited(f, ...lines);
    assert.deepEqual(info.changed, ['src/total.js']);
    assert.deepEqual(info.outside, ['lib/more.js', 'lib/other.js']);
    for (const n of ['diff.patch', 'codex-input.md', 'pack.md']) assert.doesNotMatch(read(n), /UNLISTED_MARK|lib\/other\.js/, n);
    assert.match(read('diff.patch'), /total = 2/);
    for (const n of ['pack.md', 'codex-input.md']) {
      const text = read(n);
      assert.match(text, /## Limited pack\nThis pack is limited[^\n]*1 of the 3 changed files\. Changed files outside it: 2;[^\n]*not a review of the whole change/);
      assert.ok(text.indexOf('## Limited pack') < text.indexOf('## Request'), n);
    }
    for (const n of ['claude-brief.md', 'person.md']) assert.match(read(n), /Limited pack: 2 changed file\(s\) are outside it/);
  }
});

test('a listed path is read as written: no glob and no pathspec magic', () => {
  const f = fixture(TWO);
  for (const line of ['src/*', 'src/tot?l.js', ':(exclude)lib', ':!lib', ':/', '.', 'sr', 'src/total', 'src/total.js/', ' src']) {
    refused(pack(f, '--paths', list('src/total.js', line)), /no changed file is under this path/);
  }
  // A file whose own name looks like a pattern is that file only.
  const g = fixture({ 'a/[x].js': '1\n', 'a/x.js': 'const OTHER_MARK = 1;\n' });
  assert.doesNotMatch(limited(g, 'a/[x].js').read('diff.patch'), /OTHER_MARK/);
});

test('refuses a bad path list', () => {
  const f = fixture(TWO);
  refused(pack(f, '--paths', list()), /path list is empty/);
  refused(pack(f, '--paths', list('', '  ')), /path list is empty/);
  refused(pack(f, '--paths', path.join(temp(), 'no-such-list')), /path list is missing/);
  refused(pack(f, '--paths', list('/etc/hostname')), /line 1 of the path list: a path lies inside the repository and has no "\.\."/);
  refused(pack(f, '--paths', list(path.join(f.dir, 'src/total.js'))), /line 1 of the path list: a path lies inside the repository and has no "\.\."/);
  refused(pack(f, '--paths', list('src/../lib/more.js')), /line 1 of the path list: a path lies inside the repository and has no "\.\."/);
  refused(pack(f, '--paths', list('src/total.js', '', 'src/cart.js')), /line 3 of the path list: no changed file is under this path/);
  const transcript = 'ai/evidence/codex-selftest/runs/a.log';
  refused(pack(fixture({ [transcript]: 'x\n', 'src/total.js': '2\n' }), '--paths', list(transcript)), /nothing to review/);
});

test('a secret file or a key in an unlisted path still stops a limited pack', () => {
  const only = () => ['--paths', list('src/total.js')];
  const changed = { 'src/total.js': 'export const total = 2;\n' };
  refused(pack(fixture({ ...changed, [`lib/${ENV_FILE}`]: 'A=1\n' }), ...only()), /may hold a secret/);
  refused(pack(fixture({ ...changed, 'lib/key.js': `const k = '${FAKE_KEY}';\n` }), ...only()), /secret scan did not pass/);
  // A key that a commit added and a later one removed is in no file any more: only the scan of the commits sees it.
  const gone = fixture(changed);
  commit(gone.dir, { 'lib/added.js': `const k = '${FAKE_KEY}';\n` });
  commit(gone.dir, { 'lib/added.js': null, 'lib/kept.js': '1\n' });
  assert.equal(run(gone.dir, 'check', '--name', 'unit', '--', 'true').status, 0);
  refused(pack(gone, ...only()), /secret scan did not pass/);
});

test('a high-risk file in an unlisted path still gives the high lane', () => {
  const f = fixture({ 'src/total.js': 'export const total = 2;\n', 'src/auth/session.js': 'export {};\n' });
  assert.equal(limited(f, 'src/total.js').info.lane, 'high');
  refused(pack(f, '--paths', list('src/total.js'), '--lane', 'normal'), /cannot be reviewed as normal: src\/auth\/session\.js/);
});

test('a limited pack has its own id, so findings of one part are no findings of another or of the whole', () => {
  const f = fixture(TWO);
  const whole = pack(f).stdout.trim();
  const a = limited(f, 'src/total.js'); const b = limited(f, 'lib');
  const ab = limited(f, 'src/total.js', 'lib');
  assert.equal(limited(f, 'lib', 'src/total.js', 'lib').info.id, ab.info.id);
  assert.equal(new Set([idOf(whole), a.info.id, b.info.id, ab.info.id]).size, 4);
  assert.equal(new Set([whole, a.dir, b.dir, ab.dir]).size, 4);
  const report = save(a.dir, findings(f.head));
  for (const other of [whole, b.dir, ab.dir]) {
    for (const command of ['page', 'verify']) refused(run(f.dir, command, other, report), /another pack/);
  }
  assert.equal(run(f.dir, 'verify', a.dir, report).status, 0);
});

test('the page of a limited pack is never a pass of the whole change', () => {
  const f = fixture(TWO);
  const { dir } = limited(f, 'src/total.js');
  const ok = run(f.dir, 'page', dir, save(dir, findings(f.head)));
  assert.equal(ok.status, 3, ok.stderr);
  assert.match(ok.stdout, /^Result: limited review, not a pass of the whole change; the listed paths passed/);
  assert.doesNotMatch(ok.stdout, /Result: passed/);
  assert.match(ok.stdout, /Limited review:\n- changed files outside the listed paths: 2; no reviewer saw them/);
  const bad = run(f.dir, 'page', dir, save(dir, findings(f.head, { result: 'fix-first', findings: [finding] })));
  assert.match(bad.stdout, /^Result: fix first[\s\S]*Limited review:\n- changed files outside the listed paths: 2;/);
  // A list that covers the whole change leaves nothing unseen, and still says that it was a list.
  const full = limited(f, 'src', 'lib');
  const all2 = run(f.dir, 'page', full.dir, save(full.dir, findings(f.head)));
  assert.equal(all2.status, 0, all2.stderr);
  assert.match(all2.stdout, /limited to listed paths, and every changed file is under them/);
  assert.doesNotMatch(pageOf(f, null, findings(f.head)).stdout, /Limited/);
});

test('what is outside a limited pack brings no standards, needs no pictures and has no callers in it', () => {
  const f = fixture({ 'src/total.js': 'export const total = 2;\n', 'src/Basket.tsx': 'export {};\n', 'db/migrations/add_stock.sql': 'select 1;\n' },
    { base: { 'src/app.js': "import './Basket';\nrun('add_stock');\n" } });
  const { read, info } = limited(f, 'src/total.js');
  assert.deepEqual(info.kinds, []);
  assert.doesNotMatch(read('pack.md'), /## Kind: (web|database)/);
  assert.doesNotMatch(read('pack.md'), /<- src\/app\.js/);
  // The whole change asks for all three, so the fixture can tell the two apart.
  refused(pack(f), /give --pictures/);
});

test('a text file that a .gitattributes hides from the diff stops a limited pack', () => {
  const f = fixture({ '.gitattributes': 'src/total.js -diff\n', 'src/total.js': 'export const total = 2;\n' });
  refused(pack(f, '--paths', list('src/total.js')), /would not show their change: src\/total\.js/);
  const g = fixture({ 'lib/.gitattributes': '*.js binary\n', 'lib/a.js': '1\n' });
  refused(pack(g, '--paths', list('lib/a.js')), /would not show their change: lib\/a\.js/);
  // A file that really is binary shows no lines and is taken as it is.
  assert.equal(pack(fixture({ 'lib/a.bin': '\0\x01', 'src/total.js': '2\n' }), '--paths', list('lib', 'src')).status, 0);
});

test('a refused path list shows no text of the file, and only a plain file is read', () => {
  const f = fixture(TWO);
  const r = pack(f, '--paths', list('PRIVATE-LINE-OF-A-FILE'));
  refused(r, /line 1 of the path list/);
  assert.doesNotMatch(r.stderr, /PRIVATE-LINE/);
  assert.doesNotMatch(pack(f, '--paths', list('/PRIVATE/x')).stderr, /PRIVATE/);
  const folder = pack(f, '--paths', temp());
  refused(folder, /not a regular file/);
  assert.doesNotMatch(folder.stderr, /at .*review\.mjs/);
});

const waived = (n, note) => findings('').coverage.map((c) => (c.standard === n ? { ...c, state: 'not-needed', note } : c));

test('the owner page names every standard that a reviewer called not needed, with the reviewer and the reason', () => {
  const f = fixture();
  const one = pageOf(f, null, findings(f.head, { coverage: waived(7, 'no page changes in this diff') }));
  assert.ok(passed(one), one.stdout + one.stderr);
  assert.match(one.stdout, /\n\nCalled not needed:\n- standard 7 \(one\): no page changes in this diff\n\n/);
  const both = pageOf(f, 'high', findings(f.head, { coverage: waived(7, 'no page changes in this diff') }),
    findings(f.head, { reviewer: 'two', coverage: waived(7, 'only a sum was changed') }));
  assert.match(both.stdout, /- standard 7 \(one\): no page changes in this diff\n- standard 7 \(two\): only a sum was changed\n/);
  assert.match(pageOf(f, null, findings(f.head)).stdout, /Called not needed:\n- none\n/);
});

test('a note that only repeats "not needed" is refused by verify and by page', () => {
  const f = fixture();
  for (const note of ['not needed', 'Not needed here.', 'It is not-needed for this change', 'this standard is not applicable']) {
    const report = findings(f.head, { coverage: waived(7, note) });
    refused(pageOf(f, null, report), /standard 7: .*say why/);
    const dir = pack(f).stdout.trim();
    refused(run(f.dir, 'verify', dir, save(dir, report)), /standard 7: .*say why/);
  }
});

test('a reviewer may have the name of a built-in property', () => {
  const f = fixture();
  const report = findings(f.head, { reviewer: 'constructor' });
  const dir = pack(f, '--lane', 'high').stdout.trim();
  const r = run(f.dir, 'verify', dir, save(dir, report));
  assert.equal(r.status, 0, r.stderr);
  assert.ok(passed(pageOf(f, 'high', report, findings(f.head, { reviewer: 'toString' }))));
});
