Small count attached to a labelled control.

- **Use it for:** Unread counts, pending items.
- **Don't use it for:** Status (StatusTag).
- **Platforms:** all · **ARIA pattern:** none (text) · **Angular:** standalone component · **React Native:** View + Text

**Variants**

| Variant | Use when |
| --- | --- |
| neutral | Counts. |
| accent | Needs attention. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-tone | accent |  |
| aria-label | string | When the number needs context ("99+"). |

**States**

| State | Behaviour |
| --- | --- |
| n/a |  |

**Accessibility** — Role: none (text) Keyboard: n/a Screen reader: Read as part of the control name.

**Do:** Cap at 99+.  
**Don't:** Badge without a labelled parent.

**Tokens used** (from `exports/ak-components.css`): `--color-action-primary-bg`, `--color-bg-active`, `--color-text-on-accent`, `--color-text-primary`, `--font-text`, `--font-weight-medium`, `--radius-pill`, `--size-visually-hidden`, `--space-20`, `--space-4`
