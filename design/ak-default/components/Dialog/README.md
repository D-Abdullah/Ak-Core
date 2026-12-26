Modal surface for a short task or a decision that must be made now.

- **Use it for:** Confirmation of hard-to-reverse actions; ≤ 6-field forms.
- **Don't use it for:** Information only (inline), long forms (page).
- **Platforms:** Web · Admin · APP · **ARIA pattern:** dialog / alertdialog · **Angular:** CDK Dialog (focus trap, return) · **React Native:** Modal

**Variants**

| Variant | Use when |
| --- | --- |
| confirm (alertdialog) | Title = question with the object; body = consequence with numbers; safe action focused. |
| form | First field focused; primary = verb + noun. |
| sizes | sm 400 / md 560 / lg 720; full width at &lt; 768 px with stacked buttons. |
| low screen | Below 480 px of height (a phone on its side, 400% zoom) the dialog scrolls as one and the buttons share a row. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| role | dialog \| alertdialog |  |
| aria-labelledby / aria-describedby | ids |  |
| data-size | sm \| lg |  |

**States**

| State | Behaviour |
| --- | --- |
| open | Scrim + elevation-dialog, enter motion (reduced motion: none). |
| busy | Not closable, button shows progress. |
| error | Error inside, input kept. |

**Accessibility** — Role: dialog / alertdialog, aria-modal Keyboard: Focus trapped; Escape closes (not while busy); focus returns to trigger. A body that can scroll needs tabindex="0", role="region" and a name, whatever controls it holds: controls such as a select, a range slider or a listbox take the scroll keys, and not every supported browser lets the keyboard reach a scroll area by itself. Screen reader: Title and description announced on open.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** "Cancel request" / "Keep request".  
**Don't:** "Are you sure?" + Yes/No. Closing a form on outside click.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-overlay`, `--color-bg-surface`, `--color-border-overlay`, `--color-border-subtle`, `--color-focus-ring`, `--color-scrim`, `--color-text-primary`, `--color-text-secondary`, `--container-content`, `--elevation-dialog`, `--font-size-body-md`, `--motion-duration-exit`, `--motion-duration-overlay`, `--motion-easing-enter`, `--motion-easing-exit`, `--radius-dialog`, `--size-dialog-lg`, `--size-dialog-md`, `--size-dialog-sm`, `--space-16`, `--space-24`, `--space-32`, `--space-80`, `--space-inline-md`, `--space-inline-sm`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-sm`, `--type-heading-sm-size`
