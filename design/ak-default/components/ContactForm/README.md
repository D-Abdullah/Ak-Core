Short request form with error summary after submit, errors at fields and a preferred contact method.

- **Use it for:** Quote requests, enquiries.
- **Don't use it for:** Long multi-step requests (use Stepper).
- **Platforms:** Web · **ARIA pattern:** form · **Angular:** forms · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| errors | Summary with links + field errors. |
| sent | Success page with what happens next. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| novalidate |  | Our own messages, native types kept. |
| (optional) | marker | Required is the default. |

**States**

| State | Behaviour |
| --- | --- |
| submitting | Button busy; no double submit. |
| server error | Input kept, Try again. |

**Accessibility** — Role: form Keyboard: Focus moves to the summary on submit with errors. Screen reader: Summary announced; links jump to fields.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Ask only what you need to reply.  
**Don't:** Disabled submit.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-hairline`, `--border-width-strong`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--radius-card`, `--size-dialog-md`, `--size-target-pointer`, `--space-2`, `--space-20`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-xs`
