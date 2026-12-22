Modal navigation panel for phones and tablets, from the inline start.

- **Use it for:** TopNav below 1024 px.
- **Don't use it for:** Desktop; non-navigation content (Dialog or Sheet).
- **Platforms:** Web · **ARIA pattern:** dialog (modal navigation) · **Angular:** CDK Dialog · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| open | Scrim, current page marked, CTA and language in the footer. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<dialog>` showModal() |  | Focus trap and inert page for free. |
| aria-label | "Menu" |  |

**States**

| State | Behaviour |
| --- | --- |
| enter | Slide from inline start (left in LTR, right in RTL); reduced motion: no slide. |
| nested section | Disclosure buttons with aria-expanded. |

**Accessibility** — Role: dialog (modal) Keyboard: Focus to close button on open; Escape closes; focus returns to the menu button. A body in which Tab reaches all of the content, such as one with only enabled links and buttons, needs no tab stop of its own. Any other body that can scroll needs tabindex="0", for example one with text, with disabled buttons or with links that have tabindex="-1"; a nav element keeps its own role and name, any other body follows Dialog. Screen reader: "Menu, dialog".

**Forced colours** — The current item is drawn in SelectedItem / SelectedItemText with its start bar.

**Do:** Leave a tap-out edge (≥ 48 px).  
**Don't:** Swipe-only close.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-overlay`, `--color-bg-selected`, `--color-bg-surface-sunken`, `--color-border-overlay`, `--color-border-selected`, `--color-border-subtle`, `--color-focus-ring`, `--color-scrim`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-icon-size`, `--density-row-height`, `--elevation-dialog`, `--font-weight-medium`, `--font-weight-semibold`, `--line-height-none`, `--motion-duration-exit`, `--motion-duration-overlay`, `--motion-easing-enter`, `--motion-easing-exit`, `--radius-control`, `--radius-pill`, `--size-drawer`, `--size-icon-sm`, `--size-visually-hidden`, `--space-16`, `--space-2`, `--space-32`, `--space-48`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`, `--type-overline-size`, `--z-modal`
