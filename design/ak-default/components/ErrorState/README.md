A page or section could not load: plain reason, retry, a way back and a support reference.

- **Use it for:** Load failures, timeouts, server errors.
- **Don't use it for:** Validation errors (field) or save errors (Alert in the form).
- **Platforms:** all · **ARIA pattern:** alert region · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| load failed | Danger tone, Reload + Back. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="alert" |  |  |
| reference id | LTR | For support. |

**States**

| State | Behaviour |
| --- | --- |
| retrying | Reload shows progress; filters kept. |

**Accessibility** — Role: alert Keyboard: Focus moves to the heading on route-level errors. Screen reader: Reason announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what was not lost.  
**Don't:** "Something went wrong" alone. Stack traces.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--radius-full`, `--size-dialog-md`, `--size-icon-xl`, `--space-64`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
