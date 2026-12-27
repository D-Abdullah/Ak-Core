// AK Default — verification: the written exports against the tokens, in every mode and density (2.0, T0.9; F5: PRB-DS-214, 234). The files are read back from the disk,
// so a fault anywhere in the generator is seen; what the tokens say comes from the model only. A new mode or density is compared without an edit here.
import type { FontList } from './fonts.ts';
import { cssRules, rootValues, type Page } from './check-css.ts';
import { mapValueProblem } from './checks.ts';
import type { Density, Mode } from './model.ts';

/** What the tokens say: name → value, for one mode and density. */
export type Truth = (mode: Mode, density: Density) => Map<string, string>;
type Tree = { [k: string]: any };
const norm = (v: unknown) => String(v).replace(/\s+/g, ' ').replace(/ ?, ?/g, ',').trim().toLowerCase();
// the first differences of one file in one state; the rest as a number, because one wrong block changes hundreds of values
const report = (at: string, bad: string[]) => (bad.length > 4 ? [...bad.slice(0, 4), `and ${bad.length - 4} more`] : bad).map((x) => `${at}: ${x}`);
export const differences = (want: Map<string, string>, get: (name: string) => unknown) => [...want].flatMap(([n, v]) => { const got = get(n); return got !== undefined && norm(got) === norm(v) ? [] : [`${n} is ${got ?? 'not set'}, the tokens say ${v}`]; });

// The pages of a product: every mode with every density, and what <html> gets from the platform and from the settings of the system.
const pages = (modes: readonly Mode[], densities: readonly Density[]): { what: string; page: Page; mode: Mode; density: Density }[] => { const dark = { 'prefers-color-scheme': 'dark' }, more = { 'prefers-contrast': 'more' }; return [
  ...modes.flatMap((mode) => densities.map((density) => ({ what: `${mode}, ${density}`, page: { attrs: { 'data-theme': mode, 'data-ak-density': density } }, mode, density }))),
  { what: 'no setting', page: {}, mode: 'light', density: 'default' }, { what: 'system dark', page: { media: dark }, mode: 'dark', density: 'default' },
  { what: 'system contrast', page: { media: more }, mode: 'hc', density: 'default' }, { what: 'system dark and contrast', page: { media: { ...dark, ...more } }, mode: 'hc-dark', density: 'default' },
  { what: 'Web, system dark', page: { attrs: { 'data-ak-platform': 'web' }, media: dark }, mode: 'light', density: 'default' }, { what: 'Web on a phone', page: { attrs: { 'data-ak-platform': 'web' }, width: 390 }, mode: 'light', density: 'touch' },
  { what: 'Admin', page: { attrs: { 'data-ak-platform': 'admin' } }, mode: 'light', density: 'compact' }, { what: 'APP with compact', page: { attrs: { 'data-ak-platform': 'app', 'data-ak-density': 'compact' } }, mode: 'light', density: 'touch' }]; };

/** One style sheet (or several that a page loads together) on all these pages. system = false: a sheet that does not follow the settings of the system. */
export function cssProblems(file: string, css: string, truth: Truth, modes: readonly Mode[], densities: readonly Density[], attrs: Record<string, string> = {}, system = true): string[] {
  const read = cssRules(css);
  return pages(modes, densities).filter((p) => system || !p.page.media).flatMap(({ what, page, mode, density }) => { const value = rootValues(read, { ...page, attrs: { ...page.attrs, ...attrs } }); return report(`${file} (${what})`, differences(truth(mode, density), (n) => value(`--${n}`))); });
}
/** Every ts_key of the rows that the object holds another value for than the CSS. */
function tsDifferences(rows: { name: string; path: string; field: string; key: string; hasVar: boolean }[], theme: Tree, own: Map<string, string>, mode: Mode, density: Density): string[] {
  return rows.filter((r) => r.hasVar && r.key).flatMap((r) => { const v = own.get(`--${r.name}`) ?? '';
      const got = [...r.key.replace('[mode]', `['${mode}']`).replace('[density]', `['${density}']`).matchAll(/\['([^']+)'\]|([A-Za-z_$][\w$]*)/g)].reduce<any>((o, m) => o?.[m[1] ?? m[2]], theme);
      const same = typeof got === 'number' ? /^-?[\d.]+(px|ms)?$/.test(v) && parseFloat(v) === got : typeof got === 'object' && got ? norm(`${got.value}${got.unit}`) === norm(v) : norm(got) === norm(r.name.startsWith('font-') ? v.split(',')[0].replace(/"/g, '') : v);
      return same ? [] : [`${r.key} is ${JSON.stringify(got)}, but --${r.name} is ${v || 'not set'}`]; });
}
/** The DTCG sets and the Expo theme against the CSS of the same mode and density, row by row of token-map.csv. */
export function mapProblems(rows: { name: string; path: string; field: string; key: string; hasVar: boolean }[], css: string, sets: { base: Tree; modes: Record<string, Tree>; densities: Record<string, Tree> }, theme: Tree, modes: readonly Mode[], densities: readonly Density[]): string[] {
  const read = cssRules(css), out: string[] = [];
  for (const mode of modes) for (const density of densities) {
    const value = rootValues(read, { attrs: { 'data-theme': mode, 'data-ak-density': density } }), own = new Map(rows.flatMap((r) => { const v = r.hasVar ? value(`--${r.name}`) : undefined; return v === undefined ? [] : [[`--${r.name}`, v] as [string, string]]; })), all = [sets.base, sets.modes[mode] ?? {}, sets.densities[density] ?? {}];
    out.push(...report(`exports/dtcg (${mode}, ${density})`, rows.filter((r) => r.hasVar).flatMap((r) => mapValueProblem(`--${r.name}`, r.path, r.field, all, own) ?? [])));
    out.push(...report(`exports/expo/theme.ts (${mode}, ${density})`, tsDifferences(rows, theme, own, mode, density)));
  }
  return out;
}
/**
 * The brand files of Expo against the CSS of the same brand, in every mode: one file for each theme and no other, and in it the colours, radius,
 * spacing and fonts that a page of the brand gets. A group that a brand file leaves out is that of the theme, and is compared as such.
 * css: the style sheet of AK Default; brandSheets: the sheet of each theme by name; brands: the modules of exports/expo/brands by file name.
 */
export function expoBrandProblems(rows: { name: string; path: string; field: string; key: string; hasVar: boolean }[], css: string, theme: Tree, brandSheets: Record<string, string>, brands: Record<string, Tree>, modes: readonly Mode[]): string[] {
  const at = (n: string) => `exports/expo/brands/${n}.ts`;
  const out = Object.keys(brands).filter((n) => !(n in brandSheets)).map((n) => `${at(n)}: no theme has this name, delete the file`);
  const shared = rows.filter((r) => r.hasVar && /^(colors|radius|space|fontFamilies)\b/.test(r.key));
  for (const [name, sheet] of Object.entries(brandSheets)) {
    const brand = brands[name];
    if (!brand) { out.push(`${at(name)}: missing`); continue; }
    const read = cssRules(`${css}\n${sheet}`), all = { ...theme, ...brand };
    for (const mode of modes) {
      const value = rootValues(read, { attrs: { 'data-theme': mode, 'data-ak-brand': name } });
      const own = new Map(shared.flatMap((r) => { const v = value(`--${r.name}`); return v === undefined ? [] : [[`--${r.name}`, v]] as [string, string][]; }));
      const bad = tsDifferences(shared.filter((r) => !r.key.startsWith('fontFamilies')), all, own, mode, 'default');
      // a brand file replaces a whole group, so what it leaves out of one is gone; the loops below only see what is there
      for (const k of ['fontFamilies', 'fontFamiliesAr', 'type']) bad.push(...Object.keys(theme[k]).filter((f) => !(f in all[k])).map((f) => `${k}.${f} is missing`));
      for (const [k, i] of [['fontFamilies', 0], ['fontFamiliesAr', 1]] as const) for (const [f, got] of Object.entries(all[k] as Tree)) {
        const want = familiesOf(value(`--font-${f}`) ?? '')[f === 'mono' ? 0 : i];
        if (got !== want) bad.push(`${k}.${f} is ${got}, but --font-${f} gives ${want}`);
      }
      for (const [style, { fontWeight }] of Object.entries(all.type as Tree)) {
        const kebab = style.replace(/Ar$/, '').replace(/([a-z])([A-Z0-9])/g, '$1-$2').toLowerCase();
        const want = value(`--type-${kebab}-weight${style.endsWith('Ar') ? '-ar' : ''}`);
        if (want !== undefined && norm(want) !== norm(fontWeight)) bad.push(`type.${style}.fontWeight is ${fontWeight}, but the CSS gives ${want}`);
      }
      const level = /data-ak-motion="(\w+)"/.exec(sheet)?.[1], wanted = level === 'quiet' ? 'quiet' : 'standard';
      if (brand.motionLevel !== wanted) bad.push(`motionLevel is ${brand.motionLevel}, the brand says ${level}`);
      out.push(...report(`${at(name)} (${mode})`, bad));
    }
  }
  return out;
}
/** tokens.json (the list of the design-system page) and the table of prompt-digest.txt. */
export function listProblems(tokens: Tree, digest: string, truth: Truth, modes: readonly Mode[], densities: readonly Density[], colours: string[]): string[] {
  const out: string[] = [], ids = tokens.color.themes.map((t: Tree) => t.id), byName = new Map<string, Tree>([...tokens.color.tokens, ...tokens.shadow.tokens, ...tokens.density.tokens].map((t: Tree) => [t.name, t]));
  if (ids.join() !== modes.join()) out.push(`tokens.json: the themes are ${ids.join(', ')}, the modes ${modes.join(', ')}`);
  const table = digest.split('\n').filter((l) => /^\| (Variable|`--)/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim().replace(/^`(.*)`$/, '$1')));
  for (const m of modes) { const value = (n: string, depth = 0): string | undefined => { const v = byName.get(n)?.value, s = typeof v === 'object' ? v[m] : v, ref = /^\{(.+)\}$/.exec(s ?? '')?.[1]; return ref && depth < 16 ? value(ref, depth + 1) : s; };
    const want = truth(m, densities[0]); report(`tokens.json (${m})`, differences(new Map([...want].filter(([n]) => byName.has(n))), value)).forEach((x) => out.push(x));
    const at = table[0]?.indexOf(m) ?? -1, cell = new Map(table.slice(1).map((r) => [r[0], at < 1 ? undefined : r[at]])); out.push(...report(`exports/prompt-digest.txt (${m})`, differences(new Map(colours.map((n) => [n, want.get(n)!])), (n) => cell.get(`--${n}`)))); }
  for (const d of densities) out.push(...report(`tokens.json (${d})`, differences(new Map([...truth(modes[0], d)].filter(([n]) => byName.has(`${n}-${d}`))), (n) => byName.get(`${n}-${d}`)!.value)));
  return out;
}

// ───────────────────────── fonts (F7): a font of the tokens cannot be missing among the shipped files
export type Face = { family: string; weights: string[]; axes: string[] };
/** "IBM Plex Sans 400/500" and "Fraunces (variable opsz 9–144, wght 300–700)" of FONT_SETS. */
export function fontFaces(set: string[]): Face[] {
  return set.map((s) => { const fixed = /^(.+?) (\d+(?:\/\d+)*)$/.exec(s), variable = /^(.+?) \(variable (.+)\)$/.exec(s), axes = variable?.[2].split(', ').map((a) => a.split(' ')) ?? [], range = axes.find(([a]) => a === 'wght')?.[1].split('–');
    if (fixed) return { family: fixed[1], weights: fixed[2].split('/'), axes: [] }; if (variable && range?.length === 2) return { family: variable[1], weights: [range.join(' ')], axes: axes.map(([a]) => a) };
    throw new Error(`FONT_SETS: "${s}" cannot be read (write "Family 400/500" or "Family (variable opsz 9–144, wght 300–700)")`); });
}
export const familiesOf = (stack: string) => stack.split(',').map((x) => x.trim().replace(/"/g, ''));
/** sets.web and sets.admin are drawn with the web files of exports/fonts/fonts.json, sets.app with its app files; every web file belongs to a face of sets.web. */
export function fontProblems(stacks: Record<string, string>, sets: Record<string, string[]>, list: FontList): string[] {
  const fails: string[] = [], web = fontFaces(sets.web), named = new Set(Object.values(stacks).flatMap(familiesOf));
  const covers = (have: string, want: string) => { const [a, b = a] = have.split(' ').map(Number), [c, d = c] = want.split(' ').map(Number); return a <= c && b >= d; };
  // the first family of a stack is its Latin face, the second its Arabic one; what follows is the system's
  for (const [k, v] of Object.entries(stacks)) for (const f of familiesOf(v).slice(0, 2)) if (!web.some((x) => x.family === f)) fails.push(`source/tokens/type.ts: ${f} is one of the two first families of font-${k}, but it is not in FONT_SETS.web`);
  for (const f of web) if (!named.has(f.family)) fails.push(`source/tokens/type.ts: ${f.family} is in FONT_SETS.web, but no font family uses it`);
  for (const [k, set] of Object.entries(sets)) { const use = k === 'app' ? 'app' : 'web', own = fontFaces(set), files = list.families.flatMap((f) => f.files.filter((x) => x.for === use).map((x) => ({ family: f.family, file: x.file, weight: x.weight })));
    for (const f of own) for (const wt of f.weights) { if (!files.some((x) => x.family === f.family && covers(x.weight, wt))) fails.push(`exports/fonts/fonts.json: no ${use} file for ${f.family} ${wt} of FONT_SETS.${k}`);
      if (k !== 'web' && !web.some((x) => x.family === f.family && x.weights.some((y) => covers(y, wt)))) fails.push(`source/tokens/type.ts: ${f.family} ${wt} of FONT_SETS.${k} is not in FONT_SETS.web`); }
    if (k !== 'admin') for (const x of files) if (!own.some((f) => f.family === x.family && f.weights.some((wt) => covers(x.weight, wt)))) fails.push(`exports/fonts/fonts.json: ${x.file} (${x.family} ${x.weight}) is not in FONT_SETS.${k}`); }
  return fails;
}
