Proof that a product can look like itself: the same components in AK Default and in two demo themes (demo-aubergine, demo-forest).

- **Use it for:** Checking a client theme before it ships.
- **Don't use it for:** Shipping a demo theme in a product — both are fictional test brands.
- **Platforms:** all · **ARIA pattern:** — (demonstration) · **Angular:** — · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| default | AK Default. |
| demo-aubergine | Aubergine, soft corners, classical headline, generous spacing, motion up to expressive. |
| demo-forest | Forest green, sharp corners, text face as headline, compact spacing, quiet motion, motif off. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-brand | name of the theme | Scope a theme on any element. |
| data-ak-motion | the level of the theme or a lower one | The theme names the highest level; the page type can only lower it. |
| data-ak-motif | "off" | Hides hairline rules and numbered markers. |

**States**

| State | Behaviour |
| --- | --- |
| all | The theme check and the contrast gate run for every theme on every build. |

**Accessibility** — Role: n/a Keyboard: n/a Screen reader: n/a

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Re-skin with a theme: colour, type, radius, spacing, motion level and motif.  
**Don't:** Editing component CSS per brand.
