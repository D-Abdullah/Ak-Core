Path to the current page in a 3+ level hierarchy.

- **Use it for:** Web catalogue, Admin record pages.
- **Don't use it for:** Flat sites; replacing the page title.
- **Platforms:** Web · Admin · **ARIA pattern:** navigation + aria-current · **Angular:** RouterLink · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| full | All levels; separators mirror in RTL. |
| mobile | Only "Back to `<parent>`". |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| nav aria-label="Breadcrumb" |  |  |
| aria-current="page" | last item | Text, not a link. |

**States**

| State | Behaviour |
| --- | --- |
| hover | Primary text, solid underline. |

**Accessibility** — Role: navigation Keyboard: Tab through links. Screen reader: Landmark name; current page announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Use the page titles users see.  
**Don't:** Session history as breadcrumbs.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--color-border-strong`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--font-weight-medium`, `--size-target-pointer`, `--size-underline-offset`, `--space-4`, `--space-8`
