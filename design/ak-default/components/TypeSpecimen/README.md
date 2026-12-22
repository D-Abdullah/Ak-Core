Foundation page showing every type style in Arabic (RTL) and English (LTR) side by side, mixed-direction rules, tabular numerals, and the text roles in all three modes.

- **Use it** to check a font swap (brand layer), Arabic line heights, and bidi isolation before building components.
- **Consumer provides:** nothing — it reads only tokens and the style classes from `tokens.css`, plus the `:lang(ar)` rules in `bundle.css`.
- **Don't** copy its layout into products; it is a specimen, not a page template.
- Below 768 px the specimen rows use the fluid Web sizes (`data-ak-platform="web"`), so the display styles get smaller and no word is split; from 768 px they show the sizes of the tokens. Prices do not wrap.
- Each row prints the computed size / line height / weight, so a reviewer can verify the Arabic overrides actually applied.
- **Forced colours:** text becomes system colours; sizes, line heights and weights (what the specimen shows) are unchanged.
