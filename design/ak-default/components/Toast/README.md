Brief, non-blocking result of a user action, at the edge of the screen.

- **Use it for:** Success with undo, background completion, offline.
- **Don't use it for:** Field errors (FormField) or anything that needs a decision (Dialog).
- **Platforms:** all · **ARIA pattern:** status (polite) / alert · **Angular:** CDK LiveAnnouncer + overlay · **React Native:** Animated view + AccessibilityInfo.announce

**Variants**

| Variant | Use when |
| --- | --- |
| success | Polite; auto-dismiss ≥ 10 s, pauses on hover/focus. |
| info | Polite. |
| warning | Polite, with action. |
| danger | role=alert, never auto-dismisses. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-tone | success \| info \| warning \| danger | Accent bar + icon. |
| role | status \| alert |  |
| data-placement | bottom (on .ak-toast-region) | Fixed at the lower inline end. Leave it out when the product places the region. |

**States**

| State | Behaviour |
| --- | --- |
| enter | Fade, with a short rise at the motion levels standard and expressive; at quiet and under reduced motion it does not move. |
| paused | Timer pauses on hover/focus. |
| many | On a low screen the region scrolls inside. |

**Accessibility** — Role: status in a pre-existing live region; alert for errors Keyboard: Toast never steals focus; F6/landmark to reach actions; Escape dismisses focused toast. Screen reader: Message announced once.

**Forced colours** — The tone stripe becomes a system border; the tone is also given by the icon and the words.

**Do:** Name the object and the result.  
**Don't:** "Success!" without content. Covering the primary action at 375 px.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-strong`, `--color-bg-overlay`, `--color-border-overlay`, `--color-feedback-danger-icon`, `--color-feedback-info-icon`, `--color-feedback-success-icon`, `--color-feedback-warning-icon`, `--color-text-primary`, `--color-text-secondary`, `--elevation-overlay`, `--motion-duration-enter`, `--motion-duration-exit`, `--motion-easing-enter`, `--motion-easing-exit`, `--radius-card`, `--size-toast`, `--space-16`, `--space-2`, `--space-32`, `--space-4`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`, `--z-toast`
