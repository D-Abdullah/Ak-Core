Preformatted code, always LTR, with language label and copy.

- **Use it for:** Developer docs, API keys, embed snippets.
- **Don't use it for:** Short inline values (inline code).
- **Platforms:** Web · Admin · **ARIA pattern:** code region · **Angular:** native `<pre>` · **React Native:** Text mono

**Variants**

| Variant | Use when |
| --- | --- |
| default | Header with language + copy. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<pre tabindex="0">` |  | Scrollable region reachable by keyboard. |
| direction | ltr | Even inside RTL pages. |

**States**

| State | Behaviour |
| --- | --- |
| copied | Button reads "Copied" for 2 s + polite announcement. |

**Accessibility** — Role: figure + code Keyboard: Tab to region and copy. Screen reader: Label names the snippet.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Wrap long lines only in prose docs; scroll in code.  
**Don't:** Syntax colors as the only meaning.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-subtle`, `--color-dataviz-cat-1`, `--color-feedback-success-text`, `--color-focus-ring`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--font-mono`, `--font-size-mono-md`, `--line-height-relaxed`, `--radius-card`, `--space-4`, `--space-inline-sm`, `--space-inset-sm`
