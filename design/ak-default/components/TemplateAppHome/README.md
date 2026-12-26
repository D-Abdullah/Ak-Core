APP home: greeting, the request that waits for you with its one action, the other requests with their status, a button that starts a request, tab bar.

- **Use it for:** APP landing screen.
- **Don't use it for:** Feeds without a next action.
- **Platforms:** APP · **ARIA pattern:** screen · **Angular:** — · **React Native:** expo-router screen

**Variants**

| Variant | Use when |
| --- | --- |
| default | One clear next step. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| expo-router screen | RN |  |

**States**

| State | Behaviour |
| --- | --- |
| empty | First-request empty state. |

**Accessibility** — Role: screen Keyboard: Focus order top to bottom. Screen reader: Large title read first.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Lead with what needs action now.  
**Don't:** Promotional carousel above the next request.

**Tokens used** (from `exports/ak-components.css`): `--color-bg-canvas`, `--color-text-primary`, `--font-text`, `--space-8`, `--space-inset-md`, `--space-stack-md`
