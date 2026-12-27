Filter button with a neutral active count, removable filter chips, Clear filters and a live result count; filters live in the URL.

- **Use it for:** Lists and grids.
- **Don't use it for:** Hidden filters remembered silently.
- **Platforms:** Web · Admin · **ARIA pattern:** group + dialog (panel) · **Angular:** forms + CDK overlay · **React Native:** sheet

**Variants**

| Variant | Use when |
| --- | --- |
| active | Chips + Clear filters (the same words as the panel and the no-results state). |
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
| touch density | The chip is 44 px tall (48 px in APP) and its remove button fills the chip end: a hit area of the same size that never overlaps a neighbouring chip or button. |
| CSS zoom | Known limit: under the CSS property zoom (1.5 or more, not the zoom of the browser) a tall panel that the browser centres runs above and below the screen. Place it beside its control with position-area, or cap a centred one with a class of your own: `.your-class[popover] { max-block-size: calc(100% - var(--space-16)); }`. |

**Accessibility** — Role: group + dialog Keyboard: Panel: Tab through, Escape closes to the button. Screen reader: Result count announced without moving focus.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show counts next to options.  
**Don't:** Applying on every click on slow lists — use an apply button there.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-bg-active`, `--color-bg-hover`, `--color-bg-surface`, `--color-border-selected`, `--color-border-strong`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--focus-ring-offset`, `--font-size-body-md`, `--font-text`, `--font-weight-semibold`, `--input-border-invalid`, `--opacity-0`, `--radius-full`, `--radius-pill`, `--size-icon-sm`, `--size-popover`, `--size-screen`, `--size-target-pointer`, `--size-target-touch`, `--space-16`, `--space-2`, `--space-24`, `--space-32`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`
