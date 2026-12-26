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
| data-ak-motion | not on the page itself | The page follows the level of the theme on `<html>`. Only expressive runs the scroll sequence; the wrapper with that level in this card belongs to the card. Less motion, asked for by the system or on the page, always wins. |
| .ak-follow | five steps and one sheet | At the level expressive the sheet stays in view and changes with the steps. |
| speed | compressed text | Launch rule: the server sends HTML, CSS, JavaScript and SVG compressed (Brotli or gzip); measure the page that way. Limits: largest paint 2.5 s, layout shift 0.1, response to an action 200 ms. |
| .ak-close__naskh | lang=ar dir=rtl | The one place where Amiri stands beside the sans. |

**States**

| State | Behaviour |
| --- | --- |
| quiet or standard level, reduced motion, print, low window or no scroll timelines | The finished sheet stands beside the steps; nothing is missing. |
| dark page | The sections between the bands are two steps lighter than the bands. |
| more contrast | The bands stay dark; their quiet text and their lines take the strongest colour, and each band has an edge. |
| phone | One column; the sheet stays at the top while the steps pass under it. |

**Accessibility** — Role: page Keyboard: Skip link to main first. Screen reader: One h1 (hero). The steps are an ordered list; the passing states of the sheet are hidden, only the final one is read.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Replace sample copy with real facts. Tell one real case in the steps, with times.  
**Don't:** A second hero, a carousel or a second scroll sequence.

**Tokens used** (from `exports/ak-components.css`): `--ak-seq-area`, `--ak-seq-chip`, `--ak-seq-last`, `--ak-seq-leave`, `--ak-seq-mark`, `--ak-seq-pad`, `--ak-seq-position`, `--ak-seq-rise`, `--ak-seq-show`, `--ak-seq-state`, `--ak-seq-step`, `--ak-seq-step-phone`, `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-canvas`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-strong`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-control-height`, `--font-display`, `--font-display-ar`, `--font-size-caption`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--motion-distance-reveal`, `--radius-card`, `--size-underline-offset`, `--space-16`, `--space-160`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-sm`, `--space-inset-lg`, `--space-inset-md`, `--space-section-lg`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`, `--z-raised`
