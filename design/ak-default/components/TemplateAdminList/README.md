Admin list page: sidebar, page head with one primary action, search and quick filters, selection with a bulk bar, a table that becomes cards on phones, and a clear empty result.

- **Use it for:** Any Admin collection.
- **Don't use it for:** Dashboards with charts only.
- **Platforms:** Admin · **ARIA pattern:** navigation + main · **Angular:** route + CDK table · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| requests | Compact density; cards on narrow screens. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-platform="admin" |  | Sets density. |
| data-stack | on .ak-table-wrap | One card per row on a narrow container. |

**States**

| State | Behaviour |
| --- | --- |
| no results | Says so and offers Show all requests. |
| selection | Bulk bar with the count; Take selected and Export. |
| loading / error / no access | TemplateAdminStates. |

**Accessibility** — Role: page Keyboard: Search, filters, select all, then each row. Screen reader: The number shown and the result of a bulk action are announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** One primary action in the head.  
**Don't:** Keeping hidden rows selected.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-action-disabled-bg`, `--color-action-ghost-bg-active`, `--color-bg-hover`, `--color-bg-inverse`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-inverse`, `--color-border-selected`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-inverse`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-inset`, `--density-row-height`, `--density-text-body`, `--elevation-overlay`, `--focus-ring-offset`, `--font-size-caption`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--radius-card`, `--radius-xs`, `--size-field`, `--size-icon-sm`, `--size-target-pointer`, `--size-visually-hidden`, `--space-128`, `--space-160`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-sm`, `--z-raised`
