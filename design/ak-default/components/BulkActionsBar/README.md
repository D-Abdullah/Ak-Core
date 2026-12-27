Appears when rows are selected: count, scope, 2–3 actions, clear.

- **Use it for:** DataGrid, List with selection.
- **Don't use it for:** Single-row actions.
- **Platforms:** Admin · **ARIA pattern:** region + status · **Angular:** native buttons · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| page scope | "20 selected on this page" + "Select all 248". |
| all scope | "All 248 selected" + "Select only this page". |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="region" aria-label |  |  |
| role="status" | count | Announced on change. |

**States**

| State | Behaviour |
| --- | --- |
| working | The running action is aria-busy and says what it does; the others stay usable. |
| partial failure | The bar says how many succeeded and failed, what is unchanged, and offers to try the failed ones again. |
| enter | Slides up (reduced motion: appears). |
| destructive | Last, then confirmation naming the count. |

**Accessibility** — Role: region Keyboard: Reachable right after the grid; Escape clears selection. Screen reader: Count announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say the scope in words.  
**Don't:** Delete without count in the confirmation.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--color-action-disabled-bg`, `--color-action-ghost-bg-active`, `--color-bg-hover`, `--color-bg-inverse`, `--color-bg-selected`, `--color-border-inverse`, `--color-text-inverse`, `--color-text-primary`, `--elevation-overlay`, `--font-weight-semibold`, `--radius-card`, `--space-4`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`
