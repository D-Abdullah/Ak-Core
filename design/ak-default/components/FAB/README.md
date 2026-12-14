The single most common create action on a screen, floating above content and the tab bar.

- **Use it for:** New request, add document.
- **Don't use it for:** Secondary or destructive actions; more than one per screen.
- **Platforms:** APP · **ARIA pattern:** button · **Angular:** — · **React Native:** Pressable

**Variants**

| Variant | Use when |
| --- | --- |
| extended | Icon + label (default). |
| icon-only | When the action is universally clear; accessible name required. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| accessibilityLabel | "New request" |  |

**States**

| State | Behaviour |
| --- | --- |
| pressed | Darker fill + slight scale (none under reduced motion). |
| scroll | May shrink to icon-only while scrolling down. |

**Accessibility** — Role: button Keyboard: Reachable in focus order after content. Screen reader: Name announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep clear of the tab bar and safe area.  
**Don't:** FAB covering the last list row (add bottom padding).

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--color-action-primary-bg`, `--color-action-primary-bg-active`, `--color-action-primary-bg-hover`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-on-accent`, `--density-text-body`, `--elevation-overlay`, `--focus-ring-offset`, `--font-text`, `--font-weight-semibold`, `--radius-pill`, `--size-fab`, `--size-tabbar`, `--space-inline-sm`, `--space-inset-md`, `--z-sticky`
