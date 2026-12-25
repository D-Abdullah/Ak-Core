// AK Default — charts: turns a chart description and a theme into an Apache ECharts option.
// It is pure: it reads no page and draws nothing, so the browser adapter (ak-charts.js) and server rendering give the same chart.
// It does not choose colours or sizes of its own: every one comes in with the theme.

/** The chart types the adapter draws. */
export const CHART_TYPES = ['bar', 'line', 'area', 'donut', 'sparkline'];

const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond'];
const DASHES = ['solid', [6, 4], [2, 3], [10, 4, 2, 4]];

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
export function readNumber(text) {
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

const missing = (n) => n === null || n === undefined || Number.isNaN(n);
// A name from the data as one line of text.
const oneLine = (name) => String(name ?? '').replace(/\s+/g, ' ').trim();

/**
 * Why this description cannot be drawn truly, one entry per value: { row, column, category, series, text }. Empty when it can.
 * row and column count as in the table, from 1, with the headings in column 1.
 */
export function drawingProblems(spec) {
  // A part of a ring cannot be less than nothing: the library leaves it out and the other parts look like the whole.
  const below = spec.type !== 'donut' ? [] : (spec.series[0]?.values ?? []).flatMap((v, i) => (v < 0 ? [{ row: i + 1, column: 2, category: spec.categories[i], series: spec.series[0].name, text: String(v) }] : []));
  return [...(spec.problems ?? []), ...below];
}

/**
 * Fails early on a description that would draw a misleading chart.
 * A chart with no category or no series is valid: it is the empty state.
 */
export function checkSpec(spec) {
  if (!CHART_TYPES.includes(spec?.type)) throw new Error(`chart: unknown type "${spec?.type}" (${CHART_TYPES.join(', ')})`);
  if (!spec.title) throw new Error('chart: a chart needs a title');
  if (!spec.summary) throw new Error('chart: a chart needs one sentence that says what to see');
  if (!Array.isArray(spec.categories) || !Array.isArray(spec.series)) throw new Error('chart: categories and series are lists');
  for (const s of spec.series) if (s.values.length !== spec.categories.length) throw new Error(`chart: series "${s.name}" has ${s.values.length} values for ${spec.categories.length} categories`);
  for (const s of spec.series) if (!s.values.every((v) => missing(v) || Number.isFinite(v))) throw new Error(`chart: series "${s.name}" has a value that is not a number`);
  if (spec.series.length > 8) throw new Error('chart: at most 8 series; group the rest');
  if (spec.type === 'donut' && spec.categories.length > 8) throw new Error('chart: a donut has at most 8 parts; group the rest');
}

/** A number as the chart writes it: the description's own format, or Western digits with grouping. */
export function formatValue(spec, n) {
  if (missing(n)) return '—';
  if (spec.format) return spec.format(n);
  const written = n.toLocaleString('en-US', { minimumFractionDigits: spec.decimals ?? 0, maximumFractionDigits: Math.max(2, spec.decimals ?? 0) });
  // A small value that would be rounded away keeps its first two digits: it is not zero.
  if (n && !/[1-9]/.test(written)) return n.toLocaleString('en-US', { maximumSignificantDigits: 2 });
  return written === '-0' ? '0' : written;
}

// The tooltip is a piece of the page, not of the drawing, so it runs the way of the page and Arabic and numbers keep their own order.
// It is built from elements and text only: no HTML string and no style attribute, which a strict content security policy refuses.
function tooltip(spec, params, rtl) {
  const doc = globalThis.document, list = [params].flat(), item = !Array.isArray(params);
  const el = (tag, className, ...children) => { const e = doc.createElement(tag); if (className) e.className = className; e.append(...children); return e; };
  const text = (value) => el('bdi', '', value);
  const box = el('div', 'ak-chart__tip', el('div', '', text(oneLine(item ? list[0].seriesName : list[0].name))));
  box.dir = rtl ? 'rtl' : 'ltr';
  box.setAttribute('aria-hidden', 'true'); // the status of the chart says the value
  for (const p of list) {
    const key = el('i', '');
    key.style.color = p.color;
    box.append(el('div', 'ak-chart__tip-row', el('span', '', key, text(oneLine(item ? p.name : p.seriesName))), text(formatValue(spec, spec.series[p.seriesIndex]?.values[p.dataIndex]))));
  }
  return box;
}

/**
 * The ECharts option of one chart.
 * view.rtl: the categories and the axes run from right to left. view.still: no animation. view.decal: patterns on top of colours.
 */
export function buildOption(spec, theme, view = {}) {
  checkSpec(spec);
  const [wrong] = drawingProblems(spec);
  if (wrong) throw new Error(`chart: cannot draw "${wrong.text}" in row ${wrong.row}, column ${wrong.column}`);
  const { rtl = false, still = true, decal = false } = view;
  const text = { fontFamily: theme.fontFamily, fontSize: theme.fontSize, color: theme.label };
  const strong = { ...text, color: theme.text, fontWeight: 600 };
  const base = {
    animation: !still, animationDuration: theme.duration, animationDurationUpdate: 0,
    color: theme.series,
    textStyle: { fontFamily: theme.fontFamily },
    // The accessible name is the title and the sentence in the page, so the library's generated English label stays off.
    aria: { enabled: true, label: { enabled: false }, decal: { show: decal } },
    tooltip: {
      renderMode: 'html', formatter: (params) => tooltip(spec, params, rtl), confine: true, transitionDuration: 0, backgroundColor: theme.raised, borderColor: theme.border, borderWidth: 1,
      textStyle: { fontFamily: theme.fontFamily, fontSize: theme.fontSize, color: theme.text },
    },
  };

  if (spec.type === 'donut') {
    return {
      ...base,
      tooltip: { ...base.tooltip, trigger: 'item' },
      series: [{
        type: 'pie', name: spec.series[0]?.name, radius: ['58%', '90%'], center: ['50%', '50%'], clockwise: !rtl, startAngle: 90,
        // The names and values are in the legend of the page: labels around a small ring are clipped on a phone.
        label: { show: false }, labelLine: { show: false },
        itemStyle: { borderColor: theme.surface, borderWidth: 2 },
        emphasis: { scale: true, scaleSize: 4 },
        data: spec.categories.map((name, i) => ({ name, value: spec.series[0]?.values[i] ?? null })),
      }],
    };
  }

  const spark = spec.type === 'sparkline', bar = spec.type === 'bar';
  const labelled = bar && spec.series.length === 1; // every bar carries its value, so there is no value axis
  const line = { color: theme.axis, width: theme.gridWidth };
  // With several lines each is also named beside its last value, so that the legend is not the only way to tell them apart.
  // The formatter is a function: as a string, braces in a name would be read as a template.
  const named = (s, i) => {
    if (spec.series.length < 2 || spark) return s.values;
    const last = s.values.findLastIndex((v) => !missing(v));
    return s.values.map((value, at) => (at !== last ? value : {
      value, label: { ...strong, show: true, formatter: () => oneLine(s.name), align: rtl ? 'left' : 'right', position: spec.series.every((o, j) => j === i || missing(o.values[at]) || o.values[at] <= value) ? 'top' : 'bottom' },
    }));
  };
  return {
    ...base,
    tooltip: { ...base.tooltip, trigger: 'axis', axisPointer: { type: bar ? 'shadow' : 'line', lineStyle: line, shadowStyle: { color: theme.grid, opacity: 0.35 } } },
    grid: spark ? { left: 4, right: 4, top: 4, bottom: 4 } : { left: 8, right: 8, top: 24, bottom: 4, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    xAxis: {
      type: 'category', data: spec.categories, inverse: rtl, show: !spark, boundaryGap: bar,
      axisLine: { lineStyle: line }, axisTick: { show: false },
      // Short names keep more of the axis named on a phone; the tooltip, the status and the table use the full ones.
      axisLabel: { ...text, hideOverlap: true, formatter: (value, i) => spec.shortCategories?.[i] || value },
    },
    yAxis: {
      type: 'value', show: !spark && !labelled, position: rtl ? 'right' : 'left', scale: spark,
      axisLabel: { ...text, formatter: (v) => formatValue({ ...spec, decimals: 0 }, v) },
      splitLine: { lineStyle: { color: theme.grid, width: theme.gridWidth } },
    },
    series: spec.series.map((s, i) => (bar
      ? {
        type: 'bar', name: s.name, data: s.values, barMaxWidth: 40, barGap: '15%', barCategoryGap: '30%',
        itemStyle: { borderRadius: [theme.barRadius, theme.barRadius, 0, 0] },
        label: { ...strong, show: labelled, position: 'top', formatter: (p) => formatValue(spec, Number(p.value)) },
      }
      : {
        type: 'line', name: s.name, data: named(s, i),
        symbol: SYMBOLS[i % SYMBOLS.length], symbolSize: theme.pointSize, showSymbol: !spark,
        lineStyle: { width: s.emphasis ? theme.lineEmphasis : theme.lineWidth, type: DASHES[i % DASHES.length] },
        areaStyle: spec.type === 'area' && i === 0 ? { opacity: theme.areaOpacity } : undefined,
      })),
  };
}
