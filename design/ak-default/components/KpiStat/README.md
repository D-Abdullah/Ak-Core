One key figure with label, value, change and period.

- **Use it for:** Dashboards, report headers.
- **Don't use it for:** Numbers without a comparison or period.
- **Platforms:** Web · Admin · **ARIA pattern:** group (text) · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| default | Value + delta + sparkline. |
| bad trend | Danger color + words. |
| signature | Hero numeral in the signature color, display sizes only. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-trend | good \| bad | Direction meaning is set by the metric, not by up/down. |
| sparkline role="img" | aria-label | Trend in words. |

**States**

| State | Behaviour |
| --- | --- |
| loading | Skeleton of value and delta, aria-busy. |
| no data | A dash and a sentence: "No requests in April yet". |
| error | What failed and Try again; never a zero. |

**Accessibility** — Role: group Keyboard: n/a Screen reader: Delta read as "+12% vs February".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Abbreviate large numbers with full value on focus.  
**Don't:** Color-only deltas.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-strong`, `--color-bg-surface-raised`, `--color-border-default`, `--color-dataviz-cat-1`, `--color-feedback-danger-text`, `--color-feedback-success-text`, `--color-text-primary`, `--color-text-secondary`, `--font-size-body-lg`, `--radius-card`, `--signature-numeral-text`, `--size-icon-sm`, `--space-128`, `--space-160`, `--space-24`, `--space-32`, `--space-4`, `--space-48`, `--space-80`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-xs`
