The session ended: says why and that the draft is kept, and signs the person in again on the same page.

- **Use it for:** A signed-in page after the session ran out.
- **Don't use it for:** A first sign-in.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content; every figure is sample data. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| landmarks | banner, main, contentinfo | Skip link first, one h1. |

**States**

| State | Behaviour |
| --- | --- |
| expired | Sign-in form beside the explanation. |
| field error | Named under its field on submit; the address stays. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1; the form uses username and current-password.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Bring the person back to the same place.  
**Don't:** Throwing away what was typed.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-surface-raised`, `--color-border-default`, `--radius-card`, `--space-inline-xl`, `--space-inset-lg`, `--space-stack-md`
