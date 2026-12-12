Proof that the system is brand-neutral: the same components with a different brand layer (demo-aubergine) applied by attribute.

- **Use it for:** Checking a client brand before it ships.
- **Don't use it for:** Shipping demo-aubergine in a product — it is a fictional test brand.
- **Platforms:** all · **ARIA pattern:** — (demonstration) · **Angular:** — · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | AK Default brand. |
| demo-aubergine | Primitives (accent, signature, neutral) + radius swapped. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-brand | demo-aubergine | Scope a brand on any element. |

**States**

| State | Behaviour |
| --- | --- |
| all | Contrast gate runs for the demo brand on every build. |

**Accessibility** — Role: n/a Keyboard: n/a Screen reader: n/a

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Re-skin by swapping primitives only.  
**Don't:** Editing component CSS per brand.
