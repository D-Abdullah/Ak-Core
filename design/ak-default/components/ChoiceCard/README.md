A choice shown as a card with a title, a short explanation and an optional price, badge or icon.

- **Use it for:** 2–6 options that need a sentence or a price to be told apart.
- **Don't use it for:** Short labels (Radio or ChoiceChips); long lists (Select).
- **Platforms:** all · **ARIA pattern:** radiogroup / group of checkboxes · **Angular:** native radios or checkboxes in `<fieldset>` · **React Native:** Pressable role=radio or checkbox

**Variants**

| Variant | Use when |
| --- | --- |
| single | Radios: one choice. |
| multiple | Checkboxes: several. |
| with extra field | The chosen card shows one more field. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| input type | radio \| checkbox | One or several. |
| aria-labelledby | title and price ids | The name of the option. |
| aria-describedby | explanation id | Read after the name. |
| .ak-choice__extra | element | Shown while its input is checked, without script. |

**States**

| State | Behaviour |
| --- | --- |
| chosen | Marked input and a thicker edge. |
| disabled | The explanation says why. |
| invalid | Edge of every card and one message for the group. |
| loading price | Spinner with a text for screen readers. |

**Accessibility** — Role: radiogroup + radio, or checkboxes Keyboard: Tab into the group; arrows move between radios; Space toggles a checkbox. Screen reader: Legend, then title and price, state, explanation.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the explanation to one sentence. Say why an option is disabled.  
**Don't:** A link or button inside the card. More than one extra field.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface`, `--color-border-default`, `--color-border-selected`, `--color-border-strong`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--font-weight-semibold`, `--input-border-invalid`, `--opacity-0`, `--radius-card`, `--size-field`, `--size-icon-sm`, `--size-target-touch`, `--space-160`, `--space-2`, `--space-4`, `--space-inline-sm`, `--space-inset-md`, `--space-stack-sm`
