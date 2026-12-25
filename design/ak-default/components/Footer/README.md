Web page footer: link groups, contact, language and legal line.

- **Use it for:** Every public web page.
- **Don't use it for:** Primary navigation for key tasks.
- **Platforms:** Web · **ARIA pattern:** contentinfo · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Auto-fit columns; one column on phones. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<footer>` | contentinfo |  |
| h2 per group |  | Headings for screen-reader navigation. |

**States**

| State | Behaviour |
| --- | --- |
| hover | Primary text + underline. |

**Accessibility** — Role: contentinfo Keyboard: Tab through links. Screen reader: Footer landmark with headed groups.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Phone numbers as tel: links, LTR.  
**Don't:** Hiding legal links in a menu.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-hairline`, `--color-bg-canvas`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--size-target-pointer`, `--size-underline-offset`, `--space-160`, `--space-inline-lg`, `--space-inline-md`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`
