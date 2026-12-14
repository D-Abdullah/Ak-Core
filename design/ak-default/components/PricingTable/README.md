Compares 2–4 plans in one table with one recommended column and one action per plan.

- **Use it for:** Packages, subscriptions.
- **Don't use it for:** More than 4 plans or 10 rows (comparison page).
- **Platforms:** Web · **ARIA pattern:** table / list · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| compare | Table with sticky head on wide screens. |
| phone | Each plan stacks as a block. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-recommended | column | Highlight + label in text. |
| caption | visually hidden | Names the comparison. |

**States**

| State | Behaviour |
| --- | --- |
| switcher | SegmentedControl changes prices in place. |

**Accessibility** — Role: table Keyboard: Tab through actions. Screen reader: Row and column headers read with each cell.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Same order of rows in every plan.  
**Don't:** Hiding fees in footnotes.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-bg-surface`, `--color-border-selected`, `--color-border-subtle`, `--color-feedback-success-icon`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--font-text`, `--font-weight-regular`, `--radius-card`, `--space-160`, `--space-4`, `--space-inline-md`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--z-raised`
