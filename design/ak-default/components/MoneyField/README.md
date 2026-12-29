A field for an amount with its currency.

- **Use it for:** Payments, budgets, prices.
- **Don't use it for:** Counts (NumberStepper); a price that is only shown (PriceDisplay).
- **Platforms:** all · **ARIA pattern:** textbox + currency · **Angular:** native `<input inputmode=decimal>` · **React Native:** TextInput keyboardType=decimal-pad

**Variants**

| Variant | Use when |
| --- | --- |
| default | Fixed currency. |
| currency choice | A native select inside the field. |
| read-only / calculated | The hint says where the value comes from. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| inputmode | decimal | Decimal keyboard. |
| data-ak-money | on the input | Turns on the behaviour of the card script. |
| data-min / data-max | plain number | Limits; outside them the limit message shows. |
| data-decimals | 0 to 9 | Decimal places of the currency, 2 when not set. More places are an error, never a rounding. |
| data-ak-money-limit / data-ak-money-format | on the error element | The two messages: outside the limits, and unreadable (how to write it, with the places of the currency). Set both. |
| data-currency-name | text | Currency in words for the spoken amount. |

**States**

| State | Behaviour |
| --- | --- |
| typing | Digits as typed; Arabic-Indic and Persian digits become 0-9. |
| reading | Grouped, with the decimal places of the currency. |
| invalid | The limit message, or for text that is not an amount (12,50, -50, 1e3, a currency sign) the message how to write it; the text stays as typed. |
| read-only | Sunken, reason shown. |

**Accessibility** — Role: textbox Keyboard: Standard text editing. Screen reader: Label, value, then the amount with its currency in words.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Store minor units and an ISO 4217 code. Accept pasted Arabic digits. Check the amount again on the server.  
**Don't:** type="number": it drops group marks and changes on scroll.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-focus`, `--color-focus-ring`, `--color-text-primary`, `--font-size-body-md`, `--font-text`, `--radius-xs`, `--size-target-touch`
