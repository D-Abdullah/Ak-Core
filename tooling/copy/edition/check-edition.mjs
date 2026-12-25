#!/usr/bin/env node
// Checks the project edition of the agent files (no dependencies; Node >= 22): the files that take the place of the
// AK-Core ones in a private copy. It reads map.json and files/ and fails on an AK-Core-only rule, a link that leaves
// the copy, a reliance on protected branches, a long AGENTS.md, a lost core rule or a shorter list of protected paths.
// It does not judge the wording, and it finds rules by their words only: a rule told in other words passes.
// Usage: node tooling/copy/edition/check-edition.mjs [--dir <edition folder>] [--base-conf <protected-paths.conf>]
// Exit codes: 0 = clean; 1 = findings; 2 = usage error or a file that cannot be read.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
let dir = here;
let baseConf = path.join(here, '../../../.claude/hooks/protected-paths.conf');
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) dir = path.resolve(args[++i]);
  else if (args[i] === '--base-conf' && args[i + 1]) baseConf = path.resolve(args[++i]);
  else { console.error(`unknown argument: ${args[i]}`); process.exit(2); }
}

const MAX_AGENTS_LINES = 120;
const CONF = '.claude/hooks/protected-paths.conf';
const REQUIRED_TARGETS = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'STATUS.md', 'LICENSE', 'ai/HANDOFF.md', CONF,
  '.githooks/pre-push', ...['apps/api', 'apps/web', 'design', 'docs'].flatMap((a) => [`${a}/AGENTS.md`, `${a}/CLAUDE.md`])];
// Files of the copy that another tool writes; the edition may link to them.
const OUTSIDE_EDITION = ['docs/README.md', 'docs/15-plan/README.md'];
const ALLOWED_HOSTS = ['docs.github.com'];

const AK_CORE_ONLY = [
  ['AK stage', /\bAK[0-9]\b/],
  ['ak command', /\bak (approve|gate|evidence)\b/],
  ['gate name', /\bAK-(SPEC|1\.0)\b|\b(DATA_FROZEN|BACKEND_REVIEWED|DESIGN_APPROVED)\b/],
  ['public repository', /repository is public|public repository/i],
  ['ban on project names', /no client (names?|data)|project-agnostic|market-neutral/i],
  ['backend before design', /backend and data first|design (track )?starts (only )?after/i],
  ['AK-Core record', /\b(CR|PD)-\d{2,}\b|\bMP-ORCH\b|(?<![\w-])AK-CORE\.md|docs\/(spec|change-requests)\/|ai\/(prep|waves)\//],
];
// Each core rule must stay in the root AGENTS.md of the copy.
const CORE_RULES = [
  ['lanes', /pick a lane/i],
  ['review by another', /reviewer that did not write it/i],
  ['two reviewers for high risk', /high risk gets two/i],
  ['secrets', /never read or edit `\.env\*`/i],
  ['production', /no agent changes production/i],
  ['no push to main', /no push to `main`/i],
  ['mock data first', /show them with mock data/i],
  ['ask, never assume', /never assumed/i],
  ['generated files', /do not read generated files/i],
  ['changes list', /CHANGES-FROM-AK-CORE\.md/],
];
const PROTECTION = /protected[ -]branch|branch[ -]protection|\bmain\b[^.]{0,20}\bis protected\b|protected `?main\b|required (status )?checks?\b|required reviews?\b/i;
// A line may name the protection only to say that it is not there.
const SAYS_ABSENT = /\b(no protected branches|no branch protection|never rely|do not rely|nothing here relies)\b/i;

const findings = [];
const bad = (where, what) => findings.push(`${where}: ${what}`);
const read = (p) => {
  try { return fs.readFileSync(p, 'utf8'); } catch (e) { console.error(`check-edition: cannot read ${p}: ${e.code}`); process.exit(2); }
};

const entries = JSON.parse(read(path.join(dir, 'map.json'))).files;
const filesDir = path.join(dir, 'files');
const stored = fs.readdirSync(filesDir, { recursive: true, withFileTypes: true })
  .filter((e) => !e.isDirectory())
  .map((e) => path.relative(filesDir, path.join(e.parentPath, e.name)).split(path.sep).join('/'));
for (const s of stored) if (!entries.some((e) => e.source === s)) bad(`files/${s}`, 'not listed in map.json');
const targets = new Map();
for (const { source, target, executable } of entries) {
  if (target.startsWith('/') || target.split('/').includes('..')) { bad('map.json', `target outside the copy: ${target}`); continue; }
  if (targets.has(target)) bad('map.json', `target listed twice: ${target}`);
  if (!stored.includes(source)) { bad('map.json', `missing file: files/${source}`); continue; }
  if (executable && !(fs.statSync(path.join(filesDir, source)).mode & 0o111)) bad(target, 'must be executable');
  targets.set(target, read(path.join(filesDir, source)));
}
for (const t of REQUIRED_TARGETS) if (!targets.has(t)) bad('map.json', `required file missing: ${t}`);

const slug = (h) => h.trim().toLowerCase().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
const checkLink = (from, href) => {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
    let host = '';
    try { host = new URL(href).host; } catch { /* reported below */ }
    if (!href.startsWith('https://') || !ALLOWED_HOSTS.includes(host)) bad(from, `link leaves the copy: ${href}`);
    return;
  }
  const [file, anchor] = href.split('#');
  const to = file ? path.posix.normalize(path.posix.join(path.posix.dirname(from), file)) : from;
  if (file.startsWith('/') || to === '..' || to.startsWith('../')) { bad(from, `link leaves the copy: ${href}`); return; }
  if (!targets.has(to)) {
    if (!OUTSIDE_EDITION.includes(to)) bad(from, `link to a file that the copy does not get: ${href}`);
    return;
  }
  const hasHeading = () => targets.get(to).split('\n').some((l) => /^#+ /.test(l) && slug(l.replace(/^#+ /, '')) === anchor);
  if (anchor && !hasHeading()) bad(from, `no such heading: ${href}`);
};

// Markdown links, reference definitions, angle links and the @imports of CLAUDE.md files.
const LINKS = /\]\(\s*<?([^)\s>]+)|^\s*\[[^\]]+\]:\s*(\S+)|<(https?:[^>\s]+)>|^@(\S+)/g;
for (const [target, text] of targets) {
  text.split('\n').forEach((line, i) => {
    const at = `${target}:${i + 1}`;
    for (const [name, re] of AK_CORE_ONLY) if (re.test(line)) bad(at, `AK-Core-only rule (${name})`);
    if (PROTECTION.test(line) && !SAYS_ABSENT.test(line)) bad(at, 'relies on protected branches');
    if (/(^|[\s(`"'])(\/home\/|\/Users\/|~\/projects\/|[A-Z]:\\)/.test(line)) bad(at, 'path on one computer');
    for (const m of line.matchAll(LINKS)) checkLink(target, m[1] ?? m[2] ?? m[3] ?? m[4]);
  });
}

const agents = targets.get('AGENTS.md') ?? '';
const length = agents.replace(/\n$/, '').split('\n').length;
if (length > MAX_AGENTS_LINES) bad('AGENTS.md', `${length} lines, at most ${MAX_AGENTS_LINES}`);
for (const [name, re] of CORE_RULES) if (!re.test(agents)) bad('AGENTS.md', `core rule missing: ${name}`);

for (const t of ['README.md', 'STATUS.md', 'LICENSE']) if (!targets.get(t)?.includes('[[FILL:')) bad(t, 'no marked place');
if (/all rights reserved|permission|warranty|liable|\bMIT\b|is granted/i.test(targets.get('LICENSE') ?? '')) bad('LICENSE', 'holds legal terms');
if (!/check the github plan: private repositories on the free plan have no protected branches/i.test(targets.get('README.md') ?? '')) {
  bad('README.md', 'the first-day list does not say to check the GitHub plan');
}

// The list of the copy may add protected paths, never drop one, so that the guards stay as strong as they are.
const rules = (text) => text.split('\n').filter((l) => l && !l.startsWith('#'));
const own = new Set(rules(targets.get(CONF) ?? ''));
for (const r of rules(read(baseConf))) if (!own.has(r)) bad(CONF, `protected path dropped: ${r}`);

for (const f of findings) console.error(f);
console.log(JSON.stringify({ check: 'edition', files: targets.size, agentsLines: length, findings: findings.length }));
process.exit(findings.length ? 1 : 0);
