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

**Forced colours** — The field wrapper (.ak-control) shows focus as a Highlight outline; the input inside draws no second outline.

**Do:** Validate on blur and submit. Write errors as fix instructions.  
**Don't:** Toast for field errors. Asterisk without explanation.

**Tokens used** (from `exports/ak-components.css`): `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-warning-icon`, `--color-text-muted`, `--color-text-primary`, `--font-size-body-md`, `--font-size-body-md-ar`, `--font-size-body-sm`, `--font-size-body-sm-ar`, `--font-size-caption`, `--font-size-caption-ar`, `--font-size-label`, `--font-size-label-ar`, `--font-text`, `--font-weight-regular`, `--size-field`, `--size-icon-sm`, `--space-2`, `--space-inline-sm`, `--space-inline-xs`, `--space-stack-sm`, `--space-stack-xs`, `--type-body-md-size`, `--type-body-md-size-ar`, `--type-body-sm-size`, `--type-body-sm-size-ar`, `--type-caption-size`, `--type-caption-size-ar`, `--type-label-size`, `--type-label-size-ar`
