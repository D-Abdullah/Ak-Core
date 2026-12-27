An invoice for a paid request: parties, a long table of lines, discount, tax line, fee and the total. It prints on A4 and the table head repeats on each page. A sample, not a statement of what any country accepts.

- **Use it for:** A record a customer keeps, prints or saves as PDF.
- **Don't use it for:** A receipt of two lines; anything that claims to meet a tax law without a check.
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
| paid | Says when it was paid and that nothing is due. |
| print | No menu, buttons or footer; the head repeats; totals stay together. |
| phone | Each line becomes a card that names its figures. |

**Accessibility** — Role: page Keyboard: Skip link, then the print button; the table needs no scrolling and takes no focus. Screen reader: One h1 with the invoice number; a real table with column headers; totals have their own heading.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the sum of the lines equal to the first total. Check the legal content for your country.  
**Don't:** Typing amounts by hand. Splitting the totals over two pages.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--density-inset`, `--density-row-height`, `--density-text-body`, `--focus-ring-offset`, `--font-size-caption`, `--font-text`, `--font-weight-medium`, `--radius-card`, `--radius-xs`, `--size-icon-sm`, `--size-target-pointer`, `--size-visually-hidden`, `--space-128`, `--space-160`, `--space-2`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-sm`, `--space-stack-xs`, `--z-raised`
