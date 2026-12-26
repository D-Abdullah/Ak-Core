Switches between views of the same object.

- **Use it for:** 2–7 peer views; state in the URL.
- **Don't use it for:** Steps of a process (Stepper) or unrelated pages (navigation).
- **Platforms:** all · **ARIA pattern:** tablist / tab / tabpanel · **Angular:** @angular/aria tabs · **React Native:** top tabs (material-top-tabs) or segmented

**Variants**

| Variant | Use when |
| --- | --- |
| default | Underline indicator. |
| with count | Badge after label. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-selected | true \| false |  |
| aria-controls / aria-labelledby | ids |  |
| aria-disabled + describedby |  | With reason. |

**States**

| State | Behaviour |
| --- | --- |
| hover | Strong border underline. |
| selected | border-selected underline, weight 600. |
| disabled | Reason shown. |
| overflow | Scrolls on narrow screens; never wraps. |

**Accessibility** — Role: tablist / tab / tabpanel Keyboard: Arrows move focus (mirrored in RTL), Enter/Space activates (manual activation), Home/End. Screen reader: "Tab x of n, selected".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep input when switching tabs. Mark tabs with errors.  
**Don't:** Nested tabs.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-selected`, `--color-border-strong`, `--color-border-subtle`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-inset`, `--density-row-height`, `--density-text-body`, `--easing-standard`, `--focus-ring-offset`, `--font-size-caption`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-card`, `--radius-control`, `--radius-pill`, `--radius-xs`, `--size-icon-lg`, `--size-icon-sm`, `--size-tabbar`, `--size-target-pointer`, `--size-target-touch`, `--size-visually-hidden`, `--space-128`, `--space-160`, `--space-2`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-xs`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-xs`, `--z-raised`
