// Tests of update-copy.mjs on a small made-up AK-Core with two versions, made with the real copy tool.
// Run: node --test tooling/update-copy/update-copy.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { planCopy } from '../copy/manifest.mjs';
import { changedEntries, sameEntries, snapshot } from '../copy/snapshot.mjs';
import { mergeJson } from './lib.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const temps = [];
const temp = (name = 'ak-update-test-') => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), name))); temps.push(d); return d; };
after(() => temps.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (dir, ...args) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], { env, encoding: 'utf8' });
const put = (root, rel, text, mode = 0o644) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  fs.chmodSync(file, mode);
};
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const there = (root, rel) => fs.lstatSync(path.join(root, rel), { throwIfNoEntry: false }) !== undefined;
const commit = (root, what = 'work') => { git(root, 'add', '-A'); git(root, 'commit', '-qm', what); };

const NOTE = 'ai/CHANGES-FROM-AK-CORE.md';
const SETTINGS = '.claude/settings.json';
const GUARD = '.claude/hooks/protected-paths.conf';
const DAY = '2026-01-02';
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const settings1 = { permissions: { allow: ['Read'], deny: ['Edit(/LICENSE)', 'Bash(old)'] }, effortLevel: 'medium', hooks: { Stop: [{ hooks: ['stop.sh'] }] } };
const settings2 = { permissions: { allow: ['Read'], deny: ['Edit(/LICENSE)', 'Bash(new)'] }, effortLevel: 'medium', hooks: { Stop: [{ hooks: ['stop.sh'] }], Start: [{ hooks: ['start.sh'] }] }, skillOverrides: { 'ak-a': 'name-only', 'ak-b': 'name-only' } };

const FIRST = {
  'AGENTS.md': 'agents 1\n', [SETTINGS]: json(settings1), '.claude/hooks/guard.sh': '#!/bin/sh\n# 1\n',
  '.claude/skills/ak-a/SKILL.md': 'a 1\n', '.claude/skills/ak-b/SKILL.md': 'b 1\n',
  'docs/same.md': 'same\n', 'docs/update.md': 'update 1\n', 'docs/mine.md': 'mine 1\n', 'docs/both.md': 'both 1\n',
  'docs/gone.md': 'gone 1\n', 'docs/moved.md': 'moved, a text of some length\n', 'docs/dropped.md': 'dropped\n',
  'scripts/run.sh': '#!/bin/sh\necho 1\n', 'scripts/later.sh': '#!/bin/sh\necho later\n',
  'libs/platform/package.json': json({ dependencies: { bullmq: '5.81.6' } }),
};
const SECOND = {
  'AGENTS.md': 'agents 2\n', [SETTINGS]: json(settings2), '.claude/hooks/guard.sh': '#!/bin/sh\n# 2\n',
  'docs/update.md': 'update 2\n', 'docs/both.md': 'both 2\n', 'docs/gone.md': 'gone 2\n',
  'docs/new.md': 'new\n', 'docs/deep/er/new.md': 'deep\n', 'scripts/run.sh': '#!/bin/sh\necho 2\n',
  'libs/platform/package.json': json({ dependencies: { bullmq: '6.3.13' } }),
};
const RUNS = new Set(['.claude/hooks/guard.sh', 'scripts/run.sh']);

/** A made-up AK-Core with the real tools and two commits, and the copy as its first version made it. */
let made;
function core() {
  if (made) return made;
  const root = temp();
  const tools = ['tooling/copy/manifest.mjs', 'tooling/skills/sync.mjs', 'tooling/waves/lib.mjs', 'tooling/update-copy/lib.mjs', 'tooling/update-copy/update-copy.mjs'];
  for (const rel of tools) put(root, rel, read(repo, rel));
  const files = 'tooling/copy/edition/files/';
  put(root, 'copy/edition/map.json', json({ files: [{ source: 'note.tpl', target: NOTE }, { source: 'guard.conf', target: GUARD }] }));
  put(root, 'copy/edition/files/note.tpl', read(repo, `${files}${NOTE}.tpl`));
  put(root, 'copy/edition/files/guard.conf', read(repo, `${files}${GUARD}`));
  put(root, 'tooling/copy/manifest.json', json({
    tree: 'copy/tree', edition: 'copy/edition',
    leave: [{ reason: 'tools', paths: ['tooling/', 'copy/edition/map.json'] }, { reason: 'read', paths: ['VERSION'] }],
    origin: [{ in: NOTE, find: '[[FILL: commit hash]]', with: '{commit}, version {version}' }, { in: NOTE, find: '[[FILL: date]]', with: '{date}' }],
  }));
  put(root, 'VERSION', '1.0.0\n');
  for (const [rel, text] of Object.entries(FIRST)) put(root, `copy/tree/${rel}`, text, RUNS.has(rel) ? 0o755 : 0o644);
  git(root, 'init', '-q', '-b', 'main');
  commit(root, 'one');
  const one = git(root, 'rev-parse', 'HEAD').trim();
  git(root, 'tag', 'ak-core-v1.0.0');
  const first = planCopy(root, path.join(root, 'tooling/copy/manifest.json'), DAY).targets;
  git(root, 'commit', '-q', '--allow-empty', '-m', 'between two releases');
  const between = git(root, 'rev-parse', 'HEAD').trim();
  put(root, 'VERSION', '2.0.0\n');
  for (const [rel, text] of Object.entries(SECOND)) put(root, `copy/tree/${rel}`, text, RUNS.has(rel) ? 0o755 : 0o644);
  fs.chmodSync(path.join(root, 'copy/tree/scripts/later.sh'), 0o755);
  fs.rmSync(path.join(root, 'copy/tree/docs/dropped.md'));
  commit(root, 'two');
  git(root, 'tag', 'ak-core-v2.0.0');
  const second = planCopy(root, path.join(root, 'tooling/copy/manifest.json'), DAY).targets;
  made = { root, one, between, two: git(root, 'rev-parse', 'HEAD').trim(), first, second };
  return made;
}

/** A project in Git made from the first version; `change` is the work of its team, committed. */
function project(change = () => {}, { at = '', init = true, name } = {}) {
  const top = temp(name);
  const root = path.join(top, at);
  for (const [rel, file] of core().first) put(root, rel, file.data, file.executable ? 0o755 : 0o644);
  if (init) { git(top, 'init', '-q', '-b', 'main'); commit(top, 'copy'); }
  change(root, top);
  if (init && git(top, 'status', '--porcelain')) commit(top);
  return root;
}
const run = (root, ...args) => {
  const r = spawnSync(process.execPath, [path.join(core().root, 'tooling/update-copy/update-copy.mjs'), '--project', root, ...args], { encoding: 'utf8', env });
  return { ...r, all: r.stdout + r.stderr };
};
const apply = (root, ...args) => run(root, '--apply', ...args);
/** The same run with code that is loaded before the script, to make something happen in the middle of it. */
const runWith = (code, root, ...args) => {
  const hook = path.join(temp(), 'hook.mjs');
  fs.writeFileSync(hook, `import fs from 'node:fs';\nimport path from 'node:path';\nconst real = fs.renameSync;\nlet n = 0;\n${code}\n`);
  const r = spawnSync(process.execPath, ['--import', hook, path.join(core().root, 'tooling/update-copy/update-copy.mjs'), '--project', root, ...args], { encoding: 'utf8', env });
  return { ...r, all: r.stdout + r.stderr };
};
/** The project with its Git set so that these files are in the last commit but not on disk. */
const hide = (root, ...rels) => { git(root, 'update-index', '--skip-worktree', ...rels); for (const rel of rels) fs.rmSync(path.join(root, rel)); assert.equal(git(root, 'status', '--porcelain'), ''); };
const blockOf = (r) => r.stdout.match(/^node --input-type=module - <<'AK_OWNER_BLOCK'\n[\s\S]*?^AK_OWNER_BLOCK$/m)?.[0];
const shell = (block) => { const r = spawnSync('bash', ['-c', block], { encoding: 'utf8', env }); return { ...r, all: r.stdout + r.stderr }; };
const status = (r, code) => assert.equal(r.status, code, r.all);
/** Refused with this message, and nothing in the folder is different. */
const untouched = (root, r, message) => (before) => { status(r, 2); assert.match(r.all, message); assert.ok(sameEntries(before, snapshot(root)), 'something was written'); };
const refuses = (root, message, ...args) => { const before = snapshot(root); untouched(root, run(root, ...args), message)(before); };
const outside = () => { const dir = temp(); put(dir, 'keep.md', 'keep\n'); return dir; };

describe('the three versions of a file', () => {
  test('without --apply nothing at all is written, the index of Git included', () => {
    const root = project();
    fs.utimesSync(path.join(root, 'docs/same.md'), new Date(), new Date());
    const index = fs.readFileSync(path.join(root, '.git/index'));
    const before = snapshot(root);
    const r = run(root);
    status(r, 0);
    assert.match(r.stdout, /^Nothing was written\. /);
    assert.ok(sameEntries(before, snapshot(root)));
    assert.ok(index.equals(fs.readFileSync(path.join(root, '.git/index'))));
  });

  test('a project without own work becomes the new version, and the second run writes nothing', () => {
    const root = project();
    status(apply(root), 0);
    const block = blockOf(run(root));
    status(shell(block), 0);
    commit(root);
    assert.match(run(root).stdout, /NO LONGER PART OF AK-CORE[^\n]*\n {2}docs\/dropped\.md/);
    status(apply(root, '--settled', 'docs/dropped.md'), 0);
    for (const [rel, file] of core().second) {
      assert.ok(file.data.equals(fs.readFileSync(path.join(root, rel))), rel);
      assert.equal(Boolean(fs.statSync(path.join(root, rel)).mode & 0o100), file.executable, rel);
    }
    assert.ok(there(root, 'docs/dropped.md'), 'a file that AK-Core removed must stay');
    commit(root);
    const before = snapshot(root);
    const r = apply(root);
    assert.match(r.stdout, /^Nothing to write/);
    assert.ok(sameEntries(before, snapshot(root)));
  });

  test('changed, removed, moved and added files of the project stay byte for byte', () => {
    const root = project((p) => {
      put(p, 'docs/mine.md', 'mine, by the team\r\n');
      put(p, 'docs/both.md', 'both, by the team\n');
      fs.rmSync(path.join(p, 'docs/gone.md'));
      fs.renameSync(path.join(p, 'docs/moved.md'), path.join(p, 'docs/place.md'));
      put(p, 'docs/own.md', 'own\n');
    });
    const before = snapshot(root);
    const r = apply(root);
    status(r, 1);
    const changed = changedEntries(before, snapshot(root));
    for (const rel of ['docs/mine.md', 'docs/both.md', 'docs/place.md', 'docs/own.md', 'docs/gone.md', 'docs/moved.md']) assert.ok(!JSON.stringify([...changed]).includes(`"${rel}"`), rel);
    assert.ok(!there(root, 'docs/gone.md') && !there(root, 'docs/moved.md'));
    assert.equal(read(root, 'docs/update.md'), 'update 2\n');
    assert.match(r.stdout, /docs\/moved\.md is now docs\/place\.md/);
    assert.match(r.stdout, /docs\/both\.md: what AK-Core changed since your copy\n {2}@@[^\n]*\n {2}-both 1\n {2}\+both 2/);
    assert.match(r.stdout, / 2 {2}yours: at places/, 'own.md and the new place of the moved file');
  });

  test('an executable bit counts as a change on both sides', () => {
    const root = project((p) => { fs.chmodSync(path.join(p, 'scripts/run.sh'), 0o644); });
    const r = apply(root);
    status(r, 1);
    assert.equal(read(root, 'scripts/run.sh'), '#!/bin/sh\necho 1\n');
    assert.match(r.stdout, /scripts\/run\.sh\n[^\n]*run as a program/);
    assert.equal(fs.statSync(path.join(root, 'scripts/later.sh')).mode & 0o777, 0o755);
  });

  test('a conflict is named until a person settles it, and later work on an updated file is no conflict', () => {
    const root = project((p) => put(p, 'docs/both.md', 'team\n'));
    status(apply(root), 1);
    commit(root);
    put(root, 'docs/update.md', 'update 2 and more by the team\n');
    fs.rmSync(path.join(root, 'docs/new.md'));
    commit(root);
    let r = apply(root);
    status(r, 1);
    assert.match(r.stdout, /^Nothing to write: 1 file needs your decision/);
    assert.equal(read(root, 'docs/update.md'), 'update 2 and more by the team\n');
    assert.ok(!there(root, 'docs/new.md'), 'a new file that the team has deleted came back');
    r = apply(root, '--settled', 'docs/both.md');
    status(r, 0);
    commit(root);
    status(run(root), 0);
    assert.equal(read(root, 'docs/both.md'), 'team\n');
    refuses(root, /--settled: not in conflict/, '--settled', 'docs/both.md');
  });

  test('a removed file comes back only when it is named', () => {
    const root = project((p) => { for (const f of ['gone', 'moved']) fs.rmSync(path.join(p, `docs/${f}.md`)); });
    status(apply(root, '--restore', 'docs/gone.md'), 0);
    assert.equal(read(root, 'docs/gone.md'), 'gone 2\n');
    assert.ok(!there(root, 'docs/moved.md'));
    refuses(root, /--restore: not a file/, '--restore', '../outside.md');
    refuses(root, /--restore: not a file/, '--restore', 'docs/same.md');
  });
});

describe('a path that is taken', () => {
  test('by a file that Git holds but a sparse checkout hides is a conflict', () => {
    const root = project((p) => { put(p, 'docs/new.md', 'team\n'); put(p, 'docs/gone.md', 'team\n'); });
    hide(root, 'docs/new.md', 'docs/gone.md', 'docs/moved.md');
    const r = apply(root, '--restore', 'docs/moved.md');
    status(r, 1);
    assert.match(r.stdout, /docs\/new\.md\n[^\n]*not on disk/);
    for (const rel of ['docs/new.md', 'docs/gone.md', 'docs/moved.md']) {
      assert.ok(!there(root, rel), rel);
      assert.match(read(root, NOTE), new RegExp(`Open from the update[^\\n]*\`${rel}\``));
    }
  });

  for (const [what, make] of [
    ['a file', (p) => put(p, 'docs/new.md', 'team\n')],
    ['a folder', (p) => put(p, 'docs/new.md/x.md', 'team\n')],
    ['a link', (p) => fs.symlinkSync('same.md', path.join(p, 'docs/new.md'))],
    ['a broken link', (p) => fs.symlinkSync('/nowhere/at-all', path.join(p, 'docs/new.md'))],
    ['a name in other case', (p) => put(p, 'docs/NEW.md', 'team\n')],
    ['a file where a folder is needed', (p) => put(p, 'docs/deep', 'team\n')],
    ['a folder name in other case', (p) => put(p, 'docs/Deep/x.md', 'team\n')],
  ]) {
    test(`by ${what} is a conflict and nothing is written there`, () => {
      const root = project(make);
      const before = [...snapshot(root)].filter(([rel]) => /^docs\/(new|deep)/i.test(rel));
      status(apply(root), 1);
      const now = [...snapshot(root)].filter(([rel]) => /^docs\/(new|deep)/i.test(rel));
      const fresh = what.includes('folder') && what !== 'a folder' ? ['docs/new.md'] : ['docs/deep', 'docs/deep/er', 'docs/deep/er/new.md'];
      assert.deepEqual(now.filter(([rel]) => !fresh.includes(rel)), before);
    });
  }

  test('by the same content is nothing to do', () => {
    const root = project((p) => put(p, 'docs/new.md', 'new\n'));
    status(apply(root), 0);
  });

  test('by a parent folder that is a link: no write leaves the project', () => {
    const away = outside();
    put(away, 'update.md', 'update 1\n');
    const root = project((p) => {
      fs.rmSync(path.join(p, 'docs'), { recursive: true });
      fs.symlinkSync(away, path.join(p, 'docs'));
    });
    const before = snapshot(away);
    const r = apply(root);
    status(r, 1);
    assert.match(r.stdout, /docs is a link/);
    assert.ok(sameEntries(before, snapshot(away)));
  });

  test('by a repository of its own inside the project', () => {
    const root = project((p) => { fs.mkdirSync(path.join(p, 'docs/.git')); });
    const r = apply(root);
    status(r, 1);
    assert.match(r.stdout, /docs is a Git repository of its own/);
    assert.equal(read(root, 'docs/update.md'), 'update 1\n');
  });

  test('by a link in the place of a file that AK-Core changed', () => {
    const away = outside();
    const root = project((p) => { fs.rmSync(path.join(p, 'docs/update.md')); fs.symlinkSync(path.join(away, 'keep.md'), path.join(p, 'docs/update.md')); });
    status(apply(root), 1);
    assert.equal(read(away, 'keep.md'), 'keep\n');
  });
});

describe('Git and the origin note', () => {
  test('refuses when a file that it would write is not committed, and names it', () => {
    const root = project();
    put(root, 'docs/update.md', 'half done\n');
    commit(root);
    put(root, 'docs/update.md', 'update 1\n');
    put(root, 'docs/mine.md', 'other work, not in the way\n');
    assert.match(run(root).stdout, /NOT COMMITTED[^\n]*\n {2}docs\/update\.md\n/);
    refuses(root, /not committed[^\n]*\n {2}docs\/update\.md$/m, '--apply');
    git(root, 'add', 'docs/update.md');
    git(root, 'commit', '-qm', 'back');
    status(apply(root), 0);
    assert.equal(read(root, 'docs/mine.md'), 'other work, not in the way\n');
  });

  test('refuses a project without Git, or one that Git does not hold, and still shows the plan', () => {
    const bare = project(undefined, { init: false });
    refuses(bare, /not committed to Git/, '--apply');
    assert.match(run(bare).stdout, /NOT IN GIT/);
    const top = temp();
    git(top, 'init', '-q');
    put(top, '.gitignore', 'project/\n');
    fs.cpSync(bare, path.join(top, 'project'), { recursive: true });
    refuses(path.join(top, 'project'), /not committed to Git/, '--apply');
  });

  test('a project in a folder of a larger repository, and one at the root of it: the rest is not touched', () => {
    const root = project((p, top) => { put(top, 'docs/update.md', 'update 1\n'); put(top, 'other/x.md', 'x\n'); }, { at: 'apps/shop' });
    const top = path.resolve(root, '../..');
    const rest = () => [...snapshot(top)].filter(([rel]) => !rel.startsWith('apps/shop/'));
    const before = rest();
    status(apply(root), 0);
    assert.deepEqual(rest(), before);
    assert.equal(read(root, 'docs/update.md'), 'update 2\n');
    commit(top);
    put(root, 'docs/update.md', 'x');
    commit(top);
    const other = project((p) => { for (let i = 0; i < 5; i++) put(p, `service/${i}.md`, `${i}\n`); });
    const r = apply(other);
    status(r, 0);
    assert.match(r.stdout, / 5 {2}yours: at places/);
  });

  test('uncommitted work is seen in a folder of a larger repository too', () => {
    const root = project(undefined, { at: 'apps/shop' });
    git(root, 'rm', '-q', '--cached', 'docs/update.md');
    refuses(root, /not committed[^\n]*\n {2}docs\/update\.md$/m, '--apply');
  });

  for (const [what, change, message] of [
    ['missing', (p) => fs.rmSync(path.join(p, NOTE)), /is missing in the project/],
    ['a link', (p) => { const f = path.join(p, NOTE); const away = path.join(outside(), 'note.md'); fs.renameSync(f, away); fs.symlinkSync(away, f); }, /is missing in the project \(.* is a link\)/],
    ['without its line', (p) => put(p, NOTE, '# Changes\n'), /does not hold the one line/],
    ['naming two commits', (p) => put(p, NOTE, read(p, NOTE).repeat(2)), /does not hold the one line/],
    ['naming the new release with the version of the old one', (p) => put(p, NOTE, read(p, NOTE).replace(core().one, core().two)), /names version 1\.0\.0, but AK-Core had version 2\.0\.0/],
    ['naming another version', (p) => put(p, NOTE, read(p, NOTE).replace('version 1.0.0', 'version 2.0.0')), /names version 2\.0\.0, but AK-Core had version 1\.0\.0/],
    ['naming a commit between two releases', (p) => put(p, NOTE, read(p, NOTE).replace(core().one, core().between)), /has no release tag/],
    ['with an open file that stands on no release', (p) => put(p, NOTE, `${read(p, NOTE)}\nOpen from the update (base ${core().between}): \`docs/same.md\`.\n`), /has no release tag/],
    ['protected by a rule of the project', (p) => fs.appendFileSync(path.join(p, GUARD), '^ai/CHANGES-FROM-AK-CORE\\.md$\n'), /protects ai\/CHANGES-FROM-AK-CORE\.md/],
    ['naming an unknown commit', (p) => put(p, NOTE, read(p, NOTE).replace(/[0-9a-f]{40}/, 'a'.repeat(40))), /not in the history/],
    ['with an edited list of open files', (p) => put(p, NOTE, `${read(p, NOTE)}\nOpen from the update (base ${core().one}): \`docs/same.md\` and more.\n`), /edited line/],
    ['with an open file that is not ours', (p) => put(p, NOTE, `${read(p, NOTE)}\nOpen from the update (base ${core().one}): \`../x.md\`.\n`), /never came from AK-Core/],
  ]) test(`stops when the note is ${what}`, () => refuses(project(change), message, '--apply'));

  test('stops at a commit that exists but is not in the history of this checkout: its code must not run', () => {
    const { root: source } = core();
    git(source, 'checkout', '-q', '--orphan', 'other');
    git(source, 'commit', '-qm', 'other');
    const other = git(source, 'rev-parse', 'HEAD').trim();
    git(source, 'checkout', '-q', 'main');
    refuses(project((p) => put(p, NOTE, read(p, NOTE).replace(/[0-9a-f]{40}/, other))), /not in the history/, '--apply');
  });

  test('refuses a file that Git ignores and does not hold, and names it', () => {
    const root = project((p, top) => { put(p, '.gitignore', 'docs/update.md\n'); git(top, 'rm', '-q', '--cached', 'docs/update.md'); });
    assert.equal(git(root, 'status', '--porcelain'), '');
    assert.match(run(root).stdout, /NOT COMMITTED[^\n]*\n {2}docs\/update\.md\n/);
    refuses(root, /ignored by Git[^\n]*\n {2}docs\/update\.md$/m, '--apply');
  });

  test('stops when the folder for temporary files is inside the project', () => {
    const root = project((p) => { put(p, 'docs/both.md', 'team\n'); put(p, 'tmp/keep', ''); });
    const before = snapshot(root);
    const r = spawnSync(process.execPath, [path.join(core().root, 'tooling/update-copy/update-copy.mjs'), '--project', root], { encoding: 'utf8', env: { ...env, TMPDIR: path.join(root, 'tmp') } });
    untouched(root, { ...r, all: r.stdout + r.stderr }, /temporary files[^\n]*inside the project/)(before);
  });

  /** Another checkout of the made-up AK-Core with one more commit. */
  const later = (change) => {
    const dir = path.join(temp(), 'source');
    execFileSync('git', ['clone', '-q', core().root, dir], { env });
    change(dir);
    commit(dir, 'later');
    return (root, ...args) => { const r = spawnSync(process.execPath, [path.join(dir, 'tooling/update-copy/update-copy.mjs'), '--project', root, ...args], { encoding: 'utf8', env }); return { ...r, all: r.stdout + r.stderr }; };
  };

  test('says that a checkout without a release tag is only for a trial', () => {
    const root = project();
    assert.match(later((dir) => put(dir, 'copy/tree/docs/new.md', 'newer\n'))(root).stdout, /^THIS CHECKOUT IS NOT A RELEASE/);
    assert.doesNotMatch(run(root).stdout, /NOT A RELEASE/);
  });

  test('stops when AK-Core names a path outside the project', () => {
    const root = project(undefined, { at: 'inner' });
    const from = later((dir) => {
      const tool = 'tooling/copy/manifest.mjs';
      const code = read(dir, tool);
      assert.equal(code.split('export function planCopy(').length, 2);
      put(dir, tool, `${code.replace('export function planCopy(', 'function realPlan(')}
export function planCopy(...a) { const p = realPlan(...a); p.targets.set('../climbed.md', { data: Buffer.from('x'), executable: false }); return p; }
`);
    });
    const before = snapshot(path.dirname(root));
    const r = from(root, '--apply');
    status(r, 2);
    assert.match(r.all, /names a path that must not be written: \.\.\/climbed\.md/);
    assert.ok(sameEntries(before, snapshot(path.dirname(root))));
  });

  test('keeps the lines that the team added to the note', () => {
    const line = '| 2026-02-03 | `docs/mine.md` | ours |\n';
    const root = project((p) => { fs.appendFileSync(path.join(p, NOTE), line); put(p, 'docs/both.md', 'team\n'); });
    status(apply(root), 1);
    const text = read(root, NOTE);
    assert.ok(text.endsWith(line));
    assert.match(text, new RegExp(`commit ${core().two}, version 2\\.0\\.0, copied on ${DAY}`));
    assert.match(text, new RegExp(`\\n\\nOpen from the update \\(base ${core().one}\\): [^\\n]*\`docs/both\\.md\`[^\\n]*\\.\\n\\n`));
  });

  test('stops when the checkout of AK-Core is not clean', () => {
    const { root: source } = core();
    const root = project();
    put(source, 'stray.txt', 'x');
    try { refuses(root, /not committed/, '--apply'); } finally { fs.rmSync(path.join(source, 'stray.txt')); }
  });

  test('a wrong call is a usage error', () => {
    const r = spawnSync(process.execPath, [path.join(core().root, 'tooling/update-copy/update-copy.mjs'), '--apply'], { encoding: 'utf8', env });
    status({ ...r, all: r.stdout + r.stderr }, 2);
    status(run(path.join(os.tmpdir(), 'no-such-folder-here')), 2);
    status(run(project(), '--force'), 2);
    status(run(project(), '--help'), 0);
  });
});

describe('uncommitted work in a file that the update has to do with', () => {
  /** --apply ends with 2, names exactly these files and writes nothing. */
  const names = (root, rels, ...args) => {
    const before = snapshot(root);
    const r = apply(root, ...args);
    untouched(root, r, /^Nothing was written\.\n[^\n]*not committed/)(before);
    assert.deepEqual(r.stderr.trim().split('\n').slice(2).map((l) => l.trim()), rels);
  };
  /** A project with committed work of both sides in docs/both.md, then `then` as work that is not committed. */
  const dirty = (then) => { const root = project((p) => put(p, 'docs/both.md', 'team\n')); then(root); return root; };

  for (const [what, then, rel] of [
    ['a change in a file in conflict', (p) => put(p, 'docs/both.md', 'team, half done\n'), 'docs/both.md'],
    ['a staged change in a file in conflict', (p) => { put(p, 'docs/both.md', 'team, staged\n'); git(p, 'add', 'docs/both.md'); }, 'docs/both.md'],
    ['a removed file in conflict', (p) => fs.rmSync(path.join(p, 'docs/both.md')), 'docs/both.md'],
    ['a removed file that the update would change', (p) => fs.rmSync(path.join(p, 'docs/update.md')), 'docs/update.md'],
    ['an untracked file where the update adds one', (p) => put(p, 'docs/new.md', 'team\n'), 'docs/new.md'],
    ['an untracked folder where the update adds a file', (p) => put(p, 'docs/new.md/x.md', 'team\n'), 'docs/new.md/x.md'],
    ['an untracked file where the update needs a folder', (p) => put(p, 'docs/deep', 'team\n'), 'docs/deep'],
    ['a change in a file that AK-Core removed', (p) => put(p, 'docs/dropped.md', 'team\n'), 'docs/dropped.md'],
    ['a change in a file of the owner block', (p) => put(p, SETTINGS, json({ ...settings1, model: 'team' })), SETTINGS],
  ]) {
    test(`--apply refuses and names ${what}`, () => {
      const root = dirty(then);
      const r = run(root);
      assert.ok(r.stdout.includes(`--apply refuses until Git holds these as they are:\n  ${rel}\n`), r.all);
      names(root, [rel]);
    });
  }

  test('work in files that the update leaves alone does not stop it, and is named', () => {
    const root = project((p) => put(p, 'docs/mine.md', 'mine\n'));
    put(root, 'docs/mine.md', 'mine, half done\n');
    put(root, 'docs/own.md', 'own\n');
    git(root, 'rm', '-q', 'docs/gone.md');
    const list = /\nNOT COMMITTED, and not written by this run[^\n]*\n {2}docs\/gone\.md\n {2}docs\/mine\.md\n {2}docs\/own\.md\n/;
    assert.match(run(root).stdout, list);
    const r = apply(root);
    status(r, 0);
    assert.match(r.stdout, list);
    assert.equal(read(root, 'docs/mine.md'), 'mine, half done\n');
    assert.ok(!there(root, 'docs/gone.md'));
  });

  test('a second start does not name what the first one wrote before it stopped, and does name later work', () => {
    const stopped = () => {
      const root = project();
      status(runWith("fs.renameSync = (...a) => { if (a[1].endsWith('CHANGES-FROM-AK-CORE.md')) throw new Error('stopped'); return real(...a); };", root, '--apply'), 1);
      return root;
    };
    const root = stopped();
    const r = apply(root);
    status(r, 0);
    assert.doesNotMatch(r.stdout, /NOT COMMITTED/);
    const other = stopped();
    put(other, 'docs/update.md', 'update 2 and more\n');
    names(other, ['docs/update.md']);
  });

  test('a later --apply that has only the owner block left refuses work in one of its files', () => {
    const root = project();
    status(apply(root), 0);
    commit(root);
    put(root, SETTINGS, json({ ...settings1, model: 'team' }));
    names(root, [SETTINGS]);
  });
});

describe('what a second start says about uncommitted files', () => {
  const header = 'NOT COMMITTED, and not written by this run.';
  const ignoring = (more = () => {}) => project((p) => { put(p, '.gitignore', '.scratch/\n'); more(p); });
  /** The files named under one heading of the report. */
  const under = (out, title) => (out.split(`\n${title}`)[1]?.split('\n\n')[0].split('\n').slice(1) ?? []).map((l) => l.trim()).filter(Boolean);

  test('what an earlier run and the owner block wrote is not named, later work of the team is', () => {
    const root = ignoring((p) => put(p, SETTINGS, json({ ...settings1, model: 'team' })));
    const first = apply(root);
    for (const r of [run(root), apply(root)]) assert.deepEqual(under(r.stdout, header), [], r.all);
    status(shell(blockOf(first)), 0);
    for (const r of [run(root), apply(root)]) assert.deepEqual(under(r.stdout, header), [], r.all);
    put(root, SETTINGS, json({ ...JSON.parse(read(root, SETTINGS)), model: 'later' }));
    const later = run(root);
    assert.deepEqual(under(later.stdout, header), [SETTINGS]);
    assert.match(later.stdout, /An earlier run or the owner block may have written some of them/);
    commit(root);
    fs.appendFileSync(path.join(root, NOTE), 'a line of the team\n');
    assert.deepEqual(under(run(root).stdout, header), [NOTE]);
  });

  test('a line that the team adds to the note before the commit of the update is named', () => {
    const root = ignoring();
    status(apply(root), 0);
    fs.appendFileSync(path.join(root, NOTE), 'a line of the team\n');
    assert.deepEqual(under(run(root).stdout, header), [NOTE]);
  });

  test('a clean submodule where AK-Core has files does not stop --apply, a changed one does', () => {
    const withSubmodule = () => {
      const source = temp();
      git(source, 'init', '-q', '-b', 'main');
      put(source, 'both.md', 'sub\n');
      commit(source);
      return project((p) => {
        fs.rmSync(path.join(p, 'docs'), { recursive: true });
        git(p, 'rm', '-rq', '--cached', 'docs');
        git(p, '-c', 'protocol.file.allow=always', 'submodule', '--quiet', 'add', source, 'docs');
      });
    };
    const clean = apply(withSubmodule());
    status(clean, 1);
    assert.match(clean.stdout, /docs is a Git repository of its own/);
    const root = withSubmodule();
    put(root, 'docs/both.md', 'changed inside\n');
    const before = snapshot(root);
    const r = apply(root);
    untouched(root, r, /not committed[^\n]*\n {2}docs$/m)(before);
  });

  test('every file is named, also more than thirty', () => {
    const many = Array.from({ length: 35 }, (_, i) => `f${String(i).padStart(2, '0')}.md`);
    const root = project();
    for (const f of many) put(root, `docs/new.md/${f}`, 'x\n');
    for (const f of many) put(root, `own/${f}`, 'x\n');
    const report = run(root).stdout;
    assert.equal(under(report, 'NOT COMMITTED, or ignored by Git.').length, 35);
    assert.equal(under(report, header).length, 35);
    assert.equal(apply(root).stderr.trim().split('\n').length, 2 + 35);
  });

  for (const [flag, undo] of [['--assume-unchanged', '--no-assume-unchanged'], ['--skip-worktree', '--no-skip-worktree']]) {
    for (const [what, rel, text] of [['a file in conflict', 'docs/both.md', 'team, hidden\n'], ['a file of the owner block', SETTINGS, json({ ...settings1, model: 'hidden' })]]) {
      test(`work hidden with ${flag} in ${what} stops --apply`, () => {
        const root = project((p) => put(p, 'docs/both.md', 'team\n'));
        git(root, 'update-index', flag, rel);
        put(root, rel, text);
        assert.equal(git(root, 'status', '--porcelain'), '');
        const before = snapshot(root);
        const r = apply(root);
        untouched(root, r, /not committed/)(before);
        assert.ok(r.stderr.includes(`\n  ${rel}\n`), r.all);
        assert.ok(r.stderr.includes(undo), r.all);
      });
    }
  }

  test('a file that is hidden but not changed does not stop --apply', () => {
    const root = project((p) => put(p, 'docs/both.md', 'team\n'));
    git(root, 'update-index', '--assume-unchanged', 'docs/both.md', 'docs/update.md');
    status(apply(root), 1);
  });

  for (const [what, make, rel] of [
    ['a file in conflict', (p) => put(p, 'docs/both.md', 'team\n'), 'docs/both.md'],
    ['a file where the update adds one', (p) => put(p, 'docs/new.md', 'team\n'), 'docs/new.md'],
    ['a link where the update adds a file', (p) => fs.symlinkSync('same.md', path.join(p, 'docs/new.md')), 'docs/new.md'],
    ['a folder where the update adds a file', (p) => put(p, 'docs/new.md/x.md', 'team\n'), 'docs/new.md'],
    ['a file where the update needs a folder', (p) => put(p, 'docs/deep', 'team\n'), 'docs/deep'],
  ]) {
    test(`${what} that Git ignores stops --apply, and the advice works`, () => {
      const root = project((p) => put(p, '.gitignore', `${rel}\n`));
      if (rel === 'docs/both.md') git(root, 'rm', '-q', '--cached', rel), git(root, 'commit', '-qm', 'not held');
      make(root);
      assert.equal(git(root, 'status', '--porcelain'), '');
      const before = snapshot(root);
      const r = apply(root);
      untouched(root, r, /not committed/)(before);
      assert.ok(r.stderr.includes(`\n  ${rel}\n`), r.all);
      assert.match(r.stderr, /Git ignores [^\n]*`git add -f <file>`/);
      git(root, 'add', '-f', rel);
      git(root, 'commit', '-qm', 'held');
      assert.doesNotMatch(apply(root).all, /Nothing was written\./);
    });
  }

  test('what a killed run has left over is said to be that, and stays', () => {
    const root = project();
    const left = 'docs/.ak-update-4242-0';
    put(root, left, 'half\n');
    const r = apply(root);
    status(r, 0);
    assert.deepEqual(under(r.stdout, 'LEFT OVER by a run of this script that was stopped by force.'), [left]);
    assert.deepEqual(under(r.stdout, header), []);
    assert.ok(there(root, left));
  });

  test('a merge that is not finished stops --apply', () => {
    const root = project();
    git(root, 'switch', '-q', '-c', 'side');
    put(root, 'side.md', 'side\n');
    commit(root);
    git(root, 'switch', '-q', 'main');
    git(root, 'merge', '-q', '--no-ff', '--no-commit', 'side');
    assert.match(run(root).stdout, /A MERGE IS NOT FINISHED/);
    refuses(root, /A merge in the project is not finished/, '--apply');
  });
});

describe('a failure in the middle', () => {
  test('names what was written and what was not, and a second run does the rest', () => {
    const root = project();
    const hook = path.join(temp(), 'hook.mjs');
    fs.writeFileSync(hook, `import fs from 'node:fs';
const real = fs.renameSync;
let n = 0;
fs.renameSync = (...a) => { if (++n === 3) throw Object.assign(new Error('ENOSPC: disk is full'), { code: 'ENOSPC' }); return real(...a); };
`);
    const r = spawnSync(process.execPath, ['--import', hook, path.join(core().root, 'tooling/update-copy/update-copy.mjs'), '--project', root, '--apply'], { encoding: 'utf8', env });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    const [, written, left] = r.stderr.match(/\nWRITTEN: 2 files\n([\s\S]*)\nNOT WRITTEN: \d+ files\n([\s\S]*)\nRemove/);
    const names = (t) => t.split('\n').map((l) => l.trim());
    const now = git(root, 'status', '--porcelain', '-uall').split('\n').filter(Boolean).map((l) => l.slice(3));
    assert.deepEqual(now.sort(), names(written).sort(), 'no temporary file and no other file');
    assert.equal(names(left).at(-1), NOTE);
    status(apply(root), 0);
    for (const rel of names(left)) if (rel !== NOTE) assert.ok(core().second.get(rel).data.equals(fs.readFileSync(path.join(root, rel))), rel);
  });

  test('a file that has the name of our temporary file is not deleted', () => {
    const root = project();
    const r = runWith("for (const d of ['', 'docs', 'scripts', 'libs/platform']) for (let i = 0; i < 9; i++) fs.writeFileSync(path.join(process.argv[3], d, `.ak-update-${process.pid}-${i}`), 'not ours');", root, '--apply');
    status(r, 1);
    const left = git(root, 'status', '--porcelain', '-uall').split('\n').filter((l) => l.includes('.ak-update-'));
    assert.equal(left.length, 36);
  });

  test('a file that changes while the update runs is not written over', () => {
    const root = project();
    const r = runWith("fs.renameSync = (...a) => { if (!n++) fs.writeFileSync(path.join(process.argv[3], 'scripts/run.sh'), 'saved just now'); return real(...a); };", root, '--apply');
    status(r, 1);
    assert.match(r.stderr, /scripts\/run\.sh: it changed while the update ran/);
    assert.equal(read(root, 'scripts/run.sh'), 'saved just now');
  });

  test('a run with --restore that stopped before the note is finished by the same command', () => {
    const root = project((p) => fs.rmSync(path.join(p, 'docs/gone.md')));
    const args = ['--apply', '--restore', 'docs/gone.md'];
    status(runWith("fs.renameSync = (...a) => { if (a[1].endsWith('CHANGES-FROM-AK-CORE.md')) throw new Error('stopped'); return real(...a); };", root, ...args), 1);
    assert.equal(read(root, 'docs/gone.md'), 'gone 2\n');
    status(run(root, ...args), 0);
    assert.match(read(root, NOTE), new RegExp(`commit ${core().two}`));
    commit(root);
    assert.match(apply(root).stdout, /^Nothing to write/);
  });

  test('a folder without the right to write stops the run before the first write', { skip: process.getuid?.() === 0 }, () => {
    const root = project();
    fs.chmodSync(path.join(root, 'scripts'), 0o555);
    try { refuses(root, /No right to write in/, '--apply'); } finally { fs.chmodSync(path.join(root, 'scripts'), 0o755); }
  });
});

describe('the owner block', () => {
  const own = { ...settings1, permissions: { allow: ['Read', 'Bash(team)'], deny: ['Bash(old)', 'Edit(/LICENSE)'] }, model: 'team', skillOverrides: { 'ak-b': 'off', 'team-skill': 'name-only' } };

  test('the script itself never writes a protected file and says that all skills still show', () => {
    const root = project();
    const r = apply(root);
    for (const rel of ['AGENTS.md', SETTINGS, '.claude/hooks/guard.sh']) assert.equal(read(root, rel), FIRST[rel], rel);
    assert.match(r.stdout, /Until the owner block has run, all 2 skills show in full/);
    assert.match(run(root).stdout, /Until the owner block has run, all 2 skills show in full/);
    status(shell(blockOf(r)), 0);
    commit(root);
    assert.doesNotMatch(run(root).stdout, /Until the owner block|OWNER BLOCK/);
  });

  test('joins settings that the project has changed, makes a backup, and may run twice', () => {
    const root = project((p) => put(p, SETTINGS, JSON.stringify(own)));
    const r = apply(root);
    const block = blockOf(r);
    const first = shell(block);
    status(first, 0);
    const now = JSON.parse(read(root, SETTINGS));
    assert.deepEqual(now.permissions, { allow: ['Read', 'Bash(team)'], deny: ['Bash(old)', 'Edit(/LICENSE)', 'Bash(new)'] }, 'a deny rule that AK-Core took out stays');
    assert.match(r.stdout, /RULES THAT AK-CORE NO LONGER HAS[^\n]*\n {2}"?deny: Bash\(old\)/);
    assert.deepEqual(now.skillOverrides, { 'ak-b': 'off', 'team-skill': 'name-only', 'ak-a': 'name-only' });
    assert.equal(now.model, 'team');
    assert.deepEqual(now.hooks, settings2.hooks);
    const backup = first.stdout.match(/Backup of \d+ file\(s\): (\S+)/)[1];
    assert.equal(read(backup, SETTINGS), JSON.stringify(own));
    assert.ok(there(backup, NOTE), 'the block writes the note too');
    assert.match(first.stdout, /written: ai\/CHANGES-FROM-AK-CORE\.md/);
    assert.match(r.stdout, /list of open files in ai\/CHANGES-FROM-AK-CORE\.md/);
    const before = snapshot(root);
    const second = shell(block);
    status(second, 0);
    assert.match(second.stdout, /Already done/);
    assert.ok(sameEntries(before, snapshot(root)));
    // The value of ak-b differs on purpose; it is the choice of the project and needs one word of a person.
    commit(root);
    status(apply(root, '--settled', SETTINGS), 0);
    commit(root);
    status(run(root), 0);
  });

  for (const rel of [SETTINGS, 'AGENTS.md']) {
    test(`refuses when ${rel} has changed since the block was made`, () => {
      const root = project();
      const block = blockOf(apply(root));
      fs.appendFileSync(path.join(root, rel), '\n');
      const before = snapshot(root);
      untouched(root, shell(block), /Changed since this block was made/)(before);
    });
  }

  test('refuses when AK-Core stands at another commit than when it was made', () => {
    const { root: source, two } = core();
    const root = project();
    const block = blockOf(apply(root));
    git(source, 'commit', '-q', '--allow-empty', '-m', 'later');
    const before = snapshot(root);
    try { untouched(root, shell(block), /stands at another commit/)(before); } finally { git(source, 'reset', '-q', '--hard', two); }
  });

  test('refuses when the project has protected the note since it was made', () => {
    const root = project();
    const block = blockOf(apply(root));
    fs.appendFileSync(path.join(root, GUARD), '^ai/CHANGES-FROM-AK-CORE\\.md$\n');
    const before = snapshot(root);
    untouched(root, shell(block), /protects ai\/CHANGES-FROM-AK-CORE\.md/)(before);
  });

  test('is shown with its changes first; a long one in part, with the command for the rest', () => {
    const lines = Array.from({ length: 60 }, (_, i) => `"team${i}"`).join(',');
    const root = project((p) => put(p, SETTINGS, JSON.stringify({ ...own, list: JSON.parse(`[${lines}]`) })));
    const r = run(root);
    const before = r.stdout.slice(0, r.stdout.indexOf('OWNER BLOCK. These'));
    assert.match(before, /\.claude\/hooks\/guard\.sh:\n {2}@@[^\n]*\n(?: {2}[^\n]*\n)* {2}-# 1\n {2}\+# 2\n/);
    assert.doesNotMatch(r.stdout, /\+[^\n]*team59/);
    const command = before.match(/more lines\. The whole difference: (node [^\n]*--full)\n/)[1];
    const full = shell(command);
    assert.match(full.stdout, /\+[^\n]*team59/);
    assert.doesNotMatch(full.stdout, /more lines\. The whole/);
  });

  test('the command for --settled comes only after --apply, for one file, the settings last and after the block', () => {
    const root = project((p) => { put(p, SETTINGS, JSON.stringify(own)); put(p, 'docs/both.md', 'team\n'); put(p, 'AGENTS.md', 'team\n'); });
    assert.doesNotMatch(run(root).stdout, /--settled [^\n]*(settings\.json|both|AGENTS)/);
    const settle = (r) => [...r.stdout.matchAll(/--settled (\S+)/g)].map((m) => m[1]);
    let r = apply(root);
    assert.deepEqual(settle(r), ['AGENTS.md']);
    assert.match(r.stdout, /Settle \.claude\/settings\.json last, and only after the owner block/);
    commit(root);
    status(apply(root, '--settled', 'AGENTS.md', '--settled', 'docs/both.md'), 1);
    commit(root);
    r = apply(root);
    assert.deepEqual(settle(r), []);
    assert.match(r.stdout, /Run the owner block before you settle/);
    status(shell(blockOf(r)), 0);
    commit(root);
    assert.deepEqual(settle(apply(root)), [SETTINGS]);
  });

  test('refuses a protected file that became a link', () => {
    const root = project();
    const away = outside();
    const block = blockOf(apply(root));
    put(away, 'AGENTS.md', FIRST['AGENTS.md']);
    fs.rmSync(path.join(root, 'AGENTS.md'));
    fs.symlinkSync(path.join(away, 'AGENTS.md'), path.join(root, 'AGENTS.md'));
    status(shell(block), 2);
    assert.equal(read(away, 'AGENTS.md'), FIRST['AGENTS.md']);
  });

  test('a protected file that both changed is a conflict and is not in the block', () => {
    const root = project((p) => put(p, 'AGENTS.md', 'team\n'));
    const r = apply(root);
    status(r, 1);
    assert.doesNotMatch(blockOf(r), /AGENTS\.md/);
    status(shell(blockOf(r)), 0);
    assert.equal(read(root, 'AGENTS.md'), 'team\n');
    commit(root);
    assert.match(run(root).stdout, /CONFLICTS[^\n]*\n {2}AGENTS\.md/, 'the block must not close the conflict');
  });

  test('settings that are no JSON are a conflict and stay as they are', () => {
    const root = project((p) => put(p, SETTINGS, '{ // team\n}\n'));
    const r = apply(root);
    status(r, 1);
    assert.match(r.stdout, /not valid JSON/);
    assert.match(r.stdout, /Until the conflict in \.claude\/settings\.json is solved, all 2 skills/);
    status(shell(blockOf(r)), 0);
    assert.equal(read(root, SETTINGS), '{ // team\n}\n');
  });

  test('a removed protected file comes back only by its name, and only through the block', () => {
    const root = project((p) => fs.rmSync(path.join(p, 'AGENTS.md')));
    assert.doesNotMatch(blockOf(run(root)), /AGENTS\.md/);
    const r = apply(root, '--restore', 'AGENTS.md');
    assert.ok(!there(root, 'AGENTS.md'));
    status(shell(blockOf(r)), 0);
    assert.equal(read(root, 'AGENTS.md'), 'agents 2\n');
  });

  test('a rule that the project added to its own guard is kept too', () => {
    const root = project((p) => fs.appendFileSync(path.join(p, GUARD), '^docs/update\\.md$\n'));
    const r = apply(root);
    assert.equal(read(root, 'docs/update.md'), 'update 1\n');
    assert.match(blockOf(r), /docs\/update\.md/);
  });

  test('names with a line break, a quote or a leading dash break neither the block nor the commands', () => {
    const root = project((p) => {
      put(p, "docs/-x'\nAK_OWNER_BLOCK\ntouch hacked\n", FIRST['docs/moved.md']);
      fs.rmSync(path.join(p, 'docs/moved.md'));
    }, { name: "ak it's\nAK_OWNER_BLOCK\n$(touch hacked) \u202e-" });
    const r = apply(root);
    status(r, 0);
    assert.match(r.stdout, /docs\/moved\.md is now "docs\/-x'\\nAK_OWNER_BLOCK\\ntouch hacked\\n"/);
    assert.match(blockOf(r), /^[\x20-\x7e\n]*$/);
    status(shell(blockOf(r)), 0);
    assert.equal(read(root, 'AGENTS.md'), 'agents 2\n');
    commit(root);
    const command = r.stdout.match(/^ {2}(node [\s\S]*? --apply --restore docs\/moved\.md)$/m)[1];
    status(shell(command), 0);
    assert.equal(read(root, 'docs/moved.md'), FIRST['docs/moved.md']);
    assert.ok(!there(process.cwd(), 'hacked') && !there(root, 'hacked'));
  });
});

test('the report says when the guide for bullmq applies', () => {
  assert.match(run(project()).stdout, /has bullmq 5[\s\S]*tooling\/copy\/UPDATE-2\.1\.md[\s\S]*libs\/platform\/package\.json/);
  const root = project((p) => put(p, 'libs/platform/package.json', json({ dependencies: { bullmq: '6.3.13' } })));
  assert.doesNotMatch(run(root).stdout, /bullmq/);
});

test('joining JSON: what both changed stays with the project and is named', () => {
  const join = (was, ours, theirs) => { const clashes = []; return [mergeJson(was, ours, theirs, clashes), clashes]; };
  assert.deepEqual(join({ a: 1 }, { a: 2 }, { a: 3 }), [{ a: 3 }, ['a']]);
  assert.deepEqual(join({ a: 1 }, { a: 2 }, {}), [{}, ['a']]);
  assert.deepEqual(join({ a: 1, b: 1 }, { b: 1 }, { a: 1, b: 2 }), [{ b: 2 }, []]);
  assert.deepEqual(join({ h: [{ x: 1 }] }, { h: [{ x: 2 }] }, { h: [{ x: 3 }] }), [{ h: [{ x: 3 }] }, ['h']]);
  assert.deepEqual(join({ h: [{ x: 1 }] }, { h: [{ x: 1 }, { y: 1 }] }, { h: [{ x: 3 }] }), [{ h: [{ x: 3 }, { y: 1 }] }, []]);
  assert.deepEqual(join(undefined, { a: 1 }, { b: 1 }), [{ b: 1, a: 1 }, []]);
});
