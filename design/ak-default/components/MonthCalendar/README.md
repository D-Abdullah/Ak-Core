A month that says what each day holds and lets a person choose a day. It is the DatePicker grid with a second line per day. Anatomy: month heading with previous and next, grid, the chosen day in words, a note on the numbers or limits.

- **Use it for:** Choosing a day when the free places or the price differ by day.
- **Don't use it for:** A known date (DatePicker or typed fields); a schedule with hours (a list or a timetable).
- **Platforms:** all · **ARIA pattern:** grid (arrow keys) + status (chosen day) · **Angular:** @angular/aria grid · **React Native:** platform calendar list

**Variants**

| Variant | Use when |
| --- | --- |
| states | Free, 2 left, Full, Closed. |
| price or count | A number per day; one line under the grid says what the number is, and the day name says it in full. |
| loading | Per month: skeleton in every day, aria-busy, no day can be chosen. |
| nothing free | Says so and offers the next free day. |
| week strip | One week for phones, same grid and keys; previous and next move by week. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-label on a day | full date + what it holds | The only name of the day; never the number alone. |
| aria-disabled="true" | full, closed, past, loading | The day can be focused and read, not chosen. |
| ak-month | CustomEvent: step or date | The product loads and renders that month or week. |
| data-date on a day | YYYY-MM-DD | The day as a calendar date. It has no time zone: do not turn it into an instant without the time zone of the place. |
| ak-day | CustomEvent: date, label | A day was chosen. date is the data-date of the day, label its name in the language of the page. |
| disabled | previous / next button | At the limit of the allowed range, with the limit in words under the grid. |

**States**

| State | Behaviour |
| --- | --- |
| today | Dot above the number + aria-current="date". |
| chosen | Accent fill + the day in words below. |
| few left | The count in words, semibold. |
| full / closed / past | Number struck through; Full or Closed in words. |
| loading | Skeleton. |
| error | Alert with Try again in place of the grid; never an empty month that reads as a full month. |

**Accessibility** — Role: grid + status Keyboard: One tab stop. Arrows day and week (mirrored in RTL), Home/End week ends, Page Up/Down month (week in the strip), Enter or Space chooses. Screen reader: Each day is read with its date and what it holds; the chosen day is announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what the numbers are. Load one month at a time and keep the heading while it loads.  
**Don't:** Colour or a dot as the only sign of what a day holds. A second calendar engine: use this grid.

**Tokens used** (from `exports/ak-components.css`): `--ak-hc-edge`, `--ak-hit`, `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-action-disabled-bg`, `--color-action-disabled-text`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-overlay`, `--color-bg-selected`, `--color-border-overlay`, `--color-border-selected`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--elevation-overlay`, `--focus-ring-offset`, `--font-size-body-sm`, `--font-size-body-sm-ar`, `--font-size-caption`, `--font-size-caption-ar`, `--font-text`, `--font-weight-medium`, `--font-weight-regular`, `--font-weight-semibold`, `--line-height-tight`, `--radius-card`, `--radius-control`, `--radius-full`, `--size-screen`, `--size-target-touch`, `--space-16`, `--space-2`, `--space-24`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inset-sm`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
