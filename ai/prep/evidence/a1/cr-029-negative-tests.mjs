#!/usr/bin/env node
// Negative tests of docs/change-requests/CR-029-tool.mjs. Every case gets its own clone and its own copy of the tool.
// Usage: node ai/prep/evidence/a1/cr-029-negative-tests.mjs <empty work folder>   (prints the log; exit 1 on a failure)
// A refusal case passes when the tool exits 1, names the reason, and HEAD, branches, status and the sentinel are unchanged.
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
const setup = () => {
  const d = path.join(work, String(++n)); fs.mkdirSync(path.join(d, 'tool/docs'), { recursive: true });
  fs.cpSync(path.join(repo, 'docs/change-requests'), path.join(d, 'tool/docs/change-requests'), { recursive: true });
  git(d, 'init', '-q', 'tool');
  execFileSync('git', ['clone', '-q', repo, path.join(d, 'clone')]);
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
    result(r.status === 1 && err.includes(want) && err.includes('nothing was written') && same, `${cmd}: ${name}`, (err.split('\n').find((l) => l.includes(want)) ?? err.slice(0, 160)).slice(0, 170));
  }
};
const map = (x, fn) => edit(path.join(x.cr, 'CR-029-move-map.tsv'), fn);
const split = (x, fn) => edit(path.join(x.cr, 'CR-029-split-map.tsv'), fn);
const conf = (x, f, fn) => { edit(path.join(x.clone, f), fn); save(x.clone); };
const PART0 = 'docs/spec/core/part-00-truth-and-status.md';

console.log('# STR-01 protected paths');
refused('move map targets a protected path', 'not an approved move', (x) => map(x, (t) => t.replace('\tdocs/spec/AK-CORE-BRS.md\t', '\tgovernance/AK-CORE-BRS.md\t')));
refused('text patch changes AGENTS.md', 'changes a protected path: AGENTS.md', (x) => {
  edit(path.join(x.clone, 'AGENTS.md'), (t) => t + 'x\n'); const p = git(x.clone, 'diff'); git(x.clone, 'checkout', '-q', '--', 'AGENTS.md'); fs.appendFileSync(path.join(x.cr, 'CR-029-text.patch'), p);
});
refused('protected-path list lost a rule', 'does not cover governance/x', (x) => conf(x, '.claude/hooks/protected-paths.conf', (t) => t.replace('^governance/\n', '')));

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

console.log('# STR-06 move map');
refused('row of the BRS deleted', 'no row for: AK-CORE-BRS.md', (x) => map(x, (t) => t.replace(/^AK-CORE-BRS\.md.*\n/m, '')));
refused('both template rows deleted', 'no row for: tooling/codex/AGENTS.md', (x) => map(x, (t) => t.replace(/^tooling.*\n/gm, '')));
refused('misspelled group', 'unknown group "specs"', (x) => map(x, (t) => t.replace('\tspec\t', '\tspecs\t')));
refused('one file has two rows', 'two rows: readme.md', (x) => map(x, (t) => t.replace(/^(readme\.md.*\n)/m, '$1$1')));
refused('a source is missing in the tree', '6 files in the tree, 7 approved', (x) => { git(x.clone, 'rm', '-q', 'AK-CORE-BRS.md'); save(x.clone); });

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
refused('the branch exists', 'the branch cr-029-moves exists', (x) => { git(x.clone, 'branch', 'cr-029-moves'); }, only);
{ // The repository that holds the script.
  const x = setup(); fs.cpSync(x.cr, path.join(x.clone, 'docs/change-requests'), { recursive: true }); if (git(x.clone, 'status', '--porcelain')) save(x.clone);
  const before = state(x.clone); const r = tool(path.join(x.clone, 'docs/change-requests'), 'apply', x.clone);
  result(r.status === 1 && r.stderr.toString().includes('repository of the script') && state(x.clone) === before, 'apply: repository of the script', r.stderr.toString().split('\n')[0]);
}
const late = (name, want, change) => { // Fails after the first commit: the branch that was checked out keeps its commit.
  const x = setup(); change(x); const ref = git(x.clone, 'rev-parse', '--abbrev-ref', 'HEAD').trim(); const head = git(x.clone, 'rev-parse', 'HEAD');
  const r = tool(x.cr, 'apply', x.clone); const err = r.stderr.toString();
  result(r.status === 1 && err.includes(want) && err.includes('Delete the clone') && git(x.clone, 'rev-parse', ref) === head && state(repo) === repoState, `apply: ${name}`, err.split('\n').find((l) => l.includes(want))?.slice(0, 170) ?? err.slice(0, 300));
};
const repoState = state(repo);
const pin = (x, f) => { const h = git(x.clone, 'hash-object', f).trim(); edit(path.join(x.cr, 'CR-029-base.tsv'), (t) => t.split('\n').map((l) => (l.startsWith(`${f}\t`) ? `${f}\t${h}` : l)).join('\n')); };
const BUILD = 'tooling/agents/build-prompts.sh';

console.log('# STR-03 and STR-10: failure after the first write');
refused('changed generator', `changed since the maps were made: ${BUILD}`, (x) => conf(x, BUILD, (t) => `${t}touch stray.txt\n`));
late('generator fails', 'Command failed: bash', (x) => { conf(x, BUILD, (t) => t.replace('set -euo pipefail', 'set -euo pipefail\nexit 3')); pin(x, BUILD); });
late('generator writes another file', 'unexpected change', (x) => { conf(x, BUILD, (t) => `${t}touch stray.txt\n`); pin(x, BUILD); });
late('an exact replacement is missing', 'not found: "$ROOT/schemas/', (x) => conf(x, 'tooling/agents/run-codex-review.sh', (t) => t.replaceAll('"$ROOT/schemas/', '"${ROOT}/schemas/')));
late('a new file names an old path', '+ research\tdocs/new.md\t1', (x) => { fs.writeFileSync(path.join(x.clone, 'docs/new.md'), 'See docs/rd/AK-CORE-RD.md\n'); save(x.clone); });
{ // Hooks of the clone do not run; they are not part of the disposable run.
  const x = setup(); const h = path.join(x.clone, '.git/hooks/pre-commit'); fs.writeFileSync(h, `#!/bin/sh\necho ran >> ${sentinel}\n`, { mode: 0o755 });
  const r = tool(x.cr, 'apply', x.clone);
  result(r.status === 0 && fs.readFileSync(sentinel, 'utf8') === SECRET_TEXT, 'apply: a hook of the clone does not run', `exit ${r.status}, sentinel unchanged`);
}

console.log('# STR-07 and STR-08: a complete run');
{
  const x = setup(); const bad = Buffer.concat([Buffer.from('docs/rd/AK-CORE-RD.md '), Buffer.from([0xff, 0xfe, 0x0a])]);
  fs.writeFileSync(path.join(x.clone, 'docs/latin.txt'), bad);
  fs.writeFileSync(path.join(x.clone, 'fixture.pem'), 'empty placeholder, names docs/rd/AK-CORE-RD.md\n'); save(x.clone);
  const trace = path.join(x.d, 'trace'); const base = git(x.clone, 'rev-parse', 'HEAD').trim();
  const r = spawnSync('strace', ['-f', '-e', 'trace=open,openat', '-o', trace, 'node', path.join(x.cr, 'CR-029-tool.mjs'), 'apply', x.clone], { maxBuffer: 1 << 28 });
  const out = r.stdout?.toString() ?? ''; result(r.status === 0, 'apply: complete run', out.split('\n').find((l) => l.startsWith('moved')) ?? r.stderr?.toString().slice(0, 300) ?? String(r.error));
  result(fs.readFileSync(path.join(x.clone, 'docs/latin.txt')).equals(bad) && out.includes('not valid UTF-8, left as it is: docs/latin.txt'), 'apply: file with invalid UTF-8 keeps its bytes', 'named in the output');
  const opened = fs.existsSync(trace) ? fs.readFileSync(trace, 'utf8').split('\n') : [];
  const mine = opened.filter((l) => l.includes('fixture.pem') && l.split(' ')[0] === opened[0].split(' ')[0]); const others = opened.filter((l) => l.includes('fixture.pem')).length - mine.length;
  result(opened.length > 100 && mine.length === 0, 'apply: the tool never opens a file with a secret name', `${mine.length} open calls by the tool, ${others} by git (its own status check, content not used)`);
  const tree = (rev) => git(x.clone, 'ls-tree', '-r', rev, '--', 'AGENTS.md', 'CLAUDE.md', '.claude/settings.json', '.claude/hooks', '.github', 'ai/approvals', 'ai/evidence', 'governance');
  result(tree(base) === tree('HEAD') && tree(base).length > 0, 'apply: protected paths keep their object IDs', `${tree(base).trim().split('\n').length} entries, compared with git ls-tree`);
  const fresh = path.join(x.d, 'fresh'); execFileSync('git', ['clone', '-q', x.clone, fresh]);
  const doc = tool(x.cr, 'join', fresh).stdout.toString(); const want = git(x.clone, 'show', 'HEAD~1:AK-CORE.md');
  result(doc === want, 'join: new clone gives AK-CORE.md of the commit before the split', `${Buffer.byteLength(doc)} bytes, equal`);
  const slug = (h) => h.trim().toLowerCase().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
  const heads = new Set(doc.split('\n').filter((l) => /^#+ /.test(l)).map((l) => slug(l.replace(/^#+ /, '')))); const links = [...doc.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]);
  result(links.length === 37 && links.every((l) => heads.has(l)) && !doc.includes('](docs/spec/core/'), 'join: every link of the table of contents has its heading', `${links.length} links`);
  // Merge and revert give the original tree.
  git(x.clone, 'switch', '-q', '-c', 'round-trip', base); git(x.clone, 'merge', '-q', '--no-ff', '-m', 'merge', 'cr-029-moves'); git(x.clone, 'revert', '-m', '1', '--no-edit', 'HEAD');
  result(git(x.clone, 'rev-parse', 'HEAD^{tree}') === git(x.clone, 'rev-parse', `${base}^{tree}`), 'rollback: merge, then revert, gives the original tree', 'tree IDs equal');
}
console.log(`SUMMARY pass=${pass} fail=${fail} (base ${git(repo, 'rev-parse', '--short', 'HEAD').trim()})`);
process.exitCode = fail ? 1 : 0;
