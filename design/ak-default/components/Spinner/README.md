Indeterminate progress for short waits (under about 2 seconds) inside a control or an area.

- **Use it for:** Button busy state; refreshing a card or a value.
- **Don't use it for:** Page loads and lists (use Skeleton); waits with a known length (use Progress); spinners over a whole page.
- **Platforms:** all · **ARIA pattern:** aria-busy on owner · **Angular:** native · **React Native:** ActivityIndicator

**Variants**

| Variant | Use when |
| --- | --- |
| inline | Inside a button or next to a status message. |
| lg | Inside a card or area. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-size | 'md' \| 'lg' | 'md' |

**States**

| State | Behaviour |
| --- | --- |
| busy | Owner has aria-busy; message in role=status; a busy button keeps its normal style and stays focusable (no aria-disabled), like Button. |
| reduced motion | Static arc, no rotation. |
| forced colors | The arc uses the text colour (CanvasText) and stays visible. |

**Accessibility** — Role: The spinner is aria-hidden; the owner carries aria-busy and a status message Keyboard: Busy buttons stay focusable; repeated presses are ignored by the handler while aria-busy is true. Screen reader: 'Checking availability…' (status), not 'loading spinner'.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what is happening, not 'Loading'.  
**Don't:** Disabling the button while busy (focus is lost and the label turns grey).

**Tokens used** (from `exports/ak-components.css`): `--border-width-strong`, `--color-action-primary-bg`, `--color-border-default`, `--color-text-secondary`, `--density-icon-size`, `--duration-loop`, `--radius-full`, `--size-icon-lg`, `--space-inline-sm`
