Navigable hierarchy with expand/collapse and selection.

- **Use it for:** Branches › halls, categories, folders in Admin.
- **Don't use it for:** Two levels or less (grouped list).
- **Platforms:** Admin · **ARIA pattern:** tree · **Angular:** @angular/aria tree · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| single select | aria-selected on one item. |
| with counts | Children count at the end. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="tree" / "treeitem" / "group" |  | APG tree. |
| aria-expanded aria-level aria-selected |  |  |
| roving tabindex |  | One tab stop. |

**States**

| State | Behaviour |
| --- | --- |
| active | Focus ring. |
| selected | Selected fill, bold. |
| collapsed | Chevron points to the reading direction. |

**Accessibility** — Role: tree Keyboard: Up/Down move; Right opens/enters, Left closes/goes to parent (swapped in RTL); Home/End; type-ahead. Screen reader: Level, position, expanded state.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Load children lazily with a loading row.  
**Don't:** More than 4 levels.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--color-bg-hover`, `--color-bg-selected`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--density-icon-size`, `--density-row-height`, `--font-weight-semibold`, `--radius-control`, `--space-20`, `--space-4`, `--space-inline-xs`, `--space-inset-sm`
