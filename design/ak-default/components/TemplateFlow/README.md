A request in four steps that works: what you need, files, a review where each answer can be changed, and the confirmation with the request number; a summary says what happens after sending.

- **Use it for:** Any multi-step flow that ends in a submit.
- **Don't use it for:** Single-field actions.
- **Platforms:** Web · APP · **ARIA pattern:** form + list (steps) · **Angular:** route + reactive forms · **React Native:** stack screens

**Variants**

| Variant | Use when |
| --- | --- |
| review | Opens at step 3 of 4; Back leads to the earlier steps. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| form novalidate |  | Our error summary and field error. |
| data-step | 1 \| 2 \| 3 | One step shows; the confirmation replaces the form. |

**States**

| State | Behaviour |
| --- | --- |
| error | Summary plus field error; what was typed stays. |
| sent | Request number, when to expect the answer, two ways on. |
| loading / offline / not confirmed | TemplateFlowStates. |

**Accessibility** — Role: form Keyboard: Focus moves to the step heading on each step, and to the summary on an error. Screen reader: The step heading is read on each step; errors are announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the result on the submit button.  
**Don't:** Pre-ticked consent. Losing answers on Back.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-text-primary`, `--color-text-secondary`, `--font-weight-semibold`, `--radius-card`, `--size-target-pointer`, `--size-visually-hidden`, `--space-2`, `--space-20`, `--space-inline-md`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`, `--space-stack-xs`
