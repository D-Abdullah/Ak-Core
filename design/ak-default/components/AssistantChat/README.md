Conversation with an AI assistant: labelled as AI, sources on factual answers, copy and feedback, stop generating, suggestions, and a clear statement that it never submits or pays without confirmation.

- **Use it for:** Help, search across records, drafting.
- **Don't use it for:** Replacing forms for critical transactions.
- **Platforms:** Web · APP · Admin · **ARIA pattern:** log + form · **Angular:** CDK a11y LiveAnnouncer · **React Native:** FlatList (inverted)

**Variants**

| Variant | Use when |
| --- | --- |
| conversation | User bubbles inline-end, assistant inline-start. |
| writing | Typing dots (static under reduced motion) + Stop. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="log" aria-live="polite" | message list | New messages announced once complete. |
| sources list | links | Every factual answer. |
| aria-pressed | feedback buttons |  |

**States**

| State | Behaviour |
| --- | --- |
| writing | aria-busy on the message. |
| error | Inline message with Retry; draft kept. |
| action proposal | Needs explicit confirm button. |

**Accessibility** — Role: log + form Keyboard: Enter sends, Shift+Enter new line; Escape stops generating. Screen reader: Assistant messages read after they finish, not token by token.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show sources and time of data.  
**Don't:** Human names or faces for the AI. Actions without confirmation.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-bg-hover`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-strong`, `--color-border-subtle`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-signature-text`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--radius-card`, `--radius-control`, `--radius-pill`, `--radius-xs`, `--size-chart`, `--size-chat`, `--size-icon-sm`, `--size-target-pointer`, `--space-16`, `--space-2`, `--space-24`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`
