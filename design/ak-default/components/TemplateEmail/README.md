One frame for the messages a product sends: brand name, heading, a few lines, one action and why the message arrived. Shown with a receipt, a sign-in code and a reminder. The card is a preview; the files to send are exports/email/`<receipt|code|reminder>`.`<ar|en>`.html, which the build writes with inline values. There is no plain-text version of a message: the product or its sending service has to write one. Replace the sample texts, amounts and example.com addresses. No real email program was used to check them; try them in the ones your readers use.

- **Use it for:** Receipts, codes and reminders.
- **Don't use it for:** Marketing newsletters with pictures; sending the preview HTML instead of the files of exports/email/.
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
| dark mode | The files follow prefers-color-scheme where a program reads a style block; a program may recolour them itself. |
| style block removed | The message stays in its light look and reads the same. |

**Accessibility** — Role: presentation tables inside one message Keyboard: Only the link of the action is focusable. Screen reader: Layout tables carry role presentation; the lines of a receipt are a data table with row headers.

**Forced colours** — On the preview card, system colours replace the tokens: text and borders stay visible and focus is the shared ring drawn as a Highlight outline; the QA runner checks the card. The files of exports/email/ set no forced-colours rule and are not checked: the email program decides how they look.

**Do:** Write the address out under a button. Say why the message arrived.  
**Don't:** Text that lives only in a picture. A link that signs a person in from the message.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-signature-fill`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--font-mono`, `--font-weight-regular`, `--font-weight-semibold`, `--radius-card`, `--radius-control`, `--size-target-touch`, `--space-20`, `--space-4`, `--space-inline-md`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-section-sm`, `--space-stack-sm`, `--space-stack-xs`
