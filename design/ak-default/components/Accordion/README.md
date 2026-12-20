Stacks of independent sections that open in place (native details/summary).

- **Use it for:** FAQs, optional detail.
- **Don't use it for:** Required content or steps; content users must compare side by side.
- **Platforms:** all · **ARIA pattern:** disclosure (native `<details>`) · **Angular:** native `<details>` · **React Native:** Pressable + Collapsible

**Variants**

| Variant | Use when |
| --- | --- |
| independent | Several can be open. |
| exclusive | details name="group" — one open at a time. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<details open>` |  |  |
| name | group | Exclusive mode (Baseline 2024). |

**States**

| State | Behaviour |
| --- | --- |
| open | Chevron turns (no animation under reduced motion). |
| hover | Link color. |

**Accessibility** — Role: group (native) Keyboard: Enter/Space toggles. Screen reader: Expanded/collapsed announced natively.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Questions in users' words.  
**Don't:** Nesting accordions.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-border-default`, `--color-text-link`, `--color-text-primary`, `--color-text-secondary`, `--density-row-height`, `--easing-standard`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-xs`, `--space-inline-md`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`
