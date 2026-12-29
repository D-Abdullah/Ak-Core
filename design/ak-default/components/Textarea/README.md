Multi-line text with optional counter; grows with content where field-sizing is supported.

- **Use it for:** Notes, messages, descriptions.
- **Don't use it for:** Rich text: the system has no rich-text editor; a product that needs one builds it from the tokens and marks it as unreviewed.
- **Platforms:** all · **ARIA pattern:** textbox (multiline) · **Angular:** native `<textarea>` + cdkTextareaAutosize · **React Native:** TextInput multiline

**Variants**

| Variant | Use when |
| --- | --- |
| default | 3 rows min. |
| with counter | Shows remaining characters. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| rows | number | Minimum rows. |
| maxlength | number | Pair with counter. |

**States**

| State | Behaviour |
| --- | --- |
| as TextField |  |

**Accessibility** — Role: textbox (multiline) Keyboard: Enter = new line. Screen reader: Counter text in a polite live region only near the limit.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say the limit before it is reached.  
**Don't:** Cutting input silently.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-bg-hover`, `--color-bg-surface-sunken`, `--color-border-strong`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-gap`, `--density-control-height`, `--density-control-padding-inline`, `--density-icon-size`, `--density-row-height`, `--density-text-body`, `--density-text-body-default`, `--easing-standard`, `--focus-ring-offset`, `--font-size-body-md`, `--font-size-caption`, `--font-size-caption-ar`, `--font-text`, `--input-bg`, `--input-border`, `--input-border-focus`, `--input-border-hover`, `--input-border-invalid`, `--input-placeholder`, `--input-text`, `--line-height-normal`, `--motion-duration-feedback`, `--opacity-100`, `--radius-control`, `--radius-xs`, `--size-target-touch`, `--space-16`, `--space-24`, `--space-4`, `--space-8`, `--space-80`, `--space-inset-sm`, `--type-caption-size`, `--type-caption-size-ar`
