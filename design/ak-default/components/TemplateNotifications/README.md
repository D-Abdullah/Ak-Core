All notifications of a person as a page, with the joined NotificationCentre in its page form.

- **Use it for:** The target of "see all" from the bell.
- **Don't use it for:** A live chat or an activity log of a whole team.
- **Platforms:** Web · **ARIA pattern:** banner + main + contentinfo · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | Account menu, then the list by day with a filter and mark all as read. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| NotificationCentre | variant page | The component keeps the counts and announces changes. |

**States**

| State | Behaviour |
| --- | --- |
| unread | Marked by a dot, weight and a hidden word, not by colour alone. |
| all read | The unread filter says that everything is read. |

**Accessibility** — Role: page Keyboard: The filter is a radio group; each unread row has its own button. Screen reader: One h1; days are h2 lists.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Link each notification to its object.  
**Don't:** Marking as read only because the page opened.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-bg-overlay`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-overlay`, `--color-border-subtle`, `--color-text-link`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-row-height`, `--easing-standard`, `--elevation-overlay`, `--font-display-ar`, `--font-text`, `--font-weight-bold`, `--font-weight-regular`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-card`, `--radius-xs`, `--size-dialog-lg`, `--size-dialog-md`, `--size-dialog-sm`, `--size-screen`, `--size-side-panel`, `--space-16`, `--space-160`, `--space-24`, `--space-32`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inline-xs`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--space-stack-xl`, `--space-stack-xs`, `--z-sticky`
