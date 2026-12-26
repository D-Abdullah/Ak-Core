Rows of records with sortable columns, selection and row actions. Static table semantics (the interactive grid is DataGridAdvanced).

- **Use it for:** Comparing records.
- **Don't use it for:** Layout; &lt; 3 columns of one record (description list).
- **Platforms:** Web · Admin · **ARIA pattern:** table (selected rows: data-selected + a labelled checkbox) · **Angular:** CDK table · **React Native:** FlatList rows

**Variants**

| Variant | Use when |
| --- | --- |
| ready | Caption with count, sticky header. |
| cards (data-stack) | In a narrow container each row is a card and each cell names its column (data-label). The markup states role=table, rowgroup, row and cell. |
| loading | Skeleton rows in the table shape, aria-busy. |
| empty / no results | Message + a way out (clear filters). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-sort | ascending \| descending | On the sorted th. |
| data-selected |  | Selected row (bar on the inline start edge). The row's labelled checkbox carries the state for assistive technology; aria-selected belongs to grids only. |
| data-numeric |  | End-aligned tabular figures. |

**States**

| State | Behaviour |
| --- | --- |
| hover row | bg-hover. |
| selected | bg-selected + bar. |
| loading | Skeleton. |
| empty | Empty state. |

**Accessibility** — Role: table Keyboard: Tab through interactive cells; sort buttons Enter/Space. Screen reader: Caption names the table; sort state announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name row actions with the record ("Options for REQ-…").  
**Don't:** Spinner over the table. Truncating ids.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-skeleton`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-inset`, `--density-row-height`, `--density-text-body`, `--duration-loop`, `--easing-standard`, `--focus-ring-offset`, `--font-size-caption`, `--font-text`, `--font-weight-medium`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--size-field`, `--size-icon-sm`, `--size-icon-xl`, `--size-target-pointer`, `--size-visually-hidden`, `--space-12`, `--space-128`, `--space-160`, `--space-20`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-96`, `--space-inline-md`, `--space-inline-xs`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-sm`, `--z-raised`
