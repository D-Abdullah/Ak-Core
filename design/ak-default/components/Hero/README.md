Top of a Web page: a specific promise, one primary action, a quiet proof line and a real media slot.

- **Use it for:** Home and landing pages.
- **Don't use it for:** Admin/APP; carousels of several heroes.
- **Platforms:** Web · **ARIA pattern:** banner/region · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| editorial | Text start, media end; media first on phones. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| h1 | once per page |  |
| media slot | role=img + description | Real photos from the product; no stock. |

**States**

| State | Behaviour |
| --- | --- |
| phone | Media above text, actions full width when needed. |

**Accessibility** — Role: region (aria-labelledby the h1) Keyboard: One tab stop per action. Screen reader: The h1 is the page title.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Promise with a number or condition (price, time).  
**Don't:** Gradient blobs, slogans without facts, two primary buttons.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--radius-dialog`, `--size-icon-xl`, `--space-4`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-section-md`, `--space-stack-md`
