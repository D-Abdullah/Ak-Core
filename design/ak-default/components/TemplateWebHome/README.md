Web home in bold: dark bands against paper. Hero with a product scene, answer times with a chart, one request followed from start to end, a ledger of documents, closing call, footer.

- **Use it for:** Starting point for the public home of a product.
- **Don't use it for:** Admin or APP; a site that needs a calm, text-led page.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content; every number is sample data. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| landmarks | banner, main, contentinfo |  |
| data-ak-motion | expressive on the shell | Turns on the scroll sequence. For a client with quiet motion set the level of that client here, because the nearest level counts. |
| .ak-follow | five steps and one sheet | The sheet stays in view and changes with the steps. |
| .ak-close__naskh | lang=ar dir=rtl | The one place where Amiri stands beside the sans. |

**States**

| State | Behaviour |
| --- | --- |
| reduced motion, print, low window or no scroll timelines | The finished sheet stands beside the five steps; nothing is missing. |
| phone | One column; the sheet stays at the top while the steps pass under it. |

**Accessibility** — Role: page Keyboard: Skip link to main first. Screen reader: One h1 (hero). The steps are an ordered list; the passing states of the sheet are hidden, only the final one is read.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Replace sample copy with real facts. Tell one real case in the steps, with times.  
**Don't:** A second hero, a carousel or a second scroll sequence.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-canvas`, `--color-bg-surface`, `--color-border-default`, `--color-border-strong`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--font-display`, `--font-size-caption`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--motion-distance-reveal`, `--radius-card`, `--size-underline-offset`, `--space-16`, `--space-160`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-sm`, `--space-inset-lg`, `--space-inset-md`, `--space-section-lg`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`, `--z-raised`
