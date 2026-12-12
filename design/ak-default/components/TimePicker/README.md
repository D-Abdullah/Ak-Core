Typed time with a list of suggested slots; booked slots disabled with a reason.

- **Use it for:** Event start, appointments.
- **Don't use it for:** Durations (number + unit).
- **Platforms:** all · **ARIA pattern:** listbox / spinbutton · **Angular:** @angular/aria listbox · **React Native:** platform picker

**Variants**

| Variant | Use when |
| --- | --- |
| 12-hour | ص / م in Arabic, AM/PM in English. |
| 24-hour | Per locale or product setting. |
| other zone | Hint shows both zones. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="combobox" | input |  |
| aria-disabled | option | Booked slot with meta text. |

**States**

| State | Behaviour |
| --- | --- |
| selected | Check + bold. |
| disabled | Disabled text + reason. |

**Accessibility** — Role: combobox + listbox Keyboard: As Combobox; typing "8" jumps to 8:00. Screen reader: Slot names include the period.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Accept "8", "8:00", "20:00", "8 م".  
**Don't:** Zone shown when it equals the user's.

**Tokens used** (from `exports/ak-components.css`): `--density-row-height`, `--space-16`, `--space-160`
