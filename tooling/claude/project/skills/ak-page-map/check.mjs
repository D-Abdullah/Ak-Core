// Runs the shared skill check on ak-page-map, and tries its script on a made-up page map: a good one is built into a
// page, and each broken one is refused. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-page-map/check.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

// Files of a copied project, the folder the skill makes, and the page it builds.
for (const path of ['scripts/docs/new.mjs', 'scripts/docs/trace.mjs', 'scripts/docs/check.mjs', 'docs/04-requirements/', 'docs/03-product/', 'docs/09-design/PAGE-MAP.md', 'scripts/docs/kinds.json', 'design/ak-default/qa/results/page-map/index.html', 'design/ak-default/qa/results/page-map/.gitignore', '/qa/results/page-map/index.html']) MAY_BE_MISSING.add(path);

const repo = fileURLToPath(new URL('../../../../../', import.meta.url));
const script = fileURLToPath(new URL('map.mjs', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'page-map-'));
mkdirSync(join(root, 'req'));
writeFileSync(join(root, 'req/SRS.md'), '| FR-001 | A member sees the free tools. |\n```md\n| FR-009 | An example. |\n```\n   ~~~~\n| FR-008 | An example. |\n~~~\n| FR-007 | Still inside. |\n   ~~~~\n| FR-002 | A member reserves a tool. |\n| ACC-001 | An acceptance case. |\n');
const states = 'loading: skeleton rows; empty: says no tool is free; error: says what failed; offline: shows the last list; no access: asks to sign in; too much data: pages of 20';
const row = `| WEB-01-01 | الأدوات / Tools | member | find a free tool | FR-001 | ${states} | tools: name, free | nothing | member reads; visitor signs in | TemplateSearch, List | 1 |`;
const table = `| Page | Title | Who | Why | Requirements | States | Reads | Writes | Who may | Template and components | Order |\n|---|---|---|---|---|---|---|---|---|---|---|\n${row}\n`;

const tried = (text) => {
  writeFileSync(join(root, 'map.md'), text);
  rmSync(join(root, 'page.html'), { force: true });
  try {
    const out = execFileSync('node', [script, join(root, 'map.md'), '--requirements', join(root, 'req'), '--design', join(repo, 'design/ak-default'), '--out', join(root, 'page.html')], { encoding: 'utf8', stdio: 'pipe' });
    return { ok: true, out, page: existsSync(join(root, 'page.html')) ? readFileSync(join(root, 'page.html'), 'utf8') : '' };
  } catch (e) {
    return { ok: false, out: `${e.stdout}${e.stderr}` };
  }
};

run('ak-page-map');
const found = [];
const good = tried(table);
if (!good.ok) found.push(`a good page map was refused: ${good.out}`);
else {
  if (!good.out.includes('1 pages, 2 requirements')) found.push(`a fenced example counts as a requirement: ${good.out}`);
  if (!good.out.includes('requirements without a page (1): FR-002')) found.push('a requirement without a page is not listed');
  if (!good.page.includes('FR-002') || !good.page.includes('class="ak-card"')) found.push('the built page does not show the gap and the pages');
  if (/(?:src|href)="(?:https?:)?\/\//.test(good.page)) found.push('the built page asks another server');
  for (const [, sheet] of good.page.matchAll(/<link rel="stylesheet" href="\/([^"]+)"/g)) if (!existsSync(join(repo, 'design/ak-default', sheet))) found.push(`the built page loads a missing file: ${sheet}`);
}
const loose = tried(table.replace('| FR-001 |', '| none: legal |'));
if (!loose.ok || !loose.out.includes('pages without a requirement (1): WEB-01-01')) found.push('a page without a requirement is not listed');
const open = tried(table.replace('| FR-001 |', '| open: who may see the list? |'));
if (!open.ok || !open.out.includes('pages without a requirement (1): WEB-01-01')) found.push(`an open question is refused or not listed: ${open.out}`);
// ak-slice adds a row for a page that only the owner asked for. The words it prescribes must pass here and list the page.
const asked = /`(none: asked for by the owner[^`]*)` under Requirements/.exec(readFileSync(join(repo, '.claude/skills/ak-slice/SKILL.md'), 'utf8'))?.[1];
const askedMap = tried(table.replace('| FR-001 |', `| ${asked} |`));
if (!asked || !askedMap.ok || !askedMap.out.includes('pages without a requirement (1): WEB-01-01')) found.push(`the row that ak-slice prescribes is refused or not listed: ${asked}`);
const broken = {
  'a missing state': table.replace('offline: shows the last list; ', ''),
  'an unknown component': table.replace('TemplateSearch, List', 'TemplateSearch, ToolGrid'),
  'no template': table.replace('TemplateSearch, List', 'List'),
  'an unknown requirement': table.replace('| FR-001 |', '| FR-009 |'),
  'a requirement from a fenced example': table.replace('| FR-001 |', '| FR-001, FR-008 |'),
  'a requirement after an inner fence': table.replace('| FR-001 |', '| FR-007 |'),
  'none without a reason': table.replace('| FR-001 |', '| none |'),
  'none with an empty reason': table.replace('| FR-001 |', '| none: |'),
  'none beside an ID': table.replace('| FR-001 |', '| none, FR-009 |'),
  'an ID as the reason': table.replace('| FR-001 |', '| none: FR-009 |'),
  'open without a question': table.replace('| FR-001 |', '| open: |'),
  'a stylesheet as a component': table.replace('TemplateSearch, List', 'TemplateSearch, bundle.css'),
  'the order 0': table.replace('| 1 |\n', '| 0 |\n'),
  'the order 01': table.replace('| 1 |\n', '| 01 |\n'),
  'the orders 1 and 01': `${table}${row.replace('WEB-01-01', 'WEB-01-02').replace(/\| 1 \|$/, '| 01 |')}\n`,
  'an empty cell': table.replace('| find a free tool |', '|  |'),
  'one language only': table.replace('الأدوات / Tools', 'Tools'),
  'a double order': `${table}${row.replace('WEB-01-01', 'WEB-01-02')}\n`,
  'a missing column': table.replace(' Who may |', '').replace('|---|---|', '|---|'),
};
for (const [label, text] of Object.entries(broken)) if (tried(text).ok) found.push(`a broken page map passed (${label})`);
const copy = (path) => readFileSync(join(repo, path), 'utf8');
if (copy('tooling/claude/project/skills/ak-page-map/map.mjs') !== copy('.claude/skills/ak-page-map/map.mjs')) found.push('the two copies of map.mjs differ');
rmSync(root, { recursive: true, force: true });

for (const p of found) console.log(`FAILED ak-page-map: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-page-map: a good map is built, ${Object.keys(broken).length} broken maps are refused`);
