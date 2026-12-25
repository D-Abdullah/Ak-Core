One step of a multi-step request flow (details, documents, review, confirmation): stepper, form, reply choice, confirmation, summary; back keeps input.

- **Use it for:** Any multi-step flow that ends in a submit.
- **Don't use it for:** Single-field actions.
- **Platforms:** Web · APP · **ARIA pattern:** form + list (steps) · **Angular:** route + reactive forms · **React Native:** stack screens

**Variants**

| Variant | Use when |
| --- | --- |
| review step | Step 3 of 4. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| form novalidate |  | Our error summary. |

**States**

| State | Behaviour |
| --- | --- |
| submit | Button names the action (Submit request); busy while sending. |
| error | Summary + field errors, input kept. |

**Accessibility** — Role: form Keyboard: Back and Submit in order; focus to summary on error. Screen reader: "Step 3 of 4".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the result on the submit button.  
**Don't:** Pre-ticked consent.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-hairline`, `--color-action-secondary-border`, `--color-text-on-accent`, `--size-dialog-md`, `--space-16`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`
