Country picker + national number. Default country from the product locale; stored as E.164 (+201000000000).

- **Use it for:** Any phone or WhatsApp number.
- **Don't use it for:** Splitting the number into several fields.
- **Platforms:** all · **ARIA pattern:** combobox + textbox (LTR digits) · **Angular:** @angular/aria combobox · **React Native:** TextInput

**Variants**

| Variant | Use when |
| --- | --- |
| default | Locale country (eg → EG, sa → SA, ae → AE). |
| country list open | Searchable list; Egypt + GCC pinned; all countries below. |
| invalid | Error names the expected length with an example. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| type="tel" inputmode="tel" autocomplete="tel-national" |  | Native keyboards and autofill. |
| country button aria-label | "Country: Egypt +20" | Code text, no flag emoji. |
| dir | ltr on digits | Digits stay LTR inside RTL; aligned to the inline end in Arabic. |

**States**

| State | Behaviour |
| --- | --- |
| as TextField |  |
| autofill with +country | Detects and switches the country. |

**Accessibility** — Role: button (listbox popup) + textbox Keyboard: Country list: as Combobox. Screen reader: Country and code announced on the button.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Accept spaces, dashes, leading 0 and pasted +codes; normalise before validating.  
**Don't:** Flag images as the only country cue.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-hover`, `--color-border-default`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-padding-inline`, `--density-text-body`, `--font-text`, `--size-icon-sm`, `--space-4`, `--space-inset-sm`
