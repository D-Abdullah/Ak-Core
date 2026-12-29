---
name: ak-angular
description: Angular as this project uses it - components, signals, forms, routes, prerendered pages, hydration, Arabic and English, the CDK and a security look, exact for the pinned version. Use for "write an Angular component", "build this form in Angular", "add a route", "signal or observable", "why does the view not update", "hydration mismatch NG0500", "window is not defined in the build", "review this Angular code". The same requests in Arabic count. Not for a whole slice from the page to the data (ak-slice), not for the look (ak-default-design-system), not for loading speed (ak-web-performance), and not for React, Expo or the API.
paths: "**/apps/web/src/**/*.ts, **/apps/web/src/**/*.html, **/apps/admin/src/**/*.ts, **/apps/admin/src/**/*.html, **/apps/web/angular.json, **/apps/admin/angular.json, **/apps/web/src/styles.css, **/apps/web/package.json, **/libs/ui/**/*.ts, **/libs/ui/**/*.html"
---

# ak-angular: Angular as this project uses it

What a model remembers about Angular is often two versions old. This skill says what holds for the version that the web application pins, in our kind of application: no zone.js, every page rendered once in the build, Arabic first, look from AK Default.

## 1. Before you write

1. **Read the version** of Angular in the `package.json` of the web application. The files here are for Angular 22.3. With another major version, look each statement up at angular.dev or in Context7 for that version before you use it. A question to Context7 holds only the library, the version and a general question, never a name, a path, code or data of the project.
2. **Read the neighbour**: the page, its texts and its data file nearest to your change. Its way wins over a general rule from the web.
3. **Open the one file** below that fits. Not all of them.

| Question | Read |
|---|---|
| Where does this file, state or service go? | [angular-architecture](references/angular-architecture.md) |
| Writing or cutting up a component | [angular-component-engineering](references/angular-component-engineering.md) |
| **Any form or input** | [angular-forms-validation](references/angular-forms-validation.md) |
| State, loading data, "the view does not update" | [angular-signals-state](references/angular-signals-state.md) |
| Typing pauses, events, `switchMap` or `concatMap` | [angular-rxjs-streams](references/angular-rxjs-streams.md) |
| `toSignal`, `toObservable`, a signal and a stream together | [angular-signals-rxjs-interop](references/angular-signals-rxjs-interop.md) |
| A second page, an address, a guard, a link | [angular-standalone-and-routing](references/angular-standalone-and-routing.md) |
| What the build renders, an address with a parameter | [angular-ssr-hybrid-rendering](references/angular-ssr-hybrid-rendering.md) |
| NG05xx, flicker, a dead button after loading | [angular-hydration-debugging](references/angular-hydration-debugging.md) |
| Two languages, direction, dates and numbers | [angular-i18n-rtl](references/angular-i18n-rtl.md) |
| AK Default markup and styles in a component | [angular-design-system](references/angular-design-system.md) |
| Dialog, menu, list, focus with the CDK | [angular-cdk-accessibility](references/angular-cdk-accessibility.md) |
| Someone asks for Angular Aria | [angular-aria-headless-components](references/angular-aria-headless-components.md) |
| Looking a change over for security | [angular-security-review](references/angular-security-review.md) |

## 2. Rules for every change

1. **What the template shows is a signal.** A plain field that changes after an answer or a timer is not shown.
2. **The first render knows nothing of the browser.** `window`, storage, sizes, today's date and the API come in `afterNextRender`.
3. **Follow with `computed`, not with `effect`.** An `effect` is for what lies outside Angular.
4. **Calls go through `api.ts`**, not through `HttpClient` or a bare `fetch`: it brings the trace ID, the time limit and the check against the contract.
5. **The contract decides what is valid, the API decides what is allowed.** The page only helps.
6. **Every text comes from the typed text file**, in both languages, also `aria-label` and errors.
7. **Look comes from AK Default.** Own CSS is layout with tokens and logical properties.
8. **Native element first**, then the CDK. No other component library, no utility classes.
9. **The current form of the syntax:** `input()`, `output()`, `@if`, `@for` with `track`, `inject()`, `host: {}`. Not `@Input`, `*ngIf`, `NgModule`, `@HostListener`.
10. **A new package needs a yes of the owner** and an exact version. Packages of Angular itself take the version of its core; the CDK the same major and minor.

Do not make an application or a file with the command line tool of Angular: it writes other defaults than the ones here. Copy the nearest file and change it.

## 3. Check

Run it in the project, from its root:

```bash
docker compose run --rm --build tools pnpm --filter @app/web typecheck
docker compose run --rm --build tools pnpm lint
docker compose up --build --wait web
```

The first finds wrong types in templates too. The third is the release build: it stops at an address without a rule, and it must keep working. **But it hides faults.** With `window` in `ngOnInit` or in an `effect` it ends well and says nothing, and its page writes no NG0500 to the console. So build once more without optimisation, and put that build into the running web server:

The web server is read-only, so the second line makes it writable for this look only.

```bash
docker compose run --build --name angular-plain tools pnpm --filter @app/web exec ng build --optimization=false --output-path dist/plain
printf 'services:\n  web:\n    read_only: false\n' | docker compose -f compose.yaml -f - up -d --wait --force-recreate --no-deps web
docker cp angular-plain:/repo/apps/web/dist/plain/browser/. - | docker compose cp - web:/srv
docker rm angular-plain
```

1. **Its output has no line with `Error:`.** It ends with success also when there is one, such as `ReferenceError: window is not defined`.
2. **Its console is empty** on every changed page, errors and warnings. A mismatch of the first render comes as a warning, `[recorded] CLIENT_UNCAUGHT` with `NG0500`, not as an error of the page.
3. Both languages, 390 and 1280 pixels wide, by keyboard only.
4. The states: loading, empty, failed, full.

Then bring the release build back: `docker compose up --wait --force-recreate --no-deps web`.

A change of behaviour gets its case beside the page tests of the project (`page.test.mjs`, started by `flow-test.sh`): a real browser against the running stack.

## 4. Neighbours

What people with other needs require: `ak-accessibility`. Search engines: `ak-seo`. Size and speed: `ak-web-performance`. Movement: `ak-motion-3d`. The words: `ak-copy-ar-en`. A fault with an unknown cause: `ak-debug`. When one of them is not there, say so and go on with this file.

## Where this comes from

The list of subjects and parts of the rules are adapted from the skill `angular-developer` of the Angular team (MIT, Copyright 2010-2026 Google LLC, commit `d7fa647`); licence text: `LICENSE-angular.txt` beside this file. Changed: all of it was checked against the documentation of Angular 22.3.4 and rewritten for this application. Each reference file names its sources and the day they were read.
