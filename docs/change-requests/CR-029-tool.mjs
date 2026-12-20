#!/usr/bin/env node
// Checks and applies change request CR-029 (no dependencies; Node >= 22).
//   node docs/change-requests/CR-029-tool.mjs check          read-only: move map, split map, path lists
//   node docs/change-requests/CR-029-tool.mjs apply <clone>  moves, split and reference updates in <clone>, one commit per group
//   node docs/change-requests/CR-029-tool.mjs join <root>    prints AK-CORE.md joined from <root>/docs/spec/core/ (the Parts only)
// `apply` needs a clean tree. It refuses the repository that holds this script unless --in-place is given. It never touches
// the protected files; the owner applies CR-029-owner.patch. Before the owner's decision, use it on a throwaway clone only.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const here = path.dirname(new URL(import.meta.url).pathname);
const repo = path.resolve(here, '../..');
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { maxBuffer: 1 << 28 }).toString();
const tracked = (dir) => git(dir, 'ls-files', '-z').split('\0').filter(Boolean);
const tsv = (f) => fs.readFileSync(path.join(here, f), 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
const moves = tsv('CR-029-move-map.tsv').map(([from, to, group, reason]) => ({ from, to, group, reason }));
const parts = tsv('CR-029-split-map.tsv').map(([first, last, file, title]) => ({ first: +first, last: +last, file, title }));
const INDEX = 'AK-CORE.md';

// Cuts AK-CORE.md at its Part and Appendix headings. Each piece keeps its bytes except the last newline, so that
// pieces.join('\n') is the original text.
const cut = (text) => {
  const L = text.split('\n'); let fence = false; const at = [0];
  L.forEach((l, i) => { if (/^\s*(```|~~~)/.test(l)) fence = !fence; else if (!fence && /^# (Part|Appendix) /.test(l)) at.push(i); });
  return at.map((s, k) => ({ first: s + 1, last: at[k + 1] ?? L.length - 1, title: k ? L[s].slice(2) : 'Header and table of contents', text: L.slice(s, at[k + 1] ?? L.length).join('\n') }));
};
const slug = (h) => h.trim().toLowerCase().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
const fail = (m) => { console.error(`FAIL ${m}`); process.exitCode = 1; };

// Folders that move as a whole: every tracked file in them needs a row.
const WHOLE = ['docs/rd/', 'prompts/', 'schemas/'];

const check = () => {
  const files = new Set(tracked(repo)); const from = new Set(); const to = new Set();
  for (const m of moves) {
    if (!files.has(m.from)) fail(`not tracked: ${m.from}`);
    if (from.has(m.from)) fail(`two targets: ${m.from}`);
    if (to.has(m.to)) fail(`two files share the target: ${m.to}`);
    if (files.has(m.to)) fail(`target exists: ${m.to}`);
    if (/^(design\/ak-default|ai\/prep)\//.test(m.from)) fail(`must not move: ${m.from}`);
    if (!m.group || !m.reason) fail(`no group or reason: ${m.from}`);
    from.add(m.from); to.add(m.to);
  }
  for (const f of files) if (WHOLE.some((d) => f.startsWith(d)) && !from.has(f)) fail(`no row for: ${f}`);
  const text = fs.readFileSync(path.join(repo, INDEX), 'utf8'); const pieces = cut(text);
  if (pieces.map((p) => p.text).join('\n') !== text) fail('the pieces do not join to the original');
  if (pieces.length !== parts.length) fail(`${pieces.length} pieces, ${parts.length} rows`);
  pieces.forEach((p, i) => { const r = parts[i]; if (!r || r.first !== p.first || r.last !== p.last || r.title !== p.title) fail(`split map row ${i + 1} differs: ${p.first}-${p.last} ${p.title}`); });
  if (new Set(parts.map((p) => p.file)).size !== parts.length) fail('two pieces share a file');
  for (const p of pieces) if (p.last - p.first + 1 > 500 || Buffer.byteLength(p.text) > 40 * 1024) fail(`over 500 lines or 40 KB: ${p.title}`);
  for (const list of ['.github/CODEOWNERS', '.claude/hooks/protected-paths.conf', '.markdownlint-cli2.jsonc', '.gitignore', '.gitattributes', '.claude/settings.json']) {
    const body = fs.readFileSync(path.join(repo, list), 'utf8').split('\n').filter((l) => !/^\s*(#|\/\/)/.test(l)).join('\n');
    const hit = [...WHOLE, ...moves.map((m) => m.from)].filter((p) => body.includes(p.replace(/\/$/, '') + (p.endsWith('/') ? '/' : '')));
    if (hit.length) fail(`${list} lists moved paths: ${hit.join(', ')}`); else console.log(`path list without moved paths: ${list}`);
  }
  const n = {}; for (const m of moves) n[m.group] = (n[m.group] ?? 0) + 1;
  console.log(JSON.stringify({ moves: moves.length, groups: n, pieces: pieces.length, largestLines: Math.max(...pieces.map((p) => p.last - p.first + 1)) }));
  if (!process.exitCode) console.log('OK');
};

// Reference updates do not touch these files: records, protected files (owner patch), files that are installed as they are,
// and the new agent-kit/README.md, whose names are relative to its folder.
const FROZEN = /^(ai\/prep\/|ai\/reviews\/codex-|design\/ak-default\/|docs\/handoffs\/|docs\/change-requests\/(?!README\.md$)|docs\/(rd|research)\/(?!README\.md$)|CHANGELOG\.md$|LICENSE$|AGENTS\.md$|CLAUDE\.md$|\.claude\/(settings|hooks)|\.github\/|tooling\/claude\/global\/|tooling\/claude\/project\/README\.md$|tooling\/validators\/restructure-prep04\.sh$|agent-kit\/README\.md$)/;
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
// Exact replacements in single files, where the rules above do not reach.
const PROMPT_MD = 'AK-Core-Master-Prompt.md'; const PLAN_MD = 'AK-Core-Master-Implementation-Plan.md';
const EXACT = {
  'agent-kit': [
    ['tooling/agents/build-prompts.sh', 'mkdir -p prompts', 'mkdir -p agent-kit/prompts'],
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
    ['tooling/agents/build-prompts.sh', `SRC=${PROMPT_MD}`, `SRC=docs/spec/${PROMPT_MD}`],
    ['tooling/agents/run-unattended.sh', `(${PROMPT_MD} Part B)`, `(docs/spec/${PROMPT_MD} Part B)`],
    ['.claude/skills/ak/SKILL.md', `\`${PROMPT_MD}\``, `\`docs/spec/${PROMPT_MD}\``],
    ['.claude/skills/ak/SKILL.md', `\`${PLAN_MD}\``, `\`docs/spec/${PLAN_MD}\``],
    ['STATUS.md', `\`${PLAN_MD}\``, `\`docs/spec/${PLAN_MD}\``],
  ],
};

const apply = (dir, inPlace) => {
  if (fs.realpathSync(dir) === fs.realpathSync(repo) && !inPlace) throw new Error('refused: this is the repository that holds the script (use a clone, or --in-place after the decision)');
  if (git(dir, 'status', '--porcelain')) throw new Error('the tree is not clean');
  const at = (f) => path.join(dir, f);
  const commit = (msg) => { git(dir, 'add', '-A'); git(dir, 'commit', '-qm', msg); console.log(git(dir, 'log', '-1', '--format=%h %s', '--shortstat').trim().replace(/\n+/g, ' |')); };
  const rewrite = (group) => {
    let n = 0; const touched = new Set();
    for (const f of tracked(dir)) {
      if (FROZEN.test(f) || !(RULES[group] ?? []).length) continue;
      const old = fs.readFileSync(at(f), 'utf8'); if (old.includes('\0')) continue;
      const neu = old.split('\n').map((l) => {
        if (/[├└│]/.test(l) || (f.endsWith(PLAN_MD) && PLAN_HISTORY.test(l))) return l;
        for (const [r, to] of RULES[group]) l = l.replace(r, () => { n++; return to; });
        return l;
      }).join('\n');
      if (neu !== old) { fs.writeFileSync(at(f), neu); touched.add(f); }
    }
    // R&D text keeps its wording; only full paths of R&D files that it cites are updated.
    if (group === 'research') for (const f of tracked(dir).filter((x) => /^docs\/research\/(AK-|RD-)/.test(x))) {
      const old = fs.readFileSync(at(f), 'utf8'); const neu = old.replace(/docs\/rd\/(research\/)?(?=(AK-CORE-RD|RD-R\d)[\w.-]*\.md)/g, () => { n++; return 'docs/research/'; });
      if (neu !== old) { fs.writeFileSync(at(f), neu); touched.add(f); }
    }
    for (const [f, a, b] of EXACT[group] ?? []) {
      const t = fs.readFileSync(at(f), 'utf8'); const k = t.split(a).length - 1; if (!k) throw new Error(`${f}: not found: ${a}`);
      fs.writeFileSync(at(f), t.replaceAll(a, b)); n += k; touched.add(f);
    }
    console.log(`${group}: ${n} references in ${touched.size} files`);
  };
  const move = (group) => { for (const m of moves.filter((x) => x.group === group)) { fs.mkdirSync(path.dirname(at(m.to)), { recursive: true }); git(dir, 'mv', m.from, m.to); } };

  // 1. Text of the layout: the diff in the change request and CR-029-text.patch, then the entry file.
  const cr = fs.readFileSync(path.join(here, 'CR-029-repository-structure.md'), 'utf8');
  const blocks = [...cr.matchAll(/^(`{3,})diff\n([\s\S]*?)^\1$/gm)].map((m) => m[2]);
  if (!blocks.length) throw new Error('no diff in the change request');
  for (const input of [...blocks, fs.readFileSync(path.join(here, 'CR-029-text.patch'))]) execFileSync('git', ['-C', dir, 'apply', '-'], { input });
  for (const g of ['entry', 'agent-kit', 'templates', 'research', 'spec']) {
    move(g); rewrite(g);
    if (g === 'agent-kit' || g === 'spec') execFileSync('bash', ['tooling/agents/build-prompts.sh'], { cwd: dir });
    commit(`docs(structure): move group ${g} (CR-029)`);
  }
  // 2. Split. The pieces are written and compared before any link changes.
  const text = fs.readFileSync(at(INDEX), 'utf8'); const pieces = cut(text);
  if (pieces.length !== parts.length || pieces.some((p, i) => p.title !== parts[i].title)) throw new Error('the headings of AK-CORE.md differ from the split map');
  pieces.forEach((p, i) => { fs.mkdirSync(path.dirname(at(parts[i].file)), { recursive: true }); fs.writeFileSync(at(parts[i].file), p.text); });
  if (parts.map((p) => fs.readFileSync(at(p.file), 'utf8')).join('\n') !== text) throw new Error('the files do not join to the original');
  console.log('split: the files joined in order equal AK-CORE.md of the commit before');
  let index = fs.readFileSync(at(INDEX), 'utf8');
  for (const p of parts.slice(1)) { const a = `](#${slug(p.title)})`; if (!index.includes(a)) throw new Error(`no entry in the table of contents: ${p.title}`); index = index.replace(a, `](${p.file})`); }
  fs.writeFileSync(at(INDEX), index);
  commit('docs(structure): split AK-CORE.md by Part (CR-029)');
};

const [cmd, dir, flag] = process.argv.slice(2);
if (cmd === 'check') check();
else if (cmd === 'apply' && dir) apply(path.resolve(dir), flag === '--in-place');
else if (cmd === 'join' && dir) process.stdout.write(parts.slice(1).map((p) => fs.readFileSync(path.join(dir, p.file), 'utf8')).join('\n'));
else { console.error('usage: CR-029-tool.mjs check | apply <clone> | join <root>'); process.exitCode = 2; }
