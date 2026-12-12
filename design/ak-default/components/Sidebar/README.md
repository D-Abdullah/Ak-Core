Admin primary navigation with groups, counts and expandable sections; collapses to an icon rail.

- **Use it for:** Admin and back-office apps.
- **Don't use it for:** Public web (TopNav).
- **Platforms:** Admin · **ARIA pattern:** navigation + tree · **Angular:** @angular/aria tree · **React Native:** drawer navigator

**Variants**

| Variant | Use when |
| --- | --- |
| expanded | 272 px. |
| rail | 64 px; labels stay in the accessibility tree and show as tooltips. |
| below 1024 px | Opens as a drawer. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| nav aria-label |  |  |
| aria-current="page" | item | Bar + selected fill + bold. |
| aria-expanded | section buttons, collapse button |  |
| data-collapsed | aside | Rail mode, remembered per user. |

**States**

| State | Behaviour |
| --- | --- |
| hover | bg-hover. |
| current | Selected fill, inline-start bar (mirrors in RTL). |

**Accessibility** — Role: navigation Keyboard: Tab through items; sections open with Enter/Space. Screen reader: Item name + count ("Bookings, 12").

**Forced colours** — The current item (also in the collapsed rail) is drawn in SelectedItem / SelectedItemText with its start bar, not by weight or tint alone.

**Do:** Group by task, not by data table.  
**Don't:** More than two levels.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface-sunken`, `--color-border-selected`, `--color-border-subtle`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-row-height`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--radius-control`, `--radius-pill`, `--size-icon-sm`, `--size-sidebar`, `--size-sidebar-rail`, `--size-visually-hidden`, `--space-4`, `--space-64`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`
