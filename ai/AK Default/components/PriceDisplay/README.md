Formats money per locale with Intl.NumberFormat: Arabic puts ج.م. after the number, English puts EGP before; was-price and saving have screen-reader wording.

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

**Accessibility** — Role: text Keyboard: n/a Screen reader: "Current price EGP 21,600, was EGP 24,000".

**Do:** State tax inclusion.  
**Don't:** Prices without currency.

**Tokens used** (from `exports/ak-components.css`): `--color-feedback-success-text`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--font-weight-semibold`, `--space-4`, `--space-inline-xs`
