Shows an average with count, or lets a user rate 1–5.

- **Use it for:** Reviews, feedback after a request closes.
- **Don't use it for:** Single yes/no feedback (use buttons).
- **Platforms:** all · **ARIA pattern:** radiogroup (input) / img (display) · **Angular:** native radios · **React Native:** Pressable

**Variants**

| Variant | Use when |
| --- | --- |
| display | Number + count in text; stars decorative. |
| input | Native radios with visible and SR labels. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| radio name/value | 1–5 |  |

**States**

| State | Behaviour |
| --- | --- |
| hover / checked | Signature color fill. |
| focus | Ring on the star. |

**Accessibility** — Role: img (display) / radiogroup (input) Keyboard: Arrows move between ratings. Screen reader: "4.6 of 5, 128 reviews".

**Forced colours** — The focused star is outlined in Highlight; the value is also given as text.

**Do:** Always show the count.  
**Don't:** Stars without a number.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-focus`, `--color-border-strong`, `--color-focus-ring`, `--color-signature-text`, `--color-text-primary`, `--color-text-secondary`, `--opacity-0`, `--radius-xs`, `--size-icon-sm`, `--size-target-pointer`, `--size-target-touch`, `--size-visually-hidden`, `--space-2`, `--space-inline-xs`
