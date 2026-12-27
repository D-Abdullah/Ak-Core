Sign-in of a product: email and password, a one-time code, and a link to set a new password.

- **Use it for:** The door of the signed-in part of a product.
- **Don't use it for:** Sign-up (the fields and the promises differ); a sign-in inside a dialog of a public page.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Form first; a dark panel with a drawing beside it on wide screens and under it on a phone. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| autocomplete | username, current-password, one-time-code | Password managers and the code from a message work. |
| .ak-acc__sample | remove in a product | Says how to see the states in this sample. |

**States**

| State | Behaviour |
| --- | --- |
| wrong password | One message above the form for an unknown address and for a wrong password; the email stays. |
| wrong code | The message is tied to the code field; a new code can be asked for. |
| new password | The answer is the same whether an account uses the address or not. |
| field errors | On submit, under each field; the first wrong field takes the focus. |

**Accessibility** — Role: page Keyboard: Skip link first. Enter sends the form of the step. After a change of step the focus is on its heading. Screen reader: One h1. Errors are alerts or are tied to their field.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep one message for every failed sign-in. Offer the way back on every step.  
**Don't:** Saying that an address is or is not registered. Blocking paste in the password or code field.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface`, `--color-border-default`, `--color-text-link`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-row-height`, `--easing-standard`, `--font-display-ar`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-xs`, `--size-dialog-lg`, `--size-dialog-md`, `--size-dialog-sm`, `--space-160`, `--space-24`, `--space-32`, `--space-48`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`
