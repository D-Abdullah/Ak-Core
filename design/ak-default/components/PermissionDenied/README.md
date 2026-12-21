The user cannot see or do this: why, who can grant it, how to ask, how to go back.

- **Use it for:** Role-gated pages and actions.
- **Don't use it for:** 404 for existing pages; silent grey buttons.
- **Platforms:** all · **ARIA pattern:** section; region when it has a name · **Angular:** route · **React Native:** screen

**Variants**

| Variant | Use when |
| --- | --- |
| page | Full state. |
| action | Disabled button + visible reason (Button). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role name | from the system | Real role label. |

**States**

| State | Behaviour |
| --- | --- |
| requested | "Request sent to the account owner" inline. |

**Accessibility** — Role: region Keyboard: Request and back reachable. Screen reader: Heading states the restriction.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the role that has access.  
**Don't:** Revealing data in the denial.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--radius-full`, `--size-dialog-md`, `--size-icon-xl`, `--space-64`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
