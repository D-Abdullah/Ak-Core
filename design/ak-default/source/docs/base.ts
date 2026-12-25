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
  Preferences: {
    what: 'The visitor\'s own settings for text size, motion and contrast, and the skip link of a page. The choices stay in this browser and apply before the first paint.', use: 'A settings panel or page of a public site or a web app.', avoid: 'A switch that turns a device setting off: a choice only asks for more.',
    variants: [['settings form', 'Three settings and a status line.'], ['skip link', '.ak-skip-link with .ak-sr-only, the first stop of every page.']],
    props: [['data-ak-preferences', 'on the form', 'exports/web/ak-preferences.js looks after the controls inside it.'], ['data-ak-pref', 'text | motion | contrast', 'On each control; the values are default, large, larger; reduce; more.'], ['data-ak-msg-on, -off, -device', 'text', 'What the status line says after a change; -device when the device still asks for it.'], ['data-ak-msg-unsaved', 'text, on the form', 'Added when the browser does not let the choice be saved.'], ['data-ak-pref-status', 'on a role="status"', 'The status line.'], ['.ak-container', 'on a wrapper', 'Split, key figures, card grid and page actions inside answer to its width.']],
    states: [['without the script', 'The controls are disabled and a note says so; the device settings apply.'], ['storage blocked', 'The choice works on this page; the status line says that it is not saved.'], ['device asks too', 'Unchecking keeps the device setting and says so.']],
    role: 'A form with a radio group, two checkboxes and role="status".', keyboard: 'Tab moves between the settings, arrow keys choose a text size, Space checks. The skip link is the first stop; Enter moves to the main content.', sr: 'Each control has a label; the status line speaks after a change.',
    dos: ['Load ak-preferences.js in <head>, without defer or async.', 'Write the labels and messages in the language of the page.'], donts: ['Hiding the panel from people who use the device settings.', 'Storing the choices on a server without telling the visitor.'], cls: ['.ak-preferences', '.ak-skip-link', '.ak-container'],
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
