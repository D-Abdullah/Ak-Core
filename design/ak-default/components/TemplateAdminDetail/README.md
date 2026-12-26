Admin record page: status in the head, primary + split actions, risk alert, tabs, facts, activity side column.

- **Use it for:** Any Admin record.
- **Don't use it for:** Editing many records at once.
- **Platforms:** Admin · **ARIA pattern:** navigation + main + complementary · **Angular:** route · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| request | Due-date risk alert. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| breadcrumb | record id |  |

**States**

| State | Behaviour |
| --- | --- |
| permission | Actions hidden or disabled with reason. |

**Accessibility** — Role: page Keyboard: Tabs with arrow keys. Screen reader: Status read after the title.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show the next risk first.  
**Don't:** Burying status inside tabs.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-hairline`, `--color-action-secondary-border`, `--color-text-on-accent`, `--density-control-height`, `--font-size-caption`, `--space-16`, `--space-4`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`
