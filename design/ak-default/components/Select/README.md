Native select styled with tokens. Customizable select (appearance: base-select) is progressive enhancement only.

- **Use it for:** ≤ 15 options, single choice.
- **Don't use it for:** Long lists or search (Combobox); 2–5 visible options (Radio).
- **Platforms:** all · **ARIA pattern:** combobox (native select) · **Angular:** native `<select>`; base-select when Baseline · **React Native:** platform picker

**Variants**

| Variant | Use when |
| --- | --- |
| placeholder | Disabled first option "Choose a …". |
| filled | Value chosen. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-select | on .ak-control | Chevron affix + padding. |
| aria-invalid | true | Error state. |

**States**

| State | Behaviour |
| --- | --- |
| as TextField | Plus open native picker. |

**Accessibility** — Role: combobox (native select) Keyboard: Native: arrows, type-ahead, Enter/Space opens. Screen reader: Native.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep native on mobile — best picker per OS.  
**Don't:** Custom div dropdowns.

**Tokens used** (from `exports/ak-components.css`): `--ak-field-text`, `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-bg-hover`, `--color-bg-surface-sunken`, `--color-border-strong`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-gap`, `--density-control-height`, `--density-control-padding-inline`, `--density-icon-size`, `--density-row-height`, `--density-text-body`, `--density-text-body-default`, `--easing-standard`, `--focus-ring-offset`, `--font-size-body-md`, `--font-text`, `--input-bg`, `--input-border`, `--input-border-focus`, `--input-border-hover`, `--input-border-invalid`, `--input-placeholder`, `--input-text`, `--line-height-normal`, `--motion-duration-feedback`, `--opacity-100`, `--radius-control`, `--radius-xs`, `--size-target-touch`, `--space-16`, `--space-24`, `--space-4`, `--space-8`, `--space-80`, `--space-inset-sm`
