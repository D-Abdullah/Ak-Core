Picks several values from a long list; chosen values show as removable chips.

- **Use it for:** Services, tags, assignees (> 7 options).
- **Don't use it for:** ≤ 7 options (checkbox group); one value (Combobox).
- **Platforms:** Web · Admin · **ARIA pattern:** combobox + listbox (multi) · **Angular:** @angular/aria listbox · **React Native:** sheet with checkboxes

**Variants**

| Variant | Use when |
| --- | --- |
| open | Checkbox options, count + clear in the list footer. |
| closed | Chips wrap; "+3 more" after 2 rows. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-multiselectable="true" | listbox |  |
| chip remove button | aria-label "Remove <value>" |  |

**States**

| State | Behaviour |
| --- | --- |
| active option | bg-hover + hairline. |
| selected | Checked box. |
| chip focus | Ring on the remove button. |
| long value | The chip label ends in an ellipsis and carries the full value in title; the remove button stays visible and its name has the full value; options wrap. |

**Accessibility** — Role: combobox + listbox (multi) Keyboard: As Combobox; Space/Enter toggles; Backspace in empty input focuses the last chip. Screen reader: "2 selected" announced after each change.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the list open while choosing several.  
**Don't:** Hiding what is selected behind a count only.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-focus`, `--border-width-hairline`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-bg-active`, `--color-bg-hover`, `--color-border-subtle`, `--color-focus-ring`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--focus-ring-offset`, `--font-text`, `--radius-full`, `--radius-pill`, `--size-icon-sm`, `--size-target-pointer`, `--space-2`, `--space-24`, `--space-4`, `--space-8`, `--space-80`, `--space-inline-sm`, `--space-inset-sm`
