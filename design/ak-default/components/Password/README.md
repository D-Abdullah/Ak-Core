Password field with show/hide, paste and password-manager support, and live requirements.

- **Use it for:** Sign-in, sign-up, change password.
- **Don't use it for:** One-time codes (OtpInput); PINs shown to staff.
- **Platforms:** all · **ARIA pattern:** textbox + toggle button · **Angular:** native input · **React Native:** TextInput secureTextEntry

**Variants**

| Variant | Use when |
| --- | --- |
| new | autocomplete="new-password" + requirement checklist. |
| current | autocomplete="current-password" + "Forgot your password?". |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| autocomplete | new-password \| current-password | Required for managers (WCAG 3.3.8). |
| button aria-pressed + aria-label | Show / Hide password | Reveal toggle. |
| aria-describedby | requirements list | Rules read once; changes polite. |

**States**

| State | Behaviour |
| --- | --- |
| hidden / shown | type password ↔ text, icon eye ↔ eye-off. |
| requirement met | Success color + check icon + text. |
| caps lock | Warning hint, never blocks. |
| invalid | Field error after submit. |

**Accessibility** — Role: textbox + toggle button Keyboard: Reveal button is in tab order after the input. Screen reader: Requirements list announced politely as rules are met.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Allow paste. Show rules before typing, not after a failure.  
**Don't:** Blocking paste. Confirm-password field when a reveal toggle exists. Max length below 64.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-bg-hover`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-icon-size`, `--focus-ring-offset`, `--radius-xs`, `--size-icon-sm`, `--space-2`, `--space-4`, `--space-8`, `--space-inline-xs`
