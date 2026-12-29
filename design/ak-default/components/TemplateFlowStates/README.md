Web flow states: detail page loading, form error with summary, submission not confirmed, document changed meanwhile, offline, sign-in required, submitted (confirmation).

- **Use it for:** Reference for a multi-step flow's recovery paths and its end.
- **Don't use it for:** Clearing the form after a failed submit; disabling Submit without saying why.
- **Platforms:** Web · **ARIA pattern:** alert / status; error summary links to fields · **Angular:** state templates · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| loading | Skeleton in the shape of the detail page. |
| form-error | Error summary links to the field; field error says how to fix it; Submit stays enabled. |
| submit-failed | The server did not answer in time: never claims that nothing was sent, keeps input, says where to check, and offers Check requests first (opens in a new tab, so the form stays as it is), then Try again and Save as draft. |
| document-changed | Keeps answers and offers Review the change or Back to details. |
| offline | Banner says what is saved and that nothing was sent. |
| sign-in-required | Explains why and returns to the same step after sign-in. |
| submitted | Success state with the request number, the expected reply time and two ways on (View request, Back to home). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| state | 'ready' \| 'loading' \| 'form-error' \| 'submit-failed' \| 'document-changed' \| 'offline' \| 'sign-in-required' \| 'submitted' | 'ready' |

**States**

| State | Behaviour |
| --- | --- |
| ready | TemplateFlow. |
| loading | Detail-page skeleton. |
| form-error | Error summary + field errors. |
| submit-failed | Sending could not be confirmed; input kept; Check requests (new tab) comes before Try again. |
| document-changed | Answers kept; review the change. |
| offline | Answers saved on the device; nothing sent; Try again. |
| sign-in-required | Session ended; answers kept; Sign in returns to the step. |
| submitted | role=status; request number; next steps. |

**Accessibility** — Role: role=alert for the error summary and submit failure; role=status for the document change and the confirmation Keyboard: On submit with errors, focus moves to the summary; links jump to fields. After submit, focus moves to the confirmation heading. Screen reader: Summary title and items read on submit; the confirmation is announced politely.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what is known: sent, not sent, or not confirmed. Behaviour, not visible in the card: Try again sends the same submission with the same idempotency key, so the server can drop a duplicate.  
**Don't:** "Something went wrong" without a next step.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-info-icon`, `--color-feedback-info-text`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--font-size-caption`, `--font-size-caption-ar`, `--radius-card`, `--radius-full`, `--size-dialog-md`, `--size-icon-sm`, `--size-icon-xl`, `--size-target-pointer`, `--space-2`, `--space-20`, `--space-4`, `--space-64`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`, `--tone-bg`, `--tone-border`, `--tone-icon`, `--type-caption-size`, `--type-caption-size-ar`
