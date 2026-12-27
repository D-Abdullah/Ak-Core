Poster with a labelled play button; third-party player loads only after the press.

- **Use it for:** Tours, explainers.
- **Don't use it for:** Autoplay with sound; background video with text over it.
- **Platforms:** Web · **ARIA pattern:** figure + button, then native controls · **Angular:** native `<video>` · **React Native:** expo-video

**Variants**

| Variant | Use when |
| --- | --- |
| poster | Play + duration. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| captions | required |  |
| transcript | link |  |

**States**

| State | Behaviour |
| --- | --- |
| playing | Native or provider controls. |
| reduced motion | No autoplay at all. |

**Accessibility** — Role: figure + button Keyboard: Enter/Space plays. Screen reader: Button names title and duration.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Captions in Arabic and English.  
**Don't:** Video as the only source of key info.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-inverse`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-inverse`, `--color-text-secondary`, `--focus-ring-offset`, `--font-text`, `--radius-card`, `--radius-pill`, `--size-target-pointer`, `--space-64`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-xs`
