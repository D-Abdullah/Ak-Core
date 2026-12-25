Library-neutral chart rules and SVG references (DS-33): data-viz tokens, hairline grid, direct labels, accessible name + summary + table view. The plot area stays LTR in both directions; titles, legends and labels follow the page. The drawing follows its container; never scale it with a viewBox.

- **Use it for:** Bar, line, donut, sparkline in Web/Admin/APP.
- **Don't use it for:** Charts for 1–3 numbers (KpiStat) or exact lookups (Table).
- **Platforms:** Web · Admin · **ARIA pattern:** img + table alternative · **Angular:** SVG + data table · **React Native:** react-native-svg

**Variants**

| Variant | Use when |
| --- | --- |
| bar | Values on bars; highlight the point that matters. |
| line | Direct end labels; target dashed. |
| adapter | Library theme reads the same tokens (e.g. ECharts, Victory Native) — chosen at AK1. |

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

**Accessibility** — Role: img (+ table alternative) Keyboard: Table view reachable; interactive tooltips must also work on focus. Screen reader: Title + summary; table for values.

**Forced colours** — Series lose their token colours: every series keeps a name in the legend and a direct label or a pattern (dash), so it is never identified by colour alone. Brand marks and data swatches that must keep their colour use data-ak-forced-color-keep.

**Do:** ≤ 8 categorical series; order colors.  
**Don't:** Red/green as series. Legend-only identification.

**Tokens used** (from `exports/ak-components.css`): `--ak-bar`, `--chart-area-opacity`, `--chart-bar-gap`, `--chart-bar-radius`, `--chart-grid-width`, `--chart-height`, `--chart-line-width-default`, `--chart-line-width-emphasis`, `--chart-point-size`, `--color-bg-surface`, `--color-dataviz-axis`, `--color-dataviz-cat-1`, `--color-dataviz-cat-2`, `--color-dataviz-cat-3`, `--color-dataviz-grid`, `--color-dataviz-label`, `--color-text-primary`, `--color-text-secondary`, `--font-size-caption`, `--font-size-caption-ar`, `--font-text`, `--font-weight-semibold`, `--size-dash-gap`, `--size-dash-length`, `--space-16`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-inline-md`, `--space-inline-sm`, `--space-stack-sm`
