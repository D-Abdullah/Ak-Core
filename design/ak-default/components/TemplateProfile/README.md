What other people see of a person: name, role, how to reach them, and their open work, with editing in place.

- **Use it for:** The own profile of a signed-in person.
- **Don't use it for:** A public marketing page of a person.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Identity and facts first, then recent work. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-edit | button | Turns the facts into a form; Cancel puts them back. |

**States**

| State | Behaviour |
| --- | --- |
| view | Facts as a description list. |
| edit | Fields with the current values; an empty name is an error on its field. |
| saved | A status says so and the new values show. |

**Accessibility** — Role: page Keyboard: Edit moves the focus to the first field; Cancel and Save return it to the edit button. Screen reader: One h1 with the name of the person.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say who can see each detail.  
**Don't:** Showing private details by default.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface`, `--color-border-default`, `--color-text-link`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-row-height`, `--easing-standard`, `--font-display-ar`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-xs`, `--size-dialog-lg`, `--size-dialog-md`, `--size-dialog-sm`, `--space-160`, `--space-24`, `--space-32`, `--space-48`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`
