Text input with a filtered listbox (autocomplete).

- **Use it for:** Long lists: cities, guests, venues.
- **Don't use it for:** Fewer than ~15 fixed options (Select).
- **Platforms:** Web · Admin · APP · **ARIA pattern:** combobox + listbox · **Angular:** @angular/aria combobox + listbox, CDK overlay · **React Native:** TextInput + FlatList sheet

**Variants**

| Variant | Use when |
| --- | --- |
| list | Suggestions filter as you type. |
| loading | Skeleton rows + "Searching…". |
| no results | Message + a way out. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="combobox" | input |  |
| aria-expanded / aria-controls / aria-activedescendant |  | Popup wiring. |
| aria-selected / data-active | option | Selected vs keyboard-active. |

**States**

| State | Behaviour |
| --- | --- |
| open | Overlay surface + elevation. |
| active option | bg-hover. |
| selected | Check icon. |
| match | <mark> with highlight token. |

**Accessibility** — Role: combobox + listbox (APG) Keyboard: Down opens/moves, Up moves, Enter selects, Escape closes then clears, Home/End in input. Screen reader: Count of results announced politely ("3 results").

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Debounce server search ~250 ms. Keep typed text on no results.  
**Don't:** Auto-select the first match on blur.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-overlay`, `--color-border-overlay`, `--color-border-selected`, `--color-border-subtle`, `--color-text-disabled`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-row-height`, `--elevation-overlay`, `--font-weight-bold`, `--font-weight-semibold`, `--radius-card`, `--radius-xs`, `--size-field`, `--size-popover`, `--space-2`, `--space-4`, `--space-inline-sm`, `--space-inset-sm`, `--space-stack-xs`, `--z-popover`
