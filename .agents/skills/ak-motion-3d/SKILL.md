---
name: ak-motion-3d
description: Code of motion and 3D for a cinematic page in Angular with GSAP, ScrollTrigger, three.js and shaders, with budgets for a phone, a still picture first, clean removal, and a full page without WebGL or movement. Use for "pin this section while it scrolls", "a GSAP scene", "add a 3D model to the hero", "move the camera with the scroll", "write a shader", "the 3D scene is slow on phones". The same requests in Arabic count. Not for the general finish of a page, a page led by a scrolled film, a small CSS transition, or a mobile app.
---
# ak-motion-3d: a scene that a phone can carry

One scene that serves the design, on a page that is complete without it.

Border: `ak-luxury-finish` leads for the finish of a page, `ak-scroll-world` for the page with a scrolled film; this skill leads for code of motion and 3D and its budgets.

## 1. Is a library needed?

| Wish | Take | Open |
|---|---|---|
| Fade, short movement, reveal on entering | CSS with the motion tokens of AK Default | `design/ak-default/foundations/05-motion.md` |
| Several parts move together, led by the scroll | GSAP with ScrollTrigger | `.claude/skills/ak-motion-3d/references/gsap-motion-engineering.md` |
| A place or a product with depth, light and camera | three.js | `.claude/skills/ak-motion-3d/references/threejs-scene-engineering.md` |
| Sky, haze or light that no material gives | three.js with a small shader | also `.claude/skills/ak-motion-3d/references/shader-and-webgl-engineering.md` |
| Anything in 3D, or "it is slow" | the budget and the guard | `.claude/skills/ak-motion-3d/references/3d-performance-optimization.md` |

Open only what the row names. Take the first row that is enough. **One scroll scene per page:** the GSAP scene or the 3D scene, in place of the scroll sequence of the template, never beside it. Staff pages and the mobile app get none.

## 2. Before the first line of code

1. The look is approved and says what the scene shows. If not, `ak-art-direction` comes first.
2. Write one sentence: what does the reader understand through this movement? No sentence, no scene.
3. GSAP and three.js are new dependencies of the product. Write the decision record (`docs/standards/06-adr.md`) with exact version, licence and weight. **Only the owner approves it.** Until then build step 3; it needs no library.
4. GSAP is free but has its own licence, not MIT. Its limits stand in plain words in the reference. Copy none of its code into the repository, and keep its notice in the shipped files: the reference names the build option.
5. Every model, picture and font has a licence that allows the use, with its source in the record.

## 3. The page without the scene comes first

Build and show it: all text in the HTML, the still picture with `alt` and fixed size, both languages, 390 and 1280 px. This is what a reader with less movement, without WebGL or with a slow phone gets. It must be good enough to ship as it is.

## 4. Build the scene

The order is the same for both libraries, and the code in the references follows it:

1. **One question decides:** is `--motion-duration-signature` greater than 0 here? This covers the system setting, the setting of the page and the quiet level.
2. **One file names the library,** loaded with `import()` from `afterRenderEffect`. Nothing of it runs on the server or in the first load.
3. **CSS holds the stage** with `position: sticky`, and its way is in the page from the first paint. The scene only reads the scroll. Nothing is held when nothing moves: the reference lists the cases.
4. **One `AbortController` ends everything:** listeners, observers, loads, triggers, the memory of the graphics chip.
5. **3D draws on demand:** no frame at rest, none off screen, a limit on pixels, a guard that steps down and then gives up.
   **A fault ends at the still page:** recorded with `Recorder.report()`, never an alert, because nothing is missing.
6. **Time, distance and easing come from the tokens.** A movement that follows the scroll has no duration.
7. **Direction:** `x` is physical. Turn it by the direction of the page, and build again when the language changes.

## 5. Check it, and look at it

Run the production build in a real browser. Read the numbers and look at the pictures: a black canvas passes many tests.

| Check | Passes when |
|---|---|
| Arabic and English, 390 and 1280 px, start, middle, end | You looked at every picture; text readable at each point; nothing sticks out |
| Less movement, by the system and by `data-ak-pref-motion="reduce"` | No library in the requests, every text visible, no long empty way |
| 844 x 390, 390 x 600, letters at 200 %, zoom 90 % | Every text readable; held only where the scene runs |
| WebGL off | No request for three.js or the model, no error, the still picture stays |
| Model answers 404, connection cut, library cut | Still page, no alert, one line in the log |
| Library comes late, the reader is there already | No text vanishes, nothing is held |
| Out and in 20 times, also while loading | One canvas, one trigger, no error; after leaving 0 shapes and 0 pictures in memory |
| Context lost and back, twice, and while it loads | Still picture, then the same picture as before |
| Rest and off screen | 0 frames |
| Wheel, touch, keyboard | The page moves exactly as far as without the scene |
| Jump below the scene before it has loaded | The text under the eyes does not move |
| Budget | Each row of the table in `.claude/skills/ak-motion-3d/references/3d-performance-optimization.md`, measured |
| Real phone | Tried, or the hand over says "no real phone was tried" |

Keep the checks that a script can do as a test of the project, beside its other page tests. A failed row is repaired or the scene goes; the page of step 3 is always ready to ship.

## Hand over

```
Scene: <what it shows and why>, try it at <address>
Library: <name and exact version>, approved by the owner on <date>, or "waits for approval"
Budget: <weight, frame time, draw calls, pixels>, measured on <device and browser>
Without it: less movement <ok>, no WebGL <ok>, slow device <ok>
Not tried: <real phone, Safari, ...>
```

## Common mistakes

- Starting with the scene and adding the still picture at the end.
- A loop that draws while nothing changes.
- `pin: true` that pushes the page down after it has loaded.
- Text inside the canvas, or a button inside a part that is still invisible.
- Taking a good number from a laptop for a number of a phone.
- Two scenes on one page because both were ready.
