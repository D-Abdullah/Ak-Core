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
  Illustrations: {
    what: 'Line-and-plane drawings of one place, a post room: flat planes, thin lines, light from the top on the start side. Hand-written SVG, coloured only by tokens, so they follow the mode and the brand.', use: 'Empty states, onboarding steps, the top of a landing page: one drawing per screen.', avoid: 'Decoration beside dense data; replacing the words that say what to do.',
    variants: [['small', '240 × 180: empty and error states, steps.'], ['large', '640 × 480: landing pages.']],
    props: [['.ak-illustration', 'on the <svg>', 'Never wider than its place; keeps its proportions.'], ['data-ak-mirror', '', 'Mirrors the whole drawing under dir="rtl", its light too.'], ['aria-hidden', '"true"', 'In every file. A drawing that tells something the text does not say gets role="img" and an aria-label instead.']],
    states: [['modes', 'High contrast keeps the lines and drops most tints.'], ['small screen', 'Shrinks with its place; the lines stay 1.5 px.']],
    role: 'presentational: aria-hidden="true" focusable="false".', keyboard: 'Never focusable.', sr: 'Hidden; the heading and the text beside it say everything.', fc: 'The drawing is kept in system colours: lines in CanvasText, the main object in Highlight, no shade.',
    dos: ['Copy the SVG code into the page; the rules for a new drawing are in exports/illustrations/README.md.'], donts: ['An <img> element: it cannot read the tokens.', 'Text, a face, a logo or a raw colour in a drawing.', 'Other illustration styles on the same product.'], cls: ['.ak-illustration'],
  },
  ReskinDemo: {
    what: 'Proof that a product can look like itself: the same components in AK Default and in two demo themes (demo-aubergine, demo-forest).', use: 'Checking a client theme before it ships.', avoid: 'Shipping a demo theme in a product — both are fictional test brands.',
    variants: [['default', 'AK Default.'], ['demo-aubergine', 'Aubergine, soft corners, classical headline, generous spacing, motion up to expressive.'], ['demo-forest', 'Forest green, sharp corners, text face as headline, compact spacing, quiet motion, motif off.']],
    props: [['data-ak-brand', 'name of the theme', 'Scope a theme on any element.'], ['data-ak-motion', 'the level of the theme or a lower one', 'The theme names the highest level; the page type can only lower it.'], ['data-ak-motif', '"off"', 'Hides hairline rules and numbered markers.']],
    states: [['all', 'The theme check and the contrast gate run for every theme on every build.']],
    role: 'n/a', keyboard: 'n/a', sr: 'n/a',
    dos: ['Re-skin with a theme: colour, type, radius, spacing, motion level and motif.'], donts: ['Editing component CSS per brand.'], cls: [],
  },
  LocaleReference: { what: "Generated table of Intl output for the supported locales; the single reference for dates, numbers, currency and Hijri (DS-43).", use: "Checking formats before building or reviewing a screen.", avoid: "Hand-typed formats.", variants: [["table", "ar-EG, ar-SA, ar-AE, en-US, en-GB."]], props: [["Intl tags", "ar-*-u-nu-latn", "Western digits (DS-13)."]], states: [["n/a", "Regenerated each build."]], role: "table", keyboard: "n/a", sr: "Row and column headers.", dos: ["Format with Intl, store raw values."], donts: ["String concatenation of currency symbols."], cls: [] },
  Divider: { what: "A hairline rule that separates groups of content.", use: "Between groups that spacing alone cannot separate; inset after icons in lists; a labelled 'or' between alternative actions.", avoid: "Between every list item (use spacing); as the only cue for grouping in forms (use fieldset).", variants: [["default", "Border-default hairline."], ["strong", "Border-strong, for section ends."], ["inset", "Starts after the leading icon."], ["labelled", "Text in the middle ('or')."], ["vertical", "Between toolbar actions."]], props: [["data-ak-variant", "'default' | 'strong' | 'inset'", "'default'"], ["class", "'ak-divider' | 'ak-divider-label' | 'ak-divider--vertical'", "'ak-divider'"]], states: [["static", "No interaction."], ["forced colors", "Borders become CanvasText; the rule stays visible."], ["reduced motion", "No motion."]], role: "<hr> = separator; purely decorative rules get aria-hidden", keyboard: "Not focusable.", sr: "Separator (only when it marks a real break); labelled: 'or'.", dos: ["Hide decorative rules from assistive technology."], donts: ["Using a rule to fix spacing."], cls: [".ak-divider", ".ak-divider-label", ".ak-divider--vertical"] },
};
