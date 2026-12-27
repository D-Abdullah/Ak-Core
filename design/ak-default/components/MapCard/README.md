Static location preview with address, directions and landmarks; interactive map loads on request.

- **Use it for:** An office or site location.
- **Don't use it for:** Embedding a live map on page load.
- **Platforms:** Web · APP · **ARIA pattern:** region + link · **Angular:** native · **React Native:** react-native-maps

**Variants**

| Variant | Use when |
| --- | --- |
| static | Pattern + pin; address beside. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<address>` |  |  |
| directions | external link | Opens the user's map app. |

**States**

| State | Behaviour |
| --- | --- |
| interactive | Loads after button press (consent if needed). |

**Accessibility** — Role: region Keyboard: Directions and show-map buttons. Screen reader: Address read as text.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Give landmarks and parking.  
**Don't:** Map as the only address.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-action-primary-bg`, `--color-bg-surface`, `--color-bg-surface-raised`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-text-muted`, `--color-text-on-accent`, `--color-text-secondary`, `--elevation-overlay`, `--radius-card`, `--radius-full`, `--radius-pill`, `--size-chart`, `--space-16`, `--space-2`, `--space-40`, `--space-8`, `--space-inset-md`, `--space-stack-sm`
