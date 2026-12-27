Admin record page: status and next action in the head, the risk in an alert, tabs for the conversation, documents and details, a question that is checked before it is sent, and the history at the side.

- **Use it for:** Any Admin record.
- **Don't use it for:** Editing many records at once.
- **Platforms:** Admin · **ARIA pattern:** navigation + main + complementary · **Angular:** route · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| request | Due tomorrow with one missing detail. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| breadcrumb | record number |  |
| role=tablist | three tabs | Arrow keys follow the writing direction. |

**States**

| State | Behaviour |
| --- | --- |
| empty question | Error tied to the field; focus stays there. |
| sent | The question joins the conversation and is announced. |
| permission | Actions hidden or disabled with a reason. |

**Accessibility** — Role: page Keyboard: Tabs with arrow keys, Home and End. Screen reader: Status is read after the title.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show the next risk first.  
**Don't:** Burying status inside tabs.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-hover`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--focus-ring-offset`, `--font-size-caption`, `--radius-card`, `--radius-full`, `--radius-pill`, `--size-chart`, `--size-chat`, `--size-icon-sm`, `--size-target-pointer`, `--space-16`, `--space-2`, `--space-24`, `--space-32`, `--space-4`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`
