Vertical rows for people, messages or records with one primary line and one secondary line.

- **Use it for:** Members, notifications, recent items.
- **Don't use it for:** Many columns (Table).
- **Platforms:** all · **ARIA pattern:** list · **Angular:** native `<ul>` · **React Native:** FlatList

**Variants**

| Variant | Use when |
| --- | --- |
| default | Avatar, two lines, meta or one action. |
| empty | Says what will appear + one action. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<ul aria-label>` |  |  |
| a.ak-list__text | row link | Name in the link; actions outside it. |

**States**

| State | Behaviour |
| --- | --- |
| hover | bg-hover on linked rows. |
| long text | Wraps onto more lines (names, emails and ids break anywhere); nothing is cut off (they wrap; no ellipsis). |

**Accessibility** — Role: list Keyboard: Tab to each link and action. Screen reader: List with item count.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Relative times with exact time on hover/focus.  
**Don't:** More than one inline action per row.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-hairline`, `--color-action-primary-bg`, `--color-bg-hover`, `--color-bg-overlay`, `--color-bg-surface`, `--color-border-default`, `--color-border-overlay`, `--color-border-subtle`, `--color-text-muted`, `--color-text-secondary`, `--density-inset`, `--density-row-height`, `--elevation-overlay`, `--radius-card`, `--size-popover`, `--size-screen`, `--size-target-pointer`, `--space-16`, `--space-2`, `--space-4`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-sm`, `--z-popover`
