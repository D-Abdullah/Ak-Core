// AK Default — reproducible QA runner (Node >= 22.18 runs .ts without flags; Playwright + axe-core, versions pinned in qa/package.json).
// Usage:  cd qa && npm ci && npx playwright install chromium && node run.ts [--modes light,dark,hc,hc-dark] [--densities default,compact,touch] [--only Button,Dialog] [--aria] [--visual [--compare dir]] [--jobs n] [--part i/n]
// Parts (2.0, T0.6): the work is split by cost into --jobs parts (default: half of the processors, at most 6; --jobs 1 is a serial run). Each part is a process with its own Chromium and
// writes only results/part-<i>-of-<n>.json; gate-parts.ts joins them, and refuses (exit 2) when a part is missing, empty, doubled or not of this run. --part i/n runs one part alone.
// Only a run of every card, mode and density with --aria is the gate and writes qa/results/latest.json. Any other run says PARTIAL and writes qa/results/partial.json.
// Densities (round 2, D-10, Codex P2-QA-01): reflow, clipping, containment and the 24 px target check run once per density the release claims
// (at least 24 px, no spacing exception; default = the card as authored; compact and touch set data-ak-density on <html>; parts that declare their own platform or density keep it).
// Targets (one check for every pass; round 2 of 1.0.1, R2-P2-QA-01 to 03): each target has the minimum of its own context, 48 px inside data-ak-platform="app", 44 px in a touch
// context (coarse pointer, touch density, Web and Admin below 768 px, or a set --ak-hit), 24 px elsewhere. It is measured at 320, 390, 640, 1024 and 1280 px in each density, at 360 px
// with touch density, with a coarse pointer at 360, 390, 1024 and 1280 px, right to left, and at 1280 px in dark and high contrast. A ::before/::after area counts only after
// hit-testing; links inside running text are exempt (WCAG 2.5.8 inline exception); no two unrelated targets overlap. The one exception to the size is the day of a calendar
// that is too narrow for seven targets (see TARGETS).
// D-10 round-3 review fixes: range-slider thumbs are hit-tested; the focus walk fails loudly when it reaches its cap
// before it wraps (Codex P2-03); under reduced motion no transition moves anything and no animation runs (Codex P2-04); the computed density
// is asserted for every platform × density (DT3-02); frozen grid columns never cover a cell scrolled into view (DD3-05).
// D-10 round-4 review fixes: every card is also run as an Arabic RTL document (<html lang="ar" dir="rtl">: axe, id references, focus walk,
// reflow, containment, frozen columns, coarse touch targets) and must contain an Arabic RTL panel; findings carry their direction (Codex
// P2-CSSQA-01). The coarse passes assert that (pointer: coarse) matches and --ak-hit is the touch target, and fail loudly if not (Codex
// P2-CSSQA-02); they run at 360, 390, 1024 and 1280 px (DD4-04). A node that sticks out of the viewport is reported when it is the outermost
// one or escapes the box of its overflowing ancestor (Codex P2-CSSQA-03). Frozen grid columns are checked at every 10 px from 320 to 800 px
// (DT4-01). The active descendant (option, tree item, grid cell) must paint a visible cue, in every mode and in forced colours (DD4-06). Focus screenshots
// are taken once the paint is stable (two equal frames), so load cannot change the counts (DT4-07).
// Containment (round 1, D-10): text cut without an ellipsis, flex/grid children escaping their container and text overflowing a visible box, at 320/390/640 (each density) and with text spacing.
// Media queries (round 2, Codex P2-CSS-01): every media query in the page's stylesheets is parsed and evaluated; an invalid one is a finding.
// Not covered: rings that appear only after a transition-delay (transitions are disabled to compare end states). Hover and pressed contrast is checked (first 40 interactive elements per page plus one per further variant; see states()), not for a control without text or icon (a switch, a field). A contrast node that axe leaves undecided is measured by the runner. Needs people or devices: screen-reader speech, real devices, 200 % browser zoom beyond the 640 px reflow approximation.
// --visual writes qa/visual/*.png (4 mode/width pairs); add --compare <baseline dir> to report pixel changes for review.
// --aria compares each card's Playwright ARIA snapshot (names, roles, states) with qa/aria/<Card>.yml and fails on any difference; --aria --update rewrites them after review.
// Fonts: the gate loads the files of the families in qa/shipped-fonts.json and asks the browser which font it drew with (gate-fonts.ts). While none ships it says so.
// Exit code 1 when any finding is not listed in qa/accepted.json; exit code 2 when the run is refused and has no result.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, mkdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { MEDIA_QUERY_SOURCE } from '../source/media-grammar.ts';
import { cardPath, serve } from './card-page.ts';
import { faceId, fontsUsed, readFonts } from './gate-fonts.ts';
import { amountOf, byPlace, fewer, keyOf, valid, worse, type Known } from './gate-known.ts';
import { contrastReport } from './gate-contrast.ts';
import { isTemplate, LIMITS, pageSpeed, PROFILE, speedReport } from './gate-speed.ts';
import { loadSteady } from './gate-load.ts';
import { merge, split, startParts, treeHash, type Finding, type Part, type Unit } from './gate-parts.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
function usage(msg: string): never { console.error(`qa/run.ts: ${msg}`); process.exit(2); }
// axe-core is the pinned dependency and nothing else (1.0.1 audit, P2-27): no path override; its version must equal the exact pin in qa/package.json and its
// bytes the reviewed SHA-256 below (change both in the same commit). The identity is written to qa/results/latest.json
const AXE_SHA256 = '880970c081707360e64f34cea25ff91892f5bc95675b0776925b9709dd8a68bb'; // axe-core 4.10.3, axe.min.js
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const axeId = { version: require('axe-core/package.json').version as string, sha256: createHash('sha256').update(AXE).digest('hex') };
const axePin = JSON.parse(readFileSync(join(HERE, 'package.json'), 'utf8')).devDependencies['axe-core'];
if (axeId.version !== axePin || axeId.sha256 !== AXE_SHA256) usage(`axe-core is ${axeId.version} (sha256 ${axeId.sha256}), expected ${axePin} (sha256 ${AXE_SHA256}); run npm ci`);
// D-10 round-5 review fixes (Codex R-01): a given --only/--modes/--densities needs a non-empty value of known names, so a typo cannot pass an empty run
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); if (i < 0) return d; const v = process.argv[i + 1];
  if (v === undefined || v.startsWith('--') || !v.split(',').some((x) => x.trim())) usage(`--${k} needs a non-empty comma-separated list`); return v; };
const list = (k: string, d: string, known?: readonly string[]) => { const v = arg(k, d).split(',').map((x) => x.trim()).filter(Boolean);
  const bad = known ? v.filter((x) => !known.includes(x)) : []; if (bad.length) usage(`unknown --${k} value(s): ${bad.join(', ')} (known: ${known!.join(', ')})`); return [...new Set(v)]; };
const MODES = list('modes', 'light,dark,hc,hc-dark', ['light', 'dark', 'hc', 'hc-dark']);
const ONLY = list('only', '');
const DENSITIES = list('densities', 'default,compact,touch', ['default', 'compact', 'touch']);
// Accepted entries are scoped: rule + page + mode (+ maxNodes, + detail pattern) so one entry cannot hide new failures (round 5, T-15).
// Round 1 (D-10, Codex P2-01): page and mode are required, and reflow entries must bound the node count; an unscoped entry fails the run.
// Round 2 (Codex P2-QA-01): findings carry their density; an entry with "density" matches that density only, one without it matches each
// density's run separately (its maxNodes and detail bounds apply per run, so a density cannot add nodes under another's entry).
// D-10 round-4 review fixes (Codex P2-CSSQA-01): findings also carry their direction (ltr = the card as authored, rtl = the Arabic RTL document);
// an entry with "dir" matches that direction only, one without it matches each direction's run separately, with the same per-run bounds.
type Accepted = { rule: string; page: string; mode: string; density?: string; dir?: string; maxNodes?: number; maxWidth?: number; detail?: string; reason: string };
const ACCEPTED: Accepted[] = JSON.parse(readFileSync(join(HERE, 'accepted.json'), 'utf8'));
// 1.0.1 audit (P2-12, P2-13): contrast and overflow entries also pin what they accept with a whole-string detail pattern (^…$), and overflow entries bound the page width (maxWidth, px)
// The pattern of a contrast or overflow entry is the text itself, escaped: an alternative or a wildcard beside the reviewed words would accept anything
const LITERAL = /^\^(?:\\[^A-Za-z0-9]|[^\\^$.*+?()[\]{}|])*\$$/;
const badAccepted = ACCEPTED.filter((a) => !a.page || !a.mode || !a.reason || (/horizontal-scroll|color-contrast|clipped/.test(a.rule) && a.maxNodes === undefined) || (/clipped|escapes/.test(a.rule) && !a.detail)
  || (/horizontal-scroll|color-contrast/.test(a.rule) && !LITERAL.test(a.detail ?? '')) || (a.rule === 'horizontal-scroll' && a.maxWidth === undefined)
  // round 2, R2-P2-QA-10: a contrast entry states the reviewed colours of every node it accepts (no pattern in their place) and that the node is no enabled control
  || (a.rule === 'color-contrast' && ((a.detail ?? '').match(/ \\\[(?:not a control|inactive control)\\\] #[0-9a-f]{6} on #[0-9a-f]{6}/g) ?? []).length !== a.maxNodes));
if (badAccepted.length) { console.error(`qa/accepted.json: entries must name page, mode and reason; horizontal-scroll/color-contrast/clipping need maxNodes and a detail pattern (for the first two ^…$ around the literal text, every special sign escaped); horizontal-scroll needs maxWidth; color-contrast needs the state and the exact colours of each node:\n${JSON.stringify(badAccepted, null, 1)}`); process.exit(2); }
// Known findings (2.0, T0.6): faults of cards that a stricter check found and a later task repairs. They do not fail the gate, they are printed as an open list; a finding that is not
// listed fails, and so does a place with more faults or a weaker measure than its entry says (gate-known.ts), and an entry (each of its places) that no longer matches or matches less often. The list is no exception: it must be empty for a release (tooling/validators/ds-qa-round.sh)
const KNOWN: Known[] = JSON.parse(readFileSync(join(HERE, 'known-findings.json'), 'utf8'));
const badKnown = KNOWN.filter((k) => !valid(k));
if (badKnown.length) usage(`qa/known-findings.json: an entry needs card, check, rule, finding, places (each with its number of faults, or their measures from the weakest) and the task that repairs it (T2.1):\n${JSON.stringify(badKnown, null, 1)}`);
const HARNESS_NOISE = new Set(['landmark-one-main', 'page-has-heading-one', 'region', 'landmark-unique', 'landmark-main-is-top-level', 'landmark-no-duplicate-main', 'landmark-complementary-is-top-level']);

const SHIPPED: string[] = JSON.parse(readFileSync(join(HERE, 'shipped-fonts.json'), 'utf8')), FONTS = readFonts(ROOT, SHIPPED);
const NO_FONTS = !SHIPPED.length && !FONTS.problems.length ? 'no shipped fonts yet (qa/shipped-fonts.json is empty): drawn with the fonts of this computer' : '';
const CARDS = readdirSync(join(ROOT, 'components')).filter((c) => existsSync(join(ROOT, 'components', c, 'preview.html')));
const unknownOnly = ONLY.filter((c) => !CARDS.includes(c)); if (unknownOnly.length) usage(`unknown --only card(s): ${unknownOnly.join(', ')}`);
const pages = CARDS.filter((c) => !ONLY.length || ONLY.includes(c)).sort();
if (!pages.length) usage('no cards selected');
// Release inventory (1.0.1 audit, P2-11): qa/cards.json lists every card by name; a missing, duplicate or unexpected preview, or an ARIA baseline of a card that is not listed, stops the run
{ const want: string[] = JSON.parse(readFileSync(join(HERE, 'cards.json'), 'utf8')); const diff = (a: string[], b: string[]) => a.filter((x) => !b.includes(x));
  const aria = existsSync(join(HERE, 'aria')) ? readdirSync(join(HERE, 'aria')).map((f) => f.replace(/\.yml$/, '')) : [];
  const bad = [['listed twice in qa/cards.json', want.filter((x, i) => want.indexOf(x) !== i)], ['listed in qa/cards.json but without components/<Card>/preview.html', diff(want, CARDS)], ['with a preview but not listed in qa/cards.json', diff(CARDS, want)], ['with an ARIA baseline but not listed in qa/cards.json', diff(aria, want)]].filter(([, x]) => x.length);
  if (bad.length) usage(`the cards do not match the release inventory: ${bad.map(([k, x]) => `${k}: ${(x as string[]).join(', ')}`).join('; ')}`); }
// Visual baselines (1.0.1 audit, P2-24): --compare reads every expected image before anything is written; a missing folder, a missing or damaged image, or the
// output folder itself as the baseline stops the run. So does a baseline image that is the same file on disk as any image in the output folder, under whatever name
// (a hard link has its own path: round 2, DS102B-11); and no output is written in place: put() writes a new file and renames it, so a linked file keeps its bytes
const SHOTS = [['light', 1280], ['light', 390], ['dark', 1280], ['hc-dark', 390]] as const;
const shotFile = (c: string, mode: string, width: number) => `${c}-${mode}-${width}.png`;
// declared here: a run in parts joins them (finish) before the pages of a single run are defined
const AGAIN = 'pages loaded again after a network change';
const put = (file: string, data: string | Buffer) => { const t = `${file}.${process.pid}.tmp`; rmSync(t, { force: true }); writeFileSync(t, data, { flag: 'wx' }); renameSync(t, file); };
const VISUAL = process.argv.includes('--visual'), cmp = arg('compare', ''), baseline = new Map<string, Buffer>();
if (cmp && !VISUAL) usage('--compare needs --visual');
if (cmp) { const out = join(HERE, 'visual'); if (!existsSync(cmp)) usage(`--compare: no folder ${cmp}`);
  const real = (p: string) => (existsSync(p) ? realpathSync(p) : p); if (real(cmp) === real(out)) usage('--compare must not be the output folder qa/visual');
  const id = (p: string) => { const s = statSync(p); return `${s.dev}:${s.ino}`; }, outputs = new Map<string, string>(existsSync(out) ? readdirSync(out).filter((f) => existsSync(join(out, f))).map((f) => [id(join(out, f)), f]) : []);
  const bad: string[] = []; for (const c of pages) for (const [mode, width] of SHOTS) { const f = shotFile(c, mode, width), p = join(cmp, f);
    const same = existsSync(p) ? outputs.get(id(p)) : undefined; if (same) { bad.push(`${f} (is the output file qa/visual/${same})`); continue; }
    try { const b = readFileSync(p); if (b.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || b.subarray(-8, -4).toString('latin1') !== 'IEND') bad.push(`${f} (not a complete PNG)`); else baseline.set(f, b); } catch { bad.push(`${f} (missing or unreadable)`); } }
  if (bad.length) usage(`--compare: ${bad.length} baseline image(s) cannot be used: ${bad.slice(0, 8).join(', ')}${bad.length > 8 ? ', …' : ''}`); }
// The parts of this run (2.0, T0.6). The density matrix is a unit of its own, so it runs once in the whole gate and not once per part
const MATRIX = '(density matrix)', UNITS = [MATRIX, ...pages];
const numberOf = (k: string, d: number) => { const v = arg(k, String(d)); if (!/^[1-9]\d?$/.test(v)) usage(`--${k} needs a number from 1 to 99`); return Number(v); };
const PART = (() => { if (!process.argv.includes('--part')) return null; const m = /^([1-9]\d?)\/([1-9]\d?)$/.exec(arg('part', '')); if (!m || Number(m[1]) > Number(m[2])) return usage('--part needs i/n, such as 2/6'); return { part: Number(m[1]), of: Number(m[2]) }; })();
if (PART && process.argv.includes('--jobs')) usage('--part and --jobs exclude each other');
const CHILD = !!PART && !!process.send; if (CHILD) process.on('disconnect', () => process.exit(3)); // started by another run.ts: it ends with that run
const JOBS = PART ? PART.of : Math.min(numberOf('jobs', Math.max(1, Math.min(6, Math.floor(availableParallelism() / 2)))), pages.length);
if (JOBS > pages.length) usage(`${pages.length} card(s) cannot fill ${JOBS} parts`);
const ARIA = process.argv.includes('--aria'), UPDATE = process.argv.includes('--update');
const RESULTS = join(HERE, 'results'), partFile = (p: number, of: number) => join(RESULTS, `part-${p}-of-${of}.json`), SECONDS = join(RESULTS, 'part-seconds.json');
// What a card costs: the seconds of the last whole gate on this machine (not in git), or an estimate from its markup, since each control is focused, hovered and pressed in several modes and a grid
// is swept over 49 widths. It decides the balance of the parts only, never what is checked
const last: Record<string, number> = (() => { try { return JSON.parse(readFileSync(SECONDS, 'utf8')); } catch { return {}; } })();
const cost = (c: string) => { if (c === MATRIX) return 0; if (last[c] > 0) return last[c]; const html = readFileSync(join(ROOT, 'components', c, 'preview.html'), 'utf8');
  return 20 + (html.match(/<(button|a|input|select|textarea|summary)\b/g) ?? []).length + (/\bak-grid\b/.test(html) ? 100 : 0); };
const PLAN = split(UNITS, cost, JOBS, MATRIX);
const WANT = { tree: treeHash(ROOT, UPDATE ? ['qa/aria'] : []), options: { modes: MODES, densities: DENSITIES, only: ONLY, aria: ARIA, update: UPDATE, visual: VISUAL, compare: !!cmp }, units: UNITS };
const EVERYTHING = !ONLY.length && MODES.length === 4 && DENSITIES.length === 3 && !PART; // only then can an accepted entry be called stale
const partial = [PART && `part ${PART.part} of ${PART.of}`, ONLY.length > 0 && `cards ${ONLY.join(', ')}`, MODES.length < 4 && `modes ${MODES.join(', ')}`, DENSITIES.length < 3 && `densities ${DENSITIES.join(', ')}`, (!ARIA || UPDATE) && 'ARIA snapshots not compared'].filter(Boolean) as string[];

// Joins the parts, writes the result and ends the process. A run that cannot be joined has no result: it neither writes one nor leaves the exit code of a good run
function finish(parts: Part[], also: string[] = []): never {
  const plan = PART ? [PLAN[PART.part - 1]] : PLAN, units = PART ? plan[0] : UNITS;
  const { problems, counts, findings, used, speed, tools } = merge({ ...WANT, units }, plan, PART ? parts.map((p) => ({ ...p, part: 1, of: 1 })) : parts); problems.unshift(...also);
  if (treeHash(ROOT, UPDATE ? ['qa/aria'] : []) !== WANT.tree) problems.push('the files of the design system changed during the run');
  if (problems.length) usage(`no result, the parts are not one complete run:\n  ${problems.join('\n  ')}`);
  // an accepted entry that matched nothing in a full run is stale: it must be removed, not kept as a blanket exception (round 1, P2-01). Only the joined run can know it
  if (EVERYTHING) ACCEPTED.forEach((a, i) => { if (!used.has(i)) findings.push({ check: 'accepted', rule: 'accepted-unused', page: a.page, mode: a.mode, detail: `qa/accepted.json entry for ${a.rule} matched nothing; remove it` }); });
  if (EVERYTHING) for (const f of FONTS.faces) if (!counts[faceId(f)]) findings.push({ check: 'fonts', rule: 'font-face-unused', page: '(fonts)', mode: 'all', detail: `${f.family} ${f.weight} (exports/fonts/${f.file}): no card is drawn with it` });
  const open: Finding[] = [], met = byPlace(findings), place = (k: Known, p: string) => keyOf(k.card, k.check, k.rule, k.finding, p), listed = new Map(KNOWN.flatMap((k) => Object.entries(k.places).map(([p, amount]) => [place(k, p), { k, p, amount }] as const)));
  const isKnown = new Set([...met].filter(([key]) => listed.has(key)).flatMap(([, fs]) => fs)); for (const f of findings.splice(0)) (isKnown.has(f) ? open : findings).push(f);
  for (const [key, { k, p, amount }] of listed) { const why = met.has(key) && worse(amountOf(met.get(key)!), amount); if (why) findings.push({ check: 'known', rule: 'known-finding-worse', page: k.card, mode: p, detail: `qa/known-findings.json: ${k.rule} "${k.finding.slice(0, 80)}" is worse than its entry: ${why}; repair what is new` }); }
  // a run that checked a card in every mode and density knows whether its entries still match
  if (MODES.length === 4 && DENSITIES.length === 3) for (const k of KNOWN.filter((x) => EVERYTHING || units.includes(x.card))) { const gone = Object.entries(k.places).filter(([p, amount]) => { const fs = met.get(place(k, p)); return fewer(fs && amountOf(fs), amount); }).map(([p]) => p);
    if (gone.length) findings.push({ check: 'known', rule: 'known-finding-gone', page: k.card, mode: gone[0], detail: `qa/known-findings.json: ${k.rule} "${k.finding.slice(0, 80)}" no longer matches, or matches less often, at ${gone.join(', ')}; remove what is repaired`, nodes: gone.length }); }
  const done = units.filter((u) => u !== MATRIX).length;
  mkdirSync(RESULTS, { recursive: true });
  if (!partial.length) put(SECONDS, JSON.stringify(Object.fromEntries(parts.flatMap((p) => p.done.map((u) => [u.page, u.seconds])))));
  put(join(RESULTS, partial.length ? 'partial.json' : 'latest.json'), JSON.stringify({ ...(partial.length ? { partial } : {}), tools, fonts: NO_FONTS || SHIPPED, pages: done, modes: MODES, densities: DENSITIES, counts, ...(Object.keys(speed).length ? { speed } : {}), findings, open }, null, 1));
  if (!partial.length) put(join(RESULTS, 'contrast-apca.md'), contrastReport()); // APCA values of the colour pairs: information, never a finding
  // the report is written only when the run measured every template, so it never holds a part of them
  const templates = CARDS.filter(isTemplate).sort(); if (templates.length && templates.every((c) => speed[c])) put(join(RESULTS, 'page-speed.md'), speedReport(templates.map((c) => [c, speed[c]])));
  console.log(`\n${done} pages · ${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(' · ')}`);
  console.log(`FONTS: ${NO_FONTS || SHIPPED.join(', ')}`);
  console.log(`RELOADS after a network change: ${counts[AGAIN] ?? 0}`);
  for (const [c, s] of Object.entries(speed)) console.log(`PAGE SPEED ${c}: LCP ${s.lcp} ms, CLS ${s.cls}`);
  if (partial.length) console.log(`PARTIAL RUN, not the gate: ${partial.join('; ')}`);
  const by: Record<string, number> = {}; for (const f of findings) by[`${f.check}/${f.rule}`] = (by[`${f.check}/${f.rule}`] ?? 0) + 1;
  if (open.length) { const mine = KNOWN.filter((k) => Object.keys(k.places).some((p) => met.has(place(k, p)))); console.log(`OPEN LIST (qa/known-findings.json): ${open.length} known finding(s) in ${mine.length} entries, to be repaired before the release`);
    for (const k of mine) console.log(`  ${k.task} ${k.card}: ${k.check}/${k.rule} at ${Object.keys(k.places)[0]}${Object.keys(k.places).length > 1 ? ` and ${Object.keys(k.places).length - 1} more` : ''}: ${k.finding.slice(0, 140)}`); }
  console.log(findings.length ? `FINDINGS ${findings.length}: ${JSON.stringify(by)}` : `QA OK${partial.length ? ' (partial)' : ''}: 0 findings outside qa/accepted.json${open.length ? ` and ${open.length} on the open list` : ''}`);
  process.exit(findings.length ? 1 : 0);
}
// Every page is loaded over HTTP from the folder of the design system (F2): a wrong path of an image, a font or a style sheet is a failed request, and so a finding. The shipped faces come first
const HEAD = `<style>${FONTS.css}</style><link rel="icon" href="data:,"><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components/bundle.css">`;
// dir "rtl" makes the whole document Arabic RTL (D-10 round-4 review fixes, P2-CSSQA-01); panels that declare their own dir and lang keep them
const page = (c: string, mode: string, density = 'default', dir = 'ltr', first = '') => { const html = readFileSync(join(ROOT, 'components', c, 'preview.html'), 'utf8');
  if (!html.includes('<html lang="en">')) throw new Error(`${c}: preview.html must start with <html lang="en"> (the runner sets mode, density and direction there)`);
  if (!html.includes('<head>')) throw new Error(`${c}: preview.html must hold a plain <head> (the runner adds the CSS there)`);
  return html.replace('<head>', () => `<head>${first}${HEAD}`).replace('<html lang="en">', `<html lang="${dir === 'rtl' ? 'ar' : 'en'}"${dir === 'rtl' ? ' dir="rtl"' : ''} data-theme="${mode}"${density === 'default' ? '' : ` data-ak-density="${density}"`}>`); };

let now: Unit; const done: Unit[] = []; // the unit that is being checked, and those that are finished
const begin = (page: string) => { const t = performance.now(); now = { page, seconds: 0, counts: {}, findings: [], used: [] }; return () => { now.seconds = Math.round((performance.now() - t) / 100) / 10; done.push(now); if (CHILD) process.send!(page); }; };
const add = (f: Finding) => { const hit = ACCEPTED.findIndex((a) => a.rule === f.rule && a.page === f.page && a.mode === f.mode && (a.density === undefined || a.density === (f.density ?? 'default')) && (a.dir === undefined || a.dir === (f.dir ?? 'ltr')) && (a.maxNodes === undefined || (f.nodes ?? 1) <= a.maxNodes) && (a.maxWidth === undefined || (f.width ?? Infinity) <= a.maxWidth) && (a.detail === undefined || new RegExp(a.detail).test(f.detail)));
  if (hit < 0) now.findings.push(f); else if (!now.used.includes(hit)) now.used.push(hit); };
const bump = (k: string, n = 1) => { now.counts[k] = (now.counts[k] ?? 0) + n; };

// In-page helpers (run in the browser)
const ID_REFS = `(() => { const bad = []; const ids = new Map();
  document.querySelectorAll('[id]').forEach((e) => ids.set(e.id, (ids.get(e.id) || 0) + 1));
  for (const [id, n] of ids) if (n > 1) bad.push('duplicate id #' + id);
  for (const a of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-activedescendant', 'aria-owns', 'aria-errormessage', 'aria-details', 'headers', 'list', 'form'])
    document.querySelectorAll('[' + a + ']').forEach((e) => e.getAttribute(a).split(/\\s+/).filter(Boolean).forEach((id) => { if (!document.getElementById(id)) bad.push(a + ' -> #' + id); }));
  document.querySelectorAll('label[for]').forEach((l) => { const t = document.getElementById(l.htmlFor); if (!t) bad.push('label for -> #' + l.htmlFor); else if (!t.matches('input, select, textarea, button, meter, output, progress')) bad.push('label for -> non-labelable #' + l.htmlFor); });
  document.querySelectorAll('a[href^="#"]').forEach((a) => { const id = a.getAttribute('href').slice(1); if (id && !document.getElementById(id)) bad.push('href -> #' + id); });
  return { checked: document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls],[aria-activedescendant],label[for]').length, bad }; })()`;
// demo: the element's own demo focus state, or its field wrapper's (.ak-control / composer within 2 levels), never a generic ancestor (round 6, T-22)
// floor (2.0, PRB-DS-227): the pixels that a cue needs. WCAG 2.2, 2.4.13 measures a cue against a line of 2 px around the control, 4 x (width + height) px. Half of it is asked: a line of 1 px
// around the whole control, or 2 px along half of it. 2.4.13 is level AAA; a line on one or two sides only stays a finding. A wrapped link counts its longest line, a hidden checkbox or radio a box of 24 px, a field its .ak-control, each as far as the screen shows it.
// ring: the outermost of the three ancestors whose look changes with the focus; if another stop lies in it, walk() compares the two
const FOCUS_STEP = `(() => { const e = document.activeElement; if (!e || e === document.body) return null;
  if (e.dataset.qaSeen) return { again: true, first: e.dataset.qaSeen === 'first', name: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 40) }; e.dataset.qaSeen = document.querySelector('[data-qa-seen]') ? '1' : 'first';
  const chain = [e]; let a = e.parentElement; for (let i = 0; i < 3 && a; i++) { chain.push(a); a = a.parentElement; }
  const vis = (s) => [s.boxShadow, s.outlineStyle === 'none' || /rgba\\(0, 0, 0, 0\\)|transparent/.test(s.outlineColor) || parseFloat(s.outlineWidth) === 0 ? 'no-outline' : s.outlineColor + s.outlineWidth, s.borderColor, s.backgroundColor].join('|');
  const f = chain.map((x) => vis(getComputedStyle(x))); e.blur(); const u = chain.map((x) => vis(getComputedStyle(x))); e.focus({ preventScroll: true });
  const r = e.getBoundingClientRect(); window.__qaRing = chain.filter((x, i) => i > 0 && f[i] !== u[i]).pop() || null;
  const own = [...((e.matches('input, select, textarea') && !e.matches('[type=checkbox], [type=radio], [type=range]') && e.closest('.ak-control')) || e).getClientRects()].sort((a, b) => b.width - a.width)[0] || r;
  const nominal = e.matches('[type=checkbox], [type=radio], [type=range]') && (r.width < 12 || r.height < 12 || getComputedStyle(e).opacity === '0' || e.type === 'range'), W = nominal ? 24 : Math.min(own.width, innerWidth), H = nominal ? 24 : Math.min(own.height, innerHeight);
  return { floor: Math.max(20, Math.round(2 * (W + H))), name: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 40), styleChanged: f.some((x, i) => x !== u[i]), demo: e.getAttribute('data-ak-state') === 'focus' || [e.parentElement, e.parentElement && e.parentElement.parentElement].some((w) => w && w.matches('.ak-control[data-ak-state="focus"], .ak-chat__composer[data-ak-state="focus"]')), box: { x: Math.max(0, r.left - 8), y: Math.max(0, r.top - 8), width: r.width + 16, height: r.height + 16 }, visible: r.width > 0 && r.height > 0 }; })()`;
// Moves the focus to another stop inside the ring of the current one (not another radio button of its group); null: there is none
const FOCUS_TWIN = `(() => { const e = document.activeElement, g = window.__qaRing; if (!g) return null; const radio = (x) => x.matches('input[type=radio]') && e.matches('input[type=radio]') && x.name === e.name;
  const o = [...g.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]')].find((x) => x !== e && x.tabIndex >= 0 && !x.matches(':disabled') && !radio(x) && x.checkVisibility({ visibilityProperty: true }) && !x.closest('[inert]') && x.getClientRects().length);
  if (!o) return null; window.__qaEl = e; o.focus({ preventScroll: true }); if (document.activeElement !== o) { e.focus({ preventScroll: true }); return null; } return (o.getAttribute('aria-label') || o.textContent || o.tagName).trim().replace(/\\s+/g, ' ').slice(0, 40); })()`;
// Tab stops the walk did not reach (1.0.1 audit, P2-21): every rendered, enabled element in the Tab order, one per radio group (the browser stops once per
// group), nothing under [inert], and only the content of an open modal <dialog> (the rest of the page is inert while it is open)
const FOCUS_MISSED = `(() => { const modal = [...document.querySelectorAll('dialog:modal')].pop(), group = (e) => e.matches('input[type=radio]') && e.name ? [...document.querySelectorAll('input[type=radio]')].filter((r) => r.name === e.name && r.form === e.form) : [e];
  const all = [...document.querySelectorAll('a[href], area[href], button, input:not([type=hidden]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]')].filter((e) => e.tabIndex >= 0 && !e.matches(':disabled') && e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert]') && (!modal || modal.contains(e)));
  return all.filter((e) => !group(e).some((r) => r.dataset.qaSeen) && group(e).find((r) => all.includes(r)) === e).map((e) => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 40)); })()`;
// Clip = the focused element plus up to 3 ancestors that are not much bigger (where rings are drawn: control wrapper, label of a hidden input, stretched-link card), + 8 px
const FOCUS_BOX = `(() => { const e = document.activeElement; let r = e.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
  let a = e.parentElement; for (let i = 0; i < 3 && a; i++, a = a.parentElement) { const q = a.getBoundingClientRect(); if (q.width * q.height > 400000) break; L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
  const x = Math.max(0, Math.floor(L - 8)), y = Math.max(0, Math.floor(T - 8));
  return { x, y, width: Math.max(1, Math.min(innerWidth - x, Math.ceil(R - L + 16))), height: Math.max(1, Math.min(innerHeight - y, Math.ceil(B - T + 16))) }; })()`;
// Colour helpers shared by CONTRAST and STATE_RATIO (1.0.1 audit, P2-19): paint() composites a colour (or nothing) at element n over every background from
// n to the root in paint order, and applies each element's opacity once, to everything painted inside that element (group opacity). Opaque white is the canvas.
// onImage runs when a background image is visible behind the result. Ratios are never rounded before a comparison (P2-18); show() rounds down for messages.
const PAINT = `const rgb = (c) => { const m = c.match(/^rgba?\\(([^)]+)\\)$/); if (!m) { if (!c || /^(none|url\\(|context-)/.test(c)) return null; // no plain colour
      const x = new OffscreenCanvas(1, 1).getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; } const v = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 }; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (t, c) => { const k = c.a * (1 - t.a); return { r: t.r + c.r * k, g: t.g + c.g * k, b: t.b + c.b * k, a: t.a + k }; }; // t premultiplied, c not
  const fade = (c, a) => ({ ...c, a: c.a * a });
  const paint = (n, top, onImage) => { const none = { r: 0, g: 0, b: 0, a: 0 }; let p = over(none, top || none);
    for (let x = n; x; x = x.parentElement) { const s = getComputedStyle(x); if (onImage && p.a < 0.999 && s.backgroundImage && s.backgroundImage !== 'none') onImage();
      const c = rgb(s.backgroundColor); if (c) p = over(p, c); const o = parseFloat(s.opacity); p = { r: p.r * o, g: p.g * o, b: p.b * o, a: p.a * o }; }
    return over(p, { r: 255, g: 255, b: 255, a: 1 }); };
  const show = (r) => (Math.floor(r * 1000) / 1000).toFixed(3);`;
const CONTRAST = `(() => { ${PAINT} // round 5, T-14: SVG text (axe skips it) and WCAG 1.4.11 control boundaries
  const bad = [];
  document.querySelectorAll('svg text').forEach((t) => { const s = getComputedStyle(t), c0 = rgb(s.fill); if (!c0 || !t.textContent.trim()) return; // computed fill-opacity is inherited: it already holds an ancestor's value
    const r = ratio(paint(t, fade(c0, parseFloat(s.fillOpacity || '1'))), paint(t)); const big = parseFloat(s.fontSize) >= 24; if (r < (big ? 3 : 4.5)) bad.push('svg text "' + t.textContent.trim().slice(0, 20) + '" ' + show(r)); });
  document.querySelectorAll('input:not([type=hidden]):not([type=range]):not(:disabled), select:not(:disabled), textarea:not(:disabled), .ak-control').forEach((e) => {
    if (e.closest('.ak-control') && e !== e.closest('.ak-control') || e.closest('[aria-disabled="true"], [data-disabled]') || getComputedStyle(e).opacity === '0') return;
    const s = getComputedStyle(e); if (parseFloat(s.borderTopWidth) === 0 && parseFloat(s.borderBottomWidth) === 0) return;
    const c0 = rgb(s.borderBottomColor); if (!c0 || c0.a === 0) return; // a border is painted over the control's own background (unless that is clipped inside it) and judged against what surrounds the control
    const line = s.backgroundClip.includes('border-box') ? paint(e, c0) : paint(e.parentElement, fade(c0, parseFloat(s.opacity)));
    const r = ratio(line, paint(e.parentElement)); if (r < 3) bad.push('control border ' + (e.getAttribute('aria-label') || e.className || e.tagName).toString().slice(0, 30) + ' ' + show(r)); });
  return bad.slice(0, 8); })()`;
// scrollWidth and scrollHeight count only what goes past the end of a box. Text that a transform, a negative margin or a position moves past its start, or past either side, is found by its
// own place (R2-GATE-01); text inside a nested box that clips or scrolls is judged there, and a
// box does not clip a fixed or absolute element whose containing block lies outside it
const CLIPPED = `(() => { const moved = (e) => { const b = e.getBoundingClientRect(), L = b.left + e.clientLeft, T = b.top + e.clientTop, R = L + e.clientWidth, w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const p = n.parentElement; if (!n.textContent.trim() || p.closest('.ak-sr-only, svg') || !p.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    let x = p, out = ''; for (;; x = x.parentElement) { const s = getComputedStyle(x); if (s.transform !== 'none' || (out === 'absolute' && s.position !== 'static')) out = ''; if (x === e) break;
      if (!out && /hidden|clip|auto|scroll|inset\\(50%\\)/.test(s.overflowX + s.overflowY + s.clipPath)) break; if (/absolute|fixed/.test(s.position)) out = s.position; }
    if (x !== e || out) continue;
    const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width && q.height && (q.left < L - 1 || q.right > R + 1 || (q.top + q.bottom) / 2 < T)) return true; } return false; };
  return [...document.querySelectorAll(document.querySelector('.pv-panel, .pv-mode') ? '.pv-panel *, .pv-mode *, body > *' : 'body *')].filter((e) => {
  if (e.closest('.ak-sr-only') || e.classList.contains('ak-sr-only') || e.matches('input, textarea, select')) return false;
  const s = getComputedStyle(e); if (/inset\\(50%\\)/.test(s.clipPath) || !/hidden|clip/.test(s.overflowX + s.overflowY)) return false; // only the visually-hidden pattern (clip-path: inset(50%)) is skipped (round 5, T-16)
  if (s.textOverflow === 'ellipsis' && /nowrap|pre/.test(s.whiteSpace) && !(e.scrollHeight > e.clientHeight + 1 && /hidden|clip/.test(s.overflowY))) return false; // single-line ellipsis: judged by CONTAIN (needs the full text in a title)
  return e.scrollWidth > e.clientWidth + 1 || (/hidden|clip/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1) || moved(e);
}).slice(0, 40).map((e) => (e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 60)); })()`;
// Round 1 (D-10, P2-01): nodes = outermost elements that stick out of the viewport, so an accepted artboard cannot hide a second overflow.
// D-10 round-4 review fixes (Codex P2-CSSQA-03): a node is also reported when it sticks out of the viewport AND escapes the box of its nearest
// ancestor that sticks out (a descendant overflowing an accepted artboard is a second node, so a maxNodes: 1 entry no longer matches).
const OVERFLOWERS = `(() => { const W = document.documentElement.clientWidth; const out = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > W + 1 || r.left < -1); };
  const up = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (out(a)) return a; return null; };
  // the part of e that can paint: its box cut by every ancestor up to a that clips in the inline axis (overflow other than visible, svg viewports)
  const escapes = (e, a) => { const r = e.getBoundingClientRect(); let L = r.left, R = r.right; const q = a.getBoundingClientRect();
    if (getComputedStyle(e).position !== 'fixed') for (let x = e.parentElement; x; x = x.parentElement) { const s = getComputedStyle(x); /* a fixed node is not clipped by its ancestors */ if (s.overflowX !== 'visible' || (x.namespaceURI === 'http://www.w3.org/2000/svg' && x.tagName === 'svg' && s.overflow !== 'visible')) { const b = x.getBoundingClientRect(); L = Math.max(L, b.left); R = Math.min(R, b.right); } if (x === a) break; }
    return R > L && (R > q.right + 1 || L < q.left - 1); };
  const all = [...document.body.querySelectorAll('*')].filter((e) => { if (e.closest('.ak-sr-only') || !out(e)) return false; const a = up(e); return !a || escapes(e, a); });
  return all.map((e) => (e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 40)); })()`;
// 2.0, T0.6 (F4, PRB-DS-229): the scroll width of a page grows only at its end edge. What leaves it at the start edge (left in a left-to-right page) can never be reached and does not
// change that width, and neither does a fixed part at any edge. Reported: a visible text, picture or control of which more than 1 px lies there after every ancestor that clips has cut it
const OFF_PAGE = `(() => { const W = document.documentElement.clientWidth, rtl = getComputedStyle(document.documentElement).direction === 'rtl', out = [];
  for (const e of document.body.querySelectorAll('*')) { if (e.closest('.ak-sr-only') || (e.closest('svg') && e.tagName !== 'svg') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && !e.matches('a[href], button, input, select, textarea, summary, img, svg, video, canvas, [role], [tabindex]')) continue;
    const r = e.getBoundingClientRect(); let L = r.left, R = r.right, fixed = false; if (!r.width || !r.height) continue;
    for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/inset\\(50%\\)/.test(s.clipPath)) { R = L; break; }
      if (x !== e && s.overflowX !== 'visible') { const b = x.getBoundingClientRect(); L = Math.max(L, b.left); R = Math.min(R, b.right); } if (s.position === 'fixed') { fixed = true; break; } }
    if (R > L && (rtl ? R > W + 1 || (fixed && L < -1) : L < -1 || (fixed && R > W + 1))) out.push((e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 40) + ' at ' + Math.round(L) + ' to ' + Math.round(R) + ' px'); }
  return out; })()`;
// Round 1 (D-10, DD-02): containment. (a) text cut by overflow clip/hidden without a real single-line ellipsis; (b) children that escape a flex or grid
// container in the inline axis (long strings pushing past neighbours: grid/flex items keep min-size:auto); (c) text that overflows a visible box.
const CONTAIN = `(() => { const bad = []; const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const name = (e) => (e.className && e.className.baseVal === undefined && e.className ? e.className : e.tagName).toString().trim().split(/\\s+/)[0].slice(0, 40);
  const scope = [...document.querySelectorAll(document.querySelector('.pv-panel, .pv-mode') ? '.pv-panel *, .pv-mode *' : 'body *')].filter( // a hand-written card has no panel: its whole body counts
    (e) => !e.closest('.ak-sr-only, [aria-hidden="true"], svg, [hidden]') && !e.matches('input, textarea, select, option, br, wbr, progress, meter') && vis(e));
  let ellipsis = 0;
  const texts = (e) => { const out = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { let x = n.parentElement;
    while (x !== e && !x.matches('.ak-sr-only, [aria-hidden="true"], svg') && getComputedStyle(x).overflowX === 'visible') x = x.parentElement; if (x === e) out.push(n); } return out; };
  for (const e of scope) { const s = getComputedStyle(e);
    if (/inset\\(50%\\)/.test(s.clipPath)) continue;
    const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    // 1.0.1 audit, P2-26: an ellipsis container whose label sits in nested elements is judged by the text it renders (a descendant that clips its own text is judged on its own)
    const runs = text ? [e] : s.textOverflow === 'ellipsis' && /hidden|clip/.test(s.overflowX) ? texts(e) : [], drawn = runs.filter((n) => n.textContent.trim()); // a space between two spans is part of the label (round 2, DS102B-13)
    if (/hidden|clip/.test(s.overflowX) && drawn.length) { const q = drawn.map((n) => { const rg = document.createRange(); rg.selectNodeContents(n); return rg.getBoundingClientRect(); }); const r = e.getBoundingClientRect();
      if (q.some((t) => t.width > 0 && (t.right > r.right + 1 || t.left < r.left - 1))) { const flat = (x) => x.replace(/\\s+/g, ' ').trim(), full = flat(runs.map((n) => n.textContent).join('')), titles = [e.parentElement, e, ...(text ? [] : drawn.map((n) => n.parentElement))].map((x) => flat((x && x.getAttribute('title')) || ''));
        if (!(s.textOverflow === 'ellipsis' && /nowrap|pre/.test(s.whiteSpace))) bad.push('text cut without ellipsis: ' + name(e));
        else if (!titles.some((x) => x.includes(full))) bad.push('ellipsis without the full text in a title: ' + name(e)); else ellipsis++; } }
    else if (s.overflowX === 'visible' && text && s.display !== 'inline' && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) bad.push('text overflows its box: ' + name(e));
    if (/flex|grid/.test(s.display) && s.overflowX === 'visible') { const r = e.getBoundingClientRect();
      for (const c of e.children) { const cs = getComputedStyle(c); if (!vis(c) || c.closest('.ak-sr-only') || /absolute|fixed/.test(cs.position) || cs.transform !== 'none' || parseFloat(cs.marginLeft) < 0 || parseFloat(cs.marginRight) < 0) continue; // a negative margin is a designed outdent (optical alignment of icon buttons)
        const q = c.getBoundingClientRect(); if (q.right > r.right + 1 || q.left < r.left - 1) { bad.push('escapes ' + name(e) + ': ' + name(c)); break; } } } }
  return { bad: [...new Set(bad)].slice(0, 8), ellipsis }; })()`;
// Contract floors in px (1.0.1 audit, P2-15): written here, not read from the CSS under test, so a missing or wrong token cannot lower its own gate
const TARGET_MIN = 24, TOUCH_MIN = 44, APP_MIN = 48;
// Interactive ARIA roles (1.0.1, K-01): the widget roles of WAI-ARIA 1.2 (section 5.3.2), shared by the target, hover/pressed and active-descendant checks.
// A custom-role element is a pointer target whether or not it is focusable, so these roles count without a tabindex:
const WIDGET_ROLES = ['button', 'checkbox', 'combobox', 'link', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'radio', 'scrollbar', 'searchbox', 'slider', 'spinbutton', 'switch', 'tab', 'textbox', 'treeitem'];
// These roles are interactive only sometimes: a grid cell, header or row when it is a focus stop (any tabindex: roving focus uses -1), selectable or the
// active cell; a separator when it is a splitter (focusable or with a value). A plain one is static content and is not measured.
const CELLS = ['[role~=gridcell i]', '[role~=columnheader i]', '[role~=rowheader i]', '[role~=row i]', 'tr', 'td', 'th'].map((x) => `${x}:is([tabindex], [aria-selected], [data-active])`);
// role may hold a list of fallback roles: any widget role in the list counts ([role~=…], not only an exact value), so a list can never hide a target (DS101A-05).
// A native tr, td or th that is a focus stop, selectable or active counts like the explicit role.
const ROLE_SEL = [...WIDGET_ROLES.map((r) => `[role~=${r} i]`), ...CELLS, '[role~=separator i]:is([tabindex], [aria-valuenow])'].join(', ');
// Not listed on purpose: progressbar (read-only), tabpanel (content), and the composites grid, listbox, menu, menubar, radiogroup, tablist, tree and
// treegrid (containers: their items are the targets). Any of them with tabindex="0" is still measured by the last selector.
const TARGET_SEL = `a[href], button, input:not([type=hidden]), select, textarea, summary, ${ROLE_SEL}, [tabindex="0"]`;
// A tree item that owns a group is measured by its own row: the component's .ak-treeitem__row, else its first rendered child that is not the group and not
// hidden from people (DS101A-06: a hidden description before the row must not be measured instead of it). The item's box also holds its children and would hide a small row
const TREE_ROW = `if (e.matches('[role~=treeitem i]') && e.querySelector('[role~=group i]')) { const kids = [...e.children].filter((c) => !c.matches('[role~=group i], .ak-sr-only, [aria-hidden="true"]') && c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0); return kids.find((c) => c.matches('.ak-treeitem__row')) || kids[0] || e; }`;
// The minimum size of a target, decided in one place for every target, thumb and pass (round 2, R2-P2-QA-01), from the contract and the element's own context:
// 48 px in APP, 44 px in a touch context (coarse pointer, touch density, Web and Admin below 768 px, or an element that has --ak-hit), 24 px elsewhere
const NEED = `const need = (e) => { const p = e.closest('[data-ak-platform]'), k = p ? p.getAttribute('data-ak-platform') : '';
    if (k === 'app') return ${APP_MIN};
    return matchMedia('(pointer: coarse)').matches || e.closest('[data-ak-density="touch"]') || (innerWidth < 768 && (k === 'web' || k === 'admin')) || parseFloat(getComputedStyle(e).getPropertyValue('--ak-hit')) > 0 ? ${TOUCH_MIN} : ${TARGET_MIN}; };`;
// Hit area of an element: its box, plus the part of an absolutely positioned ::before/::after that really takes the pointer. The pseudo-element only proposes
// an area; it counts after hit-testing (round 2, R2-P2-QA-02): the element is brought into view, the reachable area is followed from its centre, and a square of the
// minimum size in it must belong to the element at every point. Clipping (by the element or an ancestor), a covering element and pointer-events: none all fail that test.
// The box itself is cut by each ancestor that clips without scrolling, in each axis up to the first one that scrolls in it (there the element can be brought into view).
const HIT = `const hit = (e) => { const r = e.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
    let X = true, Y = true; // an axis is done at the first ancestor that scrolls in it; the other axis goes on (PRB-DS-245)
    for (let a = e.parentElement; a && a !== document.documentElement && getComputedStyle(e).position !== 'fixed'; a = a.parentElement) { const s = getComputedStyle(a), q = a.getBoundingClientRect(); if (/auto|scroll/.test(s.overflowX)) X = false; if (/auto|scroll/.test(s.overflowY)) Y = false;
      if (X && /hidden|clip/.test(s.overflowX)) { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (Y && /hidden|clip/.test(s.overflowY)) { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } }
    const box = { L, T, R: Math.max(L, R), B: Math.max(T, B) };
    const grows = ['::before', '::after'].some((p) => { const s = getComputedStyle(e, p); return s.content !== 'none' && s.position === 'absolute' && s.pointerEvents !== 'none' && s.display !== 'none'; });
    const min = need(e); if (!grows || (box.R - box.L >= min && box.B - box.T >= min)) return box;
    const was = []; for (let a = e.parentElement; a; a = a.parentElement) was.push([a, a.scrollLeft, a.scrollTop]);
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const q = e.getBoundingClientRect(), cx = (q.left + q.right) / 2, cy = (q.top + q.bottom) / 2;
    const own = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); }; const go = (dx, dy) => { let n = 0; while (n < 400 && own(cx + dx * (n + 1), cy + dy * (n + 1))) n++; for (let f = 0.5; f > 0.01; f /= 2) if (own(cx + dx * (n + f), cy + dy * (n + f))) n += f; return n; }; // to 1/64 px
    let out = box; if (own(cx, cy)) { const a = { L: cx - go(-1, 0), R: cx + go(1, 0), T: cy - go(0, -1), B: cy + go(0, 1) }, mx = (a.L + a.R) / 2, my = (a.T + a.B) / 2; let ok = a.R - a.L >= min - 1 && a.B - a.T >= min - 1;
      for (let i = 0; ok && i <= 8; i++) for (let j = 0; ok && j <= 8; j++) ok = own(mx + (i / 8 - 0.5) * (min - 2), my + (j / 8 - 0.5) * (min - 2));
      if (ok) out = { L: Math.min(box.L, r.left + a.L - q.left), T: Math.min(box.T, r.top + a.T - q.top), R: Math.max(box.R, r.left + a.R - q.left), B: Math.max(box.B, r.top + a.B - q.top), grown: true }; }
    for (const [a, x, y] of was) { a.scrollLeft = x; a.scrollTop = y; } return out; };`;
// Round 1 (D-10, Codex P2-02): a checkbox or radio with a label is measured by its label (the visible target), not skipped. The mapping runs before the
// opacity filter, so an input hidden with opacity 0 (segmented control, rating) is measured by its visible label in TARGETS and TOUCH (D-10 round-5 review fixes, Codex R-02)
// 1.0.1 audit, P2-14: the 24 px minimum of the design system is absolute (prompt digest rule 6: "at least 24 px elsewhere"), so the WCAG 2.5.8 spacing exception is not used
// Round 2 (R2-P2-QA-01): there is one check for all passes. It measures every target against its own minimum (NEED); the pass only sets the page (width, density, pointer,
// direction), so no pass can leave out an element whose context it did not expect.
// Range thumbs (D-10 round-3 review fixes, DD3-02): an input that takes pointer events only on its thumb is hit-tested along its centre line; each run of points that hit it
// is one thumb. 1.0.1 audit, P2-16: each range is scrolled into view first, and a range without a hittable thumb is a finding. While two thumbs meet
// ([data-ak-thumbs-met]) the track takes the pointer for both by design, so there the track must be hit at each thumb's place and reach the minimum height.
// The one exception to the minimum (documented in the touch-target rules of the system): seven calendar days cannot be 44 or 48 px wide in a calendar narrower than 308 or 336 px. There
// a day (and its cell, which is a target while it is selected) must fill its column and have the full height, and the calendar must really be too narrow; a day under 24 px is never accepted.
const TARGETS = `(() => { const box = (e) => { if (e.matches('input[type=checkbox], input[type=radio]')) { const l = e.closest('label') || (e.labels && e.labels[0]); if (l) return l; } ${TREE_ROW} return e; };
  ${PAINT}
  ${NEED}
  ${HIT}
  const off = (e) => e.closest('.ak-sr-only, [inert]');
  const els = [...new Set([...document.querySelectorAll('${TARGET_SEL}')].map(box))].filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width && r.height && !off(e) && s.opacity !== '0' && s.visibility !== 'hidden' && s.pointerEvents !== 'none'
      && !(e.matches('a') && s.display === 'inline' && e.parentElement && /^(P|LI|DD|TD|SPAN|LABEL)$/.test(e.parentElement.tagName) && e.parentElement.textContent.trim().length > e.textContent.trim().length); }); // inline links inside a sentence only (WCAG 2.5.8)
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/)[0] : '') + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 30) + '"';
  const size = (x) => String(Math.floor(x * 10) / 10);
  const small = [], overlap = [], lost = []; let checked = els.length, days = 0; const fail = (min, e, w, h, what) => small.push({ min, text: name(e) + (what || '') + ' ' + size(w) + 'x' + size(h) });
  document.querySelectorAll('input[type=range]').forEach((e) => { const s = getComputedStyle(e), r0 = e.getBoundingClientRect(); if (s.pointerEvents !== 'none' || !r0.width || off(e)) return; const min = need(e), track = e.parentElement; checked++;
    e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); const r = e.getBoundingClientRect(), cy = r.top + r.height / 2;
    if (e.closest('[data-ak-thumbs-met]')) { let f = (e.value - e.min) / (e.max - e.min); if (s.direction === 'rtl') f = 1 - f; const p = document.elementFromPoint(r.left + min / 2 + f * (r.width - min), cy), t = track.getBoundingClientRect();
      if (!p || !track.contains(p)) lost.push(e); else if (t.width < min - 0.5 || t.height < min - 0.5) fail(min, track, t.width, t.height); return; }
    const on = (x, y) => document.elementFromPoint(x, y) === e; let n = 0, x0 = null;
    for (let x = Math.floor(r.left) - 30; x <= r.right + 30; x++) { const h = on(x, cy); if (h && x0 === null) x0 = x; if ((!h || x > r.right + 29) && x0 !== null) { const cx = (x0 + x) / 2; let y0 = cy, y1 = cy; while (y0 > cy - 60 && on(cx, y0 - 1)) y0--; while (y1 < cy + 60 && on(cx, y1 + 1)) y1++;
      const w = x - x0, th = y1 - y0 + 1; n++; x0 = null; if (w >= min - 0.5 && th >= min - 0.5) continue;
      fail(min, e, w, th, ' thumb'); } }
    if (!n) lost.push(e); });
  // Two neighbours in a documented joined control (button group, split button) share one border line. Only there, only between two visible borders, and only as wide as both of
  // them, never for an area that grew past the box: anything more, or the same geometry outside such a group, is an overlap (round 2, DS102B-07)
  const line = (e, side) => { const s = getComputedStyle(e), c = rgb(s['border' + side + 'Color']); return s['border' + side + 'Style'] === 'none' || !c || c.a === 0 ? 0 : parseFloat(s['border' + side + 'Width']); };
  const joined = (e, o, w) => { const g = e.parentElement; if (o.previousElementSibling !== e || !g.matches('.ak-btngroup, .ak-splitbtn') || !e.matches('.ak-btn') || !o.matches('.ak-btn')) return false;
    const rtl = getComputedStyle(g).direction === 'rtl'; return w <= Math.min(line(e, rtl ? 'Left' : 'Right'), line(o, rtl ? 'Right' : 'Left')) + 0.1; };
  // A sticky part lies over whatever scrolls below it, so its boxes prove nothing at one scroll position. Such a pair is judged below, at three scroll positions
  const pinned = (e) => { for (let a = e; a; a = a.parentElement) if (getComputedStyle(a).position === 'sticky') return a; return null; };
  const H = els.map(hit), M = els.map(need), P = els.map(pinned);
  // how far each hit area reaches past the box, so that it can be placed again wherever the box is after a scroll
  const D = els.map((e, i) => { const r = e.getBoundingClientRect(), h = H[i]; return { L: h.L - r.left, T: h.T - r.top, R: h.R - r.right, B: h.B - r.bottom }; });
  const area = (i) => { const r = els[i].getBoundingClientRect(), d = D[i]; return { L: r.left + d.L, T: r.top + d.T, R: r.right + d.R, B: r.bottom + d.B }; };
  els.forEach((e, i) => { const h = H[i], min = M[i], tol = min === ${TARGET_MIN} ? 0.001 : 0.02, q = e.getBoundingClientRect(); const [w, t] = min === ${APP_MIN} ? [Math.min(q.width, h.R - h.L), Math.min(q.height, h.B - h.T)] : [h.R - h.L, h.B - h.T]; // an APP control is that big itself
    if (w < min - tol || t < min - tol) { const col = e.matches('.ak-cal__day') ? e.closest('td') : e.matches('.ak-cal td') ? e : null, cal = col && col.closest('.ak-cal');
      if (min > ${TARGET_MIN} && cal && t >= min - tol && w >= ${TARGET_MIN} && w >= col.getBoundingClientRect().width - 0.5 && cal.getBoundingClientRect().width < 7 * min) days++; else fail(min, e, w, t); }
    for (let j = i + 1; j < els.length; j++) { const o = els[j], g = H[j]; if (o.contains(e) || e.contains(o) || P[i] !== P[j]) continue; // every pair of unrelated targets, two plain boxes included (1.0.1 audit, P2-17)
      const x = Math.min(h.R, g.R) - Math.max(h.L, g.L); if (x > 0.5 && (h.grown || g.grown || !joined(e, o, x)) && Math.min(h.B, g.B) - Math.max(h.T, g.T) > 0.5) overlap.push(name(e) + ' / ' + name(o)); } });
  // 2.0, T0.6 (F4, PRB-DS-226 and 244): two targets that both take clicks must not cover each other, whatever their size and whatever draws the area (a ::before, a ::after, a layer).
  // Thirteen points of each box are asked who takes the click there: nine at 25, 50 and 75 % of each axis, and four 3 px inside the middle of each side (a border line that neighbours share
  // is up to 2 px). WCAG 2.5.8 allows a target under 24 px that has enough room around it; this system does not (see TARGET_MIN), so its spacing rule needs no check of its own
  const known = new Set(els), owner = (t) => { for (; t; t = t.parentElement) if (known.has(t)) return t; return null; };
  // Who takes a click at the thirteen points of a target where it is now
  const takersOf = (i) => { const o = els[i], q = o.getBoundingClientRect(), { L: l, T: t, R: r, B: b } = H[i].grown ? { L: q.left, T: q.top, R: q.right, B: q.bottom } : area(i); // a grown area: the points stay on the box
    const at = (f, a, z) => a + f * (z - a), xs = [0.25, 0.5, 0.75].map((f) => at(f, l, r)), ys = [0.25, 0.5, 0.75].map((f) => at(f, t, b));
    const points = [...xs.flatMap((x) => ys.map((y) => [x, y])), [l + 3, ys[1]], [r - 3, ys[1]], [xs[1], t + 3], [xs[1], b - 3]], takers = new Set();
    for (const [x, y] of points) { const k = owner(document.elementFromPoint(x, y)); if (k && k !== o && !k.contains(o) && !o.contains(k)) takers.add(k); }
    return takers; };
  const meet = (i, j) => { const a = area(i), b = area(j); return Math.min(a.R, b.R) - Math.max(a.L, b.L) > 0.5 && Math.min(a.B, b.B) - Math.max(a.T, b.T) > 0.5; };
  els.forEach((o, i) => { const was = []; for (let a = o.parentElement; a; a = a.parentElement) was.push([a, a.scrollLeft, a.scrollTop]);
    o.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const takers = takersOf(i);
    // Two targets that stick together, or not at all, keep their places beside each other: what is true here is true at every scroll position. Every other pair with a
    // sticky part may be clear somewhere, so it counts only when it is taken or covered at the middle, the start and the end of the scroll
    for (const t of takers) if (P[els.indexOf(t)] === P[i]) overlap.push(name(t) + ' takes clicks of ' + name(o));
    els.forEach((t, j) => { if (P[j] === P[i] || t.contains(o) || o.contains(t)) return;
      // the one that is scrolled is the one that does not stick; for a sticky o and another t the boxes are compared when t is the target
      const mover = P[i] && !P[j] ? t : o, taken = takers.has(t), crossed = () => mover === o && meet(i, j); if (!taken && !crossed()) return;
      const always = ['center', 'start', 'end'].every((block) => { mover.scrollIntoView({ block, inline: 'center', behavior: 'instant' }); return takersOf(i).has(t) || crossed(); });
      o.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      if (always) overlap.push(name(t) + (taken ? ' takes clicks of ' : ' covers ') + name(o)); });
    for (const [a, x, y] of was) { a.scrollLeft = x; a.scrollTop = y; } });
  return { checked, days, small, overlap, lost: lost.map(name) }; })()`;
// Chromium keeps an invalid query's text (it just never matches), so each width query is parsed and its matchMedia() result compared with the
// viewport; any other query must be a single (feature: keyword) test
// D-10 round-3 review fixes (DT3-08): the grammar is source/media-grammar.ts, the same one the build checks; width tests are evaluated against the viewport and
// a feature test must parse (matchMedia(q).media !== 'not all')
const MEDIA = `(() => { const bad = []; const G = new RegExp(${JSON.stringify(`^${MEDIA_QUERY_SOURCE}$`)});
  const ok = (q) => { if (!G.test(q) || matchMedia(q).media === 'not all') return false;
    const neg = /^not\\s/.test(q), body = q.replace(/^(not|only)\\s+/, ''), parts = body.split(/\\s+and\\s+/);
    const w = parts.filter((x) => /-width:/.test(x)), f = parts.filter((x) => !/-width:/.test(x));
    const want = w.every((x) => { const n = parseFloat(x.split(':')[1]); return x.startsWith('(max') ? innerWidth <= n : innerWidth >= n; }) && f.every((x) => matchMedia(x).matches);
    return matchMedia(q).matches === (neg ? !want : want); };
  const walk = (rules) => { for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE) for (let k = 0; k < r.media.length; k++) if (!ok(r.media.item(k).trim())) bad.push(r.media.item(k)); if (r.cssRules) walk(r.cssRules); } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch { bad.push('unreadable style sheet ' + (sh.href || '')); } } return [...new Set(bad)].slice(0, 5); })()`;
// Runs in the browser (passed as a function so Playwright can hand it the two screenshots)
const RING_CONTRAST = async ([a, b, min = 3]: [string, string, number?]): Promise<number> => {
  const g: any = globalThis;
  const load = async (d: string) => { const i = await g.createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()); const c = new g.OffscreenCanvas(i.width, i.height); const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data as Uint8ClampedArray; };
  const [f, u] = [await load(a), await load(b)];
  const L = (r: number, gg: number, bb: number) => { const t = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * t(r) + 0.7152 * t(gg) + 0.0722 * t(bb); };
  let n = 0; for (let i = 0; i < f.length; i += 4) { if (f[i] === u[i] && f[i + 1] === u[i + 1] && f[i + 2] === u[i + 2]) continue; const p = L(f[i], f[i + 1], f[i + 2]), q = L(u[i], u[i + 1], u[i + 2]); if ((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) >= min) n++; }
  return n;
};
// The lowest contrast between one text colour and what is behind the text, over the pixels that the glyphs paint: those that differ clearly
// between the text in white and in black (a repaint alone moves an antialiased edge by a few levels). The third screenshot is the page without the text
const WORST_PIXEL = async ([a, b, bare, fg]: [string, string, string, number[]]): Promise<number> => { const g: any = globalThis;
  const load = async (d: string) => { const i = await g.createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()); const x = new g.OffscreenCanvas(i.width, i.height).getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data as Uint8ClampedArray; };
  const t = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, L = (r: number, gg: number, bb: number) => 0.2126 * t(r) + 0.7152 * t(gg) + 0.0722 * t(bb), p = L(fg[0], fg[1], fg[2]);
  const w = await load(a), z = await load(b), d = await load(bare); let worst = 21, painted = 0; for (let k = 0; k < d.length; k += 4) { if (Math.max(w[k] - z[k], w[k + 1] - z[k + 1], w[k + 2] - z[k + 2]) < 64) continue; painted++; const q = L(d[k], d[k + 1], d[k + 2]); worst = Math.min(worst, (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05)); }
  return painted ? worst : 1; }; // text that paints nothing has no contrast
const NO_CARET = `* { caret-color: transparent !important; transition: none !important; }`; // end states only: transitions would make focused and blurred screenshots catch mid-fade frames
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }`;

// Hover and pressed contrast (0.15.0, round 8): every text node (opacity composited) or, for icon-only controls, the icon against the composited
// background, in the hover and pressed end states. Limits: ::before/::after text is not read; mousedown/pointerdown handlers do run (no click fires)
// — a card that changes state on mousedown must reset it; background images are reported for review, not measured.
// 1.0.1 (K-01): every interactive role (ROLE_SEL) is sampled after the native controls, with its own 40 + one per signature, so no control sampled before is dropped.
const STATE_MARK = `(() => { const row = (e) => { ${TREE_ROW} return e; };
  const core = [...document.querySelectorAll('button, a[href], [role=tab], [role=option], [role=menuitem], [role=button], summary, .ak-chip')];
  const more = [...new Set([...document.querySelectorAll('${ROLE_SEL}')].map(row))].filter((e) => !core.includes(e));
  const shown = (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('.ak-sr-only, [aria-hidden="true"]') && !e.matches(':disabled, [aria-disabled="true"]') && ((e.textContent || '').trim() || e.querySelector('svg')); });
  // first 40 in DOM order, then one more per distinct component/variant signature so later variants are not skipped (round 8, T-28)
  const sig = (e) => [e.tagName, e.className && e.className.baseVal === undefined ? e.className : '', e.getAttribute('data-variant'), e.getAttribute('role'), e.querySelector('svg') && !(e.textContent || '').trim() ? 'icon' : ''].join('|');
  const seen = new Set(); const pick = [];
  for (const els of [core, more]) shown(els).forEach((e, k) => { const g = sig(e); if (k < 40 || !seen.has(g)) pick.push(e); seen.add(g); });
  pick.forEach((e, i) => e.setAttribute('data-qa-s', String(i))); return pick.length; })()`;
const STATE_RATIO = `((i) => { const e = document.querySelector('[data-qa-s="' + i + '"]'); if (!e) return null;
  ${PAINT}
  let gradient = false; const under = (n) => paint(n, null, () => { gradient = true; });
  const name = (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40) || e.tagName;
  let worst = null;
  // every visible text node (not only the first), with the opacity chain composited (round 8, T-28)
  // 2.0 (PRB-DS-231): aria-hidden text is painted all the same, so it counts, unless it holds no letter and no digit (an arrow, a dot: decoration).
  // Round 2 (R2-P2-QA-05): only text that is painted counts: not the title, desc or defs of an SVG, not hidden or visually hidden text, and it needs a box of its own
  const painted = (n) => { const p = n.parentElement; if (!n.textContent.trim() || (p.closest('[aria-hidden="true"]') && !/[\\p{L}\\p{N}]/u.test(n.textContent)) || p.closest('.ak-sr-only, title, desc, metadata, defs, style, script, template') || !p.checkVisibility({ visibilityProperty: true })) return false;
    for (let x = p; x && x !== e.parentElement; x = x.parentElement) if (/inset\\(50%\\)/.test(getComputedStyle(x).clipPath)) return false;
    const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (!painted(n)) continue; const t = n.parentElement; const s = getComputedStyle(t); const fg0 = t.closest('svg') ? rgb(s.fill) : rgb(s.webkitTextFillColor); if (!fg0) continue; // the colour that is painted
    const r = ratio(paint(t, fg0), under(t)); const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    const min = big ? 3 : 4.5; if (!worst || r / min < worst.ratio / worst.min) worst = { ratio: r, shown: show(r), min, name }; }
  // icon-only controls: every drawn shape of every icon (stroke, else fill) against its background, WCAG 1.4.11 (round 8, T-30; round 9, T-32)
  if (!worst) for (const shape of e.querySelectorAll('svg :is(path, circle, ellipse, rect, line, polyline, polygon, use)')) { if (shape.closest('defs, clipPath, mask, symbol, pattern, marker') || !shape.checkVisibility({ visibilityProperty: true })) continue; const q = shape.getBoundingClientRect(); if (!q.width && !q.height) continue;
    const s = getComputedStyle(shape), o = (x) => parseFloat(x || '1'), stroke = parseFloat(s.strokeWidth) > 0 && o(s.strokeOpacity) > 0 ? rgb(s.stroke) : null, fill = o(s.fillOpacity) > 0 ? rgb(s.fill) : null, c0 = stroke && stroke.a !== 0 ? fade(stroke, o(s.strokeOpacity)) : fill && fill.a !== 0 ? fade(fill, o(s.fillOpacity)) : null; if (!c0) continue;
    const r = ratio(paint(shape, c0), under(shape)); if (!worst || r < worst.ratio) worst = { ratio: r, shown: show(r), min: 3, name: name + ' (icon)' }; }
  if (worst && gradient) worst.gradient = true; // a background image/gradient cannot be measured from styles: reported for review (round 8, T-29)
  return worst; })`;
const states = async (pg: any, c: string, mode: string) => {
  const n: number = await pg.evaluate(STATE_MARK);
  for (let i = 0; i < n; i++) {
    const loc = pg.locator(`[data-qa-s="${i}"]`);
    // 1.0.1 audit, P2-20: a sampled control that cannot be hovered or measured is a finding, never a silent gap
    const gap = async (why: string) => { const who = await pg.evaluate(`(() => { const e = document.querySelector('[data-qa-s="${i}"]'); return e ? e.tagName.toLowerCase() + ' "' + (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + '"' : 'removed element'; })()`);
      add({ check: 'state-contrast', rule: 'state-not-measured', page: c, mode, detail: `${who}: ${why}` }); };
    try { await loc.hover({ timeout: 1500 }); } catch (e) { const msg = String(e); await gap(`hover failed, ${/<[^\n]*intercepts pointer events/.exec(msg)?.[0].slice(0, 200) ?? msg.split('\n')[0]}`); continue; }
    // round 2, DS102B-09: a ratio counts only when the control itself is in the state: the pointer is on it, the press landed in it and it is :active (something that appears on hover can take both)
    const over: boolean = await pg.evaluate(`(() => { const e = document.querySelector('[data-qa-s="${i}"]'); window.__qaPress = null; addEventListener('pointerdown', (v) => { window.__qaPress = v.target; }, { capture: true, once: true }); return !!e && e.matches(':hover'); })()`);
    const h = over ? await pg.evaluate(`${STATE_RATIO}(${i})`) : null; if (over) bump(`hover checks (${mode})`); if (!h) await gap(over ? 'no text or icon colour to measure (hover)' : 'the pointer is not on it after the hover, something else took it (hover)');
    if (h?.gradient) add({ check: 'state-contrast', rule: 'state-on-gradient', page: c, mode, detail: `${h.name}: background image under the text, check by eye` });
    else if (h && h.ratio < h.min) add({ check: 'state-contrast', rule: 'hover-contrast', page: c, mode, detail: `${h.name} ${h.shown}:1` });
    await pg.mouse.down(); const on: boolean = await pg.evaluate(`(() => { const e = document.querySelector('[data-qa-s="${i}"]'), t = window.__qaPress; return !!e && !!t && e.contains(t) && e.matches(':active'); })()`);
    const p = on ? await pg.evaluate(`${STATE_RATIO}(${i})`) : null; if (on) bump(`pressed checks (${mode})`); if (!p) await gap(on ? 'no text or icon colour to measure (pressed)' : 'the press did not reach it (pressed)');
    await pg.mouse.move(0, 0); await pg.mouse.up(); // leave before releasing: no click fires, the card's state is unchanged
    // 1.0.0 content round 2 (Codex R-01): a pressed state over a background image is reported for review like hover, never skipped
    if (p?.gradient) add({ check: 'state-contrast', rule: 'state-on-gradient', page: c, mode, detail: `${p.name} (pressed): background image under the text, check by eye` });
    else if (p && p.ratio < p.min) add({ check: 'state-contrast', rule: 'pressed-contrast', page: c, mode, detail: `${p.name} ${p.shown}:1` });
  }
};

// Motion observer (round 2, R2-P2-QA-06): the first script of the page, so it sees every animation and transition from the first frame on, also one that ends before the
// page has settled. It records CSS animations, transitions and element.animate(); MOTION reads the record and adds the settled snapshot
const WATCH = `<script>(() => { const seen = window.__qaMotion = new Map();
  const long = window.__qaLong = (t) => t && typeof t.duration === 'object' && t.duration ? t.duration.value : t ? t.duration : 0; // an animation that follows the scroll has a percentage, an object
  const rec = (a) => { const f = a.effect, t = f && f.getComputedTiming(); if (!t || !(long(t) > 0) || !f.target) return; const what = a.transitionProperty || a.animationName || 'script animation', e = f.target;
    seen.set((a.transitionProperty ? 'T ' : 'A ') + what + '|' + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/)[0] : e.tagName.toLowerCase()) + (f.pseudoElement || ''), typeof t.duration === 'object' ? 'with the scroll' : Math.round(t.duration) + 'ms'); };
  const animate = Element.prototype.animate; Element.prototype.animate = function (...x) { const a = animate.apply(this, x); rec(a); return a; };
  for (const k of ['animationstart', 'transitionrun', 'transitionstart']) document.addEventListener(k, (v) => v.target.getAnimations({ subtree: true }).forEach(rec), true);
  const scan = () => { document.getAnimations().forEach(rec); requestAnimationFrame(scan); }; scan(); })()</script>`;
// Reduced motion (D-10 round-3 review fixes, Codex P2-04): with prefers-reduced-motion: reduce and no test overrides, no element (or ::before/::after) has a
// running transition of a property other than colour, opacity or shadow, and no animation is running
const MOTION = `(async () => { const bad = []; const OK = /^(color|background-color|background|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?-color|outline-color|text-decoration-color|fill|stroke|opacity|box-shadow|caret-color|column-rule-color)$/;
  const name = (e, p) => (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/)[0] : e.tagName.toLowerCase()) + (p || '');
  for (const e of document.querySelectorAll('body *')) for (const p of ['', '::before', '::after']) { const s = getComputedStyle(e, p || null); if (p && s.content === 'none') continue;
    const props = s.transitionProperty.split(',').map((x) => x.trim()), durs = s.transitionDuration.split(',').map((x) => parseFloat(x) * (x.trim().endsWith('ms') ? 1 : 1000));
    props.forEach((pr, i) => { const d = durs[i % durs.length]; if (d > 0 && pr !== 'none' && !OK.test(pr)) bad.push(name(e, p) + ' transition ' + pr + ' ' + d + 'ms'); }); }
  for (const a of document.getAnimations()) { const t = a.effect && a.effect.getComputedTiming(); if (a.playState === 'running' && t && window.__qaLong(t) > 0) bad.push((a.animationName || a.transitionProperty || 'animation') + ' on ' + name(a.effect.target)); }
  // closed dialogs, popovers and details are opened once, so their entrance is recorded too; SVG (SMIL) animation and smooth scrolling ignore the setting, so they may not exist
  const wait = () => new Promise((r) => setTimeout(r, 60));
  for (const d of document.querySelectorAll('dialog:not([open])')) { d.showModal(); await wait(); d.close(); } for (const p of document.querySelectorAll('[popover]:not(:popover-open)')) { p.showPopover(); await wait(); p.hidePopover(); }
  for (const d of document.querySelectorAll('details')) { d.open = !d.open; await wait(); d.open = !d.open; }
  for (const e of document.querySelectorAll('animate, animateTransform, animateMotion')) bad.push('SVG ' + e.tagName + ' in ' + name(e.parentElement));
  for (const e of document.querySelectorAll('*')) if (getComputedStyle(e).scrollBehavior === 'smooth') bad.push('smooth scrolling on ' + name(e));
  if (!window.__qaMotion) bad.push('the motion observer was not installed');
  else for (const [k, d] of window.__qaMotion) { const [what, on] = k.slice(2).split('|'); if (k[0] === 'A' || !OK.test(what)) bad.push(what + ' ' + d + ' on ' + on + ' (observed)'); }
  return [...new Set(bad)]; })()`;
// Frozen grid columns (D-10 round-3 review fixes, DD3-05): every cell of a data row, moved into view the documented way (focus without scrolling, then
// scrollIntoView nearest), must not lie under a sticky cell of its row
const FROZEN = `(async () => { const bad = []; let n = 0, gaps = 0; const all = [...document.querySelectorAll('.ak-grid')], lang = (e) => (e.closest('[lang]') || document.documentElement).lang;
  const grids = all.map((g) => ({ lang: lang(g), scrolls: false, under: 0 })); // under: checks in a row that really has a frozen cell, counted per grid
  for (const [gi, g] of all.entries()) { let w = g.parentElement; while (w && !/auto|scroll/.test(getComputedStyle(w).overflowX)) w = w.parentElement; if (!w || w.scrollWidth <= w.clientWidth + 1) continue; grids[gi].scrolls = true;
    const drawn = (x) => { const b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && x.checkVisibility({ visibilityProperty: true, opacityProperty: true }); }; // a hidden row has nothing under anything
    const row = [...g.querySelectorAll('tbody tr')].find((r) => r.children.length > 2 && ![...r.children].some((x) => x.hasAttribute('colspan')) && drawn(r)); if (!row) { gaps++; continue; }
    const cells = [...row.children].filter(drawn), far = (getComputedStyle(w).direction === 'rtl' ? -1 : 1) * w.scrollWidth, at = (x) => { w.scrollLeft = x; return [w.scrollLeft, cells.map((c) => c.getBoundingClientRect().left)]; };
    const [s0, p0] = at(0), [s1, p1] = at(far); at(0); // frozen = it says sticky and it moves far less than the grid scrolls (sticky without an inset scrolls away)
    const sticky = cells.filter((x, i) => getComputedStyle(x).position === 'sticky' && Math.abs(p1[i] - p0[i]) <= Math.max(2, Math.abs(s1 - s0) / 4));
    for (const c of cells) for (const from of [0, 1]) { if (sticky.includes(c)) continue; n++; if (sticky.length) grids[gi].under++; const had = c.getAttribute('tabindex'); if (had === null) c.setAttribute('tabindex', '-1');
      w.scrollLeft = from ? far : 0; // reached from either end of the scroll range
      c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); await new Promise((r) => requestAnimationFrame(() => r(0)));
      const b = c.getBoundingClientRect(); for (const s of sticky) { const a = s.getBoundingClientRect(); const ov = Math.min(a.right, b.right) - Math.max(a.left, b.left); if (ov > 1) bad.push((c.textContent || '').trim().slice(0, 24) + ' under frozen column by ' + Math.round(ov) + 'px'); }
      if (had === null) c.removeAttribute('tabindex'); c.blur(); } }
  return { n, gaps, grids, panels: [...document.querySelectorAll('.pv-panel')].map(lang), bad: [...new Set(bad)].slice(0, 5) }; })()`;
// Active descendant (D-10 round-4 review fixes, DD4-06): every element that an aria-activedescendant points to, and every [data-active] element
// with an interactive role (option, tree item, grid cell, menu item …; 1.0.1, K-01), must carry data-active and paint a visible cue: with the attribute removed, at least 20 pixels change by >= 3:1
// (the same floor as a focus ring). Run in light and in forced colours, where background and box-shadow cues are dropped.
const ACTIVE_MARK = `(() => { const set = new Set(), bad = [];
  // round 2, R2-P2-QA-08: the active descendant of an owner that people can see must itself be rendered; only a hidden owner (a closed demo) may point to a hidden element
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ visibilityProperty: true }) && !e.closest('.ak-sr-only'); };
  document.querySelectorAll('[aria-activedescendant]').forEach((o) => { const id = o.getAttribute('aria-activedescendant').trim(), t = id && document.getElementById(id); if (!id || !seen(o)) return;
    if (!t) { bad.push('#' + id + ' is the active descendant but does not exist'); return; } set.add(t); if (!t.hasAttribute('data-active')) bad.push('#' + id + ' is the active descendant but has no data-active cue'); if (!seen(t)) bad.push('#' + id + ' is the active descendant of a visible ' + (o.getAttribute('role') || o.tagName.toLowerCase()) + ' but is not rendered'); });
  document.querySelectorAll('${ROLE_SEL}').forEach((t) => { if (t.hasAttribute('data-active')) set.add(t); });
  const els = [...set].filter((e) => seen(e) && e.hasAttribute('data-active'));
  els.forEach((e, i) => e.setAttribute('data-qa-a', String(i))); return { n: els.length, bad }; })()`;
const active = async (pg: any, c: string, mode: string, dir = 'ltr') => {
  const m = await pg.evaluate(ACTIVE_MARK); for (const b of m.bad) add({ check: 'keyboard', rule: 'active-descendant-cue', page: c, mode, dir, detail: b });
  for (let i = 0; i < m.n; i++) { const sel = `[data-qa-a="${i}"]`;
    const box = await pg.evaluate(`(() => { const e = document.querySelector('${sel}'); e.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = e.getBoundingClientRect(); const x = Math.max(0, Math.floor(r.left - 4)), y = Math.max(0, Math.floor(r.top - 4)); return { x, y, width: Math.max(1, Math.min(innerWidth - x, Math.ceil(r.width + 8))), height: Math.max(1, Math.min(innerHeight - y, Math.ceil(r.height + 8))), name: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 30) }; })()`);
    const { name, ...clip } = box; const on = await shot(pg, clip, c, mode, dir);
    await pg.evaluate(`document.querySelector('${sel}').removeAttribute('data-active')`); const off = await shot(pg, clip, c, mode, dir);
    await pg.evaluate(`document.querySelector('${sel}').setAttribute('data-active', '')`); bump(`active descendants (${mode}${dir === 'rtl' ? '@rtl' : ''})`);
    const shown: number = await pg.evaluate(RING_CONTRAST, [on.toString('base64'), off.toString('base64')]);
    if (shown < 20) add({ check: 'keyboard', rule: 'active-descendant-not-visible', page: c, mode, dir, detail: `${name} (${shown} px at >= 3:1)` }); } };
// State cues in forced colours (D-10 round-5 review fixes, DD5-06/DD5-07): every element that is checked (aria-checked, a checked checkbox or radio),
// pressed (aria-pressed), selected (aria-selected) or disabled (own disabled attribute or aria-disabled) must paint differently from its resting
// state when forced colours drop backgrounds and shadows: with the state switched off, at least 20 pixels change by >= 3:1 (the focus-ring floor).
// Disabled is drawn in GrayText, which a forced-colour theme need not contrast with CanvasText (Chromium's emulation: rgb(96, 0, 0) on black text),
// so for disabled the 20 pixels need a different colour only (>= 1.1:1). A checkbox or radio is measured on its label, like the target checks, and a field on its .ak-control box.
// Run once per card in forced colours.
// 1.0.1 audit, P2-22: each state of an element is one check: a checked, disabled checkbox is measured as checked and as disabled, with its other states left on.
// An attribute and a property that say the same thing (checked + aria-checked, disabled + aria-disabled) are switched together. Only the
// disabled state itself has the lower floor: checked, pressed and selected need 3:1 in a disabled control too, as before 1.0.1 (round 2, DS102B-04).
const FC_STATE_MARK = `(() => { const KINDS = { checked: '[aria-checked="true"], input[type=checkbox]:checked, input[type=radio]:checked', pressed: '[aria-pressed="true"]', selected: '[aria-selected="true"]', disabled: '[disabled], [aria-disabled="true"]' };
  const els = [...document.querySelectorAll(Object.values(KINDS).join(', '))].filter((e) => { const v = e.matches('input[type=checkbox], input[type=radio]') ? (e.closest('label') || (e.labels && e.labels[0]) || e) : e; const r = v.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !e.closest('.ak-sr-only, [hidden], [aria-hidden="true"], [inert]') && !(e.matches('[disabled]') && e.closest('fieldset[disabled]')) && !e.matches('option, optgroup, fieldset'); });
  return els.flatMap((e, i) => { e.setAttribute('data-qa-fc', String(i)); return Object.keys(KINDS).filter((k) => e.matches(KINDS[k])).map((kind) => ({ i, kind })); }); })()`;
const FC_STATE_TOGGLE = (sel: string, kind: string) => `((on) => { const e = document.querySelector('${sel}'), kind = '${kind}';
  if (!on) { const was = { checked: e.checked, attrs: {} }; for (const a of ['aria-' + kind, kind]) was.attrs[a] = e.getAttribute(a); e.__qaWas = was;
    if (e.getAttribute('aria-' + kind) === 'true') e.setAttribute('aria-' + kind, 'false'); if (kind === 'checked' && 'checked' in e) e.checked = false; if (kind === 'disabled') e.removeAttribute('disabled'); return; }
  const was = e.__qaWas; for (const a in was.attrs) if (was.attrs[a] === null) e.removeAttribute(a); else e.setAttribute(a, was.attrs[a]); if (kind === 'checked' && 'checked' in e) e.checked = was.checked; })`;
const stateCues = async (pg: any, c: string) => { const mode = 'forced-colors'; const marks: { i: number; kind: string }[] = await pg.evaluate(FC_STATE_MARK);
  for (const { i, kind } of marks) { const sel = `[data-qa-fc="${i}"]`;
    const box = await pg.evaluate(`(() => { const e0 = document.querySelector('${sel}'); const e = e0.matches('input[type=checkbox], input[type=radio]') ? (e0.closest('label') || (e0.labels && e0.labels[0]) || e0) : (e0.matches('input, select, textarea') && e0.closest('.ak-control')) || e0; e.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = e.getBoundingClientRect(); const x = Math.max(0, Math.floor(r.left - 4)), y = Math.max(0, Math.floor(r.top - 4)); return { x, y, width: Math.max(1, Math.min(innerWidth - x, Math.ceil(r.width + 8))), height: Math.max(1, Math.min(innerHeight - y, Math.ceil(r.height + 8))), name: ((e0.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 30) || e0.className || e0.tagName) }; })()`);
    const { name, ...clip } = box; const on = await shot(pg, clip, c, mode);
    await pg.evaluate(`${FC_STATE_TOGGLE(sel, kind)}(false)`); const off = await shot(pg, clip, c, mode);
    await pg.evaluate(`${FC_STATE_TOGGLE(sel, kind)}(true)`); bump('state cues (forced-colors)');
    const min = kind === 'disabled' ? 1.1 : 3; const shown: number = await pg.evaluate(RING_CONTRAST, [on.toString('base64'), off.toString('base64'), min]);
    if (shown < 20) add({ check: 'forced-colors', rule: 'state-not-visible', page: c, mode, detail: `${kind}: ${name} (${shown} px at >= ${min}:1)` }); } };
// Density matrix (D-10 round-3 review fixes, DT3-02 owner rule): APP is always touch; on Web and Admin data-ak-density wins, else the platform default (Admin
// compact, Web default), and Web and Admin take touch below 768 px; no platform = default. Checked once per run at 1280 and 390 px.
const DENSITY_CASES = `(() => { const P = ['', 'web', 'admin', 'app'], D = ['', 'compact', 'default', 'touch']; let h = '';
  for (const p of P) for (const d of D) h += '<div data-case="' + p + '|' + d + '|self"' + (p ? ' data-ak-platform="' + p + '"' : '') + (d ? ' data-ak-density="' + d + '"' : '') + '></div>'
    + (p ? '<div data-ak-platform="' + p + '"><div data-case="' + p + '|' + d + '|nested"' + (d ? ' data-ak-density="' + d + '"' : '') + '></div></div>' : '');
  document.body.innerHTML = h; const tok = (k) => getComputedStyle(document.documentElement).getPropertyValue('--density-control-height-' + k).trim();
  const bad = []; let n = 0; const mobile = innerWidth < 768;
  // 1.0.1 audit, P2-15: the tokens the gates rely on exist, are px values, reach the contract floors, and the three densities differ in order
  const raw = (k) => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), num = (k) => /^\\d+(\\.\\d+)?px$/.test(raw(k)) ? parseFloat(raw(k)) : NaN;
  for (const [k, min] of [['--size-target-pointer', ${TARGET_MIN}], ['--size-target-touch', ${TOUCH_MIN}], ['--size-control-touch', ${APP_MIN}], ['--density-control-height-compact', ${TARGET_MIN}], ['--density-control-height-touch', ${APP_MIN}]]) { n++; if (!(num(k) >= min)) bad.push('token ' + k + ': "' + raw(k) + '", expected a px value of at least ' + min); }
  { const v = ['compact', 'default', 'touch'].map((k) => num('--density-control-height-' + k)); n++; if (!(v[0] < v[1] && v[1] < v[2])) bad.push('density control heights must rise compact < default < touch: ' + v.join(', ')); }
  for (const e of document.querySelectorAll('[data-case]')) { const [p, d] = e.dataset.case.split('|'); n++;
    const want = p === 'app' ? 'touch' : d ? d : p === 'admin' ? (mobile ? 'touch' : 'compact') : p === 'web' ? (mobile ? 'touch' : 'default') : 'default';
    const got = getComputedStyle(e).getPropertyValue('--density-control-height').trim(); if (!got || got !== tok(want)) bad.push(e.dataset.case + ' @' + innerWidth + ': ' + got + ', expected ' + want + ' (' + tok(want) + ')'); }
  return { n, bad }; })()`;

// Touch targets (D-10 round-2 review fixes, owner item 1: orchestrator decision): run at 390 px with data-ak-density="touch", and again with a coarse pointer (hasTouch) at the authored density.
// D-10 round-4 review fixes (Codex P2-CSSQA-02): a coarse pass first asserts that (pointer: coarse) matches and that --ak-hit is the touch target;
// if the emulation does not take, the pass is a finding (coarse-pointer-not-emulated) and stops, so it can never pass without coverage.
const SIZE_RULE: Record<number, string> = { [TARGET_MIN]: 'target-size', [TOUCH_MIN]: 'touch-target-size', [APP_MIN]: 'app-control-size' };
const targets = async (pg: any, c: string, d: string, width: number, dir = 'ltr', mode = `${width}px`) => { const tag = `${mode.replace(/px$/, '')}@${d}${dir === 'rtl' ? '@rtl' : ''}`;
  if (d === 'coarse') { const e = await pg.evaluate(`({ coarse: matchMedia('(pointer: coarse)').matches, hit: getComputedStyle(document.documentElement).getPropertyValue('--ak-hit').trim(), touch: getComputedStyle(document.documentElement).getPropertyValue('--size-target-touch').trim() })`);
    if (!e.coarse || !/^\d+(\.\d+)?px$/.test(e.hit) || parseFloat(e.hit) < TOUCH_MIN || e.hit !== e.touch) { console.error(`\nQA: coarse pointer not emulated on ${c} @${tag}: ${JSON.stringify(e)}`); add({ check: 'target-size', rule: 'coarse-pointer-not-emulated', page: c, mode, density: d, dir, detail: JSON.stringify(e) }); return; }
    bump(`coarse pointer asserted @${tag}`); }
  const t: { checked: number; days: number; small: { min: number; text: string }[]; overlap: string[]; lost: string[] } = await pg.evaluate(TARGETS); bump(`targets @${tag}`, t.checked); if (t.days) bump(`calendar days at full column width (narrow calendar) @${tag}`, t.days);
  const tell = (rule: string, all: string[]) => { if (all.length) add({ check: 'target-size', rule, page: c, mode, density: d, dir, detail: [...new Set(all)].slice(0, 12).join(' | '), nodes: all.length }); };
  tell('range-thumb-not-hit', t.lost); tell('target-overlap', t.overlap); for (const min of [TARGET_MIN, TOUCH_MIN, APP_MIN]) tell(SIZE_RULE[min], t.small.filter((x) => x.min === min).map((x) => x.text)); };
if (!PART && JOBS > 1) { // this process only starts the parts and joins them
  const args = process.argv.slice(2), at = args.indexOf('--jobs'); if (at >= 0) args.splice(at, 2);
  const { parts, problems } = await startParts(join(HERE, 'run.ts'), args, PLAN.map((_, i) => partFile(i + 1, JOBS)), () => process.stdout.write('.'));
  finish(parts, problems);
}
const browser = await chromium.launch();
const { port } = await serve('127.0.0.1', 0), ORIGIN = `http://127.0.0.1:${port}`, outsideUrl = (u: URL) => /^(https?|wss?):$/.test(u.protocol) && u.origin !== ORIGIN;
const again = (reloads: number) => { if (reloads) bump(AGAIN, reloads); };
const open = async (c: string, mode: string, width: number, opts: Record<string, unknown> = {}, density = 'default', raw = false, dir = 'ltr', first = '') => {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', ...opts });
  const pg = await ctx.newPage(), url = `${ORIGIN}/components/${c}/preview.html`;
  // One fault is one finding: the same error on a later page of the card depends on how long that page stays open (2.0, T0.6: "late failure" gave 1 or 2 findings)
  const once = (rule: string, text: string) => { const detail = text.replaceAll(ORIGIN, ''); if (!now.findings.some((f) => f.rule === rule && f.detail === detail)) add({ check: 'page', rule, page: c, mode: opts.forcedColors ? 'forced-colors' : `${mode} ${pg.viewportSize()!.width}px`, density, dir, detail }); }; // the width now: later checks resize this page
  const local = (u: string) => u.startsWith(`${ORIGIN}/`), outside = (u: string) => !/^(data|blob|about):/.test(u) && !local(u);
  pg.on('pageerror', (e: Error) => once('page-error', String(e))); // for the whole life of the page, not only the first 600 ms (1.0.1 audit, P2-23)
  pg.on('request', (r: any) => { if (outside(r.url())) once('outside-request', r.url()); });
  pg.on('requestfailed', (r: any) => { const why = r.failure()?.errorText ?? ''; if (!outside(r.url()) && why !== 'net::ERR_ABORTED') once('failed-request', `${r.url()} ${why}`); });
  pg.on('response', (r: any) => { if (r.status() >= 400) once('failed-request', `${r.url()} status ${r.status()}`); });
  await ctx.route(outsideUrl, (r: any) => r.abort()); await ctx.route(url, (r: any) => (r.request().isNavigationRequest() ? r.fulfill({ contentType: 'text/html; charset=utf-8', body: page(c, mode, density, dir, first) }) : r.continue()));
  // a load dropped by a network change is repeated, and what it reported is taken back
  const mark = now.findings.length;
  again(await loadSteady(pg, async () => { await pg.goto(url, { waitUntil: 'load' }); if (!raw) await pg.addStyleTag({ content: NO_CARET }); await pg.evaluate('document.fonts.ready'); await pg.waitForTimeout(600); }, () => { now.findings.length = mark; }));
  return { pg, ctx };
};
// Stable paint (D-10 round-4 review fixes, DT4-07): a screenshot counts only when two consecutive captures are equal (each capture renders a
// new frame; after a mismatch the runner waits two animation frames before the next one), so a slow machine cannot catch a frame before the
// style change is painted; a clip that never settles within 8 captures is a finding, not a guess.
const FRAMES = 'new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))';
const shot = async (pg: any, clip: any, c: string, mode: string, dir = 'ltr'): Promise<Buffer> => { let prev: Buffer | null = null;
  for (let k = 0; k < 8; k++) { if (k > 1) await pg.evaluate(FRAMES); const b: Buffer = await pg.screenshot({ clip, animations: 'disabled' }); if (prev && b.equals(prev)) return b; prev = b; }
  add({ check: 'keyboard', rule: 'paint-unstable', page: c, mode, dir, detail: `a ${clip.width}x${clip.height} clip at ${clip.x},${clip.y} changed in each of 8 frames` }); return prev as Buffer; };
// A stop passes only if PIXELS change between focused and blurred (round 5, T-12/T-13): computed-style changes that are not painted
// (forced colors drop box-shadow; transparent or background-coloured rings) do not count. Demo cards showing a forced focus state are noted, not failed.
// D-10 round-3 review fixes (Codex P2-03): the walk ends only when focus wraps (to the first stop; a return to any other
// stop is a trap, and every stop of the Tab order must have been seen: 1.0.1 audit, P2-21) or leaves the page; reaching WALK_CAP first is a
// finding, so stops past the cap can never pass unchecked. The largest card has 58 stops; the cap is far above any card.
const WALK_CAP = 2000;
const walk = async (pg: any, c: string, mode: string, dir = 'ltr') => {
  let done = false, left = false; const k = `${mode}${dir === 'rtl' ? '@rtl' : ''}`;
  for (let i = 0; i < WALK_CAP; i++) {
    await pg.keyboard.press('Tab'); const r = await pg.evaluate(FOCUS_STEP);
    if (!r && !left) { left = true; if ((await pg.evaluate(FOCUS_MISSED)).length) continue; } // a page with autofocus starts in the middle: after the last stop, Tab once more from the top
    if (!r || r.again) { done = true; if (r && !r.first) add({ check: 'keyboard', rule: 'focus-trap', page: c, mode, dir, detail: `Tab returned to ${r.name}, which is not the first stop: focus cycles inside the page` }); break; } bump(`focus stops (${k})`);
    if (!r.visible) { add({ check: 'keyboard', rule: 'focus-not-visible', page: c, mode, dir, detail: `${r.name} (zero size)` }); continue; }
    await pg.evaluate('document.activeElement.scrollIntoView({ block: "center", inline: "nearest" })');
    const box = (await pg.evaluate(FOCUS_BOX));
    const focused = await shot(pg, box, c, mode, dir);
    await pg.evaluate('window.__qaEl = document.activeElement; document.activeElement.blur()');
    const blurred = await shot(pg, box, c, mode, dir);
    await pg.evaluate('window.__qaEl.focus({ preventScroll: true })');
    // WCAG 1.4.11 / 2.4.13 floor (round 6, T-20): enough changed pixels (r.floor) must differ from what was there by >= 3:1. One threshold for every stop (round 2, R2-P2-QA-04): a demo
    // that does not reach it on focus must paint a ring of the same strength in its demo state (compared with the attribute removed: round 7, T-23)
    const same = focused.equals(blurred), strong: number = same ? 0 : await pg.evaluate(RING_CONTRAST, [focused.toString('base64'), blurred.toString('base64')]);
    if (strong >= r.floor) { const twin: string | null = r.demo ? null : await pg.evaluate(FOCUS_TWIN); if (twin === null) continue; // the ring stands around several stops: it must look different for each of them
      const other = await shot(pg, box, c, mode, dir); await pg.evaluate('window.__qaEl.focus({ preventScroll: true })'); bump(`focus cues around several stops (${k})`);
      const differs: number = other.equals(focused) ? 0 : await pg.evaluate(RING_CONTRAST, [focused.toString('base64'), other.toString('base64')]);
      if (differs < 20) add({ check: 'keyboard', rule: 'focus-shared-cue', page: c, mode, dir, detail: `${r.name} looks the same as ${twin} (${differs} px at >= 3:1 between the two)` }); continue; }
    let cue = strong; if (r.demo) {
      await pg.evaluate(`(() => { const h = document.activeElement.closest('[data-ak-state="focus"]'); window.__qaDemo = h; h.removeAttribute('data-ak-state'); document.activeElement.blur(); })()`);
      const plain = await shot(pg, box, c, mode, dir);
      await pg.evaluate(`(() => { window.__qaDemo.setAttribute('data-ak-state', 'focus'); window.__qaEl.focus({ preventScroll: true }); })()`);
      const shown: number = await pg.evaluate(RING_CONTRAST, [blurred.toString('base64'), plain.toString('base64')]);
      cue = shown; if (shown >= r.floor) { bump(`demo focus states (${k})`); continue; } }
    add({ check: 'keyboard', rule: same ? 'focus-not-visible' : 'focus-low-contrast', page: c, mode, dir, detail: `${r.name}\n${r.demo ? 'demo state paints no ring; ' : ''}${cue} px at >= 3:1, needs ${r.floor}`, measure: Math.round(cue / r.floor * 100) }); // the measure is on a line of its own: a known finding is matched by the first line
  }
  if (!done) add({ check: 'keyboard', rule: 'focus-walk-incomplete', page: c, mode, dir, detail: `the Tab walk reached ${WALK_CAP} stops without wrapping; later stops were not checked` });
  const missed: string[] = await pg.evaluate(FOCUS_MISSED); if (missed.length) add({ check: 'keyboard', rule: 'focus-stop-unreached', page: c, mode, dir, detail: missed.slice(0, 5).join(' | '), nodes: missed.length });
};
// Arabic RTL panel (D-10 round-4 review fixes, Codex P2-CSSQA-01; round 2, R2-P2-QA-09): a generated card has an Arabic panel (.pv-panel, rtl) with Arabic text that renders the same
// component instances as its English panel, and where the English instances hold words, the Arabic ones hold Arabic. The hand-written cards have no panels: each names its Arabic part here.
// A card in NO_INSTANCE shows no component; its panels must hold the same number of drawn symbols.
const ARABIC_PART: Record<string, string> = { ColorRoles: '[data-ak-component="ColorRoles"][data-ak-variant="light-rtl"]', Cover: '.cover > .tag-ar', DataViz: '[data-ak-component="DataVizPalette"] h3 > [lang="ar"]', TypeSpecimen: '.col[data-ak-component="TypeSpecimen"][dir="rtl"]' };
const NO_INSTANCE = ['Icons'];
// 2.0, T0.6 (F4, PRB-DS-230 and 250): the instances are compared in pairs, by component and variant. Where the English one holds a word (three Latin letters in a row), at least half of the letters of the
// Arabic one are Arabic and it runs right to left. Text that the card marks as another language or direction (lang, dir="ltr", bdi, code, kbd, pre) inside an instance is left out on both
// sides: names of files, addresses and code belong in such a mark. LTR_PARTS are left to right as a whole and hold code: one Arabic word is enough there. A panel or text with opacity 0 is not shown.
const LTR_PARTS = ['CodeBlock'];
const RTL_PANEL = (c: string) => `(() => { const AR = /\\p{Script=Arabic}/u, part = ${JSON.stringify(ARABIC_PART[c] ?? null)}, bare = ${NO_INSTANCE.includes(c)}, LTR = ${JSON.stringify(LTR_PARTS)};
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
  const arabic = (e) => shown(e) && getComputedStyle(e).direction === 'rtl' && (e.closest('[lang]') || e).lang.startsWith('ar') && AR.test(e.innerText || '');
  if (part) { const n = [...document.querySelectorAll(part)].filter(arabic).length; return { n, why: n ? '' : 'no visible Arabic RTL text in ' + part }; }
  const all = (l) => [...document.querySelectorAll('.pv-panel')].filter((p) => (p.closest('[lang]') || p).lang.startsWith(l)), ar = all('ar').filter(arabic), en = all('en');
  if (!ar.length) return { n: 0, why: 'no visible .pv-panel in Arabic, right to left, with Arabic text' };
  const inst = (ps) => ps.flatMap((p) => [...p.querySelectorAll(bare ? 'svg' : '[data-ak-component]')].filter(shown)), a = inst(ar), e = inst(en), key = (y) => (bare ? 'symbol' : (y.dataset.akComponent + ' ' + (y.dataset.akVariant || '')).trim()), list = (x) => x.map(key).sort().join(' | ');
  if (!a.length || list(a) !== list(e)) return { n: 0, why: 'the Arabic panel renders ' + a.length + ' component instance(s), the English panel ' + e.length + ', or not the same ones' };
  const MARK = '[dir="ltr"], [lang]:not([lang^="ar"]), bdi, code, kbd, pre, .ak-sr-only', marked = (x, y) => { const m = x.closest(MARK); return !!m && m !== y && y.contains(m); };
  const words = (y, en) => { const out = [], w = document.createTreeWalker(y, NodeFilter.SHOW_TEXT), skip = (x) => { if (!en) return marked(x, y); const m = x.closest('bdi, code, kbd, pre, .ak-sr-only'); return !!m && m !== y && y.contains(m); };
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim() && shown(n.parentElement) && !skip(n.parentElement)) out.push(n.textContent);
    for (const x of [y, ...y.querySelectorAll('*')]) { if (skip(x) || !shown(x)) continue; if (x.matches('input:not([type=password], [type=email], [type=url], [type=tel]), textarea')) out.push(x.value, x.placeholder); out.push(x.getAttribute('aria-label') || ''); } return out.join(' ').replace(/\\s+/g, ' ').trim(); };
  const count = (t, r) => (t.match(r) || []).length, pool = new Map(), bad = []; for (const y of e) pool.set(key(y), [...(pool.get(key(y)) || []), y]);
  if (!bare) for (const y of a) { const t = words(y, false), A = count(t, /\\p{Script=Arabic}/gu), L = count(t, /\\p{Script=Latin}/gu), other = pool.get(key(y)).shift(), ltr = LTR.includes(y.dataset.akComponent);
    if (!ltr && getComputedStyle(y).direction !== 'rtl') bad.push(key(y) + ' runs left to right'); else if (/\\p{Script=Latin}{3}/u.test(words(other, true)) && (ltr ? A === 0 : A * 2 < A + L)) bad.push(key(y) + ' "' + t.slice(0, 40) + '" (Arabic: ' + A + ' of ' + (A + L) + ' letters)'); }
  if (bad.length) return { n: 0, why: 'the Arabic component instances hold no Arabic, or less than half: ' + bad.slice(0, 5).join('; ') + (bad.length > 5 ? '; and ' + (bad.length - 5) + ' more' : '') };
  return { n: ar.length, why: '' }; })()`;
// Reflow, clipping, containment and the 24 px target at one width (each density; the RTL pass at the authored density)
const reflow = async (pg: any, c: string, width: number, d: string, dir = 'ltr') => { const tag = `${width}@${d}${dir === 'rtl' ? '@rtl' : ''}`, mode = `${width}px`;
  const sw = await pg.evaluate('document.documentElement.scrollWidth'); bump(`reflow pages @${tag}`);
  if (sw > width + 1) { const o: string[] = await pg.evaluate(OVERFLOWERS); add({ check: 'reflow', rule: 'horizontal-scroll', page: c, mode, density: d, dir, detail: `scrollWidth ${sw}; ${[...new Set(o)].join(', ')}`, nodes: Math.max(1, o.length), width: sw }); } // every distinct overflowing node name, so an accepted detail pattern pins all of them (content round 2, Codex R-02)
  { const cl: string[] = await pg.evaluate(CLIPPED); if (cl.length) add({ check: 'reflow', rule: 'clipped-content', page: c, mode, density: d, dir, detail: cl.slice(0, 5).join(' | '), nodes: cl.length }); } // one finding per page and width, counted (round 1, P2-01)
  { const o: string[] = await pg.evaluate(OFF_PAGE); if (o.length) add({ check: 'reflow', rule: 'content-off-page', page: c, mode, density: d, dir, detail: `${[...new Set(o)].slice(0, 5).join(' | ')} of a page of ${width} px`, nodes: o.length }); }
  { const k = await pg.evaluate(CONTAIN); bump(`ellipsis truncations @${tag}`, k.ellipsis); for (const b of k.bad) add({ check: 'containment', rule: b.startsWith('escapes') ? 'content-escapes' : 'text-clipped', page: c, mode, density: d, dir, detail: b }); }
  await targets(pg, c, d, width, dir); };
// Desktop widths with a fine pointer (round 2, R2-P2-QA-03): the 640 px page is made wider, so no page is loaded again
const DESKTOP = [1024, 1280];
const desktop = async (pg: any, c: string, d: string, dir = 'ltr') => { for (const w of DESKTOP) { await pg.setViewportSize({ width: w, height: 900 }); await pg.evaluate(FRAMES); await targets(pg, c, d, w, dir); } };
// axe-core: one finding per rule that names every violating node (selector, text and, for contrast, the measured colours), so an accepted entry pins each
// node and a changed or replaced one fails even when the count stays the same (1.0.1 audit, P2-12)
const axe = async (pg: any, c: string, mode: string, dir = 'ltr') => { await pg.addScriptTag({ content: AXE });
  // the state of a contrast node is read from the page, not from its class or text (R2-P2-QA-10): an enabled control, also around the text, never counts as a disabled sample
  const { res, open: undecided, rest, onImage }: { res: { id: string; nodes: string[] }[]; open: number; rest: string[]; onImage: { who: string; fg: number[] | null; min: number }[] } = await pg.evaluate(`(async () => {
    // a bar that is pinned while the page scrolls stands at its own place during the scan: which row it half covers is an accident of the window height, and target-size would report that row.
    // Whether a target can be scrolled clear of the bar is decided by the overlap check (W3-1, W3-2)
    const bars = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'sticky').map((e) => [e, e.getAttribute('style')]);
    for (const [e] of bars) { e.style.setProperty('position', 'relative', 'important'); e.style.setProperty('inset', 'auto', 'important'); }
    const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] } });
    for (const [e, s] of bars) { if (s === null) e.removeAttribute('style'); else e.setAttribute('style', s); }
    const state = (e) => { const c = e && e.closest('${TARGET_SEL}, [tabindex], [onclick], [contenteditable], label'); return !c ? 'not a control' : c.matches(':disabled') || c.closest('[aria-disabled="true"]') ? 'inactive control' : 'enabled control'; };
    // Round 2 (same class as R2-P2-QA-05 and 08): axe reports text that it cannot judge (short text, a symbol, an overlap, an SVG behind it) as incomplete, not as a violation. Those
    // nodes are measured here from the computed colours, and a text over a background image on the pixels behind it (below)
    ${PAINT} const onImage = [];
    const rest = r.incomplete.filter((v) => v.id === 'color-contrast').flatMap((v) => v.nodes).flatMap((x) => { const t = x.target.join(' '), e = x.element || document.querySelector(t); if (!e) return [t + ': not found']; let image = false; const s = getComputedStyle(e), c = e.closest('svg') ? rgb(s.fill) : rgb(s.webkitTextFillColor);
      if (!c) return [t + ': no text colour']; const q = ratio(paint(e, c), paint(e, null, () => { image = true; })), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
      const who = t + ' "' + (e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + '"'; if (image) { let o = 1; for (let a = e; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); e.setAttribute('data-qa-u', String(onImage.length)); onImage.push({ who, fg: c.a * o < 0.999 ? null : [c.r, c.g, c.b], min: big ? 3 : 4.5 }); return []; }
      return q < (big ? 3 : 4.5) ? [who + ' ' + show(q) + ':1'] : []; });
    return { open: r.incomplete.filter((v) => v.id === 'color-contrast').flatMap((v) => v.nodes).length, rest, onImage, res: r.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((x) => { const t = x.target.join(' '), e = x.element || document.querySelector(t), d = x.any.map((y) => y.data).find((y) => y && y.fgColor);
    return t + ' "' + ((e && e.textContent) || '').trim().replace(/\\s+/g, ' ').slice(0, 60) + '"' + (d ? ' [' + state(e) + '] ' + d.fgColor + ' on ' + d.bgColor : ''); }) })) }; })()`);
  bump(dir === 'rtl' ? 'axe runs @rtl' : 'axe runs'); bump('contrast nodes axe left undecided, measured here', undecided);
  for (const [k, { who, fg, min }] of onImage.entries()) { const at = `document.querySelector('[data-qa-u="${k}"]')`; if (!fg) { rest.push(`${who}: translucent text over a background image, not measured`); continue; }
    const clip = await pg.evaluate(`(() => { const e = ${at}; e.scrollIntoView({ block: 'center', inline: 'nearest' }); const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), x = Math.max(0, Math.floor(r.left)), y = Math.max(0, Math.floor(r.top)); return { x, y, width: Math.max(1, Math.ceil(r.right) - x), height: Math.max(1, Math.ceil(r.bottom) - y) }; })()`);
    const as = async (colour: string) => { await pg.evaluate(`(() => { const e = ${at}; window.__qaCss ??= { was: e.getAttribute('style') }; for (const p of ['-webkit-text-fill-color', 'fill']) e.style.setProperty(p, '${colour}', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); })()`); return (await shot(pg, clip, c, mode, dir)).toString('base64'); };
    const shots = [await as('#fff'), await as('#000'), await as('transparent')]; await pg.evaluate(`(() => { const e = ${at}; const was = window.__qaCss.was; window.__qaCss = null; if (was === null) e.removeAttribute('style'); else e.setAttribute('style', was); })()`);
    const worst: number = await pg.evaluate(WORST_PIXEL, [...shots, fg]); bump('texts over a background image, measured on pixels'); if (worst < min) rest.push(`${who} ${(Math.floor(worst * 1000) / 1000).toFixed(3)}:1 over a background image`); }
  if (rest.length) add({ check: 'contrast', rule: 'undecided-contrast', page: c, mode, dir, detail: rest.slice(0, 8).join(' | '), nodes: rest.length });
  for (const v of res) if (!HARNESS_NOISE.has(v.id)) add({ check: 'axe', rule: v.id, page: c, mode, dir, detail: `${v.nodes.length} node(s): ${v.nodes.join(' | ')}`, nodes: v.nodes.length }); };
// Frozen grid columns (D-10 round-4 review fixes, DT4-01): at every 10 px from 320 to 800 px, in one context per density and direction
const SWEEP = Array.from({ length: 49 }, (_, i) => 320 + i * 10);
// 1.0.1 audit, P2-25: every selected density runs in both directions, and no coverage may be empty in silence: the cards in FROZEN_CARDS
// scroll beside their frozen column, so cells must be measured there; the grids of the other cards fit at every width (nothing can be covered), and a grid
// that scrolls without a row that can be measured is a finding. Round 2 (R2-P2-QA-07): grids are found in the parsed page, never by a pattern on the markup, and a card in
// FROZEN_CARDS is always swept, also when its grid is gone
const FROZEN_CARDS = ['DataGrid', 'DataGridAdvanced'];
const frozen = async (c: string, d: string, dir: string) => { const tag = `@320-800@${d}${dir === 'rtl' ? '@rtl' : ''}`; let gaps = 0; const seen: { lang: string; scrolls: boolean; under: number }[] = []; let panels: string[] = [];
  const { pg, ctx } = await open(c, 'light', 320, {}, d, false, dir);
  for (const w of SWEEP) { await pg.setViewportSize({ width: w, height: 900 }); await pg.evaluate(FRAMES);
    const fz = await pg.evaluate(FROZEN); gaps += fz.gaps; panels = fz.panels; bump(`frozen-column cells ${tag}`, fz.n);
    fz.grids.forEach((g: (typeof seen)[number], i: number) => { const t = (seen[i] ??= { ...g, scrolls: false, under: 0 }); t.scrolls ||= g.scrolls; t.under += g.under; bump(`cells beside a frozen column ${tag}`, g.under); });
    if (fz.bad.length) add({ check: 'reflow', rule: 'frozen-column-overlap', page: c, mode: `${w}px`, density: d, dir, detail: fz.bad.join(' | '), nodes: fz.bad.length }); }
  // the coverage is counted per grid and per panel, so one grid that still works cannot stand for another that lost its frozen column (round 2, DS102B-08)
  const must = FROZEN_CARDS.includes(c), ok = seen.filter((g) => g.under), lost = seen.map((g, i) => ({ ...g, i })).filter((g) => g.scrolls && !g.under);
  const why = gaps ? `a grid scrolls at ${gaps} width(s) without a data row that can be measured` : must && !ok.length ? 'no cell beside a frozen column was measured at any width'
    : must && lost.length ? `grid ${lost.map((g) => `${g.i + 1} (${g.lang})`).join(', ')} scrolls, but no cell beside a frozen column was measured in it at any width`
    : must && panels.some((l) => !ok.some((g) => g.lang === l)) ? `no grid with a frozen column in the panel ${panels.filter((l) => !ok.some((g) => g.lang === l)).join(', ')}` : '';
  if (why) add({ check: 'reflow', rule: 'frozen-column-not-measured', page: c, mode: '320-800px', density: d, dir, detail: why });
  await ctx.close(); };

const MINE = PLAN[PART ? PART.part - 1 : 0];
if (MINE.includes(MATRIX)) { const end = begin(MATRIX); for (const width of [1280, 390]) { const ctx = await browser.newContext({ viewport: { width, height: 900 } }); const pg = await ctx.newPage();
  await pg.route(`${ORIGIN}/`, (r: any) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html lang="en"><head>${HEAD}</head><body></body></html>` })); again(await loadSteady(pg, async () => { await pg.goto(`${ORIGIN}/`, { waitUntil: 'load' }); })); const r = await pg.evaluate(DENSITY_CASES); bump('density cases', r.n);
  for (const b of r.bad) add({ check: 'density', rule: 'density-platform', page: MATRIX, mode: `${width}px`, detail: b }); await ctx.close(); }
  for (const p of FONTS.problems) add({ check: 'fonts', rule: p.rule, page: '(fonts)', mode: 'files', detail: p.detail }); bump('shipped font faces', FONTS.faces.length); end(); }
for (const c of MINE.filter((u) => u !== MATRIX)) { const end = begin(c); let grids = 0;
  { const { pg, ctx } = await open(c, 'light', 1280, {}, 'default', true, 'ltr', WATCH); const m: string[] = await pg.evaluate(MOTION); bump('reduced-motion pages'); // no test overrides (transitions stay on)
    // This first page stays open until 2 s after its load, so an error up to then is always seen here; pictures that wait for a scroll are asked for now
    const unread: string[] = await pg.evaluate(`Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().then(() => '', () => i.currentSrc || i.src || 'an image without a source'); }))`);
    for (const src of new Set(unread.filter(Boolean))) add({ check: 'page', rule: 'image-unreadable', page: c, mode: 'light', detail: src.replaceAll(ORIGIN, '').slice(0, 200) });
    await pg.waitForTimeout(Math.max(0, 2000 - await pg.evaluate(`performance.now() - performance.getEntriesByType('navigation')[0].loadEventEnd`)));
    if (m.length) add({ check: 'motion', rule: 'reduced-motion', page: c, mode: 'light', detail: m.slice(0, 5).join(' | '), nodes: m.length });
    const ar: { n: number; why: string } = await pg.evaluate(RTL_PANEL(c)); bump('Arabic RTL panels', ar.n); if (ar.why) add({ check: 'rtl', rule: 'rtl-panel-missing', page: c, mode: 'light', detail: `${ar.why}: the card must show its Arabic RTL rendering` });
    grids = await pg.evaluate(`document.querySelectorAll('.ak-grid').length`); await ctx.close(); }
  for (const mode of MODES) {
    const { pg, ctx } = await open(c, mode, 1280);
    await axe(pg, c, mode);
    for (const b of await pg.evaluate(CONTRAST)) add({ check: 'contrast', rule: b.startsWith('svg') ? 'svg-text-contrast' : 'non-text-contrast', page: c, mode, detail: b });
    if (mode !== 'light') await targets(pg, c, 'default', 1280, 'ltr', `${mode} 1280px`); // borders are wider in high contrast
    const ids = await pg.evaluate(ID_REFS); bump('id references', ids.checked);
    for (const b of ids.bad) add({ check: 'ids', rule: 'id-reference', page: c, mode, detail: b });
    if (mode === MODES[0] && FONTS.faces.length) { const f = await fontsUsed(pg, FONTS.faces); bump('texts checked for the font that drew them', f.checked); for (const k of f.loaded) bump(faceId(FONTS.faces[k]));
      if (f.wrong.length) add({ check: 'fonts', rule: 'shipped-font-not-used', page: c, mode, detail: f.wrong.slice(0, 5).join(' | '), nodes: f.wrong.length });
      if (f.cut.length) add({ check: 'fonts', rule: 'arabic-ink-cut', page: c, mode, detail: f.cut.slice(0, 5).join(' | '), nodes: f.cut.length }); }
    if (mode === MODES[0]) { for (const q of await pg.evaluate(MEDIA)) add({ check: 'css', rule: 'invalid-media-query', page: c, mode, detail: q }); bump('media-query checks'); } // once per page (D-10 round-3 review fixes, DT3-07)
    await walk(pg, c, mode);
    await active(pg, c, mode);
    await states(pg, c, mode);
    await ctx.close();
  }
  { const { pg, ctx } = await open(c, 'light', 1280, { forcedColors: 'active' }); await walk(pg, c, 'forced-colors'); await active(pg, c, 'forced-colors'); await stateCues(pg, c); await ctx.close(); }
  { // Arabic RTL document (D-10 round-4 review fixes, Codex P2-CSSQA-01): axe, id references, focus walk and active descendants at 1280 px
    const { pg, ctx } = await open(c, 'light', 1280, {}, 'default', false, 'rtl');
    await axe(pg, c, 'light', 'rtl');
    const ids = await pg.evaluate(ID_REFS); bump('id references @rtl', ids.checked); for (const b of ids.bad) add({ check: 'ids', rule: 'id-reference', page: c, mode: 'light', dir: 'rtl', detail: b });
    await walk(pg, c, 'light', 'rtl'); await active(pg, c, 'light', 'rtl'); await ctx.close(); }
  if (ARIA) { // accessibility-tree baseline per card: what a screen reader is given (names, roles, states); diff it in review
    const { pg, ctx } = await open(c, 'light', 1280); mkdirSync(join(HERE, 'aria'), { recursive: true });
    const snap = await pg.locator('body').ariaSnapshot(); const file = join(HERE, 'aria', `${c}.yml`); bump('aria snapshots');
    if (UPDATE) put(file, snap);
    else if (!existsSync(file)) add({ check: 'aria', rule: 'aria-snapshot-missing', page: c, mode: 'light', detail: 'new card: review the tree, then run --aria --update and commit qa/aria' }); // round 7, T-24
    else if (readFileSync(file, 'utf8') !== snap) add({ check: 'aria', rule: 'aria-snapshot-changed', page: c, mode: 'light', detail: 'review the change, then re-run with --aria --update and commit qa/aria' });
    await ctx.close(); }
  for (const density of DENSITIES) { for (const width of [320, 390, 640]) { // 320 = 400 % zoom of 1280 (WCAG 1.4.10); 640 = 200 % zoom (1.4.4)
      const { pg, ctx } = await open(c, 'light', width, {}, density); await reflow(pg, c, width, density); if (width === 640) await desktop(pg, c, density); await ctx.close(); } }
  for (const width of [320, 390, 640]) { const { pg, ctx } = await open(c, 'light', width, {}, 'default', false, 'rtl'); await reflow(pg, c, width, 'default', 'rtl'); if (width === 640) await desktop(pg, c, 'default', 'rtl'); await ctx.close(); }
  if (FROZEN_CARDS.includes(c) || grids) for (const density of DENSITIES) for (const dir of ['ltr', 'rtl']) await frozen(c, density, dir);
  if (DENSITIES.includes('touch')) { { const { pg, ctx } = await open(c, 'light', 360, {}, 'touch'); await targets(pg, c, 'touch', 360); await ctx.close(); } // the narrowest common phone; 320, 390 and wider pages at touch density are measured above
    for (const tw of [360, 390, 1024, 1280]) { const { pg, ctx } = await open(c, 'light', tw, { hasTouch: true }); await targets(pg, c, 'coarse', tw); await ctx.close(); } // coarse pointer at the authored density; wide coarse screens (tablets, touch laptops) added by the D-10 round-4 review fixes (DD4-04)
    { const { pg, ctx } = await open(c, 'light', 390, { hasTouch: true }, 'default', false, 'rtl'); await targets(pg, c, 'coarse', 390, 'rtl'); await ctx.close(); } }
  if (VISUAL) { // visual baseline (DS-51): qa/visual/<Card>-<mode>-<width>.png; --compare <dir> reports cards whose pixels changed
    mkdirSync(join(HERE, 'visual'), { recursive: true });
    for (const [mode, width] of SHOTS) {
      const { pg, ctx } = await open(c, mode, width); const file = shotFile(c, mode, width); const png: Buffer = await pg.screenshot({ fullPage: true, animations: 'disabled' });
      put(join(HERE, 'visual', file), png); bump('visual shots');
      if (cmp && !png.equals(baseline.get(file)!)) add({ check: 'visual', rule: 'visual-change', page: c, mode: `${mode} ${width}px`, detail: file });
      await ctx.close(); } }
  { const { pg, ctx } = await open(c, 'light', 1280); await pg.addStyleTag({ content: TEXT_SPACING }); await pg.waitForTimeout(100); bump('text-spacing pages');
    { const cl: string[] = await pg.evaluate(CLIPPED); if (cl.length) add({ check: 'text-spacing', rule: 'text-spacing-clipped', page: c, mode: '1280px', detail: cl.slice(0, 5).join(' | '), nodes: cl.length }); }
    { const k = await pg.evaluate(CONTAIN); for (const b of k.bad) add({ check: 'containment', rule: b.startsWith('escapes') ? 'text-spacing-escapes' : 'text-spacing-text-clipped', page: c, mode: '1280px', detail: b }); }
    await ctx.close(); }
  if (isTemplate(c)) { const speed = await pageSpeed(browser, ['ar', 'en'].map((lang) => `${ORIGIN}${cardPath(c, lang, 'light')}`)); now!.speed = speed; bump('templates measured for page speed');
    if (!speed.lcp || speed.lcp > LIMITS.lcp) add({ check: 'speed', rule: 'page-slow-paint', page: c, mode: `${PROFILE.width}px`, ...(speed.lcp ? { detail: `the largest paint comes later than ${LIMITS.lcp} ms on a slow phone\nLCP ${speed.lcp} ms`, measure: Math.floor(100 * LIMITS.lcp / speed.lcp) } : { detail: 'no largest contentful paint was seen' }) });
    if (speed.cls > LIMITS.cls) add({ check: 'speed', rule: 'page-layout-shift', page: c, mode: `${PROFILE.width}px`, detail: `the content moves by more than ${LIMITS.cls} on a slow phone\nCLS ${speed.cls}`, measure: Math.floor(100 * LIMITS.cls / speed.cls) }); }
  end(); if (!CHILD) process.stdout.write('.');
}
const tools = { axe: axeId, chromium: browser.version(), playwright: require('playwright/package.json').version };
await browser.close();
const own: Part = { part: PART?.part ?? 1, of: JOBS, tree: WANT.tree, tools, options: WANT.options, units: MINE, done };
if (PART) { mkdirSync(RESULTS, { recursive: true }); put(partFile(PART.part, PART.of), JSON.stringify(own)); }
if (CHILD) process.exit(0); // the run that started this part joins it
finish([own]);
