Shows where the user is in one multi-step task.

- **Use it for:** Multi-step requests, onboarding, setup (3–6 steps).
- **Don't use it for:** Navigation between unrelated pages (Tabs).
- **Platforms:** all · **ARIA pattern:** list + aria-current=step · **Angular:** native `<ol>` · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| default | Label + status line per step. |
| phone | Only the current label; "Step 3 of 4" text above. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<ol>` |  | Order is meaningful. |
| aria-current="step" | current |  |
| data-state | complete \| error \| upcoming | Icon + text status, never color alone. |

**States**

| State | Behaviour |
| --- | --- |
| complete | Accent bar + check. |
| current | Selected bar, bold. |
| error | Danger bar + reason. |
| upcoming | Neutral. |

**Accessibility** — Role: list Keyboard: Completed steps may be links back; upcoming are text. Screen reader: Step x of n announced from the text line.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep input when moving back.  
**Don't:** Steps that lose data on back.

**Tokens used** (from `exports/ak-components.css`): `--border-width-strong`, `--color-action-primary-bg`, `--color-border-default`, `--color-border-selected`, `--color-feedback-danger-icon`, `--color-text-primary`, `--color-text-secondary`, `--font-weight-bold`, `--font-weight-medium`, `--font-weight-regular`, `--size-icon-sm`, `--size-visually-hidden`, `--space-4`, `--space-inline-md`, `--space-inline-xs`, `--space-inset-sm`
