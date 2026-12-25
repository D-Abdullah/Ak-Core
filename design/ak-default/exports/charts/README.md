# Charts

The adapter of AK Default for bar, line, area, donut and sparkline charts, on Apache ECharts (ADR-0024). The rules for drawing a chart are in the foundation *Sample data* and in the ChartKit card.

## Use

1. Install `echarts` at exactly **6.1.0** in the product.
2. Write the figure as the ChartKit card does: title, one sentence, the table, and a still SVG for readers without script.
3. Load the adapter on demand and mount it:

```js
const { mountChart } = await import('./ak-charts.js');
const chart = mountChart(document.querySelector('figure[data-ak-chart="line"]'));
```

The table of the figure is the data. A `data-short` on a row heading is the name on the axis; the number of decimals comes from the cells. To pass data instead, give `mountChart(figure, { spec })`: `{ type, title, summary, categoryLabel, categories, shortCategories, series: [{ name, values, emphasis }], decimals, format }`. New data goes through `chart.update(spec)`; `chart.destroy()` gives the still drawing back.

`renderChartSVG(spec, { width, height, rtl })` returns the drawing as an SVG string for a server. It names the colour tokens, so it follows the mode of the page without script.

## What the adapter does

- Colours, sizes and type come from the tokens where the figure stands. It draws again when the mode, the brand, the language, the direction or the width changes.
- Patterns are on in high contrast and forced colours. There is no motion under reduced motion.
- On a right-to-left page the categories run from right to left and the value axis stands on the right. `plotDirection: 'ltr'` keeps the plot left to right.
- The plot takes keyboard focus: Left and Right move along the values, Up and Down change the series, Home and End jump, Escape closes the tooltip. Each value is announced.
- The tooltip is drawn inside the SVG, so a strict content security policy needs no `unsafe-inline`.
- It does not load data: loading and error states are the markup of the ChartKit card.

## Size

At most 200,000 bytes compressed, all modules included. `qa/behaviour.test.ts` bundles the adapter and fails above the limit. Only the owner raises it.

## Licences

A product that bundles these charts ships the licence and notice files of `echarts` (Apache-2.0, with `LICENSE` and `NOTICE`), `zrender` (BSD-3-Clause) and `tslib` (0BSD). ECharts holds parts of d3 (BSD-3-Clause), named in its `LICENSE`.
