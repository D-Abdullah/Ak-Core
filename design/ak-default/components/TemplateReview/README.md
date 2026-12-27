Check before paying: every answer with its own change link, the files, the amount and one button onwards.

- **Use it for:** Before a step that costs money or cannot be taken back.
- **Don't use it for:** A short form where everything is still visible.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content; every figure is sample data. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| landmarks | banner, main, contentinfo | Skip link first, one h1. |

**States**

| State | Behaviour |
| --- | --- |
| ready | Each group can be changed and the other answers stay. |
| not agreed | The missing confirmation is named beside the box on submit. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1; each group is a section with a heading; change links name their group.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the group in every change link. Say that nothing is charged yet.  
**Don't:** A second full form on the same page.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-bg-surface`, `--color-border-default`, `--color-border-subtle`, `--color-text-primary`, `--color-text-secondary`, `--elevation-overlay`, `--radius-card`, `--size-popover`, `--space-128`, `--space-16`, `--space-2`, `--space-96`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--z-sticky`
