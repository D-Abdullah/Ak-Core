Long read: headline, byline with reading time, contents list beside a narrow column of text, one figure made of components, further reading.

- **Use it for:** Guides and explanations that take several minutes to read.
- **Don't use it for:** Reference tables, or text shorter than a screen.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| contents | links to each heading | Beside the text on a wide screen, folded above it on a phone. |
| measure | container-prose | The line length stays comfortable in both scripts. |

**States**

| State | Behaviour |
| --- | --- |
| phone | One column; the contents list is a closed disclosure. |

**Accessibility** — Role: page Keyboard: Skip link, then contents links. Screen reader: One h1, one h2 per section, the contents list is a navigation landmark.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the writer, the date and the reading time.  
**Don't:** Pop-ups over the text, or a second column of unrelated links.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-bg-canvas`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--container-wide`, `--density-control-height`, `--font-display`, `--font-display-ar`, `--font-size-body-lg`, `--font-size-caption`, `--font-size-display-lg`, `--font-size-display-lg-ar`, `--font-size-heading-xl`, `--font-text`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-card`, `--size-target-touch`, `--space-160`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
