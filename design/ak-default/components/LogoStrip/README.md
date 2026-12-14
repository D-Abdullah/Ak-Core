Partner or client logos in muted tone, only with written permission (DS-39).

- **Use it for:** Trust building on landing pages.
- **Don't use it for:** Logos without permission; placeholder logos in production.
- **Platforms:** Web · **ARIA pattern:** list of img · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| muted | Monochrome, equal height. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="img" aria-label | partner name |  |

**States**

| State | Behaviour |
| --- | --- |
| n/a |  |

**Accessibility** — Role: list Keyboard: n/a Screen reader: Names read from labels.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep a permission record per logo.  
**Don't:** Animating marquees.

**Tokens used** (from `exports/ak-components.css`): `--color-text-muted`, `--font-display`, `--font-weight-semibold`, `--size-icon-md`, `--size-logo`, `--space-4`, `--space-inline-lg`, `--space-inline-xl`, `--space-stack-sm`
