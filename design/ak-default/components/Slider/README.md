Chooses an approximate value or range on a continuous scale; value always shown as text.

- **Use it for:** Distance, budget ranges in filters.
- **Don't use it for:** Exact values (number field) or few discrete choices (SegmentedControl).
- **Platforms:** all · **ARIA pattern:** slider · **Angular:** native range · **React Native:** @react-native-community/slider

**Variants**

| Variant | Use when |
| --- | --- |
| single | One thumb; the whole track takes the pointer, so a tap anywhere on it jumps there and drags. |
| range | Two native thumbs in a fieldset with min/max names; a tap on the track moves the nearer thumb, keeps focus on it and keeps dragging it; when the thumb hit boxes overlap (thumbs equal or close), a tap beside them moves the thumb on that side and focuses it, and on the thumbs the first movement picks the thumb (lower values the minimum), so neither is stuck under the other (component script); typed Minimum and Maximum fields below, kept in step with the thumbs. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<input type="range">` | min max step | Native semantics. |
| aria-valuetext | with unit | "Up to 15 kilometres"; updated with the value. |
| --ak-slider-from / --ak-slider-to | % | Set by code for the filled part. |
| .ak-slider__typed | two .ak-field | Typed alternative for exact numbers (range variant): Western, Arabic-Indic (٠–٩) and Persian (۰–۹) digits, a point or ٫ as decimal separator, thousands separators ignored; `inputmode="numeric"` when the step is a whole number, `"decimal"` otherwise; a value off the step is an error, never rounded. |

**States**

| State | Behaviour |
| --- | --- |
| focus | Ring on the thumb, outside the visible disc. |
| typed error | Text that is not a number, a value outside the range, a value off the step or a minimum above the maximum: field error (aria-invalid, message in aria-describedby: "Enter a number, for example 250" (each field gives its own example), "Enter a value from 0 to 1,000", "Enter a multiple of 50", "Enter a minimum that is not above the maximum", "Enter a maximum that is not below the minimum"); the thumbs do not move, the text is never turned into 0 or the minimum. |
| touch | The track and the hit box of each thumb are 44 px on a coarse pointer, at touch density and on mobile Web, and 48 px in APP (the 20 px disc is drawn inside). With a fine pointer they are 24 px. |

**Accessibility** — Role: slider Keyboard: Arrows ±step (mirrored in RTL), Page Up/Down ±10%, Home/End. Screen reader: Value text with unit.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the typed min/max fields next to range sliders (exact numbers, keyboard and voice input).  
**Don't:** Slider as the only way to enter money.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--ak-slider-from`, `--ak-slider-thumb-box`, `--ak-slider-thumb-pad`, `--ak-slider-to`, `--border-width-focus`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-surface-raised`, `--color-border-default`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--focus-ring-offset`, `--radius-full`, `--radius-pill`, `--size-field`, `--size-slider-thumb`, `--size-slider-track`, `--size-target-pointer`, `--space-40`, `--space-80`, `--space-inline-sm`, `--space-stack-xs`
