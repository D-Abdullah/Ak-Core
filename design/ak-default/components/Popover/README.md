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
| no room | When no side of the control has room for all of it (a long content, a low screen, 400% zoom), it takes the middle of the screen and scrolls inside. Flip and this also hold for a .ak-menu opened as a popover. |

**Accessibility** — Role: dialog (non-modal) Keyboard: Escape closes and returns focus; Tab leaves and closes. Screen reader: Title announced on open.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep it under ~5 controls.  
**Don't:** Popover inside popover.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-overlay`, `--color-border-overlay`, `--color-text-primary`, `--elevation-overlay`, `--motion-distance-overlay`, `--motion-duration-enter`, `--motion-duration-exit`, `--motion-easing-enter`, `--motion-easing-exit`, `--radius-card`, `--size-popover`, `--size-screen`, `--space-16`, `--space-32`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-stack-sm`, `--z-popover`
