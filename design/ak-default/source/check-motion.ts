// AK Default — verification of motion: the level blocks of css/motion-base.css, their check in the written CSS, and the signature moments.
import { cssRules, rootValues } from './check-css.ts';
import { DURATION, DISTANCE, EASING, MOTION, MOTION_LEVELS, motionValue, REDUCED, type MotionLevel, type SignatureMoment } from './model.ts';

/** The declarations of one level, for {motion-<level>}. */
export function levelVars(level: string): string {
  if (!MOTION_LEVELS.includes(level as MotionLevel)) throw new Error(`source/css/motion-base.css: {motion-${level}} is no motion level`);
  return Object.entries(MOTION).map(([n, v]) => `--${n}: var(--${v[level as MotionLevel]});`).join(' ');
}
/** The declarations of reduced motion, for {motion-reduced}. */
export const reducedVars = () => REDUCED.map((n) => `--${n}: ${n.includes('-distance-') ? '0px' : '0ms'} !important;`).join(' ');

const PAGES: [what: string, attrs: Record<string, string>, level: MotionLevel][] = [
  ['no attribute', {}, 'standard'], ...MOTION_LEVELS.map((l): [string, Record<string, string>, MotionLevel] => [l, { 'data-ak-motion': l }, l]),
  ['Web', { 'data-ak-platform': 'web' }, 'standard'], ['Web, expressive', { 'data-ak-platform': 'web', 'data-ak-motion': 'expressive' }, 'expressive'],
  ['APP', { 'data-ak-platform': 'app' }, 'standard'], ['APP, expressive', { 'data-ak-platform': 'app', 'data-ak-motion': 'expressive' }, 'standard'], ['APP, quiet', { 'data-ak-platform': 'app', 'data-ak-motion': 'quiet' }, 'quiet'],
  ['Admin', { 'data-ak-platform': 'admin' }, 'quiet'], ['Admin, expressive', { 'data-ak-platform': 'admin', 'data-ak-motion': 'expressive' }, 'quiet']];
// Under reduced motion only these may last: feedback on colour and opacity, and the turn of a loading indicator, which stands still by its own rule
const LASTS = ['duration-instant', 'duration-fast', 'duration-loop', 'motion-duration-feedback'];
/** Every motion token of <html>, at every level and platform, with and without reduced motion. What must be 0 is worked out from the names here, not taken from REDUCED, so a token that is left out there fails. */
export function motionProblems(file: string, css: string): string[] {
  const read = cssRules(css), rows = [...DURATION, ...DISTANCE, ...EASING], norm = (v?: string) => v?.replace(/\s+/g, ''), out: string[] = [];
  for (const [what, attrs, level] of PAGES) for (const reduce of [false, true]) {
    const value = rootValues(read, { attrs, media: reduce ? { 'prefers-reduced-motion': 'reduce' } : {} }), at = `${file} (motion: ${what}${reduce ? ', reduced motion' : ''})`;
    for (const [n, base] of rows) {
      const still = reduce && !n.includes('easing-') && !LASTS.includes(n), want = still ? (n.includes('-distance-') ? '0px' : '0ms') : MOTION[n] ? motionValue(MOTION[n][level]) : base, got = value(`--${n}`);
      if (norm(got) !== norm(want)) out.push(`${at}: ${n} is ${got ?? 'not set'}, it must be ${want}${still ? ', because nothing moves' : ''}`); }
    const name = value('--ak-motion-in'), wanted = reduce || level === 'quiet' ? 'none' : 'ak-rise'; if (name !== wanted) out.push(`${at}: --ak-motion-in is ${name ?? 'not set'}, it must be ${wanted}`); }
  return out;
}

/** A page set has exactly three signature moments, or none. Each is declared with its purpose and its still alternative, and one page shows it. pages = name and HTML of every page of the set. */
export function signatureProblems(declared: SignatureMoment[], pages: [name: string, html: string][]): string[] {
  const at = 'source/tokens/motion.ts: SIGNATURE_MOMENTS', out: string[] = [], ids = declared.map((s) => s.id);
  if (declared.length !== 0 && declared.length !== 3) out.push(`${at}: ${declared.length} signature moments are declared (${ids.join(', ')}); a product has exactly three, or none`);
  for (const id of ids.filter((x, i) => ids.indexOf(x) !== i)) out.push(`${at}: ${id} is declared twice`);
  for (const s of declared) for (const [k, name] of [['purpose', 'purpose'], ['still', 'still alternative']] as const) if (s[k].trim().split(/\s+/).length < 4) out.push(`${at}: ${s.id} needs its ${name} in a sentence`);
  // a card shows its page in Arabic and in English, so the same id twice in one card is one moment
  const found = pages.flatMap(([page, html]) => [...new Set([...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<[a-z][^<>]*?\sdata-ak-signature(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/gi)].map((m) => m[1] ?? m[2] ?? m[3] ?? ''))].map((id) => ({ page, id })));
  for (const f of found) if (!ids.includes(f.id)) out.push(`components/${f.page}: the signature moment "${f.id}" is not declared in source/tokens/motion.ts`);
  for (const s of declared) { const on = found.filter((f) => f.id === s.id).map((f) => f.page);
    if (s.built ? on.length !== 1 || on[0] !== s.card : on.length) out.push(`${at}: ${s.id} is declared for ${s.card} as ${s.built ? 'built' : 'not built yet'}, but it is on: ${on.join(', ') || 'no card'}`); }
  return out;
}
