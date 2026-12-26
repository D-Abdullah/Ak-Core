One frame for the messages a product sends: brand name, heading, a few lines, one action and why the message arrived. Shown with a receipt, a sign-in code and a reminder. This is a preview: the build does not yet write the inline values that email programs need, so do not send its HTML as it is.

- **Use it for:** Receipts, codes and reminders.
- **Don't use it for:** Marketing newsletters with pictures; sending the preview HTML unchanged.
- **Platforms:** Web · **ARIA pattern:** main + presentation tables · **Angular:** server-side mail template · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| receipt | Lines and the paid total. |
| code | A one-time code in large figures. |
| reminder | A due date with its time zone and one button. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| layout | tables, 600 px at most | No grid, script or outside picture. |

**States**

| State | Behaviour |
| --- | --- |
| without pictures | Nothing is lost: there are none. |
| dark mode | The preview follows the dark tokens; an email program may recolour it. |

**Accessibility** — Role: presentation tables inside one message Keyboard: Only the link of the action is focusable. Screen reader: Layout tables carry role presentation; the lines of a receipt are a data table with row headers.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Write the address out under a button. Say why the message arrived.  
**Don't:** Text that lives only in a picture. A link that signs a person in from the message.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-signature-fill`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--font-mono`, `--font-weight-regular`, `--font-weight-semibold`, `--radius-card`, `--radius-control`, `--size-target-touch`, `--space-20`, `--space-4`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-section-sm`, `--space-stack-sm`, `--space-stack-xs`
