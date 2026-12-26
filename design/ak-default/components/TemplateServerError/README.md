Our side failed: says what happened, what was kept, what to do now and the reference for support.

- **Use it for:** An error that stops a whole page.
- **Don't use it for:** A field error or one failed panel.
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
| failed | Retry first; the reference can be copied. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1; the facts are a description list.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say whether data is lost and whether money was taken.  
**Don't:** Codes or stack traces as the message.

**Tokens used** (from `exports/ak-components.css`): `--container-prose`, `--space-stack-lg`
