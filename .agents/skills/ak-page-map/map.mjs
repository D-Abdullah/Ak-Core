// Checks the page table of a page map and builds one HTML page from it, made with AK Default, for reading on a phone.
// It refuses a page without a state, a component that AK Default does not have, an unknown requirement ID, a
// requirements cell that is neither IDs nor a reason or question, and a broken order. It does not judge whether the pages are the right ones; the owner does that.
// Usage (from the project root): node .claude/skills/ak-page-map/map.mjs <PAGE-MAP.md> [--requirements <dir>]
//   [--design <dir>] [--lang en|ar] [--out <file.html>]    Without --out it only checks and prints the gaps.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';

const COLUMNS = ['page', 'title', 'who', 'why', 'requirements', 'states', 'reads', 'writes', 'who may', 'template and components', 'order'];
const STATES = ['loading', 'empty', 'error', 'offline', 'no access', 'too much data'];
// These start an ID in a requirements document but are not requirements.
const NOT_REQUIREMENTS = new Set(['ACC', 'ADR', 'AS', 'ERR', 'OQ', 'RISK', 'RK', 'TST']);
const LABELS = {
  en: { title: 'Page map', who: 'For', why: 'Why', requirements: 'Requirements', states: 'States', reads: 'Reads', writes: 'Writes', may: 'Who may', parts: 'AK Default', order: 'Build order', bare: 'Requirements without a page', loose: 'Pages without a requirement', none: 'None' },
  ar: { title: 'خريطة الصفحات', who: 'لمن', why: 'الغرض', requirements: 'المتطلبات', states: 'الحالات', reads: 'يقرأ', writes: 'يكتب', may: 'الصلاحيات', parts: 'مكوّنات AK Default', order: 'ترتيب البناء', bare: 'متطلبات بلا صفحة', loose: 'صفحات بلا متطلب', none: 'لا شيء' },
};

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  requirements: { type: 'string', default: 'docs/04-requirements' }, design: { type: 'string', default: 'design/ak-default' },
  lang: { type: 'string', default: 'en' }, out: { type: 'string' },
} });
const stop = (message) => { console.error(message); process.exit(2); };
if (positionals.length !== 1) stop('Give one page map file.');
if (!LABELS[values.lang]) stop('--lang is en or ar.');
for (const path of [positionals[0], values.requirements, join(values.design, 'components')]) if (!existsSync(path)) stop(`Not found: ${path}`);

const problems = [];
const lines = readFileSync(positionals[0], 'utf8').split('\n');
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replaceAll('\\|', '|'));
// The template of a page map holds a shorter table of its own, so the columns decide which table is meant.
const head = lines.findIndex((l) => l.trim().startsWith('|') && cells(l).join(',').toLowerCase() === COLUMNS.join(','));
if (head < 0) stop(`The page table needs these columns: ${COLUMNS.join(' | ')}`);
const pages = [];
for (let i = head + 2; i < lines.length && lines[i].trim().startsWith('|'); i += 1) {
  const row = cells(lines[i]);
  if (row.length !== COLUMNS.length) problems.push(`line ${i + 1}: ${row.length} cells, expected ${COLUMNS.length}`);
  else pages.push(Object.fromEntries(COLUMNS.map((name, at) => [name, row[at]])));
}
if (!pages.length) problems.push('the table has no page');

/** The text without its fenced code blocks: an example in one defines nothing. The same rule as scripts/docs. */
function withoutFences(text) {
  let fence = null;
  return text.split('\n').filter((line) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = null;
      return false;
    }
    fence = mark ?? null;
    return !mark;
  }).join('\n');
}

const defined = new Set();
const walk = (path) => (statSync(path).isDirectory() ? readdirSync(path).flatMap((n) => walk(join(path, n))) : [path]);
for (const file of walk(values.requirements).filter((f) => f.endsWith('.md'))) {
  for (const [, id] of withoutFences(readFileSync(file, 'utf8')).matchAll(/^\s*(?:\|\s*|#{1,6}\s+|[-*+]\s+|\d+\.\s+)[*`_]*([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d+)\b/gm)) {
    if (!NOT_REQUIREMENTS.has(id.split('-')[0])) defined.add(id);
  }
}
if (!defined.size) problems.push(`no requirement is defined under ${values.requirements}`);

// A component is a folder with its card; the style sheet beside the folders is not one.
const components = join(values.design, 'components');
const known = new Set(readdirSync(components).filter((name) => existsSync(join(components, name, 'README.md'))));
const used = new Set();
const orders = new Set();
const ids = new Set();
const loose = [];
for (const p of pages) {
  const at = p.page || '(no page ID)';
  for (const name of COLUMNS) if (!p[name]) problems.push(`${at}: "${name}" is empty`);
  if (ids.has(p.page)) problems.push(`${at}: the page ID is used twice`);
  ids.add(p.page);
  if (!/[\u0600-\u06ff]/.test(p.title) || !/[a-z]/i.test(p.title)) problems.push(`${at}: the title needs Arabic and English`);
  // Without requirements the cell says why (`none:`) or asks (`open:`), in words and not only in IDs.
  const word = /^(none|open)\b(\s*:)?(.*)$/i.exec(p.requirements);
  if (word && !(word[2] && /\p{L}/u.test(word[3].replace(/\b[A-Z][A-Z0-9]*(-[A-Z0-9]+)*-\d+\b/g, '')))) {
    problems.push(`${at}: write the requirement IDs, "none: <why>" or "open: <question>", not "${p.requirements}"`);
  }
  const reqs = word ? [] : p.requirements.split(/[,\s]+/).filter(Boolean);
  if (!reqs.length) loose.push(`${p.page} (${p.title})`);
  for (const id of reqs) {
    used.add(id);
    if (!defined.has(id)) problems.push(`${at}: ${id} is not defined in the requirements`);
  }
  for (const state of STATES) {
    if (!new RegExp(`(^|;)\\s*${state}\\s*:\\s*[^;\\s]`, 'i').test(p.states)) problems.push(`${at}: state "${state}" has no answer`);
  }
  const parts = p['template and components'].split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) if (!known.has(part)) problems.push(`${at}: AK Default has no "${part}"`);
  if (!parts.some((part) => part.startsWith('Template'))) problems.push(`${at}: no page template named`);
  // Written as 1, 2, 3, so that two different texts are never the same place in the build order.
  if (!/^[1-9]\d*$/.test(p.order) || orders.has(p.order)) problems.push(`${at}: the order "${p.order}" is not a number of its own`);
  orders.add(p.order);
}
const bare = [...defined].filter((id) => !used.has(id)).sort();

console.log(`${pages.length} pages, ${defined.size} requirements`);
console.log(`requirements without a page (${bare.length}): ${bare.join(', ') || '-'}`);
console.log(`pages without a requirement (${loose.length}): ${loose.join(', ') || '-'}`);
for (const p of problems) console.log(`FAIL: ${p}`);
if (problems.length) process.exit(1);
if (values.out) write(values.out, LABELS[values.lang]);

/** One card for each page, in the build order, with the two lists of gaps above them. */
function write(out, l) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const row = (label, text) => `<dt>${label}</dt><dd><bdi>${esc(text)}</bdi></dd>`;
  const card = (p) => [
    `<article class="ak-card" data-ak-component="Card" id="${esc(p.page)}">`,
    `<h2 class="heading-sm"><bdi>${esc(p.title)}</bdi></h2>`,
    `<p class="caption"><bdi>${esc(p.page)}</bdi> · ${l.order} ${esc(p.order)}</p>`,
    '<dl class="ak-dl body-sm" data-ak-component="DescriptionList">',
    row(l.who, p.who), row(l.why, p.why), row(l.requirements, p.requirements), row(l.states, p.states),
    row(l.reads, p.reads), row(l.writes, p.writes), row(l.may, p['who may']), row(l.parts, p['template and components']),
    '</dl></article>',
  ].join('');
  const gap = (label, list) => `<section class="ak-stack"><h2 class="heading-sm">${label} (${list.length})</h2><p class="body-md"><bdi>${esc(list.join(', ') || l.none)}</bdi></p></section>`;
  const html = [
    '<!doctype html>',
    `<html lang="${values.lang}" dir="${values.lang === 'ar' ? 'rtl' : 'ltr'}" data-theme="light">`,
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${l.title}</title><link rel="icon" href="data:,">`,
    '<link rel="stylesheet" href="/exports/fonts/font-face.css"><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components/bundle.css"></head>',
    `<body><main class="ak-shell__main" data-ak-platform="web"><h1 class="heading-lg">${l.title}</h1>`,
    gap(l.bare, bare),
    gap(l.loose, loose),
    '<div class="ak-card-grid">',
    ...[...pages].sort((a, b) => a.order - b.order).map(card),
    '</div></main></body></html>',
    '',
  ].join('\n');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`wrote ${out}`);
}
