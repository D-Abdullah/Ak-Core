One input for a one-time code, styled as spaced digits. SMS autofill and paste work.

- **Use it for:** Phone or email verification, 2-step sign-in.
- **Don't use it for:** Separate boxes per digit (break paste, autofill and screen readers).
- **Platforms:** all · **ARIA pattern:** textbox (one input, autocomplete=one-time-code) · **Angular:** one native `<input>`, digits spaced by CSS · **React Native:** one TextInput (textContentType oneTimeCode)

**Variants**

| Variant | Use when |
| --- | --- |
| default | Resend timer. |
| invalid | Error + "Send a new code". |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| autocomplete="one-time-code" inputmode="numeric" maxlength |  | Required. |
| label | says where the code went (masked) |  |

**States**

| State | Behaviour |
| --- | --- |
| typing | Auto-submit only when complete and only once. |
| invalid / expired | Error, input selected for retype. |
| resend locked | Timer text; becomes a button at 0:00. |

**Accessibility** — Role: textbox Keyboard: Standard. Screen reader: Label includes length and destination.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Offer another method (call, email) after 2 failures.  
**Don't:** Time limits without a resend. Blocking paste.

**Tokens used** (from `exports/ak-components.css`): `--color-text-secondary`, `--font-mono`, `--font-size-heading-sm`, `--size-otp-digits`, `--size-otp-tracking`, `--space-inline-xs`, `--space-inset-md`
