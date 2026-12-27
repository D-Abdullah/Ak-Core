A full page for the assistant: the conversation with sources, a running answer with Stop, a failed answer with Try again, and the records the answers were read from.

- **Use it for:** A page where people ask about their own records.
- **Don't use it for:** An assistant that acts without a confirm step; answers without a source.
- **Platforms:** Web · Admin · **ARIA pattern:** navigation + main; log + form · **Angular:** route · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| conversation | One finished answer, one failed, one being written. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| log | role=log | New messages are read after they finish. |
| sources | links | Under each factual answer and in the side list. |

**States**

| State | Behaviour |
| --- | --- |
| writing | Stop button; aria-busy on the message. |
| stopped | The answer says it was stopped. |
| failed | What happened and Try again; the question is kept. |
| phone | The message box and its button stay at the lower edge of the screen while the conversation is in view, except on a screen under 480 px high. |

**Accessibility** — Role: main Keyboard: Ask a question in the head leads to the box. Enter sends, Shift+Enter makes a new line, Escape stops the answer. Screen reader: Stopping is announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the source and its date.  
**Don't:** Hiding that the answer came from a machine.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-bg-hover`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-strong`, `--color-border-subtle`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-signature-text`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--radius-card`, `--radius-control`, `--radius-pill`, `--radius-xs`, `--size-chart`, `--size-chat`, `--size-icon-sm`, `--size-target-pointer`, `--space-16`, `--space-2`, `--space-24`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`
