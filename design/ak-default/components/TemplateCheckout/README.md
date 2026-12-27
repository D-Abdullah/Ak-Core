Payment step of a request: the full amount first, then the receipt details and the frame of a payment provider. Our own fields never collect a card number.

- **Use it for:** Any one-time payment inside a product.
- **Don't use it for:** A free step; a form that would ask for card data itself.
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
| field error | The error is tied to its field on submit; typed data stays. |
| paying | The button takes one press only; a line says to keep the page open. |
| declined | Says that nothing was charged and lets the person pay again. |
| unknown result | Says not to pay again and how the result arrives. |
| paid | Leads to the confirmation. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1; the amount has its own heading; results are announced as alert or status.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show the whole amount before the button. Keep the provider frame labelled as the provider's.  
**Don't:** Card fields of your own. A button that can start a second payment.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-surface`, `--color-border-default`, `--color-border-strong`, `--color-border-subtle`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--elevation-overlay`, `--focus-ring-offset`, `--radius-card`, `--radius-xs`, `--size-icon-sm`, `--size-popover`, `--size-target-pointer`, `--space-128`, `--space-16`, `--space-160`, `--space-2`, `--space-24`, `--space-64`, `--space-96`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inline-xs`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-section-sm`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`, `--z-sticky`
