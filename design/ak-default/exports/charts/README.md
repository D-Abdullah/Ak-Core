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

The table of the figure is the data. A `data-short` on a row heading is the name on the axis; the least number of decimals comes from the cells. A number with more decimals is written in full, up to 15 significant digits; to round it, give a `format`, which writes the value axis too.

A cell is read by a fixed grammar, so that the chart never shows another amount than the table:

- digits 0-9, Arabic-Indic or Persian; `.` or `٫` before the decimals;
- optional groups of exactly three digits, split by `,`, `٬` or a space;
- at most one sign (`+`, `-` or `−`) and one unit before or after: a percent sign, a currency sign, an ISO 4217 code or a common Arabic currency name or short form;
- all digits in one text node: `<b>40</b>` and `40 <span>¤</span>` are read, but `40<sup>1</sup>`, `12<br>500` and digits split by a comment are refused;
- the number as the reader sees it: a form control (its value is not in the text), a sign or number inside `<del>`, `<s>`, `<strike>` or an element of the cell that is `hidden`, `display: none` or `visibility: hidden`, and a sign cut off from its number by a line break or a block (`-<br>40`) are refused. No other styling is looked at: a number with `opacity: 0` or a line-through from a style is read. A cell, row or table hidden as a whole is read, except under `visibility: collapse`, where a number inside an element of the cell is refused;
- an empty cell or a dash alone is a missing value.

Anything else (`12,50`, `1.2.3`, `1e3`, `about ten`, `(40)`, more than 15 digits, a merged or missing cell) is not guessed: the chart is not drawn, the table is opened, one sentence says so and the console names row and column. To write a cell in your own way, put the plain number in `data-value` (`data-value="1200000"` beside `1.2M`); it wins over the text. A donut also refuses a negative value. To pass data instead, give `mountChart(figure, { spec })`: `{ type, title, summary, categoryLabel, categories, shortCategories, series: [{ name, values, emphasis }], decimals, format }`. New data goes through `chart.update(spec)`; `chart.destroy()` gives the still drawing back.

`renderChartSVG(spec, { width, height, rtl })` returns the drawing as an SVG string for a server. It names the colour tokens, so it follows the mode of the page without script.

## What the adapter does

- Names on the axis stand level and all of them are written when the widest one and 8 px fit the place of one. Otherwise all are turned, so that each bar keeps its name. A turned name longer than twelve times the text size, or than 40% of the picture, ends in `…`; the tooltip, the announcement and the table keep all of it. For long names give a `data-short`.
- With so many values that names do not fit level and one has less than one and a half times the text size of room, such as a month of days on a phone, the axis names every second or third value (or fewer) at even distances from the first one on. This is intended: the tooltip, the announcement and the table have every value.
- A bar chart with one series writes each value above its bar and then has no value axis. When the widest value and a little room do not fit the place of one bar, no bar carries a value and the value axis is shown: all of them or none.
- `renderChartSVG` has no page to measure texts in and estimates their widths, so a server drawing may leave out a name that would overlap.
- Colours, sizes and type come from the tokens where the figure stands. It draws again when the mode, the brand, the language, the direction or the width changes.
- Patterns are on in high contrast and forced colours. There is no motion under reduced motion.
- On a right-to-left page the categories run from right to left and the value axis stands on the right. `plotDirection: 'ltr'` keeps the plot left to right.
- The plot takes keyboard focus: Left and Right move along the values, Up and Down change the series, Home and End jump, Escape closes the tooltip. Each value is announced.
- The tooltip runs the way of the page, with the name at the start and the value at the end. It is built from elements and text, without HTML strings or style attributes, so a strict content security policy needs no `unsafe-inline`. Its layout is in the component style sheet of AK Default.
- It does not load data: loading and error states are the markup of the ChartKit card.

## Size

At most 200,000 bytes compressed, all modules included. `qa/behaviour.test.ts` bundles the adapter and fails above the limit. Only the owner raises it.

## Licences

A product that bundles these charts ships the licence and notice files of `echarts` (Apache-2.0, with `LICENSE` and `NOTICE`), `zrender` (BSD-3-Clause) and `tslib` (0BSD). ECharts holds parts of d3 (BSD-3-Clause), named in its `LICENSE`.
