Line-and-plane drawings of one place, a post room: flat planes, thin lines, light from the top on the start side. Hand-written SVG, coloured only by tokens, so they follow the mode and the brand.

- **Use it for:** Empty states, onboarding steps, the top of a landing page: one drawing per screen.
- **Don't use it for:** Decoration beside dense data; replacing the words that say what to do.
- **Platforms:** all · **ARIA pattern:** presentational (aria-hidden); img when it tells something · **Angular:** inline SVG in the template · **React Native:** react-native-svg

**Variants**

| Variant | Use when |
| --- | --- |
| small | 240 × 180: empty and error states, steps. |
| large | 640 × 480: landing pages. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| .ak-illustration | on the `<svg>` | Never wider than its place; keeps its proportions. |
| data-ak-mirror |  | Mirrors the whole drawing under dir="rtl", its light too. |
| aria-hidden | "true" | In every file. A drawing that tells something the text does not say gets role="img" and an aria-label instead. |

**States**

| State | Behaviour |
| --- | --- |
| modes | High contrast keeps the lines and drops most tints. |
| small screen | Shrinks with its place; the lines stay 1.5 px. |

**Accessibility** — Role: presentational: aria-hidden="true" focusable="false". Keyboard: Never focusable. Screen reader: Hidden; the heading and the text beside it say everything.

**Forced colours** — The drawing is kept in system colours: lines in CanvasText, the main object in Highlight, no shade.

**Do:** Copy the SVG code into the page; the rules for a new drawing are in exports/illustrations/README.md.  
**Don't:** An `<img>` element: it cannot read the tokens. Text, a face, a logo or a raw colour in a drawing. Other illustration styles on the same product.

**Tokens used** (from `exports/ak-components.css`): `--space-64`
