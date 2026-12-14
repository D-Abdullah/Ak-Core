Formats money per locale with Intl.NumberFormat: Arabic puts the currency after the number, English before it (samples use the placeholder currency XXX, shown as ¤); was-price and saving have screen-reader wording.

- **Use it for:** Any price.
- **Don't use it for:** Hand-built strings.
- **Platforms:** all · **ARIA pattern:** text (Intl) · **Angular:** pipe · **React Native:** Text

**Variants**

| Variant | Use when |
| --- | --- |
| default | Amount + unit. |
| discount | Amount, was-price (del), saving. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| Intl.NumberFormat | locale, currency | Western digits (DS-13). |

**States**

| State | Behaviour |
| --- | --- |
| note | Tax and date of price. |

**Accessibility** — Role: text Keyboard: n/a Screen reader: "Current price ¤21,600, was ¤24,000".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** State tax inclusion.  
**Don't:** Prices without currency.

**Tokens used** (from `exports/ak-components.css`): `--color-feedback-success-text`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--font-weight-semibold`, `--space-4`, `--space-inline-xs`
