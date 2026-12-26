The first page of a working day: the requests that need the reader, each with why and one action, then the dates of the week, a chart with its table and the open count.

- **Use it for:** The start page of a tool where people answer work.
- **Don't use it for:** A wall of figures before the work; a chart without a summary.
- **Platforms:** Admin · **ARIA pattern:** navigation + main; chart with its table · **Angular:** route · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| today | One primary action, on the most urgent item. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| needs-you list | list | Status, request number, title, reason, one action. |
| chart | ChartKit markup | Summary sentence and table. |

**States**

| State | Behaviour |
| --- | --- |
| nothing waiting | Say so and name the next date; EmptyState. |
| loading | Skeleton in the shape of the list and the chart. |

**Accessibility** — Role: main Keyboard: Menu, then the link and the action of each item in order. Screen reader: The count is in the list heading; the chart is named and summed up.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say why an item is in the list.  
**Don't:** Figures above the work that waits.

**Tokens used** (from `exports/ak-components.css`): `--ak-bar`, `--border-width-focus`, `--border-width-hairline`, `--chart-area-opacity`, `--chart-bar-gap`, `--chart-bar-radius`, `--chart-grid-width`, `--chart-height`, `--chart-line-width-default`, `--chart-line-width-emphasis`, `--chart-point-size`, `--color-bg-surface`, `--color-border-default`, `--color-dataviz-axis`, `--color-dataviz-cat-1`, `--color-dataviz-cat-2`, `--color-dataviz-cat-3`, `--color-dataviz-grid`, `--color-dataviz-label`, `--color-focus-ring`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--font-size-caption`, `--font-size-caption-ar`, `--font-text`, `--font-weight-semibold`, `--radius-xs`, `--size-dash-gap`, `--size-dash-length`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-stack-sm`
