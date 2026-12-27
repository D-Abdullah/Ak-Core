Planned work: a dark band with the time of return, then what still works and what is kept.

- **Use it for:** A planned stop of the whole product.
- **Don't use it for:** A failure nobody planned.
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
| closed for work | Return time with its time zone; contact for urgent cases. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1 with the time of return in the text under it.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Give a time with its time zone.  
**Don't:** A countdown that restarts.

**Tokens used** (from `exports/ak-components.css`): `--ak-hc-edge`, `--border-width-hairline`, `--color-bg-canvas`, `--color-border-strong`, `--color-text-primary`, `--container-wide`, `--space-inset-lg`, `--space-inset-md`, `--space-section-sm`, `--space-stack-md`
