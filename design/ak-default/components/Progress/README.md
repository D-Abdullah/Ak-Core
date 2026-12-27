Shows how far a task is, or that it is running when the length is unknown.

- **Use it for:** Uploads, imports, reports, profile completeness.
- **Don't use it for:** Loading a page or list (Skeleton).
- **Platforms:** all · **ARIA pattern:** progressbar · **Angular:** native `<progress>` · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| determinate | Label + value text ("7 of 12 · 58%"). |
| indeterminate | Moving band (static under reduced motion) + expected time. |
| failed | Danger fill + reason + fix. |
| ring | Compact for small summaries. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<progress max value>` |  | Native semantics; no value = indeterminate. |
| --ak-ring-value | 0–100 | Ring fill. |

**States**

| State | Behaviour |
| --- | --- |
| RTL | Fills from the right. |
| done | Replace with a success message. |

**Accessibility** — Role: progressbar Keyboard: n/a Screen reader: Label and value; announce start and end, not every percent.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what happens after it finishes.  
**Don't:** Fake progress that stalls at 99%.

**Tokens used** (from `exports/ak-components.css`): `--ak-ring-value`, `--border-width-hairline`, `--color-action-primary-bg`, `--color-bg-active`, `--color-bg-surface`, `--color-feedback-danger-icon`, `--color-text-secondary`, `--duration-loop`, `--font-weight-semibold`, `--radius-full`, `--radius-pill`, `--size-avatar-md`, `--size-progress`, `--space-4`, `--space-inline-sm`
