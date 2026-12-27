Number field with − / + buttons for small whole-number ranges.

- **Use it for:** Units, days, quantity.
- **Don't use it for:** Money, phone, ids, large ranges (TextField with inputmode="decimal").
- **Platforms:** all · **ARIA pattern:** spinbutton · **Angular:** native input type=number · **React Native:** TextInput + buttons

**Variants**

| Variant | Use when |
| --- | --- |
| default | Unit and range in the hint. |
| at limit | Button at the limit is aria-disabled; hint says the limit. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="spinbutton" aria-valuenow/min/max |  | On the input. |
| inputmode="numeric" |  | Digits keyboard; Arabic-Indic digits accepted. |
| buttons tabindex="-1" |  | Keyboard uses arrows on the input. |

**States**

| State | Behaviour |
| --- | --- |
| typing | Free entry, clamped and validated on blur. |
| limit | Button disabled with reason. |

**Accessibility** — Role: spinbutton Keyboard: Up/Down ±1, Page Up/Down ±10, Home/End min/max. Screen reader: Value and name; hint gives the range.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep targets ≥ 44 px on touch and ≥ 48 px in APP. Give it room for three targets: 132 px on touch, 144 px in APP. In a narrower place the number has no room.  
**Don't:** Hiding typed entry — users with large numbers must type.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-focus`, `--border-width-hairline`, `--color-action-disabled-bg`, `--color-bg-hover`, `--color-border-default`, `--color-focus-ring`, `--color-text-disabled`, `--color-text-primary`, `--density-control-height`, `--density-text-body`, `--space-16`, `--space-40`
