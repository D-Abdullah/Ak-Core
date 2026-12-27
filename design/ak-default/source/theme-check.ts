// AK Default — theme check. A theme may set token values for colour, type and radius, a spacing, a highest motion level and the motif switch, and nothing else.
// This file reads the themes of tokens/theme.ts and every style sheet of exports/brands/. It does not check the components themselves, and it does not
// draw a page: whether a theme looks good is for a person to judge.
import { COMP, MOTION_LEVELS, PRIMS, SEM } from './model.ts';
import { componentContrast, runContrast, runViz } from './checks.ts';
import { RADIUS_SLOTS, SPACINGS, TYPE_SLOTS, type Theme } from './tokens/theme.ts';

const PROPERTIES = ['colors', 'radius', 'type', 'spacing', 'motion', 'motif'];
const COLOR_KEYS = ['accentHue', 'accentChroma', 'signatureHue', 'signatureChroma', 'neutralHue', 'neutralChroma'];
const PLAIN = /^[\w "',.%()+*/-]+$/; // a value that cannot close its declaration

/** The properties and values of one theme of tokens/theme.ts. */
export function themeShapeProblems(name: string, theme: Theme): string[] {
  const fails: string[] = [], bad = (m: string) => fails.push(`source/tokens/theme.ts: ${name}: ${m}`);
  const only = (where: string, got: object, known: readonly string[]) => { for (const k of Object.keys(got)) if (!known.includes(k)) bad(`unknown property "${where}${k}"`); };
  if (!/^[a-z]+(-[a-z]+)*$/.test(name)) bad('the name needs lower-case words with hyphens');
  only('', theme, PROPERTIES);
  only('colors.', theme.colors, COLOR_KEYS);
  only('radius.', theme.radius, RADIUS_SLOTS);
  only('type.', theme.type, TYPE_SLOTS);
  for (const k of COLOR_KEYS) if (!Number.isFinite((theme.colors as Record<string, number>)[k])) bad(`colors.${k} is not a number`);
  for (const [k, v] of Object.entries(theme.radius)) if (!/^\d+px$/.test(v)) bad(`radius.${k} is not a length in px`);
  for (const [k, v] of Object.entries(theme.type)) if (!PLAIN.test(v) || /url|var\(/i.test(v)) bad(`type.${k} is not a plain value`);
  if (!SPACINGS.includes(theme.spacing)) bad(`spacing is one of ${SPACINGS.join(', ')}`);
  if (!MOTION_LEVELS.includes(theme.motion)) bad(`motion is one of ${MOTION_LEVELS.join(', ')}`);
  if (!['on', 'off'].includes(theme.motif)) bad('motif is on or off');
  return fails;
}

// What a selector of a theme may hold beside its own element: a mode, the visitor's choice of more contrast, the platform and the root. Never a class, an element or a part of a component
const SELECTOR = /\[data-(theme|ak-platform|ak-pref-contrast)(="[a-z0-9-]+")?\]|\[data-ak-brand\]|:root|:where\(|:is\(|:not\(|[\s,)*]/g;
const MEDIA = /^@media \((prefers-color-scheme: dark|prefers-contrast: more|forced-colors: active)\)$/;

type Rule = { condition: string; selector: string; body: string };
// The rules of a style sheet, with the conditions around them checked. A theme needs no other kind of rule
function rulesOf(css: string, bad: (m: string) => void): Rule[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, ''), rules: Rule[] = [], conditions: string[] = [];
  let at = 0, selector: string | undefined;
  for (const m of text.matchAll(/[{}]/g)) {
    const before = text.slice(at, m.index).trim();
    at = m.index + 1;
    if (m[0] === '{') {
      if (before.startsWith('@')) { if (!MEDIA.test(before)) bad(`${before.slice(0, 60)} is not allowed in a theme`); conditions.push(before); } else selector = before;
    } else if (selector !== undefined) { rules.push({ condition: conditions.join(' '), selector, body: before }); selector = undefined; }
    else { if (before) bad(`"${before.slice(0, 40)}" stands outside a rule`); conditions.pop(); }
  }
  if (text.slice(at).trim()) bad(`"${text.slice(at).trim().slice(0, 40)}" stands outside a rule`);
  return rules;
}
// The selectors of a list. A comma inside parentheses does not separate
const selectorsOf = (selector: string) => selector.replace(/\([^()]*\)/g, (g) => g.replaceAll(',', ' ')).split(',');
// What stands outside every pair of parentheses. The element of the theme must be there: inside :not() it means every other element, inside :is() it is only one choice
const outsideParentheses = (s: string): string => { const rest = s.replace(/\([^()]*\)/g, ''); return rest === s ? s : outsideParentheses(rest); };
// Where the build states a value: the condition around the rule and the selector, whatever the name of the theme
const placeOf = (condition: string, selector: string) => `${condition} ${selector.replace(/\[data-ak-brand="[a-z-]+"\]/g, '[data-ak-brand]').replace(/\s+/g, ' ').trim()}`;
const declarations = (body: string) => body.split(';').map((d) => d.trim()).filter(Boolean).map((d): [string, string] => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]);

/** One style sheet of exports/brands/. bound = what the build itself writes for each colour name in each place, so that a theme cannot point a text at a weak step. */
export function themeCssProblems(file: string, css: string, bound: Bound): string[] {
  if (!file.endsWith('.css')) return [`exports/brands/${file}: only style sheets of themes belong here`];
  const fails: string[] = [], name = file.slice(0, -4), bad = (m: string) => fails.push(`exports/brands/${file}: ${m}`);
  const own = `[data-ak-brand="${name}"]`, slots = new Set<string>([...RADIUS_SLOTS, ...TYPE_SLOTS, 'font-display-ar']), palette: Record<string, { hex: string }> = {};
  for (const { condition, selector, body } of rulesOf(css, bad)) {
    const list = selectorsOf(selector);
    const decl = declarations(body), switchesOnly = decl.every(([k]) => k.startsWith('--ak-in-'));
    for (const s of list) if (s.replaceAll(own, '').replace(SELECTOR, '') || (!outsideParentheses(s).includes(own) && !switchesOnly)) bad(`component CSS: "${s.trim().slice(0, 60)}" is not the element of the theme`);
    for (const [property, value] of decl) {
      if (property === 'color-scheme') continue;
      if (!property.startsWith('--')) { bad(`component CSS: the property ${property} is not a token`); continue; }
      const token = property.slice(2);
      if (token === 'palette-scrim-light' && /^rgba\([\d., ]+\)$/.test(value)) continue;
      if (token.startsWith('palette-')) {
        if (!Object.hasOwn(PRIMS, token) || !/^#[0-9a-f]{6}$/i.test(value)) bad(`unknown property "${property}: ${value}"`);
        else if (palette[token] && palette[token].hex !== value) bad(`${property} has two values`);
        else palette[token] = { hex: value };
      } else if (slots.has(token) || /^(space-(stack|section)|elevation)-[a-z0-9]+$/.test(token)) {
        if (!PLAIN.test(value) || /url/i.test(value)) bad(`${property} is not a plain value`);
      } else if (!(token in SEM) && !(token in COMP) && !token.startsWith('ak-in-')) bad(`unknown property "${property}"`);
      else if (!list.every((s) => bound.get(placeOf(condition, s))?.get(property)?.has(value))) bad(`${property}: a theme changes the colour steps, not what a colour name points at`);
    }
  }
  // contrast of the colour steps that this sheet states, in all four modes
  const prims = { ...PRIMS, ...palette }, tag = `[${name}] `;
  return [...fails, ...runContrast(prims, tag).fails, ...runViz(prims, tag).fails, ...componentContrast(prims, tag)];
}

// place → name → the values that the build writes there
type Bound = Map<string, Map<string, Set<string>>>;

/** All themes: the list in the source, then every file of the folder. written = the style sheets that the build made from the list. */
export function themeProblems(themes: Record<string, Theme>, folder: Record<string, string>, written: string[]): string[] {
  const bound: Bound = new Map();
  for (const css of written) for (const { condition, selector, body } of rulesOf(css, () => {})) for (const s of selectorsOf(selector)) {
    const place = placeOf(condition, s), names = bound.get(place) ?? new Map<string, Set<string>>();
    bound.set(place, names);
    for (const [k, v] of declarations(body)) names.set(k, (names.get(k) ?? new Set<string>()).add(v));
  }
  return [...Object.entries(themes).flatMap(([name, t]) => themeShapeProblems(name, t)), ...Object.entries(folder).flatMap(([file, css]) => themeCssProblems(file, css, bound))];
}
