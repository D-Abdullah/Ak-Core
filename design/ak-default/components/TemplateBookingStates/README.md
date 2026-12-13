Web booking states: venue page loading, form error with summary, payment failed, date taken meanwhile, offline, sign-in required.

- **Use it for:** Reference for the booking flow's recovery paths.
- **Don't use it for:** Clearing the form after a failed payment; disabling Pay without saying why.
- **Platforms:** Web · **ARIA pattern:** alert / status; error summary links to fields · **Angular:** state templates · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| loading | Skeleton in the shape of the venue page. |
| form-error | Error summary links to the field; field error says how to fix it; Pay stays enabled. |
| payment-failed | Says nothing was charged, keeps input, offers retry and another method, states the hold time. |
| date-taken | Keeps other choices and proposes the nearest free date. |
| offline | Banner says what is saved and that nothing was charged. |
| sign-in-required | Explains why and returns to the same step after sign-in. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| state | 'ready' \| 'loading' \| 'form-error' \| 'payment-failed' \| 'date-taken' \| 'offline' \| 'sign-in-required' | 'ready' |

**States**

| State | Behaviour |
| --- | --- |
| ready | TemplateBookingFlow. |
| loading | Venue-page skeleton. |
| form-error | Error summary + field errors. |
| payment-failed | Nothing charged; input kept. |
| date-taken | Other choices kept; next free dates offered. |
| offline | Choices saved on the device; nothing charged; Try again. |
| sign-in-required | Session ended; choices kept; Sign in returns to payment. |

**Accessibility** — Role: role=alert for the error summary and payment failure; role=status for the date conflict Keyboard: On submit with errors, focus moves to the summary; links jump to fields. Screen reader: Summary title and items read on submit.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say whether money moved.  
**Don't:** "Something went wrong" without a next step.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-hairline`, `--border-width-strong`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-info-icon`, `--color-feedback-info-text`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-text-primary`, `--color-text-secondary`, `--radius-card`, `--size-icon-sm`, `--size-target-pointer`, `--space-2`, `--space-20`, `--space-4`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-xs`, `--tone-bg`, `--tone-border`, `--tone-icon`
