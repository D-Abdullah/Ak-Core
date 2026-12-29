The cart before the checkout: lines with a number, removal with undo, what changed since the last visit, the empty cart and the full amount.

- **Use it for:** Between choosing and paying, when more than one thing can be bought.
- **Don't use it for:** A single service that goes straight to the checkout.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content; every figure is sample data. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| landmarks | banner, main, contentinfo | Skip link first, one h1. |
| data-com-blank | on [data-com-cart], optional | The word that a screen reader reads for an empty quantity; without it the sample script says فارغ in Arabic and Blank otherwise. |

**States**

| State | Behaviour |
| --- | --- |
| number changed | The line amount and the total follow; the new total is spoken. |
| removed | The line offers undo in its place and focus goes there. |
| wrong number | The range is shown under the field and spoken, and the number is not counted. |
| price changed | The old price is named beside the line. |
| item gone | Says so and is not counted. |
| empty | The sum and the checkout button go; a way back to the services is offered. |

**Accessibility** — Role: page Keyboard: Arrow keys change the number in its field; Tab reaches remove and undo. Screen reader: One h1; the lines are a list; changes of the total are a status.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the item in every remove button. Show tax before the checkout.  
**Don't:** Removing a line with no way back. A changed price with no note.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-action-disabled-bg`, `--color-bg-hover`, `--color-bg-surface`, `--color-border-default`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-text-disabled`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-text-body`, `--focus-ring-offset`, `--font-size-body-md`, `--radius-card`, `--radius-xs`, `--size-icon-sm`, `--size-target-pointer`, `--space-16`, `--space-160`, `--space-2`, `--space-24`, `--space-40`, `--space-64`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-lg`, `--space-stack-sm`, `--space-stack-xs`
