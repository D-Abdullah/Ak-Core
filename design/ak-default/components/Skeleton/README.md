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
| aria-busy="true" | region | With an accessible name ("Loading projects"). |

**States**

| State | Behaviour |
| --- | --- |
| pulse | Stops under reduced motion. |
| done | Swap without layout shift. |

**Accessibility** — Role: none (region is busy) Keyboard: Nothing focusable inside. Screen reader: "Loading projects" once.

**Forced colours** — Placeholders keep their shape in GrayText (forced-color-adjust: none); system colours would otherwise drop their background and hide them.

**Do:** Match the real layout to avoid shift.  
**Don't:** Spinner over the page. Showing empty state before data arrives.

**Tokens used** (from `exports/ak-components.css`): `--color-skeleton`, `--duration-loop`, `--easing-standard`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--space-12`, `--space-128`, `--space-160`, `--space-20`, `--space-24`, `--space-4`, `--space-40`, `--space-64`, `--space-8`, `--space-96`, `--space-inline-md`, `--space-stack-sm`
