Filter button with active count, removable filter chips, clear all and live result count; filters live in the URL.

- **Use it for:** Lists and grids.
- **Don't use it for:** Hidden filters remembered silently.
- **Platforms:** Web · Admin · **ARIA pattern:** group of form controls · **Angular:** forms · **React Native:** sheet

**Variants**

| Variant | Use when |
| --- | --- |
| active | Chips + clear all. |
| panel | Popover with grouped options showing counts; apply button names the result. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-expanded | filter button |  |
| chip remove label | "Remove Status: Confirmed" |  |
| role="status" | count |  |

**States**

| State | Behaviour |
| --- | --- |
| none active | Button only, no chips. |
| no results | Table no-results with "Clear filters". |
| long value | Chip label ends in an ellipsis with the full value in title and in the remove button name; the remove button never leaves the screen. |

**Accessibility** — Role: group + dialog Keyboard: Panel: Tab through, Escape closes to the button. Screen reader: Result count announced without moving focus.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show counts next to options.  
**Don't:** Applying on every click on slow lists — use an apply button there.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--border-width-hairline`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-bg-active`, `--color-bg-hover`, `--color-focus-ring`, `--color-text-primary`, `--color-text-secondary`, `--font-text`, `--radius-full`, `--radius-pill`, `--size-icon-sm`, `--size-popover`, `--size-target-pointer`, `--size-target-touch`, `--space-160`, `--space-2`, `--space-24`, `--space-32`, `--space-4`, `--space-8`, `--space-80`, `--space-inline-sm`, `--space-inline-xs`
