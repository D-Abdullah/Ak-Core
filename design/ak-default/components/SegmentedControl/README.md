2–5 mutually exclusive options shown together; changes a view or filter immediately.

- **Use it for:** Period, view mode.
- **Don't use it for:** Form answers submitted later (Radio); navigation between pages (Tabs).
- **Platforms:** all · **ARIA pattern:** radiogroup · **Angular:** native radios · **React Native:** SegmentedControl

**Variants**

| Variant | Use when |
| --- | --- |
| text | Short labels. |
| icon + text | Icon never alone. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| fieldset + legend |  | Group name (visually hidden allowed). |
| native radios | name, checked, disabled |  |

**States**

| State | Behaviour |
| --- | --- |
| selected | Raised surface, weight 600, outline. |
| hover | Primary text. |
| focus | Ring on the label. |
| disabled | Disabled text. |

**Accessibility** — Role: radiogroup (native) Keyboard: Tab in, arrows move and select (mirrored in RTL). Screen reader: "x of n, selected".

**Forced colours** — The control keeps its edge as a CanvasText outline; the checked segment is outlined and the focused segment has a Highlight outline inside it.

**Do:** Keep labels to one or two words.  
**Don't:** More than 5 options.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--ak-seg-pad`, `--border-width-focus`, `--border-width-hairline`, `--color-bg-surface-raised`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-subtle`, `--color-focus-ring`, `--color-text-disabled`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-text-body`, `--easing-standard`, `--elevation-1`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--motion-duration-feedback`, `--opacity-0`, `--radius-control`, `--size-target-pointer`, `--space-2`, `--space-inline-xs`, `--space-inset-sm`
