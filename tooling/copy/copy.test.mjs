// Tests of make-copy.mjs and check-copy.mjs on small made-up trees. Run: node --test tooling/copy/copy.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checksumList } from './manifest.mjs';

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

  test('refuses a folder that is not empty, and a file', () => {
    const root = source();
    const folder = temp();
    put(folder, 'mine.txt', 'keep');
    refused(make(root, folder), /is not empty/, null);
    assert.deepEqual(fs.readdirSync(folder), ['mine.txt']);
    refused(make(root, path.join(folder, 'mine.txt')), /is a file/, null);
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

  test('says so when a write error leaves a part of the copy', () => {
    const r = make(source(({ manifest, put: p }) => {
      p('other/last.md', 'x\n');
      manifest.copy.push({ from: 'other/last.md', to: `z${'z'.repeat(300)}.md` });
    }));
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /^make-copy: ENAMETOOLONG[\s\S]*holds only a part of the copy: delete it/);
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
  test('fails on a checksum list that does not fit', () => fault(/checksums: design\/ak-default\/SHA256SUMS/, (p) => p('design/ak-default/package.json', '{ }\n')));
  test('fails when the origin note has no commit', () => fault(/does not name the AK-Core commit/, (p) => p('ai/CHANGES-FROM-AK-CORE.md', 'commit [[FILL: commit hash]]\n')));
});

test('a project does not get the prompt and schema of a review without a pack, which nothing uses there', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(here, 'manifest.json'), 'utf8'));
  assert.deepEqual(manifest.copy.map((c) => c.from).filter((from) => from.startsWith('agent-kit/')), []);
});

test('the checksum list is in the byte order of the paths, as ds-checksums.sh writes it', () => {
  const list = checksumList([['b', Buffer.from('2')], ['B', Buffer.from('1')], ['a/c', Buffer.from('3')]]);
  assert.deepEqual(list.trim().split('\n').map((l) => l.split('  ')[1]), ['B', 'a/c', 'b']);
});
