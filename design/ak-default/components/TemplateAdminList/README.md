Admin list page: sidebar, page head with one primary action, KPIs, filters, grid, pagination; compact density.

- **Use it for:** Any Admin collection.
- **Don't use it for:** Dashboards with charts only.
- **Platforms:** Admin · **ARIA pattern:** navigation + main · **Angular:** route + CDK table · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| compact | Admin density. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-platform="admin" |  | Sets density. |

**States**

| State | Behaviour |
| --- | --- |
| empty / no results / error | From Table and EmptyState. |

**Accessibility** — Role: page Keyboard: Search reachable with "/". Screen reader: Result count announced.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** One primary action in the head.  
**Don't:** Toolbar full of toggles.

**Tokens used** (from `exports/ak-components.css`): `--density-control-height`, `--font-size-body-lg`, `--font-size-caption`, `--space-160`, `--space-24`, `--space-4`, `--space-8`, `--space-80`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-sm`, `--space-stack-sm`
