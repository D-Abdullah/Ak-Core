Navigates to another page or resource.

- **Use it for:** Inline text references, "View details", external docs.
- **Don't use it for:** In-page actions (use Button).
- **Platforms:** Web · Admin · **ARIA pattern:** link · **Angular:** RouterLink · **React Native:** Link (expo-router)

**Variants**

| Variant | Use when |
| --- | --- |
| inline | Underlined inside running text. |
| standalone | Underlined, may carry an icon. |
| external | Opens elsewhere: external icon + "(opens in new tab)" for SR. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| href | URL | Required. |
| data-standalone | boolean | Standalone styling. |

**States**

| State | Behaviour |
| --- | --- |
| hover | link-hover color, thicker underline. |
| focus-visible | Focus ring. |
| visited | Same as default (product decision). |

**Accessibility** — Role: link Keyboard: Enter activates. Screen reader: Link name must make sense out of context ("Cancellation policy", not "here").

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep underline — color is never the only cue.  
**Don't:** "Click here". Links styled as buttons for actions.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--border-width-strong`, `--color-text-inverse`, `--color-text-link`, `--color-text-link-hover`, `--font-weight-medium`, `--size-icon-sm`, `--size-underline-offset`, `--space-inline-xs`
