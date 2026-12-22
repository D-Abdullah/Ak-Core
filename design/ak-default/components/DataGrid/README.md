Admin data grid built on Table: toolbar, sticky first column (exactly 200 px; from 480 px up, below that the grid scrolls as a whole), sort, selection with bulk bar, column visibility, density, one-cell inline edit, column priorities. For frozen extra columns and grouping use DataGridAdvanced.

- **Use it for:** Managing many records.
- **Don't use it for:** Fewer than ~10 rows or read-only summaries (Table, List).
- **Platforms:** Admin · **ARIA pattern:** table (Tab moves between controls; cell navigation with role=grid is DataGridAdvanced) · **Angular:** CDK table, virtual scroll · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| ready | Caption with total. |
| editing | One cell editor; error under the value; Enter saves, Escape cancels. |
| loading / empty / no results / load error | As Table, filters kept. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-priority | 2 \| 3 | Hidden below 768 / 1024 px — no horizontal page scroll. |
| aria-sort | th |  |
| row checkbox label | "Select INV-…" |  |

**States**

| State | Behaviour |
| --- | --- |
| selected | Selected fill incl. sticky cell. |
| cell invalid | Danger outline + message in the row. |
| density | compact / default, remembered per user. |

**Accessibility** — Role: table (grid role only when cells are navigated with arrows: DataGridAdvanced) Keyboard: Tab through links, checkboxes, editors; Enter edits/saves; Escape cancels. Screen reader: Caption with total; result count in a live region after filtering.

**Forced colours** — Current page in SelectedItem / SelectedItemText; the active cell keeps an outline; selected rows also carry the checked checkbox.

**Do:** Toolbar: search, filter, columns, density, one primary action.  
**Don't:** Errors as toasts. Toggles in the toolbar.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-selected`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--density-row-height`, `--focus-ring-offset`, `--font-weight-medium`, `--font-weight-regular`, `--font-weight-semibold`, `--input-border-invalid`, `--radius-xs`, `--size-field`, `--size-icon-sm`, `--size-target-pointer`, `--size-underline-offset`, `--space-128`, `--space-160`, `--space-2`, `--space-4`, `--space-40`, `--space-8`, `--space-inline-sm`, `--space-inline-xs`, `--z-raised`
