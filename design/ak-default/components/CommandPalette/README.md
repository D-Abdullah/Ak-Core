Keyboard-first launcher for pages, actions and records (Admin).

- **Use it for:** Power users jumping across Admin.
- **Don't use it for:** The only path to any feature.
- **Platforms:** Admin · **ARIA pattern:** dialog + combobox + listbox · **Angular:** @angular/aria combobox, CDK Dialog · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| results | Grouped: pages, actions, records; match highlighted; shortcut shown. |
| empty query | Recent and suggested items. |
| no results | "Search all requests for …" fallback. |
| low screen | The key hints are hidden and the results keep the room. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<dialog>` | modal |  |
| combobox + listbox | aria-activedescendant | APG combobox inside a dialog. |
| Close button | in .ak-palette__input | Always there: touch has no Escape key. |

**States**

| State | Behaviour |
| --- | --- |
| open | elevation-palette, scrim. |
| active option | bg-hover + Enter hint. |

**Accessibility** — Role: dialog + combobox + listbox Keyboard: Ctrl/⌘ K opens; Up/Down move; Enter runs; Escape closes and returns focus. Screen reader: Result count announced; group names read with options.

**Forced colours** — The active option (the aria-activedescendant target, marked data-active) is a dashed Highlight outline inside the option, so it stays visible when background and shadow are dropped.

**Do:** Respect permissions: never list actions the user cannot run.  
**Don't:** Overriding browser shortcuts other than Ctrl/⌘ K.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-overlay`, `--color-bg-surface`, `--color-border-overlay`, `--color-border-subtle`, `--color-focus-ring`, `--color-scrim`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--elevation-palette`, `--focus-ring-offset`, `--font-size-body-lg`, `--font-text`, `--radius-dialog`, `--size-dialog-lg`, `--size-palette`, `--space-16`, `--space-32`, `--space-4`, `--space-64`, `--space-8`, `--space-80`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`
