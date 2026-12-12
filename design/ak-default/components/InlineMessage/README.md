The smallest message, placed right next to the object it is about.

- **Use it for:** Save state, row status, non-blocking field warnings, someone else editing.
- **Don't use it for:** Page-level problems (Alert).
- **Platforms:** all · **ARIA pattern:** status · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| neutral / success / warning / danger / info | Icon + text. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-tone |  |  |
| role="status" | for save state |  |

**States**

| State | Behaviour |
| --- | --- |
| saving → saved | "Saving…" then "Saved 10:42 AM". |

**Accessibility** — Role: status (when it changes) Keyboard: n/a Screen reader: Polite announcement for status changes only.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Put it where the eye already is.  
**Don't:** A toast for something that belongs to one row.

**Tokens used** (from `exports/ak-components.css`): `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-info-icon`, `--color-feedback-info-text`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-text-muted`, `--color-text-secondary`, `--size-icon-sm`, `--space-2`, `--space-inline-xs`, `--tone-icon`, `--tone-text`
