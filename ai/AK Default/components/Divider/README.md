A hairline rule that separates groups of content.

- **Use it for:** Between groups that spacing alone cannot separate; inset after icons in lists; a labelled 'or' between alternative actions.
- **Don't use it for:** Between every list item (use spacing); as the only cue for grouping in forms (use fieldset).
- **Platforms:** all · **ARIA pattern:** separator · **Angular:** native <hr> · **React Native:** View

**Variants**

| Variant | Use when |
| --- | --- |
| default | Border-default hairline. |
| strong | Border-strong, for section ends. |
| inset | Starts after the leading icon. |
| labelled | Text in the middle ('or'). |
| vertical | Between toolbar actions. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-variant | 'default' \| 'strong' \| 'inset' | 'default' |
| class | 'ak-divider' \| 'ak-divider-label' \| 'ak-divider--vertical' | 'ak-divider' |

**States**

| State | Behaviour |
| --- | --- |
| static | No interaction. |
| forced colors | Borders become CanvasText; the rule stays visible. |
| reduced motion | No motion. |

**Accessibility** — Role: <hr> = separator; purely decorative rules get aria-hidden Keyboard: Not focusable. Screen reader: Separator (only when it marks a real break); labelled: 'or'.

**Do:** Hide decorative rules from assistive technology.  
**Don't:** Using a rule to fix spacing.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-border-default`, `--color-border-strong`, `--color-text-muted`, `--size-icon-md`, `--space-inline-sm`, `--space-stack-md`
