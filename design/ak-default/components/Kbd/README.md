Shows a keyboard key or shortcut.

- **Use it for:** Shortcut hints in tooltips, menus, palette.
- **Don't use it for:** Decoration; touch-only UI.
- **Platforms:** Web · Admin · **ARIA pattern:** kbd · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| key | One key per element. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<kbd>` |  | Always LTR, isolated. |

**States**

| State | Behaviour |
| --- | --- |
| n/a |  |

**Accessibility** — Role: none (text) Keyboard: n/a Screen reader: Read as text ("Control K").

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show ⌘ on Mac, Ctrl elsewhere.  
**Don't:** Shortcuts that override browser or screen-reader keys.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-hairline`, `--color-bg-surface`, `--color-border-default`, `--color-text-secondary`, `--font-mono`, `--font-size-caption`, `--line-height-none`, `--radius-xs`, `--space-20`, `--space-4`
