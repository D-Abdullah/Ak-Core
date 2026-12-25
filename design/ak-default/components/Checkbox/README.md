Independent on/off choices, or select-all with mixed state.

- **Use it for:** Multiple selection, consent.
- **Don't use it for:** Settings that apply immediately (Switch).
- **Platforms:** all · **ARIA pattern:** checkbox (tri-state) · **Angular:** native `<input type=checkbox>` · **React Native:** Pressable role=checkbox

**Variants**

| Variant | Use when |
| --- | --- |
| single | Consent, opt-in. |
| group | fieldset + legend. |
| indeterminate | Select-all with partial selection. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| checked / indeterminate | boolean |  |
| aria-invalid | true |  |
| disabled + aria-describedby |  | With reason. |

**States**

| State | Behaviour |
| --- | --- |
| unchecked / checked / mixed | Accent fill with on-accent mark. |
| focus | Focus ring. |
| invalid | Invalid border + error. |
| disabled | Reason shown. |

**Accessibility** — Role: checkbox Keyboard: Space toggles. Screen reader: Checked / not checked / mixed.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Label the whole row (click target ≥ 24 px, 44 px on touch, 48 px in APP).  
**Don't:** Pre-checked consent.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-strong`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-action-primary-bg`, `--color-text-disabled`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-primary`, `--easing-standard`, `--input-bg`, `--input-border`, `--input-border-hover`, `--input-border-invalid`, `--motion-duration-feedback`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-field`, `--size-mark`, `--size-target-pointer`, `--size-target-touch`, `--space-2`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inset-md`, `--space-stack-sm`, `--space-stack-xs`
