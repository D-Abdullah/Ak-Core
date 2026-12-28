// AK Default — charts on Apache ECharts: bar, line, area, donut and sparkline, inside the chart markup of ChartKit.
// The product installs `echarts` (the version pinned in README.md of this folder) and bundles this file with it. Load it on demand.
// It gives: token colours and type that follow mode, brand, language and size; a title, one sentence and a table for every chart;
// a keyboard path to the values; right-to-left axes on right-to-left pages; no motion under reduced motion.
// It does not fetch data, and it loads nothing from outside. It does not guess: a table it cannot read for certain is not drawn.
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { AriaComponent, GridComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { buildOption, checkSpec, drawingProblems, formatValue } from './option.js';
import { TOKEN_THEME, forcedTheme, readTheme } from './theme.js';

echarts.use([BarChart, LineChart, PieChart, AriaComponent, GridComponent, TooltipComponent, SVGRenderer]);

export { CHART_TYPES, buildOption } from './option.js';
export { TOKEN_THEME, readTheme } from './theme.js';

const WORDS = {
  en: { keys: 'Use the arrow keys to read the values. Up and down change the series.', table: 'Show as table', empty: 'No data yet.', refused: 'The chart is not shown because a value in the table cannot be drawn; the table has every figure.' },
  ar: { keys: 'استخدم مفاتيح الأسهم لقراءة القيم، والسهمين للأعلى وللأسفل لتبديل السلسلة.', table: 'عرض كجدول', empty: 'لا توجد بيانات بعد.', refused: 'لا يظهر الرسم البياني لأن في الجدول قيمة يتعذّر رسمها، والأرقام كلها في الجدول.' },
};
const WATCHED = ['data-theme', 'data-ak-brand', 'data-ak-motion', 'data-ak-pref-contrast', 'data-ak-pref-motion', 'data-ak-pref-text', 'data-ak-platform', 'dir', 'lang', 'class', 'style'];
let ids = 0;

/** The chart as an SVG string, for a server or a build step. Width and height are the drawing's size in pixels. */
export function renderChartSVG(spec, { width = 600, height = 240, rtl = false, theme = TOKEN_THEME } = {}) {
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width, height });
  chart.setOption(buildOption(spec, theme, { rtl, still: true, width }));
  const svg = chart.renderToSVGString();
  chart.dispose();
  return svg;
}

// What a cell may hold. A chart must never show another amount than the table, so this is a closed list and everything else is refused:
//   cell      = [sign] [unit] [sign] number [unit], with at most one sign and one unit; a dash alone or nothing is "no value"
//   sign      = "+", "-" or the minus sign U+2212
//   unit      = a percent sign, a currency sign, an ISO 4217 code, or a common Arabic currency name or short form
//   number    = digits, or groups: 1 to 3 digits (not starting with 0) and then groups of exactly 3, all split by "," or "٬" or a space;
//               then optionally "." or "٫" and more digits. So "12,50", "0,500", "1.2.3" and "1e3" are refused.
// Digits may be 0-9, Arabic-Indic or Persian. Direction marks carry no value and are dropped, except between two digits.
// More than 15 significant digits are refused too, because a JavaScript number would change them.
const UNIT = String.raw`(?:(?:US|CA|AU|NZ|HK|SG|MX|NT|A|R)\$|\p{Sc}|[%٪]|[A-Z]{3}|[دجلر]\.[ء-ي]\.?|ريال|درهم|دينار)`;
const CELL = new RegExp(String.raw`^([-+−]?)\s*(${UNIT})?\s*([-+−]?)\s*(\d[\d\s,.٫٬]*?)\s*(${UNIT})?$`, 'u');
const NUMBER = /^(\d+|[1-9]\d{0,2}([,٬]|\s)\d{3}(?:\2\d{3})*)(?:[.٫](\d+))?$/;
const MARKS = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g;
let codes;

/** The number that a table cell says, as { value, decimals }. value is null for "no value"; the result is null when the text cannot be read for certain. */
function readNumber(text) {
  const clean = String(text).replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15)
    .replace(MARKS, (marks, at, all) => (/\d/.test(all[at - 1] ?? '') && /\d/.test(all[at + marks.length] ?? '') ? marks : '')).trim();
  if (/^[-−‐-―]?$/.test(clean)) return { value: null, decimals: 0 };
  const [, sign, unit, sign2, number, unit2] = CELL.exec(clean) ?? [];
  const [, whole, group, fraction = ''] = NUMBER.exec(number ?? '') ?? [];
  if (whole === undefined || (sign && sign2) || (unit && unit2)) return null;
  const code = [unit, unit2].find((u) => /^[A-Z]{3}$/.test(u));
  codes ??= new Set([...Intl.supportedValuesOf('currency'), 'XXX']);
  const digits = group ? whole.split(group).join('') : whole;
  if ((code && !codes.has(code)) || (digits + fraction).replace(/^0+|0+$/g, '').length > 15) return null;
  const size = Number(`${digits}.${fraction}`);
  return { value: /[-−]/.test(sign + sign2) && size ? -size : size, decimals: Math.min(fraction.length, 20) };
}

// The texts of a cell, one for each text node, when digits stand in more than one of them; otherwise null.
// Markup between digits makes them separate numbers for a reader (a footnote mark, a line break, an old price, a hidden text), and textContent would join them.
// A comment splits a text too, and is refused like the rest: nothing here can tell whether the digits belong together.
function tornTexts(cell) {
  const walker = cell.ownerDocument.createTreeWalker(cell, 4 | 8), texts = []; // text nodes and CDATA sections
  while (walker.nextNode()) if (walker.currentNode.data.trim()) texts.push(walker.currentNode.data.trim());
  return texts.filter((t) => /\p{N}/u.test(t)).length > 1 ? texts : null;
}

// A control shows its value somewhere else than in the text of the cell, so the text says nothing about it ("no value" would be a guess).
// A button or a hidden field has no value to show; a tick box or a radio button beside a number leaves the number readable.
const CONTROLS = 'input:not([type="hidden" i], [type="button" i], [type="submit" i], [type="reset" i], [type="image" i]), select, textarea, meter, progress';
const BLOCKS = /^(address|article|aside|blockquote|caption|dd|details|dialog|div|dl|dt|figcaption|figure|footer|h[1-6]|header|li|main|menu|nav|ol|p|pre|section|summary|table|tbody|td|tfoot|th|thead|tr|ul)$/;

function holdsControl(cell) {
  const tick = (c) => c.localName === 'input' && /^(checkbox|radio)$/.test(c.type);
  const found = [...cell.querySelectorAll(CONTROLS)];
  return found.some((c) => !tick(c)) || (found.length > 0 && !/\p{N}/u.test(cell.textContent));
}

// True when a sign or a digit of the cell is deleted or hidden, or when a line break or a block stands between a sign and its number:
// the reader does not see the number that the joined text says. The cell and what is around it may be hidden as a whole (a hidden column).
function notAsSeen(cell) {
  const view = cell.ownerDocument.defaultView, styleOf = (el) => view?.getComputedStyle(el);
  const unseenCell = styleOf(cell)?.visibility === 'hidden';
  const gone = (el) => el.hidden || /^(del|s|strike)$/.test(el.localName) || styleOf(el)?.display === 'none' || (!unseenCell && /^(hidden|collapse)$/.test(styleOf(el)?.visibility));
  const block = (el) => { const display = styleOf(el)?.display; return display ? /^(block|flex|grid|list-item|flow-root|table)/.test(display) : BLOCKS.test(el.localName); };
  const walker = cell.ownerDocument.createTreeWalker(cell, 1 | 4 | 8);
  let breaks = 0, sign; // the line that the last sign before the number stands on
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 1) { if (/^(br|hr)$/.test(node.localName)) breaks++; continue; }
    if (!/[-+\u2010-\u2015\u2212\p{N}]/u.test(node.data)) continue;
    let line = cell;
    for (let el = node.parentElement; el && el !== cell; el = el.parentElement) {
      if (gone(el)) return true;
      if (line === cell && block(el)) line = el;
    }
    const before = node.data.split(/\p{N}/u)[0];
    if (/[-+\u2212]/.test(before)) sign = [line, breaks];
    if (/\p{N}/u.test(node.data)) return sign !== undefined && (sign[0] !== line || sign[1] !== breaks);
  }
  return false;
}

// data-value is written by the product for the chart and wins over the text of the cell; it holds a plain machine number or nothing.
function readCell(cell) {
  const seen = tornTexts(cell) || holdsControl(cell) || notAsSeen(cell) ? null : readNumber(cell.textContent), raw = cell.dataset.value?.trim();
  if (raw === undefined) return seen;
  if (raw === '') return { value: null, decimals: 0 };
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(Number(raw))) return null;
  return { value: Number(raw), decimals: seen ? seen.decimals : Math.min(raw.split('.')[1]?.length ?? 0, 20) };
}

/**
 * The chart description that the markup of a figure holds: its title, its sentence and its table.
 * A cell that cannot be read for certain has the value null and an entry in problems (see drawingProblems), so the chart is not drawn.
 */
export function readSpec(figure) {
  const table = figure.querySelector('.ak-chart__data table');
  const word = (e) => (e?.textContent ?? '').trim();
  const rows = [...(table?.tBodies ?? [])].flatMap((body) => [...body.rows]);
  const heads = [...(table?.tHead?.rows[0]?.cells ?? [])], problems = [];
  const single = (cells) => cells.every((c) => c.colSpan === 1 && c.rowSpan === 1), plain = single(heads);
  const whole = rows.map((r) => plain && r.cells.length === heads.length && single([...r.cells]));
  let decimals = 0; // the chart writes its numbers with as many decimals as the table does
  if (rows.length && heads.length < 2) problems.push({ row: 1, column: 1, category: word(rows[0].cells[0]), series: '', text: 'no column headings' });
  const series = heads.slice(1).map((head, i) => ({
    name: word(head), emphasis: head.hasAttribute('data-emphasis'), values: rows.map((r, at) => {
      const cell = r.cells[i + 1];
      // A missing or merged cell, in either direction, would move the values that follow into the wrong column.
      const read = whole[at] ? readCell(cell) : null;
      if (!read) problems.push({ row: at + 1, column: i + 2, category: word(r.cells[0]), series: word(head), text: (cell && tornTexts(cell)?.join(' | ')) ?? word(cell) });
      else decimals = Math.max(decimals, read.decimals);
      return read?.value ?? null;
    }),
  }));
  return {
    type: figure.dataset.akChart,
    title: word(figure.querySelector('figcaption')),
    summary: word(figure.querySelector('.ak-chart__summary')),
    categoryLabel: word(heads[0]),
    categories: rows.map((r) => word(r.cells[0])),
    shortCategories: rows.map((r) => r.cells[0]?.dataset.short ?? ''),
    decimals,
    series,
    problems,
  };
}

const make = (doc, tag, attributes = {}, text) => {
  const el = doc.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  if (text !== undefined) el.textContent = text;
  return el;
};

// A figure that came without texts or a table gets them from the description, so no chart can stand without them.
function completeFigure(figure, spec, words) {
  const doc = figure.ownerDocument;
  figure.classList.add('ak-chart');
  let caption = figure.querySelector('figcaption');
  if (!caption) figure.prepend(caption = make(doc, 'figcaption', { class: 'heading-sm' }, spec.title));
  let summary = figure.querySelector('.ak-chart__summary');
  if (!summary) (caption.closest('.ak-chart__head') ?? caption).after(summary = make(doc, 'p', { class: 'ak-chart__summary body-sm' }, spec.summary));
  caption.id ||= `ak-chart-${++ids}`;
  summary.id ||= `ak-chart-${++ids}`;
  if (!figure.querySelector('.ak-chart__data')) {
    const details = make(doc, 'details', { class: 'ak-chart__data' }), wrap = make(doc, 'div', { class: 'ak-table-wrap' });
    const table = make(doc, 'table', { class: 'ak-table', 'aria-labelledby': caption.id });
    const head = table.createTHead().insertRow(), body = table.createTBody();
    head.append(make(doc, 'th', { scope: 'col' }, spec.categoryLabel ?? ''));
    for (const s of spec.series) head.append(make(doc, 'th', { scope: 'col', 'data-numeric': '', ...(s.emphasis ? { 'data-emphasis': '' } : {}) }, s.name));
    spec.categories.forEach((category, i) => {
      const row = body.insertRow();
      row.append(make(doc, 'th', { scope: 'row' }, category));
      spec.series.forEach((s, x) => {
        const unread = spec.problems?.find((p) => p.row === i + 1 && p.column === x + 2); // shown as it came, not as "no value"
        row.append(make(doc, 'td', unread ? { 'data-numeric': '' } : { 'data-numeric': '', 'data-value': Number.isFinite(s.values[i]) ? s.values[i] : '' }, unread ? unread.text : formatValue(spec, s.values[i])));
      });
    });
    wrap.append(table);
    details.append(make(doc, 'summary', { class: 'ak-btn', 'data-size': 'sm', 'data-variant': 'secondary' }, words.table), wrap);
    figure.append(details);
  }
  return { caption, summary };
}

// The legend is part of the page, not of the drawing: it wraps, follows the reading direction and is read as text.
// A donut's legend carries the values too, because its ring has no labels.
function drawLegend(figure, spec) {
  const doc = figure.ownerDocument, donut = spec.type === 'donut', fill = donut || spec.type === 'bar';
  const names = donut ? spec.categories.map((c, i) => `${c}: ${formatValue(spec, spec.series[0]?.values[i] ?? null)}`) : spec.series.map((s) => s.name);
  figure.querySelector('.ak-legend')?.remove();
  if (spec.type === 'sparkline' || names.length < 2 || drawingProblems(spec).length) return;
  const list = make(doc, 'ul', { class: 'ak-legend caption', ...(fill ? { 'data-kind': 'fill' } : {}) });
  names.forEach((name, i) => {
    const item = make(doc, 'li', { class: `s${i + 1}${!fill && i % 4 ? ' dash' : ''}` });
    item.append(make(doc, 'i', { 'aria-hidden': 'true' }), make(doc, 'span', {}, name));
    list.append(item);
  });
  figure.querySelector('.ak-chart__data').before(list);
}

/**
 * Draws a chart into a figure. Without options.spec the figure's own title, sentence and table are the data.
 * A drawing that the figure already holds (the version for no script) is hidden, and comes back on destroy().
 * options.plotDirection: 'ltr' or 'rtl' overrides the direction of the page for the axes.
 * Returns { update(spec), refresh(), destroy(), instance }.
 */
export function mountChart(figure, options = {}) {
  const doc = figure.ownerDocument, view = doc.defaultView;
  const lang = figure.closest('[lang]')?.getAttribute('lang')?.startsWith('ar') ? 'ar' : 'en';
  const words = { ...WORDS[lang], ...options.words };
  let spec = options.spec ?? readSpec(figure);
  checkSpec(spec);
  const { caption, summary } = completeFigure(figure, spec, words);
  const still = figure.querySelectorAll(':scope > svg');
  const canvas = make(doc, 'div', { class: 'ak-chart__canvas', role: 'application', tabindex: '0', 'aria-labelledby': caption.id, 'data-type': spec.type });
  const hint = make(doc, 'p', { class: 'ak-sr-only', id: `ak-chart-${++ids}` }, words.keys);
  const status = make(doc, 'p', { class: 'ak-sr-only', role: 'status' });
  const empty = make(doc, 'p', { class: 'ak-chart__empty body-sm' }, words.empty);
  canvas.setAttribute('aria-describedby', `${summary.id} ${hint.id}`);
  for (const svg of still) svg.style.display = 'none';
  figure.querySelector('.ak-chart__data').before(canvas, empty, hint, status);
  const chart = echarts.init(canvas, null, { renderer: 'svg' });
  const pen = doc.createElement('canvas').getContext('2d'); // only to measure a category name

  let series = 0, point = -1, first = true, rtl = false;
  const forced = view.matchMedia('(forced-colors: active)'), reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const more = view.matchMedia('(prefers-contrast: more)'), dark = view.matchMedia('(prefers-color-scheme: dark)');

  const highContrast = () => {
    const theme = figure.closest('[data-theme]')?.getAttribute('data-theme');
    return forced.matches || figure.closest('[data-ak-pref-contrast="more"]') !== null || (theme ? theme.startsWith('hc') : more.matches);
  };

  // A chart that cannot be drawn truly leaves the table open and says in the console which values stand in the way.
  function report() {
    const problems = drawingProblems(spec);
    if (!problems.length) return;
    figure.querySelector('.ak-chart__data').open = true;
    for (const p of problems) view.console.error(`chart "${spec.title}": row ${p.row} (${p.category}), column ${p.column} (${p.series}): cannot draw "${p.text}"`);
  }

  function draw() {
    const theme = readTheme(figure);
    rtl = (options.plotDirection ?? view.getComputedStyle(figure).direction) === 'rtl';
    const refused = drawingProblems(spec).length > 0;
    const none = refused || !spec.categories.length || !spec.series.length || spec.series.every((s) => s.values.every((v) => v === null));
    empty.textContent = refused ? words.refused : words.empty;
    empty.style.display = none ? '' : 'none';
    canvas.style.display = none ? 'none' : '';
    if (none) return;
    // Only the first drawing moves: a change of mode or size must not replay the chart.
    const calm = !first || reduced.matches || theme.duration === 0 || figure.closest('[data-ak-motion="quiet"],[data-ak-pref-motion="less"]') !== null;
    const textWidth = (label) => { pen.font = `${theme.fontSize}px ${theme.fontFamily}`; return pen.measureText(label).width; };
    chart.setOption(buildOption(spec, forced.matches ? forcedTheme(theme) : theme, { rtl, still: calm, decal: highContrast(), width: chart.getWidth(), textWidth }), true);
    chart.getDom().firstElementChild?.setAttribute('aria-hidden', 'true'); // the name, the sentence and the table say what the drawing shows
    first = false;
  }

  function show() {
    const { name, values } = spec.series[series];
    chart.dispatchAction({ type: 'downplay' });
    chart.dispatchAction({ type: 'highlight', seriesIndex: series, dataIndex: point });
    chart.dispatchAction({ type: 'showTip', seriesIndex: series, dataIndex: point });
    status.textContent = `${spec.categories[point]}, ${spec.series.length > 1 ? `${name}, ` : ''}${formatValue(spec, values[point])} (${point + 1}/${spec.categories.length})`;
  }
  const hide = () => { chart.dispatchAction({ type: 'downplay' }); chart.dispatchAction({ type: 'hideTip' }); status.textContent = ''; };

  canvas.addEventListener('keydown', (event) => {
    const last = spec.categories.length - 1, count = spec.series.length;
    if (last < 0 || !count || event.altKey || event.ctrlKey || event.metaKey) return;
    // Left and right move the way the chart runs on screen. A ring runs clockwise, or the other way when mirrored.
    const next = rtl ? 'ArrowLeft' : 'ArrowRight', previous = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === next) point = Math.min(last, point + 1);
    else if (event.key === previous) point = point < 0 ? 0 : Math.max(0, point - 1);
    else if (event.key === 'Home') point = 0;
    else if (event.key === 'End') point = last;
    else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && count > 1) { series = (series + (event.key === 'ArrowDown' ? 1 : count - 1)) % count; point = Math.max(0, point); }
    else if (event.key === 'Escape' && point >= 0) { point = -1; hide(); event.stopPropagation(); return; }
    else return;
    event.preventDefault();
    show();
  });
  canvas.addEventListener('blur', () => { point = -1; hide(); });

  let frame = 0;
  const refresh = () => { view.cancelAnimationFrame(frame); frame = view.requestAnimationFrame(() => { chart.resize(); draw(); }); };
  const attributes = new view.MutationObserver(refresh);
  for (let el = figure; el; el = el.parentElement) attributes.observe(el, { attributes: true, attributeFilter: WATCHED });
  const size = new view.ResizeObserver(() => { if (canvas.clientWidth && canvas.clientWidth !== chart.getWidth()) refresh(); });
  size.observe(canvas);
  for (const query of [forced, reduced, more, dark]) query.addEventListener('change', refresh);
  // Labels are measured again with the real font; when it was already there, drawing again would only cut the first animation short.
  if (doc.fonts?.status === 'loading') doc.fonts.ready.then(() => { if (!chart.isDisposed()) refresh(); });

  drawLegend(figure, spec);
  report();
  draw();

  return {
    instance: chart,
    refresh() { chart.resize(); draw(); },
    /** New data for the same chart. The table of the figure is rebuilt from it. */
    update(next) {
      checkSpec(next);
      spec = next; series = 0; point = -1;
      caption.textContent = spec.title;
      summary.textContent = spec.summary;
      figure.querySelector('.ak-chart__data').remove();
      completeFigure(figure, spec, words);
      canvas.dataset.type = spec.type;
      drawLegend(figure, spec);
      report();
      hide();
      draw();
    },
    destroy() {
      view.cancelAnimationFrame(frame);
      attributes.disconnect();
      size.disconnect();
      for (const query of [forced, reduced, more, dark]) query.removeEventListener('change', refresh);
      chart.dispose();
      canvas.remove(); empty.remove(); hint.remove(); status.remove();
      for (const svg of still) svg.style.display = '';
    },
  };
}
