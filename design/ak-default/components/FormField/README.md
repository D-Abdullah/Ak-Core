Wrapper that connects label, hint, error, counter and control.

- **Use it for:** Every input.
- **Don't use it for:** Placeholder as label.
- **Platforms:** all · **ARIA pattern:** label + aria-describedby · **Angular:** ControlValueAccessor host · **React Native:** View + Text

**Variants**

| Variant | Use when |
| --- | --- |
| required (default) | No marker — required is the norm. |
| optional | "(optional)" after the label. |
| with counter | Live count for length limits. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| label[for] | id | Visible label. |
| aria-describedby | ids | Hint + error. |
| aria-invalid | true | After blur/submit only. |

**States**

| State | Behaviour |
| --- | --- |
| hint | Format or why. |
| error | Icon + problem + fix, at the field. |
| readonly / disabled | Always say why. |

**Accessibility** — Role: n/a (labels the control). Keyboard: Tab order = reading order. Screen reader: Label, then hint/error via describedby.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Validate on blur and submit. Write errors as fix instructions.  
**Don't:** Toast for field errors. Asterisk without explanation.

**Tokens used** (from `exports/ak-components.css`): `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-warning-icon`, `--color-text-muted`, `--color-text-primary`, `--font-text`, `--font-weight-regular`, `--size-field`, `--size-icon-sm`, `--space-2`, `--space-inline-sm`, `--space-inline-xs`, `--space-stack-sm`, `--space-stack-xs`
