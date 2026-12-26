Search across the product: one large field, result kinds as filters, results with the matched words marked, a typing state and a no-result state with a way out.

- **Use it for:** A public help or content search.
- **Don't use it for:** Filtering one list that is already on the page: use SearchField and Filters.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| form | role search | The query belongs in the address, so a search can be shared. |
| states | typing, results, none | The preview script shows the flow; the product asks its own index. |

**States**

| State | Behaviour |
| --- | --- |
| typing | Suggestions replace the results; the status says that a search runs. |
| no result | Names the query and offers other words and a way to ask. |

**Accessibility** — Role: page Keyboard: Enter searches; suggestions are buttons. Screen reader: The result count is a status message.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the query in the field.  
**Don't:** An empty page without a next step.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-bg-canvas`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--container-wide`, `--density-control-height`, `--font-display`, `--font-display-ar`, `--font-size-body-lg`, `--font-size-caption`, `--font-size-display-lg`, `--font-size-display-lg-ar`, `--font-size-heading-xl`, `--font-text`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-card`, `--size-target-touch`, `--space-160`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
