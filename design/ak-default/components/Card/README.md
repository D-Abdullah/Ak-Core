A self-contained summary of one object, optionally a single link or selectable.

- **Use it for:** Venue, package and product grids.
- **Don't use it for:** Comparing many fields across items (Table).
- **Platforms:** all · **ARIA pattern:** article / group · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| link | Title link stretched over the card; hover raises. |
| selectable | Checkbox in the corner; selected border + fill. |
| media | Image slot 16:9 with neutral fallback. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| <article> |  | Heading inside. |
| .ak-card__link | one per card | Other controls sit above it (no nested links). |

**States**

| State | Behaviour |
| --- | --- |
| hover | Strong border + raised elevation. |
| focus | Ring around the whole card. |
| selected | Selected border, fill; the checkbox is checked. |
| unavailable | Still a link; a status tag says why (Booked on 14 Mar), never colour or opacity alone. |
| loading | Skeleton in the card shape (aria-hidden) with a polite status message. |
| long title | Wraps; never clamped or cut off. |

**Accessibility** — Role: article Keyboard: One tab stop for the link; extra buttons each one more. Screen reader: Heading level fits the page outline.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Same height rows (the grid stretches cards); let long titles wrap — no line clamp, so the full name stays readable.  
**Don't:** Whole-card onclick without a real link.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--card-bg`, `--card-border`, `--color-bg-selected`, `--color-bg-surface-sunken`, `--color-border-selected`, `--color-border-strong`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--easing-standard`, `--elevation-raised`, `--focus-ring-offset`, `--motion-duration-feedback`, `--radius-card`, `--size-mark`, `--space-160`, `--space-8`, `--space-80`, `--space-inline-lg`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`
