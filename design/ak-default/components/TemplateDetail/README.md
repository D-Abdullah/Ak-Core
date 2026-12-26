Detail page of one document: breadcrumbs, state and next step in the head, its pages as small scenes that open larger, the facts, the files, and where it stands at the side.

- **Use it for:** Detail page for any document or record that people read and then act on.
- **Don't use it for:** Comparison (PricingTable).
- **Platforms:** Web · **ARIA pattern:** main + complementary · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| split | Content + sticky summary; stacks below 1024 px, the summary before the pages. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| gallery button | popovertarget + command | Opens the page larger in a dialog; no script. |
| aside | complementary | Where the request stands. |

**States**

| State | Behaviour |
| --- | --- |
| not confirmed | The head says so and the facts name what is missing. |

**Accessibility** — Role: page Keyboard: Head actions, pages, files, then the summary. Escape closes the larger page. Screen reader: Each page button says which page of how many.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what happens before the step is done ("not printed before it is confirmed").  
**Don't:** Hiding what is missing.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-action-secondary-border`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--font-weight-semibold`, `--radius-card`, `--space-16`, `--space-2`, `--space-4`, `--space-96`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`
