Message about a section or the whole page: what happened, why, and what to do.

- **Use it for:** Policy changes, results of background work, risks with a deadline, load/save failures.
- **Don't use it for:** Field errors (FormField) or brief confirmations (Toast).
- **Platforms:** all · **ARIA pattern:** status / alert · **Angular:** native + LiveAnnouncer · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| info / success / warning / danger | Tone bar, icon and title; color is never the only cue. |
| dismissible | Only for info/success; dismissal is remembered. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-tone | info \| success \| warning \| danger |  |
| role | status \| alert | alert only when action is needed now. |

**States**

| State | Behaviour |
| --- | --- |
| with action | One verb + noun button. |
| dismissed | Stays dismissed for that user. |

**Accessibility** — Role: status or alert Keyboard: Actions and dismiss in tab order; never takes focus. Screen reader: Announced once when it appears.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Title says the fact; body says the reason and the way out.  
**Don't:** Errors that disappear by themselves. Stacking more than one alert per region.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--border-width-strong`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-info-icon`, `--color-feedback-info-text`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-text-primary`, `--color-text-secondary`, `--radius-card`, `--space-2`, `--space-4`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--tone-bg`, `--tone-border`, `--tone-icon`
