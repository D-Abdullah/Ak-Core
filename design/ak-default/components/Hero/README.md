Top of a Web page: a very large promise in two weights on a dark band, one primary action, and a working screen of the product that lies across the lower edge of the band.

- **Use it for:** Home and landing pages of a product that can show its own screen.
- **Don't use it for:** Admin/APP; carousels of several heroes; a product without a screen to show.
- **Platforms:** Web · **ARIA pattern:** region · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| editorial | Headline over the full width; text at the start, the scene at the end and over the edge of the band. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-platform=web | on the section or on a parent | The headline follows the width of the window; without it the size is fixed. |
| h1 | once per page | A span for the first half (regular) and a strong for the second half (bold). |
| scene | built from components | Real text that tells one situation. A drawing keeps dir=ltr, only its labels are translated. |
| .ak-night + data-theme=dark | the band | A dark area: every token inside takes its dark value, in every mode of the page. |

**States**

| State | Behaviour |
| --- | --- |
| phone | Headline, lead and actions first; the scene follows and its top is seen on the first screen. |
| dark page | The band is the darkest step; the sheet and the sections between the bands are lighter. |

**Accessibility** — Role: region (aria-labelledby the h1) Keyboard: One tab stop per action. Screen reader: The h1 is the page title; the scene is an article with its own heading.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what the visitor gets, in a few short words. Show one moment of real work in the scene.  
**Don't:** Gradients, floating screenshots, slogans without facts, two primary buttons.

**Tokens used** (from `exports/ak-components.css`): `--ak-gutter`, `--ak-hc-edge`, `--ak-seq-rise`, `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-active`, `--color-bg-canvas`, `--color-bg-overlay`, `--color-bg-surface-raised`, `--color-border-overlay`, `--color-border-strong`, `--color-border-subtle`, `--color-signature-fill`, `--color-signature-on-fill`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--elevation-dialog`, `--font-display-ar`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--font-weight-semibold`, `--line-height-tight`, `--radius-dialog`, `--radius-full`, `--space-12`, `--space-24`, `--space-4`, `--space-48`, `--space-64`, `--space-96`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-xl`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--z-raised`
