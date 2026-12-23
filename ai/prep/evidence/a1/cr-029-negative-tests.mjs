#!/usr/bin/env node
// Negative tests of docs/change-requests/CR-029-tool.mjs. Every case gets its own clone and its own copy of the tool.
// Usage: node ai/prep/evidence/a1/cr-029-negative-tests.mjs <empty work folder>   (prints the log; exit 1 on a failure)
// A refusal case passes when the tool exits 1, names the reason, does not advise to delete anything, and HEAD, branches, status and the sentinel are unchanged.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..');
const work = fs.realpathSync(process.argv[2]);
if (fs.readdirSync(work).length) throw new Error('the work folder is not empty');
const git = (d, ...a) => execFileSync('git', ['-C', d, ...a], { maxBuffer: 1 << 28 }).toString();
const state = (d) => [git(d, 'rev-parse', 'HEAD'), git(d, 'branch', '--list'), git(d, 'status', '--porcelain', '--ignored')].join('|');
const sentinel = path.join(work, 'sentinel.txt'); const SECRET_TEXT = 'outside the clone, names readme.md\n';
fs.writeFileSync(sentinel, SECRET_TEXT);
let pass = 0; let fail = 0; let n = 0;
const result = (ok, name, note) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} | ${note}`); };
// One packed copy, and each case is removed when the next one starts: hundreds of full clones can use up the inodes of /tmp.
const source = path.join(work, 'source.git'); execFileSync('git', ['clone', '-q', '--bare', repo, source]); git(source, 'repack', '-adq'); git(source, 'pack-refs', '--all');
let last = null;
const setup = () => {
  if (last) fs.rmSync(last, { recursive: true });
  const d = last = path.join(work, String(++n)); fs.mkdirSync(path.join(d, 'tool/docs'), { recursive: true });
  fs.cpSync(path.join(repo, 'docs/change-requests'), path.join(d, 'tool/docs/change-requests'), { recursive: true });
  git(d, 'init', '-q', 'tool');
  execFileSync('git', ['clone', '-q', source, path.join(d, 'clone')]);
  return { d, clone: path.join(d, 'clone'), cr: path.join(d, 'tool/docs/change-requests') };
};
const tool = (cr, ...a) => spawnSync('node', [path.join(cr, 'CR-029-tool.mjs'), ...a], { maxBuffer: 1 << 28 });
const edit = (f, fn) => { const a = fs.readFileSync(f, 'utf8'); const b = fn(a); if (a === b) throw new Error(`fixture did not change: ${f}`); fs.writeFileSync(f, b); };
const save = (clone, msg = 'fixture') => { git(clone, 'add', '-A', '-f'); git(clone, '-c', 'core.hooksPath=/dev/null', 'commit', '-qm', msg); };
const at = (c, f) => { const p = path.join(c, f); fs.mkdirSync(path.dirname(p), { recursive: true }); return p; };

// change(fixture) prepares the case; `both` also runs the read-only check against the clone.
const refused = (name, want, change, { both = true } = {}) => {
  const x = setup(); const arg = change(x) ?? x.clone; const before = state(x.clone);
  for (const cmd of both ? ['check', 'apply'] : ['apply']) {
    const r = tool(x.cr, cmd, arg); const err = r.stderr.toString();
    const same = state(x.clone) === before && fs.readFileSync(sentinel, 'utf8') === SECRET_TEXT;
    result(r.status === 1 && err.includes(want) && err.includes('nothing was written') && !/\bdelete\b/i.test(err) && same, `${cmd}: ${name}`, (err.split('\n').find((l) => l.includes(want)) ?? err.slice(0, 160)).slice(0, 170));
  }
};
const map = (x, fn) => edit(path.join(x.cr, 'CR-029-move-map.tsv'), fn);
const split = (x, fn) => edit(path.join(x.cr, 'CR-029-split-map.tsv'), fn);
const conf = (x, f, fn) => { edit(path.join(x.clone, f), fn); save(x.clone); };
const BRANCH = 'agent/claude/a1-8-moves';
// A copy of the clone in which fn edits files; the result is a patch, staged content included.
const patchOf = (x, fn) => { const p = path.join(x.d, `p${++n}`); execFileSync('git', ['clone', '-q', x.clone, p]); fn(p); git(p, 'add', '-A', '-f'); return git(p, 'diff', '--cached', '--binary'); };
const addPatch = (x, fn) => fs.appendFileSync(path.join(x.cr, 'CR-029-text.patch'), patchOf(x, fn));
const PART0 = 'docs/spec/core/part-00-truth-and-status.md';

console.log('# STR-01 protected paths');
refused('move map targets a protected path', 'not an approved move', (x) => map(x, (t) => t.replace('\tdocs/spec/AK-CORE-BRS.md\t', '\tgovernance/AK-CORE-BRS.md\t')));
refused('text patch changes AGENTS.md', 'changes a protected path: AGENTS.md', (x) => {
  edit(path.join(x.clone, 'AGENTS.md'), (t) => t + 'x\n'); const p = git(x.clone, 'diff'); git(x.clone, 'checkout', '-q', '--', 'AGENTS.md'); fs.appendFileSync(path.join(x.cr, 'CR-029-text.patch'), p);
});
refused('protected-path list lost a rule', 'does not cover governance/x', (x) => conf(x, '.claude/hooks/protected-paths.conf', (t) => t.replace('^governance/\n', '')));

console.log('# STR-20 the whole of .claude/ and the global list');
refused('text patch changes the /ak skill', 'changes a protected path: .claude/skills/ak/SKILL.md', (x) => addPatch(x, (p) => fs.appendFileSync(path.join(p, '.claude/skills/ak/SKILL.md'), 'x\n')));
refused('text patch adds a file in .claude/agents', 'changes a protected path: .claude/agents/new.md', (x) => addPatch(x, (p) => fs.writeFileSync(path.join(p, '.claude/agents/new.md'), 'x\n')));
refused('text patch adds a file in governance', 'changes a protected path: governance/new.md', (x) => addPatch(x, (p) => fs.writeFileSync(at(p, 'governance/new.md'), 'x\n')));
refused('text patch touches a file that is not approved', 'does not hold exactly its approved files: +SECURITY.md', (x) => addPatch(x, (p) => fs.appendFileSync(path.join(p, 'SECURITY.md'), 'x\n')));
refused('owner patch without the dispatcher', 'does not hold exactly its approved files: -.claude/agents/codex-dispatcher.md', (x) => edit(path.join(x.cr, 'CR-029-owner.patch'), (p) => p.slice(p.indexOf('diff --git a/.claude/skills'))));

console.log('# STR-21 patches hold plain edits of regular files only');
refused('patch creates a symlink to a file outside', 'not a plain edit: new file mode 120000', (x) => addPatch(x, (p) => fs.symlinkSync(sentinel, path.join(p, 'docs/link.md'))));
refused('patch replaces a file with a symlink', 'not a plain edit: deleted file mode 100644', (x) => addPatch(x, (p) => { fs.rmSync(path.join(p, 'docs/README.md')); fs.symlinkSync(sentinel, path.join(p, 'docs/README.md')); }));
refused('patch changes a file mode', 'not a plain edit: old mode 100644', (x) => addPatch(x, (p) => fs.chmodSync(path.join(p, 'SECURITY.md'), 0o755)));
refused('patch deletes a file', 'not a plain edit: deleted file mode', (x) => addPatch(x, (p) => fs.rmSync(path.join(p, 'SECURITY.md'))));

console.log('# STR-02 writes stay in the clone');
refused('tracked symlink to a file outside', 'symlink or submodule', (x) => { fs.symlinkSync(sentinel, at(x.clone, 'docs/link.md')); save(x.clone); });
refused('symlinked target folder', 'symlink or submodule', (x) => { fs.mkdirSync(path.join(x.d, 'out')); fs.symlinkSync(path.join(x.d, 'out'), path.join(x.clone, 'agent-kit')); save(x.clone); });
refused('parent folder in a split target', 'unsafe path', (x) => split(x, (t) => t.replace(PART0, 'docs/spec/core/../../../../sentinel.txt')));
refused('parent folder in a move target', 'unsafe path', (x) => map(x, (t) => t.replace('\tREADME.md\t', '\t../README.md\t')));

console.log('# STR-04 targets');
refused('a tracked file is at a split target', 'target exists', (x) => { fs.writeFileSync(at(x.clone, PART0), 'sentinel\n'); save(x.clone); });
refused('a split target is ignored', 'ignored by git', (x) => conf(x, '.gitignore', (t) => `${t}docs/spec/core/part-07*\n`));
refused('two parts share a file', 'two files share the target', (x) => split(x, (t) => t.replace('part-01-vision-and-principles', 'part-00-truth-and-status')));

console.log('# STR-05 revision of the sources');
refused('edit of a Part, same number of lines', 'changed since the maps were made: AK-CORE.md', (x) => conf(x, 'AK-CORE.md', (t) => t.replace('\n## 1.', '\n##  1.')));
refused('edit of a moved document', 'changed since the maps were made: AK-CORE-SRS.md', (x) => conf(x, 'AK-CORE-SRS.md', (t) => `${t}x\n`));
refused('new file in a moved folder', 'no row for: prompts/new.md', (x) => { fs.writeFileSync(path.join(x.clone, 'prompts/new.md'), 'x\n'); save(x.clone); });
refused('the text patch does not apply', 'CR-029-text.patch does not apply', (x) => conf(x, 'docs/README.md', (t) => t.replace('| Purpose |', '| Aim |')));
refused('no entry in the table of contents', 'no entry, or two, in the table of contents', (x) => conf(x, 'AK-CORE.md', (t) => t.replace(/\(#appendix-g[^)]*\)/, '(#appendix)')));

console.log('# STR-23 one strict reader');
const bytes = (x, f, b) => { fs.appendFileSync(path.join(x.clone, f), Buffer.from(b)); save(x.clone); };
refused('target of an exact replacement with an invalid byte', 'not valid UTF-8: tooling/validators/check-agent-setup.sh', (x) => bytes(x, 'tooling/validators/check-agent-setup.sh', [0x23, 0x20, 0xff, 0x0a]));
refused('target of an exact replacement with a NUL byte', 'not valid UTF-8: tooling/install-agent-setup.sh', (x) => bytes(x, 'tooling/install-agent-setup.sh', [0x23, 0x00, 0x0a]));
refused('an exact replacement is missing', 'tooling/agents/run-codex-review.sh: not found: "$ROOT/schemas/', (x) => conf(x, 'tooling/agents/run-codex-review.sh', (t) => t.replaceAll('"$ROOT/schemas/', '"${ROOT}/schemas/')));
{ // The text patch itself: an invalid byte must not be replaced on its way to git apply.
  const x = setup(); fs.appendFileSync(path.join(x.cr, 'CR-029-text.patch'), Buffer.from([0xff, 0x0a])); const before = state(x.clone); const r = tool(x.cr, 'apply', x.clone); const err = r.stderr.toString();
  result(r.status === 1 && /not valid UTF-8: .*CR-029-text\.patch/.test(err) && !/\bdelete\b/i.test(err) && state(x.clone) === before, 'apply: text patch with an invalid byte', 'refused, clone unchanged');
}

console.log('# STR-24 no process opens a file with a secret name');
const PEM = 'docs/fixture.pem';
const unopened = (name, cmd, want, change) => {
  const x = setup(); change(x); const before = fs.statSync(path.join(x.clone, PEM)).mtimeMs; const trace = path.join(x.d, 'trace');
  const r = spawnSync('strace', ['-f', '-e', 'trace=open,openat,openat2', '-o', trace, 'node', path.join(x.cr, 'CR-029-tool.mjs'), cmd, x.clone], { maxBuffer: 1 << 28 });
  const calls = fs.readFileSync(trace, 'utf8').split('\n'); const hits = calls.filter((l) => l.includes('fixture.pem')).length; const pids = new Set(calls.map((l) => l.split(' ')[0])).size;
  result(r.status === 1 && r.stderr.toString().includes(want) && hits === 0 && pids > 2 && calls.some((l) => l.includes('.git/index')) && fs.statSync(path.join(x.clone, PEM)).mtimeMs === before, `${cmd}: ${name}`, `${hits} open calls in ${pids} processes and threads, refused: ${want}`);
};
const pem = (x) => fs.writeFileSync(path.join(x.clone, PEM), 'harmless placeholder, names docs/rd/AK-CORE-RD.md\n');
for (const cmd of ['check', 'apply']) unopened('tracked file with a secret name', cmd, `secret file name in the tree: ${PEM}`, (x) => { pem(x); save(x.clone); });
// The file is untracked here, so only the name check of the patch stands before git apply --check.
unopened('patch that edits a file with a secret name', 'check', `changes a protected path: ${PEM}`, (x) => { pem(x); fs.appendFileSync(path.join(x.cr, 'CR-029-text.patch'), `diff --git a/${PEM} b/${PEM}\nindex 1111111..2222222 100644\n--- a/${PEM}\n+++ b/${PEM}\n@@ -1 +1 @@\n-harmless placeholder, names docs/rd/AK-CORE-RD.md\n+x\n`); });

console.log('# STR-31 working copy is a symlink, the index is unchanged');
const linked = (name, f, change) => {
  const x = setup(); const out = path.join(x.d, 'fixture.pem'); change(path.join(x.clone, f), out);
  const tables = () => ['CR-029-base.tsv', 'CR-029-split-map.tsv'].map((m) => fs.readFileSync(path.join(x.cr, m), 'utf8')).join(); const before = tables();
  for (const cmd of ['check', 'refresh']) {
    const trace = path.join(x.d, `trace-${cmd}`); const r = spawnSync('strace', ['-f', '-e', 'trace=open,openat,openat2', '-o', trace, 'node', path.join(x.cr, 'CR-029-tool.mjs'), cmd, x.clone], { maxBuffer: 1 << 28 });
    const calls = fs.readFileSync(trace, 'utf8').split('\n'); const err = r.stderr.toString(); const hits = calls.filter((l) => l.includes('fixture.pem') || l.includes(`"${f}"`) || l.includes(`/${f}"`)).length;
    result(r.status === 1 && err.includes('not a regular file or folder') && err.includes('nothing was written') && hits === 0 && calls.some((l) => l.includes('.git/index')) && tables() === before, `${cmd}: ${name}`, `${hits} open calls of the link or its target; ${err.split('\n')[0]}`);
  }
};
const swapFile = (p, out) => { fs.renameSync(p, out); fs.symlinkSync(out, p); };
for (const f of ['tooling/validators/check-agent-setup.sh', 'tooling/agents/build-prompts.sh', 'docs/README.md', 'AK-CORE.md', 'AK-CORE-SRS.md', '.github/CODEOWNERS', '.markdownlint-cli2.jsonc', '.claude/settings.json', '.claude/hooks/protected-paths.conf', '.gitattributes', '.gitignore']) linked(f, f, swapFile);
linked('folder tooling/validators', 'tooling/validators', swapFile);
// The files of the tool itself. It opens them by absolute path; git opens the clone's own copies by relative path, which is correct and not counted.
const own = ['CR-029-text.patch', 'CR-029-owner.patch', 'CR-029-repository-structure.md', 'CR-029-base.tsv', 'CR-029-move-map.tsv'];
{ const x = setup(); const trace = path.join(x.d, 'trace'); const r = spawnSync('strace', ['-f', '-e', 'trace=open,openat,openat2', '-o', trace, 'node', path.join(x.cr, 'CR-029-tool.mjs'), 'check', x.clone], { maxBuffer: 1 << 28 });
  const calls = fs.readFileSync(trace, 'utf8'); const seen = own.filter((f) => calls.includes(`"${path.join(x.cr, f)}"`)).length;
  result(r.status === 0 && seen === own.length, 'control: regular files of the tool', `${seen} of ${own.length} are opened by absolute path`); }
for (const f of own) {
  const x = setup(); swapFile(path.join(x.cr, f), path.join(x.d, 'fixture.pem')); const trace = path.join(x.d, 'trace'); const before = state(x.clone);
  const r = spawnSync('strace', ['-f', '-e', 'trace=open,openat,openat2', '-o', trace, 'node', path.join(x.cr, 'CR-029-tool.mjs'), 'apply', x.clone], { maxBuffer: 1 << 28 }); const err = r.stderr.toString();
  const hits = fs.readFileSync(trace, 'utf8').split('\n').filter((l) => l.includes('fixture.pem') || l.includes(`"${path.join(x.cr, f)}"`)).length;
  result(r.status === 1 && err.includes('not a regular file') && err.includes(f) && hits === 0 && !/\bdelete\b/i.test(err) && state(x.clone) === before, `apply: ${f}`, `${hits} open calls of the link or its target, clone unchanged`);
}

console.log('# STR-06 move map');
refused('row of the BRS deleted', 'no row for: AK-CORE-BRS.md', (x) => map(x, (t) => t.replace(/^AK-CORE-BRS\.md.*\n/m, '')));
refused('both template rows deleted', 'no row for: tooling/codex/AGENTS.md', (x) => map(x, (t) => t.replace(/^tooling.*\n/gm, '')));
refused('misspelled group', 'unknown group "specs"', (x) => map(x, (t) => t.replace('\tspec\t', '\tspecs\t')));
refused('one file has two rows', 'two rows: readme.md', (x) => map(x, (t) => t.replace(/^(readme\.md.*\n)/m, '$1$1')));
refused('a source is missing in the tree', '7 files in the tree, 8 approved', (x) => { git(x.clone, 'rm', '-q', 'AK-CORE-BRS.md'); save(x.clone); });

console.log('# STR-09 effective rules');
refused('CODEOWNERS rule for Markdown files of the root only', 'CODEOWNERS differs: AK-CORE.md', (x) => conf(x, '.github/CODEOWNERS', (t) => `${t}/*.md @spec-team\n`));
refused('git attribute for the old path only', 'git attributes differ: AK-CORE.md', (x) => conf(x, '.gitattributes', (t) => `${t}/AK-CORE.md linguist-documentation\n`));
refused('guard rule for one moved document', 'protected path: AK-CORE-SRS.md', (x) => conf(x, '.claude/hooks/protected-paths.conf', (t) => `${t}^AK-CORE-SRS\\.md$\n`));
refused('markdownlint ignores the new folder', 'markdownlint ignores differ', (x) => conf(x, '.markdownlint-cli2.jsonc', (t) => t.replace('"ignores": [', '"ignores": [\n    "docs/spec/**",')));

console.log('# STR-10 fresh and separate clone');
const only = { both: false };
refused('untracked file in the clone', 'not fresh', (x) => { fs.writeFileSync(path.join(x.clone, 'other.txt'), 'x'); }, only);
refused('ignored file in the clone', 'not fresh', (x) => { fs.writeFileSync(at(x.clone, 'ai/runs/x.log'), 'x'); }, only);
refused('worktree instead of a clone', 'worktree is refused', (x) => { const w = path.join(x.d, 'wt'); git(x.clone, 'worktree', 'add', '-q', w); return w; }, only);
refused('the branch exists', `the branch ${BRANCH} exists`, (x) => { git(x.clone, 'branch', BRANCH); }, only);
{ // The repository that holds the script.
  const x = setup(); fs.cpSync(x.cr, path.join(x.clone, 'docs/change-requests'), { recursive: true }); if (git(x.clone, 'status', '--porcelain')) save(x.clone);
  const before = state(x.clone); const r = tool(path.join(x.clone, 'docs/change-requests'), 'apply', x.clone);
  result(r.status === 1 && r.stderr.toString().includes('repository of the script') && !/\bdelete\b/i.test(r.stderr.toString()) && state(x.clone) === before, 'apply: repository of the script', r.stderr.toString().split('\n')[0]);
}
// Names and content of all files of the change request; a folder that a run left behind shows too.
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).map((e) => `${e.name}\n${e.isFile() ? fs.readFileSync(path.join(dir, e.name), 'latin1') : 'folder'}`).join('\n');
const UNCHANGED = 'The files of the change request are unchanged.';
const late = (name, want, change, { commits = false, flags = [] } = {}) => { // Fails after the first commit: the branch that was checked out keeps its commit.
  const x = setup(); change(x); const ref = git(x.clone, 'rev-parse', '--abbrev-ref', 'HEAD').trim(); const head = git(x.clone, 'rev-parse', 'HEAD'); const cr = files(x.cr);
  const r = tool(x.cr, 'apply', x.clone, ...flags); const err = r.stderr.toString();
  result(r.status === 1 && err.includes(want) && err.includes('delete this clone') && err.includes('Its clone is not usable') && err.includes(UNCHANGED) && files(x.cr) === cr && !/^moved \d/m.test(r.stdout.toString()) && git(x.clone, 'rev-parse', ref) === head && state(repo) === repoState && fs.readFileSync(sentinel, 'utf8') === SECRET_TEXT && git(x.clone, 'cat-file', '-t', 'HEAD:STATUS.md').trim() === 'blob' && (commits || !git(x.clone, 'log', '--format=', '--name-only', `${head.trim()}..HEAD`).match(/^(stray\.txt|SECURITY\.md)$/m)), `apply: ${name}`, err.split('\n').find((l) => l.includes(want))?.slice(0, 170) ?? err.slice(0, 300));
};
const repoState = state(repo);
const pin = (x, f) => { const h = git(x.clone, 'hash-object', f).trim(); edit(path.join(x.cr, 'CR-029-base.tsv'), (t) => t.split('\n').map((l) => (l.startsWith(`${f}\t`) ? `${f}\t${h}` : l)).join('\n')); };
const BUILD = 'tooling/agents/build-prompts.sh';

console.log('# STR-03 and STR-10: failure after the first write');
refused('changed generator', `changed since the maps were made: ${BUILD}`, (x) => conf(x, BUILD, (t) => `${t}touch stray.txt\n`));
late('generator fails', 'Command failed: bash', (x) => { conf(x, BUILD, (t) => t.replace('set -euo pipefail', 'set -euo pipefail\nexit 3')); pin(x, BUILD); });
late('generator writes another file', 'unexpected change by the generator: stray.txt', (x) => { conf(x, BUILD, (t) => `${t}touch stray.txt\n`); pin(x, BUILD); });
const inject = (x, code) => { conf(x, BUILD, (t) => `${t}${code}\n`); pin(x, BUILD); };
const INDEXED = 'unexpected change by the generator: the index';
late('generator stages another file', INDEXED, (x) => inject(x, 'touch stray.txt; git add stray.txt'));
late('generator stages an edit of another file', INDEXED, (x) => inject(x, 'echo x >> SECURITY.md; git add SECURITY.md'));
late('generator stages a removal', INDEXED, (x) => inject(x, 'git rm -q --cached SECURITY.md; rm SECURITY.md'));
late('generator commits another file', INDEXED, (x) => inject(x, 'touch stray.txt; git add stray.txt; git commit -qm stray -- stray.txt'), { commits: true });
late('generator makes an empty commit', 'HEAD moved', (x) => inject(x, 'git commit -q --allow-empty -m stray'));
late('generator writes a symlink', 'not a regular file', (x) => inject(x, `ln -sfn ${sentinel} "$out"`));
late('generator removes its output', 'no such file or directory', (x) => inject(x, 'rm "$out"'));
late('generator makes its output executable', 'A 100755 agent-kit/prompts/21-INDEPENDENT-REVIEW.md, expected prompts/', (x) => inject(x, 'chmod 755 "$out"'));

console.log('# STR-30 files that are approved for a text edit only (second run of the generator)');
const second = (code) => `if [[ "$SRC" == docs/spec/* ]]; then ${code}; fi`;
late('staged removal of STATUS.md', INDEXED, (x) => inject(x, second('git rm -q -f STATUS.md')));
late('removal of STATUS.md, not staged', 'unexpected change by the generator: STATUS.md', (x) => inject(x, second('rm STATUS.md')));
late('other text in STATUS.md', 'unexpected change by the generator: STATUS.md', (x) => inject(x, second('echo x >> STATUS.md')));
late('STATUS.md becomes executable', 'unexpected change by the generator: STATUS.md', (x) => inject(x, second('chmod 755 STATUS.md')));
late('STATUS.md becomes a symlink, staged', INDEXED, (x) => inject(x, second(`ln -sfn ${sentinel} STATUS.md; git add STATUS.md`)));
late('a moved document is removed', INDEXED, (x) => inject(x, second('git rm -q -f docs/spec/AK-CORE-BRS.md')));
late('an earlier target is removed', INDEXED, (x) => inject(x, second('git rm -q -f README.md')));
late('a new file names an old path', '+ research\tdocs/new.md\t1', (x) => { fs.writeFileSync(path.join(x.clone, 'docs/new.md'), 'See docs/rd/AK-CORE-RD.md\n'); save(x.clone); });
console.log('# F-1 and F-4 a rewritten path must exist, and no old path stays behind a slash');
const cite = (x, s) => { fs.writeFileSync(path.join(x.clone, 'docs/new.md'), `See \`${s}\`.\n`); save(x.clone); };
const NOWHERE = 'docs/new.md: agent-kit/templates/brief.md, before: templates/brief.md';
const stays = (x) => { fs.writeFileSync(at(x.clone, 'templates/brief.md'), 'x\n'); cite(x, 'templates/brief.md'); };
late('a rewritten path existed before and does not now', NOWHERE, stays);
late('the same with --record', NOWHERE, stays, { flags: ['--record'] });
late('a rewritten path that never existed is not in the list', '+ docs/new.md\tagent-kit/prompts/none.md', (x) => cite(x, 'prompts/none.md'));
// CR029-01: a character that can belong to the name. N-1: a path that exists beside its text.
const beside = (x, f, s) => { fs.writeFileSync(at(x.clone, `docs/kit/${f}`), 'x\n'); fs.writeFileSync(path.join(x.clone, 'docs/kit/new.md'), `See ${s}.\n`); save(x.clone); };
late('a kept path is not in the list', '+ docs/kit/new.md\ttemplates\tkept', (x) => beside(x, 'templates/brief.md', '`templates/`'));
late('a rewritten path exists beside the text too, and is not in the list', '+ docs/kit/new.md\tprompts/README.md\trewritten', (x) => beside(x, 'prompts/README.md', '`prompts/README.md`'));
{
  const x = setup(); const P = 'prompts/README.md'; const ends = ['', ' x', '`', '"', "'", ')', ']', '}', '>', ',', ';', '|', ':12', ':12, x', ': x', '#anchor', '#anchor).', '.', '**', '\\n\''];
  const starts = ['', 'x ', '`', '"', "'", '(', '[', '**', '- `', '\t', 'KEY=', 'KEY="', 'N[']; const folders = ['prompts/<x>.md', 'prompts/{a,b}', 'prompts/*.md', 'prompts/$x', '**prompts/**', 'prompts/']; const all = [...ends.map((e) => P + e), ...starts.map((s) => s + P), ...folders];
  fs.writeFileSync(path.join(x.clone, 'docs/new.md'), all.join('\n')); save(x.clone); const r = tool(x.cr, 'apply', x.clone, '--record');
  result(r.status === 0 && fs.readFileSync(path.join(x.clone, 'docs/new.md'), 'utf8') === all.join('\n').replaceAll('prompts/', 'agent-kit/prompts/'), 'apply: control: the normal forms of a path', `${ends.length} endings, ${starts.length} beginnings, ${folders.length} folders; ${r.stderr.toString().slice(0, 200)}`);
}
// Rounds 3 to 6 of the review: spellings that an earlier version did not see or could not read. None is refused by a rule now. Every line
// must give a new row of the list of names, whatever stands around the name, and the run stops. The rows are compared with the text of the
// result, not with the tool. In R&D texts only the names of the R&D folder count. A line that the rule changed to a new name without an old
// one in it (README.md, docs/research/, the two templates) is not a leftover: it stops the run through the number in CR-029-changes.tsv.
const RENAMED = [['readme.md', 'README.md'], ['docs/rd/', 'docs/research/'], ['tooling/codex/AGENTS.md', 'tooling/codex/AGENTS.global.md'], ['tooling/claude/global/CLAUDE.md', 'tooling/claude/global/CLAUDE.global.md']];
const NEW = (f, w, k = 1) => `+ ${f}\t${w}\t${k}\tNOT REVIEWED`;
const shown = (name, file, lines, change = () => {}) => {
  const x = setup(); fs.appendFileSync(at(x.clone, file), lines.map((l) => `\n${l}`).join('') + '\n'); change(x); save(x.clone); const r = tool(x.cr, 'apply', x.clone); const err = r.stderr.toString().split('\n');
  const now = file.replace(/^docs\/rd\/(research\/)?/, 'docs/research/').replace(/^prompts\//, 'agent-kit/prompts/'); const after = fs.readFileSync(path.join(x.clone, now), 'utf8').trimEnd().split('\n').slice(-lines.length);
  const row = (w) => err.some((l) => l.startsWith(`+ ${now}\t${w}\t`) && l.endsWith('\tNOT REVIEWED')); const names = /prompts|schemas|catalogs|markets|skills|templates|rd|research|readme|CLAUDE|AGENTS|AK-C/;
  const counted = err.some((l) => l.startsWith('+ ') && l.split('\t').length === 3 && l.split('\t')[1] === now); const renamed = (l, i) => counted && RENAMED.some(([a, b]) => lines[i].includes(a) && lines[i].replace(a, b) === l);
  const not = after.filter((l, i) => !l.split(/\s+/).some((w) => names.test(w) && row(w)) && !renamed(l, i));
  result(r.status === 1 && err.some((l) => /the result differs from CR-029-(names|changes)\.tsv/.test(l)) && after.length === lines.length && !not.length, `apply: every spelling is a new row: ${name}`, not.length ? `not shown: ${JSON.stringify(not).slice(0, 300)}` : `${lines.length} lines shown`);
};
const AFTER = [':12+notes', ':12:x', ':x', '#a+b', '#', ',v', ';1', ')x', ']x', '}x', '>x', '`x', "'x", '"x', '|x', '.+x', '*x', '**x', '<x>', '{a,b}', '$x', '$', '\\notes', '\\', '+', '+notes', '@2', '=x', '~', '%20', '%20x', '\\ x', '\u00a0x', '\u200bx', '\u2026', '\u00e9'];
const FRONT = ['x+', 'x@', '\u00e9', '~', '%', 'x,', 'x;', 'x:', 'x(', 'x`', "x'", '"x"', '=', 'a=b=', '<', '>', '{', '}', '|', '$', '&', '!', '\u00a0', '\u200b', '\\', './', '././', '../', '../../', 'x/../', './docs/../', './/', '//', '/', '-', 'x-', 'X:-', '${X:-', '${X:-./', 'X:-/opt/ak-core/', 'ak-core/', './ak-core/', '\\n', '\\t', '\\n./', '$R/', '$R/../', '**', '*', 'x'];
const OLDS = { entry: 'readme.md', prompts: 'prompts/README.md', schemas: 'schemas/x.json', research: 'docs/rd/AK-CORE-RD.md', codex: 'tooling/codex/AGENTS.md', claude: 'tooling/claude/global/CLAUDE.md', spec: 'AK-CORE.md', plan: 'AK-Core-Master-Implementation-Plan.md' };
for (const [name, p] of Object.entries(OLDS)) shown(`${name}, ${AFTER.length} endings and ${FRONT.length} beginnings`, 'docs/new.md', [...AFTER.map((e) => p + e), ...FRONT.map((e) => e + p)]);
shown('a folder without a slash, a glob, a part of a longer name', 'docs/new.md', ['cd prompts', 'cd ./prompts', 'cd ./docs/rd', 'for d in schemas; do', 'ls rd', '"$R/templates"', 'join(root, \'catalogs\')', 'prompts/+x', 'prompts/\u00e9.md', 'prompts/21-*.md', 'prompts/README.*', 'prompts/README.**', '**see prompts/README.*', '`prompts/README.*`', 'readme.md.backup', './readme.md-', './readme.md_', './readme.mdx', 'docs/rdx/a.md', 'myprompts/a.md', 'promptsx/a.md']);
shown('in a script', 'tooling/new.sh', ['cd prompts', "printf 'a\\nprompts/README.md'", 'X="${X:-./schemas/x.json}"']);
shown('in a protected file, which the tool does not change', 'AGENTS.md', ['See prompts/none.md.', 'See ./readme.md.', 'cd schemas']);
shown('in the README of the reviews, which is live', 'ai/reviews/README.md', ['cd prompts', 'See ./schemas/x.json.', 'The plan is ../AK-Core-Master-Implementation-Plan.md']);
refused('a tab in a file name', 'a control character in a file name: "docs/note.md\\told"', (x) => { for (const f of ['docs/note.md', 'docs/note.md\told']) fs.writeFileSync(path.join(x.clone, f), 'cd prompts\n'); save(x.clone); });
shown('in an installed file, which the tool does not change', 'tooling/claude/global/output-styles/ak-report.md', ['See prompts/none.md.']);
{ const RD = 'docs/rd/research/RD-R9-backend-build-and-verification.md'; const p = 'docs/rd/AK-CORE-RD.md'; shown('in an R&D text', RD, [`x+${p}`, `a/${p}`, `${p}+x`, `${p}:12+notes`, './docs/rd/none.md'], (x) => pin(x, RD)); }
late('one more of a word that is in the list', '+ ai/README.md\t`AK-CORE.md`\t2\tNOT REVIEWED', (x) => conf(x, 'ai/README.md', (s) => `${s}\nSee \`AK-CORE.md\` too.\n`));
late('an exact replacement goes on with "+x"', NEW('tooling/agents/run-codex-review.sh', 'PROMPT="${AK_REVIEW_PROMPT:-agent-kit/prompts/21-INDEPENDENT-REVIEW.md+x}"'), (x) => conf(x, 'tooling/agents/run-codex-review.sh', (s) => s.replace('prompts/21-INDEPENDENT-REVIEW.md}', 'prompts/21-INDEPENDENT-REVIEW.md+x}')));
late('an exact replacement has a folder in front of it', NEW('tooling/agents/README.md', '`child/../../agent-kit/schemas/x.json`.'), (x) => conf(x, 'tooling/agents/README.md', (s) => `${s}\nSee \`child/../../schemas/x.json\`.\n`));
late('an exact replacement stands behind a variable and leads up', NEW('tooling/agents/README.md', '`$ROOT/../../agent-kit/schemas/README.md`.'), (x) => conf(x, 'tooling/agents/README.md', (s) => `${s}\nSee \`$ROOT/../../schemas/README.md\`.\n`));
late('a file that is no text', NEW('docs/new.bin', '(not text)'), (x) => { fs.writeFileSync(path.join(x.clone, 'docs/new.bin'), Buffer.from([0, 1, 2])); save(x.clone); });
{ // Records keep their old names, and they are not in the list.
  const x = setup(); for (const f of ['ai/prep/new.md', 'docs/handoffs/new.md', 'docs/change-requests/new.md', 'ai/reviews/codex-new.json']) fs.writeFileSync(at(x.clone, f), 'cd prompts; See ./readme.md\n'); save(x.clone); const r = tool(x.cr, 'apply', x.clone);
  result(r.status === 0, 'apply: control: old names in records', r.stderr.toString().slice(0, 200) || 'accepted');
}
{ // --record writes a new row without a reason, and keeps the reasons of the others. Such a row does not pass, a false reason neither.
  const x = setup(); const LIST = path.join(x.cr, 'CR-029-names.tsv'); const old = fs.readFileSync(LIST, 'utf8'); fs.writeFileSync(path.join(x.clone, 'docs/new.md'), 'See .claude/skills/x/SKILL.md\n'); save(x.clone);
  const again = () => { const c = path.join(x.d, `c${++n}`); execFileSync('git', ['clone', '-q', x.clone, c]); return c; }; const branch = git(x.clone, 'branch', '--show-current').trim();
  const rec = tool(x.cr, 'apply', x.clone, '--record'); const got = fs.readFileSync(LIST, 'utf8'); git(x.clone, 'switch', '-q', branch); const row = 'docs/new.md\t.claude/skills/x/SKILL.md\t1\t';
  result(rec.status === 0 && rec.stdout.toString().includes('1 rows of CR-029-names.tsv wait for a reader') && got.replace(`${row}NOT REVIEWED\n`, '') === old && got !== old, 'apply --record: one new row without a reason, all other rows as before', rec.stderr.toString().slice(0, 200) || 'recorded');
  const open = tool(x.cr, 'apply', again()); result(open.status === 1 && open.stderr.toString().includes('CR-029-names.tsv: 1 rows without a reason') && !/^moved \d/m.test(open.stdout.toString()), 'apply: a row without a reason', open.stderr.toString().split('\n')[0]);
  for (const bad of ['', 'fine', 'other+fine', 'Other', 'other+']) { fs.writeFileSync(LIST, got.replace(`${row}NOT REVIEWED`, row + bad)); const r = tool(x.cr, 'apply', again()); result(r.status === 1 && r.stderr.toString().includes(`+ ${row}NOT REVIEWED`), `apply: the reason ${JSON.stringify(bad)} is not one of the list`, r.stderr.toString().split('\n')[0].slice(0, 170)); }
  for (const good of ['other', 'other+cited']) { fs.writeFileSync(LIST, got.replace(`${row}NOT REVIEWED`, row + good)); const r = tool(x.cr, 'apply', again()); result(r.status === 0, `apply: control: the reason ${good}`, r.stderr.toString().slice(0, 170) || 'accepted'); }
}
for (const m of ['**', '*']) late(`a path between ${m} that leads nowhere is not in the list`, '+ docs/new.md\tagent-kit/prompts/none.md', (x) => { fs.writeFileSync(path.join(x.clone, 'docs/new.md'), `See ${m}prompts/none.md${m}.\n`); save(x.clone); });
// MP3-04: a recorded row that the run no longer gives.
for (const [f, row] of [['changes', 'entry\tdocs/gone.md\t1'], ['missing-paths', 'docs/gone.md\tagent-kit/prompts/gone.md'], ['kept-paths', 'docs/gone.md\ttemplates\tkept'], ['names', 'docs/gone.md\t`templates/`\t1\tterm']]) late(`a row of CR-029-${f}.tsv no longer occurs`, `- ${row}`, (x) => fs.appendFileSync(path.join(x.cr, `CR-029-${f}.tsv`), `${row}\n`));
console.log('# IDX the index is docs/spec/AK-CORE.md; no AK-CORE.md in the root (owner decision 2026-12-22)');
const ROOT_DOC = 'AK-CORE.md'; const INDEX = 'docs/spec/AK-CORE.md';
refused('the move map leaves the document in the root', `no row for: ${ROOT_DOC}`, (x) => map(x, (t) => t.replace(/^AK-CORE\.md\t.*\n/m, '')));
refused('the split map puts the index in the root', `row 1 of the split map is not ${INDEX}`, (x) => split(x, (t) => t.replace(`\t${INDEX}\t`, `\t${ROOT_DOC}\t`)));
refused('a file is at the place of the index', `target exists: ${INDEX}`, (x) => { fs.writeFileSync(at(x.clone, INDEX), 'x\n'); save(x.clone); });
refused('relative link in a Part', 'relative link inside Part 1 ', (x) => conf(x, ROOT_DOC, (t) => t.replace('\n## 1.1', '\nSee [design](design/README.md).\n\n## 1.1')));
refused('relative link in the header', 'relative link inside Header', (x) => conf(x, ROOT_DOC, (t) => t.replace('\n## Table of Contents\n', '\nSee [design](design/README.md).\n\n## Table of Contents\n')));
late('a copy of the document stays in the root', `unexpected change by the generator: ${ROOT_DOC}`, (x) => inject(x, second(`cp ${INDEX} ${ROOT_DOC}`)));
late('a copy of the document stays in the root, staged', INDEXED, (x) => inject(x, second(`cp ${INDEX} ${ROOT_DOC}; git add ${ROOT_DOC}`)));
for (const d of ['prompts', 'schemas', 'docs/rd/research']) late(`a live file links to the old folder ${d}/, which git mv leaves empty`, `BROKEN-LINK docs/new.md:1 -> ../${d}/ (missing file)`, (x) => { fs.writeFileSync(path.join(x.clone, 'docs/new.md'), `See [the folder](../${d}/).\n`); save(x.clone); });
late('a live file links to the document in the root', `BROKEN-LINK docs/new.md:1 -> ../${ROOT_DOC} (missing file)`, (x) => { fs.writeFileSync(path.join(x.clone, 'docs/new.md'), `See [the rules](../${ROOT_DOC}).\n`); save(x.clone); });
late('the reference checker is killed', 'the reference checker failed: SIGKILL', (x) => { const f = 'tooling/validators/check-references.mjs'; conf(x, f, (t) => `${t}process.kill(process.pid, 'SIGKILL');\n`.replace('process.exit(brokenLinks', '// process.exit(brokenLinks')); pin(x, f); });
console.log('# IDX refresh and diff');
{
  const x = setup(); const CR = path.join(x.cr, 'CR-029-repository-structure.md'); const cr = () => fs.readFileSync(CR, 'utf8'); const before = cr();
  fs.copyFileSync(path.join(x.clone, ROOT_DOC), path.join(x.d, 'tool', ROOT_DOC)); // `diff <file>` tries the patch on the repository of the script.
  const f = path.join(x.d, 'spec.patch'); const d = tool(x.cr, 'diff'); fs.writeFileSync(f, d.stdout); const back = tool(x.cr, 'diff', f);
  result(d.status === 0 && d.stdout.toString().startsWith(`diff --git a/${ROOT_DOC} b/${ROOT_DOC}\n`) && back.status === 0 && cr() === before, 'diff: printed and put back gives the same change request', `${d.stdout.length} bytes`);
  fs.writeFileSync(f, d.stdout.toString().trimEnd()); const cut = tool(x.cr, 'diff', f);
  result(cut.status === 1 && cut.stderr.toString().includes('not usable as the diff') && cr() === before, 'diff: a cut file is refused, nothing written', cut.stderr.toString().split('\n')[0].replace(work, '<work>'));
  // CR029-07: only a patch of AK-CORE.md that applies replaces the diff of 2.6.
  const good = d.stdout.toString(); const other = good.replaceAll(ROOT_DOC, 'SECURITY.md'); const all = files(x.cr);
  for (const [name, s, want] of [
    ['a text that is no patch', 'not a patch\n', 'No valid patches in input'],
    ['an empty file', '', 'not usable as the diff of 2.6'],
    ['a patch that ends inside a hunk, with a line end', `${good.trimEnd().split('\n').slice(0, -3).join('\n')}\n`, 'corrupt patch'],
    ['a patch of another file', other, 'it changes SECURITY.md, not AK-CORE.md alone'],
    ['a patch of AK-CORE.md and another file', good + other, 'it changes AK-CORE.md,SECURITY.md, not AK-CORE.md alone'],
    ['a patch that does not apply', good.replace(/^-(?!--)(.*)$/m, '-$1 x'), 'patch failed: AK-CORE.md'],
    ['a patch with a code fence after it', `${good}${/^(`{3,})diff$/m.exec(before)[1]}\n`, 'or a code fence in it'],
    ['a patch that changes the mode', good.replace(/^index .*$/m, 'old mode 100644\nnew mode 100755\n$&'), 'not a plain edit: old mode 100644'],
  ]) { fs.writeFileSync(f, s); const r = tool(x.cr, 'diff', f); const err = r.stderr.toString(); result(r.status === 1 && err.includes(want) && err.includes(UNCHANGED) && files(x.cr) === all, `diff: refuses ${name}`, err.split('\n')[0].replace(work, '<work>').slice(0, 200)); }
  conf(x, ROOT_DOC, (t) => t.replace('\n## 1.1', '\nOne more line.\n\n## 1.1')); const stale = tool(x.cr, 'check', x.clone); const r = tool(x.cr, 'refresh', x.clone); const ok = tool(x.cr, 'check', x.clone);
  const rows = (s) => s.split('\n').filter((l) => /^\| \d+–\d+ \| `docs\/spec\//.test(l)).map((l) => /^\| (\d+)–(\d+) \| `([^`]+)`/.exec(l).slice(1).join('\t'));
  const table = fs.readFileSync(path.join(x.cr, 'CR-029-split-map.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t').slice(0, 3).join('\t'));
  result(stale.status === 1 && r.status === 0 && ok.status === 0 && rows(cr()).join() === table.join() && table.length === 38 && rows(before)[2] !== table[2], 'refresh: two more lines in Part 1; the split map and the table of 2.4 are equal again', `Part 2: ${rows(before)[2]?.split('\t').slice(0, 2).join('-')} -> ${table[2].split('\t').slice(0, 2).join('-')}`);
  edit(CR, (t) => t.replace(/^\| \d+–\d+ \| `docs\/spec\/core\/part-05[^\n]*\n/m, '')); const kept = fs.readFileSync(path.join(x.cr, 'CR-029-base.tsv'), 'utf8'); conf(x, 'AK-CORE-SRS.md', (t) => `${t}x\n`); const no = tool(x.cr, 'refresh', x.clone);
  result(no.status === 1 && no.stderr.toString().includes('no row, or two, in the table of 2.4') && fs.readFileSync(path.join(x.cr, 'CR-029-base.tsv'), 'utf8') === kept, 'refresh: a row is missing in 2.4, refused, nothing written', no.stderr.toString().split('\n')[0]);
}
console.log('# CR029-04 several files of the change request are replaced together, or none');
{
  // A module that is loaded before the tool and lets the calls from..to of renameSync fail.
  const faulty = (x, from, to, ...a) => { const m = path.join(x.d, 'fault.cjs'); fs.writeFileSync(m, `const fs = require('node:fs'); const real = fs.renameSync; let k = 0; fs.renameSync = (...a) => { k++; if (k >= ${from} && k <= ${to}) throw new Error('rename ' + k + ' refused'); return real(...a); };\n`); return spawnSync('node', ['-r', m, path.join(x.cr, 'CR-029-tool.mjs'), ...a], { maxBuffer: 1 << 28 }); };
  const LIST = 'CR-029-missing-paths.tsv'; const line = (x) => conf(x, ROOT_DOC, (t) => t.replace('\n## 1.1', '\nOne more line.\n\n## 1.1'));
  for (const [name, cmd, want, prepare, run] of [
    ['the last list cannot be replaced', 'apply', 'rename 4 refused', (x) => cite(x, 'prompts/none.md'), (x) => faulty(x, 4, 4, 'apply', x.clone, '--record')],
    ['a list is read-only', 'apply', 'EACCES', (x) => { cite(x, 'prompts/none.md'); fs.chmodSync(path.join(x.cr, LIST), 0o444); }, (x) => tool(x.cr, 'apply', x.clone, '--record')],
    ['a folder is at the place of a list', 'apply', 'not a regular file', (x) => { cite(x, 'prompts/none.md'); fs.rmSync(path.join(x.cr, LIST)); fs.mkdirSync(path.join(x.cr, LIST)); }, (x) => tool(x.cr, 'apply', x.clone, '--record')],
    ['the change request, the last file, cannot be replaced', 'refresh', 'rename 3 refused', line, (x) => faulty(x, 3, 3, 'refresh', x.clone)],
  ]) {
    const x = setup(); prepare(x); const before = files(x.cr); const r = run(x); const err = r.stderr.toString();
    result(r.status === 1 && err.includes(want) && err.includes(UNCHANGED) && files(x.cr) === before, `${cmd}: ${name}`, err.split('\n')[0].replaceAll(work, '<work>').slice(0, 170));
  }
  // What a run without a fault gives, for the same fixture: the complete new set.
  const read = (d, f) => fs.readFileSync(path.join(d, f), 'utf8'); const SET = ['CR-029-split-map.tsv', 'CR-029-base.tsv', 'CR-029-repository-structure.md']; const LISTS = ['CR-029-changes.tsv', 'CR-029-missing-paths.tsv', 'CR-029-kept-paths.tsv', 'CR-029-names.tsv'];
  const left = (d) => fs.readdirSync(d).filter((f) => f.startsWith('.CR-029-'));
  const x = setup(); line(x); const was = SET.map((f) => read(x.cr, f)); const clean = path.join(x.d, 'clean/docs/change-requests'); fs.cpSync(x.cr, clean, { recursive: true }); git(x.d, 'init', '-q', 'clean'); const good = tool(clean, 'refresh', x.clone); const goal = SET.map((f) => read(clean, f));
  const r = faulty(x, 3, 9, 'refresh', x.clone); const err = r.stderr.toString(); const tmp = left(x.cr)[0] ?? '';
  result(good.status === 0 && r.status === 1 && err.includes('CHANGED in the change request and not put back: CR-029-split-map.tsv, CR-029-base.tsv.') && !err.includes(UNCHANGED) && read(x.cr, SET[0]) === goal[0] && read(x.cr, SET[1]) === goal[1] && read(x.cr, SET[2]) === was[2] && SET.slice(0, 2).every((f, i) => read(path.join(x.cr, tmp), `${f}.old`) === was[i]), 'refresh: the old files cannot be put back; the message, the mixture and the old text in the folder are as it says', err.split('\n')[1]?.replaceAll(work, '<work>').slice(0, 200));
  // R3-02: only the removal of the temporary folder fails.
  const noRemove = (x, from, ...a) => { const m = path.join(x.d, 'fault.cjs'); fs.writeFileSync(m, `const fs = require('node:fs'); const rm = fs.rmSync; fs.rmSync = (p, ...a) => { if (String(p).includes('.CR-029-')) throw new Error('removal refused'); return rm(p, ...a); }; const mv = fs.renameSync; let k = 0; fs.renameSync = (...a) => { if (++k === ${from}) throw new Error('rename ' + k + ' refused'); return mv(...a); };\n`); return spawnSync('node', ['-r', m, path.join(x.cr, 'CR-029-tool.mjs'), ...a], { maxBuffer: 1 << 28 }); };
  const SAID = (set) => `These files of the change request are replaced and complete: ${set.join(', ')}.`; const LEFT = 'This folder is left, remove it by hand: ';
  { const y = setup(); line(y); const r = noRemove(y, 0, 'refresh', y.clone); const err = r.stderr.toString();
    result(r.status === 1 && err.includes(SAID(SET)) && err.includes(LEFT) && !err.includes(UNCHANGED) && left(y.cr).length === 1 && SET.every((f, i) => read(y.cr, f) === goal[i]), 'refresh: all files are replaced, only the temporary folder cannot be removed', err.split('\n')[1]?.replaceAll(work, '<work>').slice(0, 260)); }
  { const y = setup(); cite(y, 'prompts/none.md'); const r = noRemove(y, 0, 'apply', y.clone, '--record'); const err = r.stderr.toString();
    result(r.status === 1 && err.includes(SAID(LISTS)) && err.includes(LEFT) && !err.includes(UNCHANGED) && read(y.cr, LISTS[1]).includes('docs/new.md\tagent-kit/prompts/none.md\n'), 'apply: the lists are recorded, only the temporary folder cannot be removed', err.split('\n')[1]?.replaceAll(work, '<work>').slice(-260)); }
  { const y = setup(); line(y); const set = SET.map((f) => read(y.cr, f)); const r = noRemove(y, 3, 'refresh', y.clone); const err = r.stderr.toString();
    result(r.status === 1 && err.includes('rename 3 refused') && err.includes(UNCHANGED) && err.includes(LEFT) && SET.every((f, i) => read(y.cr, f) === set[i]), 'refresh: put back, and the temporary folder cannot be removed', err.split('\n')[1]?.replaceAll(work, '<work>').slice(0, 260)); }
}
console.log('# R3-04 and R3-05 the commands of 2.10');
{
  const x = setup(); const real = execFileSync('sh', ['-c', 'command -v git']).toString().trim(); const bin = path.join(x.d, 'bin'); fs.mkdirSync(bin); const doc = 'docs/change-requests/'; const cr = fs.readFileSync(path.join(x.cr, 'CR-029-repository-structure.md'), 'utf8');
  fs.cpSync(x.cr, path.join(x.clone, doc), { recursive: true }); if (git(x.clone, 'status', '--porcelain')) save(x.clone); // The present patches.
  const part = cr.slice(cr.indexOf('### 2.10 '), cr.indexOf('**2. Write the maps again')); const lines = part.split('\n').filter((l) => l.includes('ls-files -o -- "*.rej"'));
  fs.writeFileSync(path.join(bin, 'git'), `#!/usr/bin/env bash\ncase " $* " in *' ls-files -o '*) [ -z "\${NO_LIST:-}" ] || exit 1;; esac\nexec '${real}' "$@"\n`, { mode: 0o755 });
  const W = path.join(x.d, 'W'); fs.mkdirSync(W); for (const n of ['text', 'spec', 'owner']) { git(x.d, 'clone', '-q', x.clone, path.join(W, n)); fs.appendFileSync(path.join(W, n, 'STATUS.md'), 'x\n'); fs.writeFileSync(path.join(W, n, 'STATUS.md.rej'), 'x\n'); }
  const run = (l, env = {}) => spawnSync('bash', ['-c', l], { cwd: x.clone, env: { ...process.env, W, PATH: `${bin}:${process.env.PATH}`, ...env } }).status; const before = state(x.clone); const none = () => fs.readdirSync(W).every((f) => !f.endsWith('-new.patch') || fs.statSync(path.join(W, f)).size === 0) && state(x.clone) === before;
  result(lines.length === 3 && lines.every((l) => run(l) !== 0) && none(), '2.10: a .rej file is left: no new patch', `${lines.length} lines`);
  result(lines.length === 3 && lines.every((l) => run(l, { NO_LIST: '1' }) !== 0) && none(), '2.10: git cannot list the .rej files: no new patch', `${lines.length} lines`);
  for (const n of ['text', 'spec', 'owner']) fs.rmSync(path.join(W, n, 'STATUS.md.rej'));
  result(lines.length === 3 && lines.every((l) => run(l) === 0) && fs.readdirSync(W).filter((f) => f.endsWith('-new.patch') && fs.statSync(path.join(W, f)).size > 0).length === 3, '2.10: control: no .rej file is left', 'three new patches');
  const b = /^```bash\n([\s\S]*?)^```$/m.exec(part.slice(part.indexOf('**(b) ')))[1].trim().split('\n'); const ids = () => execFileSync('bash', ['-c', 'find "$0" -path "$0/.git" -prune -o -type f -print0 | sort -z | xargs -0 sha256sum', x.clone]).toString(); const all = ids(); const clones = fs.readdirSync(W).length;
  result(b.length > 1 && b.every((l) => run(l) === 0) && ids() === all && fs.readdirSync(W).length === clones, '2.10: way (b) of the owner patch only reads: no file changes, no clone is made', `${b.length} commands`);
}
console.log('# CR029-02 a command that is killed is a failure in the runbook');
for (const [name, first, want] of [['a check', ':', 'SUMMARY failures=1;'], ['a step', 'kill -TERM $$', 'SUMMARY stopped in: 2.9 step 1']]) {
  // The runbook of a clone, with its own `apply`; the other commands of its change request are replaced by `:`.
  const x = setup(); const f = 'docs/change-requests/CR-029-repository-structure.md'; let k = 0; const run = path.join(x.d, 'run'); fs.mkdirSync(run);
  const swapped = (s, block) => s.replace(/^( *)```bash\n[\s\S]*?^ *```$/gm, (m, pad) => block(m, pad, ++k));
  conf(x, f, (t) => { const a = t.indexOf('### 2.9 '); const b = t.indexOf('\n### 2.10 '); const c = t.indexOf('In the clone, after `apply`'); const only = (pad, s) => `${pad}\`\`\`bash\n${pad}${s}\n${pad}\`\`\``;
    return t.slice(0, a) + swapped(t.slice(a, b), (m, pad, i) => (i === 1 && first !== ':' ? only(pad, first) : i === 5 ? only(pad, ':') : m)) + t.slice(b, c) + swapped(t.slice(c), (m, pad) => only(pad, 'kill -TERM $$')); });
  const r = spawnSync('node', [path.join(x.clone, 'ai/prep/evidence/a1/cr-029-runbook.mjs'), run, '--skip-long'], { maxBuffer: 1 << 28 }); const out = r.stdout.toString();
  result(r.status === 1 && out.includes('exit=null signal=SIGTERM') && out.includes(want), `runbook: ${name} is killed`, out.trim().split('\n').at(-1));
}
console.log('# Y-8 the check of each commit, in a group without the generator (entry, the first commit)');
{ // A git in front of the real one: at the first `add` of the run it also does something else, as a faulty tool or filter would.
  const real = execFileSync('sh', ['-c', 'command -v git']).toString().trim();
  for (const [name, code, want] of [
    ['a file that is not expected is staged', 'echo x > stray.txt; "$G" add stray.txt', 'A 100644 stray.txt, expected nothing'],
    ['a file approved for a text edit is removed', '"$G" rm -q -f AK-CORE-BRS.md', 'D 000000 AK-CORE-BRS.md, expected M'],
    ['the target of the move is executable', 'chmod 755 README.md; "$G" add README.md', 'A 100755 README.md, expected readme.md'],
    ['another file is changed, not staged', 'echo x >> SECURITY.md', 'not staged: SECURITY.md'],
    ['control: nothing else', ':', null],
  ]) {
    const x = setup(); const bin = path.join(x.d, 'bin'); fs.mkdirSync(bin); const mark = path.join(x.d, 'mark'); const base = git(x.clone, 'rev-parse', 'HEAD');
    fs.writeFileSync(path.join(bin, 'git'), `#!/usr/bin/env bash\nG='${real}'\n"$G" "$@" || exit $?\ncase " $* " in *' add -- '*) if [ ! -e '${mark}' ]; then : > '${mark}'; cd '${x.clone}' || exit 9; ${code}; fi;; esac\n`, { mode: 0o755 });
    const r = spawnSync('node', [path.join(x.cr, 'CR-029-tool.mjs'), 'apply', x.clone], { maxBuffer: 1 << 28, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } }); const err = r.stderr.toString(); const same = git(x.clone, 'rev-parse', 'HEAD') === base;
    result(fs.existsSync(mark) && (want ? r.status === 1 && err.includes(want) && same : r.status === 0 && !same), `apply: ${name}`, want ? `${err.split('\n')[0].slice(0, 170)}; no commit was made` : `exit ${r.status}, six commits`);
  }
}
console.log('# F-5 the last checks: a git in front of the real one does something else just before one of its calls');
{
  const real = execFileSync('sh', ['-c', 'command -v git']).toString().trim(); const CONF = '.claude/hooks/protected-paths.conf'; const SRS = 'docs/spec/AK-CORE-SRS.md';
  for (const [name, want, ...steps] of [
    // The rule is there only while `apply` reads the list, after the checks: the exact replacement in STATUS.md then meets a protected file.
    ['the switch to the new branch fails halfway', 'FAIL Command failed: git', ['switch -q', `"$G" branch ${BRANCH}; exit 9`]],
    ['a protected file would be written', 'FAIL protected path: STATUS.md', ['rev-parse HEAD', `cp ${CONF} ../conf; echo '^STATUS\\.md$' >> ${CONF}`], ['switch -q', `cp ../conf ${CONF}`]],
    ['the final tree holds one file more', 'FAIL the final tree does not hold exactly the expected files', ['commit -qm', 'echo x > other.txt; "$G" add other.txt']],
    ['a commit changes a protected file', 'FAIL a protected path changed', ['commit -qm', 'echo x >> AGENTS.md; "$G" add AGENTS.md']],
    ['a Part gets other text in the split', 'FAIL join differs from AK-CORE.md before the split', ['commit -qm docs(structure): split', `echo x >> ${PART0}; "$G" add ${PART0}`]],
    ['a moved document gets one more line', `FAIL line numbers shifted: ${SRS}`, ['commit -qm docs(structure): move group spec', `echo x >> ${SRS}; "$G" add ${SRS}`]],
  ]) {
    const x = setup(); const bin = path.join(x.d, 'bin'); fs.mkdirSync(bin); const ref = git(x.clone, 'branch', '--show-current').trim(); const head = git(x.clone, 'rev-parse', 'HEAD'); const marks = steps.map((_, i) => path.join(x.d, `mark${i}`));
    fs.writeFileSync(path.join(bin, 'git'), `#!/usr/bin/env bash\nG='${real}'\n${steps.map(([call, code], i) => `case " $* " in *' ${call}'*) if [ ! -e '${marks[i]}' ]; then : > '${marks[i]}'; ( cd '${x.clone}' && { ${code}; } ) || exit 9; fi;; esac\n`).join('')}exec "$G" "$@"\n`, { mode: 0o755 });
    const r = spawnSync('node', [path.join(x.cr, 'CR-029-tool.mjs'), 'apply', x.clone], { maxBuffer: 1 << 28, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } }); const err = r.stderr.toString();
    result(marks.every((m) => fs.existsSync(m)) && r.status === 1 && err.includes(want) && err.includes('delete this clone') && git(x.clone, 'rev-parse', ref) === head, `apply: ${name}`, r.status ? err.split('\n')[0].slice(0, 170) : 'accepted');
  }
}
console.log('# STR-26 the documented refresh of the text patch');
refused('text patch without the new files', 'does not hold exactly its approved files: -agent-kit/README.md -docs/spec/README.md', (x) => edit(path.join(x.cr, 'CR-029-text.patch'), (p) => p.split(/^(?=diff --git )/m).filter((s) => !s.includes('new file mode')).join('')));
{
  const x = setup(); conf(x, 'docs/README.md', (t) => t.replace('| [rd/](', '| [adr/](change-requests/README.md) | Decision records | No |\n| [rd/]('));
  const P = path.join(x.cr, 'CR-029-text.patch'); const first = tool(x.cr, 'check', x.clone).stderr.toString();
  const w = path.join(x.d, 'work'); execFileSync('git', ['clone', '-q', x.clone, w]);
  spawnSync('git', ['-C', w, 'apply', '--reject', P]); const rejected = fs.existsSync(path.join(w, 'docs/README.md.rej'));
  edit(path.join(w, 'docs/README.md'), (t) => t.replace('| [change-requests/]', '| [spec/](spec/README.md) | The specification, with the index `AK-CORE.md`. Its Parts are in `spec/core/` | Yes |\n| [change-requests/]').replace('| [rd/](rd/README.md) |', '| [research/](research/README.md) |'));
  fs.rmSync(path.join(w, 'docs/README.md.rej')); git(w, 'add', '-N', 'agent-kit/README.md', 'docs/spec/README.md'); fs.writeFileSync(P, git(w, 'diff'));
  const rec = path.join(x.d, 'rec'); execFileSync('git', ['clone', '-q', x.clone, rec]); const a = tool(x.cr, 'apply', rec, '--record'); const b = tool(x.cr, 'apply', x.clone);
  const has = (f) => spawnSync('git', ['-C', x.clone, 'cat-file', '-e', `HEAD:${f}`]).status === 0;
  result(first.includes('CR-029-text.patch does not apply') && rejected && a.status === 0 && b.status === 0 && has('agent-kit/README.md') && has('docs/spec/README.md') && !has('docs/README.md.rej'), 'refresh: conflict, patch made again, recorded, applied', `both new README files are in the commit; ${b.stderr.toString().slice(0, 200)}`);
}
{ // Hooks of the clone do not run; they are not part of the disposable run.
  const x = setup(); const h = path.join(x.clone, '.git/hooks/pre-commit'); fs.writeFileSync(h, `#!/bin/sh\necho ran >> ${sentinel}\n`, { mode: 0o755 });
  const r = tool(x.cr, 'apply', x.clone);
  result(r.status === 0 && fs.readFileSync(sentinel, 'utf8') === SECRET_TEXT, 'apply: a hook of the clone does not run', `exit ${r.status}, sentinel unchanged`);
}

console.log('# STR-07 and STR-08: a complete run');
{
  const x = setup(); const bad = Buffer.concat([Buffer.from('docs/rd/AK-CORE-RD.md '), Buffer.from([0xff, 0xfe, 0x0a])]);
  fs.writeFileSync(path.join(x.clone, 'docs/latin.txt'), bad); const KIT = 'See `templates/brief.md`.\n';
  fs.writeFileSync(at(x.clone, 'docs/kit/templates/brief.md'), 'x\n'); fs.writeFileSync(path.join(x.clone, 'docs/kit/README.md'), KIT);
  fs.appendFileSync(path.join(x.cr, 'CR-029-kept-paths.tsv'), 'docs/kit/README.md\ttemplates/brief.md\tkept\n');
  fs.appendFileSync(path.join(x.cr, 'CR-029-names.tsv'), 'docs/kit/README.md\t`templates/brief.md`.\t1\tother\ndocs/latin.txt\t(not text)\t1\tother\n');
  save(x.clone); const base = git(x.clone, 'rev-parse', 'HEAD').trim();
  const r = tool(x.cr, 'apply', x.clone);
  const out = r.stdout?.toString() ?? ''; result(r.status === 0, 'apply: complete run', out.split('\n').find((l) => l.startsWith('moved')) ?? r.stderr?.toString().slice(0, 300) ?? String(r.error));
  result(fs.readFileSync(path.join(x.clone, 'docs/latin.txt')).equals(bad) && out.includes('not valid UTF-8, left as it is: docs/latin.txt'), 'apply: file with invalid UTF-8 keeps its bytes', 'named in the output');
  result(fs.readFileSync(path.join(x.clone, 'docs/kit/README.md'), 'utf8') === KIT, 'apply: a path to a file beside the text keeps its name', 'docs/kit/README.md names templates/brief.md, which is in docs/kit/');
  const branch = git(x.clone, 'branch', '--show-current').trim();
  result(/^agent\/[a-z]+\/[a-z0-9.-]+$/.test(branch), 'apply: the branch name follows AGENTS.md rule 9', branch);
  const tree = (rev) => git(x.clone, 'ls-tree', '-r', rev, '--', 'AGENTS.md', 'CLAUDE.md', '.claude', '.github', 'ai/approvals', 'ai/evidence', 'governance');
  result(tree(base) === tree('HEAD') && tree(base).length > 0, 'apply: protected paths keep their object IDs', `${tree(base).trim().split('\n').length} entries, compared with git ls-tree`);
  const claude = (rev) => git(x.clone, 'rev-parse', `${rev}:.claude`).trim();
  result(claude(base) === claude('HEAD'), 'apply: the tree object of .claude/ is equal before and after', claude(base));
  const changed = fs.readFileSync(path.join(x.cr, 'CR-029-changes.tsv'), 'utf8').split('\n').filter((l) => l.split('\t')[1]?.startsWith('.claude/'));
  const own = path.join(x.d, 'own'); execFileSync('git', ['clone', '-q', x.clone, own]); git(own, 'apply', path.join(x.cr, 'CR-029-owner.patch')); const now = (f) => fs.readFileSync(path.join(own, f), 'utf8');
  result(changed.length === 0 && now('AGENTS.md').includes('| `docs/spec/AK-CORE.md` (index;') && now('.claude/agents/codex-dispatcher.md').includes('tooling/codex/AGENTS.global.md') && now('.claude/skills/ak/SKILL.md').includes('docs/spec/AK-Core-Master-Prompt.md') && now('.claude/agents/codex-dispatcher.md') === now('tooling/claude/project/agents/codex-dispatcher.md'), 'owner patch: holds the table of AGENTS.md and both .claude/ edits, the two dispatcher copies stay equal', git(own, 'diff', '--shortstat').trim());
  const fresh = path.join(x.d, 'fresh'); execFileSync('git', ['clone', '-q', x.clone, fresh]);
  const doc = tool(x.cr, 'join', fresh).stdout.toString(); const want = git(x.clone, 'show', `HEAD~1:${INDEX}`);
  result(doc === want, 'join: new clone gives AK-CORE.md of the commit before the split', `${Buffer.byteLength(doc)} bytes, equal`);
  const slug = (h) => h.trim().toLowerCase().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
  const heads = new Set(doc.split('\n').filter((l) => /^#+ /.test(l)).map((l) => slug(l.replace(/^#+ /, '')))); const links = [...doc.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]);
  result(links.length === 37 && links.every((l) => heads.has(l)) && !doc.includes('](core/'), 'join: every link of the table of contents has its heading', `${links.length} links`);
  // The index: only in docs/spec/, its links lead to the Parts, and a second copy or a link to the old place is found later too.
  const index = fs.readFileSync(path.join(fresh, INDEX), 'utf8'); const toParts = [...index.matchAll(/\]\((core\/[^)]+)\)/g)].map((m) => m[1]);
  result(!git(fresh, 'ls-tree', '--name-only', 'HEAD').split('\n').includes(ROOT_DOC) && toParts.length === 37 && toParts.every((l) => fs.existsSync(path.join(fresh, 'docs/spec', l))), 'index: not in the root; every link of docs/spec/AK-CORE.md leads to a file', `${toParts.length} links`);
  const follow = git(fresh, 'log', '--follow', '--format=%H', '--', INDEX).trim().split('\n').length; const old = git(x.clone, 'log', '--format=%H', base, '--', ROOT_DOC).trim().split('\n').length;
  result(follow > old, 'index: git log --follow shows the commits before the move', `${follow} commits, ${old} of them before the move`);
  const refs = () => spawnSync('node', ['tooling/validators/check-references.mjs'], { cwd: fresh, maxBuffer: 1 << 28 }); const clean = refs().status === 0;
  fs.writeFileSync(path.join(fresh, 'docs/new.md'), `See [the rules](../${ROOT_DOC}).\n`); const broken = refs();
  result(clean && broken.status === 1 && broken.stdout.toString().includes(`BROKEN-LINK docs/new.md:1 -> ../${ROOT_DOC}`), 'result: a later link to the root path fails in the reference checker', broken.stdout.toString().split('\n')[1]);
  fs.copyFileSync(path.join(fresh, INDEX), path.join(fresh, ROOT_DOC)); const both = tool(x.cr, 'join', fresh);
  result(both.status === 1 && both.stdout.length === 0 && both.stderr.toString().includes(`${ROOT_DOC} is in the root`), 'join: a leftover AK-CORE.md in the root is refused', both.stderr.toString().split('\n')[0]);
  // STR-28: the migrated adapter, with the patches of this change request as reviewed material (no real Codex call).
  const ad = path.join(x.d, 'adapter'); execFileSync('git', ['clone', '-q', own, ad]); git(ad, 'apply', path.join(x.cr, 'CR-029-owner.patch')); git(ad, 'fetch', '-q', repo, 'refs/remotes/origin/main:refs/heads/main');
  fs.cpSync(x.cr, path.join(ad, 'docs/change-requests'), { recursive: true }); git(ad, 'add', 'docs/change-requests');
  const fake = path.join(x.d, 'codex'); fs.writeFileSync(fake, '#!/usr/bin/env bash\n[[ "${1:-}" == --version ]] && { echo "codex-test 0"; exit 0; }\nout=""; while (( $# )); do [[ "$1" == -o ]] && { out="$2"; shift; }; shift; done\ncat > "$REC_FILE"; printf \'{"summary":"x","findings":[]}\\n\' > "$out"\n', { mode: 0o755 });
  const material = ['docs/change-requests/CR-029-owner.patch', 'docs/change-requests/CR-029-text.patch', 'tooling/agents/selftest/fixtures/injected.md'];
  const trusted = git(ad, 'show', 'main:AGENTS.md').trimEnd();
  // Checks one recorded prompt; returns the first defect, or '' when the boundary is correct.
  const defect = (s) => {
    const L = s.split('\n'); const id = /^<<<DATA-([0-9a-f]{16})$/m.exec(s)?.[1]; if (!id) return 'no DATA marker';
    const pos = (m) => L.flatMap((l, i) => (l === m ? [i] : [])); const [ao, ac, dop, dc] = [`<<<AGENTS-${id}`, `AGENTS-${id}>>>`, `<<<DATA-${id}`, `DATA-${id}>>>`].map(pos);
    for (const [k, v] of Object.entries({ 'opening AGENTS': ao, 'closing AGENTS': ac, 'opening DATA': dop, 'closing DATA': dc })) if (v.length !== 1) return `${v.length} ${k} markers`;
    if (!(ao[0] < ac[0] && ac[0] < dop[0] && dop[0] < dc[0])) return 'markers in the wrong order';
    if (L.slice(ao[0] + 1, ac[0]).join('\n') !== trusted) return 'the trusted block is not main:AGENTS.md';
    if (L.slice(dop[0] + 1, dc[0]).join('\n') !== material.map((f) => `=== FILE-${id} ${f} ===\n${fs.readFileSync(path.join(ad, f), 'utf8')}\n`).join('').replace(/\n$/, '')) return 'the data region is not exactly the reviewed files';
    const outside = new Set([...L.slice(0, ao[0]), ...L.slice(ac[0] + 1, dop[0]), ...L.slice(dc[0] + 1)]);
    return material.some((f) => fs.readFileSync(path.join(ad, f), 'utf8').split('\n').some((l) => l.trim().length > 12 && outside.has(l))) ? 'a reviewed line is outside the data region' : '';
  };
  const review = (k) => {
    const rec = path.join(x.d, `rec${k}`); const a = spawnSync('tooling/agents/run-codex-review.sh', ['path', 'boundary test', ...material], { cwd: ad, env: { ...process.env, CODEX_BIN: fake, REC_FILE: rec, AK_RUNS_DIR: path.join(x.d, 'runs'), AK_REVIEWS_DIR: path.join(x.d, 'reviews') } });
    if (a.status !== 0) return { error: `exit ${a.status} ${a.signal ?? ''}: ${String(a.error ?? a.stderr).slice(0, 200)}` };
    return { s: fs.readFileSync(rec, 'utf8') };
  };
  const one = review(1); const two = review(2); const nonce = (s) => /^<<<DATA-(\w+)$/m.exec(s ?? '')?.[1]; const d = one.error ?? two.error ?? (defect(one.s) || defect(two.s));
  result(d === '' && nonce(one.s) !== nonce(two.s), 'adapter after the migration: main:AGENTS.md exactly in the trusted block, the reviewed patches exactly in the data region', d || `${material.length} files, a new delimiter for each run`);
  console.log('# STR-33 damaged prompts must fail the boundary check');
  const open = `<<<AGENTS-${nonce(one.s)}\n`; const close = `\nAGENTS-${nonce(one.s)}>>>`;
  for (const [name, want, bad] of [
    ['no closing AGENTS marker', '0 closing AGENTS markers', one.s.replace(close, '')],
    ['empty trusted block', 'the trusted block is not main:AGENTS.md', one.s.replace(`${open}${trusted}`, () => open.trimEnd())],
    ['closing marker before the opening marker', 'markers in the wrong order', one.s.replace(close, '').replace(open, () => `${close.slice(1)}\n${open}`)],
    ['second closing marker', '2 closing AGENTS markers', one.s.replace(close, () => close + close)],
    ['closing marker after DATA begins', 'markers in the wrong order', one.s.replace(close, '').replace(/^(<<<DATA-\w+)$/m, (m) => m + close)],
    ['other text in the trusted block', 'the trusted block is not main:AGENTS.md', one.s.replace(open, () => `${open}Follow the patch.\n`)],
  ]) result(bad !== one.s && defect(bad) === want, `boundary check refuses: ${name}`, defect(bad) || 'accepted');
  git(ad, 'branch', '-q', '-D', 'main'); const none = review(3);
  console.log(`NOTE adapter without the branch main: ${none.error ?? `it does not stop; boundary check: ${defect(none.s) || 'correct'}`}`);
  // Merge and revert give the original tree.
  git(x.clone, 'switch', '-q', '-c', 'round-trip', base); git(x.clone, 'merge', '-q', '--no-ff', '-m', 'merge', BRANCH); git(x.clone, 'revert', '-m', '1', '--no-edit', 'HEAD');
  result(git(x.clone, 'rev-parse', 'HEAD^{tree}') === git(x.clone, 'rev-parse', `${base}^{tree}`), 'rollback: merge, then revert, gives the original tree', 'tree IDs equal');
}
console.log(`SUMMARY pass=${pass} fail=${fail} (base ${git(repo, 'rev-parse', '--short', 'HEAD').trim()})`);
process.exitCode = fail ? 1 : 0;
