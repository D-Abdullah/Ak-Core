Original 24-grid line icon set (1.5 stroke, round caps), drawn for AK Default. Inherits currentColor.

- **Use it for:** Reinforce a label, or name an IconButton.
- **Don't use it for:** Decoration without meaning; replacing words in primary actions.
- **Platforms:** all · **ARIA pattern:** presentational (aria-hidden) · **Angular:** standalone component, inline SVG · **React Native:** react-native-svg

**Variants**

| Variant | Use when |
| --- | --- |
| groups | Navigation, Actions, Status, Objects. |
| mirror | Directional icons flip under dir="rtl" (data-ak-mirror). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-icon | name | Icon id (see exports/icons/icons.json). |
| --density-icon-size | token | Size follows density (16/20/24). |

**States**

| State | Behaviour |
| --- | --- |
| n/a | Takes the color of its parent state. |

**Accessibility** — Role: presentational: aria-hidden="true" focusable="false". Keyboard: Never focusable. Screen reader: Hidden; meaning comes from the label next to it.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Use the sprite (exports/icons/sprite.svg) or the inline SVG.  
**Don't:** Mixing other icon families on one screen. Filled and line icons together.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--avatar`, `--border-width-control`, `--border-width-focus`, `--color-action-disabled-bg`, `--color-action-disabled-text`, `--color-action-ghost-bg`, `--color-action-ghost-bg-active`, `--color-action-ghost-bg-hover`, `--color-action-primary-bg`, `--color-action-secondary-bg`, `--color-action-secondary-border`, `--color-bg-hover`, `--color-bg-selected`, `--color-border-inverse`, `--color-border-selected`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-icon`, `--color-signature-text`, `--color-text-inverse`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-control-height-compact`, `--density-control-height-touch`, `--density-control-padding-inline`, `--density-icon-size`, `--density-icon-size-compact`, `--easing-standard`, `--motion-duration-feedback`, `--radius-control`, `--size-control-touch`, `--size-icon-lg`, `--size-icon-md`, `--size-icon-sm`, `--size-icon-xl`, `--size-stroke-icon`, `--size-target-pointer`, `--space-2`, `--space-8`, `--space-inline-xs`, `--tone-icon`
