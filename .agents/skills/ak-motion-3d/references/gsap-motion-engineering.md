# GSAP and ScrollTrigger in Angular (gsap-motion-engineering)

For one orchestrated scene that CSS cannot express. A fade or a short movement on entering stays CSS with the tokens of AK Default. Every example ran on 2026-12-28 in Chromium 155 with Angular 22.3.4, static prerendering and hydration, at 390 and 1280 px, in Arabic and in English. Not tried: Safari, Firefox and a real phone.

## 1. Version, licence, installation

| Fact | Value | Source, read 2026-12-28 |
|---|---|---|
| Version | `gsap` 3.15.1; ScrollTrigger is inside the package | https://www.npmjs.com/package/gsap |
| Licence | Its own "Standard 'No Charge' License" of Webflow, not MIT | https://gsap.com/community/standard-license/ |
| Weight | GSAP with ScrollTrigger and the scene: 116 KB, 41 KB on the wire | own build |

**What the licence says, in plain words** (no legal advice; the full text decides):

- Allowed: use on any website, web application or digital interface, by any person or company, also commercial, at no charge, with all plugins.
- Forbidden without written consent of Webflow: using it in a tool with which people build visual animations without code and which competes with the animation builder of Webflow. A normal site or shop is not such a tool. A product that is itself an animation or site builder: stop and ask the owner.
- Forbidden: taking its notices out of the files, and reverse engineering for a competing product.
- **The build of the starter application takes the notice out.** Angular removes such comments from the shipped files and writes a list beside them, which holds the address of the GSAP terms but not the notice. `"extractLicenses": false` in the build options of `apps/web/angular.json` keeps the notices of GSAP and three.js in the files (tried; about 1 KB more). Do this when you add the library.
- It stays the property of Webflow, the terms can change, and the right to use it ends when they are broken.
- So: install it from npm in the project. Copy none of its code into a repository.

**Before installing:** a dependency that runs in the product needs a decision record (`docs/standards/06-adr.md`) that names the version, this licence and the weight. Only the owner approves it. Then, from the project root:

```bash
pnpm --filter @app/web add --save-exact gsap@3.15.1
```

Commit the lockfile with it. The package needs no install script. If pnpm refuses a version as too young, do what section 1 of `threejs-scene-engineering.md` says.

## 2. Helpers that every scene shares

Make the folder `apps/web/src/app/scene/`; the scene files lie together there. `motion.ts` names no library. It answers: may anything move, how long, when is it time to load, and is the stage held.

```ts
/** Small helpers that every scene shares. No library is imported here. */

/** One token answers for the system setting, the setting of the page and the motion level. No token: no movement. */
export function motionAllowed(element: Element): boolean {
  return milliseconds(element, '--motion-duration-signature') > 0;
}

/** A duration token as a number of milliseconds. */
export function milliseconds(element: Element, token: string): number {
  const value = getComputedStyle(element).getPropertyValue(token).trim();
  const number = Number.parseFloat(value);
  if (Number.isNaN(number)) return 0;
  return value.endsWith('ms') ? number : number * 1000;
}

/** Calls back when the reader changes the motion setting of the system or of the page. */
export function onMotionChange(callback: () => void, signal: AbortSignal): void {
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', callback, { signal });
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-ak-pref-motion', 'data-ak-motion'],
  });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

/** Resolves when the element is less than one screen away, or in the margin given. Never resolves after the signal has ended. */
export function whenNear(element: Element, signal: AbortSignal, margin = '100% 0px'): Promise<void> {
  return new Promise((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        resolve();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  });
}

/** Resolves when the page has loaded and the browser has a free moment, so that a scene never delays the page. */
export async function whenPageIsQuiet(signal: AbortSignal): Promise<void> {
  if (document.readyState !== 'complete') {
    await new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true, signal }));
  }
  await new Promise<void>((resolve) => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve(), { timeout: 2000 });
    else setTimeout(resolve, 200);
  });
}

/** Says in the page whether the CSS holds the stage. The page gets longer or shorter; the text on the screen keeps its place. */
export function holdStage(root: HTMLElement, stage: HTMLElement, held: boolean): void {
  const passed = stage.getBoundingClientRect().bottom <= 0; // Then the reader sees what comes after the section.
  const place = () => (passed ? root.getBoundingClientRect().bottom : stage.getBoundingClientRect().top);
  const before = place();
  root.dataset['scene'] = held ? 'held' : 'still';
  window.scrollBy({ top: place() - before, behavior: 'instant' });
}
```

`--motion-duration-signature` is 0 under the system setting for less movement, under `data-ak-pref-motion="reduce"` and in a quiet area. So one question covers all three. Never ask only the media query: it misses the setting of the page.

## 3. CSS holds the scene, GSAP reads the scroll

```css
app-story { display: block; }
/* The way of the scene is there from the first paint, so nothing jumps when the library arrives.
   A low window (a phone on its side, a page at 200 %) gets no held stage. Same limit as in story-scene.ts.
   data-scene="still" comes from holdStage(): there is no scene, so nothing is held. */
@media (prefers-reduced-motion: no-preference) and (min-height: 36rem) {
  :root:not([data-ak-pref-motion='reduce'], [data-ak-motion='quiet']) app-story:not([data-scene='still']) .story { min-block-size: 250svh; }
  :root:not([data-ak-pref-motion='reduce'], [data-ak-motion='quiet']) app-story:not([data-scene='still']) .story__stage { position: sticky; inset-block-start: 0; }
}
@media (scripting: none) { app-story .story { min-block-size: 0 !important; } app-story .story__stage { position: static !important; } }
.story__stage { box-sizing: border-box; min-block-size: 100svh; display: grid; align-content: center; gap: 24px; padding: 24px clamp(20px, 6vw, 96px) 72px; overflow: clip; }
.story__line { block-size: 2px; background: color-mix(in srgb, currentColor 20%, transparent); }
.story__fill { display: block; block-size: 100%; background: currentColor; transform-origin: left; }
[dir='rtl'] .story__fill { transform-origin: right; }
```

`position: sticky` keeps the stage still and the long section keeps the way free from the first paint. The first version of this scene used `pin: true`. ScrollTrigger then puts a spacer into the page when the library arrives. A reader who had already jumped below the scene saw the text move by **1,200 px** (measured at 1280 x 800, with and without scroll anchoring). With `sticky` it moved by 0 px.

**Nothing is held when nothing moves.** A held stage without a scene is an empty way of one and a half screens, and text that is taller than the window cannot be read in it. So the stage is let go in each of these cases:

| Case | Who lets go |
|---|---|
| Window lower than 36rem: a phone on its side, a page at 200 percent on a laptop | The CSS. `story-scene.ts` names the same limit; change both together |
| No JavaScript | The CSS, `scripting: none` |
| Text taller than the window: a small phone, larger letters | `decide()` in the scene, also when it changes later |
| The library is not there when the reader arrives | `whenNear()` in the component. The scene does not start while its text is on the screen |
| The library does not load | `catch` in the component |

`holdStage()` changes the length of the page and puts the text on the screen back to its place in the same step. The question "does it fit" compares the stage with its own `100svh`, not with `innerHeight`: that number changes with the address bar of a phone and is rounded when the page is zoomed. Checked at 390 x 600, 320 x 580, 390 x 500 and 844 x 390, with letters at 200 percent, and at seven zoom levels from 67 to 175 percent: held with one trigger, or not held and every step visible.

The rule reads the quiet level on `<html>`; in a smaller area with the level quiet, place no scene.

`pin: true` is left for a case that `sticky` cannot do, such as a parent with `overflow: hidden` that has to stay. Then: pin a box inside the component and never its host element, animate the children and not the pinned box, build it before the reader can be below it, and no `transform` or `will-change` on a parent (https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

## 4. The scene

The only file that names GSAP. It is loaded with `import()`, so neither the server nor the first load sees it.

```ts
/** The pinned and scrubbed scene. Loaded only when it is needed: this file is the only one that names GSAP. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { holdStage } from './motion';

gsap.registerPlugin(ScrollTrigger);

/** Builds the scene inside `root` and removes every trace of it when the signal ends. */
export function buildStory(root: HTMLElement, signal: AbortSignal): void {
  const stage = root.querySelector<HTMLElement>('.story__stage');
  if (!stage || signal.aborted) return;
  const mm = gsap.matchMedia(root);
  signal.addEventListener('abort', () => mm.revert(), { once: true });

  // The stage is as high as the window, and higher only when its text does not fit. One pixel is for rounding.
  const fits = () => stage.offsetHeight <= Number.parseFloat(getComputedStyle(stage).minBlockSize) + 1;
  const onScreen = () => {
    const { top, bottom } = stage.getBoundingClientRect();
    return top < window.innerHeight && bottom > 0;
  };
  // Text that is taller than the screen cannot be read while it stands still. And text that somebody reads
  // already must not vanish because the library came late. Then nothing is animated, and nothing is held.
  const isHeld = () => root.dataset['scene'] === 'held';
  const decide = () => holdStage(root, stage, fits() && (isHeld() || !onScreen()));
  decide();

  // The height is the one of the CSS that holds the stage. In a lower window nothing is held and nothing moves.
  const high = 'and (min-height: 36rem)';
  mm.add({ wide: `(min-width: 48rem) ${high}`, narrow: `(max-width: 47.99rem) ${high}` }, (context) => {
    if (!isHeld()) return;
    const wide = context.conditions?.['wide'] ?? false;

    // x is physical in GSAP. This sign turns it into "from the end of the line" in both directions.
    const fromEnd = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
    const distance = Number.parseFloat(getComputedStyle(root).getPropertyValue('--motion-distance-reveal')) || 0;
    const steps = gsap.utils.toArray<HTMLElement>('.story__step');

    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        // CSS holds the stage and keeps the way free (position: sticky). GSAP only reads how far the reader is.
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    timeline.fromTo('.story__fill', { scaleX: 0 }, { scaleX: 1, duration: steps.length }, 0);
    steps.forEach((step, index) => {
      if (index === 0) return; // The first step is there from the start: a pinned scene never opens empty.
      const from = wide ? { x: distance * fromEnd, opacity: 0 } : { y: distance, opacity: 0 };
      timeline.fromTo(step, from, { x: 0, y: 0, opacity: 1, duration: 0.6 }, index);
    });
  });

  // Larger text, another font or a turned phone changes the answer: decide again. First the length of the page, then
  // GSAP: its refresh puts the page back to the place where it found it.
  const size = new ResizeObserver(() => {
    const before = isHeld();
    if (fits() === before) return;
    decide();
    if (isHeld() !== before) gsap.matchMediaRefresh();
  });
  size.observe(stage);
  signal.addEventListener('abort', () => size.disconnect(), { once: true });

  // ScrollTrigger measures again after load and resize, not after a font has arrived. A new language loads new fonts.
  const measureAgain = () => ScrollTrigger.refresh(true);
  document.fonts.addEventListener('loadingdone', measureAgain, { signal });
  void document.fonts.ready.then(() => {
    if (!signal.aborted) measureAgain();
  });
}
```

Rules in it:

- **Everything is visible without the script.** The start values come from `fromTo`, never from CSS.
- **The first step is there from the start.** A scene never opens empty.
- **`opacity`, not `autoAlpha` or `visibility`,** so that a screen reader and the search of the browser still find the text. No link or button inside a step that starts invisible: the keyboard would reach something nobody sees.
- **Only `x`, `y`, `scale`, `rotation` and `opacity`.** Never `width`, `height`, `top` or `left`.
- **`ease: 'none'` with `scrub: true`.** The finger is the clock. A movement that follows the scroll has no duration; its distance is `--motion-distance-reveal`. For a movement with its own clock take `milliseconds(root, '--motion-duration-reveal') / 1000`; GSAP counts in seconds.
- **`invalidateOnRefresh`,** because the values depend on the size.

## 5. The component: build, build again, clean up

```ts
/** A section whose steps appear while it is held on the screen. Without the scene it is plain text, all of it visible. */
import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Recorder } from '../recorder';
import { holdStage, motionAllowed, onMotionChange, whenNear } from './motion';

/** One step of the story. */
export interface Step { title: string; text: string }

/** Loads the scene when the reader comes near, and lets the stage go when there is none. */
@Component({
  selector: 'app-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="story">
      <div class="story__stage" #stage>
        <h2>{{ title() }}</h2>
        <div class="story__line" aria-hidden="true"><span class="story__fill"></span></div>
        <ol class="story__steps">
          @for (step of steps(); track $index) {
            <li class="story__step">
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Story {
  readonly lang = input.required<string>();
  readonly title = input.required<string>();
  readonly steps = input.required<Step[]>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly recorder = inject(Recorder);
  private readonly motionChanges = signal(0);

  constructor() {
    // Runs in the browser only, after the page is drawn; again when a signal below changes; and cleans up both times.
    afterRenderEffect({
      mixedReadWrite: (onCleanup) => {
        this.lang(); // Another language is another direction and another text length: build again.
        this.motionChanges();

        const root = this.host.nativeElement;
        const stage = this.stage().nativeElement;
        const stop = new AbortController();
        onCleanup(() => stop.abort());
        onMotionChange(() => this.motionChanges.update((n) => n + 1), stop.signal);
        if (!motionAllowed(root)) return;

        whenNear(root, stop.signal)
          .then(() => import('./story-scene'))
          .then((scene) => {
            scene.buildStory(root, stop.signal);
          })
          .catch((error: unknown) => {
            if (stop.signal.aborted) return;
            holdStage(root, stage, false);
            // Recorded, but no message to the reader: the text is all there. handleError() would show the crash alert.
            this.recorder.report({ code: 'CLIENT_ASSET_FAILED', component: 'StoryScene', error });
          });

        // The reader is faster than the library: do not hold a stage on which nothing moves.
        void whenNear(stage, stop.signal, '0px 0px -100% 0px').then(() => {
          if (root.dataset['scene'] !== 'held') holdStage(root, stage, false);
        });
      },
    });
  }
}
```

- `afterRenderEffect` runs in the browser only, never while the server renders. Its cleanup runs before each new run and when the component is destroyed (https://angular.dev/guide/ssr).
- **A fault is recorded and not shown.** `Recorder` is the one of the starter application (`apps/web/src/app/recorder.ts`). Its `report()` writes the line into the log. `ErrorHandler`, or an error that nobody catches, would show the reader the red alert for a broken page, and this page is not broken: all of its text is there.
- One `AbortController` ends everything: listeners, observers, a load that is still on its way, and the scene. `mm.revert()` removes the triggers, the tweens and every inline style (https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/).
- Checked: 20 times out and in, also in the middle of the loading, leaves one scene, no second trigger and no error.
- After a scene is gone, ScrollTrigger keeps one paused timer of its own. It moves no element and is not a leak.

## 6. The scroll belongs to the reader

- Never: `preventDefault` on wheel or touch, `ScrollTrigger.normalizeScroll()`, ScrollSmoother, `snap` that pulls the page, or a scene that waits until an animation has ended. Checked: a wheel turn of 300 px moves the page 300 px inside the scene, and the End key reaches the end.
- Smooth scrolling (Lenis) is a separate dependency with its own decision; AK Default allows it by choice only, and never on touch or with less movement.
- One scroll scene per page, at most 1.5 screens of way (house limit). The template of the home page allows no second one: this scene replaces its scroll sequence.

## 7. Size, fonts, direction

- **Resize:** ScrollTrigger measures again by itself. `gsap.matchMedia` builds the other version when the width crosses 48rem and reverts the old one. When larger letters make the text taller than the window, the scene ends and the stage is let go; with smaller letters both come back.
- **Phone:** the address bar changes the height of the window. ScrollTrigger ignores that on touch devices (`ignoreMobileResize`). Use `svh` and `lvh` in the CSS, not `vh`.
- **Fonts:** ScrollTrigger measures after load and resize, not after a font has arrived. That is why the scene listens to `document.fonts`. Pictures above the scene need `width` and `height`.
- **Direction:** `x`, `transform-origin` and `left` are physical in GSAP. Multiply `x` by the sign from `getComputedStyle(root).direction`, and set the origin in the CSS with `[dir='rtl']`. Another language is another direction and another text length, so the component reads `lang()` and builds the scene again. Checked: the line grows from the right in Arabic and from the left in English.
- **Arabic letters are joined.** Never split a word into letters. Lines or whole words only.
- **Several scenes on one page:** create them in the order of the page, or call `ScrollTrigger.sort()`.
