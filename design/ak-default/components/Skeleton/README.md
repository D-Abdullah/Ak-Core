Neutral placeholders in the final shape while content loads.

- **Use it for:** Lists, cards, tables, KPIs on first load.
- **Don't use it for:** Actions in progress (button loading) or long tasks (Progress).
- **Platforms:** all · **ARIA pattern:** aria-busy on region · **Angular:** native · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| shapes | media, title, line, short, circle. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| aria-busy="true" | region | With an accessible name ("Loading venues"). |

**States**

| State | Behaviour |
| --- | --- |
| pulse | Stops under reduced motion. |
| done | Swap without layout shift. |

**Accessibility** — Role: none (region is busy) Keyboard: Nothing focusable inside. Screen reader: "Loading venues" once.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Match the real layout to avoid shift.  
**Don't:** Spinner over the page. Showing empty state before data arrives.

**Tokens used** (from `exports/ak-components.css`): `--color-skeleton`, `--duration-loop`, `--easing-standard`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--space-12`, `--space-20`, `--space-inline-md`, `--space-stack-sm`
