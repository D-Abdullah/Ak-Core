The five states that every data page needs, side by side: loading, empty, failed, offline and no access.

- **Use it for:** Copy the state a new page needs.
- **Don't use it for:** Showing several of them at once in a product.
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
| loading | Skeleton with a spoken line. |
| empty | What will appear and the one action that fills it. |
| failed | Reason, retry and a reference. |
| offline | What still works and what waits. |
| no access | Who can grant it and a way back. |

**Accessibility** — Role: page Keyboard: Skip link, then the page in reading order. Screen reader: One h1; each state has its own heading.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say whether anything was lost.  
**Don't:** One message for all five.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-skeleton`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--duration-loop`, `--easing-standard`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--size-dialog-md`, `--size-icon-xl`, `--space-12`, `--space-128`, `--space-160`, `--space-20`, `--space-24`, `--space-4`, `--space-40`, `--space-64`, `--space-8`, `--space-96`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
