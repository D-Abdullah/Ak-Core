A conversation between people, with the lines the system adds, and a box to write in.

- **Use it for:** Messages about one record: a request, an order, a visit, a document.
- **Don't use it for:** Talking to an AI (AssistantChat) or a one-way record of what happened (Timeline).
- **Platforms:** all · **ARIA pattern:** log with a message form · **Angular:** native + LiveAnnouncer · **React Native:** FlatList (inverted) + TextInput

**Variants**

| Variant | Use when |
| --- | --- |
| two people | Own messages at the end side, the other at the start side with the name. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-from | me \| them | Who wrote; the words say it too. |
| data-state | failed | With a reason and a way to send again. |
| data-ak-new | "New messages: #n" | The words of the button for new messages. |
| ak-send, ak-retry | CustomEvent | The product sends and adds the messages. |

**States**

| State | Behaviour |
| --- | --- |
| sent / delivered / read | A word beside the time, not a mark alone. |
| failed | Danger edge, icon, words and a retry. |
| writing | aria-busy entry with the name. |
| new while reading older | Nothing moves; a button counts them. |
| earlier messages loaded | Put above the others: not counted, and the message being read stays in place. |
| replying | The quoted text above the box, with a cancel button. |

**Accessibility** — Role: log (polite) and a form Keyboard: Enter sends, Shift+Enter is a new line, Escape ends a reply. The log is a tab stop and scrolls with the keys. Screen reader: New messages are announced politely; the writer is named for every message.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the text of a failed message. Show the day between days.  
**Don't:** Moving the view while the person reads older messages.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-bg-hover`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-strong`, `--color-border-subtle`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-signature-text`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--radius-card`, `--radius-control`, `--radius-pill`, `--radius-xs`, `--size-chart`, `--size-chat`, `--size-icon-sm`, `--size-target-pointer`, `--space-16`, `--space-2`, `--space-24`, `--space-4`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`
