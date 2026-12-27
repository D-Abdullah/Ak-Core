// Component guidelines (Batch 1). Rendered to components/<Name>/README.md by build.ts with the
// inventory row (ARIA, Angular, RN) and the tokens actually used by the reference CSS appended.
// This file is the index: the text of the cards is in docs/<family>.ts. A card that is defined in two families fails the build.
import * as base from './docs/base.ts';
import * as buttons from './docs/buttons.ts';
import * as forms from './docs/forms.ts';
import * as navigation from './docs/navigation.ts';
import * as overlays from './docs/overlays.ts';
import * as shell from './docs/shell.ts';
import * as data from './docs/data.ts';
import * as content from './docs/content.ts';
import * as pageHome from './docs/page-home.ts';
import * as publicPages from './docs/public.ts';
import * as work from './docs/work.ts';
import * as pagePublic from './docs/page-public.ts';
import * as pageAccount from './docs/page-account.ts';
import * as pageTransaction from './docs/page-transaction.ts';
import * as pageCommerce from './docs/page-commerce.ts';

export type Doc = {
  what: string; use: string; avoid: string;
  variants: [string, string][]; props: [string, string, string][]; // [attribute, values, meaning]
  states: [string, string][]; role: string; keyboard: string; sr: string;
  dos: string[]; donts: string[]; cls: string[]; // CSS class prefixes to scan for tokens
  fc?: string; // forced-colours behaviour when it differs from FC_DEFAULT (round 1, D-10, DT-07)
};
// Windows forced colours (DS-51), stated in every guideline. Specific behaviour per card lives in FC below.
export const FC_DEFAULT = 'System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).';
const FAMILIES = [base, buttons, forms, navigation, overlays, shell, data, content, pageHome, publicPages, work, pagePublic, pageAccount, pageTransaction, pageCommerce];
function merge<T>(what: string, parts: Record<string, T>[]): Record<string, T> {
  const out: Record<string, T> = {};
  for (const part of parts) for (const [card, v] of Object.entries(part)) { if (card in out) throw new Error(`source/docs/: ${card} has its ${what} in two files`); out[card] = v; }
  return out;
}
export const FC: Record<string, string> = merge('forced-colours text (FC)', FAMILIES.map((f) => f.FC));
export const DOCS: Record<string, Doc> = merge('guideline (DOCS)', FAMILIES.map((f) => f.DOCS));
