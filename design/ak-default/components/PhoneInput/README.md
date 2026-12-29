Country picker + national number. Default country from the product locale; stored as E.164 (samples: +00 000 000 0000, fictional).

- **Use it for:** Any phone or messaging-app number.
- **Don't use it for:** Splitting the number into several fields.
- **Platforms:** all · **ARIA pattern:** button (listbox popup) + textbox (LTR digits) · **Angular:** @angular/aria listbox, CDK overlay · **React Native:** TextInput

**Variants**

| Variant | Use when |
| --- | --- |
| default | Locale country (the product locale picks the default). |
| country list open | Searchable list; the product's markets pinned; all countries below. Samples use fictional countries (XA–XD, +00–+03). |
| invalid | Error names the expected length with an example. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| type="tel" inputmode="tel" autocomplete="tel-national" |  | Native keyboards and autofill. |
| country button aria-label | "Country: Example country A +00" | Code text, no flag emoji. |
| dir | ltr on digits | Digits stay LTR inside RTL; aligned to the inline end in Arabic. |

**States**

| State | Behaviour |
| --- | --- |
| as TextField |  |
| autofill with +country | Detects and switches the country. |

**Accessibility** — Role: button (listbox popup) + textbox Keyboard: Country list: as Combobox. Screen reader: Country and code announced on the button.

**Forced colours** — The active option (the aria-activedescendant target, marked data-active) is a dashed Highlight outline inside the option, so it stays visible when background and shadow are dropped.

**Do:** Accept spaces, dashes, leading 0 and pasted +codes; normalise before validating.  
**Don't:** Flag images as the only country cue.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-hover`, `--color-border-default`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-padding-inline`, `--density-text-body`, `--font-size-body-md`, `--font-text`, `--size-icon-sm`, `--space-4`, `--space-inset-sm`
