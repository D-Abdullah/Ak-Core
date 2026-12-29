---
name: ak-web-performance
description: Makes pages load fast and stay steady in this project - bundle budgets, compression and caching, pictures and fonts for a phone, Arabic fonts, and measuring before and after. Use for "the site is slow", "speed up the page", "Core Web Vitals", "LCP", "INP", "layout shift", "the bundle is too big", "add a Lighthouse budget", "how big may this picture be", "the text jumps when the Arabic font loads". The same requests in Arabic count. Not for accessibility (ak-accessibility), the look (ak-luxury-finish), 3D budgets (ak-motion-3d), watching the live system (ak-operations), or a slow API query (ak-database, ak-backend).
---
# ak-web-performance: fast on a phone, in Arabic too

Measure, change one thing, measure again the same way. Never report a gain without both numbers.

## performance-profiling

**Limits** (75th percentile of real visits, phone and desktop apart):

| Measure | Good | Poor | What it is for, and what to do first when it is broken |
|---|---|---|---|
| LCP (largest paint) | ≤ 2.5 s | > 4 s | The visitor sees the page. Check compression and caching, then what the largest element waits for |
| INP (answer to a tap) | ≤ 200 ms | > 500 ms | The page reacts. Find the long task in a trace. A lab run has no INP: total blocking time is only a hint |
| CLS (jumping) | ≤ 0.1 | > 0.25 | Things stay in place. Give pictures `width` and `height`, keep room for late content, then look at fonts |

`apps/web/src/app/recorder.ts` reports a visit only above the **Poor** limit, so a page between Good and Poor is silent. Its CLS adds up every shift, which is stricter than the real measure.

**Already in place:** `infra/caddy/Caddyfile.local` compresses the built files and keeps the hashed ones for a year (`bash infra/caddy/web-test.sh` checks it on the running stack). The two rules took the median LCP of the skeleton from 4.3 s to 1.0 s in Arabic and in English (lab, slowed phone, API answering): [serving-and-measuring](references/serving-and-measuring.md). A deployed web server needs the same two things. This skill owns compression and caching; `ak-seo` owns addresses, languages and the real 404.

**Tools.** The skeleton has no speed tool: only the recorder and Playwright. Install neither of these without a yes of the owner, always at this version. Lighthouse CI `0.18.0`, for budgets on a page: run here against the running skeleton. Chrome DevTools MCP `1.17.0`, for a trace and its causes: tried only as a package, not through the command given and not against a running stack. Commands: the same reference file. A score is not a result: report LCP, CLS and bytes, with the conditions (phone size, network, CPU, number of runs).

## angular-bundle-optimization

The skeleton has **no budgets** in `apps/web/angular.json`, so nothing warns when the bundle grows. Its build of 2026-12-28: initial total 1.04 MB before compression (script 652 kB + styles 389 kB); the build's own estimate of the transfer of both is 172 kB. Bytes really sent by Caddy with zstd are more: script 174 kB + styles 55 kB = 229 kB. Add budgets under `architect.build.options`, from **your own** build (read `Initial total` in the build output): warning about 5 % above it, error about 15 % above. Our proposal, not a standard; the owner may set others. For that skeleton:

```json
"budgets": [
  { "type": "initial", "maximumWarning": "1100kb", "maximumError": "1200kb" }
]
```

An error stops `pnpm build`, and with it the image of `web`. Sizes are counted before compression. A budget is raised only with a written reason, never to make a build pass. When one breaks, first: find the new import in the diff; load a page that is not the first one with `loadComponent` (`ak-angular`); use `@defer` for a heavy part below the fold; drop or replace a package. The 389 kB of styles is AK Default: do not edit its exports or load a part of them by hand.

## content-media-asset-pipeline

The skeleton serves no pictures and has no tool to make sizes.

1. **A place for files.** The web image copies a new folder `apps/web/public/` to the top of the site: a file `a.webp` in its folder `pictures` answers at `/pictures/a.webp`, a missing one with 404. `ng build` alone does not copy it (no `assets` entry in `apps/web/angular.json`).
2. **Size on a phone:** the width of the file is the shown CSS width times 2 (a full-width picture on a 390 px phone: 800 px). Offer 480, 800 and 1600 px; wider only for a picture that really is shown wider. Starting limit for the first picture of a page: **200 kB at 800 px**. That is our number, not a standard.
3. **Format:** WebP or AVIF for photographs, SVG for drawings. Cut and compress before the file enters the repository; a new image tool or service needs a yes.
4. **Markup.** The first picture is never `loading="lazy"`; every other one below the fold is. `sizes` says how wide it is shown:

```html
<img src="pictures/hero-800.webp"
  srcset="pictures/hero-480.webp 480w, pictures/hero-800.webp 800w, pictures/hero-1600.webp 1600w"
  sizes="(max-width: 40rem) 100vw, 40rem" width="1600" height="900" fetchpriority="high" alt=""
  style="max-inline-size: 100%; block-size: auto" />
```

`alt=""` is for decoration only; what a picture says goes into `alt` in both languages (`ak-accessibility`). Source and licence are written beside the file (`ak-art-direction`). Film: `ak-scroll-world`.

**Arabic fonts.** The exports hold one file per weight, about 75 kB each; the skeleton's first screen fetches three Arabic weights and two Latin files, 360 kB sent, only after the styles. They use `font-display: swap` with a fitted fallback, and the Arabic page did not move (CLS 0.000). **Do not preload a font by default:** preloading the Arabic Regular made the median LCP worse (Arabic 0.99 s to 1.36 s, English 0.98 s to 1.34 s, three runs each) and changed no shift. Preload only when a measurement shows a jump that matters: one file, with `crossorigin`, then measure both languages again. Fewer weights on a page is the sure saving.

A visitor whose stored choice is English had CLS 0.12 in the same lab, above Good; our reading is that the sent file is Arabic and switches in the browser. An address per language (`ak-seo`) is the way out; its effect was not measured.

## Before you say it is faster

Same page, same conditions, three runs, median, Arabic **and** English, before and after. The API must run, or you measure the error state. No real visitors yet: write "lab only". Search engines: `ak-seo`.

## Where this comes from

Adapted in part from `web-quality-skills` (MIT, licence file beside this one). Sources and the date they were read stand at the end of the reference file.
