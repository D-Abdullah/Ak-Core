First setup after sign-up in at most three steps, each of which can be left out, and a finished state that shows what to do now.

- **Use it for:** Right after the first sign-in.
- **Don't use it for:** Required legal consent (it cannot be skipped); long configuration.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | One step at a time with a progress line; the finished state is the one signature moment. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-signature | onboarding-complete | The finished state comes in once; under reduced motion and in print it is simply there. |

**States**

| State | Behaviour |
| --- | --- |
| step | The focus moves to the heading of the new step; what was typed stays. |
| left out | The finished state says what was not set and where to set it. |

**Accessibility** — Role: page Keyboard: Each step is a form: Enter goes on. Back and Skip are buttons. Screen reader: One h1 per step is shown; the progress line names the step.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say why each step helps. Let every step be left out.  
**Don't:** More than three steps. Asking for what the product does not use yet.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface`, `--color-border-default`, `--color-text-link`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-row-height`, `--easing-standard`, `--font-display-ar`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-xs`, `--size-dialog-lg`, `--size-dialog-md`, `--size-dialog-sm`, `--space-160`, `--space-24`, `--space-32`, `--space-48`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`
