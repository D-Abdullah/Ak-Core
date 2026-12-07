Non-modal panel anchored to its trigger, for short content and a few controls.

- **Use it for:** Share link, quick settings, filter panel.
- **Don't use it for:** Long forms (Dialog/page); plain hints (Tooltip).
- **Platforms:** Web · Admin · **ARIA pattern:** dialog (non-modal) · **Angular:** popover + anchor positioning; CDK overlay · **React Native:** sheet

**Variants**

| Variant | Use when |
| --- | --- |
| default | Title, content, actions. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| popover + anchor |  | Native where supported; CDK overlay fallback. |
| role="dialog" aria-labelledby |  |  |
| aria-expanded / aria-controls | trigger |  |

**States**

| State | Behaviour |
| --- | --- |
| open | Overlay surface; focus moves in. |
| flip | Flips when it does not fit. |

**Accessibility** — Role: dialog (non-modal) Keyboard: Escape closes and returns focus; Tab leaves and closes. Screen reader: Title announced on open.

**Do:** Keep it under ~5 controls.  
**Don't:** Popover inside popover.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-overlay`, `--color-border-overlay`, `--color-text-primary`, `--elevation-overlay`, `--motion-duration-exit`, `--motion-easing-exit`, `--radius-card`, `--size-popover`, `--space-32`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-stack-sm`, `--z-popover`
