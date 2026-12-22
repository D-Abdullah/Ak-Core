On/off for a setting that applies immediately.

- **Use it for:** Preferences, visibility, notifications.
- **Don't use it for:** Inside a form that is submitted later (Checkbox).
- **Platforms:** all · **ARIA pattern:** switch · **Angular:** native `<button role=switch>` · **React Native:** Switch

**Variants**

| Variant | Use when |
| --- | --- |
| default | Label says what happens and where. |
| with hint | Names the place the effect appears. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="switch" aria-checked | true \| false |  |
| aria-disabled + describedby |  | With reason. |

**States**

| State | Behaviour |
| --- | --- |
| on / off | Track accent / neutral; thumb springs (spring-snappy). |
| focus | Focus ring. |
| disabled | Reason shown. |

**Accessibility** — Role: switch Keyboard: Space and Enter toggle. Screen reader: On / off.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show the saved state ("Saved") nearby if it is a server setting.  
**Don't:** Switch + Save button.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-action-primary-bg`, `--color-bg-surface-sunken`, `--color-border-strong`, `--color-text-disabled`, `--color-text-on-accent`, `--color-text-primary`, `--color-text-secondary`, `--duration-spring-snappy`, `--easing-spring-snappy`, `--elevation-1`, `--radius-full`, `--radius-pill`, `--size-target-pointer`, `--size-target-touch`, `--space-16`, `--space-2`, `--space-24`, `--space-40`, `--space-inline-sm`
