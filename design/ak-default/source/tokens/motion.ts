// AK Default — tokens: motion. Import tokens from ../model.ts, not from here.
import type { Row } from './space.ts';

// Motion. Springs are critically damped (ζ = 1.0 → zero overshoot), per DS-20; linear() approximations generated in build.
export const DURATION: Row[] = [
  ['duration-instant', '0ms', 'Reduced-motion substitute; state swaps.'], ['duration-fast', '120ms', 'Hover, press, focus, small fades; all exits.'],
  ['duration-base', '200ms', 'Small enters (menus, tooltips), list insert.'], ['duration-slow', '320ms', 'Overlay enters (dialog, drawer, sheet).'],
  ['duration-deliberate', '480ms', 'Large layout changes; Web hero reveal.'], ['duration-page', '600ms', 'Route transitions (View Transitions).'],
  ['motion-duration-enter', '200ms', 'Semantic: default enter.', 'duration-base'],
  ['motion-duration-exit', '120ms', 'Semantic: exits are quicker than enters.', 'duration-fast'],
  ['motion-duration-feedback', '120ms', 'Semantic: hover/press/toggle feedback.', 'duration-fast'],
  ['motion-duration-overlay', '320ms', 'Semantic: overlay enter.', 'duration-slow'],
  ['motion-stagger', '40ms', 'Per-item stagger, max 6 items.'],
  ['duration-loop', '900ms', 'One turn of a loading indicator (spinner, typing dots; skeleton and indeterminate progress take two): the only motion that loops; static under reduced motion.'],
];
export const EASING: Row[] = [
  ['easing-standard', 'cubic-bezier(0.2, 0, 0, 1)', 'On-screen moves and resizes.'],
  ['easing-decelerate', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Enters: long soft landing, no overshoot.'],
  ['easing-accelerate', 'cubic-bezier(0.4, 0, 1, 1)', 'Exits.'],
  ['easing-emphasized', 'cubic-bezier(0.3, 0, 0, 1)', 'Hero reveals and route transitions only.'],
  ['motion-easing-enter', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Semantic: enters.', 'easing-decelerate'],
  ['motion-easing-exit', 'cubic-bezier(0.4, 0, 1, 1)', 'Semantic: exits.', 'easing-accelerate'],
];
// stiffness (N/m), mass (kg); damping = 2·√(k·m) (critical)
export const SPRINGS: [string, number, number, string][] = [
  ['spring-gentle', 170, 1, 'Large surfaces: sheets, drawers, page panels (APP + Web gestures).'],
  ['spring-standard', 380, 1, 'Default for gesture-driven moves: swipe settle, drag release, toggles.'],
  ['spring-snappy', 700, 1, 'Small controls: switch thumb, segmented indicator, chips.'],
];
