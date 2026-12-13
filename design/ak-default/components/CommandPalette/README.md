Keyboard-first launcher for pages, actions and records (Admin).

- **Use it for:** Power users jumping across Admin.
- **Don't use it for:** The only path to any feature.
- **Platforms:** Admin · **ARIA pattern:** dialog + combobox + listbox · **Angular:** @angular/aria combobox, CDK Dialog · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| results | Grouped: pages, actions, records; match highlighted; shortcut shown. |
| empty query | Recent and suggested items. |
| no results | "Search all bookings for …" fallback. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| <dialog> | modal |  |
| combobox + listbox | aria-activedescendant | APG combobox inside a dialog. |

**States**

| State | Behaviour |
| --- | --- |
| open | elevation-palette, scrim. |
| active option | bg-hover + Enter hint. |

**Accessibility** — Role: dialog + combobox + listbox Keyboard: Ctrl/⌘ K opens; Up/Down move; Enter runs; Escape closes and returns focus. Screen reader: Result count announced; group names read with options.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Respect permissions: never list actions the user cannot run.  
**Don't:** Overriding browser shortcuts other than Ctrl/⌘ K.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-overlay`, `--color-bg-surface`, `--color-border-overlay`, `--color-border-subtle`, `--color-focus-ring`, `--color-scrim`, `--color-text-muted`, `--color-text-primary`, `--density-control-height`, `--elevation-palette`, `--focus-ring-offset`, `--font-size-body-lg`, `--font-text`, `--radius-dialog`, `--size-dialog-lg`, `--size-palette`, `--space-32`, `--space-4`, `--space-64`, `--space-8`, `--space-80`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`
