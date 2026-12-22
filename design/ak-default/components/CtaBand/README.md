Closing call to action: one sentence, one primary action, one quiet alternative.

- **Use it for:** End of landing pages.
- **Don't use it for:** Repeating after every section.
- **Platforms:** Web · **ARIA pattern:** region · **Angular:** native · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| inverse | Inverse surface; primary turns light. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| region | aria-labelledby |  |

**States**

| State | Behaviour |
| --- | --- |
| focus | Ring uses the inverse border. |

**Accessibility** — Role: region Keyboard: Two tab stops. Screen reader: Heading read first.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Specific, time-bound reason to act.  
**Don't:** Fake urgency timers.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--color-bg-active`, `--color-bg-hover`, `--color-bg-inverse`, `--color-bg-surface`, `--color-border-inverse`, `--color-text-inverse`, `--color-text-primary`, `--container-prose`, `--opacity-skeleton`, `--radius-dialog`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-xl`, `--space-stack-md`, `--space-stack-xs`
