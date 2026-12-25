State of an object as text, with tone and dot or icon. Color is never the only cue.

- **Use it for:** Request, payment, sync status in rows and headers.
- **Don't use it for:** Actions (Button) or filters (Filters).
- **Platforms:** all · **ARIA pattern:** none (text + icon) · **Angular:** standalone component · **React Native:** View + Text

**Variants**

| Variant | Use when |
| --- | --- |
| success / warning / danger / info | Feedback tones. |
| accent | New. |
| premium | Signature fill (plans). |
| neutral | Draft, archived, taken: no data-tone (or data-tone="neutral") gives the neutral pill, never plain text. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-tone | success \| warning \| danger \| info \| accent \| premium \| neutral | Omitted = neutral. |
| data-wrap |  | For a status that is a sentence: it wraps. |
| icon child | optional | Replaces the dot. |

**States**

| State | Behaviour |
| --- | --- |
| n/a | Static. |

**Accessibility** — Role: none (text) Keyboard: n/a Screen reader: Text read as is.

**Forced colours** — The tone tint becomes a system background; the status is always a word plus an icon.

**Do:** Use the user's words ("Awaiting reply").  
**Don't:** Color-only dots.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-action-primary-bg`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-info-icon`, `--color-feedback-info-text`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-signature-fill`, `--color-signature-on-fill`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--radius-card`, `--radius-full`, `--radius-pill`, `--size-icon-sm`, `--space-2`, `--space-64`, `--space-8`, `--space-inline-xs`, `--space-inset-sm`
