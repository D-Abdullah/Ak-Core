# Motion

Personality: **calm-precise** — short decelerating enters, quicker exits, springs critically damped (no visible overshoot). Motion explains change (enter, exit, relationship, feedback); it never decorates, never blocks input, and never loops, except the loading indicators (spinner, skeleton, typing dots, indeterminate progress), which are static under reduced motion.

| Token | Value | Use |
| --- | --- | --- |
| `duration-instant` | 0ms | Reduced-motion substitute. |
| `duration-fast` = `motion-duration-feedback` = `motion-duration-exit` | 120ms | Hover, press, toggle, focus; all exits. |
| `duration-base` = `motion-duration-enter` | 200ms | Menus, tooltips, popovers, list insertion. |
| `duration-slow` = `motion-duration-overlay` | 320ms | Dialog, drawer, bottom sheet enter. |
| `duration-deliberate` | 480ms | Large layout change; Web hero reveal. |
| `duration-page` | 600ms | Route transitions. |
| `motion-stagger` | 40ms | Per item, max 6 items. |
| `easing-decelerate` = `motion-easing-enter` | cubic-bezier(0.22, 1, 0.36, 1) | Enters. |
| `easing-accelerate` = `motion-easing-exit` | cubic-bezier(0.4, 0, 1, 1) | Exits. |
| `easing-standard` | cubic-bezier(0.2, 0, 0, 1) | On-screen moves and resizes. |
| `easing-emphasized` | cubic-bezier(0.3, 0, 0, 1) | Hero reveals and route transitions only. |

## Springs

For gesture-driven motion (drag release, swipe settle, sheets, toggles). Critically damped: damping = 2·√(stiffness·mass), so they never overshoot. APP uses the parameters with Reanimated `withSpring` (`exports/expo/theme.ts` → `springs`); Web uses the generated CSS `linear()` easing with its settle duration.

| Spring | Stiffness | Damping | Mass | Settle | CSS easing token | Use |
| --- | --- | --- | --- | --- | --- | --- |
| `spring-gentle` | 170 | 26.08 | 1 | 709ms | `--easing-spring-gentle` + `--duration-spring-gentle` | Large surfaces: sheets, drawers, page panels (APP + Web gestures). |
| `spring-standard` | 380 | 38.99 | 1 | 474ms | `--easing-spring-standard` + `--duration-spring-standard` | Default for gesture-driven moves: swipe settle, drag release, toggles. |
| `spring-snappy` | 700 | 52.92 | 1 | 349ms | `--easing-spring-snappy` + `--duration-spring-snappy` | Small controls: switch thumb, segmented indicator, chips. |

## Defaults by platform (DS-15)

| Technique | Web | Admin | APP |
| --- | --- | --- | --- |
| CSS scroll-driven reveals (`animation-timeline: view()`) | On by default, inside `@supports`; content is visible without it | Off | n/a |
| Same-document View Transitions | On for route and state changes; instant fallback | On (subtle cross-fade only) | n/a |
| Cross-document View Transitions | Progressive enhancement (not Baseline) | Off | n/a |
| GSAP + ScrollTrigger | Opt-in per product, for orchestrated sequences CSS can't express | Off | n/a |
| Lenis smooth scroll | Opt-in; off on touch devices and under reduced motion | Off | n/a |
| WebGL / Three.js hero | Opt-in; lazy, visibility start/stop, static fallback, frame budget | Off | Off |
| Cursor effects | Opt-in; pointer devices only | Off | n/a |

Rules:

- Overlays fade + move 8px from their logical origin (a drawer from `inline-end` enters from the left in RTL). Scrim fades with `motion-duration-overlay`.
- Never hide content until scrolled: reveals animate from a visible resting state or start at `opacity-100` without support.
- Skeleton shimmer is subtle (`opacity-skeleton`) and stops under reduced motion. Prefer skeletons to spinners.
- `prefers-reduced-motion: reduce` — movement durations (incl. springs) become 0ms; opacity fades keep `duration-fast`. Every component card documents its reduced alternative.
