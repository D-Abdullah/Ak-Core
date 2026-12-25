List of actions about one object from the bottom, with a separate Close.

- **Use it for:** Row options, share/download/cancel.
- **Don't use it for:** Navigation or forms.
- **Platforms:** APP · **ARIA pattern:** menu · **Angular:** — · **React Native:** ActionSheetIOS / sheet

**Variants**

| Variant | Use when |
| --- | --- |
| default | Title names the object; destructive in danger color. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| ActionSheetIOS / custom sheet on Android | RN |  |

**States**

| State | Behaviour |
| --- | --- |
| destructive | Leads to a confirmation that names the consequence. |
| long | The list scrolls inside and Close stays in view; on a low screen (400% zoom) nothing is pinned. |

**Accessibility** — Role: menu (in dialog) Keyboard: Close last; Escape/back closes. Screen reader: Title then items.

**Forced colours** — The focus outline is drawn inside each item because the sheet groups clip their overflow.

**Do:** Name the object in the title.  
**Don't:** More than 6 actions.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--border-width-hairline`, `--color-action-ghost-text`, `--color-bg-hover`, `--color-bg-overlay`, `--color-border-subtle`, `--color-feedback-danger-text`, `--color-focus-ring`, `--color-scrim`, `--color-text-primary`, `--color-text-secondary`, `--elevation-dialog`, `--font-size-body-lg`, `--font-text`, `--font-weight-semibold`, `--motion-duration-exit`, `--motion-easing-exit`, `--radius-card`, `--size-control-touch`, `--size-dialog-md`, `--space-16`, `--space-8`, `--space-80`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--z-modal`, `--z-sticky`
