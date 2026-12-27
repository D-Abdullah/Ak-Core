Joins related buttons into one shape. As a toggle group it switches a view (aria-pressed).

- **Use it for:** Export formats, view switches in toolbars.
- **Don't use it for:** Choosing a value in a form (SegmentedControl or Radio); unrelated actions.
- **Platforms:** Web · Admin · **ARIA pattern:** group / toolbar · **Angular:** @angular/aria toolbar · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| actions | role="group" with a name; each button acts on its own. |
| toggle (toolbar) | role="toolbar"; one button pressed; arrows move focus (roving tabindex). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role | group \| toolbar | With aria-label. |
| aria-pressed | true \| false | Toggle state on each button. |

**States**

| State | Behaviour |
| --- | --- |
| pressed | Selected fill + selected border. |
| hover / focus | Raised above neighbours so the ring is never clipped. |

**Accessibility** — Role: group or toolbar Keyboard: Toolbar: Tab enters once, Left/Right (mirrored in RTL) move, Space/Enter press. Screen reader: Group name, then button name and pressed state.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep 2–5 buttons. Use text labels; icon-only needs aria-label.  
**Don't:** Mixing primary and secondary inside one group.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-focus`, `--color-bg-selected`, `--color-border-selected`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-primary`, `--radius-control`, `--z-raised`
