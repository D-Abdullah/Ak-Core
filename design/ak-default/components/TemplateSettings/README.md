Account settings in groups, each saved on its own with a clear result, and the two ways out of the account.

- **Use it for:** The settings of one person.
- **Don't use it for:** Settings of a whole team or product (an admin page).
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Account menu beside the groups; above them on a phone. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-save | on each form | Says not saved, saving, saved or failed beside the save button. |

**States**

| State | Behaviour |
| --- | --- |
| not saved | A line beside the button says so as soon as a value differs. |
| saved | The line says so and is read out. |
| failed | An alert says what happened; the typed values stay. |
| sign out, delete | A dialog asks first and names what is lost; the safe button has the focus. |

**Accessibility** — Role: page Keyboard: Tab follows the page order; Enter saves the group that has the focus. Screen reader: One h1; each group is a region with its h2. The save result is a status.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Save one group at a time. Name what deleting removes.  
**Don't:** Saving silently. A destructive button without a question.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface`, `--color-border-default`, `--color-text-link`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-row-height`, `--easing-standard`, `--font-display-ar`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-xs`, `--size-dialog-lg`, `--size-dialog-md`, `--size-dialog-sm`, `--space-160`, `--space-24`, `--space-32`, `--space-48`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`
