Short task or details sliding up from the bottom; primary action within thumb reach.

- **Use it for:** Quick edits, filters, pickers on phones.
- **Don't use it for:** Long forms (push a screen); critical confirmations (alert).
- **Platforms:** APP · **ARIA pattern:** dialog · **Angular:** — · **React Native:** @gorhom/bottom-sheet or Modal

**Variants**

| Variant | Use when |
| --- | --- |
| task | Title, content, primary action. |
| detents | medium / large heights. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| @gorhom/bottom-sheet or Modal | RN |  |
| accessibilityViewIsModal | true |  |

**States**

| State | Behaviour |
| --- | --- |
| dismiss | Swipe down, scrim tap or Close button. |
| dirty | Ask before discarding input. |
| long | The sheet scrolls inside and the title row with Close stays in view; on a low screen (400% zoom) nothing is pinned. |

**Accessibility** — Role: dialog Keyboard: Close button always present (dragging is never required). Screen reader: Title announced; focus moves into the sheet.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep content above the home indicator.  
**Don't:** Sheet on sheet.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-overlay`, `--color-border-overlay`, `--color-border-strong`, `--color-scrim`, `--color-text-primary`, `--elevation-dialog`, `--motion-duration-exit`, `--motion-easing-exit`, `--radius-dialog`, `--radius-pill`, `--size-dialog-md`, `--size-grabber`, `--space-16`, `--space-4`, `--space-64`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-stack-sm`, `--space-stack-xs`, `--z-modal`, `--z-sticky`
