Search input inside a search landmark with clear button and result count.

- **Use it for:** Filtering lists, site search.
- **Don't use it for:** Choosing one value (Combobox).
- **Platforms:** all · **ARIA pattern:** searchbox · **Angular:** native input type=search · **React Native:** TextInput

**Variants**

| Variant | Use when |
| --- | --- |
| empty | Placeholder gives examples; shortcut hint "/". |
| filled | Clear button; count in a status region. |
| no results | Message + a way out. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<search>` | landmark |  |
| type="search" enterkeyhint="search" |  |  |
| role="status" | count | Announced politely after typing pauses. |

**States**

| State | Behaviour |
| --- | --- |
| searching | Count area shows "Searching…"; list keeps old results dimmed. |
| cleared | Focus stays in the input. |

**Accessibility** — Role: searchbox Keyboard: "/" focuses (Admin, Web lists); Escape clears then blurs. Screen reader: Result count announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Search ids and names tolerantly.  
**Don't:** Spinner over the list.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-bg-hover`, `--color-focus-ring`, `--color-text-primary`, `--color-text-secondary`, `--density-icon-size`, `--focus-ring-offset`, `--radius-xs`, `--size-field`, `--space-160`, `--space-4`, `--space-8`
