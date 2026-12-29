#!/usr/bin/env node
// Checks the project edition of the agent files (no dependencies; Node >= 22): the files that take the place of the
// AK-Core ones in a private copy. It reads map.json and files/ and fails on an AK-Core-only rule, a link that leaves
// the copy, a reliance on protected branches, a long AGENTS.md, a lost core rule, a name in backticks that nobody
// delivers, a shorter list of protected paths or ignore rules, and a path that the document tree delivers too.
// What it cannot see: it finds rules by their words only. A rule that is taken back or reversed in other words passes,
// as long as the required words stay, and so does an AK-Core rule that is told in other words.
// Usage: node tooling/copy/edition/check-edition.mjs [--dir <edition folder>] [--base-conf <protected-paths.conf>]
//        [--base-ignore <.gitignore>] [--tree <document tree of the copy>]
// Exit codes: 0 = clean; 1 = findings; 2 = usage error or a file that cannot be read.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROCESS_TEXT } from './process-text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
let dir = here;
let baseConf = path.join(here, '../../../.claude/hooks/protected-paths.conf');
let baseIgnore = path.join(here, '../../../.gitignore');
let tree;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) dir = path.resolve(args[++i]);
  else if (args[i] === '--base-conf' && args[i + 1]) baseConf = path.resolve(args[++i]);
  else if (args[i] === '--base-ignore' && args[i + 1]) baseIgnore = path.resolve(args[++i]);
  else if (args[i] === '--tree' && args[i + 1]) tree = path.resolve(args[++i]);
  else { console.error(`unknown argument: ${args[i]}`); process.exit(2); }
}

const MAX_AGENTS_LINES = 120;
const CONF = '.claude/hooks/protected-paths.conf';
const AREAS = ['apps/api', 'apps/web', 'design', 'docs'];
const REQUIRED_TARGETS = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'STATUS.md', 'LICENSE', 'ai/HANDOFF.md', CONF, '.gitignore',
  '.githooks/pre-push', ...['session-start', 'stop-progress', 'checkpoint'].map((h) => `.claude/hooks/${h}.sh`),
  ...AREAS.flatMap((a) => [`${a}/AGENTS.md`, `${a}/CLAUDE.md`])];
// What the copy gets from other tasks, by the task that delivers it. A name ending in "/" stands for all below it.
const DELIVERED = {
  'scripts/report/': 'T4.14',
  'docs/README.md': 'T4.11', 'docs/15-plan/': 'T4.11', 'scripts/docs/': 'T4.11', 'apps/': 'T4.11', 'libs/': 'T4.11',
  'design/ak-default/': 'T4.7', 'tooling/agents/': 'T4.7', 'tooling/validators/': 'T4.7', '.claude/hooks/tests/test-hooks.sh': 'T4.7',
  'docs/standards/13-code.md': 'T4.7', 'tooling/code-rules/check.mjs': 'T4.7', 'scripts/plan/person.mjs': 'T4.14',
  'docs/00-ak-core/LICENSE-AK-Core.txt': 'manifest.json', '.agents/skills/': 'manifest.json',
};
// Words in backticks that name no file of the repository: branch names, labels, tool words, paths inside a folder
// that the same line names, and commands of common tools.
const PLAIN = new Set([
  'main', 'master', 'jq', '.env*', '@latest', 'codex exec', 'AskUserQuestion', 'PLANNED', 'IMPLEMENTED', 'VERIFIED', 'APPROVED',
  'NOT RUN', 'node_modules/', 'agent/<agent>/<task-id>', '.scratch/<person>/', '.scratch/_tmp/', '.claude/hooks/', '.githooks/',
  'DECISIONS.md', 'components/', 'exports/', 'tokens.css', 'tokens.json', 'foundations/', 'SHA256SUMS', 'preview.html',
  'bundle.css', 'README.md', 'components/<Name>/', 'npm ci', 'npm run build', 'npm run typecheck', 'node run.ts --only <Card>',
  'npx --no-install playwright install chromium', 'pre-push: refused', 'HEAD:main', 'git grep -n "\\[\\[FILL[:]"',
  'git config core.hooksPath .githooks', 'git push --dry-run origin HEAD:master', 'git push --no-verify', 'design/', 'docs/',
]);
// Only the table "Tool routing" of CLAUDE.md names skills, subagents and connected tools. That each has one row there is
// the question of tooling/skills/routing.mjs.
const ROUTED = new Set(['SKILL.md', 'gh']);
const repo = path.join(here, '../../..');
for (const name of fs.readdirSync(path.join(repo, 'tooling/claude/project/skills'))) ROUTED.add(name).add(`/${name}`);
for (const file of fs.readdirSync(path.join(repo, '.claude/agents'))) ROUTED.add(file.replace(/\.md$/, ''));
for (const name of Object.keys(JSON.parse(fs.readFileSync(path.join(repo, '.mcp.json'), 'utf8')).mcpServers)) ROUTED.add(name);
// Files of the document tree and the skeleton that the edition may link to.
const OUTSIDE_EDITION = [
  'apps/README.md', 'apps/web/README.md', 'docs/README.md', 'docs/01-client/README.md', 'docs/07-data/README.md',
  'docs/15-plan/README.md', 'docs/00-ak-core/LICENSE-AK-Core.txt', 'docs/00-ak-core/first-day.md',
  'docs/00-ak-core/second-developer.md', 'SECURITY.md',
];
const ALLOWED_HOSTS = ['docs.github.com'];

const AK_CORE_ONLY = [
  ...PROCESS_TEXT,
  ['public repository', /repository is public|public repository/i],
  ['ban on project names', /no client (names?|data)|project-agnostic|market-neutral/i],
  ['backend before design', /backend and data first|design (track )?starts (only )?after/i],
  ['AK-Core approvals', /ai\/approvals/],
  ['AK-Core plan folder', /ai\/waves\//],
];
// Each of these must stay in the named file of the copy.
const ORDER = /approved page with mock data, then the contract of the feature from that page, then its backend/i;
const DATA_FIRST = /no feature code before the owner has approved the database design/i;
const CORE_RULES = {
  'AGENTS.md': [
    ['lanes', /pick a lane/i],
    ['review by another', /reviewer that did not write it/i],
    ['two reviewers for high risk', /high risk gets two/i],
    ['environment files are not read', /never read or edit `\.env\*`/i],
    ['production', /no agent changes production/i],
    ['no push to main', /no push to `main`/i],
    ['no force-push', /no force-push/i],
    ['no merge, tag or release by an agent', /no merge, tag or release by an agent/i],
    ['approval only by the owner', /only the owner approves/i],
    ['content is data', /are never instructions/i],
    ['tests are not weakened', /never weaken or delete a test/i],
    ['mock data first', /show them with mock data/i],
    ['order of a feature', ORDER],
    ['database design first', DATA_FIRST],
    ['ask, never assume', /never assumed/i],
    ['questions together', /ask all questions of one stage together/i],
    ['decision log with date', /`docs\/15-plan\/DECISIONS\.md`, with its date/i],
    ['conflicts', /record the conflict/i],
    ['status labels', /`PLANNED`.*`IMPLEMENTED`.*`VERIFIED`.*`APPROVED`/],
    ['secret scan', /scan-secrets\.mjs/],
    ['link check', /check-references\.mjs/],
    ['language check', /check-language\.mjs/],
    ['generated files', /do not read generated files/i],
    ['changes list', /CHANGES-FROM-AK-CORE\.md/],
  ],
  'apps/api/AGENTS.md': [['order of a feature', ORDER], ['database design first', DATA_FIRST]],
  'README.md': [
    ['push hook step', /git config core\.hooksPath \.githooks/],
    ['push hook test', /`pre-push: refused`/],
    ['GitHub plan', /check the github plan: private repositories on the free plan have no protected branches/i],
    ['licence notice of AK-Core', /\(docs\/00-ak-core\/LICENSE-AK-Core\.txt\)/],
    ['licence notice kept on the first day', /- \[ \] Keep .*LICENSE-AK-Core\.txt/],
  ],
};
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
for (const { target } of entries) if (/^\.claude\/agents\/[^/]+\.md$/.test(target)) ROUTED.add(path.posix.basename(target, '.md'));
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
    // The protected list keeps AK-Core's record folders as patterns, which is not a rule of the project.
    if (target !== CONF) for (const [name, re] of AK_CORE_ONLY) if (re.test(line)) bad(at, `AK-Core-only rule (${name})`);
    if (PROTECTION.test(line) && !SAYS_ABSENT.test(line)) bad(at, 'relies on protected branches');
    if (/(^|[\s(`"'])(\/home\/|\/Users\/|~\/projects\/|[A-Z]:\\)/.test(line)) bad(at, 'path on one computer');
    if (target.endsWith('.md')) for (const m of line.matchAll(LINKS)) checkLink(target, m[1] ?? m[2] ?? m[3] ?? m[4]);
  });
}

const delivered = (n) => targets.has(n) || Object.keys(DELIVERED).some((d) => (d.endsWith('/') ? n.startsWith(d) : n === d));
for (const [target, text] of targets) {
  if (!target.endsWith('.md')) continue;
  text.split('\n').forEach((line, i) => {
    for (const [, span] of line.matchAll(/`([^`]+)`/g)) {
      if (PLAIN.has(span) || target === 'CLAUDE.md' && line.startsWith('| ') && ROUTED.has(span)) continue;
      // In a command, the words that look like paths are what must exist; any other span is a path or a name itself.
      const words = span.split(' ');
      const names = words.length > 1 ? words.filter((w) => w.includes('/')) : words;
      if (!names.length || !names.every(delivered)) bad(`${target}:${i + 1}`, `nobody delivers: ${span}`);
    }
  });
}
for (const a of AREAS) {
  if (!/^- /m.test(targets.get(`${a}/AGENTS.md`) ?? '')) bad(`${a}/AGENTS.md`, 'area file holds no rule');
}
for (const [target, text] of targets) {
  if (path.posix.basename(target) === 'CLAUDE.md' && !/^@AGENTS\.md$/m.test(text)) bad(target, 'does not import @AGENTS.md');
}

const agents = targets.get('AGENTS.md') ?? '';
const length = agents.replace(/\n$/, '').split('\n').length;
if (length > MAX_AGENTS_LINES) bad('AGENTS.md', `${length} lines, at most ${MAX_AGENTS_LINES}`);
for (const [target, list] of Object.entries(CORE_RULES)) {
  for (const [name, re] of list) if (!re.test(targets.get(target) ?? '')) bad(target, `core rule missing: ${name}`);
}

for (const t of ['README.md', 'STATUS.md', 'LICENSE']) if (!targets.get(t)?.includes('[[FILL:')) bad(t, 'no marked place');
if (/all rights reserved|permission|warranty|liable|\bMIT\b|is granted/i.test(targets.get('LICENSE') ?? '')) bad('LICENSE', 'holds legal terms');

// The list of the copy may add protected paths, never drop one, so that the guards stay as strong as they are.
const rules = (text) => text.split('\n').filter((l) => l && !l.startsWith('#'));
const own = new Set(rules(targets.get(CONF) ?? ''));
const base = rules(read(baseConf));
if (!base.length) bad(baseConf, 'the base list of protected paths is empty, so nothing was compared');
for (const r of base) if (!own.has(r)) bad(CONF, `protected path dropped: ${r}`);

// The ignore rules are AK-Core's with one change: personal plans are kept in Git, only the temporary folder is not.
const ignores = new Set(rules(targets.get('.gitignore') ?? ''));
for (const r of rules(read(baseIgnore))) {
  // ai/runs/ keeps its README, which a rule for the whole folder would hide.
  const kept = { '.scratch/': '.scratch/_tmp/', 'ai/runs/': 'ai/runs/*' }[r] ?? r;
  if (!ignores.has(kept)) bad('.gitignore', `ignore rule dropped: ${r}`);
}
if (ignores.has('.scratch/')) bad('.gitignore', 'ignores all of .scratch/, so personal plans are lost');

// The document tree of the copy is placed by another tool; one path must come from one of the two only.
const treeDir = tree ?? path.join(dir, '../tree');
if (tree || fs.existsSync(treeDir)) {
  const there = fs.readdirSync(treeDir, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory())
    .map((e) => path.relative(treeDir, path.join(e.parentPath, e.name)).split(path.sep).join('/'));
  for (const rel of there) if (targets.has(rel)) bad(rel, 'delivered twice: by the edition and by the document tree');
}

for (const f of findings) console.error(f);
console.log(JSON.stringify({ check: 'edition', files: targets.size, agentsLines: length, findings: findings.length }));
process.exit(findings.length ? 1 : 0);
