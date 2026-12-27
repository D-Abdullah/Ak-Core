One choice from 2–6 visible options.

- **Use it for:** Payment method, layout choice.
- **Don't use it for:** More than ~6 options (Select).
- **Platforms:** all · **ARIA pattern:** radiogroup + radio · **Angular:** native radios in `<fieldset>` · **React Native:** Pressable role=radio

**Variants**

| Variant | Use when |
| --- | --- |
| default | Vertical list in fieldset. |
| with hint | Second line explains the option. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| name | string | Group. |
| aria-invalid on group | true | Group error. |

**States**

| State | Behaviour |
| --- | --- |
| as Checkbox | Round mark. |

**Accessibility** — Role: radiogroup + radio Keyboard: Tab into group, arrows move and select. Screen reader: "x of n" announced natively.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Pre-select a safe default when one exists.  
**Don't:** Radios for on/off.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-strong`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-action-primary-bg`, `--color-text-disabled`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-primary`, `--easing-standard`, `--input-bg`, `--input-border`, `--input-border-hover`, `--input-border-invalid`, `--motion-duration-feedback`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-field`, `--size-mark`, `--size-target-pointer`, `--size-target-touch`, `--space-2`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-stack-sm`, `--space-stack-xs`
