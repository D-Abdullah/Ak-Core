// AK Default — build. Run from the system folder: `node source/build.ts` (Node ≥ 22.18; no dependencies).
// Fails (exit 1) on: any contrast pair, any CVD separation, any tier violation, any raw value in hand-written CSS.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { MEDIA_QUERY } from './media-grammar.ts';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as M from './model.ts';
import { cssProblems, mapProblems, listProblems, fontProblems, familiesOf, type Truth, expoBrandProblems } from './check-exports.ts';
import { fontFaceCss, fontFileProblems, outsideRequests, type FontList } from './fonts.ts';
import * as THEME_FILE from './tokens/theme.ts'; // read whole: model.ts names its exports one by one, so a new theme could be left out there
import { RAMPS, isHC, isDark, readRgba, resolve, runContrast, runViz, runTiers, componentContrast, cssPairProblems, cardCss, focusRulesDraw, releaseStatusProblems, readSettings, type ProjectSettings, glossaryProblems, resolverProblems, mapValueProblem, themeCoverage, lintCss, domainMatcher, contrastCoverage, CONTRAST_EXEMPT, bannedCopy, copyGate, drawsOutline, drawsShadow, shadowLayers, dtcgProblems, mapRowProblem, tsMember, tsKeyProblem, cardSources, inventoryProblems, versionProblems, sampleProblems } from './checks.ts';
import * as I from './icons.ts';
import { illustration, illustrationProblems } from './illustrations.ts';
import { themeProblems } from './theme-check.ts';
import { INVENTORY, APPROVED_COMPONENTS } from './inventory.ts';
import { DOCS, FC, FC_DEFAULT } from './docs.ts';
import { CSS_ORDER, BASE_CSS } from './css/order.ts';
import { levelVars, reducedVars, motionProblems, signatureProblems } from './check-motion.ts';
import { reviewNoteProblems, devWordingProblems } from './check-shipped.ts';
import { aliasReadProblems, renamedTokenProblems } from './check-aliases.ts';
import { approvalRecordProblems, approvedListProblems } from './check-approval.ts';
import { emailFiles } from './email.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = dirname(HERE);
const MODES = M.MODES;
// Every fact of one project (names, currency, locales, words), read once and before anything is written; checks.ts says what each key means
const SET = ((): ProjectSettings => { try { return readSettings(join(HERE, 'project-settings.json')); } catch (e) { console.error(`BUILD FAILED (1)\n${(e as Error).message}`); process.exit(1); } })();
const NAME = SET.productName, { arabic: AR, english: EN } = SET.locales;
// the tags that format the samples; Arabic shows Western digits
const LOC = { ar: `${AR}-u-nu-latn`, en: EN };
// the sign that Intl shows for the currency ("¤" for XXX), for the texts that name it
const CURRENCY_SIGN = new Intl.NumberFormat('en-GB', { style: 'currency', currency: SET.currency }).formatToParts(1).find((p) => p.type === 'currency')!.value;
// The status as the generated files say it. RELEASE_STATUS has one text for every version that waits; with -dev nothing is offered for release yet
const DEV = M.VERSION.includes('-dev'), STATUS = DEV ? M.RELEASE_STATUS.replace('release candidate', 'in development') : M.RELEASE_STATUS;
const w = (p: string, s: string) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };
const J = (o: unknown) => JSON.stringify(o, null, 1);
const out = (p: string) => readFileSync(join(OUT, p), 'utf8');
// 'hc-dark' → 'High contrast dark' and 'HC dark'
const modeName = (m: string) => { const s = m.replace(/^hc\b/, 'high contrast').replace('-', ' '); return s[0].toUpperCase() + s.slice(1); }, modeShort = (m: string) => modeName(m).replace('High contrast', 'HC');

// ───────────────────────── component CSS: the files of source/css/, joined in the order of css/order.ts. The folder and the list must name the same files; checked before anything is written
const CSS_PARTS = (() => {
  const parts = CSS_ORDER.map(([f]) => f), listed = [...BASE_CSS, ...parts], there = readdirSync(join(HERE, 'css')).filter((f) => f !== 'order.ts');
  const bad = [...listed.filter((f, i) => listed.indexOf(f) !== i).map((f) => `${f} is listed twice in css/order.ts`), ...listed.filter((f) => !there.includes(f)).map((f) => `${f} is listed in css/order.ts but does not exist`),
    ...there.filter((f) => !listed.includes(f)).map((f) => `${f} is not listed in css/order.ts`)];
  if (bad.length) { console.error(`BUILD FAILED (${bad.length})\n` + bad.map((b) => `source/css/${b}`).join('\n')); process.exit(1); }
  return parts.map((f) => ({ f, css: readFileSync(join(HERE, 'css', f), 'utf8') }));
})();
// a line of the joined text ("source/css:955") → its file and line
const cssPlace = (msg: string) => msg.replace(/^source\/css:(\d+)/, (all, n) => { let line = +n; for (const p of CSS_PARTS) { const len = p.css.split('\n').length - 1; if (line <= len) return `source/css/${p.f}:${line}`; line -= len; } return all; });

// ───────────────────────── checks first (fail fast)
const contrast = runContrast(), viz = runViz(), tiers = runTiers(), compFails = componentContrast();
const coverageFails = contrastCoverage(Object.keys(M.SEM).filter((k) => k.startsWith('color-'))); // content round 2 (Codex P1-01)
const lintFails: string[] = [];
// every template, also one that was never built (1.0.1), and every card; a card without a source fails
const TEMPLATES = readdirSync(join(HERE, 'previews')).filter((f) => f.endsWith('.html.tpl')).map((f) => f.replace('.html.tpl', '')).sort();
const CARD_SOURCES = cardSources(TEMPLATES, readdirSync(join(OUT, 'components')).filter((c) => existsSync(join(OUT, 'components', c, 'preview.html'))));
lintFails.push(...CARD_SOURCES.fails, ...inventoryProblems(INVENTORY.map((r) => r.name), TEMPLATES, Object.keys(DOCS)));
// a card twice in one guideline file: the object would silently keep the last one (docs.ts refuses a card in two files)
for (const f of readdirSync(join(HERE, 'docs'))) { const cards = [...readFileSync(join(HERE, 'docs', f), 'utf8').matchAll(/^  (\w+): \{/gm)].map((m) => m[1]); for (const c of cards.filter((x, i) => cards.indexOf(x) !== i)) lintFails.push(`source/docs/${f}: ${c} is defined twice`); }
for (const name of CARD_SOURCES.lint) {
  // round 4 (T-11c/d): lint the template source when there is one (not last build's output), including inline style attributes
  const f = join(OUT, 'components', name, 'preview.html'), tpl = join(HERE, 'previews', `${name}.html.tpl`);
  const html = readFileSync(existsSync(tpl) ? tpl : f, 'utf8');
  const card = cardCss(`components/${name}/preview.html`, html); // every <style …> form; an inline style attribute in any form fails (1.0.1)
  lintFails.push(...card.fails, ...lintCss(`components/${name}/preview.html`, card.css));
}

// ───────────────────────── DTCG path mapping (flat name → path); CSS var = "--" + path.join("-")
const COMPOUND = new Set(['surface-raised', 'surface-sunken', 'on-accent', 'on-fill', 'subtle-border', 'link-hover', 'bg-hover', 'bg-active',
  'border-hover', 'border-focus', 'border-invalid', 'control-hover', 'ring-inner', 'padding-inline', 'prose-ar', 'disabled-media', 'focus-ring',
  ...Object.keys(M.PRIMS).flatMap((k) => /^palette-(\w+-dark)-\d+$/.exec(k)?.[1] ?? []), ...M.TYPE.map((t) => t[0]).filter((t) => t.includes('-'))]);
export function dpath(name: string) {
  const seg = name.split('-'), out: string[] = [];
  for (let i = 0; i < seg.length; i++) {
    const pair = `${seg[i]}-${seg[i + 1]}`;
    if (i + 1 < seg.length && COMPOUND.has(pair) && !(seg[0] === 'color' && i === 1)) { out.push(pair); i++; } else out.push(seg[i]);
  }
  return out;
}
const camel = (s: string) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

// ───────────────────────── springs → CSS linear() approximation (critically damped, ζ = 1)
function spring(k: number, m: number) {
  const wv = Math.sqrt(k / m), damping = 2 * Math.sqrt(k * m);
  let T = 0; while (1 - (1 - (1 + wv * T) * Math.exp(-wv * T)) > 0.001) T += 0.001; // settle to 99.9%
  const pts = [0.06, 0.12, 0.2, 0.3, 0.42, 0.56, 0.72].map((f) => { const t = f * T; return `${(1 - (1 + wv * t) * Math.exp(-wv * t)).toFixed(3)} ${Math.round(f * 100)}%`; });
  return { linear: `linear(0, ${pts.join(', ')}, 1)`, ms: Math.round(T * 1000), damping: +damping.toFixed(2) };
}
const SPR = M.SPRINGS.map(([name, k, m, u]) => ({ name, k, m, u, ...spring(k, m) }));

// ───────────────────────── tokens.json (artifact list shape; 4 themes)
const primNote = (name: string, p: M.Prim) => `Primitive (${p.note}). OKLCH(${p.lch.join(' ')}). Never referenced by components — use a color-* semantic token.`;
const colors: any[] = [];
for (const [k, p] of Object.entries(M.PRIMS)) colors.push({ name: k, value: p.hex, usage: primNote(k, p) });
for (const [k, v] of Object.entries(M.ALPHA)) colors.push({ name: k, value: v, usage: 'Primitive alpha (scrim/transparent).' });
for (const [k, s] of Object.entries(M.SEM)) colors.push({ name: k, value: Object.fromEntries(MODES.map((m) => [m, `{${s[m]}}`])), usage: s.usage });
for (const [k, [ref, u]] of Object.entries(M.COMP)) colors.push({ name: k, value: Object.fromEntries(MODES.map((m) => [m, `{${ref}}`])), usage: `Component token. ${u}` });
const tl = (rows: M.Row[]) => rows.map(([name, value, usage, al]) => ({ name, value, usage: al ? `${usage} (= ${al})` : usage }));
const spacing = [
  ...M.SPACE_SCALE.map((v) => ({ name: `space-${v}`, value: `${v}px`, usage: `Primitive space step (${v}px, 4px grid${v === 2 ? '; optical nudges only' : ''}). Use inset/stack/inline aliases.` })),
  ...Object.entries(M.SPACE_SEM).map(([name, [v, u]]) => ({ name, value: `${v}px`, usage: `${u} (= space-${v})` })),
];
const fluid = M.TYPE.flatMap(([nm, , mn, mx, , , , ar]) => [
  { name: `font-size-${nm}`, value: M.clamp(mn, mx), usage: `Fluid ${nm} on Web (${mn}px @360 → ${mx}px @1440).` },
  { name: `font-size-${nm}-ar`, value: M.clamp(ar[0], ar[1]), usage: `Fluid ${nm} in Arabic (${ar[0]} → ${ar[1]}px).` },
]);
const SAMPLE_EN: Record<string, string> = { display: 'Quiet confidence, precisely set', heading: 'Quarterly request overview', body: 'Every state is designed: default, hover, focus, loading, empty, error.', caption: 'Updated 4 Dec 2026, 2:05 PM', label: 'Email address', overline: '01 — Principles', mono: 'INV-2026-000481 · 3f9c2a7' };
const SAMPLE_AR: Record<string, string> = { display: 'ثقة هادئة ودقة في التفاصيل', heading: 'نظرة عامة على طلبات الربع', body: 'كل حالة مصممة: الافتراضية، والتمرير، والتركيز، والتحميل، والفراغ، والخطأ.', caption: 'آخر تحديث 4 ديسمبر 2026، 2:05 م', label: 'البريد الإلكتروني', overline: '01 — المبادئ', mono: 'INV-2026-000481 · 3f9c2a7' };
const samp = (nm: string, d: Record<string, string>) => d[Object.keys(d).find((k) => nm.startsWith(k))!];
const GROUPS: [string, string[]][] = [['Display', ['display-2xl', 'display-xl', 'display-lg']], ['Headings', ['heading-xl', 'heading-lg', 'heading-md', 'heading-sm']], ['Body', ['body-lg', 'body-md', 'body-sm']], ['UI & data', ['caption', 'label', 'overline', 'mono-md']]];
const TM = Object.fromEntries(M.TYPE.map((t) => [t[0], t]));
const typeGroups = GROUPS.flatMap(([g, names]) => (['Latin', 'Arabic'] as const).map((script) => {
  const styles = names.map((nm) => {
    const [, fam, , mx, wt, lh, tr, ar, usage] = TM[nm];
    if (script === 'Latin') return { name: nm, family: fam, fontSize: `${mx}px`, lineHeight: lh, fontWeight: wt, ...(tr ? { letterSpacing: `${tr}em` } : {}), usage: `${usage} Web: var(--font-size-${nm}).`, sample: samp(nm, SAMPLE_EN) };
    return { name: `${nm}-ar`, family: fam, fontSize: `${ar[1]}px`, lineHeight: ar[3], fontWeight: ar[2], usage: `Arabic counterpart of ${nm} (applied automatically under :lang(ar)). Never letter-spaced, never synthetic bold.`, sample: samp(nm, SAMPLE_AR) };
  });
  return { name: `${g} — ${script}`, family: styles[0].family, styles };
}));
const easing = [...tl(M.EASING), ...SPR.map((s) => ({ name: `easing-${s.name}`, value: s.linear, usage: `${s.u} Critically damped spring (k ${s.k}, m ${s.m}, c ${s.damping}; zero overshoot) as linear(); pair with duration-${s.name}.` }))];
const duration = [...tl(M.DURATION), ...SPR.map((s) => ({ name: `duration-${s.name}`, value: `${s.ms}ms`, usage: `Settle time (99.9%) of ${s.name}.` }))];
const density = Object.entries(M.DENSITY).flatMap(([k, v]) => M.DENSITIES.map((d) => ({ name: `${k}-${d}`, value: v[d], usage: `${v.usage} Density ${d} (${d === 'compact' ? 'Admin' : d === 'default' ? 'Web' : 'APP + mobile Web'}). Consume var(--${k}).` })));
const tokens = {
  name: NAME, version: 1,
  meta: { semver: M.VERSION, status: `${M.VERSION} — ${STATUS}`, source: 'source/model.ts (generated by source/build.ts)' },
  color: { themes: MODES.map((id) => ({ id, name: modeName(id) })), tokens: colors },
  type: { fonts: [], families: M.FAMILIES_CSS, groups: typeGroups },
  spacing: { tokens: spacing },
  radius: { tokens: tl(M.RADIUS) },
  shadow: { note: 'Light: layered ambient + key tinted from palette-neutral-12. Dark: lightness + inner top highlight. HC modes: none (borders instead).', tokens: Object.entries(M.SHADOW).map(([name, s]) => ({ name, value: Object.fromEntries(MODES.map((m) => [m, s[m]])), usage: s.aliasOf ? `${s.usage} (= ${s.aliasOf})` : s.usage })) },
  size: { tokens: tl(M.SIZE) },
  border: { tokens: tl(M.BORDER) },
  opacity: { tokens: tl(M.OPACITY) },
  chart: { note: 'Shapes of every chart. The colours are color-dataviz-*.', tokens: tl(M.CHART) },
  text: { note: 'Font weights and line heights used by component CSS (audit 2, T-07). Type styles keep their own composite values.', tokens: tl(M.TEXT) },
  blur: { tokens: tl(M.BLUR) },
  zIndex: { tokens: tl(M.ZINDEX) },
  layout: { note: 'Breakpoints (also exported as TS constants: custom properties cannot be used in @media), containers, grid, fluid section spacing.', tokens: [...tl(M.LAYOUT), ...M.SECTION_SPACE.map(([n, a, b, u]) => ({ name: n, value: M.clamp(a, b), usage: `${u} (${a}px @360 → ${b}px @1440).` }))] },
  duration: { note: 'Under prefers-reduced-motion, movement durations become 0ms; opacity fades keep duration-fast.', tokens: duration },
  distance: { note: 'How far something moves when it enters. 0 under prefers-reduced-motion.', tokens: tl(M.DISTANCE) },
  easing: { note: 'Calm-precise: decelerating enters, quicker exits, springs critically damped (no overshoot).', tokens: easing },
  fluidType: { note: 'Fluid font sizes for Web (360 → 1440). APP and Admin use fixed style sizes.', tokens: fluid },
  density: { note: 'Three densities (DS-11). The page lists each value; code consumes one variable per row, switched by data-ak-density or data-ak-platform.', tokens: density },
};
w('tokens.json', J(tokens));

// ───────────────────────── tokens.css (the page's compiled layout)
const val = (v: string) => (/^\{(.+)\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);
function themeBlock(m: M.Mode, withPrims: boolean) {
  const L: string[] = [];
  if (withPrims) { for (const [k, p] of Object.entries(M.PRIMS)) L.push(`  --${k}: ${p.hex};`); for (const [k, v] of Object.entries(M.ALPHA)) L.push(`  --${k}: ${v};`); }
  for (const [k, s] of Object.entries(M.SEM)) L.push(`  --${k}: var(--${s[m]});`);
  for (const [k, [ref]] of Object.entries(M.COMP)) L.push(`  --${k}: var(--${ref});`);
  for (const [k, s] of Object.entries(M.SHADOW)) L.push(`  --${k}: ${s[m]};`);
  return L.join('\n');
}
const rootOther: string[] = [];
const ALIAS: Record<string, string> = Object.fromEntries([...M.DURATION, ...M.DISTANCE, ...M.EASING, ...M.CHART].filter((r) => r[3]).map((r) => [r[0], r[3] as string]));
for (const fam of ['spacing', 'radius', 'size', 'border', 'opacity', 'text', 'blur', 'zIndex', 'layout', 'duration', 'distance', 'easing', 'fluidType', 'density', 'chart'] as const)
  for (const t of (tokens as any)[fam].tokens) rootOther.push(`  --${t.name}: ${ALIAS[t.name] ? `var(--${ALIAS[t.name]})` : t.value};`); // semantic motion tokens alias their primitives (audit 2, T-06)
for (const [k, v] of Object.entries(M.FAMILIES_CSS)) rootOther.push(`  --font-${k}: ${v};`);
// Type-style tokens (round 3, T-08): every type class reads --type-<style>-* tokens; weights alias the --font-weight-* scale
const WMAP: Record<number, string> = { 380: 'display', 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };
const wRef = (w: number) => { if (!WMAP[w]) throw new Error(`type weight ${w} is not on the --font-weight-* scale`); return `var(--font-weight-${WMAP[w]})`; };
for (const [nm, , , mx, wt, lh, tr, ar] of M.TYPE) {
  rootOther.push(`  --type-${nm}-size: ${mx}px;`, `  --type-${nm}-line-height: ${lh};`, `  --type-${nm}-weight: ${wRef(wt)};`, `  --type-${nm}-tracking: ${tr ? `${tr}em` : '0'};`,
    `  --type-${nm}-size-ar: ${ar[1]}px;`, `  --type-${nm}-line-height-ar: ${ar[3]};`, `  --type-${nm}-weight-ar: ${wRef(ar[2])};`);
}
const typeVar = (nm: string) => { const base = nm.replace(/-ar$/, ''); const sfx = nm.endsWith('-ar') ? '-ar' : '';
  return `font-size: var(--type-${base}-size${sfx}); line-height: var(--type-${base}-line-height${sfx}); font-weight: var(--type-${base}-weight${sfx});${sfx ? '' : ` letter-spacing: var(--type-${base}-tracking);`}`; };
const typeClasses = typeGroups.flatMap((g) => g.styles.map((s: any) => `.${s.name} { font-family: var(--font-${s.family}); ${typeVar(s.name)} }`));
const prefTokens = (lightDark: boolean) => `${M.textSizeCss(M.TYPE, M.clamp, M.DENSITY['density-text-body'])}\n${M.contrastCss(M.SEM, M.SHADOW, lightDark)}`; // the visitor's choices that change token values
const PREF_TOKENS = prefTokens(false);
const TOKENS_CSS = `:root, [data-theme="light"] {\n${themeBlock('light', true)}\n}\n` +
  MODES.slice(1).map((m) => `[data-theme="${m}"] {\n${themeBlock(m, false)}\n}\n`).join('') +
  `:root {\n${rootOther.join('\n')}\n}\n${PREF_TOKENS}\n${typeClasses.join('\n')}\n`;
w('tokens.css', `/* ${NAME} — generated from tokens.json. Layered so that ak.base overrides (reduced motion, forced colors, Arabic type) win. */\n@layer ak.tokens, ak.base, ak.components, ak.preview;\n@layer ak.tokens {\n${TOKENS_CSS}\n}\n`);

// ───────────────────────── base layer (shared by previews and the export)
const densityVars = (d: M.Density) => Object.keys(M.DENSITY).map((k) => `--${k}: var(--${k}-${d});`).join(' '); // reads the per-density tokens (audit T-16)
// 1.0.1: the language of the styled element counts, not of an ancestor (:lang() is inherited), so an English part of an Arabic page keeps the Latin metrics
const arRules = M.TYPE.map(([nm, , , , , , , ar]) => `.${nm}:lang(ar) { font-size: var(--type-${nm}-size-ar); line-height: var(--type-${nm}-line-height-ar); font-weight: var(--type-${nm}-weight-ar); letter-spacing: 0; text-transform: none; }`);
const fluidRules = M.TYPE.flatMap(([nm]) => [`[data-ak-platform="web"] .${nm} { font-size: var(--font-size-${nm}); }`, `[data-ak-platform="web"] .${nm}:lang(ar) { font-size: var(--font-size-${nm}-ar); }`]);
// Density (DS-11; D-10 round-3 review fixes, DT3-02 owner rule): APP is always touch density (48 px controls), whatever data-ak-density says, on the
// APP element and inside it. On Web and Admin an explicit data-ak-density wins; without one the platform default applies (Admin compact,
// Web default) and both take touch density below 768 px (mobile Web). The QA runner asserts the computed density for every platform × density.
// A light or dark area inside high contrast (1.0.1). Only there must it state its values again; everywhere else an override on :root reaches it
const LIGHT_DARK = ':is([data-theme="light"], [data-theme="dark"])', IN_HC = `:is([data-theme="hc"], [data-theme="hc-dark"]) ${LIGHT_DARK}`;
const MOTION_BASE = readFileSync(join(HERE, 'css', 'motion-base.css'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\n/, '').replace(/\{motion-(\w+)\}/g, (_, l) => (l === 'reduced' ? reducedVars() : levelVars(l)));
const PREF_BASE = readFileSync(join(HERE, 'css', 'preferences-base.css'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\n/, '')
  .replace('{motion-reduced}', reducedVars);
const BASE = `/* ── density: APP is always touch; on Web and Admin data-ak-density wins, else the platform default ── */
:root { ${densityVars('default')} }
[data-ak-platform="admin"], [data-ak-density="compact"] { ${densityVars('compact')} }
[data-ak-density="touch"] { ${densityVars('touch')} }
@media (max-width: 767px) { :is([data-ak-platform="web"], [data-ak-platform="admin"]):not([data-ak-density]) { ${densityVars('touch')} } }
[data-ak-density="default"] { ${densityVars('default')} }
[data-ak-platform="app"], [data-ak-platform="app"] [data-ak-density], [data-ak-platform="app"][data-ak-density] { ${densityVars('touch')} }
/* ── modes ── */
[data-theme="light"], [data-theme="hc"] { color-scheme: light; }
[data-theme="dark"], [data-theme="hc-dark"] { color-scheme: dark; }
${IN_HC} { --border-width-control: ${M.BORDER.find((r) => r[0] === 'border-width-control')![1]}; } /* 1.0.1: a high-contrast area would pass its width on */
@media (prefers-contrast: more) { :root:not([data-theme]) ${LIGHT_DARK} { --border-width-control: ${M.BORDER.find((r) => r[0] === 'border-width-control')![1]}; } }
[data-theme="hc"], [data-theme="hc-dark"] { --border-width-control: var(--border-width-strong); }
/* ── base ── */
html { color: var(--color-text-primary); background: var(--color-bg-canvas); }
${readFileSync(join(HERE, 'css', 'type.css'), 'utf8')}/* two-tone focus: inner gap + outer ring; the transparent outline becomes visible in forced-colors */
:focus-visible, [data-ak-state="focus"] { outline: var(--border-width-focus) solid transparent; outline-offset: var(--focus-ring-offset);
  box-shadow: 0 0 0 var(--focus-ring-offset) var(--color-focus-ring-inner), 0 0 0 calc(var(--focus-ring-offset) + var(--border-width-focus)) var(--color-focus-ring); }
::selection { background: var(--color-selection); color: var(--color-text-primary); }
mark { background: var(--color-highlight); color: var(--color-text-primary); padding-inline: var(--space-2); border-radius: var(--radius-xs); }
a { color: var(--color-text-link); text-decoration-line: underline; text-decoration-thickness: var(--border-width-hairline); text-underline-offset: var(--size-underline-offset); }
a:hover { color: var(--color-text-link-hover); text-decoration-thickness: var(--border-width-strong); }
.ak-ltr { direction: ltr; unicode-bidi: isolate; white-space: nowrap; }
.ak-ltr-wrap { direction: ltr; unicode-bidi: isolate; overflow-wrap: anywhere; }
.ak-rule { border: 0; border-block-start: var(--border-width-hairline) solid var(--color-border-default); margin: 0; }
.ak-marker { font-family: var(--font-text); font-variant-numeric: tabular-nums; color: var(--color-signature-text); }
/* a theme with the motif off */
[data-ak-motif="off"] :is(.ak-rule, .ak-marker) { display: none; }
/* ── user preferences ── */
/* motion level: the nearest data-ak-motion decides; Admin is always quiet, APP never expressive; reduced motion wins over all of them */
${MOTION_BASE}@media (prefers-reduced-transparency: reduce) { :root { --blur-sm: 0px; --blur-md: 0px; } }
@media (forced-colors: active) {
  :root, [data-theme] { --color-focus-ring: Highlight; --color-focus-ring-inner: Canvas; } /* 1.0.1: a nested mode states its own colours, the ring included */
  /* a child whose wrapper draws the ring (inputs in .ak-control and the palette, the card's stretched link) gets no second outline */
  :is(:focus-visible, [data-ak-state="focus"]):not(.ak-control > :is(input, textarea, select), .ak-palette__input > input, .ak-card__link) { outline: var(--border-width-focus) solid Highlight !important; outline-offset: var(--focus-ring-offset); box-shadow: none; }
  :is(.ak-control > :is(input, textarea, select), .ak-palette__input > input, .ak-card__link):focus-visible { outline: none; box-shadow: none; }
  .ak-control:is(:focus-within, [data-ak-state="focus"]) { outline: var(--border-width-focus) solid Highlight; outline-offset: var(--focus-ring-offset); }
  [data-ak-component] { forced-color-adjust: auto; }
  [data-ak-forced-color-keep] { forced-color-adjust: none; } /* data-viz swatches and brand marks only */
}
${arRules.join('\n')}
${fluidRules.join('\n')}
${PREF_BASE}`;
// The @font-face rules come from exports/fonts/fonts.json (source/fonts.ts): products find the folder at /assets/fonts/, the cards beside them
const FONT_DIR = join(OUT, 'exports', 'fonts'), FONT_LIST: FontList = JSON.parse(out('exports/fonts/fonts.json'));
const STACKS = { ...M.FAMILIES_CSS, ...Object.fromEntries(Object.entries(M.DISPLAY_STACKS).map(([k, v]) => [`display (${k})`, v])) }, TEXT_FACES = [...familiesOf(M.FAMILIES_CSS.text), ...familiesOf(M.FAMILIES_CSS.mono)];
const fontRules = (base: string) => fontFaceCss(FONT_LIST, base, FONT_LIST.families.map((f) => f.family).filter((f) => !TEXT_FACES.includes(f)), M.SIZE_ADJUST, M.FALLBACKS);
lintFails.push(...fontFileProblems(FONT_DIR, FONT_LIST), ...fontProblems(STACKS, M.FONT_SETS, FONT_LIST));
// ───────────────────────── Batch 1: component CSS, demo brand, previews, READMEs, icons
// Breakpoints in @media come from the bp-* tokens (custom properties cannot be used in media queries): {bp-md} = 768px, {bp-md-down} = 767px
const BP: Record<string, number> = Object.fromEntries(M.LAYOUT.filter((r) => r[0].startsWith('bp-')).map(([k, v]) => [k, parseFloat(v)]));
const bpSub = (css: string) => css.replace(/\{(bp-[a-z0-9]+)(-down)?\}/g, (_m, k, d) => { if (!(k in BP)) throw new Error(`unknown breakpoint ${k}`); return `${BP[k] - (d ? 1 : 0)}px`; });
const COMP_CSS_SRC = CSS_PARTS.map((p) => p.css).join('');
const COMP_CSS = bpSub(COMP_CSS_SRC);
const PV_CSS_SRC = readFileSync(join(HERE, 'preview.css'), 'utf8');
const PV_CSS = bpSub(PV_CSS_SRC);
// round 2 (D-10, Codex P2-CSS-01): the generated CSS has no placeholder left and every @media prelude is a valid query (the QA runner also
// checks in the browser that no media rule parses to "not all")
// D-10 round-3 review fixes (DT3-08): one grammar for build and runner (source/media-grammar.ts); the base layer is checked too
for (const [f, out] of [['exports/ak-components.css', COMP_CSS.replace(/\/\*[\s\S]*?\*\//g, '')], ['components/bundle.css (preview layer)', PV_CSS.replace(/\/\*[\s\S]*?\*\//g, '')], ['base layer (source/build.ts BASE)', BASE.replace(/\/\*[\s\S]*?\*\//g, '')]] as const) {
  if (/\{bp-[^}]*\}/.test(out)) lintFails.push(`${f}: unresolved {bp-*} placeholder`);
  for (const m of out.matchAll(/@media([^{]*)/g)) for (const q of m[1].split(',')) if (!MEDIA_QUERY.test(q.trim())) lintFails.push(`${f}: media query not in the checked grammar (source/media-grammar.ts): ${q.trim()}`);
}
// D-10 round-3 review fixes (Codex P2-01/P2-02): a control reset with `all: unset` loses the shared ring, so it must state its own :focus-visible
// rule and appear in a forced-colours :focus-visible rule (box-shadow rings are dropped there). Inputs whose wrapper draws the ring are listed by name.
// D-10 round-4 review fixes (DT4-04): selectors are matched whole, not as substrings: every selector list (and every :is() list) is expanded,
// and a reset selector S passes only if some expanded selector is exactly "S:focus-visible" (optionally followed by a pseudo-element) in a rule
// that draws something (outline or box-shadow; in forced colours an outline that is not none); the own rule must be unconditional (top level
// or @layer, not inside another @media/@supports: M4, DT5-06). Mutations M1 (S removed from the forced :is()
// list while a longer selector that contains S stays) and M2 (the forced rule keeps S but draws no outline) fail the build (stored negative tests).
{ const src = COMP_CSS_SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{bp-[a-z0-9-]+\}/g, 'BP');
  const WRAPPED = new Set(['.ak-control > input', '.ak-control > textarea', '.ak-control > select', '.ak-palette__input > input']);
  const commas = (v: string) => { const out: string[] = []; let d = 0, cur = ''; for (const ch of v) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; };
  const expand = (sel: string): string[] => { const i = sel.indexOf(':is('); if (i < 0) return [sel.replace(/\s+/g, ' ').trim()]; let d = 0, j = i + 3;
    for (; j < sel.length; j++) { if (sel[j] === '(') d++; if (sel[j] === ')' && --d === 0) break; }
    return commas(sel.slice(i + 4, j)).flatMap((p) => expand(sel.slice(0, i) + p + sel.slice(j + 1))); };
  // every style rule with its at-rule context (DT5-06): an own focus rule counts only at top level or inside @layer, a forced-colours rule only
  // inside @media (forced-colors: active) (optionally within @layer); a rule inside any other @media/@supports is conditional and does not count
  const ctxRules: { sels: string[]; body: string; ctx: string[] }[] = []; { const stack: string[] = []; let start = 0;
    for (let i = 0; i < src.length; i++) { const ch = src[i];
      if (ch === '{') { const head = src.slice(start, i).replace(/\s+/g, ' ').trim(); const close = src.indexOf('}', i), open = src.indexOf('{', i + 1);
        if (!head.startsWith('@') && (open < 0 || close < open)) { ctxRules.push({ sels: commas(head).flatMap(expand), body: src.slice(i + 1, close), ctx: [...stack] }); i = close; start = close + 1; continue; }
        stack.push(head); start = i + 1; }
      else if (ch === '}') { stack.pop(); start = i + 1; } else if (ch === ';' && /^\s*@/.test(src.slice(start, i))) start = i + 1; } }
  const isLayer = (c: string) => /^@layer\b/.test(c);
  const forcedRules = ctxRules.filter((r) => r.ctx.some((c) => /^@media \(forced-colors: active\)$/.test(c)) && r.ctx.every((c) => isLayer(c) || /^@media \(forced-colors: active\)$/.test(c)));
  const plainRules = ctxRules.filter((r) => r.ctx.every(isLayer));
  const resetRules = ctxRules.filter((r) => !r.ctx.some((c) => /^@media \(forced-colors: active\)$/.test(c)));
  const draws = (body: string) => drawsOutline(body) || drawsShadow(body), outlines = drawsOutline; // the declarations are read in checks.ts (1.0.1)
  const has = focusRulesDraw; // also fails when another rule for the same focus state removes the cue (1.0.1), or several rules remove it together (2.0)
  const inForced = ctxRules.filter((r) => plainRules.includes(r) || forcedRules.includes(r));
  for (const r of resetRules.filter((x) => /(^|;)\s*all:\s*unset/.test(x.body))) for (const one of r.sels.filter((x) => !WRAPPED.has(x))) {
    if (!has(plainRules, one, draws)) lintFails.push(`source/css: ${one} is reset with all: unset but has no :focus-visible rule of its own (exactly "${one}:focus-visible", drawing an outline or box-shadow)`);
    if (!has(forcedRules, one, outlines, inForced)) lintFails.push(`source/css: ${one} is reset with all: unset but has no forced-colours :focus-visible outline (exactly "${one}:focus-visible" with an outline)`); } }
lintFails.push(...lintCss('source/css', COMP_CSS_SRC).map(cssPlace), ...lintCss('source/preview.css', PV_CSS_SRC));
// every var(--x) used by component/preview CSS must exist (tokens, base, a local custom property, or a value that a theme states)
{ const defined = new Set([...Object.values(THEME_FILE.THEMES).flatMap((t) => Object.keys(THEME_FILE.themeTokens(t)).map((k) => `--${k}`)), ...[...`${readFileSync(join(OUT, 'tokens.css'), 'utf8')}\n${BASE}\n${COMP_CSS}\n${PV_CSS}`.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1])]);
  for (const [f, css] of [['source/css', COMP_CSS], ['source/preview.css', PV_CSS]] as const)
    for (const m of new Set([...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((x) => x[1]))) if (!defined.has(m)) lintFails.push(`${f}: undefined token ${m}`); }
// demo brand: same semantic map, swapped primitives (+ radius). Proves brand neutrality; gated by contrast.
const DEMO = 'demo-aubergine';
const demoPrims = { ...M.PRIMS, ...M.buildRamps(M.DEMO_BRAND) };
const demoDiff = Object.entries(demoPrims).filter(([k, p]) => M.PRIMS[k]?.hex !== p.hex);
// Every theme of tokens/theme.ts goes through the colour gates (2.0, T0.9; F7): an exported object with the slots of BRAND, also inside a list or a record. The chart
// colours too: the sequential ramp follows the brand (1.0.1)
const brandsIn = (v: unknown, name: string): [string, M.Brand][] => (!v || typeof v !== 'object' ? [] : 'accentHue' in v ? [[name, v as M.Brand]] : Object.entries(v).flatMap(([k, x]) => brandsIn(x, name ? `${name}.${k}` : k)));
const themeName = (b: M.Brand, name: string) => Object.entries(THEME_FILE.THEMES).find(([, t]) => t.colors === b)?.[0] ?? name;
const THEMES = [...new Map(brandsIn(THEME_FILE, '').filter(([, b]) => b !== M.BRAND).map(([name, b]) => [b, name]))].map(([b, name]) => ({ tag: `[${themeName(b, name)}] `, prims: { ...M.PRIMS, ...M.buildRamps(b) } }));
// component aliases, and the text and background pairs that one CSS rule sets together, for the default (1.0.1) and every other theme
const pairFails = [...compFails, ...cssPairProblems(COMP_CSS_SRC), ...cssPairProblems(PV_CSS_SRC), ...THEMES.flatMap(({ tag, prims }) => [...runContrast(prims, tag).fails, ...runViz(prims, tag).fails, ...componentContrast(prims, tag), ...cssPairProblems(COMP_CSS_SRC, prims, tag)])];
const ldRef = (s: Record<M.Mode, string>, a: M.Mode, b: M.Mode) => (s[a] === s[b] ? `var(--${s[a]})` : `light-dark(var(--${s[a]}), var(--${s[b]}))`);
const brandLD = (a: M.Mode, b: M.Mode) => Object.entries(M.SEM).map(([k, s]) => `  --${k}: ${ldRef(s, a, b)};`).join('\n');
// The nearest theme decides (1.0.1, RC101-01). No selector finds the nearest of several ancestors at any depth, an inherited property does: every area switches its own mode on and the
// others off, and the brand element reads the switches. On = initial, so var() takes its fallback; off = empty, so var() gives nothing. Custom properties are older than every supported browser;
// @scope (Firefox 146) and style queries (Firefox 151) are not. "plain" is light or dark. The OS rules below apply only where no area has a theme of its own.
const SWITCHES: Record<string, readonly M.Mode[]> = { plain: ['light', 'dark'], light: ['light'], dark: ['dark'], hc: ['hc'], 'hc-dark': ['hc-dark'] };
const switched = (o: Record<string, string>) => (new Set(Object.values(o)).size === 1 ? Object.values(o)[0] : Object.entries(o).map(([k, v]) => `var(--ak-in-${k}, ${v})`).join(' '));
const areaSwitches = MODES.map((m) => `[data-theme="${m}"] { --ak-in-scheme: ${isDark(m) ? 'dark' : 'light'}; ${Object.entries(SWITCHES).map(([k, on]) => `--ak-in-${k}: ${on.includes(m) ? 'initial' : ''};`).join(' ')} }`).join('\n');
const inArea = `:is(${MODES.map((m) => `[data-theme="${m}"]`).join(', ')})`;
// Shadows and the light scrim are tinted from the brand's own neutral (round 1, D-10, Codex P1-03): the brand layer re-emits them.
const brandCss = (DEMO: string, theme: THEME_FILE.Theme) => {
const demoPrims = { ...M.PRIMS, ...M.buildRamps(theme.colors) };
const demoDiff = Object.entries(demoPrims).filter(([k, p]) => M.PRIMS[k]?.hex !== p.hex);
const bFree = `[data-ak-brand="${DEMO}"]:not([data-theme], [data-theme] *)`;
// radius, type and spacing of the theme; a light area inside states them again, because tokens.css gives such an area all of AK Default
const own = Object.entries(THEME_FILE.themeTokens(theme)).map(([k, v]) => `  --${k}: ${v};`).join('\n');
const demoShadow = M.buildShadows(demoPrims), demoScrim = M.scrimLight(demoPrims);
const demoSh = (m: M.Mode) => Object.entries(demoShadow).filter(([k, v]) => v[m] !== M.SHADOW[k][m]).map(([k, v]) => `  --${k}: ${v[m]};`).join('\n');
// The contrast rules repeat :not([data-theme]) (1.0.1): system dark carries one more :not(), and when both preferences are on, high contrast (no shadows) must win.
return `/* Brand layer "${DEMO}" — fictional test brand (never ship). Use: data-ak-brand="${DEMO}" data-ak-motion="${theme.motion}"${theme.motif === 'off' ? ' data-ak-motif="off"' : ''}.
   Swaps token values only (shadow tint and light scrim follow its neutral); semantic and component maps are re-bound on the scoped element. */
[data-ak-brand="${DEMO}"] {\n${demoDiff.map(([k, p]) => `  --${k}: ${p.hex};`).join('\n')}\n  --palette-scrim-light: ${demoScrim};\n${own}\n${brandLD('light', 'dark')}\n${Object.entries(M.COMP).map(([k, [r]]) => `  --${k}: var(--${r});`).join('\n')}\n${demoSh('light')}\n}
/* A light area inside the brand element gets the shadows of ${NAME} from exports/ak-default.css, and its primitives too from ak-default-fallback.css and tokens.css: here the brand states its own again (1.0.1) */
[data-ak-brand="${DEMO}"] [data-theme="light"]:not([data-ak-brand]) {\n${demoDiff.map(([k, p]) => `  --${k}: ${p.hex};`).join('\n')}\n  --palette-scrim-light: ${demoScrim};\n${own}\n${demoSh('light')}\n}
/* The nearest data-theme decides, at any depth (1.0.1): each area sets the --ak-in-* switches, initial = on, empty = off. Keep the space in an empty value. */
${areaSwitches}
:where(${inArea}) [data-ak-brand="${DEMO}"], [data-ak-brand="${DEMO}"]:where(${inArea}) {\n  color-scheme: var(--ak-in-scheme);\n${Object.entries(M.SEM).map(([k, s]) => `  --${k}: ${switched({ plain: ldRef(s, 'light', 'dark'), hc: `var(--${s.hc})`, 'hc-dark': `var(--${s['hc-dark']})` })};`).join('\n')}\n${Object.entries(demoShadow).map(([k, v]) => `  --${k}: ${switched(Object.fromEntries(MODES.map((m) => [m, v[m]])))};`).join('\n')}\n}
/* Follows the OS like :root does: system dark via light-dark(), prefers-contrast and forced colors; the brand may sit on the root element itself or on any element inside it */
@media (prefers-color-scheme: dark) { :root:not([data-theme]):not([data-ak-platform="web"]) ${bFree}, :root[data-ak-brand="${DEMO}"]:not([data-theme]):not([data-ak-platform="web"]) {\n${Object.entries(demoShadow).map(([k, v]) => `  --${k}: ${v.dark};`).join('\n')}\n} }
@media (prefers-contrast: more) { :root:not([data-theme]):not([data-theme]) ${bFree}, :root[data-ak-brand="${DEMO}"]:not([data-theme]):not([data-theme]) {\n${brandLD('hc', 'hc-dark')}\n${Object.entries(demoShadow).map(([k, v]) => `  --${k}: ${v.hc};`).join('\n')}\n} }
@media (forced-colors: active) { [data-ak-brand="${DEMO}"] { --color-focus-ring: Highlight !important; --color-focus-ring-inner: Canvas !important; } }
${M.brandContrastCss(DEMO, M.SEM, demoShadow)}`;
};
const BRAND_CSS = Object.entries(THEME_FILE.THEMES).map(([name, t]): [string, string] => [name, brandCss(name, t)]);
const DEMO_CSS = BRAND_CSS.map(([, css]) => css).join('');
for (const [name, css] of BRAND_CSS) w(`exports/brands/${name}.css`, `/* ${NAME} ${M.VERSION}. Generated by source/build.ts. */\n${css}`);
// every theme: its properties, and every style sheet of the folder, also one that THEMES does not list (theme-check.ts)
const themeFails = themeProblems(THEME_FILE.THEMES, Object.fromEntries(readdirSync(join(OUT, 'exports', 'brands')).map((f) => [f, readFileSync(join(OUT, 'exports', 'brands', f), 'utf8')])), BRAND_CSS.map(([, css]) => css));
w('exports/locale/format.ts', `/* ${NAME} — locale formatting for the supported locales. Generated by source/build.ts; never edit by hand. */
export type Lang = 'ar' | 'en';
const TAG: Record<Lang, string> = { ar: '${LOC.ar}', en: '${LOC.en}' };
/** "8:00 PM" / "8:00 م" — ${EN} with a 12-hour clock and an upper-case day period. */
export function formatTime(d: Date, lang: Lang, timeZone = 'UTC'): string {
  const s = new Intl.DateTimeFormat(TAG[lang], { hour: 'numeric', minute: '2-digit', hourCycle: 'h12', timeZone }).format(d);
  return lang === 'en' ? s.replace(/(am|pm)$/, (m) => m.toUpperCase()) : s;
}
/** "Sun 14 Mar 2027" / "الأحد 14 مارس 2027" — no comma after the weekday. */
export function formatDate(d: Date, lang: Lang, timeZone = 'UTC'): string {
  const parts = new Intl.DateTimeFormat(TAG[lang], { calendar: 'gregory', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone }).formatToParts(d);
  return parts.map((p, i) => (p.type === 'literal' && i > 0 && parts[i - 1].type === 'weekday' ? ' ' : p.value)).join('');
}
/** "Sun 14 Mar 2027, 8:00 PM" */
export const formatDateTime = (d: Date, lang: Lang, timeZone?: string) => \`\${formatDate(d, lang, timeZone)}\${lang === 'ar' ? '، ' : ', '}\${formatTime(d, lang, timeZone)}\`;
`);
w('exports/ak-components.css', `/* ${NAME} ${M.VERSION} — reference component CSS (tokens only). Load after exports/ak-default.css. Generated from source/components.css. */\n@layer ak.components {\n${COMP_CSS}}\n`);
w('components/bundle.css', `/* ${NAME} ${M.VERSION} — design-system previews only, with the shipped fonts of exports/fonts/. Generated by source/build.ts. */
@layer ak.tokens, ak.base, ak.components, ak.preview;\n${fontRules('../exports/fonts/')}\n@layer ak.base {\n${BASE}}\n@layer ak.components {\n${COMP_CSS}}\n@layer ak.preview {\n${PV_CSS}}\n${DEMO_CSS}`);

// previews: source/previews/<Name>.html.tpl → components/<Name>/preview.html
const ICON_FAILS: string[] = [];
const LEFT: string[] = []; // a placeholder that nothing filled would be shown to people as it stands
const ic = (n: string) => { if (!I.ICONS[n]) { ICON_FAILS.push(`unknown icon: ${n}`); return ''; } return I.svg(n); };
const illus = (n: string, label?: string) => { const svg = illustration(n, label); if (!svg) ICON_FAILS.push(`unknown illustration: ${n}`); return svg ?? ''; };
lintFails.push(...illustrationProblems(readFileSync(join(HERE, 'previews', 'Illustrations.html.tpl'), 'utf8')));
const GROUP_ORDER = ['Navigation', 'Actions', 'Status', 'Objects'];
const iconGrid = (lang: 'ar' | 'en') => GROUP_ORDER.map((g) => `<p class="pv-label">${g}</p>\n<div class="pv-icons">${I.ICON_NAMES.filter((n) => I.ICONS[n].group === g).map((n) => `<div class="pv-icon"${I.ICONS[n].mirror ? ' data-mirror' : ''}>${I.svg(n)}<span class="pv-label">${n}</span></div>`).join('')}</div>`).join('\n');
const fill = (src: string, comp: string, key: string, lang: 'ar' | 'en') => src
  .replace(/\{\{cal:([^}]+)@([a-z0-9]+)\}\}/g, (_, sp, id) => calendar(sp, lang, `${comp.toLowerCase()}-${key}-${id}`))
  .replace(/\{\{month:([0-9-]+)\}\}/g, (_, ym) => monthTitle(ym, lang))
  .replace(/\{\{hijri:([0-9-]+)\}\}/g, (_, d) => hijri(d, lang))
  .replace(/\{\{date:([0-9]{4}-[0-9]{2}-[0-9]{2})\}\}/g, (_, d) => sampleDate(d, lang))
  .replace(/\{\{money:(-?[0-9]+(?:\.[0-9]+)?)\}\}/g, (_, n) => money(n, lang))
  .replace(/\{\{t:([^|}]*)\|([^}]*)\}\}/g, (_, a, e) => (lang === 'ar' ? a : e))
  .replace(/\{\{icon:([a-z-]+)\}\}/g, (_, n) => ic(n))
  .replace(/\{\{illustration:([a-z-]+)(?:\|([^{}|]+))?\}\}/g, (_, n, label) => illus(n, label))
  .replace(/\{\{id:([a-z0-9]+)\}\}/g, (_, x) => `${comp.toLowerCase()}-${key}-${x}`)
  .replace(/\{\{icongrid\}\}/g, () => iconGrid(lang))
  .replace(/\{\{localetable\}\}/g, () => localeTable(lang))

  .replace(/\{\{mode\}\}/g, key);

// sample money (1.0.0 content pass, CONFLICT-PREP-023): one currency for every fixture, from the project settings (AK-Core: "XXX", no currency), formatted by Intl
// in the card's locale ("¤81,000.00" / "81,000.00 ¤"); a product sets its own currency. Decimals follow the fixture ("81000.00" → 2, "450" → 0).
const SAMPLE_CURRENCY = SET.currency;
const money = (n: string, lang: 'ar' | 'en') => { const d = n.includes('.') ? n.split('.')[1].length : 0;
  return new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: SAMPLE_CURRENCY, minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(n)); };
// calendar helpers for previews (locale data from ICU via Intl: week start, names; Western digits per DS-13)
const weekStart = (lang: 'ar' | 'en') => { const L: any = new Intl.Locale(lang === 'ar' ? AR : EN); return ((L.getWeekInfo?.() ?? L.weekInfo).firstDay % 7); };
const dUTC = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 12));
const monthTitle = (ym: string, lang: 'ar' | 'en') => { const [y, m] = ym.split('-').map(Number); return new Intl.DateTimeFormat(LOC[lang], { calendar: 'gregory', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dUTC(y, m, 1)); };
// {{date:YYYY-MM-DD}}: a sample date through Intl in the card's locale, "4 Mar 2027" / "4 مارس 2027" (content round 2, DDC-14)
const sampleDate = (iso: string, lang: 'ar' | 'en') => new Intl.DateTimeFormat(LOC[lang], { calendar: 'gregory', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00Z'));
// no-break spaces: a Hijri date is one unit, and a line never ends after the day number (1.0.1)
const hijri = (iso: string, lang: 'ar' | 'en') => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : `${EN}-u-ca-islamic-umalqura`, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T12:00Z')).replace(/ /g, '\u00a0');
// MonthCalendar (T2.3): `info` gives every day a second line, "info=free,8:full,14:left2,5:closed,4:past,3:p450,6:c3" (the first item is the default) or "info=loading";
// full, closed and past days cannot be chosen. `week=N` keeps only the week of day N. Without the two options the grid is the DatePicker's.
function dayInfo(code: string, lang: 'ar' | 'en'): [string, string] {
  const t = (a: string, e: string) => (lang === 'ar' ? a : e); const n = code.replace(/^(left|p|c)/, '');
  if (code === 'loading') return ['<span class="ak-skeleton" aria-hidden="true"></span>', t('قيد التحميل', 'loading')];
  if (code === 'free') return [t('متاح', 'Free'), t('متاح', 'free')];
  if (code === 'full') return [t('كامل', 'Full'), t('كامل العدد', 'full')];
  if (code === 'closed') return [t('مغلق', 'Closed'), t('مغلق', 'closed')];
  if (code === 'past') return ['', t('يوم مضى', 'in the past')];
  if (code.startsWith('left')) return [t(`باقي ${n}`, `${n} left`), t(`الأماكن الباقية: ${n}`, `places left: ${n}`)];
  if (code.startsWith('p')) return [`<bdi>${n}</bdi>`, money(n, lang)];
  return [n, t(`الأماكن المتاحة: ${n}`, `free places: ${n}`)];
}
function calendar(spec: string, lang: 'ar' | 'en', idp: string) {
  const [ym, ...opts] = spec.split('|'); const o: Record<string, string> = Object.fromEntries(opts.map((x) => x.split('=')));
  const [y, m] = ym.split('-').map(Number); const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const ws = weekStart(lang); const first = (dUTC(y, m, 1).getUTCDay() - ws + 7) % 7;
  const off = new Set((o.off ?? '').split(',').filter(Boolean).map(Number)); const [r0, r1] = (o.range ?? '0-0').split('-').map(Number);
  const sel = new Set((o.sel ?? '').split(',').filter(Boolean).map(Number));
  const wd = (i: number, style: 'short' | 'long' | 'narrow') => new Intl.DateTimeFormat(LOC[lang], { weekday: style, timeZone: 'UTC' }).format(dUTC(2027, 3, 7 + ((ws + i) % 7))); // 7 Mar 2027 = Sunday
  const full = (d: number) => new Intl.DateTimeFormat(LOC[lang], { calendar: 'gregory', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dUTC(y, m, d));
  // the days that the grid shows: the whole month, or with week=N only the row of day N
  const week = o.week === undefined ? null : Number(o.week);
  if (week !== null && !(Number.isInteger(week) && week >= 1 && week <= days)) LEFT.push(`{{cal:${ym}}}: week=${o.week} is not a day of ${ym}`);
  const row = week === null ? 0 : Math.floor((first + week - 1) / 7);
  const from = week === null ? 1 : Math.max(1, row * 7 - first + 1), to = week === null ? days : Math.min(days, row * 7 - first + 7);
  const shown = (d: number) => d >= from && d <= to;
  // one tab stop per grid (roving tabindex, 1.0.1): the focused day, else the first selected day, else today, else the first available day, else the first day;
  // only a day that is shown can take it, or a week strip could not be reached with the keyboard
  const codes = (o.info ?? '').split(',').filter(Boolean); const byDay = new Map(codes.filter((c) => c.includes(':')).map((c) => [Number(c.split(':')[0]), c.split(':')[1]]));
  const code = (d: number) => byDay.get(d) ?? codes.find((c) => !c.includes(':'));
  for (let d = 1; d <= days; d++) if (['full', 'closed', 'past', 'loading'].includes(code(d) ?? '')) off.add(d);
  const free = (d: number) => d >= 1 && d <= days && !off.has(d);
  const open = (d: number) => shown(d) && free(d);
  const stop = shown(+o.focus) ? +o.focus : [...sel].sort((a, b) => a - b).find(open) ?? (open(+o.today) ? +o.today : Array.from({ length: days }, (_, i) => i + 1).find(open) ?? from);
  const cells: string[] = [];
  for (let i = 0; i < first; i++) cells.push('<td></td>');
  for (let d = 1; d <= days; d++) {
    const c = code(d); const info = c ? dayInfo(c, lang) : null;
    const iso = [y, m, d].map((n) => String(n).padStart(2, '0')).join('-'); // for the product: a date is never read out of the translated name
    const a = [`class="ak-cal__day"`, `data-date="${iso}"`, `aria-label="${full(d)}${info ? `${lang === 'ar' ? '، ' : ', '}${info[1]}` : ''}"`];
    if (c) a.push(`data-day-info="${c.replace(/[0-9.]+$/, '')}"`);
    if (+o.today === d) a.push('data-today aria-current="date"');
    if (off.has(d)) a.push('aria-disabled="true"'); if (r0 && d > r0 && d < r1) a.push('data-in-range');
    a.push(d === stop ? 'tabindex="0"' : 'tabindex="-1"'); if (+o.focus === d) a.push('data-ak-state="focus"');
    cells.push(`<td${sel.has(d) ? ' aria-selected="true"' : ''}><button type="button" ${a.join(' ')}>${info ? `<span class="ak-month__num">${d}</span><span class="ak-month__info">${info[0]}</span>` : d}</button></td>`);
  }
  while (cells.length % 7) cells.push('<td></td>');
  const rows: string[] = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
  if (week !== null) rows.splice(0, rows.length, rows[row]);
  return `<table class="ak-cal caption" role="grid" aria-labelledby="${idp}"><thead><tr>${Array.from({ length: 7 }, (_, i) => `<th scope="col" abbr="${wd(i, 'long')}">${wd(i, lang === 'ar' ? 'narrow' : 'short')}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

// locale reference (Intl/ICU at build time; Western digits for Arabic per DS-13)
// 1.0.0 content pass (CONFLICT-PREP-023): money shows the sample currency only, the time zone is UTC; no market's currency or zone
const LOCALES = SET.locales.table;
const SAMPLE = new Date(Date.UTC(2027, 2, 14, 20, 0));
function localeRows(ui: 'ar' | 'en' = 'en') {
  return LOCALES.map((l) => {
    const tag = l.startsWith('ar') ? `${l}-u-nu-latn` : l; const L: any = new Intl.Locale(l); const wi = L.getWeekInfo?.() ?? L.weekInfo;
    const wd = new Intl.DateTimeFormat(ui, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 2, 7 + (wi.firstDay % 7))));
    const tz = 'UTC';
    return { l, tag, week: wd, date: new Intl.DateTimeFormat(tag, { dateStyle: 'medium', calendar: 'gregory', timeZone: tz }).format(SAMPLE), short: new Intl.DateTimeFormat(tag, { dateStyle: 'short', calendar: 'gregory', timeZone: tz }).format(SAMPLE),
      time: new Intl.DateTimeFormat(tag, { timeStyle: 'short', timeZone: tz }).format(SAMPLE), num: new Intl.NumberFormat(tag).format(1234567.89),
      money: new Intl.NumberFormat(tag, { style: 'currency', currency: SAMPLE_CURRENCY }).format(12450),
      hijri: new Intl.DateTimeFormat(`${l}-u-ca-islamic-umalqura${l.startsWith('ar') ? '-nu-latn' : ''}`, { dateStyle: 'medium', timeZone: tz }).format(SAMPLE) };
  });
}
const localeTable = (lang: 'ar' | 'en') => { const t = (ar: string, en: string) => (lang === 'ar' ? ar : en); return `<div class="ak-table-wrap" tabindex="0" role="region" aria-label="${t('نتائج Intl لكل لغة ومنطقة', 'Intl output per locale')}"><table class="ak-table caption"><caption class="heading-sm">${t('كيف يظهر 14 مارس 2027، الساعة 8:00 م بالتوقيت العالمي', 'Intl output for 14 March 2027, 8:00 PM UTC')}</caption><thead><tr><th scope="col">${t('اللغة والمنطقة', 'Locale')}</th><th scope="col">${t('بداية الأسبوع', 'Week starts')}</th><th scope="col">${t('التاريخ (متوسط)', 'Date (medium)')}</th><th scope="col">${t('التاريخ (قصير)', 'Date (short)')}</th><th scope="col">${t('الوقت', 'Time')}</th><th scope="col" data-numeric>${t('الرقم', 'Number')}</th><th scope="col" data-numeric>${t(`المبلغ (عملة تجريبية ${SAMPLE_CURRENCY})`, `Money (sample currency ${SAMPLE_CURRENCY})`)}</th><th scope="col">${t('الهجري (أم القرى)', 'Hijri (Umm al-Qura)')}</th></tr></thead><tbody>${localeRows(lang).map((r) => `<tr><th scope="row"><span class="ak-id">${r.l}</span></th><td>${r.week}</td><td><bdi lang="${r.l}">${r.date}</bdi></td><td><bdi lang="${r.l}">${r.short}</bdi></td><td><bdi lang="${r.l}">${r.time}</bdi></td><td data-numeric><bdi lang="${r.l}">${r.num}</bdi></td><td data-numeric><bdi lang="${r.l}">${r.money}</bdi></td><td><bdi lang="${r.l}">${r.hijri}</bdi></td></tr>`).join('')}</tbody></table></div>` };
const PREVIEWS: string[] = [];
// The phone menu of a page is a modal dialog in browsers without invoker commands too: each page with that menu gets the script of the MobileDrawer card.
const MENU_SCRIPT = readFileSync(join(HERE, 'previews', 'MobileDrawer.html.tpl'), 'utf8').match(/<script>[\s\S]*<\/script>/)![0];
for (const comp of TEMPLATES) {
  const f = `${comp}.html.tpl`; PREVIEWS.push(comp);
  const src = readFileSync(join(HERE, 'previews', f), 'utf8');
  const marker = src.split('\n')[0];
  if (!marker.startsWith('<!-- @dsCard')) lintFails.push(`${f}: first line must be the @dsCard marker`);
  // the pages share one sample product; a component card shows made-up values of its own
  if (/^(Template|NotificationCentre)/.test(comp)) lintFails.push(...sampleProblems(`source/previews/${f}`, src));
  const panel = src.match(/<!--PANEL-->([\s\S]*?)<!--\/PANEL-->/)?.[1] ?? '';
  const modes = src.match(/<!--MODES-->([\s\S]*?)<!--\/MODES-->/)?.[1];
  const tail = src.replace(/<!--PANEL-->[\s\S]*?<!--\/PANEL-->/, '').replace(/<!--MODES-->[\s\S]*?<!--\/MODES-->/, '').split('\n').slice(1).join('\n').replace('<!--STACK-->', '').trim();
  const body = `<div class="pv-dirs${/<!--STACK-->/.test(src) ? " pv-dirs--stack" : ""}">
<section class="pv-panel" dir="rtl" lang="ar" aria-label="العربية">
${fill(panel, comp, 'ar', 'ar').trim()}
</section>
<section class="pv-panel" dir="ltr" lang="en" aria-label="English">
${fill(panel, comp, 'en', 'en').trim()}
</section>
</div>${modes ? `\n<div class="pv-modes">\n${M.MODES.map((m) => `<div class="pv-mode" data-theme="${m}" dir="ltr" lang="en"><span class="pv-label">${m}</span>\n${fill(modes, comp, m, 'en').trim()}\n</div>`).join('\n')}\n</div>` : ''}`;
  LEFT.push(...[...new Set(body.match(/\{\{.{0,60}|.{0,60}\}\}/g) ?? [])].map((x) => `${f}: placeholder not filled (a text in {{t:…}} may hold no brace): ${x}`));
  const menu = /<dialog class="ak-drawer [^>]*popover/.test(panel) ? `\n${MENU_SCRIPT}` : '';
  w(`components/${comp}/preview.html`, `${marker}\n<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${comp} — ${NAME} ${M.VERSION}</title>\n</head>\n<body class="pv">\n${body}\n${tail}${menu}\n</body>\n</html>\n`);
}
lintFails.push(...ICON_FAILS, ...LEFT);
// the messages of TemplateEmail as files that can be sent (source/email.ts)
{ const mail = emailFiles({ template: readFileSync(join(HERE, 'previews', 'TemplateEmail.html.tpl'), 'utf8'), fill: (src, lang) => fill(src, 'TemplateEmail', lang, lang), css: readFileSync(join(HERE, 'css', 'page-commerce.css'), 'utf8'),
    light: `${themeBlock('light', true)}\n${rootOther.join('\n')}`, dark: themeBlock('dark', false), type: M.TYPE, families: M.FAMILIES_CSS, version: M.VERSION });
  lintFails.push(...mail.problems);
  for (const [path, html] of mail.files) w(path, html); }
// every class used in a preview must be defined somewhere (component, preview or type CSS)
{ const css = `${COMP_CSS}\n${PV_CSS}\n${BASE}\n${typeClasses.join('\n')}`;
  const defined = new Set([...css.matchAll(/\.([a-z][a-z0-9_-]*)/g)].map((m) => m[1]));
  const allow = new Set(['pv-indeterminate']);
  for (const comp of PREVIEWS) {
    const html = readFileSync(join(OUT, 'components', comp, 'preview.html'), 'utf8');
    for (const m of html.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (c && !defined.has(c) && !allow.has(c)) lintFails.push(`components/${comp}: undefined class .${c}`);
  } }
// copy gate (audit 2, D-09/D-22; per-place exceptions since 1.0.1, K-02): the matcher and the exception rules are in checks.ts (copyTermHits, copyGate).
// A hit fails the build unless source/copy-exceptions.json lists exactly that place; an unused, stale or reasonless exception fails it too.
// All cards, the hand-written foundation cards too (2.0, T0.9; PRB-DS-223)
const GLOSSARY = readFileSync(join(HERE, 'templates', 'content.md.tpl'), 'utf8');
lintFails.push(...glossaryProblems(SET.project, GLOSSARY));
lintFails.push(...copyGate(CARD_SOURCES.lint.map((comp): [string, string] => [`components/${comp}/preview.html`, readFileSync(join(OUT, 'components', comp, 'preview.html'), 'utf8')]),
  bannedCopy(GLOSSARY, SET.bannedWords), JSON.parse(readFileSync(join(HERE, 'copy-exceptions.json'), 'utf8')).exceptions));
// tokens used per component (scanned from the reference CSS by class prefix)
const rules = [...COMP_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1], body: m[2] }));
const tokensFor = (prefixes: string[]) => [...new Set(rules.filter((r) => prefixes.some((p) => r.sel.includes(p))).flatMap((r) => [...r.body.matchAll(/var\(--([a-z0-9-]+)/g)].map((m) => m[1])))].filter((t) => !t.startsWith('status-') && !t.startsWith('toast-')).sort();
const INV = Object.fromEntries(INVENTORY.map((r) => [r.name, r]));
// 1.0.1: an HTML tag in a text is an example, never markup: outside a code span it becomes one, and a lone < or & is escaped. Raw, a <textarea> swallowed the rest of the page.
const md = (s: string) => s.split(/(`[^`]*`)/).map((p, i) => (i % 2 ? p : p.split(/(<\/?[a-zA-Z][^<>]*>)/).map((q, j) => (j % 2 ? `\`${q}\`` : q.replace(/&(?=#?\w+;)/g, '&amp;').replace(/</g, '&lt;'))).join(''))).join('');
const t2 = (h: string[], rows: string[][]) => [`| ${h.join(' | ')} |`, `|${' --- |'.repeat(h.length)}`, ...rows.map((r) => `| ${r.map((c) => md(c).replace(/\|/g, '\\|')).join(' | ')} |`)].join('\n');
for (const comp of PREVIEWS) {
  const d = DOCS[comp]; if (!d) { lintFails.push(`components/${comp}: missing guideline in source/docs.ts`); continue; }
  const inv = INV[comp];
  const toks = tokensFor(d.cls);
  w(`components/${comp}/README.md`, `${md(d.what)}

- **Use it for:** ${md(d.use)}
- **Don't use it for:** ${md(d.avoid)}
${inv ? `- **Platforms:** ${inv.platforms} · **ARIA pattern:** ${md(inv.aria)} · **Angular:** ${md(inv.angular)} · **React Native:** ${md(inv.rn)}\n` : ''}
**Variants**

${t2(['Variant', 'Use when'], d.variants)}

**Attributes**

${t2(['Attribute', 'Values', 'Meaning'], d.props)}

**States**

${t2(['State', 'Behaviour'], d.states)}

**Accessibility** — Role: ${md(d.role)} Keyboard: ${md(d.keyboard)} Screen reader: ${md(d.sr)}

**Forced colours** — ${md(d.fc ?? FC[comp] ?? FC_DEFAULT)}

**Do:** ${md(d.dos.join(' '))}  
**Don't:** ${md(d.donts.join(' '))}
${toks.length ? `\n**Tokens used** (from \`exports/ak-components.css\`): ${toks.map((t) => `\`--${t}\``).join(', ')}\n` : ''}`);
}
// icons export
w('exports/icons/icons.json', J(I.ICON_NAMES.map((n) => ({ name: n, group: I.ICONS[n].group, label: I.ICONS[n].label, mirrorInRtl: !!I.ICONS[n].mirror }))));
w('exports/icons/sprite.svg', `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n<!-- ${NAME} ${M.VERSION} icons — original work, 24 grid, stroke 1.5, currentColor. Use: <svg class="ak-icon" aria-hidden="true"><use href="sprite.svg#ak-icon-NAME"/></svg>. Mirror directional icons in RTL (see icons.json). -->\n${I.ICON_NAMES.map((n) => `<symbol id="ak-icon-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${I.ICONS[n].body}</symbol>`).join('\n')}\n</svg>\n`);
// inventory + iconography sections
// Batches 1–8 were part of 0.15.0 (approved 2026-12-05, round 1, D-10, DT-06) and batches 1–9 of 1.0.0 (approval: LAST_RELEASE in model.ts). A later batch is IMPLEMENTED
// until approved, and a later version says that its own changes still wait for the owner. The label comes from the frozen list of approved names (1.0.1), not from the batch.
const released = M.VERSION === M.LAST_RELEASE.version;
lintFails.push(...releaseStatusProblems(M.VERSION, M.RELEASE_STATUS, M.LAST_RELEASE, SET.pendingReleaseStatus)); // approved or pending, word for word
{ const record = join(OUT, '..', '..', 'ai', 'DECISIONS.md'); // the owner's record is outside this folder: compared where the repository is present
  lintFails.push(...approvalRecordProblems(M.LAST_RELEASE, existsSync(record) ? readFileSync(record, 'utf8') : null), ...approvedListProblems(APPROVED_COMPONENTS, JSON.parse(readFileSync(join(HERE, 'check-released.json'), 'utf8')).components)); }
const inRelease = (r: { name: string }) => APPROVED_COMPONENTS.includes(r.name);
const invRows = INVENTORY.map((r) => [r.name, inRelease(r) ? `APPROVED (${M.LAST_RELEASE.version})${released ? '' : `; ${M.VERSION} changes pending owner approval (D-07)`}` : `IMPLEMENTED (${M.VERSION}), pending owner approval (D-07)`, r.platforms, r.aria, r.angular, r.rn]);
w('foundations/06-component-inventory.md', `# Component inventory

Contract for Batches 1–9 (Batch 8 = state templates, Divider and Spinner; Batch 9 = TemplateDocument). Every row has reference CSS in \`exports/ak-components.css\`, a preview card (Arabic RTL + English LTR, four modes where colour varies) and a guideline. **APPROVED (${M.LAST_RELEASE.version})** = in the release the owner approved on ${M.LAST_RELEASE.date} (${M.LAST_RELEASE.decision}).${released ? '' : ` Version ${M.VERSION} is ${DEV ? 'in development' : 'a release candidate'}: its changes wait for the owner (D-07).`} There are no PLANNED rows: anything not listed here is not part of the system. Angular names are the primitives to build on and are re-verified when AK1 starts; RN = Expo / React Native base. Nothing here is VERIFIED in a product yet.

${t2(['Component', 'Status', 'Platforms', 'ARIA pattern', 'Angular', 'React Native'], invRows)}

## State attributes (DS-26, DS-27)

Native ARIA carries state: \`aria-pressed\`, \`aria-selected\`, \`aria-checked\`, \`aria-busy\`, \`aria-disabled\`, \`aria-invalid\`, \`aria-expanded\`, \`aria-sort\`. The native \`disabled\` attribute, also on a \`<fieldset>\` around the control, looks the same as \`aria-disabled\`. Visual-only variants use \`data-variant\`, \`data-size\`, \`data-tone\`. \`data-ak-state="hover|active|focus"\` forces a state for previews and visual tests only. Disabled controls stay focusable with \`aria-disabled\` and a visible reason.

## Container states

Every container (page, table, list, form, dialog) defines **loading** (skeleton in the final shape, \`aria-busy\`), **empty** (what is missing + one way forward), **ready**, **error** (reason in the user's words + a way out, input kept) and **warning** where there is risk.
`);
const iconRows = GROUP_ORDER.map((g) => [g, String(I.ICON_NAMES.filter((n) => I.ICONS[n].group === g).length), I.ICON_NAMES.filter((n) => I.ICONS[n].group === g).map((n) => I.ICONS[n].mirror ? `**${n}**` : n).join(', ')]);
// what the rules of the locale reference say about the two tags of the project comes from Intl, like the table: a project may choose other locales
const dayRules = (tag: string) => { const L: any = new Intl.Locale(tag); const first = (L.getWeekInfo?.() ?? L.weekInfo).firstDay % 7;
  const lead = new Intl.DateTimeFormat(tag, { dateStyle: 'short', calendar: 'gregory', timeZone: 'UTC' }).formatToParts(SAMPLE).find((x) => ['day', 'month', 'year'].includes(x.type))!.type;
  return `${lead}-first dates, ${new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(dUTC(2027, 3, 7 + first))}-first weeks`; };
const clockOf = (tag: string) => (/h2[34]/.test(new Intl.DateTimeFormat(tag, { timeStyle: 'short' }).resolvedOptions().hourCycle ?? '') ? '24-hour' : '12-hour');
w('foundations/08-locale.md', `# Locale reference

Generated on every build from Intl (ICU ${process.versions.icu}). Never hand-type dates, numbers or currency: format them with \`Intl\` (Angular: locale-aware pipes; RN: Hermes Intl) using the tag in the first column: it is the exact tag that produced the row. Arabic uses Western digits (\`-u-nu-latn\`, DS-13). Hijri is an optional second line (DS-14): the same tag with the calendar \`islamic-umalqura\`, for example \`ar-SA-u-ca-islamic-umalqura-nu-latn\`; every other date column uses the Gregorian calendar (\`calendar: 'gregory'\`).

| Locale tag | Week starts | Date (medium) | Date (short) | Time | Number | Money (sample currency ${SAMPLE_CURRENCY}) | Hijri (Umm al-Qura) |
| --- | --- | --- | --- | --- | --- | --- | --- |
${localeRows().map((r) => `| \`${r.tag}\` | ${r.week} | ${r.date} | ${r.short} | ${r.time} | ${r.num} | ${r.money} | ${r.hijri} |`).join('\n')}

## Rules

- Default tags (DS-50): English \`${EN}\` with \`hourCycle: 'h12'\` (${dayRules(EN)}, 8:00 PM) and US spelling; Arabic \`${LOC.ar}\` (${dayRules(LOC.ar)}). The table above shows raw Intl output per tag for reference, so its ${EN} time is ${clockOf(EN)}; \`exports/locale/format.ts\` applies the 12-hour default.
- Store dates as ISO 8601 in UTC with the record's time zone; display in the organization's zone (ui-ux-date). Samples use UTC.
- Store money as integer minor units + ISO 4217 code; display with \`Intl.NumberFormat(locale, { style: 'currency', currency })\`. In Arabic the currency follows the number (e.g. \`12,450.00 ${CURRENCY_SIGN}\` for the sample currency \`${SAMPLE_CURRENCY}\`). Samples use one placeholder currency, ISO 4217 \`${SAMPLE_CURRENCY}\`${SAMPLE_CURRENCY === 'XXX' ? ' (no currency)' : ''}, through the build's \`{{money:…}}\` placeholder (foundations/09-sample-data.md); products set their own.
- Phone numbers are stored in E.164 and shown LTR inside RTL text (DS-29).
- Ids, codes, emails, URLs and phone numbers are wrapped in an LTR isolate: \`.ak-id\` or \`<bdi dir="ltr">\`. A bare \`<bdi>\` takes its direction from the first strong letter, so use it only where that is wanted, for example around a person's name.
- Percentages and signed numbers inside Arabic sentences are isolated too (\`+12%\`, \`58%\`).
`);
w('foundations/07-iconography.md', `# Iconography

${I.ICON_NAMES.length} original line icons drawn for ${NAME} (DS-22). Lucide is used only as a coverage checklist; no shapes are copied.

- **Grid:** 24 × 24, 2 px live-area padding, stroke 1.5 (\`--size-stroke-icon\`), round caps and joins, no fills.
- **Size:** follows density — \`--density-icon-size\` 16 / 20 / 24. Colour is \`currentColor\`, so icons take the state colour of their control.
- **RTL:** icons in **bold** mirror under \`dir="rtl"\` (arrows, chevrons, send, undo/redo, external, log-out). Clocks, checks, search and media never mirror.
- **Accessibility:** always \`aria-hidden="true"\` and \`focusable="false"\`; the meaning comes from visible text or the button's accessible name.
- **Files:** \`exports/icons/sprite.svg\` (\`<use href="sprite.svg#ak-icon-NAME">\`), \`exports/icons/icons.json\`; Angular: one standalone icon component reading the sprite; RN: react-native-svg components. The shapes are only in the sprite (one \`<symbol>\` per icon); the JSON has the metadata (name, group, label, \`mirrorInRtl\`). A generator needs both files.

${t2(['Group', 'Count', 'Icons'], iconRows)}
`);
lintFails.push(...lintCss('components/bundle.css (base incl. Arabic type rules)', BASE.split('/* ── base ── */')[1]), ...lintCss('tokens.css (type classes)', typeClasses.join('\n')));

// ───────────────────────── exports/ak-default.css v2 (layers, light-dark(), HC overrides, OS hooks)
const semLD = Object.entries(M.SEM).map(([k, s]) => {
  const l = val(`{${s.light}}`), d = val(`{${s.dark}}`);
  return l === d ? `  --${k}: ${l};` : `  --${k}: light-dark(${l}, ${d});`;
});
const semHC = Object.entries(M.SEM).map(([k, s]) => { const l = val(`{${s.hc}}`), d = val(`{${s['hc-dark']}}`); return l === d ? `  --${k}: ${l};` : `  --${k}: light-dark(${l}, ${d});`; });
const semFixed = (m: M.Mode) => Object.entries(M.SEM).map(([k, s]) => `  --${k}: ${val(`{${s[m]}}`)};`);
// Component tokens are aliases, and the browser resolves an alias on the element that declares it. So an area declares them again (1.0.1),
// but only where the mode around it gives other values: light or dark inside high contrast (its colours too), and high contrast inside another mode. Everywhere else the values are inherited,
// so an override on :root reaches the area.
const compBind = Object.entries(M.COMP).map(([k, [r]]) => `  --${k}: var(--${r});`);
const insideOther = (m: string) => `:is(:root:not([data-theme]), [data-theme]:not([data-theme="${m}"])) [data-theme="${m}"]`;
const shadowsFor = (m: M.Mode) => Object.entries(M.SHADOW).map(([k, s]) => `  --${k}: ${s[m]};`);
const EXPORT = `/* ${NAME} ${M.VERSION} — drop-in CSS for Web/Admin (Angular). Generated by source/build.ts; never edit by hand.
   <html data-theme="light|dark|hc|hc-dark"> (omit = follow OS; Web defaults to light) · dir · lang · data-ak-platform="web|app|admin" · data-ak-density="compact|default|touch".
   Fonts: none loaded here — self-host per exports/fonts/README.md (GDPR/CSP, AK-CORE 16.3 / 19.2). */
@layer ak.tokens, ak.base, ak.components, ak.utilities;
@layer ak.tokens {
:root {
  color-scheme: light dark;
${Object.entries(M.PRIMS).map(([k, p]) => `  --${k}: ${p.hex};`).join('\n')}
${Object.entries(M.ALPHA).map(([k, v]) => `  --${k}: ${v};`).join('\n')}
${semLD.join('\n')}
${compBind.join('\n')}
${shadowsFor('light').join('\n')}
${rootOther.join('\n')}
}
${prefTokens(true)}
/* more contrast chosen: a light or dark area keeps its theme, as under the system setting below */
:root[data-ak-pref-contrast="more"] ${LIGHT_DARK} {\n${semLD.join('\n')}\n${compBind.join('\n')}\n}
:root[data-ak-pref-contrast="more"] [data-theme="light"] {\n${shadowsFor('light').join('\n')}\n}
[data-ak-platform="web"]:not([data-theme]) { color-scheme: light; }
${IN_HC} {\n${semLD.join('\n')}\n${compBind.join('\n')}\n}
:is([data-theme="dark"], [data-theme="hc"], [data-theme="hc-dark"]) [data-theme="light"] {\n${shadowsFor('light').join('\n')}\n}
[data-theme="dark"] {\n${shadowsFor('dark').join('\n')}\n}
@media (prefers-color-scheme: dark) { :root:not([data-theme]):not([data-ak-platform="web"]) {\n${shadowsFor('dark').join('\n')}\n}
:root:not([data-theme]):not([data-ak-platform="web"]) [data-theme="light"] {\n${shadowsFor('light').join('\n')}\n} }
[data-theme="hc"] {\n${semFixed('hc').join('\n')}\n${shadowsFor('hc').join('\n')}\n}
[data-theme="hc-dark"] {\n${semFixed('hc-dark').join('\n')}\n${shadowsFor('hc-dark').join('\n')}\n}
${insideOther('hc')}, ${insideOther('hc-dark')} {\n${compBind.join('\n')}\n}
@media (prefers-contrast: more) { :root:not([data-theme]):not([data-theme]) {\n  --border-width-control: var(--border-width-strong);\n${semHC.join('\n')}\n${shadowsFor('hc').join('\n')}\n}
:root:not([data-theme]) ${LIGHT_DARK} {\n${semLD.join('\n')}\n${compBind.join('\n')}\n}
:root:not([data-theme]) [data-theme="light"] {\n${shadowsFor('light').join('\n')}\n} }
}
@layer ak.base {
${BASE}}
${typeClasses.map((c) => `@layer ak.base { ${c} }`).join('\n')}
`;
w('exports/ak-default.css', EXPORT);
// The same file for browsers without light-dark() (1.0.1): every mode has its own complete block, also for the OS settings, and the base layer is the same. tokens.css has
// no base layer, so a page that loaded it as a fallback had no density, no high-contrast border width, no reduced motion and no Arabic type.
const OS = (m: M.Mode, sel: string) => `${sel} {\n  color-scheme: ${isDark(m) ? 'dark' : 'light'};\n${themeBlock(m, false)}\n${isHC(m) ? '  --border-width-control: var(--border-width-strong);\n' : ''}}`;
w('exports/ak-default-fallback.css', `/* ${NAME} ${M.VERSION} — the same as exports/ak-default.css for browsers without light-dark(). Load one of the two, then exports/ak-components.css.
   Generated by source/build.ts; never edit by hand. It follows the OS settings in the same way; only one case differs: an element inside the page that has
   data-ak-platform="web" and no data-theme keeps the mode of the page. Put data-ak-platform on <html>. */
@layer ak.tokens, ak.base, ak.components, ak.utilities;
@layer ak.tokens {
:root { color-scheme: light; }
${TOKENS_CSS.slice(0, TOKENS_CSS.indexOf(typeClasses[0]))}
@media (prefers-color-scheme: dark) { ${OS('dark', ':root:not([data-theme]):not([data-ak-platform="web"])')} }
@media (prefers-contrast: more) { ${OS('hc', ':root:not([data-theme]):not([data-theme])')} }
@media (prefers-contrast: more) { @media (prefers-color-scheme: dark) { ${OS('hc-dark', ':root:not([data-theme]):not([data-theme]):not([data-ak-platform="web"])')} } }
}
@layer ak.base {
${BASE}}
${typeClasses.map((c) => `@layer ak.base { ${c} }`).join('\n')}
`);

// ───────────────────────── fonts (self-host contract)
w('exports/fonts/font-face.css', `/* ${NAME} ${M.VERSION} — @font-face rules for products. Copy the folder exports/fonts/ to /assets/fonts/ and load this file before exports/ak-default.css.
   Web uses every face; Admin and APP use neither Fraunces nor Amiri (exports/fonts/README.md). Generated from fonts.json by source/build.ts; never edit by hand. */\n${fontRules('/assets/fonts/')}\n`);

// ───────────────────────── DTCG 2025.10
const NESTED: string[] = []; // DTCG tokens that sit under another token: always a build failure (1.0.0: size.sidebar renamed to size.sidebar.expanded, allowlist removed)
const set = (tree: any, path: string[], tok: any) => { let d = tree; for (const p of path.slice(0, -1)) { d = d[p] ??= {}; if ('$value' in d) NESTED.push(`${path.join('.')} under ${p}`); } if (d[path.at(-1)!]) throw new Error(`DTCG path collision: ${path.join('.')}`); d[path.at(-1)!] = tok; }; // a token should never have children (round 1, D-10: listed in build-report.json as dtcgNested)
const ref = (name: string) => `{${dpath(name).join('.')}}`;
const dim = (v: string) => { const m = v.match(/^(-?[\d.]+)(px|rem)$/)!; return { value: +m[1], unit: m[2] }; };
const rgbaObj = (s: string) => { const [r, g, b, al] = readRgba(s); return { colorSpace: 'srgb', components: [r / 255, g / 255, b / 255].map((x) => +x.toFixed(4)), alpha: al, hex: '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('') }; };
const pxv = (value: number) => ({ value, unit: 'px' });
const shadowObj = (s: string) => shadowLayers(s).map((L) => ({ color: rgbaObj(L.color), offsetX: pxv(L.x), offsetY: pxv(L.y), blur: pxv(L.blur), spread: pxv(L.spread), inset: L.inset }));
const SCHEMA = 'https://www.designtokens.org/schemas/2025.10/format.json';
const base: any = { $schema: SCHEMA, $description: `${NAME} ${M.VERSION} — base set: primitives, non-color (semantic aliases), typography, motion, component tokens.` };
for (const [k, p] of Object.entries(M.PRIMS)) set(base, dpath(k), { $type: 'color', $value: { colorSpace: 'oklch', components: p.lch, hex: p.hex }, $description: primNote(k, p) });
for (const [k, v] of Object.entries(M.ALPHA)) set(base, dpath(k), { $type: 'color', $value: rgbaObj(v), $description: 'Primitive alpha.' });
for (const v of M.SPACE_SCALE) set(base, ['space', String(v)], { $type: 'dimension', $value: { value: v, unit: 'px' }, $description: `Primitive space step ${v}px.` });
for (const [n, [v, u]] of Object.entries(M.SPACE_SEM)) set(base, dpath(n), { $type: 'dimension', $value: `{space.${v}}`, $description: u });
for (const [n, v, u, al] of [...M.RADIUS, ...M.SIZE, ...M.BORDER, ...M.BLUR]) { const rel = v.match(/^([\d.]+)(em|ch|dvh)$/); set(base, dpath(n), rel ? { $type: 'number', $value: +rel[1], $description: u, $extensions: { 'com.ak-core': { css: v, unit: rel[2] } } } : { $type: 'dimension', $value: al ? ref(al) : dim(v), $description: u }); } // em, ch and dvh depend on the font or the screen: number + unit extension
for (const [n, v, u] of [...M.OPACITY, ...M.ZINDEX]) set(base, dpath(n), { $type: 'number', $value: +v, $description: u });
for (const [n, v, u, al] of M.CHART) set(base, dpath(n), /px$/.test(v) ? { $type: 'dimension', $value: al ? ref(al) : dim(v), $description: u } : { $type: 'number', $value: +v, $description: u });
for (const [n, v, u] of M.TEXT) set(base, dpath(n), n.startsWith('font-weight') ? { $type: 'fontWeight', $value: +v, $description: u } : { $type: 'number', $value: +v, $description: u });
for (const [n, v, u] of M.LAYOUT) {
  if (/px$|rem$/.test(v)) set(base, dpath(n), { $type: 'dimension', $value: dim(v), $description: u });
  else { const [, num, unit] = v.match(/^([\d.]+)(ch|%)?$/)!; set(base, dpath(n), { $type: 'number', $value: +num, $description: u, ...(unit ? { $extensions: { 'com.ak-core': { css: v, unit } } } : {}) }); }
}
for (const [n, a, b, u] of M.SECTION_SPACE) set(base, dpath(n), { $type: 'dimension', $value: { value: b, unit: 'px' }, $description: `${u} Fluid ${a}→${b}px.`, $extensions: { 'com.ak-core': { css: M.clamp(a, b) } } });
for (const [n, v, u, al] of M.DURATION) set(base, dpath(n), { $type: 'duration', $value: al ? ref(al) : { value: +v.replace('ms', ''), unit: 'ms' }, $description: u });
for (const [n, , u, al] of M.DISTANCE) set(base, dpath(n), { $type: 'dimension', $value: ref(al!), $description: u });
for (const [n, v, u, al] of M.EASING) set(base, dpath(n), { $type: 'cubicBezier', $value: al ? ref(al) : v.match(/[\d.]+/g)!.map(Number), $description: u });
for (const s of SPR) {
  set(base, ['motion', 'spring', s.name.replace('spring-', ''), 'stiffness'], { $type: 'number', $value: s.k, $description: `${s.u} Spring stiffness (critically damped).` });
  set(base, ['motion', 'spring', s.name.replace('spring-', ''), 'damping'], { $type: 'number', $value: s.damping, $description: 'Damping = 2·√(k·m) → ζ = 1, zero overshoot.' });
  set(base, ['motion', 'spring', s.name.replace('spring-', ''), 'mass'], { $type: 'number', $value: s.m, $description: 'Mass.' });
  set(base, ['motion', 'spring', s.name.replace('spring-', ''), 'settle'], { $type: 'duration', $value: { value: s.ms, unit: 'ms' }, $description: 'Settle time (99.9%).', $extensions: { 'com.ak-core': { cssEasing: s.linear } } });
}
for (const [k, v] of Object.entries(M.FAMILIES_CSS)) set(base, ['font', k], { $type: 'fontFamily', $value: v.split(',').map((x) => x.trim().replace(/"/g, '')), $description: `${k} family stack (Latin face first; Arabic falls through).` });
for (const [nm, fam, mn, mx, wt, lh, tr, ar, u] of M.TYPE) for (const [suf, smn, smx, swt, slh, str] of [['', mn, mx, wt, lh, tr], ['-ar', ar[0], ar[1], ar[2], ar[3], 0]] as const)
  set(base, ['typography', nm + suf], { $type: 'typography', $value: { fontFamily: `{font.${fam}}`, fontSize: { value: smx / 16, unit: 'rem' }, fontWeight: swt, lineHeight: slh, letterSpacing: { value: +(str * smx).toFixed(2), unit: 'px' } }, $description: suf ? `Arabic counterpart of ${nm}.` : u, $extensions: { 'com.ak-core': { fluid: M.clamp(smn, smx), letterSpacingEm: str, note: 'letterSpacing px is the 1440px reference; use letterSpacingEm in CSS.' } } });
for (const [k, [r, u]] of Object.entries(M.COMP)) set(base, dpath(k), { $type: 'color', $value: ref(r), $description: u });
for (const [k, s] of Object.entries(M.SHADOW)) if (s.aliasOf) set(base, dpath(k), { $type: 'shadow', $value: ref(s.aliasOf), $description: s.usage });
const modeSet = (m: M.Mode) => {
  const s: any = { $schema: SCHEMA, $description: `${NAME} ${M.VERSION} — semantic colors and elevation for mode "${m}".` };
  for (const [k, v] of Object.entries(M.SEM)) set(s, dpath(k), { $type: 'color', $value: ref(v[m]), $description: v.usage });
  for (const [k, v] of Object.entries(M.SHADOW)) if (!v.aliasOf) set(s, dpath(k), { $type: 'shadow', $value: shadowObj(v[m]), $description: v.usage });
  if (isHC(m)) set(s, ['border', 'width', 'control'], { $type: 'dimension', $value: '{border.width.strong}', $description: 'HC: control borders 2px.' });
  return s;
};
const densitySet = (d: M.Density) => {
  const s: any = { $schema: SCHEMA, $description: `${NAME} ${M.VERSION} — density "${d}".` };
  for (const [k, v] of Object.entries(M.DENSITY)) set(s, dpath(k), { $type: 'dimension', $value: dim(v[d]), $description: v.usage });
  return s;
};
// the motion level: the base set holds the values of standard, each motion set states all tokens of its level
const tokenAt = (tree: any, n: string) => dpath(n).reduce((o, p) => o[p], tree);
const motionSet = (l: M.MotionLevel) => { const s: any = { $schema: SCHEMA, $description: `${NAME} ${M.VERSION} — motion level "${l}".` };
  for (const [k, v] of Object.entries(M.MOTION)) set(s, dpath(k), { ...tokenAt(base, k), $value: ref(v[l]) }); return s; };
const motionSets = Object.fromEntries(M.MOTION_LEVELS.map((l) => [l, motionSet(l)]));
const modeSets = Object.fromEntries(MODES.map((m) => [m, modeSet(m)])), densitySets = Object.fromEntries(M.DENSITIES.map((d) => [d, densitySet(d)]));
lintFails.push(...dtcgProblems(base, modeSets, densitySets)); // aliases, types, cycles and finite values in all 12 combinations (1.0.1)
for (const l of M.MOTION_LEVELS) { const own = structuredClone(base); for (const k of Object.keys(M.MOTION)) Object.assign(tokenAt(own, k), tokenAt(motionSets[l], k)); // the same gate with the values of each level
  lintFails.push(...dtcgProblems(own, modeSets, densitySets).filter((x) => x.includes('motion.')).map((x) => `motion level ${l}: ${x}`)); w(`exports/dtcg/motion-${l}.tokens.json`, J(motionSets[l])); }
w('exports/dtcg/base.tokens.json', J(base));
for (const m of MODES) w(`exports/dtcg/mode-${m}.tokens.json`, J(modeSets[m]));
for (const d of M.DENSITIES) w(`exports/dtcg/density-${d}.tokens.json`, J(densitySets[d]));
const RESOLVER = {
  $schema: 'https://www.designtokens.org/schemas/2025.10/resolver.json', name: NAME, version: '2025.10',
  description: `${NAME} ${M.VERSION}. Inputs: {"mode": "${MODES.join('|')}", "density": "${M.DENSITIES.join('|')}", "motion": "${M.MOTION_LEVELS.join('|')}"}. Brand (brand layer): replace the base set's primitives; then, in the mode-light set, set the RGB of every shadow colour in elevation.1 to elevation.5 to the RGB of the brand's palette.neutral.12 (offsets, blur and alpha unchanged), and in the base set set palette.scrim.light to that RGB at alpha 0.48. The dark, hc and hc-dark shadows and scrims do not depend on the brand. The DTCG sets do not derive these values themselves; source/build.ts (buildShadows, scrimLight) applies exactly this rule to brand layers. Direction is not a token input.`,
  sets: { base: { description: 'Primitives, non-color, typography, motion, component tokens.', sources: [{ $ref: './base.tokens.json' }] } },
  modifiers: {
    mode: { description: 'Color mode', default: 'light', contexts: Object.fromEntries(MODES.map((m) => [m, [{ $ref: `./mode-${m}.tokens.json` }]])) },
    density: { description: 'Density: compact = Admin, default = Web, touch = APP + mobile Web', default: 'default', contexts: Object.fromEntries(M.DENSITIES.map((d) => [d, [{ $ref: `./density-${d}.tokens.json` }]])) },
    motion: { description: 'Motion level: quiet = Admin, standard = Web product pages and APP, expressive = marketing pages, by choice. Reduced motion is not a level: every distance and every duration of a movement is then 0', default: 'standard', contexts: Object.fromEntries(M.MOTION_LEVELS.map((l) => [l, [{ $ref: `./motion-${l}.tokens.json` }]])) },
  },
  resolutionOrder: [{ $ref: '#/sets/base' }, { $ref: '#/modifiers/mode' }, { $ref: '#/modifiers/density' }, { $ref: '#/modifiers/motion' }],
};
lintFails.push(...resolverProblems(RESOLVER));
w('exports/dtcg/ak-default.resolver.json', J(RESOLVER));

// ───────────────────────── Expo / React Native theme (FR-120, FR-141)
const nest = (entries: [string, unknown][], strip = 0) => { const o: any = {}; for (const [k, v] of entries) { const p = dpath(k).slice(strip).map(camel); let d = o; for (const s of p.slice(0, -1)) d = d[s] ??= {}; d[p.at(-1)!] = v; } return o; };
const colorsFor = (m: M.Mode, prims?: Record<string, { hex: string }>) => nest(Object.keys(M.SEM).map((k) => [k, resolve(k, m, 0, prims)] as [string, string]), 1);
// round 1 (D-10, Codex P1-01): only px/ms (or unitless) values become numbers; anything else fails the build instead of exporting null
const px = (v: string) => { const m = v.match(/^(-?[\d.]+)(px|ms)?$/); if (!m) throw new Error(`Expo export: ${v} is not a px/ms value`); return +m[1]; };
const REL = /^([\d.]+)(em|ch|dvh)$/; // sizes relative to the font or the screen: exported apart, as { value, unit }, because React Native has no em, ch or dvh
const rnType = Object.fromEntries(M.TYPE.flatMap(([nm, fam, , mx, wt, lh, tr, ar]) => [
  [camel(nm), { fontFamily: fam, fontSize: mx > 40 ? Math.round(mx * 0.6) : mx, lineHeight: Math.round((mx > 40 ? Math.round(mx * 0.6) : mx) * lh), fontWeight: String(wt), letterSpacing: +(tr * (mx > 40 ? mx * 0.6 : mx)).toFixed(2) }],
  [camel(nm) + 'Ar', { fontFamily: fam, fontSize: ar[1] > 40 ? Math.round(ar[1] * 0.6) : ar[1], lineHeight: Math.round((ar[1] > 40 ? Math.round(ar[1] * 0.6) : ar[1]) * ar[3]), fontWeight: String(ar[2]), letterSpacing: 0 }],
]));
// Every token that the Expo theme exports records its TS key here; token-map.csv takes ts_key from this map (round 2, D-10, DT2-03)
const TS_KEY = new Map<string, string>();
const tsRec = <T,>(root: string, name: string, key: string, v: T): [string, T] => { TS_KEY.set(name, root + tsMember(key)); return [key, v]; }; // tsMember: .name or ['2xl'] (1.0.1)
for (const k of Object.keys(M.SEM)) TS_KEY.set(k, `colors[mode]${dpath(k).slice(1).map(camel).map(tsMember).join('')}`);
const X = {
  space: Object.fromEntries([...M.SPACE_SCALE.map((v) => tsRec('space', `space-${v}`, `s${v}`, v)), ...Object.entries(M.SPACE_SEM).map(([k, [v]]) => tsRec('space', k, camel(k.replace('space-', '')), v))]),
  radius: Object.fromEntries(M.RADIUS.map(([k, v]) => tsRec('radius', k, camel(k.replace('radius-', '')), px(v)))),
  size: Object.fromEntries(M.SIZE.filter(([, v]) => !REL.test(v)).map(([k, v]) => tsRec('size', k, camel(k.replace('size-', '')), px(v)))),
  sizeRelative: Object.fromEntries(M.SIZE.filter(([, v]) => REL.test(v)).map(([k, v]) => { const m = v.match(REL)!; return tsRec('sizeRelative', k, camel(k.replace('size-', '')), { value: +m[1], unit: m[2] }); })),
  density: Object.fromEntries(M.DENSITIES.map((d) => [d, Object.fromEntries(Object.entries(M.DENSITY).map(([k, v]) => tsRec('density[density]', k, camel(k.replace('density-', '')), px(v[d]))))])),
  duration: Object.fromEntries(M.DURATION.map(([k, v]) => tsRec('duration', k, camel(k.replace(/^(motion-)?duration-|^motion-/, '')), px(v)))),
  distance: Object.fromEntries(M.DISTANCE.map(([k, v]) => tsRec('distance', k, camel(k.replace('motion-distance-', '')), px(v)))),
  borderWidth: Object.fromEntries(M.BORDER.filter(([k]) => k.startsWith('border-width-')).map(([k, v]) => tsRec('borderWidth', k, camel(k.replace('border-width-', '')), px(v)))),
  chart: Object.fromEntries(M.CHART.map(([k, v]) => tsRec('chart', k, camel(k.replace('chart-', '')), px(v)))),
  // the control border per mode (1.0.1): the same rule as border.width.control in the DTCG mode sets and [data-theme="hc"] in the base layer
  borderWidthControl: Object.fromEntries(MODES.map((m) => [m, px(M.BORDER.find(([k]) => k === (isHC(m) ? 'border-width-strong' : 'border-width-control'))![1])])),
  breakpoints: Object.fromEntries(M.LAYOUT.filter((r) => r[0].startsWith('bp-')).map(([k, v]) => tsRec('breakpoints', k, camel(k.replace('bp-', '')), px(v)))),
};
TS_KEY.set('border-width-control', 'borderWidthControl[mode]');
const FIRST_FACE = (v: string) => v.split(',')[0].replace(/"/g, '');
// Every exported object in one place (1.0.1): theme.ts is written from it and token-map.csv is checked against it, in both directions
const THEME = { colors: Object.fromEntries(MODES.map((m) => [m, colorsFor(m)])), ...X,
  motion: Object.fromEntries((['quiet', 'standard'] as const).map((l) => [l, Object.fromEntries(Object.entries(M.MOTION).map(([k, v]) => { const x = M.motionValue(v[l]); return [camel(k.replace('motion-', '')), x.startsWith('cubic') ? x.match(/[\d.]+/g)!.map(Number) : px(x)]; }))])),
  springs: Object.fromEntries(SPR.map((s) => [camel(s.name.replace('spring-', '')), { stiffness: s.k, damping: s.damping, mass: s.m, overshootClamping: true }])),
  fontFamilies: Object.fromEntries(Object.entries(M.FAMILIES_CSS).map(([k, v]) => [k, FIRST_FACE(v)])),
  fontFamiliesAr: Object.fromEntries(Object.entries(M.FAMILIES_CSS).map(([k, v]) => [k, k === 'mono' ? FIRST_FACE(v) : familiesOf(v)[1]])),
  type: rnType, textScales: M.TEXT_SCALES };
for (const k of Object.keys(M.FAMILIES_CSS)) TS_KEY.set(`font-${k}`, `fontFamilies${tsMember(k)}`);
for (const s of SPR) for (const f of ['stiffness', 'damping', 'mass']) TS_KEY.set(`${s.name}-${f}`, `springs${tsMember(camel(s.name.replace('spring-', '')))}.${f}`);
for (const [nm] of M.TYPE) for (const suf of ['', '-ar']) TS_KEY.set(`typography-${nm}${suf}`, `type${tsMember(camel(nm) + (suf ? 'Ar' : ''))}`);
// Values of theme.ts that no row of token-map.csv names, with the token they come from. The build fails on any other value without a row.
const TS_DERIVED: [RegExp, string][] = [[/^fontFamiliesAr\./, 'the first Arabic face of the stack font.<name> (mono keeps its Latin face)'], [/^springs\.\w+\.overshootClamping$/, 'always true: the springs do not overshoot'],
  [/^motion\.\w+\.\w+/, 'the motion-* tokens at that motion level; duration and distance hold the values of standard'], [/^borderWidth\.control$/, 'the light and dark value of borderWidthControl[mode]'], [/^textScales\.\w+/, 'the factor of each text size of the visitor, on every type size']];
w('exports/expo/theme.ts', `// ${NAME} ${M.VERSION} — Expo / React Native theme. Generated by source/build.ts; never edit by hand.
// Same token names as the web (camelCased paths). Resolved values per mode; springs for Reanimated withSpring().
// Display sizes are scaled ×0.6 for phone screens (APP never uses Web fluid sizes). Font family keys map to loaded font names in the app.
// exports/token-map.csv names the key of every token exported here (ts_key; [mode] / [density] = the active one); tokens without a ts_key are web-only.
// A key such as type.bodyMd names the whole style. Values without a row of their own: ${TS_DERIVED.map(([re, why]) => `${re.source.replace(/^\^|\$$/g, '').replace(/\\\.$/, '.*').replace(/\\w\+/g, '*').replace(/\\/g, '')} = ${why}`).join('; ')}.
export const modes = ${JSON.stringify(MODES)} as const;
export type Mode = (typeof modes)[number];
export const colors = ${J(THEME.colors)} as const; // keyed by Mode so colors[mode] type-checks (0.15.0: was hcDark)
export const space = ${J(X.space)} as const;
export const radius = ${J(X.radius)} as const;
export const size = ${J(X.size)} as const;
/** Sizes relative to the font or the screen (CSS em, ch, dvh). React Native has no relative units: multiply value by the fontSize of the text it applies to (em), by the digit advance of the face (ch), or by one hundredth of the window height (dvh). */
export const sizeRelative = ${J(X.sizeRelative)} as const;
export const density = ${J(X.density)} as const;
export const duration = ${J(X.duration)} as const;
/** How far something moves when it enters, at the motion level standard. */
export const distance = ${J(X.distance)} as const;
/** The tokens that depend on the motion level: motion.standard is the default of APP, motion.quiet is for calm products. The level expressive is for marketing pages on the Web only.
 * An easing holds the four numbers for Easing.bezier(). When the system asks for reduced motion, use 0 for every distance and duration here and keep duration.feedback for short fades. */
export const motion = ${J(THEME.motion)} as const;
export const springs = ${J(THEME.springs)} as const;
export const fontFamilies = ${J(THEME.fontFamilies)} as const;
/** Arabic faces (first Arabic family in each web stack); React Native has no font fallback lists. */
export const fontFamiliesAr = ${J(THEME.fontFamiliesAr)} as const;
export const borderWidth = ${J(X.borderWidth)} as const;
/** Shapes of every chart: line widths, points, bars, area, grid and height. The colours are colors[mode].dataviz. */
export const chart = ${J(X.chart)} as const;
/** Width of a control's border per mode: the high-contrast modes use 2 px. Use borderWidthControl[mode]; borderWidth.control is the light and dark value. */
export const borderWidthControl = ${J(X.borderWidthControl)} as const;
export const type = ${J(rnType)} as const;
export const breakpoints = ${J(X.breakpoints)} as const;
/** The factor on fontSize and lineHeight for the text size that a person chooses in the app, on top of the text size of the system. */
export const textScales = ${J(M.TEXT_SCALES)} as const;
`);
// A brand for Expo: the groups of theme.ts that a theme of tokens/theme.ts changes, whole, from the same values as exports/brands/<name>.css.
// Web-only values of a theme (section spacing, the motif, the level expressive) have no place here.
const expoBrand = (theme: THEME_FILE.Theme): Record<string, unknown> => {
  const ramps = { ...M.PRIMS, ...M.buildRamps(theme.colors) };
  const prims = { ...ramps, 'palette-scrim-light': { hex: M.scrimLight(ramps) } };
  const own = THEME_FILE.themeTokens(theme), families = Object.fromEntries(Object.entries({ ...M.FAMILIES_CSS }).map(([k, v]) => [k, own[`font-${k}`] ?? v]));
  const brand: Record<string, unknown> = {
    colors: Object.fromEntries(MODES.map((m) => [m, colorsFor(m, prims)])),
    radius: { ...X.radius, ...Object.fromEntries(Object.entries(theme.radius).map(([k, v]) => [camel(k.replace('radius-', '')), px(v)])) },
    space: { ...X.space, ...Object.fromEntries(Object.entries(THEME_FILE.spacingTokens(theme.spacing)).map(([k, v]) => [camel(k.replace('space-', '')), v] as const).filter(([k]) => k in X.space).map(([k, v]) => [k, px(v)])) },
    motionLevel: theme.motion === 'quiet' ? 'quiet' : 'standard',
  };
  if (Object.keys(theme.type).some((k) => /^font-(display|text|mono)$/.test(k))) {
    brand.fontFamilies = Object.fromEntries(Object.entries(families).map(([k, v]) => [k, FIRST_FACE(v)]));
    brand.fontFamiliesAr = Object.fromEntries(Object.entries(families).map(([k, v]) => [k, k === 'mono' ? FIRST_FACE(v) : familiesOf(v)[1]]));
  }
  const weight = theme.type['font-weight-display'];
  if (weight) brand.type = { ...rnType, ...Object.fromEntries(M.TYPE.flatMap(([nm, , , , wt, , , ar]) => ([[camel(nm), wt], [`${camel(nm)}Ar`, ar[2]]] as const)
    .filter(([, w0]) => String(w0) === M.TEXT.find(([n]) => n === 'font-weight-display')![1]).map(([key]) => [key, { ...rnType[key], fontWeight: weight }]))) };
  return brand;
};
const EXPO_BRANDS = Object.entries(THEME_FILE.THEMES).map(([name, t]): [string, string] => [name, `// ${NAME} ${M.VERSION} — brand "${name}" for Expo / React Native: a fictional test brand. Generated by source/build.ts; never edit by hand.
// Pass it to AkThemeProvider as brand. It holds the groups of ../theme.ts that the brand changes; the values are those of exports/brands/${name}.css.
${Object.entries(expoBrand(t)).map(([k, v]) => `export const ${k} = ${J(v)} as const;`).join('\n')}
`]);
for (const [name, text] of EXPO_BRANDS) w(`exports/expo/brands/${name}.ts`, text);
// every ts_key must resolve in the exported objects, in every mode and density, and every exported value must have a key or a documented source (1.0.1)
for (const [n, key] of TS_KEY) { const bad = tsKeyProblem(key, THEME); if (bad) lintFails.push(`exports/token-map.csv: ${n}: ${bad}`); }

// ───────────────────────── token map + prompt digest
const mapRows = [['token', 'dtcg_path', 'css_var', 'ts_key', 'layer', 'dtcg_extension'].join(',')];
// Where a token really is in the DTCG sets (1.0.1): fluid sizes and spring values live on a typography or spring token, in $extensions["com.ak-core"][<dtcg_extension>].
// A value that DTCG cannot write (a fluid clamp(), em, ch, %) is in the field "css"; $value is then only its fixed or unitless part.
const SPRING_NAMES = new Set(SPR.map((s) => s.name));
const dtcgPlace = (n: string): [string, string] => { const fl = /^font-size-(.+)$/.exec(n), sp = /^(duration|easing)-(spring-.+)$/.exec(n);
  if (fl) return [`typography.${fl[1]}`, 'fluid'];
  if (sp && SPRING_NAMES.has(sp[2])) return [`motion.spring.${sp[2].replace('spring-', '')}.settle`, sp[1] === 'easing' ? 'cssEasing' : ''];
  const own = dpath(n), tok = own.reduce<any>((o, k) => o?.[k], base);
  return [own.join('.'), tok?.$extensions?.['com.ak-core']?.css !== undefined ? 'css' : '']; };
const CSS_VALUE = new Map<string, string>(); // the first declaration of each custom property in tokens.css: light mode, default density
for (const m of TOKENS_CSS.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) if (!CSS_VALUE.has(m[1])) CSS_VALUE.set(m[1], m[2].trim());
for (const [k, v] of Object.entries(M.DENSITY)) CSS_VALUE.set(`--${k}`, v.default); // set per density in the base layer
const MAP: { name: string; path: string; field: string; key: string; hasVar: boolean }[] = [];
const addMap = (n: string, layer: string, noVar = false) => { const [p, ext] = noVar ? [n.startsWith('typography-') ? `typography.${n.slice(11)}` : `motion.${n.replaceAll('-', '.')}`, ''] : dtcgPlace(n);
  const bad = mapRowProblem(p, ext, base, modeSets, densitySets) ?? (noVar ? null : mapValueProblem(`--${n}`, p, ext, [base, modeSets.light, densitySets.default], CSS_VALUE)); if (bad) lintFails.push(`exports/token-map.csv: ${n}: ${bad}`);
  MAP.push({ name: n, path: p, field: ext, key: TS_KEY.get(n) ?? '', hasVar: !noVar }); mapRows.push([n, p, noVar ? '' : `--${n}`, TS_KEY.get(n) ?? '', layer, ext].join(',')); }; // ts_key: key in exports/expo/theme.ts, empty for web-only tokens; css_var is empty for a token that has no custom property of its own (springs, whole type styles)
// The layer comes from the token's definition, not from words in its name (1.0.1): semantic = an alias of another token, a space role, a section space, or one of these roles with a
// value of its own. Every other token of these families is a primitive, the control heights and dialog widths (size-*) too.
const ROLE_TOKENS = new Set(['border-width-control', 'motion-stagger', ...Object.keys(M.SPACE_SEM), ...M.SECTION_SPACE.map((r) => r[0]), ...[...M.RADIUS, ...M.SIZE, ...M.BORDER, ...M.OPACITY, ...M.TEXT, ...M.BLUR, ...M.ZINDEX, ...M.LAYOUT, ...M.DURATION, ...M.DISTANCE, ...M.EASING].filter((r) => r[3]).map((r) => r[0])]);
Object.keys(M.PRIMS).forEach((n) => addMap(n, 'primitive')); Object.keys(M.ALPHA).forEach((n) => addMap(n, 'primitive'));
Object.keys(M.SEM).forEach((n) => addMap(n, 'semantic')); Object.keys(M.COMP).forEach((n) => addMap(n, 'component'));
for (const fam of ['spacing', 'radius', 'size', 'border', 'opacity', 'text', 'blur', 'zIndex', 'layout', 'duration', 'distance', 'easing', 'fluidType'] as const) for (const t of (tokens as any)[fam].tokens) addMap(t.name, ROLE_TOKENS.has(t.name) ? 'semantic' : 'primitive');
M.CHART.forEach(([n]) => addMap(n, 'component')); Object.keys(M.DENSITY).forEach((n) => addMap(n, 'semantic (density)')); Object.keys(M.SHADOW).forEach((n) => addMap(n, M.SHADOW[n].aliasOf ? 'semantic' : 'primitive'));
Object.keys(M.FAMILIES_CSS).forEach((n) => addMap(`font-${n}`, 'primitive'));
for (const n of TS_KEY.keys()) if (/^(typography-|spring-)/.test(n)) addMap(n, n.startsWith('spring-') ? 'primitive' : 'semantic', true);
w('exports/token-map.csv', mapRows.join('\n') + '\n');
// against the rows that were written, not against TS_KEY: a key that is registered but gets no row is not in token-map.csv
lintFails.push(...themeCoverage(THEME, MAP.flatMap((r) => r.key || []), TS_DERIVED));
const digestRows = Object.keys(M.SEM).map((k) => `| \`--${k}\` | ${MODES.map((m) => resolve(k, m)).join(' | ')} |`);

// ── prompt digest: rules, core values and the component list (audit D-17)
const tokText = readFileSync(join(OUT, 'tokens.css'), 'utf8');
const firstVal = new Map<string, string>(); for (const m of tokText.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) if (!firstVal.has(m[1])) firstVal.set(m[1], m[2].trim());
const pick = (re: RegExp) => [...firstVal].filter(([k]) => re.test(k)).map(([k, v]) => `\`${k}\` ${v}`);
const DIGEST_EXTRA = `
## Rules of the system

Normative design rules of the system: they describe what an ${NAME} page is, and a design that breaks one is a defect. They are requirements for the product being designed.

1. Arabic RTL is the primary rendering and English LTR the second. Layout uses logical properties only (inline/block start/end), never left/right.
2. Digits are Western (\`-u-nu-latn\`); dates, numbers and money are formatted through Intl (foundations/08-locale.md). Arabic shows the currency after the number.
3. A view has one primary action, marked by the accent fill; accent text, borders, focus and selection inside components do not count against it. Most of the screen is neutral; the signature colour covers at most 3% of the area.
4. Every container has loading (skeleton), empty, error and, where relevant, no-access states; a page is never covered by one spinner.
5. Button labels are verb + noun; the system has no "OK" buttons and no "Are you sure?" prompts; destructive actions name the object and the consequence.
6. Every control has visible focus (the shared two-tone ring; a system-colour outline in forced colours). Every standalone control (buttons of every size, icon buttons, standalone links, chips and their remove buttons, field actions, tabs, pagination, nav items, checkboxes, switches, slider thumbs and tracks, calendar days, table sort buttons) is at least 44 px on a coarse pointer, at touch density, on Web and Admin below 768 px and inside APP, where controls are 48 px (APP is always touch density); links inside running text are exempt, and a calendar day on a narrow phone is as wide as its column (about 41 px at 320 px) at full height; at least 24 px elsewhere. Width and height both count.
7. Component code uses tokens only: no raw hex, px or ms. Components are the classes in exports/ak-components.css.
8. The component list below is complete: a component that is not listed is not part of the system; anything built from tokens outside it is marked unreviewed.
9. Sample data is fictional and domain-free (example.com, +00 000 000 0000, REQ-2026-xxxxxx, the placeholder currency ${SAMPLE_CURRENCY} shown as ${CURRENCY_SIGN}); real brands, people and markets do not appear (foundations/09-sample-data.md).

## Recipes

For a new product, foundations/12-recipes.md gives the page cards and their order, density, motion level and theme starting point for a public site, a self-service portal, an admin back office and a mobile app.

## Documents

Requirements and project documents (BRS, PRD, SRS, TRD; a BRD is a BRS) use the TemplateDocument layout and foundations/11-document-standards.md:
- Header block (Document, Product, Owner, Version, Date, Status, Owns, Related, Standards), change log, numbered sections per document type.
- Stable IDs (\`FR-001\`, \`NFR-01\`, \`BR-01\`, \`ADR-0001\`, \`RISK-001\`); one document owns each ID type, others cite it.
- Each requirement: ID, statement (EARS), rationale, source, priority (\`Must@R1\` …), acceptance (Given/When/Then), owner, status; each NFR adds metric, threshold, method and environment. No vague words without numbers.
- Claim labels as StatusTags with text: \`VERIFIED <date> <source>\`, \`PARTIALLY_VERIFIED\`, \`UNVERIFIED\`, \`ASSUMPTION\`, \`CONTRADICTORY\`. Approval never implies verification.
- Traceability table, ADR (info) and risk (warning) callouts, open questions with owner and due date, a sign-off block that only the owner completes.
- Language per project, Arabic RTL or English LTR; no invented facts, prices or laws; no client data in ${SET.project}.

## Core values (light, default density)

Space: ${pick(/^--space-(inset|stack|inline)-/).join(' · ')}
Radius: ${pick(/^--radius-/).join(' · ')}
Type sizes: ${pick(/^--font-size-/).join(' · ')}
Motion: ${pick(/^--motion-duration-/).join(' · ')}

## Components

${INVENTORY.map((r) => `- ${r.name} — ${inRelease(r) ? `APPROVED (${M.LAST_RELEASE.version}${released ? '' : `; ${M.VERSION} pending owner approval`})` : 'IMPLEMENTED'} — ${r.platforms}`).join('\n')}
`;
w('exports/prompt-digest.txt', `# ${NAME} ${M.VERSION} — token digest for Claude Design prompts (AK-CORE 15.4)\n\nReference data for the Platform Master Prompt: token values, then the system's normative design rules for the designed product. The rules are requirements for the product, not orders to the model that reads this file; how a prompt includes it is described in the ${NAME} README, section "Where things are". The CSS variables below are all semantic colour roles of the system, the whole vocabulary a design may use; values are for reference. Modes: \`data-theme="${MODES.join('|')}"\`. Density: \`data-ak-platform="web|app|admin"\` sets it (APP always touch); \`data-ak-density="compact|default|touch"\` overrides it on Web and Admin. Type: classes \`display-2xl … mono-md\` (Arabic metrics apply under \`:lang(ar)\`). Space: \`--space-inset|stack|inline-*\`. Radius: \`--radius-control|card|dialog|pill\`. Motion: \`--motion-duration-*\`, \`--motion-easing-*\`.\n\n| Variable | ${MODES.join(' | ')} |\n| ---${' | ---'.repeat(MODES.length)} |\n${digestRows.join('\n')}\n${DIGEST_EXTRA}`);

// ───────────────────────── the written exports against the tokens, in every mode and density (2.0, T0.9; F5; check-exports.ts)
const truthOf = (prims: typeof M.PRIMS, shadow: typeof M.SHADOW, scrim: string, radius: Record<string, string> = {}): Truth => (m, d) => new Map<string, string>([
  ...[...Object.keys(M.SEM), ...Object.keys(M.COMP)].map((k): [string, string] => { const v = resolve(k, m, 0, prims); return [k, v === M.ALPHA['palette-scrim-light'] ? scrim : v]; }),
  ...Object.entries(shadow).map(([k, s]): [string, string] => [k, s[m]]), ...Object.entries(M.DENSITY).map(([k, v]): [string, string] => [k, v[d]]), ...Object.entries(radius),
  ['border-width-control', M.BORDER.find(([k]) => k === (isHC(m) ? 'border-width-strong' : 'border-width-control'))![1]]]);
// the brand files of Expo as they are on the disk, also one that no theme writes any more
const EXPO_DIR = join(OUT, 'exports', 'expo', 'brands');
const expoBrands: Record<string, Record<string, unknown>> = {};
for (const f of existsSync(EXPO_DIR) ? readdirSync(EXPO_DIR) : []) expoBrands[f.replace(/\.ts$/, '')] = await import(pathToFileURL(join(EXPO_DIR, f)).href);
{ const own = truthOf(M.PRIMS, M.SHADOW, M.ALPHA['palette-scrim-light']), demo = truthOf(demoPrims, M.buildShadows(demoPrims), M.scrimLight(demoPrims), M.DEMO_RADIUS), css = out('exports/ak-default.css'), old = out('exports/ak-default-fallback.css'), brand = out(`exports/brands/${DEMO}.css`);
  const json = (f: string) => JSON.parse(out(`exports/dtcg/${f}.tokens.json`)), { DENSITIES } = M, onBrand = { 'data-ak-brand': DEMO };
  // tokens.css is for the previews: density and control border are in the base layer beside it, and it does not follow the settings of the system
  const page = `${out('tokens.css')}\n@layer ak.base { ${BASE} }`;
  lintFails.push(...cssProblems('exports/ak-default.css', css, own, MODES, DENSITIES), ...cssProblems('exports/ak-default-fallback.css', old, own, MODES, DENSITIES), ...cssProblems('tokens.css', page, own, MODES, DENSITIES, {}, false),
    ...cssProblems(`exports/brands/${DEMO}.css`, `${css}\n${brand}`, demo, MODES, DENSITIES, onBrand), ...cssProblems(`exports/brands/${DEMO}.css with ak-default-fallback.css`, `${old}\n${brand}`, demo, MODES, DENSITIES, onBrand),
    ...mapProblems(MAP, css, { base: json('base'), modes: Object.fromEntries(MODES.map((m) => [m, json(`mode-${m}`)])), densities: Object.fromEntries(DENSITIES.map((d) => [d, json(`density-${d}`)])) }, await import(pathToFileURL(join(OUT, 'exports/expo/theme.ts')).href), MODES, DENSITIES),
    ...Object.entries(THEME_FILE.THEMES).filter(([n]) => n !== DEMO).flatMap(([n, t]) => { const prims = { ...M.PRIMS, ...M.buildRamps(t.colors) };
      return cssProblems(`exports/brands/${n}.css`, `${css}\n${out(`exports/brands/${n}.css`)}`, truthOf(prims, M.buildShadows(prims), M.scrimLight(prims), t.radius as Record<string, string>), MODES, DENSITIES, { 'data-ak-brand': n }); }),
    ...expoBrandProblems(MAP, css, THEME, Object.fromEntries(Object.keys(THEME_FILE.THEMES).map((n) => [n, out(`exports/brands/${n}.css`)])), expoBrands, MODES),
    ...listProblems(JSON.parse(out('tokens.json')), out('exports/prompt-digest.txt'), own, MODES, DENSITIES, Object.keys(M.SEM))); }

// motion: every level, with and without reduced motion, in the written CSS; and the signature moments of the cards
lintFails.push(...['exports/ak-default.css', 'exports/ak-default-fallback.css'].flatMap((f) => motionProblems(f, out(f))), ...signatureProblems(M.SIGNATURE_MOMENTS, CARD_SOURCES.lint.map((c): [string, string] => [c, out(`components/${c}/preview.html`)])));

// ───────────────────────── markdown fragments → foundations
const fmt = (r: any, m: M.Mode) => { const x = r.res[m]; if (!x) return '—'; return `${x.ratio.toFixed(2)}${r.kind === 'exempt' ? '' : x.ok ? ' ✓' : ' ✗'}`; };
const kindL: Record<string, string> = { text: 'text ≥ 4.5 (HC ≥ 7)', large: 'large ≥ 3 (HC ≥ 7)', ui: 'UI ≥ 3', deco: `separator ≥ 1.2 (${NAME} floor, ASSUMPTION)`, exempt: 'disabled (exempt)' };
const FR: Record<string, string> = {
  CONTRAST_EXEMPT: ['| Role | Why it has no contrast pair |', '| --- | --- |', ...Object.entries(CONTRAST_EXEMPT).map(([r, why]) => `| \`${r}\` | ${why} |`)].join('\n'),
  CONTRAST: [`| Foreground | Background | Requirement | ${MODES.map(modeShort).join(' | ')} |`, `| --- | --- | ---${' | ---'.repeat(MODES.length)} |`, ...contrast.rows.map((r) => `| \`${r.fg}\` | \`${r.bg}\` | ${kindL[r.kind]} | ${MODES.map((m) => fmt(r, m)).join(' | ')} |`)].join('\n'),
  VIZ: ['| Mode | Normal | Protan | Deutan | Tritan |', '| --- | --- | --- | --- | --- |', ...MODES.map((m) => `| ${m} | ${viz.out[m].map((x) => `${x.min.toFixed(1)} (${x.pair})`).join(' | ')} |`)].join('\n'),
  RAMPS: ['| Ramp | ' + Array.from({ length: 12 }, (_, i) => i + 1).join(' | ') + ' |', '| --- |' + ' --- |'.repeat(12), ...RAMPS.flatMap((f) => ['', 'dark-'].map((d) => `| ${f}${d ? ' (dark)' : ''} | ` + Array.from({ length: 12 }, (_, i) => `\`${M.PRIMS[`palette-${f}-${d}${i + 1}`].hex}\``).join(' | ') + ' |'))].join('\n'),
  TYPE: ['| Style | Family | Latin size (360→1440) | Latin LH | Tracking | Arabic size | Arabic LH | Weight | Use |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |', ...M.TYPE.map(([nm, f, mn, mx, wt, lh, tr, ar, u]) => `| \`${nm}\` | ${f} | ${mn}→${mx}px | ${lh} | ${tr}em | ${ar[0]}→${ar[1]}px | ${ar[3]} | ${wt} / ar ${ar[2]} | ${u} |`)].join('\n'),
  DENSITY: ['| Variable | compact (Admin) | default (Web) | touch (APP, mobile Web) | Use |', '| --- | --- | --- | --- | --- |', ...Object.entries(M.DENSITY).map(([k, v]) => `| \`--${k}\` | ${v.compact} | ${v.default} | ${v.touch} | ${v.usage} |`)].join('\n'),
  SPRINGS: ['| Spring | Stiffness | Damping | Mass | Settle | CSS easing token | Use |', '| --- | --- | --- | --- | --- | --- | --- |', ...SPR.map((s) => `| \`${s.name}\` | ${s.k} | ${s.damping} | ${s.m} | ${s.ms}ms | \`--easing-${s.name}\` + \`--duration-${s.name}\` | ${s.u} |`)].join('\n'),
  MOTION_LEVELS: ['| Token | `quiet` | `standard` | `expressive` | Use |', '| --- | --- | --- | --- | --- |', ...Object.entries(M.MOTION).map(([k, v]) => `| \`${k}\` | ${M.MOTION_LEVELS.map((l) => (k.includes('-easing-') ? `\`${v[l]}\`` : `${M.motionValue(v[l])}`)).join(' | ')} | ${v.usage.replace('Semantic: ', '').replace(/^./, (c) => c.toUpperCase())} |`)].join('\n'),
  SIGNATURES: ['| Moment | Page | Purpose | Still alternative | Status |', '| --- | --- | --- | --- | --- |', ...M.SIGNATURE_MOMENTS.map((s) => `| \`${s.id}\` | ${s.card} | ${s.purpose} | ${s.still} | ${s.built ? 'IMPLEMENTED' : 'PLANNED'} |`)].join('\n'),
  VERSION: M.VERSION, RELEASE_STATUS: STATUS,
};
for (const [tpl, dest] of [['brand', 'foundations/01-brand-layer.md'], ['color', 'foundations/02-color.md'], ['type', 'foundations/03-typography.md'], ['layout', 'foundations/04-space-layout.md'], ['motion', 'foundations/05-motion.md'], ['gov', 'governance/governance.md'], ['data', 'foundations/09-sample-data.md'], ['content', 'foundations/10-content-glossary.md'], ['docs', 'foundations/11-document-standards.md'], ['recipes', 'foundations/12-recipes.md']]) {
  let t = readFileSync(join(HERE, 'templates', `${tpl}.md.tpl`), 'utf8');
  for (const [k, v] of Object.entries(FR)) t = t.replaceAll(`{{${k}}}`, v);
  for (const m of t.matchAll(/\{\{[A-Z_]+\}\}/g)) lintFails.push(`source/templates/${tpl}.md.tpl: ${m[0]} has no value`);
  w(dest, t);
}

// a recipe sends the reader to cards by name, so a name that no card has is a build error, not a dead end
{ const text = readFileSync(join(HERE, 'templates', 'recipes.md.tpl'), 'utf8'), cards = new Set(INVENTORY.map((r) => r.name));
  const named = [...new Set([...text.matchAll(/`([A-Z][A-Za-z0-9]*)`|\b(Template[A-Z][A-Za-z]*)/g)].map((m) => m[1] ?? m[2]))];
  if (!named.length) lintFails.push('source/templates/recipes.md.tpl: names no card');
  lintFails.push(...named.filter((n) => !cards.has(n)).map((n) => `source/templates/recipes.md.tpl: ${n} is no card`));
}

// ───────────────────────── unused-token gate (audit 2, T-06)
// Every token is either referenced by the reference CSS/previews or is a documented product-facing scale.
const PRODUCT_SCALE: [RegExp, string][] = [
  [/^palette-/, 'primitive; reached through semantic tokens'],
  [/^bp-/, 'breakpoint; consumed as {bp-*} placeholders at build time and as TS constants'],
  [/^(grid|container)-/, 'page grid for product layouts'],
  [/^color-dataviz-(cat|seq|div)-/, 'chart palettes for product charts (ChartKit shows cat-1…3)'],
  [/^(duration|easing)-/, 'motion primitives; semantic motion tokens alias them'],
  [/^(elevation|radius|space|z|blur)-/, 'scale step offered to product code'],
  [/^(opacity-disabled-media|size-control-(compact|default))$/, 'product-facing value (media dimming, control heights per density)'],
];
// Exact names (round 3, T-10): a new unused token in any family fails until it is used or added here on purpose
const PRODUCT_SCALE_NAMES = new Set(["blur-md", "blur-sm", "bp-2xl", "bp-3xl", "bp-lg", "bp-md", "bp-sm", "bp-xl", "bp-xs", "color-dataviz-cat-4", "color-dataviz-cat-5", "color-dataviz-cat-6", "color-dataviz-cat-7", "color-dataviz-cat-8", "color-dataviz-div-1", "color-dataviz-div-2", "color-dataviz-div-3", "color-dataviz-div-4", "color-dataviz-div-5", "color-dataviz-div-6", "color-dataviz-div-7", "color-dataviz-seq-1", "color-dataviz-seq-2", "color-dataviz-seq-3", "color-dataviz-seq-4", "color-dataviz-seq-5", "color-dataviz-seq-6", "color-dataviz-seq-7", "container-content", "container-full", "container-prose-ar", "container-wide", "duration-deliberate", "duration-instant", "duration-page", "easing-emphasized", "elevation-0", "elevation-3", "elevation-4", "elevation-5", "grid-columns-desktop", "grid-columns-mobile", "grid-columns-tablet", "grid-gutter-desktop", "grid-gutter-mobile", "grid-gutter-tablet", "grid-margin-desktop", "grid-margin-mobile", "grid-margin-tablet", "grid-margin-wide", "opacity-disabled-media", "radius-lg", "radius-md", "radius-none", "radius-xl", "size-control-compact", "size-control-default", "space-0", "space-128", "space-section-lg", "space-section-sm", "space-stack-2xl", "space-stack-3xl", "z-base", "z-dropdown", "z-overlay"]);
const unusedTokens: { name: string; reason: string }[] = []; const unusedFails: string[] = [];
{ const tokCss = readFileSync(join(OUT, 'tokens.css'), 'utf8');
  const defined = new Set([...tokCss.matchAll(/^\s*--([a-z0-9-]+)\s*:/gm)].map((m) => m[1]));
  const corpus = tokCss + readFileSync(join(OUT, 'components', 'bundle.css'), 'utf8') + readFileSync(join(OUT, 'exports', 'brands', `${DEMO}.css`), 'utf8') + readdirSync(join(OUT, 'components')).filter((c) => existsSync(join(OUT, 'components', c, 'preview.html'))).map((c) => readFileSync(join(OUT, 'components', c, 'preview.html'), 'utf8')).join('');
  const used = new Set([...corpus.matchAll(/var\(--([a-z0-9-]+)/g)].map((m) => m[1]));
  for (const n of [...defined].filter((d) => !used.has(d)).sort()) { const hit = PRODUCT_SCALE.find(([re]) => re.test(n)); if (hit && (n.startsWith('palette-') || PRODUCT_SCALE_NAMES.has(n))) unusedTokens.push({ name: n, reason: hit[1] }); else unusedFails.push(`tokens.css: --${n} is never used and is not a documented product scale`); } }

// ───────────────────────── domain-terms gate (1.0.0 content pass, CONFLICT-PREP-023; owner 2026-12-13): the term lists and matcher live in
// checks.ts (domainTermHits). Scope (content round 2, DTC-03): component cards (template source and built preview) and READMEs, foundations,
// exports, source templates, README.md, design-system.json, qa/aria snapshots, platforms/ (sources and manifests; lock files and node_modules are
// third-party data and are not scanned) and, when present beside this folder, tooling/claude/claudeai/ (the upload guide of claude.ai) and
// tooling/claude/project/skills/ak-default-documents/ (the skill that is uploaded there).
// Allowed only in history: governance/ (changelog, migration notes, history) and source/templates/gov.md.tpl. No allowlist of hits.
const domainFails: string[] = [];
const domainTermHits = 'off' in SET.domainWords ? () => [] : domainMatcher(SET.domainWords);
{ const walk = (d: string, base = OUT): string[] => readdirSync(join(base, d), { withFileTypes: true }).filter((e) => e.name !== 'node_modules').flatMap((e) => e.isDirectory() ? walk(join(d, e.name), base) : [join(d, e.name)]);
  const files = [...walk('components').filter((f) => /(preview\.html|README\.md)$/.test(f)), ...walk('foundations'), ...walk('exports').filter((f) => /\.(txt|ts|js|mjs|json|css|csv|md)$/.test(f) && !f.startsWith(join('exports', 'fonts', 'licenses'))), // a licence text is not ours to word
   
    ...readdirSync(join(HERE, 'previews')).map((f) => join('source', 'previews', f)), ...readdirSync(join(HERE, 'templates')).filter((f) => f !== 'gov.md.tpl').map((f) => join('source', 'templates', f)), 'README.md',
    'design-system.json', ...walk(join('qa', 'aria')), ...walk('platforms').filter((f) => !/package-lock\.json$/.test(f))];
  const strip = (s: string) => s.replace(/<style>[\s\S]*?<\/style>/g, (m) => m.replace(/[^\n]/g, ' '));
  for (const f of files) domainFails.push(...domainTermHits(f, strip(readFileSync(join(OUT, f), 'utf8'))));
  // outside this folder: the claude.ai guide and the skill that is uploaded there, scanned when the repository is present (not in a bare copy)
  for (const dir of [join('tooling', 'claude', 'claudeai'), join('tooling', 'claude', 'project', 'skills', 'ak-default-documents')]) {
    const at = join(OUT, '..', '..', dir);
    if (existsSync(at)) for (const f of walk('.', at)) domainFails.push(...domainTermHits(join(dir, f), readFileSync(join(at, f), 'utf8')));
  } }

// ───────────────────────── what is shipped carries no review notes and says "in development" while the version does; no released token name is gone without a row
{ const shipped = ['exports', 'components'].flatMap((d) => readdirSync(join(OUT, d), { recursive: true, encoding: 'utf8' }).map((f) => `${d}/${f.replaceAll('\\', '/')}`)).filter((f) => /\.(css|html|md|json|txt|ts|js|mjs|csv|svg)$/.test(f)).sort();
  if (shipped.length < 100) lintFails.push(`only ${shipped.length} shipped files were read for review notes`); lintFails.push(...shipped.flatMap((f) => reviewNoteProblems(f, out(f))));
  lintFails.push(...devWordingProblems(M.VERSION, ['tokens.json', 'foundations/06-component-inventory.md', 'governance/governance.md', ...shipped].map((f): [string, string] => [f, out(f)])));
  const names = new Set([...out('tokens.css').matchAll(/^\s*--([a-z0-9-]+)\s*:/gm)].map((m) => `--${m[1]}`));
  const governance = readFileSync(join(HERE, 'templates', 'gov.md.tpl'), 'utf8');
  lintFails.push(...renamedTokenProblems(JSON.parse(readFileSync(join(HERE, 'check-released.json'), 'utf8')), names, governance, M.LAST_RELEASE.version));
  const styled = shipped.filter((f) => /^exports\/ak-components\.css$|^components\/(bundle\.css|[^/]+\/preview\.html)$/.test(f)).map((f): [string, string] => [f, out(f)]);
  lintFails.push(...aliasReadProblems(styled, names, governance)); }

// ───────────────────────── no page and no style sheet asks another server for anything (2.0, T1.1; ADR-0022), not even in a comment
{ const files = [...readdirSync(OUT, { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/')).filter((f) => /^(components|exports|foundations|source|platforms)\/.*\.(css|html|tpl|md|json|ts|tsx|js|mjs|csv|txt)$/.test(f) && !/(^|\/)node_modules\/|package-lock\.json$|^source\/templates\/gov/.test(f)), 'tokens.css', 'README.md'];
  if (files.length < 100) lintFails.push(`only ${files.length} files were read for requests to another server`); for (const f of files) lintFails.push(...outsideRequests(f, out(f))); }

// ───────────────────────── report + gate
// A DTCG token never has children (DTCG 2025.10): no allowlist (round 2, D-10, Codex P1-01).
// the platform packages carry the version of the system (1.0.1)
lintFails.push(...versionProblems(['angular', 'expo'].flatMap((k) => ['package.json', 'package-lock.json'].map((f) => `platforms/${k}/${f}`)).map((f): [string, any] => [f, existsSync(join(OUT, f)) ? JSON.parse(readFileSync(join(OUT, f), 'utf8')) : null]), M.VERSION));
const fails = [...themeFails, ...contrast.fails, ...coverageFails, ...pairFails, ...viz.fails, ...tiers, ...lintFails, ...unusedFails, ...domainFails, ...NESTED.map((n) => `DTCG token nested under a token: ${n}`)];
w('source/build-report.json', J({ version: M.VERSION, generator: 'source/build.ts', pairsChecked: contrast.rows.length, modes: MODES, colorTokens: colors.length,
  viz: Object.fromEntries(MODES.map((m) => [m, viz.out[m].map((x) => ({ sim: x.sim, minDeltaE: +x.min.toFixed(1), pair: x.pair }))])), unusedProductScaleTokens: unusedTokens.length, unusedTokens, dtcgNested: NESTED, fails }));
if (fails.length) { console.error(`BUILD FAILED (${fails.length})\n` + fails.join('\n')); process.exit(1); }
console.log(`OK ${M.VERSION}: ${colors.length} color tokens, ${contrast.rows.length} pairs × ${MODES.length} modes (+ ${THEMES.map((t) => t.tag.slice(1, -2)).join(', ')}), CVD ok, tiers ok, lint ok, ${PREVIEWS.length} component previews, ${I.ICON_NAMES.length} icons; settings of ${SET.project}, domain words ${'off' in SET.domainWords ? `OFF (${SET.domainWords.off})` : `on (${SET.domainWords.english.length} English)`}`);
