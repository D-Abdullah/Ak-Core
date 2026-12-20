History of one record: who did what and when, newest first.

- **Use it for:** Request activity, audit trail views.
- **Don't use it for:** Step progress (Stepper).
- **Platforms:** all · **ARIA pattern:** list · **Angular:** native · **React Native:** FlatList

**Variants**

| Variant | Use when |
| --- | --- |
| default | Icon dot, sentence, time. |
| tones | Success, danger — icon + words. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<ol>` |  |  |
| `<time datetime>` |  | Machine-readable. |

**States**

| State | Behaviour |
| --- | --- |
| long history | "Show 20 older" button at the end. |

**Accessibility** — Role: list Keyboard: Links only. Screen reader: Sentences carry the meaning; icons hidden.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the person.  
**Don't:** Raw field names ("guest_count updated").

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-text-muted`, `--color-text-secondary`, `--radius-full`, `--size-icon-sm`, `--space-16`, `--space-2`, `--space-32`, `--space-4`, `--space-inline-sm`, `--space-stack-md`
