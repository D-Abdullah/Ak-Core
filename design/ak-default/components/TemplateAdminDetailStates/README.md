Every non-ready state of an Admin record page: loading, load failed, not found, no access.

- **Use it for:** Reference when building any Admin detail page; each state keeps the breadcrumb (the card omits the sidebar for space) and offers a way out.
- **Don't use it for:** A blank page or a raw 404 for a missing record; a spinner over the whole page.
- **Platforms:** Admin · **ARIA pattern:** region per state; status/alert live regions · **Angular:** state templates · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| loading | Skeleton in the shape of the record (head, conversation, history); status announced. |
| load-failed | Reason in plain words, nothing changed, Reload, support reference. |
| not-found | Says the record may be canceled or renumbered; Search requests. |
| no-access | Names the role and who can grant access; Request access and Back to requests. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| state | 'ready' \| 'loading' \| 'load-failed' \| 'not-found' \| 'no-access' | 'ready' |

**States**

| State | Behaviour |
| --- | --- |
| ready | TemplateAdminDetail. |
| loading | aria-busy region; status text announced. |
| load-failed | role=alert; Reload. |
| not-found | Search requests. |
| no-access | Request access. |

**Accessibility** — Role: role=status for loading, role=alert for load failure Keyboard: Focus moves to the state heading when the state replaces the page. Screen reader: Loading request. / Couldn't load this request.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep the breadcrumb so people know where they are.  
**Don't:** Showing record actions (Assign reviewer) in a state where the record is not loaded.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-skeleton`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--duration-loop`, `--easing-standard`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--size-dialog-md`, `--size-icon-xl`, `--space-12`, `--space-128`, `--space-160`, `--space-20`, `--space-24`, `--space-4`, `--space-40`, `--space-64`, `--space-8`, `--space-96`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
