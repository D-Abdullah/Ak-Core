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

Commit the lockfile with it. The package needs no install script.

## 2. Helpers that every scene shares

`motion.ts` names no library. It answers three questions: may anything move, how long, and when is it time to load.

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

/** Resolves when the element is less than one screen away. Never resolves after the signal has ended. */
export function whenNear(element: Element, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        resolve();
      },
      { rootMargin: '100% 0px' },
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
```

`--motion-duration-signature` is 0 under the system setting for less movement, under `data-ak-pref-motion="reduce"` and in a quiet area. So one question covers all three. Never ask only the media query: it misses the setting of the page.

## 3. CSS holds the scene, GSAP reads the scroll

```css
app-story { display: block; }
/* The way of the scene is there from the first paint, so nothing jumps when the library arrives.
   A low window (a phone on its side, a page at 200 %) gets no held stage: the text would not fit. Same limit as in story-scene.ts. */
@media (prefers-reduced-motion: no-preference) and (min-height: 36rem) {
  :root:not([data-ak-pref-motion='reduce'], [data-ak-motion='quiet']) .story { min-block-size: 250svh; }
  :root:not([data-ak-pref-motion='reduce'], [data-ak-motion='quiet']) .story__stage { position: sticky; inset-block-start: 0; }
}
.story__stage { box-sizing: border-box; min-block-size: 100svh; display: grid; align-content: center; gap: 24px; padding: 24px clamp(20px, 6vw, 96px) 72px; overflow: clip; }
.story__line { block-size: 2px; background: color-mix(in srgb, currentColor 20%, transparent); }
.story__fill { display: block; block-size: 100%; background: currentColor; transform-origin: left; }
[dir='rtl'] .story__fill { transform-origin: right; }
```

`position: sticky` keeps the stage still and the long section keeps the way free from the first paint. The first version of this scene used `pin: true`. ScrollTrigger then puts a spacer into the page when the library arrives. A reader who had already jumped below the scene saw the text move by **1,200 px** (measured at 1280 x 800, with and without scroll anchoring). With `sticky` it moved by 0 px.

In a window lower than 36rem nothing is held: a phone on its side, or a page at 200 percent. The CSS and `story-scene.ts` name the same limit; change both together. Checked at 390 x 500 and 844 x 390: no trigger, every step visible, no empty way. The rule reads the quiet level on `<html>`; in a smaller area with the level quiet, place no scene.

`pin: true` is left for a case that `sticky` cannot do, such as a parent with `overflow: hidden` that has to stay. Then: pin a box inside the component and never its host element, animate the children and not the pinned box, build it before the reader can be below it, and no `transform` or `will-change` on a parent (https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

## 4. The scene

The only file that names GSAP. It is loaded with `import()`, so neither the server nor the first load sees it.

```ts
/** The pinned and scrubbed scene. Loaded only when it is needed: this file is the only one that names GSAP. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Builds the scene inside `root` and removes every trace of it when the signal ends. */
export function buildStory(root: HTMLElement, signal: AbortSignal): void {
  if (signal.aborted) return;
  const mm = gsap.matchMedia(root);
  signal.addEventListener('abort', () => mm.revert(), { once: true });

  // The height is the one of the CSS that holds the stage. In a lower window nothing is held and nothing moves.
  const high = 'and (min-height: 36rem)';
  mm.add({ wide: `(min-width: 48rem) ${high}`, narrow: `(max-width: 47.99rem) ${high}` }, (context) => {
    const wide = context.conditions?.['wide'] ?? false;
    const stage = root.querySelector<HTMLElement>('.story__stage');
    if (!stage) return;
    // Text that is taller than the screen cannot be read while it stands still: then nothing is animated.
    if (stage.offsetHeight > window.innerHeight) return;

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
import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, ErrorHandler, inject, input, signal } from '@angular/core';
import { motionAllowed, onMotionChange, whenNear } from './motion';

export interface Step { title: string; text: string }

@Component({
  selector: 'app-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="story">
      <div class="story__stage">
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
  private readonly errors = inject(ErrorHandler);
  private readonly motionChanges = signal(0);

  constructor() {
    // Runs in the browser only, after the page is drawn; again when a signal below changes; and cleans up both times.
    afterRenderEffect({
      mixedReadWrite: (onCleanup) => {
        this.lang(); // Another language is another direction and another text length: build again.
        this.motionChanges();

        const root = this.host.nativeElement;
        const stop = new AbortController();
        onCleanup(() => stop.abort());
        onMotionChange(() => this.motionChanges.update((n) => n + 1), stop.signal);
        if (!motionAllowed(root)) return;

        whenNear(root, stop.signal)
          .then(() => import('./story-scene'))
          .then((scene) => {
            scene.buildStory(root, stop.signal);
          })
          .catch((error: unknown) => this.errors.handleError(error)); // The text is all there without the scene.
      },
    });
  }
}
```

- `afterRenderEffect` runs in the browser only, never while the server renders. Its cleanup runs before each new run and when the component is destroyed (https://angular.dev/guide/ssr).
- One `AbortController` ends everything: listeners, observers, a load that is still on its way, and the scene. `mm.revert()` removes the triggers, the tweens and every inline style (https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/).
- Checked: 20 times out and in, also in the middle of the loading, leaves one scene, no second trigger and no error.
- After a scene is gone, ScrollTrigger keeps one paused timer of its own. It moves no element and is not a leak.

## 6. The scroll belongs to the reader

- Never: `preventDefault` on wheel or touch, `ScrollTrigger.normalizeScroll()`, ScrollSmoother, `snap` that pulls the page, or a scene that waits until an animation has ended. Checked: a wheel turn of 300 px moves the page 300 px inside the scene, and the End key reaches the end.
- Smooth scrolling (Lenis) is a separate dependency with its own decision; AK Default allows it by choice only, and never on touch or with less movement.
- One scroll scene per page, at most 1.5 screens of way (house limit). The template of the home page allows no second one: this scene replaces its scroll sequence.

## 7. Size, fonts, direction

- **Resize:** ScrollTrigger measures again by itself. `gsap.matchMedia` builds the other version when the width crosses 48rem and reverts the old one. Text that is taller than the window is not animated at all.
- **Phone:** the address bar changes the height of the window. ScrollTrigger ignores that on touch devices (`ignoreMobileResize`). Use `svh` and `lvh` in the CSS, not `vh`.
- **Fonts:** ScrollTrigger measures after load and resize, not after a font has arrived. That is why the scene listens to `document.fonts`. Pictures above the scene need `width` and `height`.
- **Direction:** `x`, `transform-origin` and `left` are physical in GSAP. Multiply `x` by the sign from `getComputedStyle(root).direction`, and set the origin in the CSS with `[dir='rtl']`. Another language is another direction and another text length, so the component reads `lang()` and builds the scene again. Checked: the line grows from the right in Arabic and from the left in English.
- **Arabic letters are joined.** Never split a word into letters. Lines or whole words only.
- **Several scenes on one page:** create them in the order of the page, or call `ScrollTrigger.sort()`.
