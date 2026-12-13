Small count attached to a labelled control.

- **Use it for:** Unread counts, pending items.
- **Don't use it for:** Status (StatusTag).
- **Platforms:** all · **ARIA pattern:** none (text) · **Angular:** standalone component · **React Native:** View + Text

**Variants**

| Variant | Use when |
| --- | --- |
| neutral | Every count, including the active-filter count on a Filter button, the count in the current Sidebar item and TabBar counts (rule 5: the accent fill marks the one primary action). |
| accent | Needs attention outside navigation (unread messages); it is an accent-filled area under rule 5, so never in a view that already has a primary action in sight. |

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

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Cap at 99+.  
**Don't:** Badge without a labelled parent.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-active`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-text-on-accent`, `--color-text-primary`, `--font-text`, `--font-weight-medium`, `--line-height-none`, `--radius-pill`, `--size-visually-hidden`, `--space-16`, `--space-2`, `--space-20`, `--space-4`, `--type-overline-size`
