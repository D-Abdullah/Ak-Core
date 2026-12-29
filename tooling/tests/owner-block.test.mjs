// Trials of the block in docs/change-requests/CR-053-owner-block.md, exactly as it stands there.
//   node --test tooling/tests/owner-block.test.mjs
// They run in a small invented repository with a small patch, and short scripts in the place of the long tests: what is
// tried is what the block does with the folder of the owner. The remote is a folder on this computer; nothing goes to
// GitHub. With OWNER_BLOCK_FULL=<checkout> the block also runs with the real patch and the real tests, in bash and zsh
// (several minutes); the checkout is only read.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TEXT = readFileSync(join(REPO, 'docs/change-requests/CR-053-owner-block.md'), 'utf8');
const BLOCK = /```bash\n(bash -s <<'BLOCK'\n[\s\S]*?\nBLOCK\n)```/.exec(TEXT)[1];
const DONE = 'DONE: CR-053 is in this branch';
const BRANCH = 'agent/claude/ak-core-2.1';
const RISK = 'governance/accepted-risks.json';
const PATCH = 'docs/change-requests/CR-053-owner.patch';
const GIT = spawnSync('bash', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim();

const all = realpathSync(mkdtempSync(join(tmpdir(), 'owner-block-')));
after(() => rmSync(all, { recursive: true, force: true }));
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && k !== 'CLAUDE_PROJECT_DIR' && k !== 'NODE_TEST_CONTEXT'));
writeFileSync(join(all, 'block.sh'), BLOCK);
// No global settings of this computer: they could bring hooks or a signature.
writeFileSync(join(all, 'gitconfig'), '[user]\n\tname = Trial\n\temail = trial@example.invalid\n[init]\n\tdefaultBranch = main\n');
const settings = { ...clean, HOME: all, XDG_CONFIG_HOME: join(all, 'none') };
writeFileSync(join(all, '.gitconfig'), readFileSync(join(all, 'gitconfig')));

const git = (dir, ...args) => {
  const r = spawnSync(GIT, args, { cwd: dir, encoding: 'utf8', env: settings });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const put = (dir, file, text, mode = 0o644) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text); chmodSync(join(dir, file), mode); };

// A git that can fail or wait at its n-th call. It writes down every call.
put(all, 'bin/git', `#!/usr/bin/env bash
echo "$1" >> "$TRIAL_LOG"
n=$(wc -l < "$TRIAL_LOG")
if [[ "$n" == "\${TRIAL_FAIL:-}" ]]; then echo 'fatal: a trial' >&2; exit 128; fi
if [[ "$1" == "\${TRIAL_WAIT_BEFORE:-}" && ! -e "$TRIAL_LOG.waited" ]]; then touch "$TRIAL_LOG.waited"; echo WAITING; sleep 3; fi
# The copy moves on before it is fetched: what arrives is not the tested commit.
if [[ "$1" == fetch && -n "\${TRIAL_OTHER:-}" ]]; then "${GIT}" -C "$4" commit --quiet --allow-empty -m 'another commit'; fi
"${GIT}" "$@"; code=$?
if [[ "$1" == "\${TRIAL_WAIT_AFTER:-}" && ! -e "$TRIAL_LOG.waited" ]]; then touch "$TRIAL_LOG.waited"; echo WAITING; sleep 3; fi
exit $code
`, 0o755);

let made = 0;
/** The folder of an owner: a remote with main, a clone on the branch, the patch committed. */
function owner(change = () => {}) {
  const home = join(all, `case-${++made}`), dir = join(home, 'owner');
  mkdirSync(join(home, 'tmp'), { recursive: true });
  git(home, 'init', '--quiet', '--bare', 'remote.git');
  git(home, 'clone', '--quiet', 'remote.git', 'owner');
  put(dir, 'AGENTS.md', '# Rules\n\nold rule\n');
  put(dir, '.claude/hooks/tests/test-hooks.sh', '#!/usr/bin/env bash\nif [[ "${TRIAL_WAIT_BEFORE:-}" == tests ]]; then echo WAITING; sleep 3; fi\n[[ -f governance/accepted-risks.json && ! -e broken ]] && echo "hook tests ran"\n', 0o755);
  for (const f of ['tooling/skills/sync.mjs', 'tooling/skills/skills.test.mjs', 'tooling/copy/edition/check-edition.test.mjs', 'tooling/validators/tests/workflows.test.mjs',
    'tooling/validators/check-references.mjs', 'tooling/validators/scan-secrets.mjs']) put(dir, f, "import 'node:fs';\n");
  put(dir, 'tooling/validators/check-language.mjs', "if (process.argv[2] !== '--base' || !/^[0-9a-f]{40}$/.test(process.argv[3])) process.exit(2);\n");
  git(dir, 'add', '-A'); git(dir, 'commit', '--quiet', '-m', 'start'); git(dir, 'push', '--quiet', 'origin', 'HEAD:refs/heads/main'); git(dir, 'fetch', '--quiet');
  git(dir, 'branch', BRANCH); git(dir, 'switch', '--quiet', BRANCH);
  put(dir, 'AGENTS.md', '# Rules\n\nnew rule\n'); put(dir, RISK, '{}\n');
  git(dir, 'add', '-A');
  const patch = `${git(dir, 'diff', '--cached')}\n`;
  git(dir, 'reset', '--quiet', '--hard');
  put(dir, PATCH, patch);
  change(dir);
  git(dir, 'add', '-A'); git(dir, 'commit', '--quiet', '-m', 'the patch waits');
  return { home, dir, log: join(home, 'calls') };
}
const surroundings = ({ home, log }, more) => ({ ...settings, TMPDIR: join(home, 'tmp'), PATH: `${join(all, 'bin')}:${settings.PATH}`, TRIAL_LOG: log, ...more });
function run(o, { shell = 'bash', env = {} } = {}) {
  rmSync(o.log, { force: true }); rmSync(`${o.log}.waited`, { force: true });
  const r = spawnSync(shell, [join(all, 'block.sh')], { cwd: o.dir, env: surroundings(o, env), encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr, last: r.stdout.trim().split('\n').at(-1) };
}
const state = ({ dir }) => [git(dir, 'rev-parse', 'HEAD'), git(dir, 'symbolic-ref', 'HEAD'), git(dir, 'status', '--porcelain', '--ignored'), readFileSync(join(dir, 'AGENTS.md'), 'utf8')].join('\n');
const leftovers = ({ home }) => readdirSync(join(home, 'tmp'));
/** The head is one commit, and that commit is exactly its parent with the patch. */
function exact(o, before) {
  assert.equal(git(o.dir, 'rev-parse', 'HEAD~1'), before);
  assert.deepEqual(git(o.dir, 'diff', '--name-only', 'HEAD~1', 'HEAD').split('\n'), ['AGENTS.md', RISK]);
  assert.equal(git(o.dir, 'status', '--porcelain'), '');
}
function stopped(o, r, before, reason) {
  assert.notEqual(r.code, 0, r.out);
  assert.ok(!r.out.includes('DONE:'), r.out);
  assert.match(r.out, reason);
  assert.match(r.out, /Nothing was changed in your folder\./);
  assert.equal(state(o), before);
  assert.deepEqual(leftovers(o), []);
}

for (const shell of ['bash', 'zsh']) {
  const missing = spawnSync(shell, ['-c', 'true']).status !== 0;
  test(`goes to DONE in ${shell}, and a second run changes nothing`, { skip: missing && `${shell} is not here` }, () => {
    const o = owner(), before = git(o.dir, 'rev-parse', 'HEAD');
    const r = run(o, { shell });
    assert.equal(r.code, 0, r.out);
    assert.equal(r.last, DONE);
    assert.match(r.out, /hook tests ran/);
    exact(o, before);
    assert.deepEqual(leftovers(o), []);
    const then = state(o), again = run(o, { shell });
    assert.equal(again.code, 0, again.out);
    assert.equal(again.last, DONE);
    assert.match(again.out, /applied before/);
    assert.equal(state(o), then);
    assert.deepEqual(leftovers(o), []);
  });
}

test('a later state counts only when it passes the tests', () => {
  const o = owner();
  run(o);
  put(o.dir, 'AGENTS.md', '# Rules\n\nnew rule, and a later word\n'); git(o.dir, 'commit', '--quiet', '-am', 'later');
  let then = state(o), r = run(o);
  assert.equal(r.last, DONE, r.out);
  assert.match(r.out, /hook tests ran/);
  assert.equal(state(o), then);
  put(o.dir, 'broken', 'x\n'); git(o.dir, 'add', '-A'); git(o.dir, 'commit', '--quiet', '-m', 'breaks the guards');
  then = state(o);
  stopped(o, run(o), then, /STOPPED: the tests of the guards did not pass/);
});

test('after a revert it applies the patch again', () => {
  const o = owner();
  run(o);
  git(o.dir, 'revert', '--no-edit', 'HEAD');
  const before = git(o.dir, 'rev-parse', 'HEAD');
  assert.equal(run(o).last, DONE);
  exact(o, before);
});

test('a commit that holds more than the patch is never taken for it, also not by a second run', () => {
  const o = owner();
  git(o.dir, 'apply', '--index', PATCH); put(o.dir, 'extra.txt', 'x\n'); git(o.dir, 'add', '-A'); git(o.dir, 'commit', '--quiet', '-m', 'by hand');
  const before = state(o);
  for (let i = 0; i < 2; i++) stopped(o, run(o), before, /no commit holds exactly the patch/);
});

const early = {
  'another branch': [(d) => { git(d, 'branch', 'other'); git(d, 'switch', '--quiet', 'other'); }, /the branch here is other/],
  'no branch': [(d) => git(d, 'checkout', '--quiet', '--detach'), /cannot read the state/],
  'a changed file': [(d) => appendFileSync(join(d, 'AGENTS.md'), 'mine\n'), /not committed/],
  'a staged file': [(d) => { appendFileSync(join(d, 'AGENTS.md'), 'mine\n'); git(d, 'add', '-A'); }, /not committed/],
  'a new file': [(d) => put(d, 'note.txt', 'mine\n'), /not committed/],
  'a new file in the way of the patch': [(d) => put(d, RISK, 'mine\n'), /not committed/],
  'no origin/main': [(d) => git(d, 'update-ref', '-d', 'refs/remotes/origin/main'), /git fetch origin/],
  'an ignored file in the way of the patch': [(d) => { put(d, '.git/info/exclude', 'governance/\n'); put(d, RISK, 'mine\n'); }, /Git refused to move the branch/],
};
for (const [name, [prepare, reason]] of Object.entries(early)) {
  test(`stops at ${name}`, () => {
    const o = owner();
    prepare(o.dir);
    const before = o.dir && [git(o.dir, 'rev-parse', 'HEAD'), git(o.dir, 'status', '--porcelain', '--ignored')].join('\n');
    const mine = existsSync(join(o.dir, RISK)) && readFileSync(join(o.dir, RISK), 'utf8');
    const r = run(o);
    assert.notEqual(r.code, 0, r.out);
    assert.match(r.out, reason);
    assert.match(r.out, /Nothing was changed in your folder\./);
    assert.ok(!r.out.includes('DONE:'));
    assert.equal([git(o.dir, 'rev-parse', 'HEAD'), git(o.dir, 'status', '--porcelain', '--ignored')].join('\n'), before);
    assert.equal(existsSync(join(o.dir, RISK)) && readFileSync(join(o.dir, RISK), 'utf8'), mine);
    assert.deepEqual(leftovers(o), []);
  });
}

test('stops when a check fails, and when the patch does not fit', () => {
  const broken = owner((d) => put(d, 'broken', 'x\n'));
  stopped(broken, run(broken), state(broken), /the tests of the guards did not pass/);
  const other = owner((d) => put(d, 'AGENTS.md', '# Rules\n\nanother rule\n'));
  stopped(other, run(other), state(other), /does not fit/);
});

test('commit hooks cannot put anything into the commit', () => {
  const o = owner(), before = git(o.dir, 'rev-parse', 'HEAD');
  for (const hook of ['pre-commit', 'prepare-commit-msg', 'commit-msg', 'post-commit']) put(o.dir, `.git/hooks/${hook}`, '#!/bin/sh\necho x > slipped-in.txt\ngit add slipped-in.txt\n', 0o755);
  assert.equal(run(o).last, DONE);
  exact(o, before);
});

test('a hook that changes the folder after the move is seen, and a second run does not accept it', () => {
  const o = owner();
  put(o.dir, '.git/hooks/post-merge', '#!/bin/sh\necho x > slipped-in.txt\n', 0o755);
  for (const reason of [/STOPPED: your branch or folder is not exactly the tested commit/, /STOPPED: there are changes or new files/]) {
    const r = run(o);
    assert.notEqual(r.code, 0);
    assert.match(r.out, reason);
    assert.match(r.out, /slipped-in\.txt/);
    assert.ok(!r.out.includes('DONE:'), r.out);
  }
});

test('the branch moves while the tests run: stops, and keeps the new commit', async () => {
  const o = owner();
  const { out, code } = await during(o, { TRIAL_WAIT_BEFORE: 'tests' }, () => { put(o.dir, 'new.txt', 'x\n'); git(o.dir, 'add', '-A'); git(o.dir, 'commit', '--quiet', '-m', 'an agent went on'); });
  assert.notEqual(code, 0);
  assert.match(out, /the branch moved while the tests ran/);
  assert.equal(git(o.dir, 'log', '-1', '--format=%s'), 'an agent went on');
  assert.equal(git(o.dir, 'status', '--porcelain'), '');
});

test('a file is written while the tests run: stops before the move, and keeps the file', async () => {
  const o = owner(), before = git(o.dir, 'rev-parse', 'HEAD');
  const { out, code } = await during(o, { TRIAL_WAIT_BEFORE: 'tests' }, () => put(o.dir, 'note.txt', 'mine\n'));
  assert.notEqual(code, 0);
  assert.match(out, /STOPPED: the folder changed while the tests ran/);
  assert.match(out, /Nothing was changed in your folder\./);
  assert.ok(!out.includes('DONE:'), out);
  assert.equal(git(o.dir, 'rev-parse', 'HEAD'), before);
  assert.equal(git(o.dir, 'status', '--porcelain'), '?? note.txt');
  assert.equal(readFileSync(join(o.dir, 'note.txt'), 'utf8'), 'mine\n');
});

test('the fetched commit is another one than the tested one: stops before the move', () => {
  const o = owner(), before = state(o);
  stopped(o, run(o, { env: { TRIAL_OTHER: 'yes' } }), before, /STOPPED: the fetched commit is not the tested one/);
});

test('a Git that fails at any one call: never a false DONE, never a false word about the folder', () => {
  const calls = (o) => readFileSync(o.log, 'utf8').trim().split('\n');
  const full = owner();
  run(full);
  const list = calls(full), move = list.indexOf('merge') + 1;
  assert.ok(list.length > 20 && move > 0, list.join());
  for (let n = 1; n <= list.length; n++) {
    const o = owner(), before = state(o), r = run(o, { env: { TRIAL_FAIL: String(n) } }), where = `call ${n}, git ${list[n - 1]}: ${r.out}`;
    assert.notEqual(r.code, 0, where);
    assert.ok(!r.out.includes('DONE:'), where);
    if (n <= move) { assert.equal(state(o), before, where); assert.match(r.out, /Nothing was changed in your folder/, where); }
    else { assert.doesNotMatch(r.out, /Nothing was changed/, where); assert.match(r.out, /tell the agent/, where); }
    assert.equal(run(o).last, DONE, `and the next run: ${where}`);
  }
});

/** Starts the block, waits for the word WAITING, does something, and waits for the end. */
function during(o, env, act) {
  rmSync(o.log, { force: true }); rmSync(`${o.log}.waited`, { force: true });
  const child = spawn('bash', [join(all, 'block.sh')], { cwd: o.dir, env: surroundings(o, env), detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', acted = false;
  const hear = (d) => { out += d; if (!acted && out.includes('WAITING')) { acted = true; act(child.pid); } };
  child.stdout.on('data', hear); child.stderr.on('data', hear);
  return new Promise((done) => { child.on('close', (code) => done({ out, code, acted })); });
}
const phases = { 'while the copy is made': { TRIAL_WAIT_BEFORE: 'clone' }, 'while the tests run': { TRIAL_WAIT_BEFORE: 'tests' }, 'while the commit is fetched': { TRIAL_WAIT_AFTER: 'fetch' },
  'just before the move': { TRIAL_WAIT_BEFORE: 'merge' }, 'just after the move': { TRIAL_WAIT_AFTER: 'merge' } };
for (const [phase, env] of Object.entries(phases)) {
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGKILL']) {
    test(`${signal} ${phase}: the folder is the old state or the tested commit, and the next run ends with DONE`, async () => {
      const o = owner(), before = state(o), start = git(o.dir, 'rev-parse', 'HEAD');
      const { out, code, acted } = await during(o, env, (pid) => process.kill(-pid, signal));
      assert.ok(acted, out);
      if (phase.includes('move')) {
        // The move ends by itself. Only a killed block cannot say so. SIGTERM ends the shell around the block, not the block.
        if (signal !== 'SIGKILL') assert.ok(out.trim().endsWith(DONE), out);
        if (signal === 'SIGINT') assert.equal(code, 0, out);
        exact(o, start);
      } else {
        assert.notEqual(code, 0);
        assert.ok(!out.includes('DONE:'), out);
        assert.equal(state(o), before);
        if (signal !== 'SIGKILL') { assert.match(out, /interrupted[\s\S]*Nothing was changed/); assert.deepEqual(leftovers(o), []); }
      }
      assert.equal(run(o).last, DONE);
      exact(o, start);
    });
  }
}

test('variables of the caller with the same names change and delete nothing', () => {
  const precious = join(all, 'precious');
  const names = ['work', 'index', 'top', 'branch', 'patch', 'before', 'commit', 'found', 'reason', 'moving', 'state', 'head', 'now', 'base', 'tree', 'title'];
  const env = { ...Object.fromEntries(names.map((n) => [n, precious])), GIT_DIR: precious, GIT_INDEX_FILE: join(precious, 'index'), CDPATH: '/' };
  put(precious, 'index', 'keep\n');
  const o = owner(), before = git(o.dir, 'rev-parse', 'HEAD');
  put(o.dir, 'note.txt', 'mine\n');
  assert.match(run(o, { env }).out, /not committed/);
  assert.equal(readFileSync(join(precious, 'index'), 'utf8'), 'keep\n');
  rmSync(join(o.dir, 'note.txt'));
  for (let i = 0; i < 2; i++) assert.equal(run(o, { env }).last, DONE);
  exact(o, before);
  assert.equal(readFileSync(join(precious, 'index'), 'utf8'), 'keep\n');
});

const from = process.env.OWNER_BLOCK_FULL;
for (const shell of ['bash', 'zsh']) {
  test(`the real patch with the real tests goes to DONE in ${shell}, and again`, { skip: !from && 'only with OWNER_BLOCK_FULL=<checkout>' }, () => {
    const home = join(all, `full-${shell}`), dir = join(home, 'owner');
    mkdirSync(join(home, 'tmp'), { recursive: true });
    const main = git(resolve(from), 'rev-parse', 'origin/main'), head = git(resolve(from), 'rev-parse', 'HEAD');
    git(home, 'init', '--quiet', '--bare', 'remote.git');
    git(resolve(from), 'push', '--quiet', join(home, 'remote.git'), `${main}:refs/heads/main`, `${head}:refs/heads/${BRANCH}`);
    git(home, 'clone', '--quiet', '--branch', BRANCH, 'remote.git', 'owner');
    // The copies of the skills as the leader makes them before the owner runs the block.
    assert.equal(spawnSync(process.execPath, ['tooling/skills/sync.mjs'], { cwd: dir, env: settings }).status, 0);
    if (git(dir, 'status', '--porcelain')) { git(dir, 'add', '-A'); git(dir, 'commit', '--quiet', '-m', 'chore: copies of the skills'); }
    const before = git(dir, 'rev-parse', 'HEAD'), o = { home, dir, log: join(home, 'calls') };
    const r = run(o, { shell });
    assert.equal(r.code, 0, r.out.slice(-3000));
    assert.equal(r.last, DONE);
    assert.equal(git(dir, 'rev-parse', 'HEAD~1'), before);
    const named = [...readFileSync(join(dir, PATCH), 'utf8').matchAll(/^diff --git a\/(\S+)/gm)].map((m) => m[1]).sort();
    assert.deepEqual(git(dir, 'diff', '--name-only', before, 'HEAD').split('\n').sort(), named);
    assert.equal(git(dir, 'status', '--porcelain'), '');
    assert.equal(run(o, { shell }).last, DONE);
    assert.equal(git(dir, 'rev-parse', 'HEAD~1'), before);
  });
}
