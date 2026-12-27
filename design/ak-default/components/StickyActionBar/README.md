Keeps the main action of a page in reach, with the amount or a short status beside it. Under the content of a narrow column it stays at the lower edge of the screen; in a wide column it is a side panel.

- **Use it for:** Ordering, confirming a visit, sending a long form: one main action that decides.
- **Don't use it for:** Several actions of equal weight (a toolbar), pages that fit the screen, navigation (TabBar).
- **Platforms:** Web · APP · **ARIA pattern:** group (amount + main action) · **Angular:** native; position: sticky · **React Native:** View pinned above the safe area

**Variants**

| Variant | Use when |
| --- | --- |
| bottom (narrow column) | Sticks to the lower edge and takes its own room, so the end of the content is never hidden. |
| side (column of 768 px and up) | A panel beside the content that stays near the top while the page scrolls. |
| loading | The amount is a skeleton and the action waits. |
| unavailable | The action has aria-disabled and a line that gives the reason and describes it. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| .ak-actionlayout > .ak-actionlayout__grid | wrapper | Holds the content (.ak-actionlayout__main) and then the bar; only a bar in this wrapper sticks. |
| role="group" aria-label |  | Names the pair of amount and action. |
| aria-live="polite" aria-atomic="true" | on .ak-actionbar__info | A changed total is read once. |

**States**

| State | Behaviour |
| --- | --- |
| low screen (under 480 px high, also 400% zoom) | Does not stick: it is the last part of the page. |
| typing on a touch screen | Does not stick while a text field has the focus, so the on-screen keyboard keeps the room. |
| focus | A focused field or link is scrolled clear of the bar. |
| safe area | The lower padding grows by the safe-area inset. |
| print | A part of the page. |

**Accessibility** — Role: group Keyboard: Comes after the content in the tab order; it holds no focus. Screen reader: "Amount and confirmation, group"; a new total is read politely.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** One primary action. Show the amount with its currency. Say why the action is not available.  
**Don't:** A bar over a dialog or a sheet. A second fixed bar above the tab bar.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--color-bg-surface`, `--color-border-subtle`, `--color-text-primary`, `--color-text-secondary`, `--elevation-overlay`, `--radius-card`, `--size-popover`, `--space-128`, `--space-16`, `--space-2`, `--space-96`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`, `--z-sticky`
