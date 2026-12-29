One component for a period: presets first, two typed fields, one calendar showing the range.

- **Use it for:** Report periods, list filters.
- **Don't use it for:** Two unrelated single date fields.
- **Platforms:** Web · Admin · **ARIA pattern:** group + dialog with grid · **Angular:** @angular/aria grid + CDK overlay · **React Native:** platform picker ×2

**Variants**

| Variant | Use when |
| --- | --- |
| presets + custom | Last 7 days, this month, this quarter, custom. |
| phone | Presets as wrapping chips above the calendar; fields stacked. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| fieldset + legend |  | Fields named "Period from" / "Period to". |
| aria-pressed | preset buttons |  |
| calendar days |  | Width on a narrow phone as in DatePicker; presets and typed fields are the full-size way. |

**States**

| State | Behaviour |
| --- | --- |
| range | Start/end filled, days between selected tint. |
| end before start | Prevented; second click before start becomes the new start. |
| CSS zoom | Known limit: under the CSS property zoom (above 1, not the zoom of the browser) a tall calendar that the browser centres runs above and below the screen. Place it beside its control with position-area, or cap a centred one with a class of your own: `.your-class[popover] { max-block-size: calc(100% - var(--space-16)); }`. |

**Accessibility** — Role: group + dialog with grid Keyboard: As DatePicker; Enter sets start then end. Screen reader: Range length echoed in the hint ("5 days").

**Forced colours** — Start and end days are drawn in SelectedItem / SelectedItemText; days in the range get a dashed CanvasText outline; today keeps its dot.

**Do:** Show the length of the period.  
**Don't:** Presets nobody uses — keep the ones the data shows.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-hover`, `--color-bg-selected`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-primary`, `--density-control-height`, `--density-row-height`, `--focus-ring-offset`, `--font-size-body-md`, `--font-weight-semibold`, `--radius-control`, `--radius-xs`, `--space-16`, `--space-160`, `--space-2`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-sm`
