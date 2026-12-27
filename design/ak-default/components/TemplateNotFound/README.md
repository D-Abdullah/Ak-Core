The address leads nowhere: says so, keeps the menu and offers search and the places people usually want.

- **Use it for:** Every unknown address.
- **Don't use it for:** A record the person may not see; that is the no access state.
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
| unknown address | Search and a list of pages. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1; the places are a list of links.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Offer search and real destinations.  
**Don't:** A joke in place of a way on.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-border-default`, `--color-text-secondary`, `--space-160`, `--space-4`, `--space-inline-xl`, `--space-stack-md`
