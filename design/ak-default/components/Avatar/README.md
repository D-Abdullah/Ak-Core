Represents a person or organisation with initials or an icon; photos only when the user uploaded one.

- **Use it for:** Lists, comments, assignees.
- **Don't use it for:** Decoration.
- **Platforms:** all · **ARIA pattern:** img (alt) / none · **Angular:** native · **React Native:** Image

**Variants**

| Variant | Use when |
| --- | --- |
| xs / sm / md / lg | 24 / 32 / 40 / 64 px. |
| initials | Latin: two initials. Arabic: first letter of the first name only (Arabic letters join, so two-letter initials read as a word). |
| icon | No name known. |
| group | Small overlap that leaves the initials free + "+3". |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role="img" aria-label | name (+ status) | When alone; aria-hidden when the name is next to it. |

**States**

| State | Behaviour |
| --- | --- |
| photo | img.ak-avatar__photo with alt="" over the initials; a picture that does not load is removed, so the initials show. |
| presence | Dot + text in the label ("online"). |

**Accessibility** — Role: img or presentational Keyboard: n/a Screen reader: Name, never "avatar".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Same tone for the same person.  
**Don't:** Stock photos. Status by color only.

**Tokens used** (from `exports/ak-components.css`): `--ak-hc-edge`, `--avatar`, `--border-width-control`, `--border-width-hairline`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-bg-active`, `--color-bg-surface`, `--color-border-strong`, `--color-feedback-success-icon`, `--color-text-primary`, `--color-text-secondary`, `--font-text`, `--font-weight-semibold`, `--line-height-none`, `--radius-full`, `--size-avatar-lg`, `--size-avatar-md`, `--size-avatar-sm`, `--size-avatar-xs`, `--z-raised`
