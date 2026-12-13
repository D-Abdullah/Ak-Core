Chooses an approximate value or range on a continuous scale; value always shown as text.

- **Use it for:** Distance, budget ranges in filters.
- **Don't use it for:** Exact values (number field) or few discrete choices (SegmentedControl).
- **Platforms:** all · **ARIA pattern:** slider · **Angular:** native range · **React Native:** @react-native-community/slider

**Variants**

| Variant | Use when |
| --- | --- |
| single | One thumb. |
| range | Two native thumbs in a fieldset with min/max names. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| <input type="range"> | min max step | Native semantics. |
| aria-valuetext | with unit | "Up to 15 kilometres". |
| --ak-slider-from / --ak-slider-to | % | Set by code for the filled part. |

**States**

| State | Behaviour |
| --- | --- |
| focus | Two-tone ring on the thumb. |
| touch | Track hit area 44 px. |

**Accessibility** — Role: slider Keyboard: Arrows ±step (mirrored in RTL), Page Up/Down ±10%, Home/End. Screen reader: Value text with unit.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Offer typed min/max next to range sliders in Admin.  
**Don't:** Slider as the only way to enter money.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--ak-slider-from`, `--ak-slider-to`, `--border-width-focus`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-surface-raised`, `--color-border-default`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--elevation-1`, `--focus-ring-offset`, `--radius-full`, `--radius-pill`, `--size-field`, `--size-slider-thumb`, `--size-slider-track`, `--size-target-pointer`, `--size-target-touch`, `--space-inline-sm`, `--space-stack-xs`
