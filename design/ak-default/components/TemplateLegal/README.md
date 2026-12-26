Legal page: date of the text, contents, each section with a short plain summary beside the full wording.

- **Use it for:** Privacy, terms and similar texts.
- **Don't use it for:** Consent that needs a choice: use ConsentBanner or Preferences.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| summary | beside each section | It helps the reader; the full text is the one that counts, and the page says so. |
| print | full text and summaries |  |

**States**

| State | Behaviour |
| --- | --- |
| phone | The summary stands above its section. |

**Accessibility** — Role: page Keyboard: Contents links. Screen reader: Each summary is a note inside its section.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show the date of the last change.  
**Don't:** Hiding the full text behind the summary.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-bg-canvas`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--container-wide`, `--density-control-height`, `--font-display`, `--font-display-ar`, `--font-size-body-lg`, `--font-size-caption`, `--font-size-display-lg`, `--font-size-display-lg-ar`, `--font-size-heading-xl`, `--font-text`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-card`, `--size-target-touch`, `--space-160`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
