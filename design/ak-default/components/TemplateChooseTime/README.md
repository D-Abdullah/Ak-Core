Asks when to call: a day, a window of that day and the time zone, with a plain answer when a day has no free window.

- **Use it for:** A call or a delivery window after a request.
- **Don't use it for:** A full calendar product; a choice with a price per slot.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content; every figure is sample data. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| landmarks | banner, main, contentinfo | Skip link first, one h1. |

**States**

| State | Behaviour |
| --- | --- |
| day with free windows | Windows are radios; the choice is repeated in words. |
| day with no free window | Says so and leads to the next day that has one. |
| nothing chosen | The error is named on submit. |
| time zone | Shown beside the windows and can be changed. |

**Accessibility** — Role: page Keyboard: Arrow keys move inside days and windows; Tab moves between the groups. Screen reader: One h1; days and windows are fieldsets with legends; the summary is a status.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Always show the time zone. Offer the next free day.  
**Don't:** An empty list with no explanation.

**Tokens used** (from `exports/ak-components.css`): `--space-8`, `--space-inline-sm`, `--space-inline-xl`, `--space-stack-lg`
