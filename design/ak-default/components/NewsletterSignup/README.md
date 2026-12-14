One email field with value and frequency stated, consent wording and double opt-in.

- **Use it for:** Web footers and content pages.
- **Don't use it for:** Pop-ups on first visit.
- **Platforms:** Web · **ARIA pattern:** form · **Angular:** forms · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Field + button. |
| sent | Confirmation to open the email. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| autocomplete="email" |  |  |
| dir="ltr" | email |  |

**States**

| State | Behaviour |
| --- | --- |
| invalid | Error with example. |
| sent | Polite status. |

**Accessibility** — Role: form Keyboard: Enter submits. Screen reader: Error and success announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say how often you email.  
**Don't:** Pre-ticked marketing consent.

**Tokens used** (from `exports/ak-components.css`): `--size-field`, `--space-inline-sm`, `--space-stack-sm`
