Moves through long lists. Admin: numbered pages + range + page size. Web: load more with count. APP: infinite scroll with an end marker.

- **Use it for:** Lists over one screen.
- **Don't use it for:** Short lists; infinite scroll on pages with a footer users need.
- **Platforms:** Web · Admin · **ARIA pattern:** navigation · **Angular:** native buttons · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| numbered (Admin) | "Showing 21–40 of 248", prev/next, first/last, gaps; page size select. |
| load more (Web) | Count + "Show 24 more projects"; focus moves to the first new item. |
| end marker (APP) | "That's all 180 requests". |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| nav aria-label |  | Names what is paged. |
| aria-current="page" | current page link |  |
| URL | ?page= / ?cursor= | Back button and sharing restore the position. |

**States**

| State | Behaviour |
| --- | --- |
| current | Selected fill + border + weight. |
| edge | Prev/next aria-disabled at the ends. |
| phone | Far pages hidden; prev/current/next stay. |

**Accessibility** — Role: navigation Keyboard: Links in tab order. Screen reader: "Page 2, current page".

**Forced colours** — The current page is drawn in SelectedItem / SelectedItemText (forced-color-adjust: none) as well as aria-current, not by weight or tint alone.

**Do:** Keep page size per user.  
**Don't:** Resetting to page 1 after a row action.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-bg-hover`, `--color-bg-selected`, `--color-border-selected`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--focus-ring-offset`, `--font-weight-semibold`, `--radius-control`, `--space-2`, `--space-24`, `--space-4`, `--space-inline-md`, `--space-inline-sm`, `--space-stack-sm`
