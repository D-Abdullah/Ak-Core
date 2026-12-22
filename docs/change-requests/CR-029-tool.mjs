#!/usr/bin/env node
// Checks and applies change request CR-029 (no dependencies; Node >= 22). One use, trusted repository: it refuses, it does not repair.
//   CR-029-tool.mjs check [<repo>]            read-only: every condition below, against <repo> (default: the repository of this script)
//   CR-029-tool.mjs apply <clone> [--record]  the same check, then moves, references and split on a new branch of <clone>
//   CR-029-tool.mjs join <root>               prints the whole AK-CORE.md from the index docs/spec/AK-CORE.md and docs/spec/core/;
//                                             refuses a root that still, or again, holds an AK-CORE.md of its own
//   CR-029-tool.mjs diff [<file>]             prints the diff of section 2.6, or puts the patch in <file> in its place, if it
//                                             changes AK-CORE.md alone and applies to the repository of this script
//   CR-029-tool.mjs refresh [<repo>]          after a change of the base: writes the blob IDs, the line ranges and the table of 2.4 again
// `apply` works only in a fresh, separate clone: no ignored or untracked file, own .git folder. A refusal writes nothing.
// It runs its own git calls in that clone without hooks, and it runs two scripts of the clone: tooling/agents/build-prompts.sh
// and, on the result, tooling/validators/check-references.mjs. Both are repository code, pinned by blob ID. There is no sandbox.
// It never changes a protected path; the owner applies CR-029-owner.patch.
// A rewritten path must exist. One that existed before and does not now stops the run, with --record too. One that did not exist
// before either (a planned file or an example) must be listed in CR-029-missing-paths.tsv. A path that exists beside its text
// must be listed in CR-029-kept-paths.tsv, also when it exists in the root and is rewritten. --record writes both lists.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete process.env[k];
const here = path.dirname(fs.realpathSync(new URL(import.meta.url).pathname));
const repo = path.resolve(here, '../..');
const git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'core.hooksPath=/dev/null', ...a], { maxBuffer: 1 << 28 }).toString();
const gitIn = (dir, input, ...a) => execFileSync('git', ['-C', dir, ...a], { input, maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] }).toString();
// One strict reader for every file that the tool opens: regular file, real path checked before the open, valid UTF-8, no NUL.
const decode = (raw) => { try { return raw.includes(0) ? null : new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(raw); } catch { return null; } };
const regular = (f) => { if (fs.realpathSync(f) !== f || !fs.lstatSync(f).isFile()) throw new Error(`not a regular file: ${f}`); return f; };
const text = (f) => { const s = decode(fs.readFileSync(regular(f))); if (s === null) throw new Error(`not valid UTF-8: ${f}`); return s; };
const tsv = (f) => text(path.join(here, f)).trim().split('\n').slice(1).map((l) => l.split('\t'));
const table = (head, rows) => [head, ...rows].map((r) => r.join('\t')).join('\n') + '\n';
// Replaces files of the change request together: [name, text] each. The new files and copies of the old ones are written to a
// folder beside them first, then renamed one by one. After a failure the old files are put back, if that is possible. `source`
// is printed with every failure and says what is true at that moment.
let source = 'The files of the change request are unchanged.';
const replace = (files) => {
  const all = files.map(([f, s]) => { const p = path.join(here, f); const old = Boolean(fs.lstatSync(p, { throwIfNoEntry: false })); if (old) fs.accessSync(regular(p), fs.constants.W_OK); return { f, p, s, old }; });
  const tmp = fs.mkdtempSync(path.join(here, '.CR-029-')); const done = []; const stuck = []; let failed = null;
  try {
    for (const x of all) { fs.writeFileSync(path.join(tmp, x.f), x.s); if (x.old) fs.copyFileSync(x.p, path.join(tmp, `${x.f}.old`)); }
    for (const x of all) { fs.renameSync(path.join(tmp, x.f), x.p); done.push(x); }
    source = `These files of the change request are replaced and complete: ${all.map((x) => x.f).join(', ')}.`;
  } catch (e) {
    failed = e;
    for (const x of done) try { if (x.old) fs.renameSync(path.join(tmp, `${x.f}.old`), x.p); else fs.rmSync(x.p); } catch { stuck.push(x.f); }
  }
  if (stuck.length) source = `CHANGED in the change request and not put back: ${stuck.join(', ')}. The old text is in ${tmp}.`;
  else try { fs.rmSync(tmp, { recursive: true }); } catch (e) { failed ??= e; source += ` This folder is left, remove it by hand: ${tmp}`; }
  if (failed) throw failed;
};
const moves = tsv('CR-029-move-map.tsv').map(([from, to, group, reason]) => ({ from, to, group, reason }));
const parts = tsv('CR-029-split-map.tsv').map(([first, last, file, title]) => ({ first: +first, last: +last, file, title }));
const WHOLE = 'AK-CORE.md'; // The document of today. It moves to INDEX with the group spec; the split then cuts it there.
const INDEX = 'docs/spec/AK-CORE.md';
const link = (p) => path.posix.relative(path.posix.dirname(INDEX), p.file); // Link from the index to a Part.
const BUILD = 'tooling/agents/build-prompts.sh';
const CHECKER = 'tooling/validators/check-references.mjs';
const GENERATED = 'agent-kit/prompts/21-INDEPENDENT-REVIEW.md';
const BRANCH = 'agent/claude/a1-8-moves';

// The approved moves. The move map must hold exactly these files and targets, and the counts must match.
const GROUPS = {
  entry: [1, (f) => (f === 'readme.md' ? 'README.md' : null)],
  'agent-kit': [5, (f) => (/^(prompts|schemas)\//.test(f) ? `agent-kit/${f}` : null)],
  templates: [2, (f) => ({ 'tooling/claude/global/CLAUDE.md': 'tooling/claude/global/CLAUDE.global.md', 'tooling/codex/AGENTS.md': 'tooling/codex/AGENTS.global.md' })[f] ?? null],
  research: [36, (f) => (f.startsWith('docs/rd/') ? `docs/research/${f.replace(/^docs\/rd\/(research\/)?/, '')}` : null)],
  spec: [8, (f) => (/^(AK-CORE(-(BRS|PRD|SRS|TRD|CATALOG))?|AK-Core-Master-(Implementation-Plan|Prompt))\.md$/.test(f) ? `docs/spec/${f}` : null)],
};

// The files that the patches may touch; * marks a new file. The owner patch holds every edit of a protected path, and the
// repository copy of the dispatcher, so that the two copies stay equal in every commit.
const TEXT_FILES = ['AK-CORE-CATALOG.md', 'AK-CORE-TRD.md', 'AK-Core-Master-Implementation-Plan.md', 'AK-Core-Master-Prompt.md', '*agent-kit/README.md', 'docs/README.md', 'docs/rd/README.md', '*docs/spec/README.md', 'readme.md', 'tooling/codex/README.md'];
const OWNER_FILES = ['.claude/agents/codex-dispatcher.md', '.claude/skills/ak/SKILL.md', 'AGENTS.md', 'CLAUDE.md', 'tooling/claude/project/agents/codex-dispatcher.md'];

// Protected paths for moves, patches and rewrites: the global rules (tooling/codex/AGENTS.md) and the list of the guard hook
// of the target together. The samples prove that the hook list did not shrink.
const PROTECTED = /^(AGENTS\.md$|CLAUDE\.md$|\.claude\/|\.github\/|governance\/|ai\/(approvals|evidence)\/)/;
const MUST_PROTECT = ['AGENTS.md', 'CLAUDE.md', '.claude/settings.json', '.claude/hooks/x', 'governance/x', '.github/CODEOWNERS', '.github/workflows/x', 'ai/approvals/x', 'ai/evidence/x', '.env', '.env.local'];
// Names of secret files. A tree that tracks one is refused by its name, before any command that could open it.
const SECRET = /(^|\/)\.env|(^|\/)(infra\/secrets|\.secrets|\.ssh|\.aws|\.gnupg|\.kube)\/|\.env(\.|$)|(^|\/)(\.netrc|\.npmrc|\.pgpass|\.git-credentials|id_(rsa|ed25519|ecdsa))$|credentials\.json$|\.(pem|key|p12|pfx|agekey)$/i;
const hookList = (dir) => {
  const res = text(path.join(dir, '.claude/hooks/protected-paths.conf')).split('\n').filter((l) => l && !l.startsWith('#')).map((l) => new RegExp(l));
  return (f) => res.some((r) => r.test(f));
};
const protection = (dir) => { const hook = hookList(dir); return (f) => PROTECTED.test(f) || SECRET.test(f) || hook(f); };
// Reads names and modes from the index only; opens no file of the tree.
const names = (dir) => {
  const entries = git(dir, 'ls-files', '-s', '-z').split('\0').filter(Boolean).map((l) => /^(\d+) \w+ \d\t(.*)$/s.exec(l)).map(([, mode, f]) => ({ mode, f }));
  return [entries, entries.filter((e) => SECRET.test(e.f)).map((e) => `secret file name in the tree: ${e.f}`)];
};

// Cuts AK-CORE.md at its Part and Appendix headings; pieces.join('\n') is the original text.
const cut = (text) => {
  const L = text.split('\n'); let fence = false; const at = [0];
  L.forEach((l, i) => { if (/^\s*(```|~~~)/.test(l)) fence = !fence; else if (!fence && /^# (Part|Appendix) /.test(l)) at.push(i); });
  return at.map((s, k) => ({ first: s + 1, last: at[k + 1] ?? L.length - 1, title: k ? L[s].slice(2) : 'Header and table of contents', text: L.slice(s, at[k + 1] ?? L.length).join('\n') }));
};
const slug = (h) => h.trim().toLowerCase().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error(`table of contents: ${t.split(a).length - 1} entries for ${a}`); return t.replace(a, () => b); };
// The whole document: index, then every Part. The links of the table of contents point to the headings again.
const join = (read) => {
  let index = read(INDEX);
  const bodies = parts.slice(1).map((p) => { const b = read(p.file); index = swap(index, `](${link(p)})`, `](#${slug(b.split('\n')[0].slice(2))})`); return b; });
  return [index, ...bodies].join('\n');
};

// gitignore-style pattern (CODEOWNERS, markdownlint ignores) as a regular expression.
const glob = (p) => {
  if (/[[\]!?\\{}]/.test(p)) throw new Error(`pattern not supported, check it by hand: ${p}`);
  const anchored = p.replace(/\/$/, '').includes('/');
  const body = p.replace(/^\//, '').replace(/[.+^$()|]/g, '\\$&').replace(/\*\*\/|\*\*|\*/g, (m) => ({ '**/': '(.*/)?', '**': '.*', '*': '[^/]*' })[m]);
  return new RegExp(`${anchored ? '^' : '(^|/)'}${body}${p.endsWith('/') ? '.*' : p.endsWith('/*') ? '' : '(/.*)?'}$`);
};
const CR = path.join(here, 'CR-029-repository-structure.md');
const DIFF = /^(`{3,})diff\n([\s\S]*?)^\1$/gm;
const crDiffs = () => [...text(CR).matchAll(DIFF)].map((m) => m[2]);
const textPatch = () => text(path.join(here, 'CR-029-text.patch'));
const ownerPatch = () => text(path.join(here, 'CR-029-owner.patch'));
// Patch headers: only edits of regular files and new regular files (lines of a hunk start with ' ', '+', '-' or '\').
const oddHeader = (p) => /^(?:(?:old|new) mode|deleted file|rename |copy |(?:dis)?similarity |GIT binary|Binary files|\+\+\+ \/dev\/null).*|^new file mode (?!100644$).*|^index \S+ (?!100(?:644|755)$).*/m.exec(p)?.[0];
const patched = (dir, input) => gitIn(dir, input, 'apply', '--numstat', '-z', '-').split('\0').filter(Boolean).map((l) => l.split('\t')).map(([add, del, file]) => ({ add, del, file }));
const pinned = () => [...moves.map((m) => m.from), BUILD, CHECKER];
const blobs = (dir) => { const p = pinned(); const h = git(dir, 'hash-object', '--', ...p).trim().split('\n'); return p.map((f, i) => [f, h[i]]); };

// Every condition, before the first write. Returns the list of problems.
const preflight = (dir, { base = true } = {}) => {
  const bad = []; const no = (m) => bad.push(m);
  if (fs.realpathSync(git(dir, 'rev-parse', '--show-toplevel').trim()) !== dir) return [`not the root of a repository: ${dir}`];
  const [entries, secrets] = names(dir); if (secrets.length) return secrets;
  const files = new Set(entries.map((e) => e.f));
  // A path is safe when it is relative, normal, outside .git, and no existing part of it is a symlink.
  const safe = (p, exists) => {
    if (!p || path.isAbsolute(p) || path.posix.normalize(p) !== p || /\\|(^|\/)\.\.?(\/|$)|^\.git(\/|$)/.test(p)) { no(`unsafe path: ${p}`); return false; }
    const seg = p.split('/');
    for (let i = 1; i <= seg.length; i++) {
      const s = fs.lstatSync(path.join(dir, ...seg.slice(0, i)), { throwIfNoEntry: false }); const leaf = i === seg.length;
      if (!s) { if (exists) no(`missing: ${p}`); return !exists; }
      if (leaf && exists ? !s.isFile() : !leaf ? !s.isDirectory() : true) { no(`${leaf && !exists ? 'target exists' : 'not a regular file or folder'}: ${seg.slice(0, i).join('/')}`); return false; }
    }
    return true;
  };
  // The index and the working copy of every tracked file, before this tool or git opens one.
  for (const { mode, f } of entries) if (!mode.startsWith('100')) no(`symlink or submodule in the tree: ${f}`); else safe(f, true);
  if (bad.length) return bad;
  const isProtected = protection(dir);
  const hook = hookList(dir);
  for (const p of MUST_PROTECT) if (!hook(p)) no(`the protected-path list does not cover ${p}`);

  // Move map: exactly the approved files, targets, groups and counts.
  const want = new Map(); const count = {};
  for (const [g, [, to]] of Object.entries(GROUPS)) for (const f of files) if (to(f)) { want.set(f, { g, to: to(f) }); count[g] = (count[g] ?? 0) + 1; }
  for (const [g, [n]] of Object.entries(GROUPS)) if (count[g] !== n) no(`group ${g}: ${count[g] ?? 0} files in the tree, ${n} approved`);
  const seen = new Set();
  for (const m of moves) {
    const w = want.get(m.from);
    if (!GROUPS[m.group]) no(`unknown group "${m.group}": ${m.from}`);
    else if (!w || w.g !== m.group || w.to !== m.to) no(`not an approved move: ${m.from} -> ${m.to} (${m.group})`);
    if (seen.has(m.from)) no(`two rows: ${m.from}`);
    seen.add(m.from);
    if (!m.reason) no(`no reason: ${m.from}`);
  }
  for (const f of want.keys()) if (!seen.has(f)) no(`no row for: ${f}`);

  // Patches: they apply, and they touch only files that they may touch.
  const diffs = crDiffs(); const created = [];
  if (diffs.length !== 1) no(`${diffs.length} diff blocks in the change request, 1 expected`);
  const [fresh, known] = [true, false].map((k) => TEXT_FILES.filter((f) => f.startsWith('*') === k).map((f) => f.replace('*', '')));
  for (const [name, input, want] of [['the diff of section 2.6', diffs[0] ?? '', [WHOLE]], ['CR-029-text.patch', textPatch(), [...known, ...fresh].sort()], ['CR-029-owner.patch', ownerPatch(), OWNER_FILES]]) {
    const odd = oddHeader(input); if (odd) { no(`${name}: not a plain edit: ${odd}`); continue; }
    // Names first (--numstat opens no file of the tree), then the content.
    const list = patched(dir, input).map((p) => p.file); const own = want === OWNER_FILES;
    const wrong = own ? [] : list.filter(isProtected); for (const f of wrong) no(`${name} changes a protected path: ${f}`);
    if (list.slice().sort().join() !== want.join()) { no(`${name} does not hold exactly its approved files: ${[...list.filter((f) => !want.includes(f)).map((f) => `+${f}`), ...want.filter((f) => !list.includes(f)).map((f) => `-${f}`)].join(' ') || 'a file appears twice'}`); continue; }
    if (wrong.length || !list.filter((f) => !fresh.includes(f)).every((f) => safe(f, true))) continue;
    const r = spawnSync('git', ['-C', dir, 'apply', '--check', '-'], { input });
    if (r.status !== 0) { no(`${name} does not apply: ${String(r.stderr || r.error || r.signal).trim().split('\n')[0]}`); continue; }
    if (!own) created.push(...list.filter((f) => fresh.includes(f)));
  }

  // Sources and targets of moves, split and patches.
  const targets = [...moves.map((m) => m.to), ...parts.slice(1).map((p) => p.file), ...created];
  for (const t of targets) { if (targets.indexOf(t) !== targets.lastIndexOf(t)) no(`two files share the target: ${t}`); safe(t, false); }
  for (const m of moves) safe(m.from, true);
  if (parts[0]?.file !== INDEX) no(`row 1 of the split map is not ${INDEX}`);
  for (const p of parts.slice(1)) if (!/^docs\/spec\/core\/(part|appendix)-[a-z0-9-]+\.md$/.test(p.file)) no(`target of the split outside docs/spec/core/: ${p.file}`);
  if (bad.length) return bad; // The checks below open the sources.

  // Effective rules must be the same for source and target.
  const pairs = [...moves.map((m) => [m.from, m.to]), ...parts.slice(1).map((p) => [WHOLE, p.file])];
  const all = [...new Set([...pairs.flat(), ...created])];
  const owners = text(path.join(dir, '.github/CODEOWNERS')).split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.trim().split(/\s+/)).map(([p, ...o]) => [glob(p), o.sort().join(' ')]);
  const owner = (f) => owners.findLast(([r]) => r.test(f))?.[1] ?? 'nobody';
  const lint = JSON.parse(text(path.join(dir, '.markdownlint-cli2.jsonc')).replace(/^\s*\/\/.*$/gm, '')).ignores.map(glob);
  const attr = {}; const A = git(dir, 'check-attr', '-z', '-a', '--', ...all).split('\0');
  for (let i = 0; i + 2 < A.length; i += 3) (attr[A[i]] ??= []).push(`${A[i + 1]}=${A[i + 2]}`);
  const ig = spawnSync('git', ['-C', dir, 'check-ignore', '-z', '--no-index', '--stdin'], { input: `${all.join('\0')}\0` });
  if (ig.status !== 0 && ig.status !== 1) no(`git check-ignore failed: ${ig.stderr}`);
  const ignored = new Set(ig.stdout.toString().split('\0').filter(Boolean));
  for (const f of all) { if (ignored.has(f)) no(`ignored by git: ${f}`); if (isProtected(f)) no(`protected path: ${f}`); }
  for (const [a, b] of pairs) {
    if (owner(a) !== owner(b)) no(`CODEOWNERS differs: ${a} (${owner(a)}) -> ${b} (${owner(b)})`);
    if (String(attr[a]) !== String(attr[b])) no(`git attributes differ: ${a} (${attr[a]}) -> ${b} (${attr[b]})`);
    if (lint.some((r) => r.test(a)) !== lint.some((r) => r.test(b))) no(`markdownlint ignores differ: ${a} -> ${b}`);
  }
  const settings = text(path.join(dir, '.claude/settings.json'));
  for (const p of ['docs/rd/', 'prompts/', 'schemas/', ...moves.map((m) => m.from)]) if (settings.includes(p)) no(`.claude/settings.json names ${p}`);

  // Recorded revision of the sources, and the split.
  const rec = new Map(base ? tsv('CR-029-base.tsv') : []);
  if (base) { for (const [f, h] of blobs(dir)) if (rec.get(f) !== h) no(`changed since the maps were made: ${f}`); if (rec.size !== pinned().length) no('CR-029-base.tsv has other rows than the maps'); }
  for (const [f, a] of Object.values(EXACT).flat()) {
    if (!files.has(f) || isProtected(f)) { no(`exact replacement in a missing or protected file: ${f}`); continue; }
    const s = decode(fs.readFileSync(regular(path.join(dir, f)))); if (s === null) no(`not valid UTF-8: ${f}`); else if (!s.includes(a)) no(`${f}: not found: ${a}`);
  }
  const doc = text(path.join(dir, WHOLE)); const pieces = cut(doc);
  if (pieces.map((p) => p.text).join('\n') !== doc) no('the pieces do not join to the original');
  if (pieces.length !== parts.length) no(`${pieces.length} pieces, ${parts.length} rows`);
  pieces.forEach((p, i) => {
    const r = parts[i];
    if (!r || r.title !== p.title || (base && (r.first !== p.first || r.last !== p.last))) no(`split map row ${i + 1} differs: ${p.first}-${p.last} ${p.title}`);
    if (i && pieces[0].text.split(`](#${slug(p.title)})`).length !== 2) no(`no entry, or two, in the table of contents: ${p.title}`);
    const rel = (i ? /\]\((?![a-z]+:)[^)]*\)/i : /\]\((?!#|[a-z]+:)[^)]*\)/i).exec(p.text)?.[0]; // The folder of this text changes.
    if (rel) no(`relative link inside ${p.title}: it can break in the move or the split: ${rel}`);
    if (p.last - p.first + 1 > 500 || Buffer.byteLength(p.text) > 40 * 1024) no(`over 500 lines or 40 KB: ${p.title}`);
  });
  if (!bad.length) console.log(JSON.stringify({ moves: moves.length, groups: count, pieces: pieces.length, largestLines: Math.max(...pieces.map((p) => p.last - p.first + 1)), pinned: rec.size }));
  return bad;
};
const refuse = (bad) => { for (const b of bad) console.error(`FAIL ${b}`); throw new Error(`refused: ${bad.length} problem(s), nothing was written`); };

// Reference updates do not touch these files (and no protected path): records, files that are installed as they are, and
// the new agent-kit/README.md, whose names are relative to its folder.
const FROZEN = /^(ai\/prep\/|ai\/reviews\/codex-|design\/ak-default\/|docs\/handoffs\/|docs\/change-requests\/(?!README\.md$)|docs\/(rd|research)\/(?!README\.md$)|CHANGELOG\.md$|LICENSE$|\.github\/|tooling\/claude\/global\/|tooling\/claude\/project\/(README|agents\/codex-dispatcher)\.md$|tooling\/validators\/restructure-prep04\.sh$|agent-kit\/README\.md$)/;
// Plan lines that describe this change or cite its sources.
const PLAN_HISTORY = /^(Inputs for CR-029|\| A1\.|\| MP-C-01|\*\*Authority|Not part of A1)/;
const B = '(?<![\\w./-])';
const re = (s) => new RegExp(s, 'g');
const RULES = {
  entry: [[re(`${B}readme\\.md\\b`), 'README.md']],
  'agent-kit': [
    [re(`${B}prompts/(?!code)`), 'agent-kit/prompts/'], [re(`${B}schemas/`), 'agent-kit/schemas/'],
    [re(`${B}catalogs/`), 'agent-kit/catalogs/'], [re(`${B}markets/`), 'agent-kit/markets/'],
    [re(`${B}skills/(?!plugins|rules)`), 'agent-kit/skills/'], [re(`(?<!references/\`, \`)${B}templates/`), 'agent-kit/templates/'],
  ],
  templates: [[re('tooling/claude/global/CLAUDE\\.md'), 'tooling/claude/global/CLAUDE.global.md'], [re('tooling/codex/AGENTS\\.md'), 'tooling/codex/AGENTS.global.md']],
  research: [[re(`${B}docs/rd/(research/)?`), 'docs/research/']],
  spec: [],
};
// Exact replacements in single files, where the rules above do not reach. Each must be found.
const PROMPT_MD = 'AK-Core-Master-Prompt.md'; const PLAN_MD = 'AK-Core-Master-Implementation-Plan.md';
const EXACT = {
  'agent-kit': [
    [BUILD, 'mkdir -p prompts', 'mkdir -p agent-kit/prompts'],
    ['tooling/agents/run-codex-review.sh', ':-prompts/21-', ':-agent-kit/prompts/21-'],
    ['tooling/agents/run-codex-review.sh', '"$ROOT/schemas/', '"$ROOT/agent-kit/schemas/'],
    ['tooling/agents/README.md', '../../schemas/', '../../agent-kit/schemas/'],
    ['tooling/tests/test-unattended.sh', '"$HR/prompts/', '"$HR/agent-kit/prompts/'],
  ],
  templates: [
    ['tooling/install-agent-setup.sh', '.claude/CLAUDE.md $G/CLAUDE.md"', '.claude/CLAUDE.md $G/CLAUDE.global.md"'],
    ['tooling/validators/check-agent-setup.sh', '"$REPO/tooling/codex/$f"', '"$REPO/tooling/codex/${f/#AGENTS.md/AGENTS.global.md}"'],
  ],
  spec: [
    [BUILD, `SRC=${PROMPT_MD}`, `SRC=docs/spec/${PROMPT_MD}`],
    ['tooling/agents/run-unattended.sh', `(${PROMPT_MD} Part B)`, `(docs/spec/${PROMPT_MD} Part B)`],
    ['STATUS.md', `\`${PLAN_MD}\``, `\`docs/spec/${PLAN_MD}\``],
    ['tooling/tests/test-unattended.sh', `path ${WHOLE} `, `path ${INDEX} `],
  ],
};

let started = false; // True from the first write in an accepted clone. Only then can the clone hold a partial run.
const apply = (dir, record) => {
  // Only a fresh, separate clone.
  if (!fs.lstatSync(path.join(dir, '.git'), { throwIfNoEntry: false })?.isDirectory()) refuse(['not a clone with its own .git folder (a worktree is refused)']);
  const common = (d) => fs.realpathSync(path.resolve(d, git(d, 'rev-parse', '--git-common-dir').trim()));
  if (common(dir) === common(repo)) refuse(['this is the repository of the script; use a separate clone']);
  const [, secrets] = names(dir); if (secrets.length) refuse(secrets); // Before `git status`, which can open files.
  if (git(dir, 'status', '--porcelain', '--ignored')) refuse(['the clone is not fresh: changed, untracked or ignored files']);
  if (git(dir, 'ls-files', '-v').split('\n').some((l) => l && !l.startsWith('H '))) refuse(['the index hides files (assume-unchanged or skip-worktree)']);
  if (git(dir, 'branch', '--list', BRANCH)) refuse([`the branch ${BRANCH} exists`]);
  const bad = preflight(dir); if (bad.length) refuse(bad);

  const base = git(dir, 'rev-parse', 'HEAD').trim(); const isProtected = protection(dir);
  const at = (f) => path.join(dir, f); const read = (f) => text(at(f));
  const guarded = (rev) => git(dir, 'ls-tree', '-r', '-z', rev).split('\0').filter((l) => l && isProtected(l.split('\t')[1])).join('\n');
  const guardedBefore = guarded(base); const changes = []; const notText = new Set();
  console.log(`base ${base}`);
  started = true; git(dir, 'switch', '-q', '-c', BRANCH); let last = base;
  const put = (f, t) => { if (isProtected(f)) throw new Error(`protected path: ${f}`); fs.writeFileSync(regular(at(f)), t); };
  const tree = (rev) => new Map(git(dir, 'ls-tree', '-r', '-z', rev).split('\0').filter(Boolean).map((l) => [l.split('\t')[1], l.split(' ')[0]]));
  const stage = (ops) => git(dir, 'add', '--', ...[...ops].filter(([, op]) => op !== 'D').map(([f]) => f));
  // Differences between the working tree and the index, untracked and ignored files included.
  const loose = () => [...git(dir, 'diff', '--name-only', '-z').split('\0'), ...git(dir, 'ls-files', '-o', '-z').split('\0')].filter(Boolean);
  // Runs the generator on the staged tree. It may change its one output file in the working tree and nothing else.
  const generate = (ops) => {
    stage(ops); const before = git(dir, 'write-tree');
    const out = execFileSync('bash', [BUILD], { cwd: dir }).toString().trim(); if (out !== GENERATED) throw new Error(`${BUILD} wrote: ${out}`); regular(at(GENERATED));
    const rest = loose().filter((f) => f !== GENERATED); if (git(dir, 'write-tree') !== before) rest.push('the index');
    if (rest.length) throw new Error(`unexpected change by the generator: ${rest.join(', ')}`);
    if (!ops.has(GENERATED)) ops.set(GENERATED, 'M');
  };
  // ops: path -> A (new), D (old path of a move), M (text only), or the old path, for the new path of a move. The staged set
  // must be exactly this, with the old mode, or 100644 for a new file. Otherwise the run stops before the commit.
  const commit = (msg, ops) => {
    stage(ops); const old = tree('HEAD'); const rest = loose().map((f) => `not staged: ${f}`); const left = new Map(ops);
    const raw = git(dir, 'diff', '--cached', '--raw', '--no-renames', '-z').split('\0').filter(Boolean);
    for (let i = 0; i < raw.length; i += 2) {
      const f = raw[i + 1]; const [, mode, , , op] = raw[i].split(' '); const want = left.get(f); left.delete(f);
      const ok = want && !isProtected(f) && op === (want.length === 1 ? want : 'A') && mode === (want === 'D' ? '000000' : want === 'A' ? '100644' : old.get(want === 'M' ? f : want));
      if (!ok) rest.push(`${op} ${mode} ${f}, expected ${want ?? 'nothing'}`);
    }
    for (const [f, want] of left) rest.push(`no change in ${f}, expected ${want}`);
    if (git(dir, 'rev-parse', 'HEAD').trim() !== last || git(dir, 'branch', '--show-current').trim() !== BRANCH) rest.push('HEAD moved');
    if (rest.length) throw new Error(`unexpected change: ${rest.join('; ')}`);
    git(dir, 'commit', '-qm', msg); last = git(dir, 'rev-parse', 'HEAD').trim(); console.log(git(dir, 'log', '-1', '--format=%h %s', '--shortstat').trim().replace(/\n+/g, ' |'));
  };
  const tracked = () => git(dir, 'ls-files', '-z').split('\0').filter((f) => f && !isProtected(f) && fs.existsSync(at(f)));
  // Where a rewritten path leads. A path holds the characters [\w./-]. The rest of its word, up to a space or the end of the
  // line, may only be one of the forms that the tree uses; anything else can belong to the name, and then the run stops. After a
  // slash a placeholder or a glob can follow: then the path is the folder. A path can start in the root or in the folder of its
  // file; `was` knows the tree before the moves.
  const was = new Set([...tree(base).keys()].flatMap((f) => f.split('/').map((_, i, s) => s.slice(0, i + 1).join('/'))));
  const from = new Map(moves.map((m) => [m.to, m.from])); const missing = new Set(); const kept = new Set(); const gone = []; const unread = new Set();
  const BEFORE = /(^|[ \t\n]|\\t)(\w+[=[])?[`"'([*]*(\$\w+\/)?$/; // For example `"`, `KEY="`, `node[`, `**` and `"$R/`.
  const AFTER = /^(:\d+|#[\w-]+)?([`"')\]}>*|.,;:]|\\n)*([ \t\n]|$)/; // A line number or an anchor, then closing marks only.
  const token = (s) => /^[\w./-]*/.exec(s)[0];
  const pathOf = (s) => path.posix.normalize(token(s).replace(/\.+$/, '')).replace(/\/$/, '');
  const readable = (f, before, s) => {
    const t = token(s); const rest = s.slice(t.length);
    // One `*` after a name is a glob (`README.*`), if no single `*` opens the word. `$X/../` can lead anywhere.
    const glob = !t.endsWith('/') && /^\*(?!\*)/.test(rest) && !/(^|[^*])\*$/.test(before); const up = s.startsWith('../') && /\$\w+\/$/.test(before);
    if (glob || up || !BEFORE.test(before) || !(AFTER.test(rest) || /\/[<{*$]/.test(t.slice(-1) + rest[0]))) unread.add(`${f}: ${/[^ \t\n]*$/.exec(before)[0].slice(-40)}${/^[^ \t\n]{1,80}/.exec(s)[0]}`);
  };
  const beside = (f, p) => path.posix.join(path.posix.dirname(f), p);
  const near = (f, p) => { const b = beside(from.get(f) ?? f, p); return b !== p && was.has(b); };
  const inFolder = (f, p) => !was.has(p) && near(f, p); // Means a file beside this one, not one in the root.
  const lead = (f, old, neu) => {
    if (was.has(old) && near(f, old)) kept.add(`${f}\t${old}\trewritten`); // It can mean both, so a person must read it.
    if ([neu, beside(f, neu)].some((p) => !p.startsWith('../') && fs.existsSync(at(p)))) return;
    if (was.has(old) || inFolder(f, old)) gone.push(`${f}: ${neu}, before: ${old}`); else missing.add(`${f}\t${neu}`);
  };
  const rewrite = (group) => {
    const n = new Map(); const add = (f, k) => n.set(f, (n.get(f) ?? 0) + k);
    const edit = (f, fn) => {
      const raw = fs.readFileSync(regular(at(f))); const old = decode(raw);
      if (old === null) { if (!raw.includes(0)) notText.add(f); return; }
      const neu = fn(old, () => add(f, 1)); if (neu !== old) put(f, neu);
    };
    if (RULES[group].length) for (const f of tracked()) if (!FROZEN.test(f)) edit(f, (t, hit) => t.split('\n').map((l) => {
      if (/[├└│]/.test(l) || (f.endsWith(PLAN_MD) && PLAN_HISTORY.test(l))) return l;
      for (const [r, to] of RULES[group]) l = l.replace(r, (...a) => {
        const m = a[0]; const rest = l.slice(a.at(-2) + m.length); const old = pathOf(m + rest); readable(f, l.slice(0, a.at(-2)), m + rest);
        if (inFolder(f, old)) { kept.add(`${f}\t${old}\tkept`); return m; } // For example `templates/task-brief.md` in tooling/agents/README.md.
        hit(); lead(f, old, pathOf(to + rest)); return to;
      });
      return l;
    }).join('\n'));
    // R&D text keeps its wording; only full paths of R&D files that it cites are updated.
    if (group === 'research') for (const f of tracked().filter((x) => /^docs\/research\/(AK-|RD-)/.test(x))) edit(f, (t, hit) => t.replace(/docs\/rd\/(research\/)?(?=(AK-CORE-RD|RD-R\d)[\w.-]*\.md)/g, (...a) => {
      const rest = t.slice(a.at(-2) + a[0].length); readable(f, t.slice(0, a.at(-2)), a[0] + rest); hit(); lead(f, pathOf(a[0] + rest), pathOf(`docs/research/${rest}`)); return 'docs/research/';
    }));
    for (const [f, a, b] of EXACT[group] ?? []) {
      const t = read(f).split(a); if (t.length < 2) throw new Error(`${f}: not found: ${a}`); put(f, t.join(b)); add(f, t.length - 1);
      // The path in the replacement, if it is written out; the two rows of `templates` build theirs from a variable.
      // Each place is read with the text in front of it, so `child/../../schemas/` is refused. The default of a shell variable (`"${X:-`) is
      // the one beginning that only an exact row may have.
      const p = /(\.\.\/)*(agent-kit|docs\/spec)\/.*/s.exec(b)?.[0]; if (p) t.slice(1).forEach((rest, i) => {
        let before = t.slice(0, i + 1).join(b) + b.slice(0, b.length - p.length); if (b.startsWith(':-')) before = before.replace(/"?\$\{\w+:-$/, '');
        const neu = pathOf(p + rest); readable(f, before, p + rest); lead(f, neu.replace(/(agent-kit|docs\/spec)\//, ''), neu);
      });
    }
    if (unread.size) throw new Error(`a path with a character before or after it that the check cannot read: ${[...unread].join('; ')}`);
    if (gone.length) throw new Error(`rewritten to a path that does not exist: ${gone.join('; ')}`);
    for (const [f, k] of n) changes.push([group, f, String(k)]);
    return [...n.keys()];
  };

  // 1. The text edits, then each group of moves with its references.
  let extra = [];
  for (const input of [...crDiffs(), textPatch()]) { for (const p of patched(dir, input)) { changes.push(['text', p.file, `+${p.add} -${p.del}`]); extra.push([p.file, TEXT_FILES.includes(`*${p.file}`) ? 'A' : 'M']); } gitIn(dir, input, 'apply', '-'); }
  for (const g of Object.keys(GROUPS)) {
    const mine = moves.filter((x) => x.group === g);
    for (const m of mine) {
      fs.mkdirSync(path.dirname(at(m.to)), { recursive: true }); git(dir, 'mv', m.from, m.to);
      // `git mv` leaves an empty folder. Git does not store it, but the reference checker would count it as a target that exists.
      for (let d = path.posix.dirname(m.from); d !== '.'; d = path.posix.dirname(d)) try { fs.rmdirSync(at(d)); } catch (e) { if (e.code !== 'ENOTEMPTY') throw e; break; }
    }
    const ops = new Map([...extra, ...rewrite(g).map((f) => [f, 'M'])].concat(mine.flatMap((m) => [[m.from, 'D'], [m.to, m.from]]))); extra = []; // A move wins over an edit of the same file.
    if (g === 'agent-kit' || g === 'spec') generate(ops);
    commit(`docs(structure): move group ${g} (CR-029)`, ops);
  }
  // 2. Split.
  const pieces = cut(read(INDEX)); let index = pieces[0].text;
  if (pieces.length !== parts.length || pieces.some((p, i) => p.title !== parts[i].title)) throw new Error('the headings of AK-CORE.md differ from the split map');
  for (const p of parts.slice(1)) index = swap(index, `](#${slug(p.title)})`, `](${link(p)})`);
  fs.mkdirSync(at('docs/spec/core'));
  parts.slice(1).forEach((p, i) => fs.writeFileSync(at(p.file), pieces[i + 1].text, { flag: 'wx' }));
  put(INDEX, index);
  commit('docs(structure): split AK-CORE.md by Part (CR-029)', new Map(parts.map((p, i) => [p.file, i ? 'A' : 'M'])));

  // 3. Proof, read from the commits.
  const show = (rev, f) => git(dir, 'show', `${rev}:${f}`);
  // The final tree holds exactly the old files, the targets in place of the sources, the Parts and the new files, with their modes.
  const exp = tree(base); for (const m of moves) { exp.set(m.to, exp.get(m.from)); exp.delete(m.from); }
  for (const f of [...parts.slice(1).map((p) => p.file), ...TEXT_FILES.filter((f) => f.startsWith('*')).map((f) => f.slice(1))]) exp.set(f, '100644');
  const list = (m) => [...m].map((e) => e.join(' ')).sort().join('\n'); if (list(exp) !== list(tree('HEAD'))) throw new Error('the final tree does not hold exactly the expected files');
  if (guarded('HEAD') !== guardedBefore) throw new Error('a protected path changed');
  if (join((f) => show('HEAD', f)) !== show('HEAD~1', INDEX)) throw new Error('join differs from AK-CORE.md before the split');
  if (tree('HEAD').has(WHOLE)) throw new Error(`${WHOLE} is still in the root`);
  const refs = spawnSync(process.execPath, [CHECKER], { cwd: dir, maxBuffer: 1 << 28 });
  if (refs.status !== 0) throw new Error(`broken links in the result, or the reference checker failed: ${String(refs.stdout).split('\n').filter((l) => l.startsWith('BROKEN-LINK')).join('; ') || refs.signal || String(refs.stderr).slice(0, 300)}`);
  if (loose().length) throw new Error(`unexpected change by the reference checker: ${loose().join(', ')}`);
  for (const m of moves.filter((x) => x.group === 'spec' && x.to !== INDEX)) if (show(base, m.from).split('\n').length !== show('HEAD', m.to).split('\n').length) throw new Error(`line numbers shifted: ${m.to}`);
  // The rules skip a path behind a slash, a hyphen or a letter, because most of these lead somewhere else (.claude/skills/).
  // The forms that can mean the root are refused: ak-core/, ./, the default of a shell variable (:-) and \n or \t in a script, also
  // several of them in a row (`${X:-./`). The complete name is compared, without punctuation at its end: readme.md.backup is another file.
  const isOld = (p) => /^(prompts|schemas|catalogs|markets|skills|templates|docs\/rd)\//.test(p) || p.replace(/[._-]+$/, '') === 'readme.md';
  const HIDDEN = /(?:(?<![\w.-])ak-core\/|(?<![\w./-])\.\/|:-|\\[nt])(?:\.\/|ak-core\/)*([\w./-]+)/g;
  const hidden = tracked().filter((f) => !FROZEN.test(f)).flatMap((f) => [...(decode(fs.readFileSync(at(f))) ?? '').matchAll(HIDDEN)].filter((m) => isOld(m[1])).map((m) => `${f}: ${m[0].slice(0, 80)}`));
  if (hidden.length) throw new Error(`old path that the rule does not reach: ${hidden.join('; ')}`);
  const summary = `moved ${moves.length}; protected paths unchanged: ${guardedBefore.split('\n').length}; join equals AK-CORE.md of the commit before the split; no AK-CORE.md in the root; 0 broken links; line counts of the seven other documents unchanged`;
  for (const f of notText) console.log(`not valid UTF-8, left as it is: ${f}`);
  // The lists are recorded and compared in the same way. The summary comes last: before the comparison the run has not passed. A path that leads nowhere is never only counted.
  const lists = [['CR-029-changes.tsv', ['group', 'file', 'replacements'], changes], ['CR-029-missing-paths.tsv', ['file', 'path'], [...missing].sort().map((l) => l.split('\t'))],
    ['CR-029-kept-paths.tsv', ['file', 'path', 'treatment'], [...kept].sort().map((l) => l.split('\t'))]];
  for (const [f, head, rows] of lists) console.log([`# ${f}`, ...[head, ...rows].map((r) => r.join('\t'))].join('\n'));
  const all = lists.map(([f]) => f).join(', ');
  if (record) { replace(lists.map(([f, head, rows]) => [f, table(head, rows)])); console.log(`${summary}\nrecorded: ${all}`); return; }
  const diff = lists.flatMap(([f, , rows]) => {
    const got = rows.map((r) => r.join('\t')); const want = tsv(f).map((r) => r.join('\t'));
    const d = [...got.filter((l) => !want.includes(l)).map((l) => `+ ${l}`), ...want.filter((l) => !got.includes(l)).map((l) => `- ${l}`)];
    return d.length ? [`the result differs from ${f} (review, then --record):`, ...d] : [];
  });
  if (diff.length) throw new Error(diff.join('\n'));
  console.log(`${summary}\nthe result equals ${all}`);
};

const refresh = (dir) => {
  const bad = preflight(dir, { base: false }); if (bad.length) refuse(bad);
  const rows = cut(text(path.join(dir, WHOLE))).map((p, i) => [p.first, p.last, parts[i].file, p.title]);
  // The table of 2.4 repeats the split map for the reader. Every row must be found once, by its file, before anything is written.
  let cr = text(CR);
  for (const [a, b, f] of rows) {
    const row = new RegExp(`^\\| \\d+–\\d+ (?=\\| \`${f.replaceAll('.', '\\.')}\` \\|)`, 'gm');
    if (cr.match(row)?.length !== 1) refuse([`no row, or two, in the table of 2.4: ${f}`]);
    cr = cr.replace(row, `| ${a}–${b} `);
  }
  replace([['CR-029-split-map.tsv', table(['first line', 'last line', 'file', 'title'], rows)], ['CR-029-base.tsv', table(['path', 'blob'], blobs(dir))], [path.basename(CR), cr]]);
  console.log('written: CR-029-split-map.tsv, CR-029-base.tsv, the line ranges in 2.4 of the change request');
};

const [cmd, arg, flag] = process.argv.slice(2);
try {
  const dir = cmd === 'check' || cmd === 'refresh' ? fs.realpathSync(arg ?? repo) : arg && fs.realpathSync(arg);
  if (cmd === 'check') { const bad = preflight(dir); if (bad.length) refuse(bad); console.log('OK'); }
  else if (cmd === 'refresh') refresh(dir);
  else if (cmd === 'diff') {
    if (crDiffs().length !== 1) throw new Error(`${crDiffs().length} diff blocks in the change request, 1 expected`);
    if (dir) {
      // The conditions of `check`: a patch, a plain edit, AK-CORE.md alone, and it applies here.
      const neu = text(dir); const no = (m) => { throw new Error(`not usable as the diff of 2.6: ${arg}: ${m}`); };
      const odd = oddHeader(neu); if (odd) no(`not a plain edit: ${odd}`);
      const run = (...a) => { const r = spawnSync('git', ['-C', repo, 'apply', ...a, '-'], { input: neu }); if (r.status !== 0) no(String(r.stderr || r.error || r.signal).trim().split('\n')[0]); };
      run('--numstat'); const list = patched(repo, neu).map((p) => p.file).join(); if (list !== WHOLE) no(`it changes ${list}, not ${WHOLE} alone`);
      regular(path.join(repo, WHOLE)); run('--check');
      const cr = text(CR).replace(DIFF, (m, fence) => `${fence}diff\n${neu}${fence}`);
      if ([...cr.matchAll(DIFF)].map((m) => m[2]).join() !== neu) no('no line end at its end, or a code fence in it');
      replace([[path.basename(CR), cr]]);
    } else process.stdout.write(crDiffs()[0]);
  }
  else if (cmd === 'join' && dir) {
    if (fs.lstatSync(path.join(dir, WHOLE), { throwIfNoEntry: false })) throw new Error(`${WHOLE} is in the root: the index is ${INDEX}, and no second copy may exist`);
    process.stdout.write(join((f) => text(path.join(dir, f))));
  }
  else if (cmd === 'apply' && dir && (!flag || flag === '--record')) apply(dir, flag === '--record');
  else { console.error('usage: CR-029-tool.mjs check [<repo>] | apply <clone> [--record] | join <root> | diff [<file>] | refresh [<repo>]'); process.exitCode = 2; }
} catch (e) {
  console.error(`FAIL ${e.message}`);
  if (started) console.error(`The run had started and did not finish. Its clone is not usable: delete this clone and start again from a new one: ${fs.realpathSync(arg)}. ${source}`);
  else if (cmd === 'refresh' || (cmd === 'diff' && arg)) console.error(source);
  process.exitCode = 1;
}
