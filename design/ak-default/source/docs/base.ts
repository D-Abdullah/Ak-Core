// AK Default — card guidelines, family "base". Merged by ../docs.ts. FC: forced-colours text of a card that differs from FC_DEFAULT.
import type { Doc } from '../docs.ts';
export const FC: Record<string, string> = {};
export const DOCS: Record<string, Doc> = {
  Icons: {
    what: 'Original 24-grid line icon set (1.5 stroke, round caps), drawn for AK Default. Inherits currentColor.', use: 'Reinforce a label, or name an IconButton.', avoid: 'Decoration without meaning; replacing words in primary actions.',
    variants: [['groups', 'Navigation, Actions, Status, Objects.'], ['mirror', 'Directional icons flip under dir="rtl" (data-ak-mirror).']],
    props: [['data-ak-icon', 'name', 'Icon id (see exports/icons/icons.json).'], ['--density-icon-size', 'token', 'Size follows density (16/20/24).']],
    states: [['n/a', 'Takes the color of its parent state.']], role: 'presentational: aria-hidden="true" focusable="false".', keyboard: 'Never focusable.', sr: 'Hidden; meaning comes from the label next to it.',
    dos: ['Use the sprite (exports/icons/sprite.svg) or the inline SVG.'], donts: ['Mixing other icon families on one screen.', 'Filled and line icons together.'], cls: ['.ak-icon'],
  },
  ReskinDemo: {
    what: 'Proof that the system is brand-neutral: the same components with a different brand layer (demo-aubergine) applied by attribute.', use: 'Checking a client brand before it ships.', avoid: 'Shipping demo-aubergine in a product — it is a fictional test brand.',
    variants: [['default', 'AK Default brand.'], ['demo-aubergine', 'Primitives (accent, signature, neutral) + radius swapped.']],
    props: [['data-ak-brand', 'demo-aubergine', 'Scope a brand on any element.']], states: [['all', 'Contrast gate runs for the demo brand on every build.']],
    role: 'n/a', keyboard: 'n/a', sr: 'n/a',
    dos: ['Re-skin by swapping primitives only.'], donts: ['Editing component CSS per brand.'], cls: [],
  },
  LocaleReference: { what: "Generated table of Intl output for the supported locales; the single reference for dates, numbers, currency and Hijri (DS-43).", use: "Checking formats before building or reviewing a screen.", avoid: "Hand-typed formats.", variants: [["table", "ar-EG, ar-SA, ar-AE, en-US, en-GB."]], props: [["Intl tags", "ar-*-u-nu-latn", "Western digits (DS-13)."]], states: [["n/a", "Regenerated each build."]], role: "table", keyboard: "n/a", sr: "Row and column headers.", dos: ["Format with Intl, store raw values."], donts: ["String concatenation of currency symbols."], cls: [] },
  Divider: { what: "A hairline rule that separates groups of content.", use: "Between groups that spacing alone cannot separate; inset after icons in lists; a labelled 'or' between alternative actions.", avoid: "Between every list item (use spacing); as the only cue for grouping in forms (use fieldset).", variants: [["default", "Border-default hairline."], ["strong", "Border-strong, for section ends."], ["inset", "Starts after the leading icon."], ["labelled", "Text in the middle ('or')."], ["vertical", "Between toolbar actions."]], props: [["data-ak-variant", "'default' | 'strong' | 'inset'", "'default'"], ["class", "'ak-divider' | 'ak-divider-label' | 'ak-divider--vertical'", "'ak-divider'"]], states: [["static", "No interaction."], ["forced colors", "Borders become CanvasText; the rule stays visible."], ["reduced motion", "No motion."]], role: "<hr> = separator; purely decorative rules get aria-hidden", keyboard: "Not focusable.", sr: "Separator (only when it marks a real break); labelled: 'or'.", dos: ["Hide decorative rules from assistive technology."], donts: ["Using a rule to fix spacing."], cls: [".ak-divider", ".ak-divider-label", ".ak-divider--vertical"] },
};
