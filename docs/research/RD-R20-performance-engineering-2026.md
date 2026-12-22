# RD-R20 — Performance engineering in 2026 across the baseline stack

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **Round / wave:** R&D round 2, wave 2
- **ID prefix:** `RD-PRF-`
- **Item count:** 90
- **Confidence (first label of each item):** 30 VERIFIED, 21 PARTIALLY_VERIFIED, 39 UNVERIFIED

## 1. Scope

Concrete engineering techniques and failure modes for performance on the AK-Core baseline: Angular 22 web, NestJS 12 on Node 24, PostgreSQL 18, Valkey and BullMQ, Expo SDK 58 mobile, Caddy edge. The catalog also covers performance budgets in CI, load testing practice, regressions typical of AI-generated code and the cost of optimisation.

Out of scope, because earlier catalogs own them:

- Architecture-level scaling problems (RD-R1, `RD-SCL-*`). Where an item here touches the same subject (N+1, OFFSET pagination, cache stampede, event-loop blocking, bundle bloat), it adds only the implementation technique or a stack-specific failure mode and names the RD-R1 item.
- Core Web Vitals targets, the decision to build a RUM collector, INP phases, skeletons, optimistic UI and motion performance (RD-R11, `RD-UXD-026..042`), and the feature-level entries in RD-R2 (`RD-MOD-031..039`, `-072`).

Decisions already taken by the owner and used as fixed inputs: Core Web Vitals at the Google thresholds at p75 with a kernel-owned RUM collector (D-RD-047), and a k6 run in every PR that fails on absolute NFR thresholds.

## 2. Method

1. Grepped RD-R1, RD-R2 and RD-R11 for overlapping items, and `AK-CORE.md`, `AK-CORE-SRS.md` and `docs/research/AK-CORE-RD.md` for existing budgets (16.3, NFR-03, NFR-04, QB-025, QB-060, KA-016, KA-017).
2. Web research with the full budget: **18 WebSearch calls, 8 WebFetch calls**.
3. Library documentation through Context7 (not counted in the web budget): 10 documentation queries (Angular ×3, BullMQ ×2, Caddy, Lighthouse, Lighthouse CI, k6, Expo).
4. Everything else comes from the author's own engineering knowledge and is labelled `UNVERIFIED`.

Confidence labels:

- **VERIFIED** — the source page or the documentation excerpt was opened and supports the claim. For Context7 the excerpt carries the source URL shown in the item.
- **PARTIALLY_VERIFIED** — the source was found by search and only its title and URL were seen, or the opened source supports only part of the item. The item says which part.
- **UNVERIFIED** — author's knowledge; no source opened. Treat numbers in these items as starting points to measure, not as facts.

## 3. Limitations

- The search tool returned titles and URLs only, with no snippets. A `PARTIALLY_VERIFIED` label therefore often rests on a page title.
- Pages opened (8): PostgreSQL 18 release announcement; Expo SDK 58 changelog; InfoQ report on Angular 22; Chrome "Prerender pages" (Speculation Rules); Chrome "Long Animation Frames API"; PgBouncer feature matrix; Chrome "bfcache for Cache-Control: no-store"; BullMQ note on a Valkey 9 regression.
- Context7 has no Angular documentation indexed for version 22; it served the current angular.dev pages. Angular claims verified this way are true of the current documentation, not proven for 22 specifically.
- The Long Animation Frames page was last updated 2024-10-14. Its statement that only Chromium supports the API was not rechecked for 2026.
- **Not verified at all:** Node.js 24 specifics (no Node page was opened); NestJS 12 specifics (default HTTP adapter, ESM start-up cost); TypeORM 1.x behaviour (items describe behaviour known from 0.3.x); Hermes V1 details beyond a release-post title; FlashList v2 details beyond a post title; whether Valkey 9.1 removes the regression measured on 9.0; Caddy's support for `103 Early Hints`; PostgreSQL 18 details that the announcement does not state (default `io_method`, whether asynchronous I/O covers writes, whether virtual generated columns can be indexed).
- No benchmark was run. Every threshold marked "(proposed)" is the author's suggestion.

## 4. Conflicts found (for the orchestrator)

- **CONFLICT-1.** `docs/research/AK-CORE-RD.md` line 411 (QB-025) says the k6 PR check fails "when p95 regresses more than 15% from the stored baseline (proposed)". The owner's decision given to this research is that the PR check fails on absolute NFR thresholds. Proposed resolution: reword QB-025 to absolute thresholds; keep relative comparison as advisory trend data (see RD-PRF-083).
- **CONFLICT-2.** `docs/research/AK-CORE-RD.md` line 501 (KA-017) lists "HTTP/3 + Brotli/zstd at the edge" for Caddy. The Caddy documentation lists only `zstd` and `gzip` for the `encode` directive; Brotli is supported only as precompressed sidecar files (RD-PRF-010). Proposed resolution: specify "Brotli precompressed at build time; zstd and gzip on the fly".
- **CONFLICT-3 (possible).** `AK-CORE.md` 16.3 sets the JavaScript budget in gzip kilobytes. Angular CLI budgets are believed to measure raw bytes (not verified, RD-PRF-029). If so, a second check is needed for the gzip number.

## 5. Catalog

Item format: Problem · Why it matters · Remedy (2026) · AK-Core implication · Source and confidence.

### A. Web loading and transport

#### RD-PRF-001 — LCP is optimised as "make the image smaller" although it has four sub-parts
- **Problem:** Teams compress the hero image and stop. LCP is the sum of time to first byte, resource load delay, resource load duration and element render delay, and the largest part is often delay, not download.
- **Why it matters:** Work goes into the part that is already short; LCP stays above 2.5 s.
- **Remedy (2026):** Record the four sub-parts for every LCP sample (the `web-vitals` attribution build exposes them) and fix the largest one first.
- **AK-Core implication:** The kernel RUM collector stores the four LCP sub-parts and the LCP element selector, not only the total. The performance dashboard template ranks pages by their largest sub-part.
- **Source:** https://web.dev/articles/optimize-lcp ; https://web.dev/blog/common-misconceptions-lcp (found by search, not opened) — **PARTIALLY_VERIFIED** (titles only; sub-part model from author's knowledge).

#### RD-PRF-002 — The LCP image is not discoverable in the first HTML
- **Problem:** The LCP image is a CSS background, is inserted by client script, carries `loading="lazy"`, or exists only after client rendering. The browser's preload scanner cannot find it early.
- **Why it matters:** Resource load delay grows by the whole script download and execution time.
- **Remedy (2026):** Put the LCP image in server-rendered or prerendered HTML as an `<img>` with `fetchpriority="high"` and no lazy loading. In Angular use `NgOptimizedImage` with `priority`: the documentation states that the directive sets `fetchpriority`, lazy-loads other images by default, generates a preconnect link and a `srcset`, and adds a preload hint under SSR. It also warns that `loading="eager"` marks an image as non-priority and that `priority` should be used for a possible LCP element.
- **AK-Core implication:** Lint rule: feature templates may not use a raw `src` on `<img>`; they use the AK image component (wrapping `ngSrc`). The page map marks one LCP candidate per page; the generator sets `priority` on it. Lighthouse CI asserts the LCP-discovery insight on public routes.
- **Source:** https://angular.dev/guide/image-optimization ; https://angular.dev/api/common/NgOptimizedImage (via Context7, current docs) — **VERIFIED** for the directive behaviour. https://developer.chrome.com/docs/performance/insights/lcp-discovery (title only).

#### RD-PRF-003 — Resource hints and render-blocking resources are added by habit
- **Problem:** Every font, script and origin gets `preload` or `preconnect`; several stylesheets and synchronous scripts sit in `<head>`.
- **Why it matters:** Preloads compete with the LCP resource for bandwidth; unused preloads waste data; each blocking stylesheet delays first paint.
- **Remedy (2026):** Preload only what the first viewport needs and the scanner cannot find (typically one or two font files). Preconnect to at most a few origins that are certainly used. One render-blocking stylesheet with critical CSS inlined; all scripts `type="module"` or `defer`. The Angular CLI is believed to inline critical CSS in production builds by default.
- **AK-Core implication:** The generator emits hints from a per-page manifest instead of hand-written tags. A Playwright check fails on the browser console warning for a preloaded resource that was not used, and on any synchronous third-party script in `<head>`.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-004 — Speculation Rules: eagerness levels and Chrome limits are misread
- **Problem:** Teams pick `eager` or `immediate` prerender for many links without knowing the triggers and caps.
- **Why it matters:** Chrome's documentation (updated 2026-11-13) gives these triggers: `conservative` on pointer or touch down; `moderate` after 200 ms of hover on desktop and, on mobile, 500 ms after scrolling stops for anchors near the last pointer-down point; `eager` (changed in Chrome 143) after 10 ms of hover on desktop and 50 ms after an anchor enters the viewport on mobile; `immediate` as soon as the rules are seen. Limits (prefetches / prerenders): `immediate` 50 / 10; `eager` and `moderate` on mobile 6 / 2, first in, first out (the prefetch limit rose from 2 to 6 in Chrome 150); `eager` and `moderate` on desktop 2 / 2; `conservative` 2 / 2. The page warns: "Be careful not to over-prerender."
- **Remedy (2026):** Document rules with `moderate` for same-origin navigation; prerender only where the next page is very likely and side-effect free; `immediate` only for a single known next step.
- **AK-Core implication:** Route metadata field `speculation: none | prefetch | prerender` with a generator that writes one rules block per page. Default: `prefetch` at `moderate` on public routes, `none` on authenticated routes (owner question Q2).
- **Source:** https://developer.chrome.com/docs/web-platform/prerender-pages (updated 2026-11-13) — **VERIFIED**.

#### RD-PRF-005 — Prerendered pages run code before the user arrives
- **Problem:** A prerendered page executes scripts, fires analytics and can call state-changing URLs before any visit happens.
- **Why it matters:** Inflated page views, consumed one-time tokens, carts or sessions changed by a visit that never took place. Speculated pages also go stale after login, logout or basket changes.
- **Remedy (2026):** Per the Chrome documentation: check `document.prerendering` and wait for the `prerenderingchange` event before analytics or side effects; servers see `Sec-Purpose: prefetch;prerender` (or `prefetch`); a non-2xx final response prevents prerendering; `Clear-Site-Data` with `"prefetchCache"` and `"prerenderCache"` cancels speculations when server state changes. No state-changing GET endpoints, ever.
- **AK-Core implication:** Kernel analytics and RUM wait for activation. The auth module sends the two `Clear-Site-Data` directives on login and logout. The API contract lint rejects GET handlers that write. A server middleware exposes `isSpeculative` from `Sec-Purpose` so handlers can skip counters.
- **Source:** https://developer.chrome.com/docs/web-platform/prerender-pages — **VERIFIED**.

#### RD-PRF-006 — Speculation and bfcache distort field metrics unless navigation type is recorded
- **Problem:** A prerendered and then activated page reports LCP near zero. Pages restored from the back/forward cache report no load at all.
- **Why it matters:** The p75 improves on paper while users on normal navigations still wait. A change in the speculation rules then looks like a performance regression or win in the product code.
- **Remedy (2026):** Core Web Vitals are measured from activation time; a non-zero `activationStart` on the navigation timing entry marks a prerendered page; `web-vitals` 3.1.0 or later handles this. Store navigation type with every sample and compare prerender requests with activated views to obtain a hit rate.
- **AK-Core implication:** RUM schema dimension `navigationType` (navigate, reload, back-forward, back-forward-cache, prerender, restore). The gate uses the overall p75 as decided, and the dashboard always shows the "navigate only" p75 next to it.
- **Source:** https://developer.chrome.com/docs/web-platform/prerender-pages — **VERIFIED** for activation-based measurement, `activationStart` and the library version.

#### RD-PRF-007 — Speculative loading does not reach the slowest users and does not help in-app route changes
- **Problem:** Speculation is treated as the performance fix.
- **Why it matters:** Chrome does not speculate with Save-Data, with Energy Saver on low battery, under memory constraints, when "Preload pages" is off, in background tabs, or on low-memory devices. Those are the users with the worst experience. Speculation rules also act on document navigations, not on client-side router transitions in a single-page application. Support outside Chromium is recent: the Chrome page lists Safari from 27.3 and Firefox only in a preview build, with gaps (`target_hint`, tags, `No-Vary-Search` in Safari).
- **Remedy (2026):** Meet every budget with speculation disabled; treat speculation as a bonus. For in-app navigation use route preloading and data prefetch on intent (RD-PRF-037).
- **AK-Core implication:** Lighthouse CI and scripted-interaction tests run without speculation. The static UI-first preview folder (workflow step 5) and prerendered public pages get speculation rules; the authenticated Angular application relies on router preloading.
- **Source:** https://developer.chrome.com/docs/web-platform/prerender-pages — **VERIFIED** for the exclusion conditions and browser list; the single-page application point is the author's reasoning.

#### RD-PRF-008 — `103 Early Hints` is enabled where it cannot help, or silently lost in the proxy chain
- **Problem:** Early Hints only pay off when the server needs noticeable time to produce the HTML. Static and prerendered pages gain almost nothing. Hints can also disappear between origin and browser.
- **Why it matters:** A Caddy forum thread is titled "Disappear 103 Early Hints response with Encode enable (Caddy v2.7.6)", a practitioner report of the hint vanishing when compression is on. Configuration effort without effect.
- **Remedy (2026):** Enable only on server-rendered routes whose time to first byte is above a threshold (proposed: p75 above 300 ms), hint only the LCP image, the critical stylesheet and one font, and verify from outside that the `103` arrives.
- **AK-Core implication:** Off by default. Enabling needs an ADR with a before/after measurement and a deploy probe that asserts the interim response at the public URL.
- **Source:** https://caddy.community/t/disappear-103-early-hints-response-with-encode-enable-caddy-v2-7-6/23081 ; https://developer.chrome.com/docs/web-platform/early-hints (both found by search, not opened) — **PARTIALLY_VERIFIED** (titles only; current Caddy behaviour not checked).

#### RD-PRF-009 — HTTP/3 is configured but never used because UDP 443 is closed
- **Problem:** The edge supports HTTP/3, yet the firewall, cloud security group or container port mapping only opens TCP 443.
- **Why it matters:** Browsers stay on HTTP/2 without any error. Mobile users on lossy networks lose the main benefit (no transport-level head-of-line blocking, faster connection resumption).
- **Remedy (2026):** Publish `443/udp` next to `443/tcp`; check the `alt-svc` response header and make one real HTTP/3 request after each deploy.
- **AK-Core implication:** The compose and firewall templates open `443/udp`. The post-deploy smoke test fails when `alt-svc` does not advertise `h3` or when an HTTP/3 request does not succeed.
- **Source:** none opened (Caddy enabling HTTP/3 by default is the author's knowledge) — **UNVERIFIED**.

#### RD-PRF-010 — Compression at the edge: stock Caddy has no on-the-fly Brotli
- **Problem:** The plan says "Brotli and Zstandard at the edge". Caddy's `encode` directive offers `zstd` and `gzip` only; with no arguments it enables `zstd` (preferred) and `gzip`, with a minimum response length of 512 bytes and a default list of compressible content types. Brotli exists only for precompressed files: `file_server { precompressed }` looks for `.br`, `.zst` and `.gz` sidecar files in that order.
- **Why it matters:** Without precompressed files, static bundles are served at a fast on-the-fly level instead of the maximum level, which costs bytes on every first visit. Compressing in the Node process instead moves CPU work next to the event loop.
- **Remedy (2026):** Build step writes Brotli (maximum level) and Zstandard sidecars for every fingerprinted text asset. Caddy serves them with `precompressed` and uses `encode` for dynamic HTML and JSON. No compression middleware in NestJS. A search result reports that `Content-Encoding: zstd` reached the third major engine with Safari 26.3; Compression Dictionary Transport (RFC 9842) is the next step and stays on a watch list.
- **AK-Core implication:** Nx build target `precompress`; Caddyfile preset with `precompressed` and `encode`; lint bans the `compression` package in API applications; deploy probe checks `content-encoding` for a JavaScript file and for a JSON response (CONFLICT-2).
- **Source:** https://caddyserver.com/docs/caddyfile/directives/encode ; https://caddyserver.com/docs/caddyfile/directives/file_server (via Context7) — **VERIFIED** for Caddy. https://www.youngju.dev/blog/2026-07-17-content-encoding-zstd-dictionary-transport.en ; https://caniuse.com/zstd (title only) for browser support.

#### RD-PRF-011 — Immutable assets are right, but the deploy deletes the previous build
- **Problem:** Fingerprinted files get `Cache-Control: public, max-age=31536000, immutable` and the HTML is revalidated. During and after a deploy, open tabs and cached HTML still request the old chunk names, which no longer exist.
- **Why it matters:** Lazy routes fail with chunk-load errors for users who were on the site during the release; the error looks like a random outage.
- **Remedy (2026):** Keep the hashed files of at least the previous release on the server; serve HTML with `no-cache` and an `ETag`; handle a failed dynamic import with one controlled reload; never cache HTML at the edge longer than the deploy interval without purge.
- **AK-Core implication:** The deploy script uploads new assets before switching HTML and prunes only files older than two releases. The Angular shell has a global handler for failed lazy loads. A release test loads the old HTML against the new deployment and navigates to a lazy route.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-012 — Service workers freeze users on an old version
- **Problem:** A service worker caches the application shell. A faulty update flow, or an edge that rewrites files after the build (minification, injected scripts), leaves clients on stale or broken code that the server can no longer reach.
- **Why it matters:** The usual fix (deploy again) does not reach affected users; recovery needs a kill-switch worker.
- **Remedy (2026):** No service worker unless offline use or installability is a requirement. If used: prompt on a ready update, handle the unrecoverable state by reload, never cache API writes or authenticated responses, keep a tested kill-switch worker, and forbid edge transformations of hashed files.
- **AK-Core implication:** Service worker is an opt-in pack (owner question Q4) with: update prompt component, kill-switch file, a CI check that the served file hashes match the worker manifest at the public URL.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-013 — Back/forward cache: `no-store` is no longer an automatic block in Chrome, other blockers remain
- **Problem:** Authenticated pages sent with `Cache-Control: no-store` were excluded from the back/forward cache; teams assume this still holds everywhere, or assume it is solved everywhere.
- **Why it matters:** Chrome's documentation (updated 2025-09-09) calls `no-store` "the largest reason the bfcache is not used" and describes the rollout that makes such pages eligible "when this is safe to do". Rules: the page is evicted on cookie changes "or other authorization methods"; WebSocket, WebTransport and WebRTC keep a `no-store` page ineligible; a fetch whose response carries `no-store` evicts the page; the cache lifetime for these pages is 3 minutes instead of 10. The page adds that other browsers may still block.
- **Remedy (2026):** Send `no-store` only where needed; use `pagehide` instead of `unload`; close sockets on `pagehide` and reopen on `pageshow`; read `notRestoredReasons` in the field.
- **AK-Core implication:** Lint bans `unload` listeners and unconditional `beforeunload`. The realtime client closes on `pagehide`. The RUM collector reports `notRestoredReasons`. Cache-header presets (KA-017) reserve `no-store` for the classes that need it.
- **Source:** https://developer.chrome.com/docs/web-platform/bfcache-ccns (updated 2025-09-09) — **VERIFIED**. https://developer.chrome.com/docs/web-platform/bfcache-notrestoredreasons (title only).

#### RD-PRF-014 — A restored page can show the previous user's data
- **Problem:** A page restored from the back/forward cache is a frozen copy. After logout, or after data changed in another tab, the copy is wrong.
- **Why it matters:** Privacy incident on shared devices and stale totals in baskets or dashboards. Chrome's eviction depends on cookie changes; a token kept only in memory or in web storage does not trigger it.
- **Remedy (2026):** Session in a cookie so that logout changes a cookie; on `pageshow` with `persisted === true`, revalidate the session and refetch visible data.
- **AK-Core implication:** The kernel auth module uses cookie sessions on the web. The application shell ships a `pageshow` handler that revalidates and marks resources stale. An end-to-end test: log out, press Back, expect the login screen.
- **Source:** https://developer.chrome.com/docs/web-platform/bfcache-ccns — **PARTIALLY_VERIFIED** (cookie-change eviction verified; the token-storage consequence is the author's reasoning).

### B. Images, fonts and video

#### RD-PRF-015 — Responsive images without a correct `sizes` download several times the needed pixels
- **Problem:** `srcset` without `sizes`, or `sizes="100vw"` on an image shown in a narrow column.
- **Why it matters:** The browser picks a candidate for the full viewport width; image bytes dominate page weight on mobile.
- **Remedy (2026):** `sizes` that matches the layout for every fluid image; fixed widths for fixed images; candidates capped at twice the device pixel ratio. The Angular documentation states that providing `sizes` makes `NgOptimizedImage` create an automatic responsive `srcset`, and that `width` and `height` (or `fill`) are required inputs.
- **AK-Core implication:** The AK image component requires `width` and `height` or `fill` with `sizes`. A build-time pipeline produces the width set once. A Playwright check compares the natural size of each loaded image with its rendered size and fails above a ratio (proposed: 2.5).
- **Source:** https://angular.dev/api/common/NgOptimizedImage (via Context7) — **VERIFIED** for the directive inputs; the check ratio is a proposal.

#### RD-PRF-016 — Format negotiation breaks caches; placeholders steal or delay LCP
- **Problem:** AVIF is served by `Accept` negotiation without the cache key including `Accept`, or blurred placeholders are swapped late for the real image.
- **Why it matters:** A shared cache can hand AVIF to a client that cannot decode it. A placeholder that is replaced late moves the LCP time to the swap.
- **Remedy (2026):** Prefer `<picture>` with explicit AVIF and WebP sources and a fallback, or negotiate with `Vary: Accept` at an edge that honours it. AVIF for photographs, SVG for icons and logos, no conversion for very small images. Placeholders only below the first viewport or as a CSS background behind an image that loads at high priority.
- **AK-Core implication:** The image pipeline emits AVIF, WebP and a fallback per width. The component renders `<picture>` by default. The placeholder option is disabled when `priority` is set.
- **Source:** none opened — **UNVERIFIED** (16.3 already requires AVIF or WebP with explicit dimensions).

#### RD-PRF-017 — Fonts: whole families shipped, all faces preloaded
- **Problem:** Full font files with every script and weight are downloaded and preloaded, including scripts the page does not use.
- **Why it matters:** Fonts compete with the LCP resource; a multi-script product (for example Latin plus Arabic or CJK) can ship hundreds of kilobytes of unused glyphs.
- **Remedy (2026):** Self-hosted WOFF2 only; one variable font per script instead of many static weights when more than two weights are used; split by `unicode-range` so a script downloads only when its characters appear; subset with a tool that keeps shaping tables and required OpenType features for complex scripts, then test rendering; preload at most the one or two faces of the first viewport; `font-display: swap` with metric overrides for text faces and `optional` for decorative faces.
- **AK-Core implication:** The token pipeline of AK Default outputs subset files and `@font-face` blocks per script with `unicode-range`. A font budget (proposed: 100 KB transferred on first view per script) is asserted through the Lighthouse CI resource summary. Fallback metric overrides are generated, not hand-written (RD-UXD-042 covers the layout-shift side).
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-018 — Layout shift from deferred and late-hydrating blocks, counted over the whole page life
- **Problem:** A deferred block or an asynchronous component renders into a container without reserved size. In a single-page application, shifts on later routes still count toward the page the user landed on.
- **Why it matters:** CLS fails in the field while the initial-load lab test passes.
- **Remedy (2026):** Every deferred block has a placeholder with the final dimensions; containers use `aspect-ratio` or `min-height`; insertions above existing content are avoided or happen right after a user action.
- **AK-Core implication:** Lint: `@defer` requires `@placeholder`; the placeholder must use a size token. The RUM collector stores the largest shift sources and the current route template for each CLS sample.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-019 — Video and animated media are the heaviest unbudgeted assets
- **Problem:** Autoplaying hero video without a poster, animated GIFs, third-party players loaded on page load.
- **Why it matters:** Megabytes on mobile data and main-thread time from player scripts; the poster or first frame is often the LCP element.
- **Remedy (2026):** Poster image through the image pipeline and preloaded when it is the LCP element; `preload="none"` or `metadata`; no autoplay under Save-Data or reduced motion; muted looping video in a modern codec instead of GIF; adaptive streaming for anything longer than a short loop; a click-to-load facade for third-party players.
- **AK-Core implication:** The AK media component requires a poster and dimensions, defaults to `preload="none"` and offers the facade pattern. Lint bans `.gif` above a size limit. A media byte budget per page class joins the Lighthouse CI budgets.
- **Source:** none opened — **UNVERIFIED**.

### C. JavaScript cost and Angular 22

#### RD-PRF-020 — Angular 22 makes OnPush the default; migrated and generated code can pin the old behaviour
- **Problem:** In Angular 22, OnPush is the default change-detection strategy and the old default is renamed `Eager`. The migration adds `ChangeDetectionStrategy.Eager` to components that set no strategy.
- **Why it matters:** InfoQ calls this the change with the "widest blast radius". Code written by an agent trained on older Angular, or copied from older projects, can declare `Eager` and bring back full-tree checking.
- **Remedy (2026):** New code never sets a strategy (or sets OnPush explicitly for clarity); `Eager` is removed component by component in migrated code.
- **AK-Core implication:** Lint bans `ChangeDetectionStrategy.Eager` and the legacy `Default` in application and kernel libraries; a waiver list exists for third-party hosts. Generators emit no strategy. The frontend skill states the v22 default.
- **Source:** https://infoq.com/news/2026/08/angular-v22-released (2026-08-10) — **VERIFIED**.

#### RD-PRF-021 — Zoneless is the default; code that depends on ZoneJS fails silently
- **Problem:** The Angular documentation states that zoneless is enabled by default from v21. Change detection runs only when Angular is notified: `markForCheck`, `ComponentRef.setInput`, a signal read in a template changing, a template or host listener firing, a dirty view being attached, a view being removed.
- **Why it matters:** State changed in a timer, a third-party callback or a plain property after an `await` no longer updates the view. The failure is a stale screen, not an error. Re-adding `provideZoneChangeDetection` "to fix it" brings back the ZoneJS cost.
- **Remedy (2026):** All template state in signals; third-party callbacks write to signals; tests run zoneless (`provideZonelessChangeDetection` in TestBed is documented for this); libraries are checked for zoneless compatibility before adoption.
- **AK-Core implication:** Lint bans `provideZoneChangeDetection`, `zone.js` imports and `NgZone` use. The dependency admission checklist has a "works zoneless" line. Component templates may read only signals and inputs (lint on class fields read in templates that are not signals).
- **Source:** https://angular.dev/guide/zoneless ; https://angular.dev/api/core/provideZonelessChangeDetection (via Context7, current docs) — **VERIFIED**.

#### RD-PRF-022 — Signal misuse creates extra render passes
- **Problem:** `effect()` is used to copy state into other signals; heavy work sits in `computed` that depends on fast-changing signals; lists are tracked by index; large arrays are rebuilt on every keystroke.
- **Why it matters:** More change-detection passes and DOM churn, visible as long interaction frames on mid-range phones.
- **Remedy (2026):** Derive with `computed` or `linkedSignal`; keep effects for side effects outside the signal graph; track lists by stable identity; debounce input-driven signals that feed expensive derivations; no function calls in templates except signal reads.
- **AK-Core implication:** Lint rules: no signal writes inside `effect`; `@for` must track a stable key (not `$index`) for data-driven lists; no method calls in templates. The scripted-interaction test (RD-PRF-033) catches the rest.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-023 — Incremental hydration triggers are chosen without thinking about the first interaction
- **Problem:** Blocks are left to hydrate eagerly, or set to `hydrate on interaction` without preparing the code.
- **Why it matters:** Eager hydration of a full page blocks the main thread during load. Hydrating on the first click means that click waits for the chunk to download and run.
- **Remedy (2026):** The Angular documentation defines `hydrate on idle` (with an optional timeout), `hydrate on viewport`, `hydrate on interaction` (click and keydown) and `hydrate never`. `hydrate never` keeps the block static on the initial render and blocks every nested hydrate trigger; on later client-side renders the block still loads its dependencies. Proposed default: `on viewport` below the first viewport, `on idle` for secondary widgets in view, `on interaction` only together with a prefetch trigger, `never` for content with no behaviour.
- **AK-Core implication:** The page map records a hydration trigger per section. The generator writes it. A scripted test measures the first interaction with each `on interaction` block under CPU throttling.
- **Source:** https://angular.dev/guide/incremental-hydration (via Context7, current docs) — **VERIFIED** for the triggers and the `hydrate never` rule; the defaults are a proposal.

#### RD-PRF-024 — Hydration mismatches make Angular discard and re-render server HTML
- **Problem:** Direct DOM manipulation, invalid HTML nesting, markup changed by a third-party script or by the edge before hydration, or different data on server and client.
- **Why it matters:** The affected subtree is rebuilt on the client: wasted server work, a visible flash and layout shift. `ngSkipHydration` hides the problem and tends to stay forever.
- **Remedy (2026):** No direct DOM access in components; valid nesting (lint); third-party scripts load after hydration; the edge does not rewrite HTML; identical data through the transfer cache.
- **AK-Core implication:** The SSR end-to-end suite fails on any hydration warning or error in the browser console. `ngSkipHydration` needs a waiver with an expiry date. Lint bans `innerHTML` writes and `document.querySelector` in components.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-025 — One render mode for every route
- **Problem:** The whole application is server-rendered, or the whole application is client-rendered.
- **Why it matters:** Server rendering authenticated dashboards costs Node CPU and adds cache and session complexity with no search benefit. Client rendering public pages delays LCP and hurts indexing.
- **Remedy (2026):** Angular supports a mode per route in `app.routes.server.ts`: `RenderMode.Prerender` (build-time), `RenderMode.Server` and `RenderMode.Client`. Use Prerender for static public pages, Server for public pages with frequently changing data, Client for everything behind login. Angular's SSR is not known to include incremental static regeneration; use edge caching with revalidation or scheduled rebuilds instead.
- **AK-Core implication:** `renderMode` is a required field of each route in the page map and the generator writes the server routes file. Default by page class (owner question Q3). A fitness function fails when a route behind an auth guard is set to Server without a waiver.
- **Source:** https://angular.dev/guide/ssr ; https://angular.dev/api/ssr/withRoutes (via Context7, current docs) — **VERIFIED** for the three modes; the statement about incremental regeneration is **UNVERIFIED**.

#### RD-PRF-026 — Server-rendered pages fetch their data twice, and one slow call stalls the render
- **Problem:** The browser repeats the API calls the server already made. On the server, a timer, polling loop or open stream keeps the application "unstable", so the response waits.
- **Why it matters:** Double load on the API and a late LCP; a hanging render ties up the Node SSR process.
- **Remedy (2026):** Rely on the HTTP transfer cache and on the resource caching for SSR that Angular 22 adds (InfoQ reports that `resource`, `rxResource` and `httpResource` are stable, with `chain()` for dependent requests and resource caching for server-side rendering). Start timers, polling and sockets only in the browser (`afterNextRender`). Put a time limit on the server render with fallback to the client-rendered shell.
- **AK-Core implication:** End-to-end assertion on SSR routes: no API GET is repeated within the first seconds after load. Lint bans `setInterval` and socket creation outside browser-only hooks. The SSR server template has a render timeout and a metric for render duration.
- **Source:** https://infoq.com/news/2026/08/angular-v22-released — **PARTIALLY_VERIFIED** (resource caching for SSR verified; transfer-cache details and stability behaviour from author's knowledge).

#### RD-PRF-027 — `@defer` is used where it hurts, or does not split at all
- **Problem:** Deferring content of the first viewport, deferring inside long lists, nesting deferred blocks, or deferring a component that is also imported eagerly elsewhere.
- **Why it matters:** Late LCP and layout shift; dozens of tiny chunks; request waterfalls; no size reduction when the dependency stays in the main bundle.
- **Remedy (2026):** Defer only below the first viewport or behind an interaction; one deferred block per heavy feature; add `prefetch on idle` or `prefetch on hover`; verify in the build output that a separate chunk exists.
- **AK-Core implication:** Lint forbids `@defer` inside regions marked critical in the page map and inside `@for`. The bundle report lists lazy chunks per route and CI fails when a route's declared deferred feature has no chunk.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-028 — Tree shaking is defeated by import style and heavy packages
- **Problem:** Barrel files that re-export a whole library, namespace imports, packages without side-effect metadata, full locale data, full icon sets, date and utility libraries imported for one function.
- **Why it matters:** One import moves hundreds of kilobytes into the initial bundle (RD-SCL-092 names the symptom; this item names the causes).
- **Remedy (2026):** Import from the deepest public entry point; `sideEffects: false` in own libraries; per-icon imports; native `Intl` and platform APIs before libraries; a deny list for known heavy packages; a size comparison per pull request.
- **AK-Core implication:** Lint: deny list, no namespace imports of third-party packages, no cross-library barrel imports for runtime code. CI posts initial and per-route size differences and fails when a new dependency adds more than a set amount (proposed: 15 KB compressed) to the initial bundle without a waiver.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-029 — The build budget and the NFR budget measure different things
- **Problem:** `AK-CORE.md` 16.3 and NFR-04 state "initial JS ≤ 170 KB gzip". Angular's `budgets` in `angular.json` (types such as `initial`, with `maximumWarning` and `maximumError`) are believed to compare raw sizes, and the example in the documentation uses 250 kB and 500 kB.
- **Why it matters:** A project can pass the CLI budget and fail the NFR, or the reverse; lazy routes have no budget at all.
- **Remedy (2026):** Keep the CLI budget as a coarse first stop, and measure the compressed transfer size per route from the built output as the gate of record.
- **AK-Core implication:** The generator writes CLI budgets derived from NFR-04. A separate `bundle-budget` target computes compressed JavaScript and CSS for the initial load and for each lazy route and fails on the NFR number (CONFLICT-3).
- **Source:** https://angular.dev/tools/cli/build (via Context7) — **PARTIALLY_VERIFIED** (budget syntax verified; raw-versus-compressed basis not verified).

#### RD-PRF-030 — Angular 22 toolchain changes that affect performance work
- **Problem:** InfoQ reports for Angular 22: Webpack-based builders (`@angular-devkit/build-angular`, `@ngtools/webpack`) are deprecated; `withFetch()` is removed because the HTTP client uses Fetch by default; TypeScript 6 is required and Node 20 is dropped.
- **Why it matters:** Custom Webpack plugins and analyzers stop being a supported path. Features that relied on the XHR backend (for example upload progress events) need checking against the Fetch backend.
- **Remedy (2026):** Only the application builder; bundle analysis from its statistics output; test upload progress explicitly and use a dedicated upload path if needed.
- **AK-Core implication:** Generators use the application builder only; lint rejects Webpack builder names in `project.json`. The file-upload module has its own progress test.
- **Source:** https://infoq.com/news/2026/08/angular-v22-released — **VERIFIED** for the changes; the upload-progress consequence is **UNVERIFIED**.

#### RD-PRF-031 — Large DOM and long lists
- **Problem:** Tables with thousands of rows, long feeds and deep wrapper nesting are rendered in full.
- **Why it matters:** Style and layout time grow with DOM size and show up as presentation delay in every interaction, also in parts of the page that did not change.
- **Remedy (2026):** Virtual scrolling for long lists (Angular CDK); pagination by default; `content-visibility: auto` with `contain-intrinsic-size` for long static sections; flat component markup.
- **AK-Core implication:** The AK table and list components virtualise above a row threshold (proposed: 100 rendered rows). Lighthouse CI asserts the DOM-size audit on public routes; the scripted-interaction test covers data-heavy authenticated pages.
- **Source:** none opened — **UNVERIFIED**.

### D. INP diagnosis, third parties, perceived performance

#### RD-PRF-032 — Long Animation Frames give script-level attribution for slow interactions
- **Problem:** The Long Tasks API tells only that a task over 50 ms ran in a frame or iframe. It names no script, misses rendering work and misses several shorter tasks that together block a frame.
- **Why it matters:** Field INP without attribution cannot be acted on.
- **Remedy (2026):** Use the Long Animation Frames API. A long animation frame is a rendering update delayed beyond 50 ms. Each entry has `blockingDuration`, `renderStart`, `styleAndLayoutStart`, `firstUIEventTimestamp` and `scripts` (entries for scripts over 5 ms with `invoker`, `invokerType`, `sourceURL`, `sourceFunctionName`, `sourceCharPosition`, `forcedStyleAndLayoutDuration`, `pauseDuration`). `web-vitals` from v4 attaches intersecting frames to its INP attribution. Chrome's suggested field strategies: frames with an interaction and blocking above a threshold (100 ms in the example), or the worst N by `blockingDuration`, sent on `visibilitychange` and aggregated by `sourceURL`. Limits: main-thread scripts only; the location is the entry point, not necessarily the slow function; a frame without script entries points to rendering work.
- **AK-Core implication:** The RUM collector uses the attribution build and beacons, per slow interaction, the top script entries and the forced-layout time, sampled. The dashboard groups slow interactions by script URL and function. Forced layout above a threshold becomes a named finding ("layout thrash in handler").
- **Source:** https://developer.chrome.com/docs/web-platform/long-animation-frames (updated 2024-10-14; lists Chrome and Edge 123, no Firefox or Safari support at that date) — **VERIFIED** (the page is two years old; support elsewhere not rechecked).

#### RD-PRF-033 — Lab tests have no interactions unless they are scripted
- **Problem:** Lighthouse navigation runs do not click anything, so they cannot measure INP (RD-UXD-038 states the principle).
- **Why it matters:** Interaction regressions reach production and appear in the field weeks later, after the 28-day window fills.
- **Remedy (2026):** A Playwright suite that performs the top interactions of each page under CPU throttling, observes `event` timing and long animation frames, and asserts a duration and a `blockingDuration` limit. Use `scheduler.yield()` with a `setTimeout` fallback to break up handlers that fail.
- **AK-Core implication:** The page map lists up to five key interactions per page; the generator creates the scripted test; thresholds are absolute (proposed: interaction ≤ 200 ms at 4× CPU slowdown on the CI reference runner, advisory on shared runners). The kernel exposes one `yieldToMain()` helper.
- **Source:** https://developer.chrome.com/blog/use-scheduler-yield ; https://web.dev/optimize-long-tasks ; https://caniuse.com/mdn-api_scheduler_yield (found by search, not opened) — **PARTIALLY_VERIFIED** (titles only).

#### RD-PRF-034 — Third-party scripts without `crossorigin` cannot be attributed
- **Problem:** Cross-origin scripts loaded without CORS expose only their URL in long-frame entries.
- **Why it matters:** The team sees that "a tag" is slow but not which function, and error reports from those scripts are masked as well.
- **Remedy (2026):** Load third-party scripts with `crossorigin="anonymous"` from origins that send CORS headers; Chrome's documentation says this restores full detail. Scripts in cross-origin iframes, workers and extensions are never attributed.
- **AK-Core implication:** The kernel script-loader component always sets `crossorigin`, the load trigger and an owner. Raw third-party `<script>` tags are rejected by lint.
- **Source:** https://developer.chrome.com/docs/web-platform/long-animation-frames — **VERIFIED**.

#### RD-PRF-035 — Third-party and start-up scripts own the main thread during load
- **Problem:** Tag managers, chat widgets, analytics, testing tools and consent platforms execute while the page hydrates. Experiment tools hide the page until they are ready.
- **Why it matters:** The first interactions land during this period and are the slowest; hiding snippets delay LCP directly.
- **Remedy (2026):** A register of third parties with purpose, owner, size, main-thread time and load trigger. Load after consent and after first interaction or idle. Facades for chat and video. No page-hiding snippets; run experiments on the server or at the edge. A budget for third-party blocking time.
- **AK-Core implication:** `THIRD-PARTY-REGISTER` is a required document for Standard and Enterprise; the CSP allow-list is generated from it; Lighthouse CI asserts third-party count, bytes and blocking time (proposed: third-party blocking time ≤ 150 ms on public routes).
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-036 — Refetching replaces content with a spinner
- **Problem:** Every revisit or refresh of a view clears the data and shows a loader until the response arrives.
- **Why it matters:** Screens flash and feel slow even when the API answers in 150 ms; scroll position is lost on Back.
- **Remedy (2026):** Keep the previous value while revalidating and mark it as refreshing; restore scroll position and list state on back navigation; keep filters in the URL.
- **AK-Core implication:** The kernel data layer (built on the stable `resource` APIs) defaults to "show stale, then update". The router is configured for scroll restoration. Skeletons are reserved for first loads (RD-UXD-036 and -037 own the skeleton rules).
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-037 — In-app navigations wait for the click
- **Problem:** Route code and data are requested only after the user clicks.
- **Why it matters:** Each in-app navigation pays chunk download plus API latency in sequence.
- **Remedy (2026):** Preload the route chunk and prefetch the first API call on intent (hover, focus, touch start) for primary navigation; preload all primary routes on idle on good connections; skip under Save-Data.
- **AK-Core implication:** A kernel directive `akPrefetch` on navigation links with a per-session cap; a router preloading strategy that respects Save-Data and connection type.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-038 — Client-side route changes are invisible to Core Web Vitals
- **Problem:** In a single-page application the browser reports one LCP for the landing URL. Later route changes produce no LCP; their INP and CLS are attributed to the landing URL.
- **Why it matters:** The slowest screens of an authenticated product never appear in the standard metrics, and the gate at p75 says nothing about them.
- **Remedy (2026):** A custom route-transition metric: router navigation start to the first stable render with data, tagged with the route template. Budget it like LCP.
- **AK-Core implication:** The RUM collector hooks the Angular router and Expo Router and reports `route_transition` with the route template. NFR template line: route transition p75 ≤ a set value (proposed: 1.0 s) on the reference profile. Standardised soft-navigation measurement is on the watch list.
- **Source:** none opened — **UNVERIFIED**.

### E. API and PostgreSQL 18

#### RD-PRF-039 — ORM relation loading multiplies rows or queries
- **Problem:** Loading two or more one-to-many relations in one joined query multiplies rows (orders × items × payments). Lazy relations exposed as promises trigger one query per access. Pagination combined with joins makes the ORM run extra queries and de-duplicate in memory.
- **Why it matters:** RD-SCL-009 covers N+1 in general and the spec already asserts query counts. These variants pass a query-count assertion (one query) and still move megabytes of duplicated rows.
- **Remedy (2026):** Join at most one collection per query; load further collections with a second query by ID list; explicit column selection; no lazy relations.
- **AK-Core implication:** Lint bans lazy relation types and `eager: true` (the latter already in 12.3). The repository generator uses separate queries for collections. Integration tests assert rows returned by the database per request next to query count (proposed: rows fetched ≤ 5 × rows in the response).
- **Source:** none opened (behaviour known from TypeORM 0.3.x; TypeORM 1.x not checked) — **UNVERIFIED**.

#### RD-PRF-040 — Keyset pagination is implemented with a non-unique sort key or with an exact total
- **Problem:** Cursor on `created_at` alone skips or repeats rows with equal timestamps. Every page also runs `count(*)` for a total that the interface barely uses.
- **Why it matters:** Wrong pages for users; the count becomes the slowest part of the list endpoint on large tables (RD-SCL-012 covers OFFSET cost only).
- **Remedy (2026):** Sort by `(sort_column, id)` with a row-value comparison and a composite index in the same order; opaque, signed cursor; fetch `limit + 1` rows to compute `hasNext`; totals only on request, from a cached or estimated count.
- **AK-Core implication:** A kernel pagination helper and a contract type `CursorPage<T>` with `hasNext` and no `total` by default. Lint bans `skip`/`offset` in public list endpoints. A contract test inserts rows with identical sort values and walks all pages.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-041 — Payloads carry whole entities and are validated twice
- **Problem:** Endpoints select every column, including large JSON and text columns, map through reflection-based transformers, then validate the outgoing object against the contract schema on every response.
- **Why it matters:** CPU time on the event loop for serialisation and parsing, and bytes on mobile networks. Large columns also force extra storage reads in PostgreSQL.
- **Remedy (2026):** Select only contract fields; mark large columns as not selected by default; explicit mapping functions; page size caps; validate responses in development and tests, sample in production.
- **AK-Core implication:** The endpoint generator writes explicit select lists and mappers. A response-size check sits in the k6 scenario (proposed: p95 body ≤ 50 KB for list endpoints). Response validation mode is a kernel setting: `always` in test, `sampled` in production.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-042 — ETags that save bytes but not work
- **Problem:** The framework computes an ETag from the finished body. The server runs every query and serialisation, then answers `304`.
- **Why it matters:** Latency and database load are unchanged; only transfer shrinks. Wrong `Cache-Control` on authenticated responses can also leak data through shared caches.
- **Remedy (2026):** Derive validators from a cheap version value (row version, `updated_at`, collection version counter) and answer `304` before loading the data. `Cache-Control: private, no-cache` for user data; `public` only for anonymous resources; add `Vary` for every request header that changes the response.
- **AK-Core implication:** A kernel conditional-GET helper that takes a version loader. The contract marks each endpoint with a cache class (`public-static`, `public-revalidate`, `private-revalidate`, `no-store`) and a contract test asserts the headers. The spec already uses `ETag` with `If-Match` for concurrency (line 1460); this adds the read side.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-043 — Pool settings are per process, the limit is per database
- **Problem:** Each API replica, worker and migration job opens its own pool. The sum exceeds `max_connections`, or pools are so large that the database thrashes.
- **Why it matters:** RD-SCL-015 describes exhaustion. The practical failure is a scale-out during a traffic peak that takes the database down.
- **Remedy (2026):** A connection budget: replicas × pool size + workers + reserve ≤ limit. Small pools with a short acquire timeout; statement timeout and idle-in-transaction timeout per database role; expose pool wait time.
- **AK-Core implication:** The configuration schema requires pool size, acquire timeout and statement timeout. A deploy-time check computes the budget from the replica count and fails the deploy when it exceeds the limit. Metric `db_pool_wait_ms` has an alert and a k6 threshold.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-044 — PgBouncer transaction mode breaks session features
- **Problem:** Application code uses session state behind a transaction-mode pooler.
- **Why it matters:** PgBouncer's feature matrix marks these as never working in transaction pooling: `SET`/`RESET`, `LISTEN`, `WITH HOLD` cursors, SQL-level `PREPARE`/`DEALLOCATE`, temporary tables that preserve or delete rows on commit, `LOAD`, and session-level advisory locks. Protocol-level prepared plans work only when `max_prepared_statements` is non-zero. Typical victims: tenant context set with `SET`, migration tools that take a session advisory lock, realtime features on `LISTEN`.
- **Remedy (2026):** Write code that is safe in transaction mode from day one: `SET LOCAL` or `set_config(..., true)` inside the transaction, transaction-level advisory locks, a separate direct connection for migrations and `LISTEN`. Add the pooler only when the connection budget (RD-PRF-043) cannot be met.
- **AK-Core implication:** The tenancy and row-level-security context uses transaction-local settings only. Two connection strings exist in the configuration schema (`pooled`, `direct`). Lint bans session-level `SET` and `pg_advisory_lock`. PgBouncer itself is a pack (owner question Q6).
- **Source:** https://pgbouncer.org/features (news list shows version 1.26.2, December 2026) — **VERIFIED**. https://github.com/topicusonderwijs/pgbouncer-ps-patch (title mentions prepared-statement support from 1.21; not opened).

#### RD-PRF-045 — Slow queries are found in production, not in the pipeline
- **Problem:** Integration tests run on tiny tables, so every plan is a fast sequential scan and nothing fails.
- **Why it matters:** The first real data volume turns missing indexes into incidents (RD-SCL-010, -067).
- **Remedy (2026):** In the pipeline: seed a volume profile, run `ANALYZE`, enable `auto_explain` and `pg_stat_statements`, run the integration and k6 smoke suites, then fail on statements above a time limit and on sequential scans over tables above a row limit. In production: `pg_stat_statements` ranked by total time, `log_min_duration_statement`, I/O timing, and a comment on each statement with route and request ID. PostgreSQL 18 shows buffer counts in `EXPLAIN ANALYZE` automatically and reports the number of index lookups, which makes plan output more useful by default.
- **AK-Core implication:** The Testcontainers PostgreSQL image loads both extensions. A `query-plan-gate` step parses the plan log. The seed generator produces a skewed volume profile per tier (proposed: 1 million rows in the largest tables for Standard).
- **Source:** https://postgresql.org/about/news/postgresql-18-released-3142/ (2025-09-25) — **PARTIALLY_VERIFIED** (the `EXPLAIN` change is verified; the gate design is the author's proposal).

#### RD-PRF-046 — Index design rules, and what PostgreSQL 18 skip scan changes
- **Problem:** Composite indexes in the wrong column order, missing indexes on foreign keys, no partial index for soft-deleted or status-filtered rows, and redundant indexes added "to be safe".
- **Why it matters:** Wrong order makes the index useless for the query; every extra index slows writes and enlarges backups.
- **Remedy (2026):** Equality columns first, then the sort or range column; `INCLUDE` for index-only scans on hot lists; partial indexes for the common filter; expression indexes for case-insensitive lookups; index every foreign key that is joined or cascaded; report indexes with zero scans. PostgreSQL 18 adds skip scan: a multicolumn B-tree index can serve queries that omit an equality condition on one or more leading columns. Treat it as a safety net for some queries, not as a reason to skip index design; its benefit is believed to depend on the leading column having few distinct values.
- **AK-Core implication:** The migration linter requires an index (or a waiver) for every foreign key and for every column used in a generated list filter or sort. A scheduled job reports unused and duplicate indexes into the evidence store.
- **Source:** https://postgresql.org/about/news/postgresql-18-released-3142/ — **VERIFIED** for the existence and definition of skip scan; the cardinality remark and the design rules are **UNVERIFIED**.

#### RD-PRF-047 — PostgreSQL 18 asynchronous I/O: real, but narrow
- **Problem:** "PostgreSQL 18 is three times faster" becomes an assumption in capacity planning.
- **Why it matters:** The announcement says the new subsystem lets PostgreSQL issue several I/O requests at once, lists sequential scans, bitmap heap scans and vacuum as the operations that use it, and reports gains of "up to 3x" in certain scenarios when reading from storage. `io_method` selects `worker`, `io_uring` or `sync` (the old behaviour). Typical application queries that hit a few cached index pages do not change.
- **Remedy (2026):** Expect gains for cold reads, large scans, reporting queries and vacuum. Keep the default method unless a benchmark on the target host shows a gain; `io_uring` depends on the platform, the build and the container's permitted system calls (not verified). Record the setting.
- **AK-Core implication:** The environment manifest records `io_method`. Changing it requires the benchmark protocol of `AK-CORE.md` (line 885) and an ADR. NFR numbers are never derived from the "3x" figure.
- **Source:** https://postgresql.org/about/news/postgresql-18-released-3142/ — **VERIFIED** for operations, setting values and the "up to 3x" wording; default value and container caveats are **UNVERIFIED**.

#### RD-PRF-048 — Other PostgreSQL 18 changes with a performance effect
- **Problem:** Teams upgrade without knowing which defaults changed.
- **Why it matters:** Per the announcement: the planner can use an index for queries with `OR` conditions; hash joins are improved and merge joins can use incremental sorts; GIN indexes can be built in parallel; `pg_upgrade` keeps planner statistics, so an upgraded cluster reaches expected performance sooner; page checksums are on by default for new clusters, which affects `pg_upgrade` from clusters without them; virtual generated columns, computed at read time, are now the default kind of generated column.
- **Remedy (2026):** State `STORED` or `VIRTUAL` explicitly; use stored columns for values that are filtered or sorted (indexing of virtual columns is believed to be unsupported in 18). Plan the checksum setting before a major upgrade. Re-run the query-plan gate after the upgrade.
- **AK-Core implication:** The migration linter rejects a generated column without an explicit kind. The upgrade runbook has a checksum step and a "plans compared before and after" step.
- **Source:** https://postgresql.org/about/news/postgresql-18-released-3142/ — **VERIFIED** for the listed changes; the indexing limit of virtual columns is **UNVERIFIED**.

#### RD-PRF-049 — Random UUID keys fragment indexes; `uuidv7()` is now built in
- **Problem:** Random version-4 UUID primary keys insert at random positions of the index.
- **Why it matters:** More page splits, more write-ahead log, worse cache behaviour as tables grow. The announcement describes `uuidv7()` as generating timestamp-ordered UUIDs with better caching, indexing and read performance.
- **Remedy (2026):** `uuidv7()` as the default key. Because the value reveals creation time and order, use a separate opaque public identifier where that matters.
- **AK-Core implication:** Entity generator default: `id uuid DEFAULT uuidv7()`. An entity option `publicId: opaque` adds a random external identifier (owner question Q7).
- **Source:** https://postgresql.org/about/news/postgresql-18-released-3142/ — **VERIFIED** for the function and its stated benefit; the fragmentation mechanics are the author's knowledge.

#### RD-PRF-050 — Row-at-a-time writes
- **Problem:** Imports and batch operations call the ORM's save method per row, often inside `Promise.all`, each with its own lookup query and sometimes its own transaction.
- **Why it matters:** Thousands of round trips; the pool is exhausted by one request; an import that should take seconds takes minutes.
- **Remedy (2026):** Multi-row inserts and upserts in chunks (hundreds to a few thousand rows, within the parameter limit), one transaction per chunk, `COPY` for very large loads, work moved to a queue job with progress.
- **AK-Core implication:** Lint bans `save()` inside loops and inside `Promise.all` over arrays. The kernel offers `bulkInsert` and `bulkUpsert` helpers. The import module template is a chunked BullMQ job.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-051 — Dashboards aggregate transactional tables on every request
- **Problem:** KPI tiles and reports run `GROUP BY` over large tables for each page view.
- **Why it matters:** These are the slowest endpoints and they compete with transactional traffic for the same database.
- **Remedy (2026):** Rollup tables or materialised views refreshed by a job; cache results with a short lifetime and show the "as of" time; push heavy reports to background export.
- **AK-Core implication:** The analytics and reporting module pattern is "rollup plus job". An endpoint class `aggregate` in the contract requires a declared freshness value, which the cache helper and the interface ("updated 2 minutes ago") both use.
- **Source:** none opened — **UNVERIFIED**.

### F. Node 24 and NestJS runtime

#### RD-PRF-052 — Event-loop health: detectors and the usual blockers in this stack
- **Problem:** RD-SCL-043 describes the symptom. Teams lack a concrete list of what blocks and how to see it.
- **Why it matters:** One blocked loop delays every request in the process, so p99 rises for all endpoints at once.
- **Remedy (2026):** Export event-loop delay percentiles and event-loop utilisation from `perf_hooks`. Usual blockers: parsing or stringifying multi-megabyte JSON, schema validation of huge arrays, reflection-based object mapping, synchronous file and crypto calls, spreadsheet, PDF and image work, backtracking regular expressions, large sorts. Move them to the worker application or a thread pool; cap request body size; shed load with `503` and `Retry-After` when delay stays above a limit.
- **AK-Core implication:** The kernel health module exports both measures (11.5 already asks for lag and utilisation) and offers a load-shedding guard. The k6 scenario reads event-loop delay p99 from the metrics endpoint and applies a threshold (proposed: ≤ 50 ms). Lint bans `*Sync` calls in request-handling code.
- **Source:** https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop (cited in RD-R1; not opened here) — **UNVERIFIED** for Node 24 specifics.

#### RD-PRF-053 — The shared native thread pool starves under a login storm
- **Problem:** Password hashing, file system calls, some DNS lookups and compression share one small native thread pool (four threads by default).
- **Why it matters:** A burst of logins fills the pool with hashing work; unrelated requests wait on DNS and file access, and the whole API slows although the event loop looks idle.
- **Remedy (2026):** Limit concurrent hash operations with a semaphore and reject or queue above the limit; size the pool deliberately; rate-limit authentication endpoints; keep hashing parameters as a measured decision (for example a target of roughly 250 to 500 ms per hash on production hardware).
- **AK-Core implication:** The auth module caps concurrent hashing and exposes the wait time. The load suite has a `login-storm` scenario whose threshold is on the latency of an unrelated read endpoint.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-054 — Memory leaks and wrong heap limits in containers
- **Problem:** Module-level maps and arrays used as caches, listeners and timers that are never removed, per-request data captured by singletons, in-memory queues. The heap limit is left to the default inside a memory-limited container.
- **Why it matters:** Memory grows for days, then the container is killed without a heap snapshot; restarts hide the leak until traffic grows.
- **Remedy (2026):** Bounded caches only; set `--max-old-space-size` to a fixed share of the container limit (proposed: 75%); enable a heap snapshot near the heap limit in staging; run a soak test and assert that heap after garbage collection is flat after warm-up.
- **AK-Core implication:** The container template sets the heap flag from the memory limit. Lint flags module-level `Map`/`Set`/array mutation in services unless they use the kernel bounded-cache helper. The soak test (RD-PRF-084) has a heap-slope assertion.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-055 — Profiling is done in development mode, by guesswork
- **Problem:** Developers optimise by reading code, or profile a development build with no load.
- **Why it matters:** The slow part under production load is usually elsewhere (serialisation, pool waits, logging), so the change has no effect.
- **Remedy (2026):** Profile the production build under the k6 scenario with the built-in CPU and heap profilers; read a flame graph; change one thing; measure again. Consider continuous profiling for Enterprise.
- **AK-Core implication:** A script `perf:profile <scenario>` starts the API with CPU profiling, runs the scenario and stores the profile and a flame graph as evidence. The optimisation rule in RD-PRF-089 requires such a record.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-056 — Process model: replicas, not in-process clustering, and no state in memory
- **Problem:** One Node process uses one core. Scaling by the `cluster` module or by replicas breaks code that keeps rate-limit counters, caches or socket lists in process memory. Queue workers run inside the API process.
- **Why it matters:** Wrong limits and lost messages after scale-out; background jobs take CPU from requests; mismatched keep-alive timeouts between proxy and Node produce sporadic `502` responses.
- **Remedy (2026):** One process per container, as many API replicas as cores, a separate worker application, shared state in Valkey, Node keep-alive timeout longer than the proxy's idle timeout, graceful shutdown that drains connections (RD-SCL-073).
- **AK-Core implication:** The deploy template runs `api` and `worker` as separate services with a replica count. The kernel sets the HTTP server timeouts relative to the Caddy preset. A test runs two API replicas and checks rate limiting and realtime delivery across them.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-057 — Framework overhead grows unnoticed
- **Problem:** Global guards, interceptors, pipes, request-scoped providers and synchronous pretty-printed logging add fixed cost to every request.
- **Why it matters:** A few milliseconds per layer add up across every endpoint, and request-scoped providers rebuild part of the dependency tree per request.
- **Remedy (2026):** Measure an empty endpoint as a baseline; structured asynchronous logging; avoid request scope (use `AsyncLocalStorage` context); keep global interceptors few and cheap.
- **AK-Core implication:** The `kernel-baseline` k6 scenario (NFR-03) includes a no-op authenticated endpoint with its own threshold, so middleware-chain regressions show up directly. Lint warns on request-scoped providers.
- **Source:** none opened (NestJS 12 not checked) — **UNVERIFIED**.

#### RD-PRF-058 — Outbound calls: sequential, unbounded or without connection reuse
- **Problem:** `await` inside a loop for independent calls; `Promise.all` over a list of user-controlled length; a new connection per call.
- **Why it matters:** Latency is the sum of all calls, or the provider is flooded and rate-limits the whole product.
- **Remedy (2026):** Bounded concurrency (a small limiter), pooled connections with keep-alive, timeouts and budgets per call (RD-SCL-040), batching endpoints where the provider has them.
- **AK-Core implication:** The kernel outbound HTTP client has pool, timeout and concurrency limit built in; direct `fetch` in domain code is rejected by lint. Lint flags `await` in loops and unbounded `Promise.all` for review.
- **Source:** none opened — **UNVERIFIED**.

### G. Caching with Valkey

#### RD-PRF-059 — Stampede protection as one helper, not a pattern to remember
- **Problem:** RD-SCL-028 names the stampede. In code, each developer writes "get, miss, load, set" by hand.
- **Why it matters:** Hand-written caching has no lock, no jitter and no stale fallback, so a hot key expiring under load sends every request to the database.
- **Remedy (2026):** One function that combines in-process single flight, a short distributed lock, soft and hard expiry (serve stale while one caller refreshes), expiry jitter (proposed: ±15%) and negative caching for "not found".
- **AK-Core implication:** `cache.getOrSet(key, loader, policy)` is the only cache API for domain code; lint bans raw client `get`/`set`. A test fires 200 concurrent requests at a cold key and asserts one loader call.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-060 — Invalidation mechanics that block the server or race the transaction
- **Problem:** Deleting by pattern with `KEYS`, invalidating before the database transaction commits, or caching authorisation results for long periods.
- **Why it matters:** `KEYS` scans the whole keyspace on the single command thread and stalls every client. Invalidation before commit lets a concurrent reader re-cache the old value.
- **Remedy (2026):** Versioned namespaces (bump a version number to invalidate a group), or tag sets; invalidate after commit through the outbox or an after-commit hook; short lifetimes for permission data.
- **AK-Core implication:** Lint bans `KEYS`, `FLUSHALL` and `FLUSHDB` in application code. The cache helper offers `invalidateGroup` and registers invalidations to run after commit. Permission caches have a maximum lifetime set by the security tier.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-061 — Big values and linear-time commands
- **Problem:** Multi-megabyte JSON values, hashes and lists read in full, N single reads instead of one batched read.
- **Why it matters:** One slow command delays all others; large values cost serialisation time in Node and network time on every hit.
- **Remedy (2026):** Value size limit; store references, not documents; batch reads; inspect the slow log and big keys regularly; measure before adding value compression.
- **AK-Core implication:** The cache helper rejects values above a limit (proposed: 256 KB), records a size histogram and batches multi-key reads. The health module reports slow-log entries.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-062 — One Valkey instance cannot be both cache and queue
- **Problem:** A cache needs a memory limit with an eviction policy. BullMQ's documentation states that queues cannot work correctly if keys are evicted, that `maxmemory-policy` must be `noeviction`, and that this is the only setting that guarantees correct behaviour.
- **Why it matters:** With eviction on, jobs disappear. With eviction off, the cache fills memory and writes start failing, including job writes.
- **Remedy (2026):** Two instances with different policies: `valkey-cache` (memory limit, LRU or LFU eviction, no persistence needed) and `valkey-queue` (`noeviction`, persistence on).
- **AK-Core implication:** The compose template defines both. A boot check reads `maxmemory-policy` per role and refuses to start on a mismatch (owner question Q9 for the Lite tier).
- **Source:** https://docs.bullmq.io/guide/going-to-production (via Context7) — **VERIFIED** for the `noeviction` requirement.

#### RD-PRF-063 — The newest Valkey is not automatically the fastest for queues
- **Problem:** The data store is upgraded to the latest major version without a workload benchmark.
- **Why it matters:** BullMQ's maintainers report that on an AMD c7a instance at concurrency 50, Valkey 9.0 processed 30,483 jobs per second against 34,207 on Valkey 8.1, "an 11% regression on the exact same hardware, same workload, same config"; on Graviton the versions were within 1% and on Intel the differences were small. Their advice for BullMQ users on AMD: "8.1 is where you want to be. Not 9.0, not yet." The cause is not confirmed.
- **Remedy (2026):** Pin the Valkey version per role; rerun a queue-throughput benchmark on the target hardware before any upgrade. Valkey 9.1 exists; whether it changes this result was not checked.
- **AK-Core implication:** The stack manifest pins the Valkey version by ADR (owner question Q8). The performance suite has a `queue-baseline` scenario (jobs per second and time in queue) that runs on upgrade pull requests.
- **Source:** https://bullmq.io/highlights/valkey-9-regression/ (undated; related benchmark article dated 2026-04-08) — **VERIFIED**. https://valkey.io/blog/valkey-9-1-delivers-improvements-in-security-performance-and-more/ (title only).

#### RD-PRF-064 — Every request pays a network hop for data that changes once a day
- **Problem:** Feature flags, tenant settings and permission sets are read from Valkey on each request.
- **Why it matters:** A fixed 0.3 to 1 ms per lookup, several times per request, and a hard dependency on the cache for every endpoint.
- **Remedy (2026):** A small in-process cache with a short lifetime (1 to 5 s) in front of Valkey for these lookups, with a size cap; accept the short staleness or broadcast invalidation over pub/sub.
- **AK-Core implication:** The cache helper has a two-tier option with a maximum entry count and a maximum lifetime; the flag, settings and permission modules use it by default and document their staleness.
- **Source:** none opened — **UNVERIFIED**.

### H. Queue throughput with BullMQ

#### RD-PRF-065 — Worker concurrency is set without knowing whether the job is I/O-bound or CPU-bound
- **Problem:** `concurrency: 50` on a processor that does CPU work, or `concurrency: 1` on a processor that only waits for HTTP calls.
- **Why it matters:** BullMQ's documentation says concurrency helps only when the processor performs asynchronous operations, and that CPU-heavy processors keep the event loop busy, which prevents lock renewal and leads to stalled jobs. It recommends sandboxed processors for CPU-intensive work, optionally on worker threads (`useWorkerThreads`).
- **Remedy (2026):** Declare the kind of each job. I/O jobs: concurrency sized against the downstream limit. CPU jobs: sandboxed processor, concurrency no higher than the core count.
- **AK-Core implication:** The job definition schema has `kind: io | cpu` and the generator chooses the worker type and a default concurrency. A fitness function rejects `cpu` jobs registered on in-process workers.
- **Source:** https://docs.bullmq.io/guide/workers/concurrency ; https://docs.bullmq.io/guide/workers/sandboxed-processors (via Context7) — **VERIFIED**.

#### RD-PRF-066 — Stalled jobs cause silent double processing
- **Problem:** A worker holds a lock on a job (30 seconds by default) and must renew it. A blocked event loop or a paused process lets the lock expire and another worker takes the job.
- **Why it matters:** The job runs twice; without idempotency (RD-SCL-031) this means duplicate emails or charges.
- **Remedy (2026):** Short jobs split into steps; lock duration above the worst expected pause; a limit on stall retries; an alert on stalled events.
- **AK-Core implication:** The worker template emits a metric per stalled event and alerts at one. The soak test asserts zero stalled jobs. Job handlers are generated with an idempotency key check.
- **Source:** https://docs.bullmq.io/patterns/manually-fetching-jobs (via Context7, lock default) — **PARTIALLY_VERIFIED** (default lock duration and the stall mechanism are verified; the tuning advice is the author's).

#### RD-PRF-067 — Finished jobs and large payloads fill the queue store
- **Problem:** Completed and failed jobs are kept without a limit, and job data contains whole documents or files.
- **Why it matters:** Memory grows until writes fail; with `noeviction` that stops the queue. BullMQ's documentation notes that a count limit "helps avoid running out of memory during unexpected job spikes" and that removal happens lazily when another job finishes.
- **Remedy (2026):** `removeOnComplete` with age and count limits and `removeOnFail` with an age limit on every queue; job data carries identifiers, not content.
- **AK-Core implication:** The queue factory applies retention defaults (proposed: completed 1 hour or 1,000 jobs; failed 7 days). The enqueue helper validates payloads against a Zod schema with a size limit (proposed: 32 KB).
- **Source:** https://docs.bullmq.io/guide/queues/auto-removal-of-jobs (via Context7) — **VERIFIED** for the options; the default values are proposals.

#### RD-PRF-068 — Backpressure and fan-out: producers that never slow down
- **Problem:** An endpoint or a scheduler enqueues without looking at queue depth; a bulk action creates one job per row; many repeatable jobs fire in the same second; slow and fast jobs share one queue.
- **Why it matters:** Time in queue grows without limit (RD-SCL-034), fast jobs wait behind slow ones, and downstream providers are flooded.
- **Remedy (2026):** Measure lag as the age of the oldest waiting job. Refuse or defer user-triggered bulk work above a depth limit. Chunk fan-out (hundreds of rows per job) and enqueue with `addBulk`. Separate queues per workload class. Protect providers with BullMQ's global rate limit (`setGlobalRateLimit`) and global concurrency (`setGlobalConcurrency`). Add jitter to schedules.
- **AK-Core implication:** The enqueue helper enforces a maximum depth per queue and returns a typed "busy" result that the API maps to `429` with `Retry-After`. NFR-06 (outbox lag) gets a sibling: time in queue p95 per queue class. Generators provide a chunked fan-out template.
- **Source:** https://docs.bullmq.io/guide/queues/global-rate-limit ; https://docs.bullmq.io/guide/queues/global-concurrency (via Context7) — **PARTIALLY_VERIFIED** (the two APIs are verified; the rest is the author's design).

### I. Mobile performance with Expo SDK 58 and React Native

#### RD-PRF-069 — Libraries that still assume the old architecture
- **Problem:** Expo SDK 58 (released 2026-10-15) moves React Native from 0.86 to 0.88. A React Native release post from 2025-10 is titled "React Native 0.82 - A New Era", which the author understands as the first release that runs only on the New Architecture. Older native libraries run through compatibility layers or not at all.
- **Why it matters:** Crashes, missing features or slow paths that appear only on device.
- **Remedy (2026):** Admit a native dependency only if it declares New Architecture support and is maintained; prefer Expo modules.
- **AK-Core implication:** The mobile dependency admission check runs the Expo dependency doctor in CI and keeps an allow-list of native modules in the catalog.
- **Source:** https://expo.dev/changelog/sdk-58 (2026-10-15) — **VERIFIED** for the React Native versions. https://reactnative.dev/blog/2025/10/08/react-native-0.82 (title only) — the architecture statement is **PARTIALLY_VERIFIED**.

#### RD-PRF-070 — Performance judged on debug builds and simulators
- **Problem:** Developers measure in development mode on a fast simulator.
- **Why it matters:** Development builds run unoptimised JavaScript with extra checks; release builds run precompiled Hermes bytecode. A React Native post from 2026-02 is titled "React Native 0.84 - Hermes V1 by Default", so the engine itself changed within the year. Numbers from a debug build predict nothing.
- **Remedy (2026):** Measure only release builds, on a physical low-end Android device and a mid-range iPhone; keep the device list fixed so numbers compare over time.
- **AK-Core implication:** The mobile evidence template rejects measurements without build type, device model and OS version. A reference device list lives in the mobile kit (owner question Q12).
- **Source:** https://reactnative.dev/blog/2026/02/11/react-native-0.84 (title only) — **PARTIALLY_VERIFIED**.

#### RD-PRF-071 — Cold start: everything is imported and initialised before the first frame
- **Problem:** The root file imports every screen and SDK, reads storage synchronously, initialises analytics and loads fonts before showing anything.
- **Why it matters:** Cold start is the first impression; on low-end Android it reaches several seconds.
- **Remedy (2026):** Initialise only what the first screen needs; defer the rest until after the first frame; load data in parallel with rendering; lazy routes. SDK 58 enables R8 in Android release builds, which per the changelog "reduces app size and improves startup time". Code shrinking can remove classes that are reached only by reflection, so a release build must be exercised by tests before every store submission.
- **AK-Core implication:** A mobile NFR line: cold start to first usable screen on the reference low-end device (proposed: ≤ 2.5 s at p75). A CI job installs the release build, measures start time and runs a smoke flow, so shrinking failures surface before review.
- **Source:** https://expo.dev/changelog/sdk-58 — **PARTIALLY_VERIFIED** (R8 default and its stated effect are verified; causes and the reflection risk are the author's knowledge).

#### RD-PRF-072 — Lists: the most common source of dropped frames
- **Problem:** Data lists built with `ScrollView` and `map`, inline item components, unstable keys, images without fixed size, nested virtualised lists.
- **Why it matters:** Blank areas while scrolling, dropped frames and memory growth on long feeds.
- **Remedy (2026):** A recycling list component. Shopify's engineering post on FlashList v2 presents it as a rewrite for the New Architecture. Memoised items, item types for mixed lists, fixed image sizes. With `expo-image` in recycling lists, set `recyclingKey`: the documentation says it resets the view so that the previous source is not shown before the new one loads.
- **AK-Core implication:** The mobile kit has one `AkList` wrapper. Lint bans `ScrollView` with mapped data above a small item count and direct use of the basic list components in feature code. A scripted scroll test on the release build records dropped frames.
- **Source:** https://docs.expo.dev/versions/latest/sdk/image/ (via Context7) — **VERIFIED** for `recyclingKey`. https://shopify.engineering/flashlist-v2 (title only) — **PARTIALLY_VERIFIED**.

#### RD-PRF-073 — Image caching and oversized images on device
- **Problem:** Full-resolution images are downloaded and scaled on the phone; cache policy is left unconsidered; cached images fade in again on every render.
- **Why it matters:** Memory pressure and crashes on low-end Android; flicker in lists.
- **Remedy (2026):** Request images at the rendered size from the same image service as the web. `expo-image` defaults to `cachePolicy: 'disk'`; `'memory-disk'` suits images shown repeatedly; `prefetch` warms the cache for the next screen. SDK 58 adds `transition.skipOnCacheHit`.
- **AK-Core implication:** The mobile kit's `AkImage` wrapper requires dimensions, builds the sized URL, sets a placeholder and the cache policy, and enables `skipOnCacheHit`. Lint bans the core `Image` component in feature code.
- **Source:** https://docs.expo.dev/versions/latest/sdk/image/ (via Context7) ; https://expo.dev/changelog/sdk-58 — **VERIFIED** for the options named.

#### RD-PRF-074 — Work on the JavaScript thread blocks gestures and animations
- **Problem:** Animations driven from JavaScript state, state updates on every scroll event, heavy computation in render or in gesture callbacks.
- **Why it matters:** When the JavaScript thread is busy, such animations stop and touches feel late, even though the native UI thread is free.
- **Remedy (2026):** Animations and gestures that run on the UI thread (worklet-based libraries); no state update per scroll frame; move heavy computation to a native module or background runtime. Fast native calls do not remove the problem: the SDK 58 changelog reports synchronous calls in Expo Modules 2.0 as "2.5 to 5.6× faster than the DSL", yet a synchronous call still occupies the calling thread.
- **AK-Core implication:** Lint bans the legacy `Animated` API without the native driver and `setState` in scroll handlers. The motion tokens of AK Default map to UI-thread animations in the mobile kit.
- **Source:** https://expo.dev/changelog/sdk-58 — **PARTIALLY_VERIFIED** (the Expo Modules figure is verified; the threading guidance is the author's knowledge).

#### RD-PRF-075 — Re-renders across the tree
- **Problem:** A context value or global store changes and every consumer re-renders; item components are not memoised.
- **Why it matters:** Typing and scrolling lag on mid-range devices.
- **Remedy (2026):** Split contexts; subscribe with selectors; keep state close to where it is used. Expo's documentation describes enabling the React Compiler through the `experiments.reactCompiler` flag in the app configuration; it removes most manual memoisation when the code follows the rules of React.
- **AK-Core implication:** The mobile template enables the React Compiler if an ADR confirms its status for SDK 58 (the documentation page still calls it an experiment), together with its lint rule. Profiler output for list screens is part of the mobile evidence.
- **Source:** https://docs.expo.dev/guides/react-compiler/ (via Context7, current docs) — **PARTIALLY_VERIFIED** (the flag is verified; its status in SDK 58 is not).

#### RD-PRF-076 — Mobile bundle and binary size have no budget
- **Problem:** The JavaScript bundle and the store download grow with every dependency and asset.
- **Why it matters:** Larger downloads lose installs on slow networks; a larger bundle lengthens start-up and makes over-the-air updates heavier.
- **Remedy (2026):** Analyse the exported bundle (Expo documents `expo export --source-maps` with a source-map explorer and a `--no-bytecode` option for Hermes); avoid barrel imports; ship only used icon glyphs and optimised animation files; rely on R8 and per-architecture delivery.
- **AK-Core implication:** A CI step exports the production bundle, records JavaScript size and binary size, and fails on a budget (proposed for the template app: JavaScript bundle ≤ 5 MB before bytecode, growth per pull request ≤ 100 KB without waiver).
- **Source:** https://docs.expo.dev/guides/analyzing-bundles/ (via Context7) — **PARTIALLY_VERIFIED** (the analysis method is verified; the budgets are proposals).

#### RD-PRF-077 — Over-the-air updates that slow the launch
- **Problem:** The app waits at launch for an update check and download, or ships very large updates.
- **Why it matters:** Start-up time depends on the network; users on mobile data pay for big updates. RD-SCL-091 covers compatibility with the native runtime; this item is about speed.
- **Remedy (2026):** Launch from the cached bundle and apply a downloaded update at the next start; critical fixes may prompt a reload. Keep an update size budget; roll out in stages and watch start-up and crash metrics. SDK 58 adds `updates.maxUpdatesToKeep`, which per the changelog avoids "downloading the same updates again" when switching channels.
- **AK-Core implication:** The mobile template sets a zero wait for updates at launch. The publish workflow prints the update size and blocks above the budget. Staged rollout is the default in the release runbook.
- **Source:** https://expo.dev/changelog/sdk-58 — **PARTIALLY_VERIFIED** (`maxUpdatesToKeep` verified; launch-wait defaults not checked).

#### RD-PRF-078 — Chatty start-up over high-latency networks
- **Problem:** The app makes ten or more sequential requests before the home screen is complete and ignores HTTP caching.
- **Why it matters:** On a connection with 300 ms round-trip time, each sequential request adds visible delay; nothing is shown offline.
- **Remedy (2026):** One composite bootstrap endpoint for app start; parallel requests otherwise; persisted client cache to render the last known state at once; correct cache headers from the API. In SDK 58, Expo Router loader caching "relies on the platform HTTP cache", so server headers now decide what the app caches.
- **AK-Core implication:** The API contract offers a `bootstrap` composite per client type. The cache-class field of each endpoint (RD-PRF-042) applies to mobile as well. A mobile test runs the start flow under a slow network profile and asserts request count and time.
- **Source:** https://expo.dev/changelog/sdk-58 — **PARTIALLY_VERIFIED** (the loader-caching statement is verified; the rest is the author's design).

### J. Budgets in CI, lab versus field, load testing

#### RD-PRF-079 — Lighthouse timing metrics are noisy on shared runners
- **Problem:** A performance score or LCP threshold is asserted from one run on a shared CI machine.
- **Why it matters:** Lighthouse's own documentation rates page nondeterminism, local network variability, client hardware variability and client resource contention as high-impact sources of variance. A gate that flakes is soon disabled.
- **Remedy (2026):** The documentation recommends at least 2 dedicated cores (4 recommended) and 2 GB of memory (4 to 8 recommended), no burstable or shared-core instances, no concurrent runs on one machine, and multiple runs with the median (its example uses five). Simulated throttling is the default because it reduces variance. Lighthouse CI can aggregate by `median`, `optimistic`, `pessimistic` or `median-run`.
- **AK-Core implication:** Lighthouse CI configuration: five runs, median aggregation, one job at a time. Timing assertions block only on a runner that meets the hardware rule; on shared runners they warn (owner question Q1).
- **Source:** https://github.com/GoogleChrome/lighthouse/blob/main/docs/variability.md ; https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md (via Context7) — **VERIFIED**.

#### RD-PRF-080 — Deterministic budgets should carry the per-PR gate
- **Problem:** The only frontend gate is a timing metric.
- **Why it matters:** Byte and count budgets are exact and repeatable; they catch most regressions (a new dependency, an unoptimised image, a new third party) without noise.
- **Remedy (2026):** Assert transfer size and request count per resource type, third-party count, image formats and specific audits. Lighthouse CI supports budget assertions of the form `resource-summary:<resourceType>:(size|count)` and a `budget.json` file; note the unit trap in its documentation: assertion values are in bytes while `budget.json` uses kilobytes. The `lighthouse:recommended` preset is a base that avoids hard failures for flaky audits.
- **AK-Core implication:** A generator writes the Lighthouse CI assertions from NFR-04 and the page class. Byte and count assertions are `error`; timing assertions follow RD-PRF-079.
- **Source:** https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md ; https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md (via Context7) — **VERIFIED**.

#### RD-PRF-081 — Lab and field numbers disagree, and that is expected
- **Problem:** The lab says LCP 1.8 s, the field p75 says 3.1 s (or the reverse), and the team argues about which is wrong.
- **Why it matters:** Lab runs use one device profile, a cold cache, a logged-out state and no interactions. Field data mixes devices, networks, warm caches, restored pages, prerendered pages, consent banners, extensions and long sessions.
- **Remedy (2026):** Field p75 is the gate of record (already decided). Lab is a tripwire for regressions. Calibrate the lab profile against field data for the top pages a few times a year. Segment field data by device class, connection type, navigation type, route template and release. Do not judge a page group below a minimum sample (proposed: 200 samples in 28 days).
- **AK-Core implication:** The RUM schema carries these dimensions. The `FULL-VERIFICATION` RUM-readiness check (D-RD-047) includes the sample-floor rule and a documented lab profile.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-082 — The RUM collector can itself hurt performance and privacy
- **Problem:** The collection script loads early, sends one request per metric, uses page-unload events, or records full URLs.
- **Why it matters:** Extra main-thread work during load; `unload` handlers block the back/forward cache; raw URLs create high cardinality and can contain personal data.
- **Remedy (2026):** Load the collector after the page is interactive; batch metrics and send them once on `visibilitychange` to hidden (the approach Chrome's documentation recommends for long-frame data) with `sendBeacon` or a keep-alive fetch; record route templates, never raw URLs; sample; filter bots; respect consent. On the server: a cheap, rate-limited ingestion endpoint that queues and writes aggregates (histogram buckets per day, page, device class), not raw rows forever.
- **AK-Core implication:** These are acceptance criteria for kernel item KA-016. The collector has its own size budget (proposed: ≤ 5 KB compressed without attribution, attribution loaded lazily for a sample).
- **Source:** https://developer.chrome.com/docs/web-platform/long-animation-frames — **PARTIALLY_VERIFIED** (only the `visibilitychange` advice is verified).

#### RD-PRF-083 — A per-PR k6 gate on absolute thresholds must be built so that it does not flake
- **Problem:** The decided gate fails a pull request when an NFR threshold is missed. On a noisy runner, with a closed-model script and an empty database, it fails at random or passes everything.
- **Why it matters:** k6's documentation explains that in a closed model the target's response time changes the load ("coordinated omission"): a slow system receives fewer requests, which hides the problem.
- **Remedy (2026):** Open-model scenarios (`constant-arrival-rate`) at a fixed request rate; thresholds on p95, p99 and error rate with `abortOnFail` and `delayAbortEval`; a tagged warm-up phase excluded from thresholds; a seeded data volume; dropped iterations asserted as zero; k6 and the system under test on separate cores. Keep headroom: the normal measured value should be well below the threshold (proposed: at most 70% of it), otherwise the NFR or the test hardware is wrong. Use base-versus-head comparison on the same runner only as advisory trend data.
- **AK-Core implication:** A scenario template `kernel-baseline` with these settings. The pull-request job runs a reduced arrival rate for 60 to 90 seconds; a nightly job runs the full NFR-03 rate (owner question Q10). QB-025 is reworded (CONFLICT-1).
- **Source:** https://github.com/grafana/k6-docs/blob/main/docs/sources/k6/v2.4.x/using-k6/scenarios/concepts/open-vs-closed.md ; https://github.com/grafana/k6-docs/blob/main/docs/sources/k6/v2.4.x/using-k6/thresholds.md (via Context7) — **VERIFIED** for the open model, coordinated omission and threshold options; the headroom rule is a proposal.

#### RD-PRF-084 — Only one kind of load test is ever run
- **Problem:** A single ramp-up test before go-live stands for all performance testing.
- **Why it matters:** Each test type finds different failures. Leaks, pool exhaustion, disk growth and vacuum lag appear only after hours; recovery behaviour appears only after a spike.
- **Remedy (2026):** k6's testing guide distinguishes smoke, average-load, stress, soak, spike and breakpoint tests. Proposed schedule: smoke per pull request; average load nightly; stress and spike before go-live and before announced events; soak before go-live and after major runtime or database upgrades; breakpoint once per major release to find the capacity limit.
- **AK-Core implication:** The release checklist requires an evidence record per test type according to tier (owner question Q11). The soak scenario asserts flat heap, zero stalled jobs, stable pool wait and stable queue lag.
- **Source:** https://grafana.com/docs/k6/latest/testing-guides/test-types/ (found by search, not opened) — **PARTIALLY_VERIFIED** (test-type names from the result titles; the schedule is a proposal).

#### RD-PRF-085 — No capacity statement
- **Problem:** Nobody can say how many requests per second one replica sustains or what breaks first.
- **Why it matters:** Sizing for a client is guesswork; scale-out happens during the incident.
- **Remedy (2026):** From the breakpoint test record: sustainable rate per replica at the SLO, the first bottleneck (CPU, pool, database I/O, cache, provider limit), and the scale unit. Run production at a set share of the knee (proposed: 50 to 60%). Test on hardware of the production size, with the load generator on another host, TLS on, a realistic request mix and a projected data volume.
- **AK-Core implication:** A `CAPACITY` record template filled from k6 output, linked from the TRD NFR section and required at `FULL-VERIFICATION` for Standard and Enterprise.
- **Source:** none opened — **UNVERIFIED**.

### K. AI-generated code, cost of optimisation, low-end conditions

#### RD-PRF-086 — Backend patterns that agents produce and tests accept
- **Problem:** Loading a whole table and filtering in memory; a query inside a loop; sequential awaits for independent calls; unbounded `Promise.all`; list endpoints without limits; a new filter without an index in the migration; deep cloning through JSON; linear searches inside loops; synchronous file or crypto calls; logging whole objects in hot paths.
- **Why it matters:** The code is correct on test data and slow on real data. A peer-reviewed study of AI-generated code performance exists (Empirical Software Engineering, 2026, on several code models); its findings were not read here.
- **Remedy (2026):** Turn each pattern into a mechanical check where possible: lint rules (RD-PRF-039, -050, -052, -058), query-count and rows-fetched assertions, the query-plan gate, the per-PR k6 gate. Put the remaining patterns into the review checklist.
- **AK-Core implication:** A lint preset `ak/perf-backend` bundles the rules named in sections E and F. The backend skill lists the patterns as "never write". The migration linter links new filterable fields to required indexes.
- **Source:** https://researchr.org/publication/LiCCXHS26 ; https://ece.uwaterloo.ca/~wshang/pubs/EMSE_2026_SHUANG_LI.pdf (found by search, not opened) — **PARTIALLY_VERIFIED** (existence of the study only; the pattern list is the author's experience).

#### RD-PRF-087 — Frontend patterns that agents produce
- **Problem:** Method calls in templates; `effect` used for derived state; lists without stable tracking; explicit `Eager` change detection or ZoneJS providers copied from old examples; a large library imported for one helper; images as raw `<img>`; `@defer` around first-viewport content; third-party scripts pasted into `index.html`.
- **Why it matters:** Each one is valid Angular and passes functional tests while adding bytes or main-thread time.
- **Remedy (2026):** Lint rules for each (RD-PRF-002, -020, -021, -022, -027, -028, -034), the bundle size comparison per pull request and the scripted-interaction test.
- **AK-Core implication:** A lint preset `ak/perf-web`. The frontend skill states the Angular 22 defaults (OnPush, zoneless, signals, application builder) so that agents do not reproduce older idioms.
- **Source:** none opened — **UNVERIFIED**.

#### RD-PRF-088 — "Correct but slower" passes every functional gate
- **Problem:** Independent review and acceptance tests check behaviour. Nobody is asked to look at cost.
- **Why it matters:** An industry article found in search is titled "AI code is correct and still costs you more". Small costs accumulate across hundreds of agent-written changes.
- **Remedy (2026):** A performance pass in every independent review with fixed questions: which collection sizes does this code see; how many queries and round trips per request; what is new in the initial bundle; which work runs on the main thread or event loop. The implementer states expected data sizes and complexity for any loop over a collection.
- **AK-Core implication:** The review prompts (Codex review mode and `independent-reviewer`) get a performance section; the pull-request template gets a "performance impact" line with the measured budget results attached by CI (owner question Q14).
- **Source:** https://leaddev.com/software-quality/ai-code-is-correct-and-still-costs-you-more (found by search, not opened) — **PARTIALLY_VERIFIED** (title only).

#### RD-PRF-089 — Optimising without need, by people or by agents
- **Problem:** Caches, memoisation, server rendering and custom data structures are added "for performance" without a measurement. Agents do this readily when asked to "make it fast".
- **Why it matters:** Each optimisation adds a failure mode (stale cache, hydration mismatch, harder code) and review cost; most target code that is not the bottleneck.
- **Remedy (2026):** Optimise only when a budget fails or when a profile shows the item among the top contributors. Each optimisation has a before-and-after record under the benchmark protocol. When the budget is met, stop. Budgets differ by page class: public pages get the strict load budgets; authenticated and admin pages get looser load budgets and the same interaction budget.
- **AK-Core implication:** A pull request labelled as an optimisation needs a linked evidence record, otherwise the review rejects it. The NFR template has three page classes with separate load budgets (owner question Q13).
- **Source:** none opened — **UNVERIFIED** (the benchmark protocol exists in `AK-CORE.md` line 885).

#### RD-PRF-090 — Tests run on fast machines and fast networks
- **Problem:** Developers and CI use high-end hardware and local networks. A CPU slowdown factor on a fast machine does not reproduce a low-end phone's memory limits, thermal throttling or storage speed.
- **Why it matters:** The p75 user in many markets has a low-end Android device and a variable mobile connection; they see the product several times slower than the team does.
- **Remedy (2026):** A fixed mid-range lab profile for gates and a low-end profile as advisory; scripted interactions under CPU and network throttling; one run on a physical low-end device before go-live for web and mobile; respect Save-Data by skipping preloads, autoplay and heavy media. Speculative loading is switched off by the browser for exactly these users (RD-PRF-007).
- **AK-Core implication:** The performance matrix in the test plan has two profiles. The go-live checklist has a "physical low-end device run" evidence item (owner question Q12). The kernel exposes a `dataSaver` signal that the image, media and prefetch components obey.
- **Source:** https://developer.chrome.com/docs/web-platform/prerender-pages — **PARTIALLY_VERIFIED** (only the Save-Data behaviour of speculation is verified).

## 6. Top 10 takeaways for AK-Core

1. **Make byte and count budgets the blocking per-PR gate; treat lab timings as blocking only on dedicated runners** (RD-PRF-079, -080).
2. **Build the k6 PR gate on an open model with warm-up, seeded volume and headroom**, and reword QB-025 to absolute thresholds (RD-PRF-083, CONFLICT-1).
3. **Record attribution in RUM, not only totals:** LCP sub-parts, long-animation-frame scripts, navigation type, route template, `notRestoredReasons` (RD-PRF-001, -006, -013, -032, -038).
4. **Encode Angular 22 defaults in lint:** no `Eager`, no ZoneJS providers, signals in templates, render mode and hydration trigger per route from the page map (RD-PRF-020, -021, -023, -025).
5. **Fix the compression plan for Caddy:** Brotli precompressed at build time, zstd and gzip on the fly, nothing in Node (RD-PRF-010, CONFLICT-2).
6. **Write database code that is safe behind a transaction-mode pooler from day one**, and enforce a connection budget at deploy time (RD-PRF-043, -044).
7. **Add a query-plan gate on a seeded volume** next to the existing query-count assertions (RD-PRF-039, -045, -046).
8. **Separate cache and queue instances and pin the Valkey version by benchmark**; a measured 11% queue regression exists for 9.0 on AMD (RD-PRF-062, -063).
9. **Give domain code single entry points:** `cache.getOrSet`, the enqueue helper with depth limit, the outbound HTTP client, the pagination helper, and ban the raw APIs by lint (RD-PRF-040, -058, -059, -068).
10. **Counter AI-typical slowdowns mechanically:** lint presets `ak/perf-backend` and `ak/perf-web`, a performance pass in every review, and an evidence record for every optimisation (RD-PRF-086 to -089).

## 7. Owner questions

Each question lists the recommended option first.

**Q1. On shared CI runners, what may block a pull request on the web side?**
- **A (recommended):** Byte, request-count and audit budgets block; timing metrics (LCP, TBT, scripted interactions) warn on shared runners and block only in a nightly job on a dedicated runner. *Reason: exact budgets do not flake, and timing on shared hardware does.*
- B: Timing metrics also block per PR, with five runs and the median.
- C: Everything warns per PR; only the nightly job blocks.

**Q2. What is the default for speculative loading (Speculation Rules)?**
- **A (recommended):** Prefetch at `moderate` on public routes and in the static preview; prerender only on routes the page map marks as safe; nothing on authenticated routes. *Reason: most of the gain with little risk of side effects or wasted data.*
- B: Prerender at `moderate` on all public routes.
- C: Off until a project asks for it by ADR.

**Q3. What is the default render mode per page class?**
- **A (recommended):** Prerender for static public pages, server rendering for public pages with changing data, client rendering for everything behind login and for admin. *Reason: server rendering pays only where search and first paint matter.*
- B: Server rendering for all routes.
- C: Client rendering for the application and prerender for marketing pages only; no server rendering in the baseline.

**Q4. Should web applications ship a service worker?**
- **A (recommended):** Off by default; an opt-in pack with update prompt and kill switch when offline use or installability is a requirement. *Reason: a faulty worker can lock users on an old version.*
- B: On for every web application.
- C: Never in the baseline; projects build their own.

**Q5. How is Brotli delivered, given that stock Caddy compresses on the fly only with zstd and gzip?**
- **A (recommended):** Precompress static assets with Brotli and zstd at build time; dynamic responses use zstd or gzip from stock Caddy. *Reason: best ratio for static files with no custom server build.*
- B: Build Caddy with a Brotli plugin and compress everything on the fly.
- C: Stock Caddy only, no precompression.

**Q6. Where does PgBouncer sit?**
- **A (recommended):** Not in the baseline; a pack enabled by ADR when the connection budget cannot be met; all kernel code is transaction-mode safe from the start. *Reason: one less moving part for small deployments without closing the door.*
- B: Always deployed in transaction mode.
- C: Not supported; scale by larger pools and replicas only.

**Q7. What is the default primary key?**
- **A (recommended):** `uuidv7()` internally, plus a random public identifier only for entities where creation time or order must not leak. *Reason: index-friendly keys without exposing timing where it matters.*
- B: `uuidv7()` everywhere, also in public URLs.
- C: Random UUID (version 4) everywhere.

**Q8. Which Valkey version does the baseline pin?**
- **A (recommended):** Pin 8.1 for the queue instance until the AK-Core queue benchmark passes on the target hardware with a 9.x release; the cache instance may follow the same pin for simplicity. *Reason: a measured regression on 9.0 exists for BullMQ on AMD.*
- B: Latest 9.x everywhere.
- C: 9.x for the cache instance, 8.1 for the queue instance.

**Q9. How many Valkey instances does the Lite tier run?**
- **A (recommended):** Two from Lite upward (cache with eviction, queue with `noeviction`). *Reason: one instance cannot satisfy both policies, and the extra process is cheap.*
- B: One `noeviction` instance for Lite with strict cache size limits in code; two from Standard.
- C: One instance in all tiers.

**Q10. How heavy is the k6 run in each pull request?**
- **A (recommended):** A reduced arrival rate for 60 to 90 seconds against the absolute thresholds, with the full NFR rate nightly. *Reason: keeps PR time short while the full target is still checked every day.*
- B: The full NFR rate in every pull request.
- C: Reduced rate per PR and full rate only before a release.

**Q11. Which load-test evidence is required before go-live?**
- **A (recommended):** Lite: smoke and average load. Standard: plus stress and a 2-hour soak. Enterprise: plus spike, breakpoint and an 8-hour soak. *Reason: effort scales with the risk of the tier.*
- B: The full set, including an 8-hour soak, for every tier.
- C: Average load only, unless the client asks for more.

**Q12. What is the reference hardware for low-end checks?**
- **A (recommended):** Emulated profiles in CI, plus one physical low-end Android phone and one mid-range iPhone for a recorded run before go-live. *Reason: emulation cannot reproduce memory and thermal limits, and one device is cheap.*
- B: Emulated profiles only.
- C: A cloud device farm with a device matrix in CI.

**Q13. Which budgets apply to authenticated and admin pages?**
- **A (recommended):** Looser load budgets (proposed: initial JavaScript ≤ 350 KB compressed, no server rendering required) and the same interaction and route-transition budgets as public pages. *Reason: users of these pages come back with a warm cache, yet they interact all day.*
- B: The same budgets as public pages.
- C: No performance budgets for admin pages.

**Q14. How is performance covered in independent review of agent-written code?**
- **A (recommended):** A fixed performance section in every review prompt plus the lint presets `ak/perf-backend` and `ak/perf-web` as blocking checks. *Reason: functional review does not notice code that is correct and slow.*
- B: Lint presets only; no review section.
- C: Performance review only for changes labelled as performance-relevant.

## 8. Source list

Opened with WebFetch (8):

- https://postgresql.org/about/news/postgresql-18-released-3142/
- https://expo.dev/changelog/sdk-58
- https://infoq.com/news/2026/08/angular-v22-released
- https://developer.chrome.com/docs/web-platform/prerender-pages
- https://developer.chrome.com/docs/web-platform/long-animation-frames
- https://pgbouncer.org/features
- https://developer.chrome.com/docs/web-platform/bfcache-ccns
- https://bullmq.io/highlights/valkey-9-regression/

Documentation excerpts read through Context7:

- https://angular.dev/guide/incremental-hydration
- https://angular.dev/guide/zoneless
- https://angular.dev/api/core/provideZonelessChangeDetection
- https://angular.dev/guide/ssr
- https://angular.dev/api/ssr/withRoutes
- https://angular.dev/guide/image-optimization
- https://angular.dev/api/common/NgOptimizedImage
- https://angular.dev/tools/cli/build
- https://docs.bullmq.io/guide/going-to-production
- https://docs.bullmq.io/guide/workers/concurrency
- https://docs.bullmq.io/guide/workers/sandboxed-processors
- https://docs.bullmq.io/guide/queues/auto-removal-of-jobs
- https://docs.bullmq.io/guide/queues/global-rate-limit
- https://docs.bullmq.io/guide/queues/global-concurrency
- https://docs.bullmq.io/patterns/manually-fetching-jobs
- https://caddyserver.com/docs/caddyfile/directives/encode
- https://caddyserver.com/docs/caddyfile/directives/file_server
- https://github.com/GoogleChrome/lighthouse/blob/main/docs/variability.md
- https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md
- https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md
- https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md
- https://github.com/grafana/k6-docs/blob/main/docs/sources/k6/v2.4.x/using-k6/scenarios/concepts/open-vs-closed.md
- https://github.com/grafana/k6-docs/blob/main/docs/sources/k6/v2.4.x/using-k6/thresholds.md
- https://docs.expo.dev/versions/latest/sdk/image/
- https://docs.expo.dev/guides/react-compiler/
- https://docs.expo.dev/guides/analyzing-bundles/

Found by search, not opened (title-level evidence only):

- https://web.dev/articles/optimize-lcp
- https://web.dev/blog/common-misconceptions-lcp
- https://developer.chrome.com/docs/performance/insights/lcp-discovery
- https://developer.chrome.com/docs/web-platform/early-hints
- https://caddy.community/t/disappear-103-early-hints-response-with-encode-enable-caddy-v2-7-6/23081
- https://www.youngju.dev/blog/2026-07-17-content-encoding-zstd-dictionary-transport.en
- https://caniuse.com/zstd
- https://developer.chrome.com/docs/web-platform/bfcache-notrestoredreasons
- https://developer.chrome.com/blog/use-scheduler-yield
- https://web.dev/optimize-long-tasks
- https://caniuse.com/mdn-api_scheduler_yield
- https://github.com/topicusonderwijs/pgbouncer-ps-patch
- https://valkey.io/blog/valkey-9-1-delivers-improvements-in-security-performance-and-more/
- https://reactnative.dev/blog/2025/10/08/react-native-0.82
- https://reactnative.dev/blog/2026/02/11/react-native-0.84
- https://shopify.engineering/flashlist-v2
- https://grafana.com/docs/k6/latest/testing-guides/test-types/
- https://researchr.org/publication/LiCCXHS26
- https://ece.uwaterloo.ca/~wshang/pubs/EMSE_2026_SHUANG_LI.pdf
- https://leaddev.com/software-quality/ai-code-is-correct-and-still-costs-you-more

Cited from an earlier catalog, not opened here:

- https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop
