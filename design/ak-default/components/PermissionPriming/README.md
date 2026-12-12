Explains a permission before the system prompt: why, benefits, and what happens if declined; asked at the moment of need.

- **Use it for:** Notifications, location, camera, contacts.
- **Don't use it for:** First launch; repeating after a decline (link to Settings instead).
- **Platforms:** APP · **ARIA pattern:** dialog / screen · **Angular:** — · **React Native:** screen + expo permissions

**Variants**

| Variant | Use when |
| --- | --- |
| notifications | Bell art + benefits. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| expo-notifications / expo-location | RN | System prompt only after "Allow". |

**States**

| State | Behaviour |
| --- | --- |
| declined | Feature keeps working where possible; Settings link offered later. |

**Accessibility** — Role: screen or dialog Keyboard: Allow and Not now both reachable. Screen reader: Heading states the benefit.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Say what still works without it.  
**Don't:** Dark patterns ("Allow" only).

**Tokens used** (from `exports/ak-components.css`): `--color-action-primary-bg`, `--color-text-secondary`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xs`
