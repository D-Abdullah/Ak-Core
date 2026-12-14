Detail page: breadcrumbs, gallery, facts, sticky summary with tax shown.

- **Use it for:** Detail page for any item, project or record.
- **Don't use it for:** Comparison (PricingTable).
- **Platforms:** Web · **ARIA pattern:** main + complementary · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| split | Content + sticky summary; stacks below 1024 px. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aside | complementary |  |

**States**

| State | Behaviour |
| --- | --- |
| unavailable date | Summary shows the next free dates. |

**Accessibility** — Role: page Keyboard: Summary button reachable right after facts. Screen reader: Summary landmark named.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show tax inclusion in the total.  
**Don't:** Hiding fees until checkout.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-default`, `--border-width-hairline`, `--color-action-secondary-border`, `--color-bg-surface-raised`, `--color-border-default`, `--color-border-subtle`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--font-weight-semibold`, `--radius-card`, `--space-inline-md`, `--space-inline-xl`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`
