A row of short choices, one or several, that wraps or scrolls.

- **Use it for:** Quick answers and quick filters that apply where they stand.
- **Don't use it for:** Switching a view or a period with 2–5 options (SegmentedControl); many filters with a panel and removable values (Filters).
- **Platforms:** all · **ARIA pattern:** radiogroup / group of checkboxes · **Angular:** native radios or checkboxes in `<fieldset>` · **React Native:** Pressable role=radio or checkbox

**Variants**

| Variant | Use when |
| --- | --- |
| single | Radios. |
| multiple | Checkboxes. |
| scroll | data-scroll keeps one row and scrolls sideways. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| input type | radio \| checkbox |  |
| data-scroll | on .ak-chips | One row that scrolls. |

**States**

| State | Behaviour |
| --- | --- |
| chosen | Check mark and thicker edge. |
| focus | Ring around the chip. |
| disabled | aria-disabled on the label, disabled on the input; the label says why. |
| invalid | One message for the group. |

**Accessibility** — Role: radiogroup + radio, or checkboxes Keyboard: Tab into the group; arrows move between radios; Space toggles a checkbox. A focused chip scrolls into view. Screen reader: Legend, label, checked or not.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Labels of one to three words.  
**Don't:** Chips that run an action.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-accent-subtle`, `--color-accent-subtle-border`, `--color-action-disabled-bg`, `--color-action-disabled-border`, `--color-bg-active`, `--color-bg-hover`, `--color-bg-surface`, `--color-border-selected`, `--color-border-strong`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-disabled`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--focus-ring-offset`, `--font-text`, `--font-weight-semibold`, `--input-border-invalid`, `--opacity-0`, `--radius-full`, `--radius-pill`, `--size-icon-sm`, `--size-target-pointer`, `--size-target-touch`, `--space-24`, `--space-4`, `--space-8`, `--space-inline-sm`, `--space-inset-md`
