Admin grid with frozen columns, collapsible groups with totals and arrow-key cell navigation (role=grid). Completes DS-35.

- **Use it for:** Large Admin datasets worked cell by cell.
- **Don't use it for:** Simple lists (DataGrid core or Table).
- **Platforms:** Admin · **ARIA pattern:** grid (arrow keys) + rowgroup · **Angular:** CDK table + roving cell focus · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| frozen | First two columns stick at exact widths (160 and 200 px; text wraps inside them) with a divider on the inline end. Below 768 px only the first column (128 px) stays frozen and the second scrolls with the rest. |
| grouped | Group rows with count and total, collapsible. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="grid" aria-rowcount aria-colcount |  |  |
| aria-rowindex / aria-colindex |  |  |
| roving tabindex | one cell tabbable |  |

**States**

| State | Behaviour |
| --- | --- |
| active cell | Focus ring inside the cell (forced colours: a Highlight outline inside the cell), never under a frozen column or the sticky header. |
| collapsed group | Chevron points along the reading direction. |

**Accessibility** — Role: grid Keyboard: Arrows move cells (mirrored in RTL), Home/End row ends, Ctrl+Home/End grid ends, Enter edits, Escape cancels, Tab leaves the grid. Screen reader: Row and column position announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Virtualise rows beyond ~200, keep aria-rowcount real. Move the active cell with cell.focus({ preventScroll: true }) followed by cell.scrollIntoView({ block: 'nearest', inline: 'nearest' }): the scroll container's scroll-padding (frozen column widths, header row and ring) then keeps the cell in the visible area. A plain focus() may leave it under a frozen column.  
**Don't:** Grid role without full keyboard support. Content-sized frozen columns: the scroll-padding only matches fixed widths.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-selected`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--density-row-height`, `--focus-ring-offset`, `--font-weight-medium`, `--font-weight-regular`, `--font-weight-semibold`, `--input-border-invalid`, `--radius-xs`, `--size-field`, `--size-icon-sm`, `--size-target-pointer`, `--size-underline-offset`, `--space-128`, `--space-160`, `--space-2`, `--space-4`, `--space-40`, `--space-8`, `--space-inline-sm`, `--space-inline-xs`, `--z-raised`
