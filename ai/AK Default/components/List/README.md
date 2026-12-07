Vertical rows for people, messages or records with one primary line and one secondary line.

- **Use it for:** Guests, notifications, recent items.
- **Don't use it for:** Many columns (Table).
- **Platforms:** all · **ARIA pattern:** list / listbox · **Angular:** @angular/aria listbox (interactive) · **React Native:** FlatList

**Variants**

| Variant | Use when |
| --- | --- |
| default | Avatar, two lines, meta or one action. |
| empty | Says what will appear + one action. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| <ul aria-label> |  |  |
| a.ak-list__text | row link | Name in the link; actions outside it. |

**States**

| State | Behaviour |
| --- | --- |
| hover | bg-hover on linked rows. |
| long text | Ellipsis + full text available. |

**Accessibility** — Role: list Keyboard: Tab to each link and action. Screen reader: List with item count.

**Do:** Relative times with exact time on hover/focus.  
**Don't:** More than one inline action per row.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-overlay`, `--color-bg-surface`, `--color-border-default`, `--color-border-overlay`, `--color-border-subtle`, `--color-text-muted`, `--color-text-secondary`, `--density-inset`, `--density-row-height`, `--elevation-overlay`, `--radius-card`, `--size-popover`, `--space-2`, `--space-4`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-sm`, `--z-popover`
