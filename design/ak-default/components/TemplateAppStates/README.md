APP home states: loading, first use, offline with cached content, load failed, sign-in required.

- **Use it for:** Reference for APP screens that load remote data.
- **Don't use it for:** Blank screens while loading; hiding cached data when offline.
- **Platforms:** APP · **ARIA pattern:** status live region · **Angular:** — · **React Native:** expo-router screen states

**Variants**

| Variant | Use when |
| --- | --- |
| loading | Card-shaped skeleton; status announced. |
| first-use | One action that leads to the first request. |
| offline | Banner with the time of the saved copy and queued changes; cached content stays readable. |
| load-failed | Reason, nothing changed, Reload, support reference. |
| sign-in-required | Explains that requests belong to the account. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| state | 'ready' \| 'loading' \| 'first-use' \| 'offline' \| 'load-failed' \| 'sign-in-required' | 'ready' |

**States**

| State | Behaviour |
| --- | --- |
| ready | TemplateAppHome. |
| loading | Card skeleton; status announced. |
| first-use | One action to the first request. |
| offline | Cached content + banner with saved time. |
| load-failed | role=alert; Reload; support reference. |
| sign-in-required | Sign in, then back to the same screen. |

**Accessibility** — Role: role=status for loading and offline Keyboard: Switch control order = visual order. Screen reader: "You're offline" read once when it happens.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Show when the cached copy was saved.  
**Don't:** Blocking the whole screen while offline.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-action-ghost-bg-active`, `--color-bg-hover`, `--color-bg-inverse`, `--color-bg-selected`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-skeleton`, `--color-text-inverse`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--container-prose`, `--duration-loop`, `--easing-standard`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--size-dialog-md`, `--size-icon-xl`, `--space-12`, `--space-128`, `--space-160`, `--space-20`, `--space-24`, `--space-4`, `--space-40`, `--space-64`, `--space-8`, `--space-96`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
