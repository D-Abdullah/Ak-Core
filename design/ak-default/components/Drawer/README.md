Side panel next to a list for record detail or a short edit; enters from the inline end.

- **Use it for:** Admin: look up a row and keep the list in view.
- **Don't use it for:** Long forms (page) or navigation (MobileDrawer).
- **Platforms:** Web · Admin · **ARIA pattern:** dialog · **Angular:** CDK Dialog (side) · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| modal | Scrim; focus trapped. |
| non-modal | No scrim; list stays usable; Escape closes. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<dialog>` | showModal() or show() |  |
| aria-labelledby | title |  |

**States**

| State | Behaviour |
| --- | --- |
| enter | Slides from the inline end (left in RTL); reduced motion: none. |
| phone | Full width, stacked buttons. |
| low screen | The panel scrolls as one and nothing stays pinned. |

**Accessibility** — Role: dialog Keyboard: Escape closes; focus returns to the row that opened it. A body that can scroll needs tabindex="0", role="region" and a name, as in Dialog. Screen reader: Title announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Put the record id above the title.  
**Don't:** Drawer from a drawer.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-overlay`, `--color-border-overlay`, `--color-border-subtle`, `--color-focus-ring`, `--color-scrim`, `--color-text-primary`, `--elevation-dialog`, `--motion-duration-exit`, `--motion-duration-overlay`, `--motion-easing-enter`, `--motion-easing-exit`, `--size-side-panel`, `--space-16`, `--space-2`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--z-modal`
