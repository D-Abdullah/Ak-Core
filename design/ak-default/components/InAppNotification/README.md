Top banner while the app is open: who or what, one action, dismissable.

- **Use it for:** Replies, confirmations, messages.
- **Don't use it for:** Errors that need a decision (alert) or field errors.
- **Platforms:** APP · **ARIA pattern:** status · **Angular:** — · **React Native:** Animated view

**Variants**

| Variant | Use when |
| --- | --- |
| default | Icon, title, detail, one action or Close. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| AccessibilityInfo.announceForAccessibility | RN | Polite. |

**States**

| State | Behaviour |
| --- | --- |
| auto-hide | ≥ 10 s, pauses on touch; errors never auto-hide. |

**Accessibility** — Role: status Keyboard: Swipe up or Close; reachable by switch control. Screen reader: Title and detail announced once.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Deep-link to the object.  
**Don't:** Stacking more than one.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-overlay`, `--color-border-overlay`, `--color-text-primary`, `--color-text-secondary`, `--duration-spring-gentle`, `--easing-spring-gentle`, `--elevation-overlay`, `--radius-dialog`, `--space-2`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`
