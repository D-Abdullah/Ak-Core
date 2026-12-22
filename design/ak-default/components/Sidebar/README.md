Admin primary navigation with groups, counts and expandable sections; collapses to an icon rail.

- **Use it for:** Admin and back-office apps.
- **Don't use it for:** Public web (TopNav).
- **Platforms:** Admin · **ARIA pattern:** navigation + disclosure (sections) · **Angular:** disclosure buttons + RouterLink (no tree or menu roles) · **React Native:** drawer navigator

**Variants**

| Variant | Use when |
| --- | --- |
| expanded | 272 px. |
| rail | 64 px; names stay in the accessibility tree and show in a Tooltip at the rail's inline end on hover and keyboard focus (data-placement="inline-end"; aria-hidden, because the link already has the name); counts stay visible as a small badge on the icon corner. |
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
| rail hover / focus | bg-hover plus the name in a Tooltip beside the rail. |
| rail count | Corner badge on the icon; read with the name. |

**Accessibility** — Role: navigation Keyboard: Tab through items; sections open with Enter/Space; in the rail the tooltip shows on focus and Escape hides it. Screen reader: Item name + count ("Requests, 12"), also in the rail.

**Forced colours** — The current item (also in the collapsed rail) is drawn in SelectedItem / SelectedItemText with its start bar, not by weight or tint alone; a count inside it is drawn in the inverse pair (SelectedItemText / SelectedItem).

**Do:** Group by task, not by data table.  
**Don't:** More than two levels.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface-sunken`, `--color-border-selected`, `--color-border-subtle`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-row-height`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--line-height-none`, `--radius-control`, `--radius-pill`, `--size-icon-sm`, `--size-sidebar-expanded`, `--size-sidebar-rail`, `--size-visually-hidden`, `--space-16`, `--space-2`, `--space-4`, `--space-64`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--type-overline-size`
