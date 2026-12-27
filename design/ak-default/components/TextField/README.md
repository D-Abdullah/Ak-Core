Single-line text input with optional affixes.

- **Use it for:** Names, emails, phone, search, amounts.
- **Don't use it for:** Long text (Textarea); choosing from a known set (Select/Combobox).
- **Platforms:** all · **ARIA pattern:** textbox · **Angular:** native `<input>` + CDK text-field · **React Native:** TextInput

**Variants**

| Variant | Use when |
| --- | --- |
| default | Text. |
| affix | Prefix/suffix (+00, ¤, icon). |
| search | Leading search icon, clear button. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| type / inputmode / autocomplete | per data | Correct keyboard and autofill. |
| dir="ltr" | phone, email, codes | Keep LTR data LTR inside RTL. |
| data-invalid / data-readonly / data-disabled | on .ak-control | Visual state. A native `disabled` on the field, or on a fieldset around it, gives the disabled look without the attribute. |

**States**

| State | Behaviour |
| --- | --- |
| hover | border-control-hover. |
| focus | border-focus + ring. |
| invalid | border-invalid + error text. |
| readonly | Sunken, reason shown. |
| disabled | Disabled tokens, reason shown. |

**Accessibility** — Role: textbox Keyboard: Standard text editing. Screen reader: Label, value, invalid, description.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Parse tolerantly (spaces, Arabic-Indic digits).  
**Don't:** Validate on every keystroke.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-bg-hover`, `--color-bg-surface-sunken`, `--color-border-strong`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-gap`, `--density-control-height`, `--density-control-padding-inline`, `--density-icon-size`, `--density-row-height`, `--density-text-body`, `--density-text-body-default`, `--easing-standard`, `--focus-ring-offset`, `--font-size-body-md`, `--font-text`, `--input-bg`, `--input-border`, `--input-border-focus`, `--input-border-hover`, `--input-border-invalid`, `--input-placeholder`, `--input-text`, `--line-height-normal`, `--motion-duration-feedback`, `--opacity-100`, `--radius-control`, `--radius-xs`, `--size-target-touch`, `--space-16`, `--space-24`, `--space-4`, `--space-8`, `--space-80`, `--space-inset-sm`
