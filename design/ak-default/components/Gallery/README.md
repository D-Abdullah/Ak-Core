Lead image plus grid; every image is a button with a caption, the last tile opens the full set.

- **Use it for:** Detail and item pages.
- **Don't use it for:** Background decoration.
- **Platforms:** Web · **ARIA pattern:** list of buttons + dialog (viewer) · **Angular:** native + CDK Dialog · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| lead-grid | 2×2 lead on wide screens; 2 columns on phones. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| button aria-label | "Open image 1 of 24: dashboard" |  |
| alt text | from the product | Describes the content. |

**States**

| State | Behaviour |
| --- | --- |
| focus | Ring on the tile. |

**Accessibility** — Role: list of buttons Keyboard: Enter opens the viewer (Dialog) at that image. Screen reader: Position and caption read.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Lazy-load below the fold, reserve space.  
**Don't:** Stock photos.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--focus-ring-offset`, `--radius-card`, `--space-4`, `--space-inline-sm`, `--space-inset-sm`
