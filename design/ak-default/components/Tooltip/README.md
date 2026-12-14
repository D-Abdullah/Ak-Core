Short label or shortcut shown on hover and focus.

- **Use it for:** Naming icon buttons, adding shortcut keys.
- **Don't use it for:** Essential information, links or buttons inside (use Popover, Batch 2).
- **Platforms:** Web · Admin · **ARIA pattern:** tooltip · **Angular:** popover + anchor positioning; CDK overlay fallback · **React Native:** n/a (long-press hint)

**Variants**

| Variant | Use when |
| --- | --- |
| label | Same text as aria-label. |
| shortcut | Name + kbd. |
| description | One sentence via aria-describedby. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| popover="hint" + anchor |  | Native where supported; CDK overlay fallback. |
| id |  | Referenced by trigger. |
| data-placement | inline-end | Beside the trigger instead of above it (Sidebar rail); flips to inline-start when there is no room. |

**States**

| State | Behaviour |
| --- | --- |
| visible | After ~500 ms hover or immediately on focus; Escape hides. |

**Accessibility** — Role: tooltip Keyboard: Shows on focus; Escape hides without moving focus. Screen reader: Via aria-labelledby or aria-describedby.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep under ~80 characters.  
**Don't:** Tooltips on disabled controls as the only reason. Tooltips on touch as the only path.

**Tokens used** (from `exports/ak-components.css`): `--color-tooltip-bg`, `--color-tooltip-text`, `--font-mono`, `--font-text`, `--opacity-skeleton`, `--radius-control`, `--size-tooltip`, `--space-4`, `--space-8`, `--space-inset-sm`, `--z-tooltip`
