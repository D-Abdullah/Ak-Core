One product or service: its options, the price with tax, what is included, the free start dates and one button that adds it to the cart.

- **Use it for:** A page a person decides on before buying.
- **Don't use it for:** A comparison of many products; a pricing page with plans.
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
| options changed | The price lines and the total follow the choice. |
| full date | A full day is not offered as a choice; a line under the free days names it. |
| added | Says so and links to the cart. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order; arrow keys move inside a choice. Screen reader: One h1; each choice group has a legend; the confirmation is a status.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show the total with tax beside the button. Say what is not included.  
**Don't:** A price that only appears after adding. A full day offered as if it were free.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-surface`, `--color-border-default`, `--color-border-subtle`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--elevation-overlay`, `--focus-ring-offset`, `--radius-card`, `--radius-xs`, `--size-icon-sm`, `--size-popover`, `--size-target-pointer`, `--space-16`, `--space-160`, `--space-2`, `--space-24`, `--space-64`, `--space-96`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inline-xs`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`, `--z-sticky`
