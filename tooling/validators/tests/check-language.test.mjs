// Tests for tooling/validators/check-language.mjs (node:test, no dependencies; Node >= 22).
// Run: node --test 'tooling/validators/tests/*.test.mjs'
// The Arabic strings are test data. The tests use the allow list of the repository, not a copy of their own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const validators = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const checker = path.join(validators, 'check-language.mjs');
const ALLOW = 'tooling/validators/check-language.allow.json';
const allowList = fs.readFileSync(path.join(validators, 'check-language.allow.json'), 'utf8');
const SENTENCE = 'هذه جملة عربية في المستودع';
const PREVIEW = 'design/ak-default/source/previews/Button.html.tpl';

// Inherited GIT_* variables would send the writes of a test into another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (dir, ...a) => {
  const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
};
const commit = (dir, msg) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '--allow-empty', '-m', msg); };
// A repository with one commit on `main`, the base, and the branch `work` checked out.
const repo = (t, files = {}) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-language-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.name', 'test');
  git(dir, 'config', 'user.email', 'test@example.invalid');
  git(dir, 'config', 'commit.gpgsign', 'false');
  git(dir, 'config', 'core.hooksPath', '/dev/null');
  write(dir, { [ALLOW]: allowList, 'README.md': 'Read me\n', ...files });
  commit(dir, 'chore: base');
  git(dir, 'switch', '-q', '-c', 'work');
  return dir;
};
const run = (dir, ...a) => {
  const r = spawnSync(process.execPath, [checker, ...a], { cwd: dir, encoding: 'utf8', env });
  const last = r.stdout.trim().split('\n').at(-1);
  return { status: r.status, out: r.stdout + r.stderr, summary: last.startsWith('{') ? JSON.parse(last) : null };
};
const check = (dir) => run(dir, '--base', 'main');
const fails = (r, text) => { assert.equal(r.status, 1, r.out); assert.ok(r.out.includes(text), r.out); };
const passes = (r) => { assert.equal(r.status, 0, r.out); assert.equal(r.summary.findings, 0); };

test('fails: an Arabic sentence in a committed Markdown document, with its line', (t) => {
  const dir = repo(t);
  write(dir, { 'docs/a.md': `# Title\n\n${SENTENCE}\n` });
  commit(dir, 'docs: add a page');
  const r = check(dir);
  fails(r, `ARABIC docs/a.md:3 ${SENTENCE}\n`);
  assert.deepEqual(r.summary, { filesChecked: 1, filesByNameOnly: 0, commitsChecked: 1, branchChecked: true, findings: 1 });
});

test('fails: no whole tree is allowed', (t) => {
  const dir = repo(t);
  const names = ['docs/a.md', 'docs/spec/a.md', 'ai/prep/a.md', 'tooling/a.mjs', 'tooling/validators/a.mjs', 'design/ak-default/source/model.ts'];
  write(dir, Object.fromEntries(names.map((n) => [n, `'${SENTENCE}'\n`])));
  const r = check(dir);
  for (const n of names) fails(r, `ARABIC ${n}:1 `);
});

test('fails: an Arabic comment in a code file', (t) => {
  const dir = repo(t);
  write(dir, { 'src/a.ts': `const a = 1; // ${SENTENCE}\n` });
  commit(dir, 'feat: add a');
  fails(check(dir), 'ARABIC src/a.ts:1 const a = 1; // ');
});

test('fails: an Arabic subject or body of a commit message, also of a merge', (t) => {
  const dir = repo(t);
  commit(dir, SENTENCE);
  commit(dir, `docs: English subject\n\n${SENTENCE}`);
  git(dir, 'switch', '-q', '-c', 'side', 'main');
  commit(dir, 'docs: side');
  git(dir, 'switch', '-q', 'work');
  git(dir, 'merge', '-q', '--no-ff', '-m', `merge: ${SENTENCE}`, 'side');
  const r = check(dir);
  fails(r, `ARABIC-COMMIT ${git(dir, 'rev-parse', 'HEAD').slice(0, 10)} merge: `);
  fails(r, `ARABIC-COMMIT ${git(dir, 'rev-parse', 'HEAD~1').slice(0, 10)} ${SENTENCE}`);
  fails(r, `ARABIC-COMMIT ${git(dir, 'rev-parse', 'HEAD~2').slice(0, 10)} ${SENTENCE}`);
  assert.equal(r.summary.commitsChecked, 4);
});

test('fails: an Arabic name of a new or renamed file, also in an allowed folder', (t) => {
  const dir = repo(t, { 'docs/old.md': 'one\ntwo\nthree\n' });
  git(dir, 'mv', 'docs/old.md', 'docs/طلب.md');
  write(dir, { 'design/ak-default/source/previews/زر.html.tpl': '<p>Text</p>\n' });
  commit(dir, 'docs: names');
  const r = check(dir);
  fails(r, 'ARABIC-NAME docs/طلب.md\n');
  fails(r, 'ARABIC-NAME design/ak-default/source/previews/زر.html.tpl\n');
  assert.equal(r.summary.findings, 2);
});

test('fails: an Arabic branch name', (t) => {
  const dir = repo(t);
  git(dir, 'switch', '-q', '-c', 'agent/طلب');
  commit(dir, 'docs: English');
  fails(check(dir), 'ARABIC-BRANCH agent/طلب\n');
});

test('fails: an untracked file; an ignored file is not read', (t) => {
  const dir = repo(t, { '.gitignore': 'private/\n' });
  write(dir, { 'notes.md': `${SENTENCE}\n`, 'private/a.md': `${SENTENCE}\n` });
  const r = check(dir);
  fails(r, `ARABIC notes.md:1 ${SENTENCE}`);
  assert.equal(r.summary.findings, 1);
});

test('fails: an unstaged change, and staged or committed content that the working tree no longer holds', (t) => {
  const dir = repo(t, { 'a.md': 'a\n', 'b.md': 'b\n', 'c.md': 'c\n' });
  write(dir, { 'c.md': `${SENTENCE}\n` });
  commit(dir, 'docs: c');
  write(dir, { 'b.md': `${SENTENCE}\n`, 'c.md': 'c\n' });
  git(dir, 'add', 'b.md', 'c.md');
  write(dir, { 'a.md': `${SENTENCE}\n`, 'b.md': 'b\n' });
  const r = check(dir);
  fails(r, 'ARABIC a.md:1 ');
  fails(r, 'ARABIC staged b.md:1 ');
  fails(r, 'ARABIC committed c.md:1 ');
});

test('fails: --text reads the whole file with no allow list', (t) => {
  const dir = repo(t);
  write(dir, { 'body.md': `English title\n${SENTENCE}\n`, [PREVIEW]: `<p>${SENTENCE}</p>\n`, 'good.md': 'English\n' });
  const r = run(dir, '--text', 'good.md', 'body.md', PREVIEW);
  fails(r, `ARABIC-TEXT body.md:2 ${SENTENCE}`);
  fails(r, `ARABIC-TEXT ${PREVIEW}:1 `);
  assert.deepEqual(r.summary, { textFilesChecked: 3, findings: 2 });
  passes(run(dir, '--text', 'good.md'));
});

for (const [name, text, line] of [
  ['source/previews/A.html.tpl', `<p>Text</p>\n<!-- ${SENTENCE} -->\n`, 2],
  ['source/previews/B.html.tpl', `<!--\n  English line\n  ${SENTENCE}\n-->\n`, 3],
  ['source/checks.ts', `const a = 'نص'; // ${SENTENCE}\n`, 1],
  ['source/build.ts', `/**\n * ${SENTENCE}\n */\n`, 2],
  ['source/docs/a.mjs', `const url = 'https://example.invalid/*'; /* ${SENTENCE} */\n`, 1],
  ['components/A/a.css', `.a{color:red}/* ${SENTENCE} */\n`, 1],
  ['source/docs/a.sh', `echo 'a # b' # ${SENTENCE}\n`, 1],
  ['source/docs/a.py', `# ${SENTENCE}\n`, 1],
]) {
  test(`fails: an Arabic comment inside the allowed file ${name}`, (t) => {
    const dir = repo(t);
    write(dir, { [`design/ak-default/${name}`]: text });
    const r = check(dir);
    fails(r, `ARABIC-COMMENT design/ak-default/${name}:${line} `);
    assert.ok(r.out.includes(SENTENCE), r.out);
    assert.equal(r.summary.findings, 1, r.out);
  });
}

test('fails: old Arabic that a rename moves out of the allow list', (t) => {
  const dir = repo(t, { [PREVIEW]: `<p>${SENTENCE}</p>\n<p>One</p>\n` });
  fs.mkdirSync(path.join(dir, 'docs'));
  git(dir, 'mv', PREVIEW, 'docs/a.md');
  commit(dir, 'docs: move');
  fails(check(dir), 'ARABIC docs/a.md:1 ');
});

test('passes: Arabic content in an allowed preview and in strings of an allowed code file', (t) => {
  const dir = repo(t);
  write(dir, {
    [PREVIEW]: `<p lang="ar">${SENTENCE}</p>\n<a href="https://example.invalid">${SENTENCE}</a>\n`,
    'design/ak-default/source/checks.ts': `const glob = \`\${dir}/*.html\`;\nconst a = ['image/*', '// ${SENTENCE}'];\nconst b = '${SENTENCE}';\n`,
  });
  commit(dir, 'feat: preview');
  passes(check(dir));
});

test('passes: an English comment that quotes a short Arabic sample in an allowed file', (t) => {
  const dir = repo(t);
  write(dir, { 'design/ak-default/source/build.ts': '/** "8:00 PM" / "8:00 م", a 12-hour clock with the day period */\n' });
  passes(check(dir));
});

test('passes: an English change beside old Arabic, also in a renamed file', (t) => {
  const old = `# Title\n\n${SENTENCE}\n\nOne\nTwo\nThree\n`;
  const dir = repo(t, { 'docs/a.md': old, 'docs/b.md': old.replace('One', 'Other') });
  write(dir, { 'docs/a.md': `New first line\n${old}` });
  git(dir, 'mv', 'docs/b.md', 'docs/c.md');
  commit(dir, 'docs: English change');
  passes(check(dir));
});

test('fails: a second copy of an old Arabic line', (t) => {
  const dir = repo(t, { 'docs/a.md': `${SENTENCE}\n` });
  write(dir, { 'docs/a.md': `${SENTENCE}\n${SENTENCE}\n` });
  fails(check(dir), 'ARABIC docs/a.md:2 ');
});

test('passes: an English commit, and Arabic that only the base added later', (t) => {
  const dir = repo(t);
  git(dir, 'switch', '-q', 'main');
  write(dir, { 'docs/base.md': `${SENTENCE}\n` });
  commit(dir, SENTENCE);
  git(dir, 'switch', '-q', 'work');
  write(dir, { 'docs/a.md': 'English\n' });
  commit(dir, 'docs: English');
  const r = check(dir);
  passes(r);
  assert.equal(r.summary.commitsChecked, 1);
});

test('all blocks count as Arabic letters; a byte order mark does not', (t) => {
  const dir = repo(t);
  for (const c of ['\u0628', '\u0750', '\u08A0', '\u0870', '\uFB50', '\uFE8F']) {
    write(dir, { 'a.txt': `x ${c}\n` });
    fails(check(dir), 'ARABIC a.txt:1 ');
  }
  write(dir, { 'a.txt': '\uFEFFx\n' });
  passes(check(dir));
});

test('a message shows the first 60 characters', (t) => {
  const dir = repo(t);
  write(dir, { 'a.md': `${'x'.repeat(59)}بت\n` });
  fails(check(dir), `ARABIC a.md:1 ${'x'.repeat(59)}ب\n`);
});

test('binary files and secret files are checked by name only', (t) => {
  const dir = repo(t);
  write(dir, { 'a.bin': `\0${SENTENCE}`, 'app/.env.local': SENTENCE });
  const r = check(dir);
  passes(r);
  assert.equal(r.summary.filesByNameOnly, 2);
});

test('nothing to check is said and is not a pass', (t) => {
  const r = check(repo(t));
  assert.equal(r.status, 2, r.out);
  assert.match(r.out, /NOTHING CHECKED/);
  assert.equal(r.summary.filesChecked + r.summary.commitsChecked, 0);
});

test('without a remote every file and every commit is checked, and the output says what that means', (t) => {
  const dir = repo(t, { 'docs/old.md': `${SENTENCE}\n` });
  commit(dir, SENTENCE);
  write(dir, { 'new.md': `${SENTENCE}\n` });
  const r = run(dir);
  fails(r, `ARABIC docs/old.md:1 ${SENTENCE}`);
  fails(r, `ARABIC new.md:1 ${SENTENCE}`);
  fails(r, `ARABIC-COMMIT ${git(dir, 'rev-parse', 'HEAD').slice(0, 10)} `);
  assert.match(r.out, /^NO BASE: .*no remote/m);
  assert.match(r.out, /Not looked at: /);
  assert.equal(r.summary.commitsChecked, 2);
});

test('passes: a repository without a remote, on main, with English and allowed Arabic', (t) => {
  const dir = repo(t, { [PREVIEW]: `<p>${SENTENCE}</p>\n` });
  git(dir, 'switch', '-q', 'main');
  const r = run(dir);
  passes(r);
  assert.match(r.out, /^NO BASE: /m);
  // The allow list, the README and the preview.
  assert.equal(r.summary.filesChecked, 3);
  assert.equal(r.summary.commitsChecked, 1);
});

test('without a remote and before the first commit, staged and untracked files are checked', (t) => {
  const dir = repo(t);
  const empty = path.join(dir, 'fresh');
  write(empty, { 'staged.md': `${SENTENCE}\n`, 'loose.md': `${SENTENCE}\n` });
  git(empty, 'init', '-q', '-b', 'main');
  git(empty, 'add', 'staged.md');
  const r = run(empty);
  fails(r, `ARABIC staged.md:1 ${SENTENCE}`);
  fails(r, `ARABIC loose.md:1 ${SENTENCE}`);
  assert.match(r.out, /no commit yet/);
  assert.equal(r.summary.commitsChecked, 0);
});

/** A clone of `source` that holds only the last `depth` commits. */
const shallow = (t, source, depth) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-language-shallow-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  git(dir, 'clone', '-q', '--depth', String(depth), '--branch', 'work', `file://${source}`, '.');
  return dir;
};
const cut = (r) => { assert.equal(r.status, 2, r.out); assert.match(r.out, /shallow/); assert.doesNotMatch(r.out, /was checked/); };

test('a shallow clone is exit 2, never "every commit was checked"', (t) => {
  const source = repo(t);
  commit(source, SENTENCE);
  commit(source, 'docs: English tip');
  const dir = shallow(t, source, 1);
  cut(run(dir, '--all'));
  git(dir, 'remote', 'remove', 'origin');
  cut(run(dir));
});

test('a base whose way to HEAD is cut is exit 2; a shallow clone that holds the whole way passes', (t) => {
  const source = repo(t);
  commit(source, 'docs: one');
  commit(source, 'docs: two');
  const whole = shallow(t, source, 2);
  passes(run(whole, '--base', 'HEAD~1'));
  // main: A; work: A - W - M; side: A - S1 - S2, merged into work. The history of S2 is then cut off.
  const dir = repo(t);
  commit(dir, 'docs: w');
  git(dir, 'switch', '-q', '-c', 'side', 'main');
  commit(dir, SENTENCE);
  commit(dir, 'docs: s2');
  git(dir, 'switch', '-q', 'work');
  git(dir, 'merge', '-q', '--no-ff', '-m', 'merge: side', 'side');
  fs.writeFileSync(path.join(dir, '.git/shallow'), `${git(dir, 'rev-parse', 'side')}\n`);
  cut(check(dir));
});

for (const [what, value] of [['a commit that is not there', `${'1'.repeat(40)}\n`], ['no commit at all', 'garbage\n']]) {
  test(`a branch of HEAD that names ${what} is exit 2, not "no commit yet"`, (t) => {
    const dir = repo(t);
    commit(dir, SENTENCE);
    git(dir, 'branch', '-q', '-D', 'main');
    fs.writeFileSync(path.join(dir, '.git/refs/heads/work'), value);
    const r = run(dir);
    assert.equal(r.status, 2, r.out);
    assert.doesNotMatch(r.out, /no commit yet|was checked/);
  });
}

test('a new branch without a commit, in a repository that has commits, is exit 2', (t) => {
  const dir = repo(t);
  git(dir, 'switch', '-q', '--orphan', 'empty');
  const r = run(dir);
  assert.equal(r.status, 2, r.out);
  assert.doesNotMatch(r.out, /no commit yet|was checked/);
});

test('a remote without origin/main is still exit 2', (t) => {
  const dir = repo(t);
  commit(dir, 'docs: English');
  git(dir, 'remote', 'add', 'upstream', 'https://example.invalid/a.git');
  const r = run(dir);
  assert.equal(r.status, 2, r.out);
  assert.match(r.out, /the base origin\/main does not exist/);
});

test('--all checks every file and every commit, also where origin/main exists', (t) => {
  const dir = repo(t, { 'docs/old.md': `${SENTENCE}\n` });
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  assert.equal(run(dir).status, 2);
  const r = run(dir, '--all');
  fails(r, `ARABIC docs/old.md:1 ${SENTENCE}`);
  assert.match(r.out, /^NO BASE: --all/m);
  assert.equal(run(dir, '--all', '--base', 'main').status, 2);
});

test('a missing base, a wrong argument, a missing text file or a bad allow list is exit 2', (t) => {
  const dir = repo(t);
  commit(dir, 'docs: English');
  // Without a remote a missing origin/main is not a fault, but a named base that is missing is one.
  for (const a of [['--base', 'origin/main'], ['--base', 'no-such-ref'], ['--base'], ['--unknown'], ['--text'], ['--text', 'missing.md']]) {
    const r = run(dir, ...a);
    assert.equal(r.status, 2, `${a.join(' ')}\n${r.out}`);
    assert.match(r.out, /^check-language: /);
  }
  write(dir, { [ALLOW]: '{"allowed":[{"path":"docs/**"}]}' });
  const r = check(dir);
  assert.equal(r.status, 2, r.out);
  assert.match(r.out, /needs a path and a reason/);
});
