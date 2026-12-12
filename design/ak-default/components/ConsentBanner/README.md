Cookie and tracking consent. Baseline: Egypt PDPL (Law 151/2020 + Executive Regulations, Decree 816/2025) and Saudi PDPL; GDPR wording when EU visitors are targeted (DS-37). Copy is a template — legal review per product.

- **Use it for:** Public Web before any non-essential cookie runs.
- **Don't use it for:** Admin/APP internal tools without tracking.
- **Platforms:** Web · **ARIA pattern:** region + dialog (settings) · **Angular:** CDK Dialog · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| first visit | Reject and Accept equally prominent + Manage. |
| settings | Per-purpose switches, all off by default; Necessary always on. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="region" | banner | Not modal; the page stays usable. |
| consent record | version, time, choices | Stored server-side for audits. |

**States**

| State | Behaviour |
| --- | --- |
| changed later | Footer link "Privacy settings" reopens settings. |
| saved | Banner closes; nothing loads before consent. |

**Accessibility** — Role: region + dialog (settings) Keyboard: Reachable early in tab order; does not trap. Screen reader: Heading "Your privacy".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Same style for Accept and Reject.  
**Don't:** Pre-ticked switches. Cookie wall that blocks the site.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-bg-overlay`, `--color-border-overlay`, `--color-border-subtle`, `--color-text-primary`, `--color-text-secondary`, `--elevation-overlay`, `--radius-card`, `--size-dialog-lg`, `--space-2`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`
