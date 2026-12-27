Charts (bar, line, area, donut, sparkline) as static SVG that is there without script, and drawn by the adapter exports/charts where script runs. Anatomy: title, one-sentence summary, legend, plot, table. Rules: data-viz tokens, hairline grid, direct labels, accessible name + summary + table view. On a right-to-left page the categories run from right to left and the value axis stands on the right. The adapter never guesses a number: with a cell it cannot read for certain, or a negative part of a donut, it draws nothing, opens the table and says so. The drawing follows its container; never scale it with a viewBox.

- **Use it for:** Bar, line, donut, sparkline in Web/Admin/APP.
- **Don't use it for:** Charts for 1–3 numbers (KpiStat) or exact lookups (Table).
- **Platforms:** Web · Admin · **ARIA pattern:** img + table alternative · **Angular:** SVG + data table · **React Native:** react-native-svg

**Variants**

| Variant | Use when |
| --- | --- |
| bar | Values on bars; highlight the point that matters. |
| line | Direct end labels; target dashed. |
| area / donut / sparkline | Area under one line; a ring of at most 8 parts whose values stand in the legend; a small line without axes. |
| adapter | mountChart(figure) of exports/charts (Apache ECharts): token colours in every mode, patterns in high contrast, no motion under reduced motion. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<figure>` + `<figcaption>` |  | Title. |
| svg role="img" aria-labelledby/-describedby |  | Name + one-sentence finding. |
| `<details class="ak-chart__data">` |  | The same data as a table; opens without a script. |
| data-ticks="none" | on .ak-chart__plot | No value axis, when every mark has its value beside it. |
| data-emphasis | on .line | The series that matters; one per chart. |

**States**

| State | Behaviour |
| --- | --- |
| loading | Skeleton in chart shape. |
| empty | Axis + sentence. |
| error | Message + reload, filters kept. |
| many values on a phone | With a month of days the axis names every second or third day, at even distances from the first. This is intended: the tooltip, the announcement and the table have every day. A bar chart drawn by the adapter then writes no value above its bars and shows the value axis instead: every bar carries its value only when each value fits its place. |
| cannot be drawn | A value in the table cannot be read, or a donut has a negative part: no drawing, the table is open and one sentence says so; the console names row and column. |

**Accessibility** — Role: img (static) or application (adapter), + table alternative Keyboard: Adapter: Tab to the plot; Left and Right move along the values the way the chart runs, Up and Down change the series, Home and End jump, Escape closes the tooltip. The table view is always reachable. Screen reader: Title + summary; table for values.

**Forced colours** — Series lose their token colours: every series keeps a name in the legend and a direct label or a pattern (dash), so it is never identified by colour alone. Brand marks and data swatches that must keep their colour use data-ak-forced-color-keep.

**Do:** ≤ 8 categorical series; order colors.  
**Don't:** Red/green as series. Legend-only identification.

**Tokens used** (from `exports/ak-components.css`): `--ak-bar`, `--border-width-focus`, `--chart-area-opacity`, `--chart-bar-gap`, `--chart-bar-radius`, `--chart-grid-width`, `--chart-height`, `--chart-line-width-default`, `--chart-line-width-emphasis`, `--chart-point-size`, `--color-bg-surface`, `--color-dataviz-axis`, `--color-dataviz-cat-1`, `--color-dataviz-cat-2`, `--color-dataviz-cat-3`, `--color-dataviz-cat-4`, `--color-dataviz-cat-5`, `--color-dataviz-cat-6`, `--color-dataviz-cat-7`, `--color-dataviz-cat-8`, `--color-dataviz-grid`, `--color-dataviz-label`, `--color-focus-ring`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--font-size-caption`, `--font-size-caption-ar`, `--font-text`, `--font-weight-semibold`, `--radius-xs`, `--size-dash-gap`, `--size-dash-length`, `--space-12`, `--space-16`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-stack-sm`
