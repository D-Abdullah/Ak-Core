#!/usr/bin/env node
// Rehearses the private copy from end to end in a new folder outside AK-Core: make it, commit it, check it, build the
// design system, run the checks and tests that the copy brings, change the project settings so that words of
// AK-Core's rules become the project's own, and put two faults in to see that the check fails.
// It installs only the packages of the design system (from the npm cache first), never the application skeleton, so
// the application's type check, its tests, its image and the race test are not run here.
// It commits everything in the folder and later discards changes there, so it refuses a folder that holds anything,
// and it stops when a step fails that the later ones build on. After a clean run it also copies into a repository that holds its own
// docs/ and design/ files, and into one with a clash.
// Usage: node tooling/copy/rehearse.mjs <new folder>
// Exit codes: 0 = every step passed; 1 = the folder was refused, or a step failed; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(here, '../..');
if (process.argv.length !== 3 || process.argv[2].startsWith('--')) { console.error('Usage: node tooling/copy/rehearse.mjs <new folder>'); process.exit(2); }
const copy = path.resolve(process.argv[2]);
const DS = path.join(copy, 'design/ak-default');
if (fs.existsSync(copy) && !(fs.statSync(copy).isDirectory() && fs.readdirSync(copy).length === 0)) {
  console.error(`rehearse: ${copy} is not empty; name a new or empty folder, because a rehearsal commits and discards files there`);
  process.exit(1);
}

// A rehearsal must not see the repository or the project folder of the session that runs it.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && k !== 'CLAUDE_PROJECT_DIR' && k !== 'NODE_TEST_CONTEXT'));
const results = [];

/** Runs one command; `expect` says what it must do, by default end with 0. A failed step shows the end of its output. */
function step(name, cmd, args, { cwd = copy, expect = (r) => r.status === 0, env: more = {} } = {}) {
  const r = spawnSync(cmd, args, { cwd, env: { ...env, ...more }, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 900_000 });
  r.output = `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}`;
  const passed = expect(r);
  results.push({ name, passed });
  r.passed = passed;
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name} (exit ${r.status})`);
  if (!passed) console.log(r.output.trimEnd().split('\n').slice(-40).map((l) => `      ${l}`).join('\n'));
  return r;
}
const node = (name, args, options) => step(name, process.execPath, args, options);
const git = (name, ...args) => step(name, 'git', ['-c', 'user.name=rehearsal', '-c', 'user.email=rehearsal@example.invalid', '-c', 'commit.gpgsign=false', ...args]);
/** A test run that passes and ran at least one test. */
const tests = (folder, options) => node(`tests of ${folder}`, ['--test', `${folder}/*.test.mjs`], { expect: (r) => r.status === 0 && /^. tests [1-9]/m.test(r.output), ...options });
const check = (name, options) => node(name, [path.join(here, 'check-copy.mjs'), copy], options);

function edit(root, rel, from, to) {
  const file = path.join(root, rel);
  const text = fs.readFileSync(file, 'utf8');
  if (!text.includes(from)) throw new Error(`${rel} does not hold ${from}`);
  fs.writeFileSync(file, text.replace(from, () => to));
}

/** Runs steps that build on each other, up to the first that fails; true when all passed. */
const all = (...steps) => steps.every((run) => run().passed);

/** A page with two status words and one domain word, all of which AK-Core refuses. */
const PAGE = 'source/previews/Divider.html.tpl';
const addPage = (design, ...words) => edit(design, PAGE, '<!--/PANEL-->', `${words.map((w) => `<p class="body-sm" lang="en" dir="ltr">${w}</p>`).join('\n')}\n<!--/PANEL-->`);
const PAGE_WORDS = ['Approved', 'Pending', 'Your booking'];

function main() {
  const ready = all(
    () => node('make the copy', [path.join(here, 'make-copy.mjs'), copy], { cwd: source }),
    // It also fails on a file that somebody else put there in the meantime, which must not be committed.
    () => check('check the new copy'),
    () => git('git init', 'init', '-q', '-b', 'main'),
    // Later steps discard changes: they must never reach a repository around the folder.
    () => step('the copy is a repository of its own', 'git', ['rev-parse', '--show-toplevel'], { expect: (r) => r.status === 0 && r.stdout.trim() === fs.realpathSync(copy) }),
    () => git('root commit', 'commit', '-q', '--allow-empty', '-m', 'chore: start the repository'),
    () => git('add the copy', 'add', '-A'),
    () => git('first commit', 'commit', '-q', '-m', 'chore: copy the foundation from AK-Core'),
  );
  if (!ready) return;
  step('no file of the copy is left out by .gitignore', 'git', ['ls-files', '--others', '--ignored', '--exclude-standard'], { expect: (r) => r.status === 0 && !r.stdout.trim() });
  check('check the committed copy');

  step('install the design system packages', 'npm', ['ci', '--prefer-offline', '--no-audit', '--no-fund'], { cwd: path.join(DS, 'qa') });
  step('build the design system', 'npm', ['run', 'build'], { cwd: path.join(DS, 'qa') });
  step('type check of the design system', 'npm', ['run', 'typecheck'], { cwd: path.join(DS, 'qa') });
  step('the build changes no committed file', 'git', ['status', '--porcelain'], { expect: (r) => r.status === 0 && !r.stdout.trim() });
  step('checksum list of the design system', 'bash', ['tooling/validators/ds-checksums.sh', '--check']);

  node('secret scan', ['tooling/validators/scan-secrets.mjs']);
  node('links', ['tooling/validators/check-references.mjs']);
  node('language, every line of the first commit', ['tooling/validators/check-language.mjs', '--base', 'HEAD~1']);
  node('repository root', ['tooling/validators/check-root.mjs']);
  node('documents', ['scripts/docs/check.mjs']);
  node('kit list of the page example', ['docs/00-ak-core/page-example/kit-list.mjs', '--check']);
  step('the page example fits the skeleton', 'patch', ['--dry-run', '--strip', '1', '--forward', '-i', 'docs/00-ak-core/page-example/skeleton.patch']);
  step('tests of the guards', 'bash', ['.claude/hooks/tests/test-hooks.sh']);
  for (const folder of ['tooling/validators/tests', 'tooling/review', 'tooling/session', 'tooling/waves', 'tooling/debug-kit']) tests(folder);
  // These two read the TypeScript of the application, which is not installed here: the design system's copy stands in.
  const typescript = { env: { NODE_PATH: path.join(DS, 'qa/node_modules') } };
  node('code rules', ['tooling/code-rules/check.mjs'], typescript);
  for (const tool of ['tooling/code-rules/check.mjs', 'tooling/patterns/migration-guard.mjs']) {
    node(`${tool} says what to run when nothing is installed`, [tool], { expect: (r) => r.status === 2 && r.output.includes(`docker compose run --rm --build tools node ${tool}`) && r.output.trim().split('\n').length === 1 });
  }
  // One case of the code rules runs the linter of the application and waits for its install.
  node('tests of tooling/code-rules, without the case that needs the linter', ['--test', '--test-skip-pattern=refuses a crossed border', 'tooling/code-rules/*.test.mjs'],
    { ...typescript, expect: (r) => r.status === 0 && /^. tests [1-9]/m.test(r.output) });
  tests('tooling/patterns', typescript);
  step('nothing changed by the checks', 'git', ['status', '--porcelain'], { expect: (r) => r.status === 0 && !r.stdout.trim() });

  // AK-Core refuses the page. First its own design system must build unchanged, or the refusal would prove nothing.
  const own = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-rehearse-'));
  try {
    const design = path.join(own, 'design/ak-default');
    const tracked = spawnSync('git', ['-C', source, 'ls-files', '-z', '--', 'design/ak-default'], { env, encoding: 'utf8', maxBuffer: 1 << 26 }).stdout.split('\0').filter(Boolean);
    for (const rel of tracked) fs.cpSync(path.join(source, rel), path.join(own, rel));
    fs.symlinkSync(path.join(DS, 'qa/node_modules'), path.join(design, 'qa/node_modules'));
    node('AK-Core builds its own design system', ['source/build.ts'], { cwd: design });
    addPage(design, ...PAGE_WORDS);
    node('AK-Core refuses the page', ['source/build.ts'], {
      cwd: design,
      expect: (r) => r.status !== 0 && ['banned copy "Approved"', 'banned copy "Pending"', 'booking'].every((w) => r.output.includes(w)),
    });
  } finally {
    fs.rmSync(own, { recursive: true, force: true });
  }

  // The same page builds in the copy once the project has its own name, glossary and domain words.
  edit(DS, 'source/project-settings.json', '"project": "AK-Core"', '"project": "Rehearsal Library"');
  const settings = JSON.parse(fs.readFileSync(path.join(DS, 'source/project-settings.json'), 'utf8'));
  settings.domainWords = { english: ['spaceship'], arabicNouns: settings.domainWords.arabicNouns, arabicNounsWithArticle: [], arabicVerbs: [], patterns: [], reason: 'Invented words of the rehearsal project' };
  fs.writeFileSync(path.join(DS, 'source/project-settings.json'), `${JSON.stringify(settings, null, 2)}\n`);
  edit(DS, 'source/templates/content.md.tpl', '| Approved |\n', '| — |\n');
  edit(DS, 'source/templates/content.md.tpl', '| Pending |\n', '| — |\n');
  addPage(DS, ...PAGE_WORDS);
  step('the copy builds the page with its own settings', 'npm', ['run', 'build'], { cwd: path.join(DS, 'qa') });
  addPage(DS, 'A spaceship');
  step('the copy refuses its own domain word', 'npm', ['run', 'build'], { cwd: path.join(DS, 'qa'), expect: (r) => r.status !== 0 && r.output.includes('spaceship') });

  // One fault at a time, in a clean checkout of the first commit.
  const clean = all(
    () => git('discard the settings change', 'checkout', '-q', '--', '.'),
    () => git('discard new files of the change', 'clean', '-q', '-f', '-d'),
    () => check('check the copy before the fault'),
  );
  if (!clean) return;
  fs.appendFileSync(path.join(copy, 'docs/10-frontend/README.md'), '\nSee PD-012.\n');
  check('the check refuses the fault', { expect: (r) => r.status === 1 && r.output.includes('process text: docs/10-frontend/README.md') && r.output.includes('"findings":2') });
  git('take the fault out', 'checkout', '-q', '--', '.');
  fs.writeFileSync(path.join(copy, '.claude/hooks/guard-bash.sh'), '#!/usr/bin/env bash\nexit 0\n');
  check('the check refuses a guard that was switched off', { expect: (r) => r.status === 1 && r.output.includes('files: .claude/hooks/guard-bash.sh') && r.output.includes('"findings":1') });
  git('put the guard back', 'checkout', '-q', '--', '.');
}

/** Every file of a folder outside .git, as path to bytes. */
const snapshot = (root) => new Map(fs.readdirSync(root, { recursive: true }).map(String)
  .filter((rel) => !rel.startsWith(`.git${path.sep}`) && fs.statSync(path.join(root, rel)).isFile())
  .map((rel) => [rel, fs.readFileSync(path.join(root, rel))]));
const unchangedIn = (before, after) => [...before].every(([rel, bytes]) => after.get(rel)?.equals(bytes));
/** A step that only looks: it passes when `ok` says so. */
const holds = (name, ok) => step(name, process.execPath, ['-e', ''], { cwd: source, expect: ok });

/** A project that already has files of its own: the copy goes beside them, and one clash stops all of it. */
function ownFiles() {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-own-'));
  const makeCopy = path.join(here, 'make-copy.mjs');
  const project = (name, files) => {
    const root = path.join(work, name);
    for (const [rel, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.writeFileSync(path.join(root, rel), text);
    }
    spawnSync('git', ['init', '-q', root], { env });
    return root;
  };
  try {
    const mine = project('mine', { 'docs/our-notes.md': 'our notes\n', 'design/our-sketch.md': 'our sketch\n' });
    const before = snapshot(mine);
    node('copy into a repository with its own docs/ and design/', [makeCopy, mine], { cwd: source });
    holds('the files of the owner are the same byte for byte', () => unchangedIn(before, snapshot(mine)));
    node('check the copy beside the files of the owner', [path.join(here, 'check-copy.mjs'), mine, '--own-files'], { cwd: source });

    const clash = project('clash', { 'docs/README.md': 'our own start page\n' });
    const held = snapshot(clash);
    node('one clash refuses the copy', [makeCopy, clash], { cwd: source, expect: (r) => r.status === 1 && r.output.includes('docs/README.md') });
    holds('nothing was written beside the clash', () => { const now = snapshot(clash); return now.size === held.size && unchangedIn(held, now); });
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

main();
if (results.every((r) => r.passed)) ownFiles();
const failed = results.filter((r) => !r.passed);
console.log(JSON.stringify({ rehearsal: copy, steps: results.length, failed: failed.length }));
process.exitCode = failed.length ? 1 : 0;
