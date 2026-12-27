Pull a list past the threshold to reload; shows progress and last-updated time.

- **Use it for:** Lists that change on the server.
- **Don't use it for:** Static content; the only way to refresh.
- **Platforms:** APP · **ARIA pattern:** status · **Angular:** — · **React Native:** RefreshControl

**Variants**

| Variant | Use when |
| --- | --- |
| refreshing | Indicator + status text. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| RefreshControl | RN | Uses tokens for colors. |

**States**

| State | Behaviour |
| --- | --- |
| done | "Updated 10:42 AM"; no toast. |
| error | Inline message, list kept. |

**Accessibility** — Role: status Keyboard: A Refresh button or menu action exists for users who cannot drag (WCAG 2.5.7). Screen reader: "Updating requests" announced once.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the list visible while refreshing.  
**Don't:** Clearing the list before new data arrives.

**Tokens used** (from `exports/ak-components.css`): `--color-action-primary-bg`, `--color-border-default`, `--color-text-secondary`, `--size-icon-lg`, `--space-4`, `--space-inset-sm`
