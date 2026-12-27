The lines that make up a total: items, discount, tax, fee, what is paid now and later. Anatomy: heading, list of lines (name, note, amount), expandable group, total, pay now and later.

- **Use it for:** Before a person agrees to pay, in a column, a sheet or a narrow message.
- **Don't use it for:** One price (PriceDisplay); records to compare (Table).
- **Platforms:** all · **ARIA pattern:** region + list + status (total) · **Angular:** native list and `<details>` · **React Native:** View + Text

**Variants**

| Variant | Use when |
| --- | --- |
| default | Items open and close with a native `<details>`. |
| changed | Old and new amount, with the date and the reason in words. |
| not final | Says "Estimate", a status says the price is not final, and a sentence says when it will be. |
| loading | Skeleton lines in the shape of the list, aria-busy. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-kind | discount \| changed | On a line. |
| role="status" aria-atomic="true" | on the total | A new total is read once, with its name. |
| `<bdi>` | around every amount | Keeps currency and number together in both directions. |

**States**

| State | Behaviour |
| --- | --- |
| expanded / collapsed | Chevron and the native state. |
| focus | Ring on the group line. |
| loading | Skeleton. |
| error | Alert with Try again above the lines; never a total of 0. |

**Accessibility** — Role: region (named by its heading) + lists Keyboard: Tab to a group line; Enter or Space opens it. Screen reader: Each line is name then amount; a discount starts with a minus sign and says discount in its name; old and new prices are announced as "was" and "now".

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** State the reason of every change. Name the total "Estimate" while it can change.  
**Don't:** A fee that appears only at the last step. Struck-through prices that were never charged.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-surface`, `--color-border-default`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--radius-card`, `--radius-xs`, `--size-icon-sm`, `--size-target-pointer`, `--space-160`, `--space-2`, `--space-24`, `--space-64`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`, `--space-stack-xs`
