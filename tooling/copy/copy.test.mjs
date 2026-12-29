// Tests of make-copy.mjs, check-copy.mjs and the refusals of rehearse.mjs on small made-up trees. Run: node --test tooling/copy/copy.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checksumList, planCopy } from './manifest.mjs';
import { sameEntries, snapshot as entriesOf } from './snapshot.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const temps = [];
const temp = () => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ak-copy-test-'))); temps.push(d); return d; };
after(() => temps.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (dir, ...args) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], { env, encoding: 'utf8' });
const put = (root, rel, text, mode) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  if (mode) fs.chmodSync(file, mode);
};

const MANIFEST = {
  tree: 'copy/tree',
  edition: 'copy/edition',
  copy: [
    { from: '.claude/skills/' },
    { from: 'tooling/claude/project/skills/' },
    { from: '.claude/hooks/' },
    { from: '.claude/settings.json' },
    { from: 'design/ak-default/' },
    { from: 'copy/skeleton/', to: '', readmeOverTree: true },
  ],
  leave: [{ paths: ['ai/', 'copy/manifest.json', 'copy/edition/map.json', 'VERSION', '.gitignore'], reason: 'records' }],
  origin: [{ in: 'ai/CHANGES-FROM-AK-CORE.md', find: '[[FILL: commit hash]]', with: '{commit}, version {version}' }],
  checksums: 'design/ak-default',
  check: {
    processTextExempt: [],
    namedPathsExempt: [],
    createdLater: ['ai/later.md'],
    mustNotExist: ['.scratch/**', '**/node_modules/**'],
    mustNotContain: [{ path: 'design/ak-default/package.json', text: 'apca-w3' }],
    onlyReadme: ['ai/evidence'],
  },
};
const SKILL = '---\nname: ak-plan\n---\nRead `docs/guide.md` and write `ai/later.md`.\n';

/** A made-up AK-Core in a Git repository; `change` edits its files or its manifest before the commit. */
function source(change = () => {}) {
  const root = temp();
  const manifest = structuredClone(MANIFEST);
  put(root, '.claude/skills/ak-plan/SKILL.md', SKILL);
  put(root, 'tooling/claude/project/skills/ak-plan/SKILL.md', SKILL);
  put(root, '.claude/hooks/guard.sh', '#!/usr/bin/env bash\nexit 0\n', 0o755);
  put(root, '.claude/settings.json', '{ "hooks": "\\"$CLAUDE_PROJECT_DIR\\"/.claude/hooks/guard.sh" }\n');
  put(root, 'design/ak-default/package.json', '{}\n');
  put(root, 'copy/tree/docs/README.md', '# Index\n\n[guide](guide.md)\n');
  put(root, 'copy/tree/docs/guide.md', '# Guide\n');
  put(root, 'copy/tree/apps/README.md', '# Tree apps\n');
  put(root, 'copy/skeleton/apps/README.md', '# Skeleton apps\n');
  put(root, 'copy/edition/map.json', JSON.stringify({ files: [{ source: 'changes.tpl', target: 'ai/CHANGES-FROM-AK-CORE.md' }] }));
  put(root, 'copy/edition/files/changes.tpl', 'Copied from AK-Core at commit [[FILL: commit hash]].\n');
  put(root, 'ai/HANDOFF.md', 'PD-001, a record that stays\n');
  put(root, 'VERSION', '1.2.3\n');
  put(root, '.gitignore', 'ignored.txt\n');
  change({ root, manifest, put: (rel, text, mode) => put(root, rel, text, mode) });
  put(root, 'copy/manifest.json', JSON.stringify(manifest));
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'start');
  return root;
}

const run = (tool, folder, root) => spawnSync(process.execPath, [path.join(here, tool), folder, '--source', root, '--manifest', path.join(root, 'copy/manifest.json')], { encoding: 'utf8', env });
const make = (root, folder = path.join(temp(), 'new')) => ({ folder, ...run('make-copy.mjs', folder, root) });
const check = (folder, root) => run('check-copy.mjs', folder, root);
const checkOwn = (folder, root) => spawnSync(process.execPath, [path.join(here, 'check-copy.mjs'), folder, '--own-files', '--source', root, '--manifest', path.join(root, 'copy/manifest.json')], { encoding: 'utf8', env });

/** Every entry below a folder, `.git` included, with the content, mode and time of each file. No link is followed. */
function snapshot(root, below = '') {
  const found = {};
  for (const name of fs.readdirSync(path.join(root, below)).sort()) {
    const rel = path.join(below, name);
    const file = path.join(root, rel);
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) found[rel] = `link to ${fs.readlinkSync(file)}`;
    else if (stat.isDirectory()) Object.assign(found, { [rel]: `folder ${stat.mode}` }, snapshot(root, rel));
    else found[rel] = `file ${stat.mode} ${stat.mtimeMs} ${fs.readFileSync(file, 'base64')}`;
  }
  return found;
}

/** A project that was there before the copy: its own history, documents, a tool and a link of its own. */
function ownFolder() {
  const folder = temp();
  put(folder, 'docs/brief.md', '# Brief\n\n[gone](gone.md), see PD-001\n');
  put(folder, 'design/logo.txt', 'logo\n');
  put(folder, 'tool.sh', '#!/bin/sh\n', 0o700);
  fs.symlinkSync('docs/brief.md', path.join(folder, 'shortcut.md'));
  git(folder, 'init', '-q', '-b', 'main');
  git(folder, 'add', '-A');
  git(folder, 'commit', '-qm', 'our own start');
  return folder;
}

/** make-copy must say no, with these words, and leave nothing behind. */
function refused(result, words, folder = result.folder) {
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, words);
  if (folder) assert.ok(!fs.existsSync(folder), 'nothing is written');
}

describe('make-copy', () => {
  test('writes tracked files only, with the edits, the origin note and the executable bits', () => {
    const root = source(({ manifest, put: p }) => {
      p('design/ak-default/notes.md', 'old word\n');
      manifest.edits = [{ in: 'design/ak-default/notes.md', find: 'old', with: 'new' }];
    });
    fs.writeFileSync(path.join(root, 'ignored.txt'), 'local');
    const r = make(root);
    assert.equal(r.status, 0, r.stderr);
    const read = (rel) => fs.readFileSync(path.join(r.folder, rel), 'utf8');
    assert.match(read('ai/CHANGES-FROM-AK-CORE.md'), new RegExp(`commit ${git(root, 'rev-parse', 'HEAD').trim()}, version 1\\.2\\.3`));
    assert.equal(read('design/ak-default/notes.md'), 'new word\n');
    assert.equal(read('apps/README.md'), '# Skeleton apps\n');
    assert.ok(fs.statSync(path.join(r.folder, '.claude/hooks/guard.sh')).mode & 0o111);
    for (const rel of ['ignored.txt', 'ai/HANDOFF.md', 'copy', '.git']) assert.ok(!fs.existsSync(path.join(r.folder, rel)), rel);
    const c = check(r.folder, root);
    assert.equal(c.status, 0, c.stderr);
  });

  test('refuses a file in the place of the folder', () => {
    const folder = temp();
    put(folder, 'mine.txt', 'keep');
    refused(make(source(), path.join(folder, 'mine.txt')), /is a file/, null);
    assert.equal(fs.readFileSync(path.join(folder, 'mine.txt'), 'utf8'), 'keep');
  });

  test('refuses a folder inside AK-Core, also through a link and inside a worktree', () => {
    const root = source();
    refused(make(root, path.join(root, 'new')), /inside AK-Core/);
    const link = path.join(temp(), 'link');
    fs.symlinkSync(root, link);
    refused(make(root, path.join(link, 'new')), /inside AK-Core/);
    const tree = path.join(temp(), 'tree');
    git(root, 'worktree', 'add', '-q', tree);
    refused(make(root, path.join(tree, 'new')), /inside AK-Core/);
  });

  test('refuses a folder that contains AK-Core or one of its worktrees', () => {
    const around = temp();
    const root = path.join(around, 'code', 'core');
    fs.cpSync(source(), root, { recursive: true });
    const before = snapshot(around);
    refused(make(root, around), /contains AK-Core/, null);
    assert.deepEqual(snapshot(around), before);
    const beside = temp();
    git(root, 'worktree', 'add', '-q', path.join(beside, 'tree'));
    refused(make(root, beside), /contains AK-Core/, null);
    assert.deepEqual(fs.readdirSync(beside), ['tree']);
  });

  test('names the real folder when a link above the target leads to it', () => {
    const [real, links] = [temp(), temp()];
    fs.symlinkSync(real, path.join(links, 'link'));
    const named = path.join(links, 'link', 'new');
    const r = make(source(), named);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.stdout.startsWith(`${named} leads through a link; writing to ${path.join(real, 'new')}\n`), r.stdout);
    assert.ok(fs.existsSync(path.join(real, 'new/docs/guide.md')));
    assert.doesNotMatch(make(source()).stdout, /leads through a link/);
  });

  test('refuses a source with a change that is not committed, and with a new file', () => {
    const root = source();
    put(root, 'ai/HANDOFF.md', 'changed\n');
    refused(make(root), /not committed/);
    git(root, 'checkout', '-q', '--', '.');
    put(root, 'design/ak-default/new.md', 'not added\n');
    refused(make(root), /not committed[\s\S]*new\.md/);
  });

  test('refuses a tracked file that no rule names', () => {
    refused(make(source(({ put: p }) => p('tooling/new-tool.mjs', '//\n'))), /no rule names tooling\/new-tool\.mjs/);
  });

  test('refuses a file that two rules name', () => {
    refused(make(source(({ manifest }) => manifest.copy.push({ from: '.claude/' }))), /two rules name \.claude\//);
  });

  test('refuses a rule that matches nothing', () => {
    refused(make(source(({ manifest }) => manifest.leave.push({ paths: ['gone/'], reason: 'r' }))), /the rule "gone\/" matches no file/);
  });

  test('refuses two files for one target', () => {
    refused(make(source(({ manifest, put: p }) => {
      p('other/SKILL.md', 'x');
      manifest.copy.push({ from: 'other/SKILL.md', to: '.claude/skills/ak-plan/SKILL.md' });
    })), /two files for \.claude\/skills\/ak-plan\/SKILL\.md/);
  });

  test('refuses a change of text or of JSON that finds nothing', () => {
    refused(make(source(({ manifest }) => { manifest.edits = [{ in: '.claude/**', find: 'not there', with: '' }]; })), /found nothing: not there/);
    refused(make(source(({ manifest }) => { manifest.json = [{ in: 'design/ak-default/package.json', remove: [['devDependencies', 'x']] }]; })), /nothing to remove/);
  });

  test('refuses a tracked link', () => {
    refused(make(source(({ root }) => fs.symlinkSync('VERSION', path.join(root, 'design/ak-default/link')))), /not a regular file/);
  });

  test('takes back what it wrote after a write error, and nothing else', () => {
    const root = source(({ manifest, put: p }) => {
      p('other/last.md', 'x\n');
      manifest.copy.push({ from: 'other/last.md', to: `z${'z'.repeat(300)}.md` });
    });
    const owner = ownFolder();
    const before = snapshot(owner);
    const r = make(root, owner);
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /^make-copy: ENAMETOOLONG[\s\S]*removed what it had written/);
    assert.deepEqual(snapshot(owner), before);
    // A folder that the run made itself goes too.
    const fresh = make(root);
    assert.equal(fresh.status, 1, fresh.stderr);
    assert.ok(!fs.existsSync(fresh.folder));
  });

  test('prints the next command with the path as one word', () => {
    const r = make(source(), path.join(temp(), "my first project's"));
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /check-copy\.mjs '\/.*my first project'\\''s'\n/);
  });

  test('answers a wrong call with exit code 2', () => {
    assert.equal(spawnSync(process.execPath, [path.join(here, 'make-copy.mjs')]).status, 2);
    assert.equal(spawnSync(process.execPath, [path.join(here, 'check-copy.mjs'), path.join(temp(), 'none')]).status, 2);
  });
});

describe('check-copy', () => {
  const root = source();
  /** A sound copy with one fault put into it must fail and name that fault. */
  const fault = (words, spoil) => {
    const r = make(root);
    assert.equal(r.status, 0, r.stderr);
    spoil((rel, text, mode) => put(r.folder, rel, text, mode), r.folder);
    const c = check(r.folder, root);
    assert.equal(c.status, 1, c.stdout);
    assert.match(c.stderr, words);
  };
  const append = (folder, rel, text) => fs.appendFileSync(path.join(folder, rel), text);

  test('passes a sound copy, also as a Git repository with installed packages', () => {
    const r = make(root);
    assert.equal(check(r.folder, root).status, 0);
    put(r.folder, 'node_modules/x/index.js', '// PD-001\n');
    git(r.folder, 'init', '-q');
    put(r.folder, '.git/info/exclude', 'node_modules/\n');
    const c = check(r.folder, root);
    assert.equal(c.status, 0, c.stderr);
  });
  test('fails on every single file that is missing, emptied or changed', () => {
    const r = make(root);
    const files = fs.readdirSync(r.folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.relative(r.folder, path.join(f.parentPath, f.name)));
    assert.ok(files.length > 7, `${files.length} files`);
    for (const rel of files) {
      const file = path.join(r.folder, rel);
      const [data, { mode }] = [fs.readFileSync(file), fs.statSync(file)];
      for (const [how, spoil] of [['missing', () => fs.rmSync(file)], ['emptied', () => fs.writeFileSync(file, '')], ['changed', () => fs.appendFileSync(file, '\n')]]) {
        spoil();
        const c = check(r.folder, root);
        assert.equal(c.status, 1, `${rel} ${how}`);
        // Without its commit the origin note stops the comparison, which is a finding of its own.
        assert.ok(c.stderr.includes(`files: ${rel}: `) || c.stderr.includes(`origin: ${rel}: `), `${rel} ${how}: ${c.stderr}`);
        fs.writeFileSync(file, data);
        fs.chmodSync(file, mode);
      }
    }
    assert.equal(check(r.folder, root).status, 0, 'the copy is whole again');
  });
  test('fails on an added file and on a file that became executable', () => {
    fault(/files: docs\/extra\.md: is not part of a copy/, (p) => p('docs/extra.md', 'x\n'));
    fault(/files: docs\/guide\.md: must not be executable/, (p, folder) => fs.chmodSync(path.join(folder, 'docs/guide.md'), 0o755));
  });
  test('fails when the commit is not the one of the source, or the source has changes', () => {
    fault(/origin: ai\/CHANGES-FROM-AK-CORE\.md: made from commit 0{40}/, (p) => p('ai/CHANGES-FROM-AK-CORE.md', `commit ${'0'.repeat(40)}, version 1.2.3\n`));
    const other = source();
    const r = make(other);
    put(other, 'ai/HANDOFF.md', 'changed\n');
    const c = check(r.folder, other);
    assert.equal(c.status, 1);
    assert.match(c.stderr, /origin: .*changes that are not committed/);
  });
  test('fails on a home folder and a mail address, also in the design system', () => {
    // Put together here, so that no scan of AK-Core stumbles over this file.
    const [home, mac, windows, mail] = [['', 'home', 'sam', 'x'].join('/'), ['', 'Users', 'sam'].join('/'), ['C:', 'Users', 'sam'].join('\\'), ['sam', 'mail.company.com'].join('@')];
    for (const rel of ['docs/guide.md', 'design/ak-default/package.json']) {
      for (const text of [home, mac, windows]) fault(/private text: .*: home folder: /, (p) => p(rel, `"${text}"\n`));
      fault(/private text: .*: mail address: sam@/, (p) => p(rel, `"${mail}"\n`));
    }
  });
  test('passes example addresses and the exact words that the list allows', () => {
    const words = ['', 'home', 'someone'].join('/');
    const r = (text) => {
      const own = source(({ manifest, put: p }) => {
        p('copy/tree/docs/guide.md', `a@example.com b@mail.example.org c@example.invalid\n${text}\n`);
        manifest.check.privateTextAllowed = [{ path: 'docs/guide.md', text: words, reason: 'invented' }];
      });
      return check(make(own).folder, own);
    };
    assert.equal(r(words).status, 0, r(words).stderr);
    assert.match(r(`${words}else`).stderr, /private text: docs\/guide\.md:2/);
  });
  test('fails on a register code of AK-Core, and not on the first decision of a project', () => {
    for (const code of ['D-RD-004', 'PRB-DS-253', 'CONFLICT-PREP-3', 'ADR-0025']) fault(new RegExp(`AK-Core register: ${code}`), (p) => p('docs/guide.md', `See ${code}.\n`));
    const own = source(({ put: p }) => p('copy/tree/docs/guide.md', 'See ADR-0001.\n'));
    assert.equal(check(make(own).folder, own).status, 0);
  });
  test('fails on a broken link', () => fault(/links: .*gone\.md/, (p) => p('docs/README.md', '[gone](gone.md)\n')));
  test('fails on a record of AK-Core', () => fault(/process text: docs\/guide\.md:1: AK-Core record: PD-012/, (p) => p('docs/guide.md', 'See PD-012.\n')));
  test('fails on a stage, a gate and a wave name', () => {
    for (const text of ['in AK3', 'after DATA_FROZEN', 'the 2.0 waves']) fault(/process text/, (p) => p('docs/guide.md', `${text}\n`));
  });
  test('fails on a path that a skill names and the copy does not have', () =>
    fault(/named paths: \.claude\/skills\/ak-plan\/SKILL\.md: names tooling\/gone\.mjs/, (p, folder) => {
      for (const d of ['.claude', 'tooling/claude/project']) append(folder, path.join(d, d === '.claude' ? 'skills/ak-plan/SKILL.md' : 'skills/ak-plan/SKILL.md'), 'Run `node tooling/gone.mjs`.\n');
    }));
  test('fails on a path that a script names and the copy does not have', () =>
    fault(/named paths: \.claude\/hooks\/guard\.sh: names scripts\/gone\.sh/, (p, folder) => append(folder, '.claude/hooks/guard.sh', 'bash "$ROOT"/scripts/gone.sh\n')));
  test('fails on a hook of settings.json that is not there', () => fault(/runs \.claude\/hooks\/guard\.sh, which the copy does not have/, (p, folder) => fs.rmSync(path.join(folder, '.claude/hooks/guard.sh'))));
  test('fails on a hook that is not executable', () => fault(/executable: \.claude\/hooks\/guard\.sh/, (p, folder) => fs.chmodSync(path.join(folder, '.claude/hooks/guard.sh'), 0o644)));
  test('fails on a folder that came along', () => {
    fault(/folders: \.scratch\/plan\.md: must not be/, (p) => p('.scratch/plan.md', 'x\n'));
    fault(/folders: node_modules\/x\.js: must not be/, (p) => p('node_modules/x.js', 'x\n'));
    fault(/ai\/evidence\/ starts with its README only/, (p) => p('ai/evidence/log.txt', 'x\n'));
    fault(/holds "apca-w3"/, (p) => p('design/ak-default/package.json', '{"apca-w3":1}\n'));
  });
  test('fails on a link in the folder', () => fault(/a link; a copy holds real files only/, (p, folder) => fs.symlinkSync('/etc/hostname', path.join(folder, 'docs/out'))));
  test('fails on a skill that is missing', () => fault(/skills: \.claude\/skills\/ak-plan\/SKILL\.md: missing/, (p, folder) => fs.rmSync(path.join(folder, '.claude/skills/ak-plan'), { recursive: true })));
  test('fails on two copies of a skill that differ', () => fault(/differs from \.claude\/skills\/ak-plan\/SKILL\.md/, (p, folder) => append(folder, '.claude/skills/ak-plan/SKILL.md', 'more\n')));
  test('fails on a skill for other agents that is missing or differs from the source', () => {
    const root = source(({ manifest, put: p }) => {
      manifest.copy.push({ from: '.agents/skills/' });
      p('.agents/skills/ak-plan/SKILL.md', SKILL);
    });
    const { folder } = make(root);
    assert.equal(check(folder, root).status, 0);
    fs.appendFileSync(path.join(folder, '.agents/skills/ak-plan/SKILL.md'), 'more\n');
    assert.match(check(folder, root).stderr, /skills: tooling\/claude\/project\/skills\/ak-plan\/SKILL\.md: differs from \.agents\/skills\/ak-plan\/SKILL\.md/);
    fs.rmSync(path.join(folder, '.agents/skills/ak-plan'), { recursive: true });
    assert.match(check(folder, root).stderr, /skills: \.agents\/skills\/ak-plan\/SKILL\.md: missing/);
  });
  test('fails on a table "Tool routing" that does not fit what the copy holds', () => {
    const real = fs.readFileSync(path.join(here, 'edition/files/CLAUDE.md.tpl'), 'utf8');
    // The rule, the limits and the rows for `ak-plan` and `gh` of the real table: this small copy holds no more.
    const table = real.slice(real.indexOf('## Tool routing')).split('\n').filter((l) => !l.startsWith('| ') || /^\| What is needed|`(ak-plan|gh)`/.test(l)).join('\n');
    const withGuide = (text) => { const root = source(({ put: p }) => p('copy/skeleton/CLAUDE.md', text)); return check(make(root).folder, root); };
    const good = withGuide(table);
    assert.equal(good.status, 0, good.stderr);
    assert.match(withGuide(table.replace(/^.*`ak-plan`.*\n/m, '')).stderr, /routing: CLAUDE\.md: has no row: ak-plan/);
    assert.match(withGuide(table.replace('`ak-plan` |', '`ak-gone` |')).stderr, /routing: CLAUDE\.md: names something that is not here: ak-gone/);
    assert.match(withGuide('# Guide\n').stderr, /routing: CLAUDE\.md: no section "Tool routing"/);
    assert.match(withGuide('').stderr, /routing: CLAUDE\.md: no section "Tool routing"/);
  });
  test('fails on a checksum list that does not fit', () => fault(/checksums: design\/ak-default\/SHA256SUMS/, (p) => p('design/ak-default/package.json', '{ }\n')));
  test('fails when the origin note has no commit', () => fault(/does not name the AK-Core commit/, (p) => p('ai/CHANGES-FROM-AK-CORE.md', 'commit [[FILL: commit hash]]\n')));
});

describe('make-copy into a folder that holds files', () => {
  const root = source(({ put: p }) => {
    p('copy/tree/.gitignore', '.env\n');
    p('copy/tree/.gitattributes', '* text=auto\n');
  });

  test('copies beside the repository and files of the owner, and changes none of them', () => {
    const owner = ownFolder();
    const before = snapshot(owner);
    // A stand-in for git notes every call, so that one in the folder of the owner would be seen.
    const bin = temp();
    const log = path.join(bin, 'calls.log');
    const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    put(bin, 'git', `#!/bin/sh\necho "$PWD $*" >> '${log}'\nexec '${real}' "$@"\n`, 0o755);
    const r = spawnSync(process.execPath, [path.join(here, 'make-copy.mjs'), owner, '--source', root, '--manifest', path.join(root, 'copy/manifest.json')],
      { encoding: 'utf8', cwd: root, env: { ...env, PATH: `${bin}${path.delimiter}${env.PATH}` } });
    assert.equal(r.status, 0, r.stderr);
    const after = snapshot(owner);
    for (const [rel, was] of Object.entries(before)) assert.equal(after[rel], was, rel);
    // What was added is the copy and nothing else, in `.git` too.
    const fresh = make(root);
    assert.equal(fresh.status, 0, fresh.stderr);
    const copied = Object.keys(snapshot(fresh.folder));
    assert.ok(copied.includes('docs/guide.md') && copied.includes('.gitignore') && !copied.includes('COPY-NOT-FINISHED.txt'));
    assert.deepEqual(Object.keys(after).sort(), [...new Set([...Object.keys(before), ...copied])].sort());
    const calls = fs.readFileSync(log, 'utf8').trim().split('\n');
    assert.ok(calls.length && calls.every((c) => c.startsWith(`${root} -C ${root} `)), calls.join('\n'));
    assert.match(r.stdout, new RegExp(`check-copy\\.mjs ${owner} --own-files\n`));
    const c = run('check-copy.mjs', owner, root);
    assert.equal(c.status, 1, 'without the flag the files of the owner count as added');
    assert.match(c.stderr, /files: docs\/brief\.md: is not part of a copy[\s\S]*run again with --own-files/);
    const own = checkOwn(owner, root);
    assert.equal(own.status, 0, own.stderr);
  });

  /** One clash in the folder of the owner: the run names it and writes nothing, in the folder or through a link. */
  const clash = (name, spoil, words) => test(`writes nothing when ${name}`, () => {
    const owner = ownFolder();
    const outside = temp();
    put(outside, 'theirs.txt', 'x\n');
    spoil(owner, outside);
    const [before, beyond] = [snapshot(owner), snapshot(outside)];
    const r = make(root, owner);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /^make-copy: 1 clashes in [^\n]*; nothing was written\n/);
    assert.ok(r.stderr.split('\n')[1].startsWith(`clash: ${words}`), r.stderr);
    assert.deepEqual(snapshot(owner), before);
    assert.deepEqual(snapshot(outside), beyond);
  });
  clash('a file is there', (o) => put(o, 'docs/guide.md', 'ours\n'), 'docs/guide.md: a file is already there');
  clash('a folder is where a file goes', (o) => put(o, 'docs/guide.md/note', 'n\n'), 'docs/guide.md: is a folder where a file should go');
  clash('a file is where a folder goes', (o) => put(o, 'apps', 'n\n'), 'apps: is a file where a folder should go (the copy writes apps/README.md)');
  clash('a name differs in case only', (o) => put(o, 'docs/Guide.md', 'ours\n'), 'docs/Guide.md: differs only in upper or lower case from docs/guide.md');
  clash('a folder differs in case only', (o) => put(o, 'Apps/own.txt', 'ours\n'), 'Apps: differs only in upper or lower case from apps');
  clash('a folder on the way is a link', (o, out) => fs.symlinkSync(out, path.join(o, 'apps')), 'apps: is a symbolic link');
  clash('a link stands where a file goes', (o, out) => fs.symlinkSync(path.join(out, 'none'), path.join(o, 'docs/guide.md')), 'docs/guide.md: is a symbolic link');

  clash('a folder on the way is a repository', (o) => git(temp(), 'init', '-q', path.join(o, 'apps')), 'apps: is a repository of its own (the copy writes apps/README.md)');
  clash('a folder on the way is a checkout with a .git file', (o) => put(o, 'apps/.git', 'gitdir: ../elsewhere\n'), 'apps: is a repository of its own (the copy writes apps/README.md)');
  test('says once what to do with repositories on the way', () => {
    const owner = ownFolder();
    put(owner, 'apps/.git', 'gitdir: ../elsewhere\n');
    put(owner, 'design/.git', 'gitdir: ../elsewhere\n');
    assert.equal(make(root, owner).stderr.match(/A repository on the way would take/g)?.length, 1);
  });

  test('lists every clash at once, and says what to do with the ignore and attribute files', () => {
    const owner = ownFolder();
    put(owner, '.gitignore', 'secret\n');
    put(owner, '.gitattributes', '*.bin binary\n');
    put(owner, 'docs/guide.md', 'ours\n');
    put(owner, 'apps', 'n\n');
    const before = snapshot(owner);
    const r = make(root, owner);
    assert.equal(r.status, 1, r.stdout);
    assert.deepEqual(r.stderr.split('\n').filter((l) => l.startsWith('clash: ')).map((l) => l.split(': ')[1]), ['.gitattributes', '.gitignore', 'apps', 'docs/guide.md']);
    assert.match(r.stderr, /\n\.gitignore: move yours aside[^\n]*before your next `git add`/);
    assert.match(r.stderr, /\n\.gitattributes: move yours aside[^\n]*add your lines/);
    assert.deepEqual(snapshot(owner), before);
  });

  test('refuses a folder that it could not write to', { skip: process.getuid?.() === 0 }, () => {
    const owner = ownFolder();
    fs.chmodSync(path.join(owner, 'docs'), 0o555);
    const before = snapshot(owner);
    const r = make(root, owner);
    const left = snapshot(owner);
    fs.chmodSync(path.join(owner, 'docs'), 0o755);
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stderr, /nothing was written\nclash: docs: cannot be written to/);
    assert.deepEqual(left, before);
  });

  test('refuses a target that is a link, or inside .git', () => {
    const owner = ownFolder();
    const before = snapshot(owner);
    const link = path.join(temp(), 'link');
    fs.symlinkSync(owner, link);
    refused(make(root, link), /is a symbolic link/, null);
    refused(make(root, path.join(owner, '.git', 'new')), /inside a \.git folder/, null);
    assert.deepEqual(snapshot(owner), before);
  });

  test('refuses a manifest that would write into .git', () => {
    const bad = source(({ manifest, put: p }) => {
      p('other/hook', 'x\n');
      manifest.copy.push({ from: 'other/hook', to: '.git/hooks/pre-commit' });
    });
    const owner = ownFolder();
    const before = snapshot(owner);
    refused(make(bad, owner), /would write to: \.git\/hooks\/pre-commit/, null);
    assert.deepEqual(snapshot(owner), before);
  });

  /** Runs make-copy, and runs `code` in it when `method` of fs is first called for a path that ends with `name`. */
  const during = (folder, method, name, code) => {
    const hook = path.join(temp(), 'hook.mjs');
    fs.writeFileSync(hook, `import fs from 'node:fs';
const real = fs.${method};
fs.${method} = (file, ...rest) => {
  if (String(file).endsWith(${JSON.stringify(name)})) { fs.${method} = real; ${code} }
  return real(file, ...rest);
};
`);
    return spawnSync(process.execPath, ['--import', hook, path.join(here, 'make-copy.mjs'), folder, '--source', root, '--manifest', path.join(root, 'copy/manifest.json')], { encoding: 'utf8', env });
  };

  const killed = (folder, method, name) => during(folder, method, name, "process.kill(process.pid, 'SIGKILL');");
  /** The owner does something in the folder while the run is writing, and right after that the disk is full. */
  const fullDisk = (folder, code) => during(folder, 'openSync', 'SHA256SUMS', `${code}; throw Object.assign(new Error('ENOSPC: disk is full'), { code: 'ENOSPC' });`);
  const js = (...parts) => JSON.stringify(path.join(...parts));

  for (const [how, code] of [
    ['replaced', (at) => `fs.rmSync(${at}); fs.writeFileSync(${at}, 'mine')`],
    ['changed', (at) => `fs.appendFileSync(${at}, 'mine')`],
  ]) {
    test(`leaves a file that the owner ${how} during the run, and names it`, () => {
      const owner = ownFolder();
      const before = snapshot(owner);
      const r = fullDisk(owner, code(js(owner, 'docs/guide.md')));
      assert.equal(r.status, 1, r.stdout + r.stderr);
      assert.match(fs.readFileSync(path.join(owner, 'docs/guide.md'), 'utf8'), /mine$/);
      assert.match(r.stderr, /^make-copy: ENOSPC[^]*\n1 left in place:\n/);
      assert.ok(r.stderr.includes(`\nleft: ${path.join(owner, 'docs/guide.md')}: was changed or replaced`), r.stderr);
      assert.match(r.stderr, /COPY-NOT-FINISHED\.txt stays/);
      const now = snapshot(owner);
      for (const [rel, was] of Object.entries(before)) assert.equal(now[rel], was, rel);
      assert.deepEqual(Object.keys(now).filter((rel) => !(rel in before)).sort(), ['COPY-NOT-FINISHED.txt', 'docs/guide.md']);
    });
  }

  test('removes nothing through a link that the owner put in the place of a folder', () => {
    const [owner, outside] = [ownFolder(), temp()];
    put(outside, 'README.md', 'theirs\n');
    const beyond = snapshot(outside);
    const r = fullDisk(owner, `fs.renameSync(${js(owner, 'apps')}, ${js(owner, 'moved')}); fs.symlinkSync(${js(outside)}, ${js(owner, 'apps')})`);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.deepEqual(snapshot(outside), beyond);
    assert.ok(fs.lstatSync(path.join(owner, 'apps')).isSymbolicLink());
    assert.ok(fs.existsSync(path.join(owner, 'moved/README.md')));
    assert.ok(r.stderr.includes(`\nleft: ${path.join(owner, 'apps/README.md')}: is behind a link now`), r.stderr);
    assert.ok(fs.existsSync(path.join(owner, 'COPY-NOT-FINISHED.txt')));
  });

  test('leaves the empty folder that the owner put in the place of one of the run, and names the file that is gone', () => {
    const owner = ownFolder();
    const r = fullDisk(owner, `fs.renameSync(${js(owner, 'apps')}, ${js(owner, 'moved')}); fs.mkdirSync(${js(owner, 'apps')})`);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.ok(fs.existsSync(path.join(owner, 'apps')));
    assert.ok(r.stderr.includes(`\nleft: ${path.join(owner, 'apps')}: was changed or replaced`), r.stderr);
    assert.ok(r.stderr.includes(`\nno longer there: ${path.join(owner, 'apps/README.md')}`), r.stderr);
  });

  test('says that a folder stays when the owner put a file into it', () => {
    const owner = ownFolder();
    const r = fullDisk(owner, `fs.writeFileSync(${js(owner, 'apps/mine.txt')}, 'mine')`);
    assert.equal(fs.readFileSync(path.join(owner, 'apps/mine.txt'), 'utf8'), 'mine');
    assert.ok(r.stderr.includes(`\nstays, because it is not empty: ${path.join(owner, 'apps')}`), r.stderr);
    assert.ok(!fs.existsSync(path.join(owner, 'COPY-NOT-FINISHED.txt')), 'no file of the run is left');
  });

  test('does not remove a marker that the owner changed, also when every file is written', () => {
    const owner = ownFolder();
    const marker = path.join(owner, 'COPY-NOT-FINISHED.txt');
    const r = during(owner, 'openSync', 'CHANGES-FROM-AK-CORE.md', `fs.appendFileSync(${js(marker)}, 'my note');`);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(fs.readFileSync(marker, 'utf8'), /my note$/);
    assert.ok(r.stderr.includes(`left: ${marker}: was changed or replaced`), r.stderr);
  });

  test('counts and names the files that could not be removed', { skip: process.getuid?.() === 0 }, () => {
    const owner = ownFolder();
    const r = fullDisk(owner, `fs.chmodSync(${js(owner, 'docs')}, 0o555)`);
    fs.chmodSync(path.join(owner, 'docs'), 0o755);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /\n2 left in place:\n/);
    for (const rel of ['docs/README.md', 'docs/guide.md']) {
      assert.ok(r.stderr.includes(`\nleft: ${path.join(owner, rel)}: could not be removed (EACCES)`), r.stderr);
      assert.ok(fs.existsSync(path.join(owner, rel)));
    }
    assert.match(fs.readFileSync(path.join(owner, 'COPY-NOT-FINISHED.txt'), 'utf8'), /\ndocs\/guide\.md\n/);
    assert.ok(!fs.existsSync(path.join(owner, 'apps')), 'the rest is removed');
  });

  for (const [when, method, name, origin] of [['while files are still missing', 'openSync', 'SHA256SUMS', false], ['before its last step', 'rmSync', 'COPY-NOT-FINISHED.txt', true]]) {
    test(`leaves no copy that looks finished when it is killed ${when}`, () => {
      const owner = ownFolder();
      const r = killed(owner, method, name);
      assert.equal(r.signal, 'SIGKILL', r.stderr);
      assert.ok(fs.existsSync(path.join(owner, 'docs/guide.md')), 'the run was in the middle of writing');
      assert.equal(fs.existsSync(path.join(owner, 'ai/CHANGES-FROM-AK-CORE.md')), origin);
      const listed = fs.readFileSync(path.join(owner, 'COPY-NOT-FINISHED.txt'), 'utf8');
      assert.match(listed, /did not finish[\s\S]*\ndocs\/guide\.md\n/);
      assert.doesNotMatch(listed, /brief\.md/);
      // By now a path of the list may hold a file of the owner, so the text must not tell anybody to delete them all.
      assert.match(listed, /planned to write[^]*made or changed since is yours[^]*compare[^]*before you delete/i);
      assert.doesNotMatch(listed, /Delete those that are there/);
      const c = checkOwn(owner, root);
      assert.equal(c.status, 1, c.stdout);
      assert.match(c.stderr, /unfinished: COPY-NOT-FINISHED\.txt/);
      const before = snapshot(owner);
      const again = make(root, owner);
      assert.equal(again.status, 1, again.stdout);
      assert.match(again.stderr.split('\n')[1], /^An earlier run did not finish[^\n]*COPY-NOT-FINISHED\.txt/);
      assert.doesNotMatch(again.stderr, /Rename or move|move yours aside/);
      assert.deepEqual(snapshot(owner), before);
    });
  }
});

describe('check-copy beside files of the owner', () => {
  const root = source();
  /** A copy in the folder of an owner who also has files that would be findings in a copy. */
  const beside = () => {
    const owner = ownFolder();
    const r = make(root, owner);
    assert.equal(r.status, 0, r.stderr);
    put(owner, '.scratch/plan.md', 'PD-001\n');
    put(owner, 'node_modules/x/index.js', 'x\n');
    put(owner, 'ai/evidence/log.txt', ['', 'home', 'sam', 'x'].join('/'));
    put(owner, '.claude/skills/ak-plan/ours.md', 'x\n');
    put(owner, 'design/ak-default/ours.txt', 'x\n');
    put(owner, 'run.sh', '#!/bin/sh\n');
    fs.symlinkSync('/etc/hostname', path.join(owner, 'docs/out.md'));
    return owner;
  };

  test('passes, and reports nothing of the owner', () => {
    const c = checkOwn(beside(), root);
    assert.equal(c.status, 0, c.stderr);
  });
  test('still fails on a file of the copy that is changed, missing or behind a link', () => {
    const changed = beside();
    fs.appendFileSync(path.join(changed, 'docs/guide.md'), 'See PD-012.\n');
    assert.match(checkOwn(changed, root).stderr, /files: docs\/guide\.md: is not as AK-Core has it[\s\S]*process text: docs\/guide\.md/);
    const gone = beside();
    fs.rmSync(path.join(gone, 'docs/guide.md'));
    assert.match(checkOwn(gone, root).stderr, /files: docs\/guide\.md: missing[\s\S]*links: docs\/README\.md:3/);
    const moved = beside();
    fs.renameSync(path.join(moved, 'apps'), path.join(moved, 'elsewhere'));
    fs.symlinkSync('elsewhere', path.join(moved, 'apps'));
    const c = checkOwn(moved, root);
    assert.equal(c.status, 1, c.stdout);
    assert.match(c.stderr, /files: apps\/README\.md: is reached through the link apps/);
  });
});

describe('check-copy and the repository of the owner', () => {
  const root = source();

  test('warns about files of the copy that an ignore file of the owner keeps out of a commit', () => {
    const owner = ownFolder();
    put(owner, 'design/.gitignore', '*.json\n');
    assert.equal(make(root, owner).status, 0);
    const before = snapshot(owner);
    const c = checkOwn(owner, root);
    assert.equal(c.status, 0, c.stderr);
    assert.match(c.stderr, /^warning: design\/ak-default\/package\.json: is ignored by Git/m);
    assert.equal(c.stderr.match(/^warning: /gm).length, 1);
    assert.deepEqual(snapshot(owner), before);
    // Git keeps a file that was added once, ignored or not.
    git(owner, 'add', '-f', 'design/ak-default/package.json');
    assert.doesNotMatch(checkOwn(owner, root).stderr, /warning/);
  });

  test('does not read the origin note through a link', () => {
    const [owner, outside] = [ownFolder(), temp()];
    assert.equal(make(root, owner).status, 0);
    fs.renameSync(path.join(owner, 'ai'), path.join(outside, 'ai'));
    fs.symlinkSync(path.join(outside, 'ai'), path.join(owner, 'ai'));
    for (const c of [check(owner, root), checkOwn(owner, root)]) {
      assert.equal(c.status, 1, c.stdout);
      assert.match(c.stderr, /files: ai\/CHANGES-FROM-AK-CORE\.md: is reached through the link ai\norigin: /);
    }
  });
});

describe('rehearse', () => {
  /** A made-up AK-Core that holds the tools themselves, because a rehearsal copies the tree that it stands in. */
  const root = source(({ manifest, put: p }) => {
    for (const rel of ['copy/rehearse.mjs', 'copy/make-copy.mjs', 'copy/check-copy.mjs', 'copy/manifest.mjs', 'copy/snapshot.mjs', 'copy/edition/process-text.mjs', 'validators/check-references.mjs', 'skills/sync.mjs', 'skills/routing.mjs']) {
      p(`tooling/${rel}`, fs.readFileSync(path.join(here, '..', rel)));
    }
    manifest.leave.push({ paths: ['tooling/copy/', 'tooling/validators/', 'tooling/skills/'], reason: 'tools' });
    p('tooling/copy/manifest.json', JSON.stringify(manifest));
  });
  const rehearse = (folder, more = {}) => spawnSync(process.execPath, [path.join(root, 'tooling/copy/rehearse.mjs'), folder], { encoding: 'utf8', env: { ...env, ...more } });

  test('refuses a folder that is not empty before its first step', () => {
    const owner = temp();
    put(owner, 'private.txt', 'first\n');
    git(owner, 'init', '-q', '-b', 'main');
    git(owner, 'add', '-A');
    git(owner, 'commit', '-qm', 'our own start');
    put(owner, 'private.txt', 'not committed yet\n');
    const [before, log] = [snapshot(owner), git(owner, 'log', '--format=%H %s')];
    const r = rehearse(owner);
    assert.notEqual(r.status, 0, r.stdout);
    assert.equal(git(owner, 'log', '--format=%H %s'), log);
    assert.deepEqual(snapshot(owner), before);
    assert.match(r.stderr, /is not empty/);
    assert.doesNotMatch(r.stdout, /PASS|FAIL/);
  });

  test('stops when a step fails that the later ones need', () => {
    const bin = temp();
    const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    put(bin, 'git', `#!/bin/sh\ncase "$*" in *'commit -q -m'*) exit 1;; esac\nexec '${real}' "$@"\n`, 0o755);
    const r = rehearse(path.join(temp(), 'new'), { PATH: `${bin}${path.delimiter}${env.PATH}` });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /PASS {2}add the copy[^]*FAIL {2}first commit[^\n]*\n\s*\{"rehearsal"/);
  });
});

test('a project does not get the prompt and schema of a review without a pack, which nothing uses there', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'));
  assert.deepEqual(manifest.copy.map((c) => c.from).filter((from) => from.startsWith('agent-kit/')), []);
});

const NOTICE = 'docs/00-ak-core/LICENSE-AK-Core.txt';
const withNotice = ({ manifest, put: p }) => {
  p('LICENSE', 'MIT License\n');
  manifest.copy.push({ from: 'LICENSE', to: NOTICE });
  manifest.check.mustHold = [{ path: NOTICE, sameAs: 'LICENSE' }];
};

describe('the licence notice of AK-Core in a copy', () => {
  const made = (change = withNotice) => { const root = source(change); const r = make(root); assert.equal(r.status, 0, r.stderr); return { root, folder: r.folder }; };
  const fails = ({ root, folder }, words) => { const c = check(folder, root); assert.equal(c.status, 1, c.stdout); assert.match(c.stderr, words); };

  test('a copy with the notice passes', () => {
    const { root, folder } = made();
    const c = check(folder, root);
    assert.equal(c.status, 0, c.stderr);
  });

  test('a copy without the notice fails', () => {
    const copy = made();
    fs.rmSync(path.join(copy.folder, NOTICE));
    fails(copy, /notice: docs\/00-ak-core\/LICENSE-AK-Core\.txt: missing/);
  });

  test('a changed notice fails', () => {
    const copy = made();
    fs.appendFileSync(path.join(copy.folder, NOTICE), 'All rights reserved.\n');
    fails(copy, /notice: .*is not the text of LICENSE/);
  });

  test('a manifest that leaves the notice out, or changes its text on the way, fails', () => {
    fails(made((s) => { withNotice(s); s.manifest.copy.pop(); s.manifest.leave[0].paths.push('LICENSE'); }), /notice: .*missing/);
    fails(made((s) => { withNotice(s); s.manifest.edits = [{ in: NOTICE, find: 'MIT', with: 'No' }]; }), /notice: .*is not the text of LICENSE/);
  });

  test('a copy that holds APCA code fails', () => {
    const rules = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8')).check.mustNotContain;
    for (const code of ['export function apca(a, b) {}\n', 'const y = 0.2126729 * r;\n', "import { calcAPCA } from 'apca-w3';\n", "import parse from 'colorparsley';\n"]) {
      const copy = made((s) => { s.put('design/ak-default/source/color.ts', code); s.manifest.check.mustNotContain = rules.filter((r) => r.path.startsWith('design/**')); });
      fails(copy, /folders: design\/ak-default\/source\/color\.ts: holds/);
    }
  });

  test('APCA code fails in every kind of script file', () => {
    const rules = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8')).check.mustNotContain;
    for (const kind of ['ts', 'tsx', 'js', 'mjs']) {
      const file = `design/ak-default/source/contrast.${kind}`;
      const copy = made((s) => { s.put(file, "import { calcAPCA } from 'apca-w3';\n"); s.manifest.check.mustNotContain = rules.filter((r) => r.path.startsWith('design/**')); });
      fails(copy, new RegExp(`folders: ${file}: holds`));
    }
  });

  test('the manifest of AK-Core gives every copy the notice', () => {
    const { copy, check: rules } = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'));
    assert.equal(copy.find((c) => c.from === 'LICENSE')?.to, NOTICE);
    assert.deepEqual(rules.mustHold, [{ path: NOTICE, sameAs: 'LICENSE' }]);
  });
});

// The real manifest of AK-Core: the files of the skills and of their sync tool, written as a copy gets them.
let planned;
function skillsOfCopy() {
  planned ??= planCopy(path.resolve(here, '../..'), path.join(here, 'manifest.json')).targets;
  const folder = temp();
  const wanted = ['.claude/skills/', '.agents/skills/', 'tooling/claude/project/skills/', 'tooling/skills/'];
  for (const [rel, file] of planned) if (wanted.some((w) => rel.startsWith(w))) put(folder, rel, file.data, file.executable ? 0o755 : 0o644);
  const sync = (...args) => spawnSync(process.execPath, [path.join(folder, 'tooling/skills/sync.mjs'), ...args], { encoding: 'utf8', env });
  const read = (rel) => fs.readFileSync(path.join(folder, rel), 'utf8');
  return { folder, sync, read, targets: planned };
}
const BOTH = ['.claude', '.agents'];

describe('the skills of a fresh copy', () => {
  test('can be renewed in both targets with the sync tool that the copy gets', () => {
    const { folder, sync, read, targets } = skillsOfCopy();
    assert.deepEqual([...targets.keys()].filter((t) => t.startsWith('tooling/skills/')).sort(), ['tooling/skills/sync-state.json', 'tooling/skills/sync.mjs']);
    assert.match(targets.get('.agents/skills/README.md').data.toString('utf8'), /node tooling\/skills\/sync\.mjs/);
    let r = sync('--check');
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const source = 'tooling/claude/project/skills/ak-art-direction/SKILL.md';
    const changed = `${read(source)}\nOne more line.\n`;
    put(folder, source, changed);
    r = sync('--check');
    assert.equal(r.status, 1, r.stdout);
    r = sync();
    assert.equal(r.status, 0, r.stdout + r.stderr);
    for (const agent of BOTH) assert.equal(read(`${agent}/skills/ak-art-direction/SKILL.md`), changed);
    assert.equal(sync('--check').status, 0);
  });

  test('come with the state that sync.mjs itself would write, so nothing drifts and nothing changes', () => {
    const { sync, read } = skillsOfCopy();
    const state = read('tooling/skills/sync-state.json');
    const check = sync('--check');
    assert.equal(check.status, 0, check.stdout);
    assert.match(check.stdout, /0 drift, 0 refused/);
    assert.equal(sync().status, 0);
    assert.equal(read('tooling/skills/sync-state.json'), state);
    const again = planCopy(path.resolve(here, '../..'), path.join(here, 'manifest.json')).targets;
    assert.equal(again.get('tooling/skills/sync-state.json').data.toString('utf8'), state);
  });

  test('follow the order of work of a project: page design comes before the database design', () => {
    const { read } = skillsOfCopy();
    for (const base of ['.claude/skills', '.agents/skills', 'tooling/claude/project/skills']) for (const skill of ['ak-art-direction', 'ak-prototype']) {
      const text = read(path.join(base, skill, 'SKILL.md'));
      assert.match(text, /comes before the database design and waits for no approval of it/, path.join(base, skill));
      assert.doesNotMatch(text, /has approved the database design/, path.join(base, skill));
    }
  });

  test('keep the same hand edit of both targets, made before the first run', () => {
    const { folder, sync, read } = skillsOfCopy();
    const files = BOTH.map((agent) => `${agent}/skills/ak-debug/SKILL.md`);
    for (const rel of files) put(folder, rel, 'by hand\n');
    const r = sync();
    assert.equal(r.status, 1, r.stdout);
    for (const rel of files) {
      assert.match(r.stdout, new RegExp(`REFUSED ${rel.replaceAll('.', '\\.')}: changed here`));
      assert.equal(read(rel), 'by hand\n');
    }
  });

  test('lose a file in both targets when its source is deleted before the first run', () => {
    const { folder, sync } = skillsOfCopy();
    fs.rmSync(path.join(folder, 'tooling/claude/project/skills/ak-copy-ar-en/faults.md'));
    const r = sync();
    assert.equal(r.status, 0, r.stdout + r.stderr);
    for (const agent of BOTH) assert.ok(!fs.existsSync(path.join(folder, agent, 'skills/ak-copy-ar-en/faults.md')), agent);
  });
});

test('the checksum list is in the byte order of the paths, as ds-checksums.sh writes it', () => {
  const list = checksumList([['b', Buffer.from('2')], ['B', Buffer.from('1')], ['a/c', Buffer.from('3')]]);
  assert.deepEqual(list.trim().split('\n').map((l) => l.split('  ')[1]), ['B', 'a/c', 'b']);
});

test('the language list of a project lets Arabic into plan drafts, task files and client reports, not into the notes beside them', () => {
  const { languageAllow } = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'));
  const root = temp();
  put(root, languageAllow.to, JSON.stringify({ about: languageAllow.about, allowed: languageAllow.add }));
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'start');
  const allowed = ['docs/15-plan/R1-a/P01-b/T001-texts.md', 'docs/15-plan/R1-a/P01-b/T120-texts.md', 'docs/15-plan/features/F001-a/README.md',
    'docs/01-client/REPORT-ar.md', 'docs/14-releases/reports/2027-02-10/REPORT-ar.md',
    '.scratch/sample/plans/2027-02-10-tool-shelf.md'];
  const refusedFiles = ['.scratch/sample/notes.md', '.scratch/sample/plans/old/notes.md', '.scratch/draft.md', 'docs/15-plan/internal/notes/TEAM.md', 'docs/15-plan/internal/notes/T001-x.md', 'docs/15-plan/features/F001-a/TODO.md',
    'docs/15-plan/features/F001-a/T001-x.md', 'docs/15-plan/R1-a/P01-b/TEAM-NOTES.md', 'docs/15-plan/R1-a/P01-b/TODO.md',
    'docs/14-releases/reports/maintenance.md', 'docs/14-releases/reports/2027-02-10/internal-notes.md'];
  for (const rel of [...allowed, ...refusedFiles]) put(root, rel, '\u0627\u062d\u062c\u0632 \u0627\u0644\u0623\u062f\u0627\u0629\n');
  const r = spawnSync(process.execPath, [path.join(here, '../validators/check-language.mjs'), '--base', 'main'], { cwd: root, encoding: 'utf8', env });
  const named = [...new Set([...`${r.stdout}${r.stderr}`.matchAll(/ARABIC\S* ((?:docs|\.scratch)\/\S+?\.md)/g)].map((m) => m[1]))].sort();
  assert.deepEqual(named, refusedFiles.toSorted(), r.stdout + r.stderr);
});

test('a snapshot sees files, empty folders and links, and what became of them', () => {
  const root = temp();
  put(root, 'docs/a.md', 'a\n');
  put(root, '.git/HEAD', 'ref\n');
  const before = entriesOf(root);
  const now = () => entriesOf(root);
  assert.ok(sameEntries(before, now()));
  put(root, '.git/index', 'x');
  assert.ok(sameEntries(before, now()), 'the history of Git does not count');
  fs.mkdirSync(path.join(root, 'design'));
  assert.equal(sameEntries(before, now()), false, 'an empty folder was written');
  fs.rmdirSync(path.join(root, 'design'));
  fs.symlinkSync('missing', path.join(root, 'link'));
  assert.equal(sameEntries(before, now()), false, 'a link was written');
  fs.rmSync(path.join(root, 'link'));
  // The same bytes behind a link are not the file that was there.
  put(root, 'elsewhere.md', 'a\n');
  const with2 = now();
  fs.rmSync(path.join(root, 'docs/a.md'));
  fs.symlinkSync('../elsewhere.md', path.join(root, 'docs/a.md'));
  assert.equal(sameEntries(with2, now()), false, 'a file became a link');
});
