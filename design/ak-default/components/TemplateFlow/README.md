One step of a multi-step flow: stepper, form, payment method, consent, summary; back keeps input.

- **Use it for:** Any multi-step flow, including checkout.
- **Don't use it for:** Single-field actions.
- **Platforms:** Web · APP · **ARIA pattern:** form + list (steps) · **Angular:** route + reactive forms · **React Native:** stack screens

**Variants**

| Variant | Use when |
| --- | --- |
| payment step | Step 3 of 4. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| form novalidate |  | Our error summary. |

**States**

| State | Behaviour |
| --- | --- |
| submit | Button shows the amount; busy while paying. |
| error | Summary + field errors, input kept. |

**Accessibility** — Role: form Keyboard: Back and Pay in order; focus to summary on error. Screen reader: "Step 3 of 4".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the amount on the pay button.  
**Don't:** Pre-ticked consent.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-hairline`, `--color-action-secondary-border`, `--color-text-on-accent`, `--size-dialog-md`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`
