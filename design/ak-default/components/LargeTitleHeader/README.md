Screen title that starts large and collapses to a small centered title on scroll; back chevron mirrors in RTL.

- **Use it for:** Top-level and list screens.
- **Don't use it for:** Forms and short sheets (small title).
- **Platforms:** APP · **ARIA pattern:** heading · **Angular:** — · **React Native:** Stack header (large title)

**Variants**

| Variant | Use when |
| --- | --- |
| expanded | At rest. |
| collapsed | After scrolling; hairline appears. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| heading | h1 per screen |  |
| back label | previous screen title | iOS shows it; Android may show icon only with the same accessible name. |

**States**

| State | Behaviour |
| --- | --- |
| scroll | Collapse driven by scroll position; no motion under reduced motion. |

**Accessibility** — Role: heading + navigation Keyboard: Back reachable first. Screen reader: Title read as heading level 1.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep titles to 1–3 words.  
**Don't:** Two lines of large title.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-canvas`, `--color-border-subtle`, `--size-target-touch`, `--space-4`, `--space-8`, `--space-inset-md`, `--space-inset-sm`
