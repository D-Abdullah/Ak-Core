Navigates to another page or resource.

- **Use it for:** Inline text references, "View details", external docs.
- **Don't use it for:** In-page actions (use Button).
- **Platforms:** Web · Admin · **ARIA pattern:** link · **Angular:** RouterLink · **React Native:** Link (expo-router)

**Variants**

| Variant | Use when |
| --- | --- |
| inline | Underlined inside running text; exempt from the 44 px touch target (WCAG 2.5.8 inline exception), so the line box never grows. |
| standalone | A link on its own line or in an action row (data-standalone): medium weight, hairline underline at rest and the strong underline on hover, may carry an icon; 44 px tall on a coarse pointer, at touch density and on mobile Web, 48 px in APP. |
| external | Opens in a new tab: the external icon and a visible hint inside the link, .ak-link__hint "(opens in a new tab)" / "(يفتح في علامة تبويب جديدة)", so sighted and screen-reader users get the same words. |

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

**Accessibility** — Role: link Keyboard: Enter activates. Screen reader: Link name must make sense out of context ("Request rules", not "here").

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep underline — color is never the only cue.  
**Don't:** "Click here". Links styled as buttons for actions.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-hairline`, `--border-width-strong`, `--color-text-inverse`, `--color-text-link`, `--color-text-link-hover`, `--font-weight-medium`, `--font-weight-regular`, `--size-icon-sm`, `--size-target-pointer`, `--size-underline-offset`, `--space-inline-xs`
