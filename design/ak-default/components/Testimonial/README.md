A real, verified review with source, date and rating (DS-39). Card text is a labelled sample.

- **Use it for:** Landing and detail pages.
- **Don't use it for:** Invented quotes or names; edited wording.
- **Platforms:** Web · **ARIA pattern:** figure + blockquote · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| verified | Source line with check icon. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<figure>` + `<blockquote>` |  |  |
| source | "Verified after use" | From the review system. |

**States**

| State | Behaviour |
| --- | --- |
| n/a |  |

**Accessibility** — Role: figure Keyboard: n/a Screen reader: Quote, author, source.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Link to all reviews.  
**Don't:** Cherry-picking without a link to the full set.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-surface-raised`, `--color-border-default`, `--color-feedback-success-icon`, `--color-signature-text`, `--color-text-muted`, `--color-text-primary`, `--radius-card`, `--size-icon-sm`, `--space-2`, `--space-4`, `--space-inline-sm`, `--space-inset-lg`, `--space-stack-sm`
