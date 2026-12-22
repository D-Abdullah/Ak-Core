Swipe a row to reveal 1–3 actions from the inline end; the same actions live in the row menu and long-press.

- **Use it for:** Lists with frequent row actions (edit, remove).
- **Don't use it for:** The only path to an action.
- **Platforms:** APP · **ARIA pattern:** buttons revealed (+ visible alternative) · **Angular:** — · **React Native:** react-native-gesture-handler Swipeable

**Variants**

| Variant | Use when |
| --- | --- |
| closed / open | Row slides by spring; actions reveal. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| Swipeable (gesture-handler) | RN |  |
| accessibilityActions | edit, remove | Screen-reader users get the actions without swiping. |

**States**

| State | Behaviour |
| --- | --- |
| destructive | Undo toast or confirmation. |

**Accessibility** — Role: buttons Keyboard: A closed row has its menu button; an open row has the same actions as buttons. Screen reader: The name stays readable in the open row; the name of each button says the action and the person, for example "Edit Layla Hassan". APP: custom actions announced on the row.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Mirror direction in RTL. Give the name a title with its full text: the open row cuts a long name with an ellipsis, the closed row shows it in full. To take actions away, put hidden on the action or on .ak-swipe__actions; hidden on an element around the group does not count, and the row still moves.  
**Don't:** Full-swipe delete without undo.

**Tokens used** (from `exports/ak-components.css`): `--ak-swipe-action`, `--ak-swipe-count`, `--border-width-default`, `--border-width-focus`, `--color-action-destructive-bg`, `--color-action-destructive-text`, `--color-action-secondary-text`, `--color-bg-surface`, `--color-border-default`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-on-accent`, `--duration-spring-standard`, `--easing-spring-standard`, `--focus-ring-offset`, `--font-size-caption`, `--font-text`, `--radius-card`, `--radius-xs`, `--size-control-touch`, `--size-target-touch`, `--space-2`, `--space-inline-md`, `--space-inset-md`, `--space-inset-sm`
