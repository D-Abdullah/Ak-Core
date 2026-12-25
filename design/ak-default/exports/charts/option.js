// AK Default — charts: turns a chart description and a theme into an Apache ECharts option.
// It is pure: it reads no page and draws nothing, so the browser adapter (ak-charts.js) and server rendering give the same chart.
// It does not choose colours or sizes of its own: every one comes in with the theme.

/** The chart types the adapter draws. */
export const CHART_TYPES = ['bar', 'line', 'area', 'donut', 'sparkline'];

const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond'];
const DASHES = ['solid', [6, 4], [2, 3], [10, 4, 2, 4]];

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
  if (spec.series.length > 8) throw new Error('chart: at most 8 series; group the rest');
  if (spec.type === 'donut' && spec.categories.length > 8) throw new Error('chart: a donut has at most 8 parts; group the rest');
}

/** A number as the chart writes it: the description's own format, or Western digits with grouping. */
export const formatValue = (spec, n) => (n === null || n === undefined || Number.isNaN(n) ? '—' : spec.format ? spec.format(n) : n.toLocaleString('en-US', { minimumFractionDigits: spec.decimals ?? 0, maximumFractionDigits: Math.max(2, spec.decimals ?? 0) }));

/**
 * The ECharts option of one chart.
 * view.rtl: the categories and the axes run from right to left. view.still: no animation. view.decal: patterns on top of colours.
 */
export function buildOption(spec, theme, view = {}) {
  checkSpec(spec);
  const { rtl = false, still = true, decal = false } = view;
  const text = { fontFamily: theme.fontFamily, fontSize: theme.fontSize, color: theme.label };
  const strong = { ...text, color: theme.text, fontWeight: 600 };
  const base = {
    animation: !still, animationDuration: theme.duration, animationDurationUpdate: 0,
    color: theme.series,
    textStyle: { fontFamily: theme.fontFamily },
    // The accessible name is the title and the sentence in the page, so the library's generated English label stays off.
    aria: { enabled: true, label: { enabled: false }, decal: { show: decal } },
    // Rich text keeps the tooltip inside the drawing: an HTML tooltip needs style attributes, which a strict content security policy refuses.
    tooltip: {
      renderMode: 'richText', confine: true, transitionDuration: 0, backgroundColor: theme.raised, borderColor: theme.border, borderWidth: 1,
      textStyle: { fontFamily: theme.fontFamily, fontSize: theme.fontSize, color: theme.text },
      valueFormatter: (v) => formatValue(spec, v === undefined || v === '-' || v === null ? null : Number(v)),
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
  // With several lines each is also named beside its last point, so that the legend is not the only way to tell them apart.
  const last = spec.categories.length - 1;
  const named = (s, i) => (spec.series.length < 2 || spark ? s.values : s.values.map((value, at) => (at !== last ? value : {
    value, label: { ...strong, show: true, formatter: s.name, align: rtl ? 'left' : 'right', position: spec.series.every((o, j) => j === i || (o.values[last] ?? 0) <= (value ?? 0)) ? 'top' : 'bottom' },
  })));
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
