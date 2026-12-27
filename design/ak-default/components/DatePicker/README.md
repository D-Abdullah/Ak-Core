Typed date field with a calendar helper. Week start, month and day names come from the locale (ar-EG starts Saturday, ar-SA Sunday, ar-AE and en-GB Monday, en-US Sunday). Western digits; optional Hijri line.

- **Use it for:** Dates near today: due dates, deadlines.
- **Don't use it for:** Known dates like birth dates (plain typed field, no calendar); periods (DateRangePicker).
- **Platforms:** all · **ARIA pattern:** textbox + dialog with grid · **Angular:** @angular/aria grid + CDK overlay · **React Native:** platform date picker

**Variants**

| Variant | Use when |
| --- | --- |
| open | Calendar popup with month heading (live), today dot, selected fill. |
| blocked days | Closed days struck through and disabled, reason under the grid. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| inputmode="numeric" |  | Typed path always complete. |
| format hint | aria-describedby | Shown, never only placeholder; readable date + Hijri echo. |
| role="grid" | calendar | Days are buttons with full-date names. Seven days of 48 px do not fit on a narrow phone: a day keeps its full height (48 px in APP, 44 px on mobile Web) and is as wide as its column, for example 40.8 px at 320 px with page margins of 16 px. The typed field is the full-size way to enter a date. |

**States**

| State | Behaviour |
| --- | --- |
| today | Dot + aria-current="date". |
| selected | Accent fill. |
| disabled | Disabled text + line-through + reason. |
| invalid | "31/02 does not exist. Did you mean 28/02?" |
| CSS zoom | Known limit: under the CSS property zoom (1.5 or more, not the zoom of the browser) a tall calendar that the browser centres runs above and below the screen. Place it beside its control with position-area, or cap a centred one with a class of your own: `.your-class[popover] { max-block-size: calc(100% - var(--space-16)); }`. |

**Accessibility** — Role: textbox + dialog with grid Keyboard: Arrows day/week (mirrored in RTL), Page Up/Down month, Home/End week start/end, Enter selects, Escape closes to the field. Screen reader: Days read as "Sunday, 14 March 2027"; month change announced.

**Forced colours** — The selected day is drawn in SelectedItem / SelectedItemText; today keeps its dot in CanvasText; disabled days stay struck through.

**Do:** Parse 14-3-27, 14/03/2027 and Arabic-Indic digits.  
**Don't:** Day/month/year dropdowns. Read-only field that only opens a calendar.

**Tokens used** (from `exports/ak-components.css`): `--ak-hc-edge`, `--ak-hit`, `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-action-disabled-bg`, `--color-action-disabled-text`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-overlay`, `--color-bg-selected`, `--color-border-overlay`, `--color-border-selected`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-primary`, `--density-control-height`, `--elevation-overlay`, `--focus-ring-offset`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--radius-card`, `--radius-control`, `--radius-full`, `--size-field`, `--size-screen`, `--size-target-touch`, `--space-16`, `--space-2`, `--space-24`, `--space-4`, `--space-inline-sm`, `--space-inset-sm`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
