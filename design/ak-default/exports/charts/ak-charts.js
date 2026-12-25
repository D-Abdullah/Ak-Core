// AK Default — charts on Apache ECharts: bar, line, area, donut and sparkline, inside the chart markup of ChartKit.
// The product installs `echarts` (the version pinned in README.md of this folder) and bundles this file with it. Load it on demand.
// It gives: token colours and type that follow mode, brand, language and size; a title, one sentence and a table for every chart;
// a keyboard path to the values; right-to-left axes on right-to-left pages; no motion under reduced motion.
// It does not fetch data, and it loads nothing from outside.
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { AriaComponent, GridComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { buildOption, checkSpec, formatValue } from './option.js';
import { TOKEN_THEME, forcedTheme, readTheme } from './theme.js';

echarts.use([BarChart, LineChart, PieChart, AriaComponent, GridComponent, TooltipComponent, SVGRenderer]);

export { CHART_TYPES, buildOption } from './option.js';
export { TOKEN_THEME, readTheme } from './theme.js';

const WORDS = {
  en: { keys: 'Use the arrow keys to read the values. Up and down change the series.', table: 'Show as table', empty: 'No data yet.' },
  ar: { keys: 'استخدم مفاتيح الأسهم لقراءة القيم، والسهمين للأعلى وللأسفل لتبديل السلسلة.', table: 'عرض كجدول', empty: 'لا توجد بيانات بعد.' },
};
const WATCHED = ['data-theme', 'data-ak-brand', 'data-ak-motion', 'data-ak-pref-contrast', 'data-ak-pref-motion', 'data-ak-pref-text', 'data-ak-platform', 'dir', 'lang', 'class', 'style'];
let ids = 0;

/** The chart as an SVG string, for a server or a build step. Width and height are the drawing's size in pixels. */
export function renderChartSVG(spec, { width = 600, height = 240, rtl = false, theme = TOKEN_THEME } = {}) {
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width, height });
  chart.setOption(buildOption(spec, theme, { rtl, still: true }));
  const svg = chart.renderToSVGString();
  chart.dispose();
  return svg;
}

/** The chart description that the markup of a figure holds: its title, its sentence and its table. */
export function readSpec(figure) {
  const table = figure.querySelector('.ak-chart__data table');
  const word = (e) => (e?.textContent ?? '').trim();
  const number = (cell) => { const raw = cell.dataset.value ?? word(cell).replace(/[^\d.-]/g, ''); return raw === '' ? null : Number(raw); };
  const rows = [...(table?.tBodies[0]?.rows ?? [])];
  // The chart writes its numbers with as many decimals as the table does.
  const decimals = Math.max(0, ...rows.flatMap((r) => [...r.cells].slice(1).map((c) => word(c).split('.')[1]?.replace(/\D/g, '').length ?? 0)));
  return {
    type: figure.dataset.akChart,
    title: word(figure.querySelector('figcaption')),
    summary: word(figure.querySelector('.ak-chart__summary')),
    categoryLabel: word(table?.tHead?.rows[0]?.cells[0]),
    categories: rows.map((r) => word(r.cells[0])),
    shortCategories: rows.map((r) => r.cells[0].dataset.short ?? ''),
    decimals,
    series: [...(table?.tHead?.rows[0]?.cells ?? [])].slice(1).map((head, i) => ({
      name: word(head), emphasis: head.hasAttribute('data-emphasis'), values: rows.map((r) => number(r.cells[i + 1])),
    })),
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
      for (const s of spec.series) row.append(make(doc, 'td', { 'data-numeric': '', 'data-value': s.values[i] ?? '' }, formatValue(spec, s.values[i])));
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
  if (spec.type === 'sparkline' || names.length < 2) return;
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

  let series = 0, point = -1, first = true, rtl = false;
  const forced = view.matchMedia('(forced-colors: active)'), reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const more = view.matchMedia('(prefers-contrast: more)'), dark = view.matchMedia('(prefers-color-scheme: dark)');

  const highContrast = () => {
    const theme = figure.closest('[data-theme]')?.getAttribute('data-theme');
    return forced.matches || figure.closest('[data-ak-pref-contrast="more"]') !== null || (theme ? theme.startsWith('hc') : more.matches);
  };

  function draw() {
    const theme = readTheme(figure);
    rtl = (options.plotDirection ?? view.getComputedStyle(figure).direction) === 'rtl';
    const none = !spec.categories.length || !spec.series.length || spec.series.every((s) => s.values.every((v) => v === null));
    empty.style.display = none ? '' : 'none';
    canvas.style.display = none ? 'none' : '';
    if (none) return;
    // Only the first drawing moves: a change of mode or size must not replay the chart.
    const calm = !first || reduced.matches || theme.duration === 0 || figure.closest('[data-ak-motion="quiet"],[data-ak-pref-motion="less"]') !== null;
    chart.setOption(buildOption(spec, forced.matches ? forcedTheme(theme) : theme, { rtl, still: calm, decal: highContrast() }), true);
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
