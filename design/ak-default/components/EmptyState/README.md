First use: says what will appear here and offers the one action that fills it.

- **Use it for:** New lists, dashboards, inboxes.
- **Don't use it for:** Search/filter with no results (that names the query and offers "Clear filters").
- **Platforms:** all · **ARIA pattern:** section; region when it has a name · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| first use | Icon, title, one sentence, primary + help link. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| heading level | fits the page |  |

**States**

| State | Behaviour |
| --- | --- |
| no permission to create | Text says who can add items; no button. |

**Accessibility** — Role: region Keyboard: Buttons only. Screen reader: Heading + sentence.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Use the users' words.  
**Don't:** Jokes or illustrations that delay the action.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--radius-full`, `--size-dialog-md`, `--size-icon-xl`, `--space-64`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
