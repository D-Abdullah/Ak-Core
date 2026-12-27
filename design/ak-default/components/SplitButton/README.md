A default action plus a menu of related alternatives.

- **Use it for:** One common action with rare variants (save and send / save only).
- **Don't use it for:** Unrelated actions (use a menu button) or two equally common actions (two buttons).
- **Platforms:** Web · Admin · **ARIA pattern:** button + menu · **Angular:** @angular/aria menu · **React Native:** ActionSheet

**Variants**

| Variant | Use when |
| --- | --- |
| primary | Main action of the view. |
| secondary | Supporting action. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-haspopup="menu" aria-expanded | on the toggle | Toggle has its own name ("More save options"). |
| role="menu" / "menuitem" | popup | APG menu button pattern. |
| data-destructive | menuitem | Danger text; still confirmed or undoable. |

**States**

| State | Behaviour |
| --- | --- |
| menu open | Overlay surface; first item focused. |
| item active | bg-hover + hairline. |
| item disabled | Visible reason under the label. |

**Accessibility** — Role: button + menu button (APG) Keyboard: Toggle: Enter/Space/Down opens and focuses first item; Up opens on last. Menu: Up/Down, Home/End, type-ahead, Enter activates, Escape closes and returns focus. Screen reader: Toggle announced "menu button, collapsed/expanded".

**Forced colours** — Menu items show focus as a Highlight outline drawn inside the item (the inset shadow ring is dropped in forced colours).

**Do:** Put the safest common action on the main button.  
**Don't:** Hiding the only path to an action in the menu.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-action-secondary-border`, `--color-bg-hover`, `--color-bg-overlay`, `--color-border-overlay`, `--color-border-selected`, `--color-border-subtle`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-text-disabled`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--density-row-height`, `--elevation-overlay`, `--motion-distance-overlay`, `--motion-duration-enter`, `--motion-duration-exit`, `--motion-easing-enter`, `--motion-easing-exit`, `--radius-card`, `--radius-xs`, `--size-popover`, `--size-screen`, `--space-16`, `--space-4`, `--space-inline-sm`, `--space-inset-sm`, `--z-popover`
