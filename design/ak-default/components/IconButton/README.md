Square button with an icon only. Always has an accessible name.

- **Use it for:** Dense toolbars, close, row actions, toggles like bold/pin.
- **Don't use it for:** Actions whose icon is not universally understood — use Button with text.
- **Platforms:** Web · APP · Admin · **ARIA pattern:** button (aria-label), toggle (aria-pressed) · **Angular:** native `<button>` · **React Native:** Pressable + accessibilityLabel

**Variants**

| Variant | Use when |
| --- | --- |
| ghost | Default in toolbars and rows. |
| secondary | Needs a visible boundary. |
| toggle | aria-pressed true/false for on/off tools. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-label | string | Required name (or aria-labelledby a Tooltip). |
| aria-pressed | true \| false | Toggle state. |
| data-size | sm \| (none) \| lg | sm: compact height (32 px) and 16 px icon, for dense rows; none: the density height; lg: touch height (48 px). In a touch context (coarse pointer, touch density, mobile Web) every size grows to at least 44 px, and to 48 px inside APP. |

**States**

| State | Behaviour |
| --- | --- |
| hover / active / focus | As Button. |
| pressed | Selected tokens. |
| disabled | Disabled tokens; reason in tooltip AND visible nearby. |

**Accessibility** — Role: button Keyboard: Enter/Space; toggles flip aria-pressed. Screen reader: Announces label and "pressed/not pressed".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Pair with a Tooltip carrying the same name. Mirror directional icons in RTL (arrows, chevrons, send).  
**Don't:** Icon without name. Mirroring non-directional icons (search, clock, check).

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--color-action-disabled-bg`, `--color-action-disabled-text`, `--color-action-ghost-bg`, `--color-action-ghost-bg-active`, `--color-action-ghost-bg-hover`, `--color-action-secondary-bg`, `--color-action-secondary-border`, `--color-bg-hover`, `--color-bg-selected`, `--color-border-inverse`, `--color-border-selected`, `--color-text-inverse`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-control-height-compact`, `--density-control-height-touch`, `--density-icon-size-compact`, `--easing-standard`, `--motion-duration-feedback`, `--radius-control`, `--size-control-touch`, `--size-target-pointer`
