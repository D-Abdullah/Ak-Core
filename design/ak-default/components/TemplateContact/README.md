Contact page: ways to reach the team with their reply times beside a short form with errors at the fields and a sent state.

- **Use it for:** Any public way to send a message.
- **Don't use it for:** Sign-in problems that need an account flow.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| form | name, email, subject, message | autocomplete and input types are set. |
| validation | on submit | An error summary links to each field; typed text stays. |

**States**

| State | Behaviour |
| --- | --- |
| errors | Summary and field messages; focus goes to the summary. |
| sent | Says when to expect the reply and to which address. |

**Accessibility** — Role: page Keyboard: Enter sends from a field. Screen reader: The summary is an alert; the sent state is a status.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say when the reply comes.  
**Don't:** Clearing the form after an error.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-bg-canvas`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--container-wide`, `--density-control-height`, `--font-display`, `--font-display-ar`, `--font-size-body-lg`, `--font-size-caption`, `--font-size-display-lg`, `--font-size-display-lg-ar`, `--font-size-heading-xl`, `--font-text`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-card`, `--size-target-touch`, `--space-160`, `--space-24`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-section-md`, `--space-section-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`, `--z-popover`
