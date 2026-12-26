# Motion

Personality: **calm-precise**. Enters are short and land softly, exits are quicker, and springs are critically damped (no visible overshoot). Motion explains a change: enter, exit, relationship or feedback. It never decorates and never blocks input. Nothing loops except the loading indicators (spinner, skeleton, typing dots, indeterminate progress), and they stand still under reduced motion.

## Levels

A level sets how much a page may move. It changes the values of the tokens below; it adds no names.

| Level | Default for | Allows |
| --- | --- | --- |
| `quiet` | Admin | Feedback and fades. Overlays move 8 px at most. No reveals, no list stagger |
| `standard` | Web product pages and APP | Also small movement, list stagger, view transitions, and section reveals of 8 px |
| `expressive` | Marketing pages only, by choice | Also reveals of 24 px and one hero sequence |

| Token | `quiet` | `standard` | `expressive` | Use |
| --- | --- | --- | --- | --- |
| `motion-duration-enter` | 120ms | 200ms | 200ms | Default enter. |
| `motion-duration-overlay` | 200ms | 320ms | 320ms | Overlay enter. |
| `motion-duration-route` | 120ms | 320ms | 600ms | Route change (View Transitions). |
| `motion-duration-reveal` | 0ms | 320ms | 480ms | Section reveal that plays by time. A reveal that follows the scroll has no duration. |
| `motion-duration-signature` | 0ms | 480ms | 600ms | The signature moments only. |
| `motion-distance-enter` | 0px | 8px | 8px | Movement of small enters and list items. |
| `motion-distance-overlay` | 8px | 8px | 8px | Movement of overlays. |
| `motion-distance-reveal` | 0px | 8px | 24px | Movement of section reveals. |
| `motion-easing-signature` | `easing-standard` | `easing-emphasized` | `easing-emphasized` | The signature moments only. |

- Set a level with `data-ak-motion="quiet|standard|expressive"` on `<html>` or on an area. The nearest one decides. Without it the level is `standard`.
- `data-ak-platform="admin"` is always `quiet`, and inside `data-ak-platform="app"` the level `expressive` works like `standard`, whatever the attribute says.
- In DTCG the level is the resolver modifier `motion`. In the Expo theme it is `motion.quiet` and `motion.standard`.
- The SectionHeader card plays the three levels side by side.

## Fixed values

| Token | Value | Use |
| --- | --- | --- |
| `duration-instant` | 0ms | Reduced-motion substitute. |
| `duration-fast` = `motion-duration-feedback` = `motion-duration-exit` | 120ms | Hover, press, toggle, focus; all exits. |
| `duration-base` | 200ms | Menus, tooltips, popovers, list insertion. |
| `duration-slow` | 320ms | Dialog, drawer, bottom sheet. |
| `duration-deliberate` | 480ms | Large layout change. |
| `duration-page` | 600ms | The longest movement; level `expressive` only. |
| `motion-stagger` | 40ms | Per item, max 6 items. |
| `easing-decelerate` = `motion-easing-enter` | cubic-bezier(0.22, 1, 0.36, 1) | Enters. |
| `easing-accelerate` = `motion-easing-exit` | cubic-bezier(0.4, 0, 1, 1) | Exits. |
| `easing-standard` | cubic-bezier(0.2, 0, 0, 1) | On-screen moves and resizes. |
| `easing-emphasized` | cubic-bezier(0.3, 0, 0, 1) | Signature moments and route transitions only. |

## Reduced motion

The system setting `prefers-reduced-motion: reduce` wins over every level, brand and product value. All distances, and all durations of a movement (springs too), become 0. Short fades of colour and opacity keep `duration-fast`. Every component card documents its reduced alternative.

## Reveals

Plain CSS, no script. Where the animation does not run, the content is there, complete: under reduced motion, at the level `quiet`, in print, and in a browser without scroll-driven animations.

| Write | Effect |
| --- | --- |
| `class="ak-reveal"` | The section fades in and comes up while its first 96 px scroll into view. The scroll sets the pace, so no duration applies |
| `class="ak-stagger"` | The children of a list or grid do the same, one after the other |
| `data-ak-play="load"` beside either class | Plays once, by time, when the page opens or the content is put in. Use it for the first screen, and for a list that has its own scroll area or hides its overflow (`.ak-list`), where a reveal by scroll does not run |

- Do not put a reveal on the main message or the largest picture of the first screen: it would appear later.
- A reveal never carries a meaning of its own. Nobody has to see it.

## Signature moments

A product has exactly three signature moments, or none when it uses only the level `quiet`. Each one is declared with its purpose and its still alternative, and its element carries `data-ak-signature="<name>"`. The build counts the declarations and compares them with the cards.

| Moment | Page | Purpose | Still alternative | Status |
| --- | --- | --- | --- | --- |
| `landing-hero` | TemplateWebHome | Shows the product at work when the landing page opens for the first time. | The finished scene is there from the first frame. | IMPLEMENTED |
| `onboarding-complete` | TemplateOnboarding | Confirms that the setup is finished and shows what the person can do now. | The finished state with its message and its next action, without a change. | IMPLEMENTED |
| `checkout-success` | TemplateConfirmation | Confirms that the payment worked and that the request exists. | The confirmation with the request number, without a change. | IMPLEMENTED |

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
| CSS scroll-driven reveals (`animation-timeline: view()`) | On with `.ak-reveal` and `.ak-stagger`; content is visible without support | Off | n/a |
| Same-document View Transitions | On for route and state changes; instant fallback | On (subtle cross-fade only) | n/a |
| Cross-document View Transitions | Progressive enhancement (not Baseline) | Off | n/a |
| GSAP + ScrollTrigger | Opt-in per product, for orchestrated sequences CSS can't express | Off | n/a |
| Lenis smooth scroll | Opt-in; off on touch devices and under reduced motion | Off | n/a |
| WebGL / Three.js hero | Opt-in; lazy, visibility start/stop, static fallback, frame budget | Off | Off |
| Cursor effects | Opt-in; pointer devices only | Off | n/a |

Rules:

- Overlays fade and move 8px from their logical origin (a drawer from `inline-end` enters from the left in RTL). Scrim fades with `motion-duration-overlay`.
- Skeleton shimmer is subtle (`opacity-skeleton`) and stops under reduced motion. Prefer skeletons to spinners.

## Moving from 1.x

- At the level `standard`, `motion-duration-enter` and `motion-duration-overlay` have the values of 1.x. Admin is now `quiet` by default and gets shorter motion.
- 1.x named `duration-page` (600ms) for routes and `duration-deliberate` (480ms) for the hero reveal. Use `motion-duration-route` and `motion-duration-reveal` instead: 320ms at the level `standard`.
