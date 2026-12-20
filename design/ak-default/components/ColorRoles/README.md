Foundation page showing the semantic color roles in Light, Dark and High contrast at once: surfaces, text roles, action fills, feedback (icon + word + color), focus ring, selection, data-viz categorical set and the signature accent.

- **Use it** to review a brand-layer change: every block must stay legible and distinct in all three columns.
- **Consumer provides:** nothing — every color is a `color-*` semantic token, scoped per column with `data-theme`.
- The button and alert shapes here are role swatches, not the Button or Alert components (those come in component batch 1).
- The disabled text colour is a swatch beside a readable label, and the disabled button is a disabled control: that colour never carries information.
- Contrast numbers for every pair shown here are in the *Color* section's contrast table.
- **Forced colours:** the specimen columns lose their token colours (system colours take over); the contrast table in the *Color* section is the reference for the modes. Data-viz swatches keep theirs only where `data-ak-forced-color-keep` is set.
- **Direction:** the fifth column renders light mode in Arabic RTL; Arabic labels carry `lang="ar" dir="rtl"`.
