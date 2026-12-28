# angular-hydration-debugging: the page comes to life

The browser gets finished HTML, and Angular takes it over instead of drawing it again (`provideClientHydration()` in `app.config.ts`). For that the first render in the browser must give **the same DOM** as the build, down to comments and white space.

## From sign to cause

| Sign | Look for |
|---|---|
| NG0500, node mismatch, or NG0501, missing siblings | The table below |
| NG0505, no hydration information | `provideClientHydration()` is missing on one side. Both sides here use `appConfig`: something replaced it |
| NG0506, not stable after 10 seconds | A pending task that never ends: a `resource`, a resolver or `PendingTasks` whose promise stays open. The development build writes its name to the console. Work that goes on for ever (timer, socket, poll) starts in `afterNextRender` |
| NG0504 | `ngSkipHydration` on an element that is no component |
| The page flickers, or typed text is gone | It was drawn again: look for the codes in the console of the build without optimisation, see "Find it" |
| A press before the start does nothing | A click, an `(input)` and a plain `(keydown)` are kept and played back after the start; **a key with a name, such as `(keydown.enter)`, is not**. Typed text stays. A native `<button>`, `<a href>` or `<form>` needs no such handler |

## Usual causes of a mismatch

| Cause | Repair |
|---|---|
| Different value in the build and the browser: date, random number, stored language, window size | Start with the value of the build, change it in `afterNextRender` |
| `isPlatformBrowser` in an `@if` | The same: a signal that `afterNextRender` sets |
| HTML that the browser corrects: `<div>` in `<p>`, `<a>` in `<a>`, `<table>` without `<tbody>` | Write valid HTML |
| A script changes the DOM before Angular starts | Start it in `afterNextRender` |
| The web server changes the HTML (takes out comments or space) | Switch that off |
| `preserveWhitespaces` differs between the two configurations | Leave it out |
| Only on one computer | A browser extension: try a clean profile |

`ngSkipHydration` on the host of a component is the last way out, for a part of someone else that cannot be repaired. Say why in a comment. Never on the root.

## Find it

1. Open the build without optimisation; section 3 of `SKILL.md` has the commands. The release build writes **nothing** to the console, because the recorder is silent there. This project has no configuration `development` and no target for `ng serve`: both stop with an error.
2. The warning `[recorded] CLIENT_UNCAUGHT` shows what was expected and what was found. The first one counts.
3. Compare the source of the page (`curl`) with the DOM after the start.
4. Halve the template until it is gone. Then repair the cause, and open the same build again. A test that collects only `pageerror`, as `scripts/app/page.test.mjs` does, never sees a mismatch: it must read the warnings of the console, and of this build.

For a fault without a known cause open the skill `ak-debug`.

## A part that comes to life later

`provideClientHydration()` includes incremental hydration. A heavy part below the first screen is in the HTML at once, and its code is loaded when it is needed:

```html
@defer (hydrate on viewport) {
  <app-price-history [requestId]="id()" />
} @placeholder {
  <p>{{ texts().loading }}</p>
}
```

Also `hydrate on interaction`, `idle`, `hover`, `timer(...)`, `hydrate when condition()` and `hydrate never`. The placeholder shows when the part is not in the first HTML. Whether it is worth it: skill `ak-web-performance`.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/hydration>, <https://angular.dev/guide/incremental-hydration>, <https://angular.dev/guide/ssr>. `hydrate on viewport` was tried in a browser; Made on purpose and looked at in both builds: a table without `<tbody>` (NG0500), `window` in `ngOnInit`, `localStorage` in an `effect`, and a click, input and keys before the start. The other rows come from the guides.
