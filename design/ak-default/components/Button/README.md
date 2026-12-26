Triggers an action on the current page or submits a form. Label is a verb + noun in sentence case.

- **Use it for:** Any action the user starts: save, confirm, add, download.
- **Don't use it for:** Navigation to another page (use Link); toggling a setting that applies immediately (use Switch).
- **Platforms:** Web · APP · Admin · **ARIA pattern:** button · **Angular:** native `<button>` + CDK a11y · **React Native:** Pressable

**Variants**

| Variant | Use when |
| --- | --- |
| primary | The one main action of a view or dialog (max one per region). |
| secondary | Supporting actions next to primary. |
| ghost | Low-emphasis actions in toolbars, toasts, table rows. |
| destructive | Deletes, cancels or overwrites data; always paired with a confirmation or undo. |
| link | Inline action that looks like text (rare). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-variant | primary \| secondary \| ghost \| destructive \| link | Visual weight. |
| data-size | sm \| (none) \| lg | Steps one density down/up; default follows density. |
| data-full | boolean | Full inline size (mobile primary). |
| aria-busy | true | Loading: spinner + label stays, clicks ignored. |
| aria-disabled | true | Unavailable but focusable; pair with aria-describedby reason. |

**States**

| State | Behaviour |
| --- | --- |
| default | Token fill per variant. |
| hover | bg-hover token. |
| active | bg-active token; HC adds strong border. |
| focus-visible | Two-tone focus ring. |
| loading | Spinner (static under reduced motion), label reads "Saving…". |
| disabled | Disabled tokens + visible reason. |

**Accessibility** — Role: button (native `<button>`; type="submit" only for form submit). Keyboard: Enter and Space activate. Tab reaches aria-disabled buttons so the reason can be read. Screen reader: Name = visible label; busy announced via aria-busy; reason via aria-describedby.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Use a specific verb + noun ("Confirm request"). Keep submit enabled and show field errors on press. Put the primary action at the inline end of a footer (mirrors in RTL automatically).  
**Don't:** "OK", "Submit", "Yes/No". Two primary buttons in one region. Native disabled without a reason.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--button-destructive-bg`, `--button-destructive-bg-hover`, `--button-destructive-text`, `--button-ghost-bg-hover`, `--button-ghost-text`, `--button-primary-bg`, `--button-primary-bg-active`, `--button-primary-bg-hover`, `--button-primary-text`, `--button-secondary-bg`, `--button-secondary-bg-hover`, `--button-secondary-border`, `--button-secondary-text`, `--color-action-destructive-bg-active`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-action-disabled-text`, `--color-action-ghost-bg`, `--color-action-ghost-bg-active`, `--color-action-primary-bg`, `--color-action-secondary-bg-active`, `--color-action-secondary-border`, `--color-bg-active`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface`, `--color-border-default`, `--color-border-inverse`, `--color-border-selected`, `--color-feedback-warning-text`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-inverse`, `--color-text-link`, `--color-text-link-hover`, `--color-text-on-accent`, `--color-text-primary`, `--density-control-gap`, `--density-control-height`, `--density-control-height-compact`, `--density-control-height-touch`, `--density-control-padding-inline`, `--density-control-padding-inline-compact`, `--density-control-padding-inline-touch`, `--density-icon-size`, `--density-icon-size-compact`, `--density-text-body`, `--density-text-body-compact`, `--duration-loop`, `--easing-standard`, `--font-text`, `--font-weight-medium`, `--line-height-tight`, `--motion-duration-feedback`, `--radius-control`, `--radius-full`, `--size-control-touch`, `--size-icon-lg`, `--size-popover`, `--size-target-pointer`, `--size-underline-offset`, `--space-2`, `--space-inset-sm`, `--z-raised`
