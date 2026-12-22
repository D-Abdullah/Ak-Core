A section of questions in users' words with a contact route beside it.

- **Use it for:** Questions before someone starts.
- **Don't use it for:** Hiding required terms in an accordion.
- **Platforms:** Web · **ARIA pattern:** region + disclosure (native `<details>`) · **Angular:** native `<details>` · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| section | Aside + accordion. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| details/summary |  |  |
| FAQPage structured data | optional | Only for questions shown. |

**States**

| State | Behaviour |
| --- | --- |
| open | One open by default. |

**Accessibility** — Role: region + group Keyboard: Enter/Space toggles. Screen reader: Heading then questions.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Answer in the first sentence.  
**Don't:** Marketing copy as answers.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-border-default`, `--color-text-link`, `--color-text-primary`, `--color-text-secondary`, `--density-row-height`, `--easing-standard`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-xs`, `--space-inline-md`, `--space-inline-xl`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`
