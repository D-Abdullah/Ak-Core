// AK Default — charts: turns a chart description and a theme into an Apache ECharts option.
// It is pure: it reads no page and draws nothing, so the browser adapter (ak-charts.js) and server rendering give the same chart.
// It does not choose colours or sizes of its own: every one comes in with the theme.

/** The chart types the adapter draws. */
export const CHART_TYPES = ['bar', 'line', 'area', 'donut', 'sparkline'];

const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond'];
const DASHES = ['solid', [6, 4], [2, 3], [10, 4, 2, 4]];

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

/**
 * A number as the chart writes it: the description's own format, or Western digits with grouping.
 * spec.decimals is the least number of decimals. More are written when the number has them, so that no value is shown rounded.
 * Only 15 significant digits count: beyond them a sum such as 0.1 + 0.2 holds nothing but the error of the machine.
 */
export function formatValue(spec, n) {
  if (missing(n)) return '—';
  if (spec.format) return spec.format(n);
  const least = spec.decimals ?? 0;
  const most = n ? 14 - Number(n.toExponential(14).split('e')[1]) : 0;
  // Older browsers refuse more than 20 decimals, but they count significant digits at any size.
  if (most > 20 && Number(n.toFixed(20)) !== Number(n.toPrecision(15))) return n.toLocaleString('en-US', { maximumSignificantDigits: 15 });
  return (n || 0).toLocaleString('en-US', { minimumFractionDigits: least, maximumFractionDigits: Math.max(least, Math.min(most, 20)) }); // || 0: never "-0"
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

// The room that the value axis takes: its widest number and the space to the plot, and at least 48 px. The numbers are the round
// ones that the library chooses for about five steps from zero, or from the lowest value, to the highest one.
function axisRoom(spec, measure) {
  const values = spec.series.flatMap((s) => s.values).filter((v) => !missing(v));
  const low = Math.min(0, ...values), high = Math.max(0, ...values), rough = (high - low) / 5;
  if (!(rough > 0)) return 48;
  const size = 10 ** Math.floor(Math.log10(rough)), part = rough / size;
  const step = size * (part < 1.5 ? 1 : part < 2.5 ? 2 : part < 4 ? 3 : part < 7 ? 5 : 10);
  const ends = [Math.floor(low / step), Math.ceil(high / step)].map((n) => Number((n * step).toPrecision(12)));
  return Math.max(48, ...ends.map((v) => Math.ceil(measure(formatValue({ ...spec, decimals: 0 }, v))) + 8));
}

/**
 * The ECharts option of one chart.
 * view.rtl: the categories and the axes run from right to left. view.still: no animation. view.decal: patterns on top of colours.
 * view.width: the width of the drawing in pixels, and view.textWidth(text): the width of a text in the chart's font. Without the
 * second one the width of a text is estimated; without the first one the category names are never turned.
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
  const line = { color: theme.axis, width: theme.gridWidth };
  // A turned name has a longest length, so that it does not take the height of the plot: the tooltip, the status and the table say all of it.
  // The picture is written left to right, so a mark after the ellipsis keeps it at the end of an Arabic name, not before its first word.
  const names = spec.categories.map((name, i) => String(spec.shortCategories?.[i] || name));
  const measure = view.textWidth ?? ((label) => label.length * theme.fontSize * 0.6);
  // Every bar of one series carries its value, and then there is no value axis. All of them or none: only when the widest value,
  // which is written semibold (up to a tenth wider than the measure), fits the place of one bar with a little room beside it.
  const labelled = bar && spec.series.length === 1 && (!view.width
    || spec.series[0].values.every((v) => missing(v) || measure(formatValue(spec, v)) * 1.1 + 4 <= (view.width - 16) / names.length));
  const place = view.width ? (view.width - 16 - (labelled ? 0 : axisRoom(spec, measure))) / names.length : Infinity;
  // Names fit level with a little room between them. If they do not, and a name has a line of room, all are turned, so that none
  // is left out. With less room (a month of days on a phone) every second or third one is named, at even distances: left to itself
  // the library can take one too many and then hides what overlaps. Without a width or a measure it may still hide a name.
  const widest = Math.max(...names.map(measure)), fits = widest + 8 <= place, sure = Boolean(view.width && view.textWidth);
  const turned = !spark && !fits && place >= theme.fontSize * 1.5;
  const step = sure && fits ? 1 : Math.max(sure ? 2 : 1, Math.ceil(widest * 1.3 / place));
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
      axisLabel: { ...text, ...(turned ? { interval: 0, rotate: rtl ? -45 : 45, width: Math.min(theme.fontSize * 12, view.width * 0.4), overflow: 'truncate', ellipsis: '…\u200f' } : sure || step > 1 ? { hideOverlap: !sure, interval: step - 1 } : { hideOverlap: true }), formatter: (value, i) => spec.shortCategories?.[i] || value },
    },
    yAxis: {
      type: 'value', show: !spark && !labelled, position: rtl ? 'right' : 'left', scale: spark,
      // The library rounds every tick to the decimals of the step, so a tick written in full has those decimals and no more.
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
