A row of cards that scrolls sideways and stops on a card. It never moves by itself.

- **Use it for:** A short set to browse, such as recent documents or related guides, where most people need only the first ones.
- **Don't use it for:** Content that everyone must see (a grid), and a carousel that moves alone.
- **Platforms:** all · **ARIA pattern:** region with a scrollable list and two buttons · **Angular:** native scroll snap · **React Native:** FlatList horizontal

**Variants**

| Variant | Use when |
| --- | --- |
| scroll | A rail at every width. |
| grid | A rail in a narrow place; a grid once its own place is as wide as the medium breakpoint. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| .ak-rail__track | ul, tabindex="0", named | The scroll area; it works without script. The script takes the tab stop away while every card fits. |
| data-ak-count | "Card #n of #total" | The words of the position, per language. |

**States**

| State | Behaviour |
| --- | --- |
| more to see | The next card peeks in at the end side and the position says how many there are. |
| first / last | The button that cannot move is aria-disabled and stays focusable. |
| without script | No buttons; the row still scrolls by finger, wheel and keys. |

**Accessibility** — Role: region with a list Keyboard: Tab to the row: Left and Right move one card (swapped in right-to-left), Home and End go to the first and last card. Tab into a card brings it into view. Screen reader: The list is named and says its count; the position is announced after a move.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep cards alike and short enough to compare.  
**Don't:** Autoplay. More than about a dozen cards: give a list page instead.

**Tokens used** (from `exports/ak-components.css`): `--color-text-secondary`, `--space-160`, `--space-4`, `--space-64`, `--space-96`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-sm`, `--space-stack-xs`
