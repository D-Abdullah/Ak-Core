Typed time with a list of suggested slots; taken slots disabled with a reason.

- **Use it for:** Start time, appointments.
- **Don't use it for:** Durations (number + unit).
- **Platforms:** all · **ARIA pattern:** combobox + listbox · **Angular:** @angular/aria combobox + listbox, CDK overlay · **React Native:** platform picker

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
| aria-disabled | option | Taken slot with meta text. |

**States**

| State | Behaviour |
| --- | --- |
| selected | Check + bold. |
| disabled | Disabled text + reason. |

**Accessibility** — Role: combobox + listbox Keyboard: As Combobox; typing "8" jumps to 8:00. Screen reader: Slot names include the period.

**Forced colours** — The active option (the aria-activedescendant target, marked data-active) is a dashed Highlight outline inside the option, so it stays visible when background and shadow are dropped (D-10 round-4 review fixes, DD4-06).

**Do:** Accept "8", "8:00", "20:00", "8 م".  
**Don't:** Zone shown when it equals the user's.

**Tokens used** (from `exports/ak-components.css`): `--density-row-height`, `--space-16`, `--space-160`
