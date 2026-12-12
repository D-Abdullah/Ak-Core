Explains value: one lead feature with proof plus a short supporting list.

- **Use it for:** Product benefits on landing pages.
- **Don't use it for:** Feature dumps; rows of identical icon cards.
- **Platforms:** Web · **ARIA pattern:** list · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| lead + list | Lead card + 2-column list; one column on phones. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| icons | decorative | Meaning is in the text. |

**States**

| State | Behaviour |
| --- | --- |
| n/a |  |

**Accessibility** — Role: list Keyboard: Links only. Screen reader: List with item count.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Lead with the benefit users ask about most.  
**Don't:** More than 6 items.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-surface-raised`, `--color-border-default`, `--color-signature-text`, `--color-text-secondary`, `--radius-card`, `--space-2`, `--space-inline-lg`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-stack-lg`, `--space-stack-sm`
