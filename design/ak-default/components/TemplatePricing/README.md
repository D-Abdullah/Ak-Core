Pricing page: two questions lead to one plan with the amount paid today and after the trial, then the trial steps, the comparison and questions.

- **Use it for:** A product with a few monthly or yearly plans.
- **Don't use it for:** Price on request, or one price only.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| radios | requests a month; monthly or yearly | The answer follows them by CSS (:has), with no script. |
| amounts | from the server | The product formats every amount and the trial date. |

**States**

| State | Behaviour |
| --- | --- |
| monthly / yearly | The yearly answer names what is saved. |

**Accessibility** — Role: page Keyboard: Arrow keys move inside each radio group. Screen reader: The answer is a polite live region.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** State the total and the date of the first payment.  
**Don't:** Countdowns, invented crossed-out prices, a charge nobody agreed to.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-bg-canvas`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--container-wide`, `--density-control-height`, `--font-display`, `--font-display-ar`, `--font-size-body-lg`, `--font-size-caption`, `--font-size-display-lg`, `--font-size-display-lg-ar`, `--font-size-heading-xl`, `--font-text`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-card`, `--size-target-touch`, `--space-160`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
