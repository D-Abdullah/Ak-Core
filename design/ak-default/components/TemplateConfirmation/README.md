The page after a payment: the request number, what was paid, what happens next with dates, and one way to follow it.

- **Use it for:** End of a payment or of a request that creates a record.
- **Don't use it for:** A step that can still fail or wait for an answer.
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
| paid | The number and the receipt address are on the first screen. |
| print | The page prints as a receipt. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1 that says the payment worked; the next steps are an ordered list.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Give the number people will be asked for. Say when the next thing happens.  
**Don't:** Offers that push the number off the first screen.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-border-default`, `--container-prose`, `--space-inline-xl`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`
