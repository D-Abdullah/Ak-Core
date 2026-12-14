Web home composed only of system components: TopNav, Hero, project Cards, CtaBand, Footer.

- **Use it for:** Starting point for a public site home.
- **Don't use it for:** Admin or APP.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Brand-neutral sample content. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| landmarks | banner, main, contentinfo |  |

**States**

| State | Behaviour |
| --- | --- |
| loading | Card skeletons in the project grid. |

**Accessibility** — Role: page Keyboard: Skip link to main first. Screen reader: One h1 (hero).

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Replace sample copy with real facts.  
**Don't:** Adding a second hero or carousel.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-canvas`, `--color-border-default`, `--color-text-primary`, `--font-size-caption`, `--radius-card`, `--space-8`, `--space-inline-sm`, `--space-inset-lg`, `--space-inset-md`, `--space-stack-lg`
