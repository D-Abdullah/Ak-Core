Label–value pairs for one record.

- **Use it for:** Record headers, request summaries.
- **Don't use it for:** Comparing records (Table).
- **Platforms:** all · **ARIA pattern:** dl · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| two columns | Labels start, values end. |
| phone | Stacked. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<dl>` | dt / dd |  |
| .ak-id | LTR values | Ids, phones isolated. |

**States**

| State | Behaviour |
| --- | --- |
| empty value | "No notes" in muted text, never blank. |

**Accessibility** — Role: description list Keyboard: Copy buttons in tab order. Screen reader: Term and value pairs.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Copy button for ids.  
**Don't:** Dashes for empty values.

**Tokens used** (from `exports/ak-components.css`): `--color-text-primary`, `--color-text-secondary`, `--space-2`, `--space-96`, `--space-inline-lg`, `--space-inline-xs`, `--space-stack-sm`
