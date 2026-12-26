#!/usr/bin/env node
// AK-Core reference checker (no dependencies; Node >= 22).
// Scans Markdown files and reports:
//   1. Markdown links [text](target#anchor): target file must exist; anchor must match a heading slug.
//   2. Requirement and decision IDs: where each ID is defined (table first cell, heading, bold list label)
//      and where it is referenced; references to IDs defined nowhere are "unresolved".
//   3. Backticked repository paths (`docs/...`, `tooling/...`): reported as existing or missing
//      (informational — many are PLANNED paths in the specification).
// Files and folders that Git ignores are skipped; outside a Git repository every folder is read.
// Usage: node tooling/validators/check-references.mjs [--root <dir>] [--json <out.json>] [--strict-ids]
//        [--exclude <glob-prefix>]...
// Exit codes: 0 = no broken links (and, with --strict-ids, no unresolved IDs); 1 = failures; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let root = process.cwd(); let jsonOut = null; let strictIds = false;
const excludes = ['.git/', 'node_modules/', '.remember/', 'ai/prep/briefs/', 'ai/prep/research/', 'ai/prep/reviews/', 'ai/prep/evidence/'];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--root') root = path.resolve(args[++i]);
  else if (a === '--json') jsonOut = args[++i];
  else if (a === '--strict-ids') strictIds = true;
  else if (a === '--exclude') excludes.push(args[++i]);
  else if (a === '-h' || a === '--help') { console.log(fs.readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 12).join('\n')); process.exit(0); }
  else { console.error(`unknown argument: ${a}`); process.exit(2); }
}

// What Git ignores, relative to the root; a folder ends with "/". When Git cannot answer, nothing is skipped.
// GIT_* variables of a hook would point Git at another repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const asked = spawnSync('git', ['ls-files', '-z', '--others', '--ignored', '--exclude-standard', '--directory'], { cwd: root, env, encoding: 'utf8', maxBuffer: 1 << 28 });
const ignored = new Set(asked.status === 0 ? asked.stdout.split('\0') : []);

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    const rel = path.relative(root, abs).split(path.sep).join('/') + (e.isDirectory() ? '/' : '');
    if (ignored.has(rel) || excludes.some((x) => rel.startsWith(x))) continue;
    if (e.isDirectory()) walk(abs, out);
    else if (e.name.endsWith('.md')) out.push(rel);
  }
  return out;
};
const files = walk(root).sort();
// A link to something that Git ignores works on this computer only.
const isIgnored = (rel) => ignored.has(rel) || rel.split('/').some((_, i, parts) => ignored.has(`${parts.slice(0, i + 1).join('/')}/`));

// GitHub-style heading slug.
const slug = (h) => h.trim().toLowerCase()
  .replace(/<[^>]+>/g, '').replace(/[`*_~]/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
const anchorsCache = new Map();
const anchorsOf = (rel) => {
  if (anchorsCache.has(rel)) return anchorsCache.get(rel);
  const set = new Set(); const seen = new Map();
  let inFence = false;
  for (const line of fs.readFileSync(path.join(root, rel), 'utf8').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
    if (m) { let s = slug(m[1]); const n = seen.get(s) ?? 0; seen.set(s, n + 1); if (n) s = `${s}-${n}`; set.add(s); }
    for (const a of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) set.add(a[1]);
  }
  anchorsCache.set(rel, set); return set;
};

const ID_PATTERNS = [
  ['FR', /\bFR-\d{3}\b/g], ['NFR', /\bNFR-\d{2,3}\b/g], ['ACC', /\bACC-\d{2,3}\b/g], ['DR', /\bDR-\d{2}\b/g],
  ['IR', /\bIR-\d{2}\b/g], ['SEC', /\bSEC-\d{2}\b/g], ['AIS', /\bAIS-\d{2}\b/g], ['BR', /\bBR-\d{2}\b/g],
  ['BG', /\bBG-\d{2}\b/g], ['STK', /\bSTK-\d{2}\b/g], ['CON', /\bCON-\d{2}\b/g], ['AS', /\bAS-\d{2}\b/g],
  ['RK', /\bRK-\d{2}\b/g], ['PER', /\bPER-\d{2}\b/g], ['JRN', /\bJRN-\d{2}\b/g], ['CAP', /\bCAP-\d{2}\b/g],
  ['FEAT', /\bFEAT-\d{2}\b/g], ['UX', /\bUX-\d{2}\b/g], ['PAC', /\bPAC-\d{2}\b/g], ['OQ', /\bOQ-\d{2}\b/g],
  ['ADR', /\bADR-\d{4}\b/g], ['TR', /\bTR-\d{2}\b/g], ['TASK', /\bT\d{1,2}\.\d{1,2}\b/g], ['K', /\bK(?:0[1-9]|[12]\d|30)\b/g],
  ['PROMPT', /\bP(?:[0-3]\d|4[0-4])\b/g], ['DS', /\bDS-\d{2}\b/g], ['CFDS', /\bCF-DS-\d{2}\b/g],
  ['GAP', /\bGAP-\d{3}\b/g], ['CR', /\bCR-\d{3}\b/g],
];
const defs = new Map(); const refs = []; const links = []; const paths = [];
const addDef = (id, loc) => { if (!defs.has(id)) defs.set(id, []); defs.get(id).push(loc); };

for (const rel of files) {
  const lines = fs.readFileSync(path.join(root, rel), 'utf8').split('\n');
  let inFence = false; let inExample = false;
  lines.forEach((line, i) => {
    const loc = `${rel}:${i + 1}`;
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; inExample = inFence && /^\s*(```|~~~)\S*\s+example\b/.test(line); return; }
    // Definition sites: first table cell, heading start, or bold label at list/line start.
    const defCell = line.match(/^\|\s*\**([A-Z][A-Z0-9.-]+)\**\s*\|/);
    const defHead = line.match(/^#{1,6}\s+\**([A-Z][A-Z0-9.-]+)\**[\s:—-]/);
    const defBold = line.match(/^\s*(?:[-*]\s+)?\*\*([A-Z][A-Z0-9.-]+)[\s*:]/);
    const defId = (defCell ?? defHead ?? defBold)?.[1];
    // Inline definitions inside a table cell or list: "| FEAT-17 core modules …; FEAT-18 gated modules …".
    const inlineDefs = new Set([...line.matchAll(/(?:^|\|\s*|;\s*)([A-Z]+-\d{2,4})\s+[^\s|,;)]/g)].map((m) => m[1]));
    for (const [kind, re] of ID_PATTERNS) {
      for (const m of line.matchAll(re)) {
        if (m[0] === defId || (kind === 'FEAT' && inlineDefs.has(m[0]))) addDef(m[0], loc); else refs.push({ id: m[0], kind, loc, ...(inExample ? { example: true } : {}) });
      }
    }
    if (inFence) return;
    for (const m of line.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = m[1];
      if (/^[a-z]+:/i.test(target) || target.startsWith('mailto:')) continue;
      const [p, anchor] = target.split('#');
      const file = p ? path.posix.normalize(path.posix.join(path.posix.dirname(rel), decodeURI(p))) : rel;
      const exists = fs.existsSync(path.join(root, file));
      let ok = exists; let reason = exists ? '' : 'missing file';
      if (ok && anchor && file.endsWith('.md') && !anchorsOf(file).has(anchor)) { ok = false; reason = 'missing anchor'; }
      if (ok && isIgnored(file)) { ok = false; reason = 'Git ignores the target: broken in every other copy'; }
      links.push({ loc, target, file, anchor: anchor ?? null, ok, reason });
    }
    for (const m of line.matchAll(/`((?:\.?[A-Za-z0-9_-]+\/)+[A-Za-z0-9_.*<>{}-]*)`/g)) {
      const p = m[1];
      if (/[<>{}*]/.test(p) || p.startsWith('~') || p.startsWith('/')) continue;
      paths.push({ loc, path: p, exists: fs.existsSync(path.join(root, p)) });
    }
  });
}

const unresolved = refs.filter((r) => !r.example && !defs.has(r.id));
const brokenLinks = links.filter((l) => !l.ok);
const graph = {
  generatedAt: new Date().toISOString(), root: '.', files,
  summary: {
    files: files.length, links: links.length, brokenLinks: brokenLinks.length,
    idsDefined: defs.size, idReferences: refs.length, unresolvedIdReferences: unresolved.length,
    exampleReferencesExempted: refs.filter((r) => r.example).length,
    unresolvedIds: [...new Set(unresolved.map((r) => r.id))].length,
    backtickPaths: paths.length, backtickPathsMissing: paths.filter((p) => !p.exists).length,
  },
  definitions: Object.fromEntries([...defs.entries()].sort()),
  references: refs, links, backtickPaths: paths,
};
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(graph, null, 1) + '\n');
console.log(JSON.stringify(graph.summary));
for (const l of brokenLinks) console.log(`BROKEN-LINK ${l.loc} -> ${l.target} (${l.reason})`);
if (strictIds) for (const r of unresolved) console.log(`UNRESOLVED-ID ${r.loc} ${r.id}`);
process.exit(brokenLinks.length || (strictIds && unresolved.length) ? 1 : 0);
