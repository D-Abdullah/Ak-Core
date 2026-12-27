Opens a page section: overline, heading, one-sentence lead, optional link.

- **Use it for:** Every marketing section.
- **Don't use it for:** Inside cards or forms.
- **Platforms:** Web · **ARIA pattern:** heading · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| start | Default. |
| center | Short promotional sections only. |
| motion | The section comes in with .ak-reveal, its items follow with .ak-stagger; data-ak-motion sets the level. No script needed, still under reduced motion. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| heading level | fits the outline |  |

**States**

| State | Behaviour |
| --- | --- |
| n/a |  |

**Accessibility** — Role: header Keyboard: n/a Screen reader: Heading navigation lands here.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** One idea per heading.  
**Don't:** Lead longer than two lines.

**Tokens used** (from `exports/ak-components.css`): `--color-signature-text`, `--color-text-secondary`, `--container-prose`, `--space-stack-sm`
