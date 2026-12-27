// AK Default — tokens: motion. Import tokens from ../model.ts, not from here.
import type { Row } from './space.ts';

// Motion level: a modifier like density (data-ak-motion, DTCG modifier "motion"), not a token. It changes the values of the tokens in MOTION and adds no names.
// standard is the default (Web product pages and APP); Admin is always quiet; expressive is for marketing pages, by choice.
export const MOTION_LEVELS = ['quiet', 'standard', 'expressive'] as const;
export type MotionLevel = (typeof MOTION_LEVELS)[number];
type Level = Record<MotionLevel, string> & { usage: string };
const lv = (quiet: string, standard: string, expressive: string, usage: string): Level => ({ quiet, standard, expressive, usage });
// Each value is the name of another token: a duration, a space step or an easing
export const MOTION: Record<string, Level> = {
  'motion-duration-enter': lv('duration-fast', 'duration-base', 'duration-base', 'Semantic: default enter.'),
  'motion-duration-overlay': lv('duration-base', 'duration-slow', 'duration-slow', 'Semantic: overlay enter.'),
  'motion-duration-route': lv('duration-fast', 'duration-slow', 'duration-page', 'Semantic: route change (View Transitions).'),
  'motion-duration-reveal': lv('duration-instant', 'duration-slow', 'duration-deliberate', 'Semantic: section reveal that plays by time. A reveal that follows the scroll has no duration.'),
  'motion-duration-signature': lv('duration-instant', 'duration-deliberate', 'duration-page', 'Semantic: the signature moments only.'),
  'motion-distance-enter': lv('space-0', 'space-8', 'space-8', 'Semantic: movement of small enters and list items.'),
  'motion-distance-overlay': lv('space-8', 'space-8', 'space-8', 'Semantic: movement of overlays.'),
  'motion-distance-reveal': lv('space-0', 'space-8', 'space-24', 'Semantic: movement of section reveals.'),
  'motion-easing-signature': lv('easing-standard', 'easing-emphasized', 'easing-emphasized', 'Semantic: the signature moments only.'),
};

// Springs are critically damped (ζ = 1.0 → zero overshoot), per DS-20; linear() approximations generated in build.
const DURATIONS: Row[] = [
  ['duration-instant', '0ms', 'Reduced-motion substitute; state swaps.'], ['duration-fast', '120ms', 'Hover, press, focus, small fades; all exits.'],
  ['duration-base', '200ms', 'Small enters (menus, tooltips), list insert.'], ['duration-slow', '320ms', 'Overlay enters (dialog, drawer, sheet); section reveals and route changes at the level standard.'],
  ['duration-deliberate', '480ms', 'Large layout changes; section reveals at the level expressive.'], ['duration-page', '600ms', 'Route changes and signature moments at the level expressive.'],
  ['motion-duration-exit', '120ms', 'Semantic: exits are quicker than enters.', 'duration-fast'],
  ['motion-duration-feedback', '120ms', 'Semantic: hover/press/toggle feedback.', 'duration-fast'],
  ['motion-stagger', '40ms', 'Per-item stagger, max 6 items.'],
  ['duration-loop', '900ms', 'One turn of a loading indicator (spinner, typing dots; skeleton and indeterminate progress take two): the only motion that loops; static under reduced motion.'],
];
const EASINGS: Row[] = [
  ['easing-standard', 'cubic-bezier(0.2, 0, 0, 1)', 'On-screen moves and resizes.'],
  ['easing-decelerate', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Enters: long soft landing, no overshoot.'],
  ['easing-accelerate', 'cubic-bezier(0.4, 0, 1, 1)', 'Exits.'],
  ['easing-emphasized', 'cubic-bezier(0.3, 0, 0, 1)', 'Signature moments and route transitions only.'],
  ['motion-easing-enter', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Semantic: enters.', 'easing-decelerate'],
  ['motion-easing-exit', 'cubic-bezier(0.4, 0, 1, 1)', 'Semantic: exits.', 'easing-accelerate'],
];
/** The literal value behind a name that MOTION uses. */
export const motionValue = (ref: string): string => {
  const step = /^space-(\d+)$/.exec(ref)?.[1], value = step === undefined ? [...DURATIONS, ...EASINGS].find((r) => r[0] === ref)?.[1] : `${step}px`;
  if (value === undefined) throw new Error(`source/tokens/motion.ts: ${ref} is not a duration, an easing or a space step`);
  return value;
};
// A token that depends on the level stands in the lists with its standard value
const atStandard = (kind: string): Row[] => Object.entries(MOTION).filter(([n]) => n.startsWith(`motion-${kind}-`))
  .map(([n, l]) => [n, motionValue(l.standard), `${l.usage} By level: ${MOTION_LEVELS.map((x) => `${x} ${l[x]}`).join(', ')}.`, l.standard]);
export const DURATION: Row[] = [...DURATIONS, ...atStandard('duration')];
export const DISTANCE: Row[] = atStandard('distance');
export const EASING: Row[] = [...EASINGS, ...atStandard('easing')];
// stiffness (N/m), mass (kg); damping = 2·√(k·m) (critical)
export const SPRINGS: [string, number, number, string][] = [
  ['spring-gentle', 170, 1, 'Large surfaces: sheets, drawers, page panels (APP + Web gestures).'],
  ['spring-standard', 380, 1, 'Default for gesture-driven moves: swipe settle, drag release, toggles.'],
  ['spring-snappy', 700, 1, 'Small controls: switch thumb, segmented indicator, chips.'],
];

// Reduced motion wins over every level: these become 0. Feedback on colour and opacity keeps duration-fast; a loading indicator stands still by its own rule
export const REDUCED: string[] = ['duration-base', 'duration-slow', 'duration-deliberate', 'duration-page', 'motion-duration-exit', 'motion-stagger',
  ...Object.keys(MOTION).filter((n) => !n.startsWith('motion-easing-')), ...SPRINGS.map(([n]) => `duration-${n}`)];

// Signature moments: a product declares exactly three, or none when it uses only the level quiet. The element carries data-ak-signature="<id>", once in the whole page set.
// built: false = declared, but no card shows it yet. The build compares this list with the cards (check-motion.ts).
export type SignatureMoment = { id: string; card: string; built: boolean; purpose: string; still: string };
export const SIGNATURE_MOMENTS: SignatureMoment[] = [
  { id: 'landing-hero', card: 'TemplateWebHome', built: true, purpose: 'Shows the product at work when the landing page opens for the first time.', still: 'The finished scene is there from the first frame.' },
  { id: 'onboarding-complete', card: 'TemplateOnboarding', built: true, purpose: 'Confirms that the setup is finished and shows what the person can do now.', still: 'The finished state with its message and its next action, without a change.' },
  { id: 'checkout-success', card: 'TemplateConfirmation', built: true, purpose: 'Confirms that the payment worked and that the request exists.', still: 'The confirmation with the request number, without a change.' },
];
