Persistent banner while the device is offline; says what still works, what waits and retries by itself.

- **Use it for:** Any screen that can lose connection.
- **Don't use it for:** Server errors (ErrorState) or one failed request (InlineMessage).
- **Platforms:** all · **ARIA pattern:** status · **Angular:** native + navigator.onLine · **React Native:** NetInfo

**Variants**

| Variant | Use when |
| --- | --- |
| offline | Warning tone, pending count, retry button. |
| back online | Confirmation, hides after ≥ 10 s. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="status" |  | Polite. |

**States**

| State | Behaviour |
| --- | --- |
| retrying | Button shows progress; banner stays. |

**Accessibility** — Role: status Keyboard: Retry reachable; does not trap. Screen reader: Announced on change only.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep input locally and say so.  
**Don't:** Blocking the whole screen.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-action-ghost-bg-active`, `--color-bg-hover`, `--color-bg-inverse`, `--color-bg-selected`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-text-inverse`, `--color-text-primary`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`
