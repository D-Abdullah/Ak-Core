Bottom navigation between 3–5 top-level destinations; icon and label always.

- **Use it for:** APP top level.
- **Don't use it for:** More than 5 destinations (use a More screen); actions (FAB).
- **Platforms:** APP · **ARIA pattern:** navigation + aria-current="page" (web) · **Angular:** — · **React Native:** expo-router Tabs

**Variants**

| Variant | Use when |
| --- | --- |
| default | Selected = accent color + weight + thicker stroke. |
| badge | Neutral count (never accent, rule 5) with spoken text. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| a.ak-tabbar__item[href] | Web | Destinations on the web are links, the current one with aria-current="page". |
| expo-router Tabs | RN |  |
| tabBarAccessibilityLabel | "Requests, 2 new" |  |

**States**

| State | Behaviour |
| --- | --- |
| re-tap | Scrolls to top / pops to root. |

**Accessibility** — Role: navigation with aria-current="page" on the current item (web) / tab bar (native) Keyboard: Tab moves through items; Enter activates; order = visual order. Screen reader: "Requests, current page" (web); "Requests, tab, 2 of 4, selected" (native).

**Forced colours** — The current tab keeps its top bar in Highlight, so it is not marked by colour and weight alone.

**Do:** Remember each tab's scroll and stack.  
**Don't:** Hiding labels.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-surface`, `--color-border-subtle`, `--color-focus-ring`, `--color-text-secondary`, `--font-size-caption`, `--font-text`, `--font-weight-semibold`, `--radius-control`, `--radius-pill`, `--size-icon-lg`, `--size-tabbar`, `--size-target-touch`, `--space-2`, `--space-4`
