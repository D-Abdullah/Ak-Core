Picks several values from a long list; chosen values show as removable chips.

- **Use it for:** Services, tags, assignees (> 7 options).
- **Don't use it for:** ≤ 7 options (checkbox group); one value (Combobox).
- **Platforms:** Web · Admin · **ARIA pattern:** combobox + listbox (multi) · **Angular:** @angular/aria combobox + listbox · **React Native:** sheet with checkboxes

**Variants**

| Variant | Use when |
| --- | --- |
| open | Checkbox options, count + clear in the list footer. |
| closed | Chips wrap; "+3 more" after 2 rows. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-multiselectable="true" | listbox |  |
| chip remove button | aria-label "Remove `<value>`" |  |

**States**

| State | Behaviour |
| --- | --- |
| active option | bg-hover + hairline. |
| selected | Checked box. |
| chip focus | Ring on the remove button. |
| long value | The chip label ends in an ellipsis and carries the full value in title; the remove button stays visible and its name has the full value; options wrap. |

**Accessibility** — Role: combobox + listbox (multi) Keyboard: As Combobox; Space/Enter toggles; Backspace in empty input focuses the last chip. Screen reader: "2 selected" announced after each change.

**Forced colours** — The active option (the aria-activedescendant target, marked data-active) is a dashed Highlight outline inside the option, so it stays visible when background and shadow are dropped.

**Do:** Keep the list open while choosing several.  
**Don't:** Hiding what is selected behind a count only.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-bg-active`, `--color-bg-hover`, `--color-bg-surface`, `--color-border-selected`, `--color-border-strong`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--focus-ring-offset`, `--font-text`, `--font-weight-semibold`, `--input-border-invalid`, `--opacity-0`, `--radius-full`, `--radius-pill`, `--size-icon-sm`, `--size-target-pointer`, `--size-target-touch`, `--space-2`, `--space-24`, `--space-4`, `--space-8`, `--space-80`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`
