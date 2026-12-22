# RD-R12 — UI-First Static Preview for Client Approval, then Frontend-Backend Integration and End-to-End Testing

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-FEI-###` (78 items)
- **Scope:** (1) how to build a UI-only frontend deliverable that runs on any static host with no backend; (2) mock data layers and demo data; (3) preview hosting, protection and privacy; (4) collecting client feedback and a recorded approval; (5) keeping the approved UI and the shipped product identical; (6) typed API clients and contracts; (7) wiring states, auth, pagination, caching and offline; (8) end-to-end, accessibility and performance testing, and the usual failures when a mock-first UI meets the real API.
- **Out of scope:** general flaky-test policy and generic contract-test rationale (round 1: RD-SCL-063, RD-CCA-064, RD-CCA-069), design production and page-map prompts, deployment and go-to-market.

## Method

1. Grepped the AK-Core specification for existing coverage (`AK-CORE.md` 2.2, 14.7, 14.9, 15.9, 16, 17.1–17.3, 18.1; `docs/research/AK-CORE-RD.md` D-RD-028). Line numbers below refer to `AK-CORE.md` on 2026-12-18.
2. Web research inside the shared budget, then synthesis. Items that rest on engineering judgement, not on an opened source, are labelled `UNVERIFIED`.

## Limitations (read before relying on any item)

- **Budget used:** 18 of 18 WebSearch calls, 8 of 8 WebFetch calls. In addition, 3 Context7 library lookups and 3 Context7 documentation queries (Angular, Mock Service Worker, Playwright); these are not WebSearch/WebFetch calls and are disclosed here.
- **Search results returned titles and URLs only, no snippets.** A URL that was located but not opened is cited as "located, not opened" and the item is at most `PARTIALLY_VERIFIED`. The claim text for such items comes from prior knowledge.
- **Not verified:** Angular 22-specific behaviour (Context7 had no version-22 index and served current `angular.dev` pages); the Mock Service Worker 3.x browser API beyond the migration notes; `httpResource` stability status; Storybook test-addon support for Angular; an Angular client for Hey API; Netlify plan pricing; EAS Hosting command details; the Deque coverage percentage; Maestro/Detox vendor claims; every pricing figure except Vercel's own documentation.
- One fetched comparison (Marker.io) is a **vendor blog** that ranks its own product first. It is used only for capability categories and is flagged where cited.
- Two fetched pages (Expo, Cloudflare) contained embedded instructions addressed to AI agents. They were treated as data and ignored.
- Confidence labels: `VERIFIED` = source opened and supports the claim; `PARTIALLY_VERIFIED` = located only, or the opened source supports part of the claim; `UNVERIFIED` = own knowledge.

## What AK-Core already covers (baseline for the gaps below)

| Topic | Where | State |
|---|---|---|
| Static non-production prototypes for client demos allowed at any time | `AK-CORE.md` 2.2 (line 285, BR-02 exception) | Present, but no build recipe, no gate, no evidence format |
| Client design review via password-protected preview plus PDF snapshot, max two rounds | `AK-CORE-RD.md` D-RD-028, 11.2 | Decided for design exports, not for a built UI |
| API client generated from `openapi.yaml`; MSW handlers from the same spec | `AK-CORE.md` 17.1 (lines 1916–1917) | Present; generator not chosen ("e.g. orval or openapi-generator") |
| Page-state vocabulary (16 states) and preview toolbar with state switcher | `AK-CORE.md` 15.9 (line 1847), 14.7 (line 1629) | Present for design exports |
| Visual regression against approved design exports | `AK-CORE.md` 16 (line 1896), FR-145 | Present; no baseline from a client-approved UI build |
| Contract tests, E2E on full stack with seed data, Maestro/Playwright | `AK-CORE.md` 17.3, 18.1; ADR-0017 | Present |
| Optional per-PR `preview` environment | `AK-CORE.md` line 2104 | Present, optional |
| Hash routing, base-href portability, mock exclusion from production, client approval of the UI build | — | **Not found (gap)** |

---

## Catalog

### A. Building the portable UI-only artifact

**RD-FEI-001 — The UI-only deliverable must be the real app, not a throwaway prototype**
- Problem: A separate prototype (different repo, hand-written HTML or a second framework) gets approved, then the real frontend is rebuilt and differs.
- Why it matters: The client approved something that never ships; every difference becomes a dispute and double work.
- Remedy: One codebase. The UI-only build is the real Angular and Expo apps with real routes and components; only the data boundary is swapped by a build configuration.
- AK-Core: Template generates a `ui-preview` build configuration per frontend app (`nx build <app> --configuration=ui-preview`). A separate prototype codebase after `DESIGN_APPROVED` is forbidden.
- Source: `AK-CORE.md` lines 285, 1896 (internal). Confidence: UNVERIFIED (design reasoning).

**RD-FEI-002 — Path routing returns 404 on refresh and deep links on arbitrary hosts**
- Problem: With the default path location strategy the server must return the host page for unknown paths. Shared hosting, object storage and file servers often do not.
- Why it matters: The client opens a shared link to an inner page, or presses refresh, and sees the host's 404 page. Angular's deployment guide states that for routed apps "you must configure the server to return the application's host page (`index.html`)".
- Remedy: In the portable `ui-preview` build use `provideRouter(routes, withHashLocation())`. Hash URLs need no server configuration. Keep path routing for production.
- AK-Core: Router feature chosen by build configuration; production build fails if hash routing is active.
- Source: https://angular.dev/tools/cli/deployment ; https://angular.dev/guide/routing/router-reference (Context7 excerpt). Confidence: VERIFIED.

**RD-FEI-003 — `<base href="/">` breaks when the folder is uploaded under a sub-path**
- Problem: The artifact is uploaded to `/some/folder/` and all scripts and styles resolve against the domain root.
- Why it matters: Blank page on the client's first visit. Angular's guide recommends `<base href>` (settable at runtime) over the compile-time `--deploy-url`.
- Remedy: With hash routing, build the preview with a relative base (`./`) so every asset resolves relative to `index.html`. With path routing a relative base is unsafe because resolution changes with URL depth; then the base must be known at build time.
- AK-Core: `ui-preview` configuration sets the relative base; a "nested path smoke test" (RD-FEI-004) proves it.
- Source: https://angular.dev/tools/cli/deployment (base href recommendation verified; relative-base behaviour from own knowledge). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-004 — Root-absolute URLs inside CSS, fonts, images, manifests and icons**
- Problem: `url(/fonts/x.woff2)`, `/assets/logo.svg` and `/manifest.webmanifest` ignore the base href.
- Why it matters: The page loads but fonts and images are missing only on the client's host, never locally.
- Remedy: Lint rule banning root-absolute asset URLs in app code and styles. CI job serves `dist` under a two-level nested path, crawls every route with Playwright and fails on any 4xx response or console error.
- AK-Core: `ak preview verify` task with the nested-path crawl; evidence record attached to the preview.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-005 — Prerendered static output helps the public site but does not remove the fallback problem**
- Problem: `outputMode: "static"` prerenders an HTML file per route at build time, but parameterised routes need `getPrerenderParams`, and paths that were not prerendered still need a server fallback.
- Why it matters: Angular's guide says to copy `dist/<app>/browser/` to the host and, for prerendered output, to configure `index.csr.html` as the fallback. A host without rewrite rules cannot do that.
- Remedy: Portable artifact = client-side rendering with hash routing. Prerendered preview only on a host the owner controls (Caddy `try_files`).
- AK-Core: Two preview profiles: `portable` (CSR + hash) and `hosted` (static prerender + path routing + fallback).
- Source: https://angular.dev/tools/cli/deployment ; https://angular.dev/guide/ssr (Context7 excerpt). Confidence: VERIFIED.

**RD-FEI-006 — Prerender with mocked data needs a mock layer that also runs at build time**
- Problem: Prerendering executes data fetching in Node during the build. A browser-only mock layer is absent there.
- Why it matters: Prerendered HTML shows empty or error states, then flashes to data after hydration; screenshots become unstable.
- Remedy: Keep `ui-preview` builds client-rendered, or use an isomorphic in-process mock transport (RD-FEI-018).
- AK-Core: `ui-preview` sets client render mode for all routes unless the mock layer is declared isomorphic.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-007 — Opening `index.html` from a ZIP by double-click does not work**
- Problem: Browsers block ES module scripts and fetches on `file://`. Clients receive a ZIP and open the file directly.
- Why it matters: "It is broken" as the first impression of the review.
- Remedy: Always deliver a URL. The ZIP is the archive and upload artifact, with a one-page `README` that says it must be served over HTTP(S).
- AK-Core: Preview package template includes the README and the checksum file.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-008 — Hosts need different fallback rule files when path routing is kept**
- Problem: Each host expresses the single-page fallback differently.
- Why it matters: Expo's hosting guide shows the pattern: Netlify needs `public/_redirects` with `/* /index.html 200`; Vercel needs a rewrite in `vercel.json`; Firebase asks a single-page rewrite question.
- Remedy: For the `hosted` profile generate the rule files for the supported hosts (Caddy, Apache `.htaccess`, Netlify, Vercel, a `404.html` copy for hosts that serve it for unknown paths).
- AK-Core: Generator emits rule files from one template set; tested by the crawl in RD-FEI-004.
- Source: https://docs.expo.dev/guides/publishing-websites/ (Netlify and Vercel forms verified; other hosts from own knowledge). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-009 — A production service worker in the preview serves stale builds**
- Problem: A PWA service worker caches the first preview. After a revision the client still sees round one.
- Why it matters: Feedback is given on an old build; trust in the process drops. Only one service worker can control a scope, so it also collides with a mock service worker.
- Remedy: Disable the application service worker in `ui-preview`. Serve `index.html` with `Cache-Control: no-cache`; hashed assets may be cached.
- AK-Core: Build configuration switch plus a header template for the preview host.
- Source: own knowledge (service-worker scope rules). Confidence: UNVERIFIED.

**RD-FEI-010 — The client cannot tell which build is on screen**
- Problem: No visible build identity.
- Why it matters: Feedback cannot be tied to a version; an approval of "the preview" is ambiguous.
- Remedy: Permanent ribbon: "UI preview · sample data · build `<short SHA>` · round N · date". A `version.json` with commit, content hash and page count.
- AK-Core: Ribbon component and `version.json` are part of the `ui-preview` shell and cannot be turned off in that configuration.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-011 — Expo web export gives a static mobile preview, with the right output mode**
- Problem: A mobile app has no URL to show a client.
- Why it matters: Expo documents `npx expo export -p web` writing to `dist`. `web.output` has three modes: `single` (one `index.html`, default), `static` (one HTML file per route) and `server` (needs a deployed server). Sub-path hosting uses the experimental `expo.experiments.baseUrl`. Expo lists its own hosting, Netlify, Vercel, AWS Amplify, Firebase and GitHub Pages as targets.
- Remedy: `ui-preview` for mobile uses `single` or `static`, never `server`. Treat `baseUrl` as experimental and test it with the nested-path crawl. EAS Hosting can supply preview URLs (docs located, not opened).
- AK-Core: `nx run mobile:export-web-preview` target; the mobile preview is embedded in the review index (RD-FEI-013).
- Source: https://docs.expo.dev/guides/publishing-websites/ ; https://docs.expo.dev/eas/hosting/introduction/ (located, not opened). Confidence: VERIFIED (export, modes, `baseUrl`); PARTIALLY_VERIFIED (EAS Hosting).

**RD-FEI-012 — A web export is only an approximation of the native app**
- Problem: React Native for Web renders differently from iOS and Android: fonts, safe areas, gestures, keyboard behaviour, native modules (camera, secure storage, push) are missing. Expo warns that the local static server is HTTP-only, so secure features "may not work as expected".
- Why it matters: A client approves the web look, then the device build differs.
- Remedy: Two steps: web export in a phone frame for fast layout review (with a QR code to open it on a real phone), then final mobile approval on real devices through an internal distribution build, with screen recordings stored as evidence.
- AK-Core: Approval record for mobile requires device evidence (OS, model, build number), not only the web export.
- Source: https://docs.expo.dev/guides/publishing-websites/ (HTTP-only warning verified; rest own knowledge). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-013 — Clients get lost without a review index**
- Problem: A preview with 60 pages and many states has no map; pages are missed or reviewed twice.
- Why it matters: Missed pages surface as "I never approved that" after integration.
- Remedy: Generated review index: every platform, page ID, state and direct link, with a status column per review round. The count must equal `PAGE-CATALOG.yaml`.
- AK-Core: Generate the index from `PAGE-CATALOG.yaml`; CI fails when a catalogued page or declared state has no reachable link.
- Source: `AK-CORE.md` 15.9 (internal); own knowledge. Confidence: UNVERIFIED.

**RD-FEI-014 — Storybook is a component and state gallery, not the client approval medium**
- Problem: Teams send clients a Storybook link and expect an approval of the product.
- Why it matters: Stories show isolated pieces, not journeys; clients cannot judge flow from them.
- Remedy: Publish the static Storybook build (`storybook build`) under the same protection for the owner, QA and design-system audit. Client approval happens on the app preview. Storybook 10.5 (July 2026) is current (release page located, not opened); check Angular support of its test add-ons before relying on them.
- AK-Core: Storybook is evidence for component states (already in 16 and FR-140); it is not accepted as client approval evidence.
- Source: https://storybook.js.org/releases/10.5 (located, not opened). Confidence: PARTIALLY_VERIFIED.

### B. Mock data layer and demo data

**RD-FEI-015 — A mock service worker has platform limits that hurt a portable demo**
- Problem: Service workers need a secure context (HTTPS or localhost), can only control pages at or below the worker script's path, allow one worker per scope, and are bypassed by a forced reload.
- Why it matters: On a plain HTTP host, or after Shift+Reload, the demo calls the real network and every screen shows errors. Mock Service Worker has long-running threads on nested paths and on running in production (located).
- Remedy: Do not make the portable artifact depend on a service worker. Use an in-process mock transport (RD-FEI-018). Keep MSW for development and tests.
- AK-Core: ADR on the mock transport of the `ui-preview` build (see owner question Q1).
- Source: https://github.com/mswjs/msw/discussions/745 ; https://github.com/mswjs/msw/discussions/1012 ; https://github-redirect.dependabot.com/mswjs/msw/discussions/1756 (all located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-016 — Mock Service Worker has a 3.x migration; agents write 2.x code**
- Problem: The official docs now carry a "2.x → 3.x" migration: `onUnhandledRequest` is renamed `onUnhandledFrame`, and mocking can be enabled through a `virtual:msw` network instance (`network.configure`, `network.enable`).
- Why it matters: Agents trained on older versions generate calls that no longer exist; the mock layer fails silently or at start.
- Remedy: Pin the major version by ADR. Wrap the library in one internal module so application code never imports it directly. Agents must look up current docs before touching it.
- AK-Core: `libs/testing/mocks` wrapper; Context7 lookup listed as a mandatory step in the frontend prompts.
- Source: https://mswjs.io/docs/migrations/2.x-to-3.x (Context7 excerpt). Confidence: VERIFIED.

**RD-FEI-017 — Missing mock handlers must fail loudly**
- Problem: A request without a handler falls through to the network and returns the host's 404 page or HTML.
- Why it matters: Half-mocked screens look like application bugs during client review.
- Remedy: Set the unhandled-request strategy to `error` (2.x `onUnhandledRequest`, 3.x `onUnhandledFrame`) in tests and preview. In the preview show a visible developer notice, not a broken page.
- AK-Core: Wrapper default is `error`; the nested-path crawl fails on any unhandled request.
- Source: https://mswjs.io/docs/migrations/2.x-to-3.x (Context7 excerpt). Confidence: VERIFIED.

**RD-FEI-018 — In-process mock transport for the portable artifact**
- Problem: The demo needs mocked data on any host, on HTTP, after a forced reload, and during prerender.
- Why it matters: See RD-FEI-015 and RD-FEI-006.
- Remedy: Replace the HTTP transport at build time: an Angular interceptor or `HttpBackend` (web) and a `fetch` wrapper (Expo) that resolve each request against the same contract-derived handler set and fixtures. The generated API client, interceptors and serialisation stay in the path, so the demo exercises real client code.
- AK-Core: `libs/api-client` exposes one transport port with two adapters, `http` and `mock`; adapter chosen by build configuration only. A spike in AK must confirm whether the pinned MSW version can resolve handlers without a worker or whether a small own router is needed.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-019 — Mocks derived from the contract, and fixtures validated against it**
- Problem: Hand-written mocks drift from the API. "Contract-generated mocks are your secret weapon" (Evil Martians).
- Why it matters: The UI is approved against shapes the backend never returns.
- Remedy: Generate handlers and types from `openapi.yaml` (Orval emits MSW and Faker; `openapi-msw`, `msw-auto-mock` and `@msw/source` exist, located only). Parse every committed fixture with the Zod response schema in CI.
- AK-Core: Already required in 17.1. Add the CI job "fixtures conform to contract" and block merges on failure.
- Source: https://evilmartians.com/chronicles/api-contracts-and-everything-i-wish-i-knew-a-frontend-survival-guide (2025-07-23) ; https://dev.to/nyaomaru/which-openapi-codegen-should-you-choose-openapi-typescript-vs-hey-api-vs-orval-vs-kubb-100p ; https://www.npmjs.org/package/openapi-msw (located). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-020 — Record fixtures from the verified backend, since AK-Core builds the backend first**
- Problem: Generated fake data matches the schema but not real behaviour (ordering, defaults, computed fields).
- Why it matters: In AK-Core the backend is `BACKEND_REVIEWED` before the UI build starts. Not using it wastes the best source of truth.
- Remedy: A recording job runs the seeded backend, calls every endpoint used by each page and state, and stores the responses as fixtures. Re-recording after a backend change produces a reviewable diff, which is drift detection for free.
- AK-Core: `ak fixtures record` task; fixtures carry the contract version and seed version they were recorded from.
- Source: own knowledge; `@msw/source` traffic-based handlers (located via Context7 library description, not opened). Confidence: UNVERIFIED.

**RD-FEI-021 — Unseeded random demo data makes feedback and screenshots unreproducible**
- Problem: Faker without a fixed seed, and the real clock, change data on every load.
- Why it matters: "The third row was wrong" cannot be reproduced; visual baselines never stabilise.
- Remedy: Fixed seed, frozen "now", stable IDs, fixtures committed as JSON.
- AK-Core: Fixture pack is deterministic by rule; lint bans unseeded random and direct `Date.now()` in mock code.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-022 — Placeholder data hides layout failures**
- Problem: Short Latin sample text never overflows. Real data has long names, mixed Arabic and English, zero, one and thousands of rows, missing optional fields, large amounts, odd image ratios.
- Why it matters: The approved layout breaks with real content after integration.
- Remedy: A neutral "persona fixture pack" with boundary cases per entity, and at least one long-content and one empty scenario per list and detail page.
- AK-Core: Fixture checklist in the frontend plan template; Design QA samples boundary scenarios.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-023 — No real client or personal data in a static demo**
- Problem: A static bundle is fully downloadable. Real customer exports used as demo data are published to anyone with the link.
- Why it matters: Privacy breach and contract breach before the product exists.
- Remedy: Synthetic data only. CI scan of fixtures for real-looking e-mail domains, phone formats and identifiers. Only licensed or generated images.
- AK-Core: Fixture scan in CI; AK-Core's "no client data" rule extended to preview fixtures.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-024 — Zero-latency mocks hide loading states and race conditions**
- Problem: Mock responses return instantly.
- Why it matters: Skeletons and spinners are never seen, out-of-order responses never happen, and the demo feels faster than the product will.
- Remedy: Default seeded delay in the mock transport (for example 300–800 ms) and a "slow network" scenario. State in the approval scope that speed in the preview is simulated.
- AK-Core: Mock transport has a mandatory latency profile; zero latency only in unit tests.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-025 — Every declared page state must be reachable in the preview**
- Problem: The client reviews only the happy path. Error, empty, offline, forbidden, conflict and rate-limited states are designed later under time pressure.
- Why it matters: AK-Core's own vocabulary has 16 states and says states that change a user decision are never omitted.
- Remedy: Named mock scenarios mapped one-to-one to the state IDs, switchable from the preview toolbar and by URL parameter so links to a state can be shared.
- AK-Core: Reuse the 14.7 preview toolbar in the built UI; CI checks that every state declared in `PAGE-CATALOG.yaml` has a scenario.
- Source: `AK-CORE.md` lines 1629, 1847 (internal, verified in repository). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-026 — Stateless mocks break create, edit and delete flows**
- Problem: The client creates a record and the list does not show it.
- Why it matters: The flow looks broken; the client cannot judge the journey.
- Remedy: In-memory store per browser session with a visible "reset demo data" action; optional persistence in session storage.
- AK-Core: Mock transport includes a small typed store seeded from the fixture pack.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-027 — Demo sign-in and role switcher**
- Problem: Without a backend there is no login, and permission-dependent screens cannot be shown.
- Why it matters: Admin dashboards differ per role; the client must approve each variant.
- Remedy: Demo accounts per role and a role switcher in the toolbar. Both exist only in the mock adapter.
- AK-Core: Role variants listed per page in the review index; see RD-FEI-028 for the production guard.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-028 — Mock code, fake auth or fixtures leaking into the production bundle**
- Problem: A runtime flag (query parameter, local storage key, environment variable read at runtime) enables mocks in a production build.
- Why it matters: A fake login in production is an authentication bypass; fixtures add weight and leak sample data.
- Remedy: Compile-time selection only (file replacement or separate entry point). CI inspects the production bundle for mock markers and fails on any hit.
- AK-Core: Fitness test "production bundle contains no mock adapter"; `guard` rule against runtime mock switches.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-029 — Per-module mock/real switch for incremental integration, with a burn-down**
- Problem: A single global switch forces a big-bang integration.
- Why it matters: Big-bang integration surfaces all drift at once, late.
- Remedy: Integration builds select the adapter per module. A report lists modules still mocked. `INTEGRATION` is complete only at zero, and the production configuration has no mock option at all.
- AK-Core: "Mock burn-down" figure in the phase summary; release gate checks zero.
- Source: own knowledge. Confidence: UNVERIFIED.

### C. Preview hosting, protection and privacy

**RD-FEI-030 — Preview URLs are public unless protected**
- Problem: Managed hosts publish previews openly. Cloudflare Pages states: "By default, these deployment URLs are public."
- Why it matters: Unreleased client work can be found, shared or indexed.
- Remedy: Protection is mandatory for every preview. Send `X-Robots-Tag: noindex` (Cloudflare adds it to previews by default), plus a robots meta tag and `robots.txt`.
- AK-Core: Preview host template sets the header; `ak preview verify` checks for it and for an authentication challenge.
- Source: https://developers.cloudflare.com/pages/configuration/preview-deployments/ . Confidence: VERIFIED.

**RD-FEI-031 — Password protection on Vercel is a paid add-on per project**
- Problem: Vercel Authentication only admits Vercel users; clients have no account. Password Protection is "available on Pro for $20 per month per protected project" and "not available on Hobby".
- Why it matters: A hidden running cost per client project, discovered at the first review.
- Remedy: Decide the default preview host with this in mind (Q3).
- AK-Core: Hosting ADR records cost per protected project.
- Source: https://vercel.com/docs/deployment-protection (last updated 2026-11-24). Confidence: VERIFIED.

**RD-FEI-032 — Cloudflare Pages previews: branch alias, Access and retention**
- Problem: Each branch gets `<branch>.<project>.pages.dev` (lower-cased, non-alphanumerics to hyphens). The one-click Access policy limits previews to the owner's Cloudflare account. Deployments older than 30 days are deleted, except the 100 most recent.
- Why it matters: A client is not in the owner's account, so an extra Access policy is needed. An approved preview can disappear from the host.
- Remedy: Configure an Access policy for the client's e-mail addresses (details not verified). Never treat the host as the archive of the approved build.
- AK-Core: Approved artifact archived in the repository's evidence store (RD-FEI-042), independent of the host.
- Source: https://developers.cloudflare.com/pages/configuration/preview-deployments/ . Confidence: VERIFIED (URL scheme, default policy scope, retention); UNVERIFIED (client e-mail policy).

**RD-FEI-033 — Self-hosted previews on the baseline reverse proxy**
- Problem: Managed hosts add vendors, cost and data-location questions.
- Why it matters: AK-Core must stay market-neutral and already includes Caddy.
- Remedy: One preview server: wildcard sub-domain per project and round, static file serving, basic authentication, automatic TLS, `noindex` header, access log kept as evidence.
- AK-Core: `tooling/preview/` template with a Caddy site block and a deploy script that uploads the artifact by commit SHA.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-034 — One shared password has no audit trail and never expires**
- Problem: A single password is forwarded and stays valid for months.
- Why it matters: No record of who saw the preview; old links stay live.
- Remedy: Credentials per client contact, an expiry date, rotation after approval, and removal of the preview after archiving.
- AK-Core: Preview record has `expiresAt` and `audience`; a scheduled job reports expired previews still online.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-035 — One immutable URL per review round, separate from per-branch previews**
- Problem: A branch alias always points to the latest commit. If the client reviews while work continues, the build changes under them.
- Why it matters: Feedback and approval refer to different builds.
- Remedy: Per-branch previews for the owner and reviewers. For the client: a frozen URL per round (`r1`, `r2`) that never changes after it is sent.
- AK-Core: `ak preview publish --round N` freezes the build and writes the record.
- Source: https://developers.cloudflare.com/pages/configuration/preview-deployments/ (alias behaviour verified; process from own knowledge). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-036 — Automated tests must pass the preview protection without weakening it**
- Problem: Visual and smoke tests cannot open a protected preview.
- Why it matters: Teams turn protection off "for CI".
- Remedy: Use the host's automation bypass (Vercel sets `VERCEL_AUTOMATION_BYPASS_SECRET`; the secret works on all deployments of the project until revoked) or Playwright HTTP credentials for basic authentication. Keep the secret in the CI store only.
- AK-Core: Preview test job reads credentials from CI secrets; never from files.
- Source: https://vercel.com/docs/deployment-protection (verified); Playwright HTTP credentials (own knowledge). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-037 — Static bundles publish everything inside them**
- Problem: Any value compiled into the frontend is public. Source maps expose the source. A preview pointing at a real API URL exposes that endpoint.
- Why it matters: Leaked keys and code from a "harmless" demo. Vercel offers a feature just to gate `.map` files.
- Remedy: No source maps in client previews. Secret scan on `dist`. The `ui-preview` configuration contains no real endpoint.
- AK-Core: `ak preview verify` runs the secret scan and checks that no `.map` file is shipped.
- Source: https://vercel.com/docs/deployment-protection (protected source maps verified); own knowledge. Confidence: PARTIALLY_VERIFIED.

**RD-FEI-038 — Third-party requests from the preview**
- Problem: Analytics, hosted fonts, maps and widgets call other origins.
- Why it matters: They reveal the unreleased project, break the demo offline and differ from AK-Core's own-origin font rule.
- Remedy: Preview Content Security Policy with `connect-src 'self'`. A Playwright check asserts zero cross-origin requests on every page.
- AK-Core: Check added to `ak preview verify`.
- Source: `AK-CORE.md` line 1883 (own-origin fonts, internal); own knowledge. Confidence: UNVERIFIED.

### D. Client feedback and recorded approval

**RD-FEI-039 — Feedback scattered across chat, calls and screenshots**
- Problem: Comments arrive in several channels without page, state, viewport or build.
- Why it matters: Items are lost; "we told you" disputes follow.
- Remedy: One channel per round. An annotation tool on the live preview captures URL, viewport, browser and a screenshot with each comment (the vendor comparison describes this as clients clicking "directly on a live page to leave a comment").
- AK-Core: Review-round template states the one accepted channel; comments are exported into the round record.
- Source: https://marker.io/blog/client-proofing-software (vendor blog, updated 2026-07-29). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-040 — Live-site annotation and formal sign-off are usually different products**
- Problem: Tools that annotate live URLs are not the ones with approval workflows and audit trails. In the vendor comparison, the live-site tool lists guest review without an account but no approval workflow; the tools with "detailed audit trail covering every comment and approval" are document-proofing products. Listed prices range from free tiers to several hundred dollars per month.
- Why it matters: Relying on a feedback tool as the approval record leaves no dependable evidence.
- Remedy: Tool for comments, AK-Core for the approval record.
- AK-Core: Approval record format owned by AK-Core (RD-FEI-042), tool-neutral.
- Source: https://marker.io/blog/client-proofing-software (vendor blog; prices are vendor figures). Confidence: VERIFIED (that the source says this); the market picture itself is PARTIALLY_VERIFIED.

**RD-FEI-041 — Guest access without an account, or clients do not comment**
- Problem: Clients will not create accounts or install extensions.
- Why it matters: Feedback falls back to chat.
- Remedy: Choose a tool or widget that lets a guest comment from the preview link alone; collect a name and e-mail once.
- AK-Core: Selection criterion in the feedback-tool ADR.
- Source: https://marker.io/blog/client-proofing-software (vendor blog). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-042 — Approval must point at an immutable artifact**
- Problem: "Approved" in a message does not say what was approved.
- Why it matters: Without a hash and a page list, any later difference is arguable.
- Remedy: Approval record: commit SHA, SHA-256 of the ZIP, page and state list, full screenshot set, PDF snapshot, review round, approver name, date, and the client's written confirmation. AK-Core already archives approved design exports with `manifest.json` and `SHA256SUMS`.
- AK-Core: Extend the 14.9 archive pattern to `frontend/approved/<date>/`; the record is filed by the owner, never by an agent.
- Source: `AK-CORE.md` line 1674 (internal, verified in repository). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-043 — A polished clickable UI is read as "almost finished"**
- Problem: The client sees working screens and assumes the product is nearly done.
- Why it matters: Schedule pressure and scope disputes during integration.
- Remedy: Cover page and ribbon stating what is simulated. Approval text names its scope: layout, content structure, flows and states; not data, speed, integrations or security.
- AK-Core: Standard approval wording in the round template.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-044 — Unlimited revision rounds**
- Problem: Feedback trickles in for weeks.
- Why it matters: Integration cannot start; cost is unbounded.
- Remedy: Two rounds (already decided in D-RD-028), each with a deadline and one consolidated list. Later changes go through a change request.
- AK-Core: Round counter in the preview record; third round requires a change-request ID.
- Source: `docs/research/AK-CORE-RD.md` D-RD-028, 11.2 (internal). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-045 — Approval granularity: one big approval or slices**
- Problem: One approval at the end delays integration; approval per page fragments decisions.
- Why it matters: The owner's goal is maximum speed.
- Remedy: Approve per platform and journey group. Integration of an approved slice starts at once while the next slice is in review.
- AK-Core: Slices defined in the frontend plan; each has its own approval record.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-046 — Several stakeholders, conflicting feedback, no triage**
- Problem: Five people comment; comments contradict; bugs, change wishes and new scope are mixed.
- Why it matters: The owner becomes the arbiter of the client's internal disagreement.
- Remedy: One named approver in the proposal; others may comment. Each item is classed as defect, change inside scope, or new scope, and mapped to a page ID and state ID.
- AK-Core: `UI-REVIEW-ROUND-<n>` template with the three classes and the mapping columns.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-047 — What exactly did the client see?**
- Problem: The client approves on a phone; the desktop layout, dark mode or right-to-left version was never opened. Copy and translations were placeholders.
- Why it matters: Approval covers less than everyone assumes; final copy later breaks layouts.
- Remedy: The approval lists viewports, themes, directions and locales shown. The PDF snapshot contains all of them. Placeholder copy is marked, and a content freeze date is part of the approval.
- AK-Core: Approval checklist fields; PDF generated from the same Playwright run as the baseline (RD-FEI-048).
- Source: own knowledge. Confidence: UNVERIFIED.

### E. Keeping the approved UI and the shipped product identical

**RD-FEI-048 — Take the baseline from the approved UI build**
- Problem: AK-Core compares implemented pages with design exports. Nothing compares the integrated product with the UI the client approved.
- Why it matters: Integration work changes screens after sign-off.
- Remedy: At approval, capture Playwright screenshots of every page, state, viewport, theme and direction from the frozen build. This set is the approved baseline. The integrated app, running on the seeded backend, must match it.
- AK-Core: Second baseline `frontend/approved/<date>/screenshots/` beside the design-export baseline; FR-145 extended.
- Source: `AK-CORE.md` line 1896, FR-145 (internal). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-049 — Screenshots differ by environment**
- Problem: Playwright warns that rendering varies with "the host OS, version, settings, hardware, power source (battery vs. power adapter), headless mode, and other factors", and snapshot names include browser and platform (for example `-chromium-darwin`).
- Why it matters: Baselines made on a laptop fail in CI for no real reason.
- Remedy: Generate and compare only in one pinned container image in CI. Never update baselines from a developer machine.
- AK-Core: Visual jobs run in the pinned Playwright image; `snapshotPathTemplate` fixed in the shared configuration.
- Source: https://playwright.dev/docs/test-snapshots (Context7 excerpt). Confidence: VERIFIED.

**RD-FEI-050 — Noise control in visual comparison**
- Problem: Animations, carets, dynamic regions and tiny anti-aliasing differences cause false failures.
- Why it matters: Noisy visual tests get ignored or loosened.
- Remedy: Use the built-in options: `animations: "disabled"` (default), `caret: "hide"` (default), `mask`, `stylePath` for a screenshot stylesheet, `threshold` (default 0.2), `maxDiffPixels` and `maxDiffPixelRatio`. Freeze the clock and wait for fonts.
- AK-Core: One shared visual-test helper with fixed options; thresholds live in a protected configuration file.
- Source: https://playwright.dev/docs/api/class-locatorassertions (Context7 excerpt). Confidence: VERIFIED.

**RD-FEI-051 — Baseline updates are the easiest way to hide a regression**
- Problem: `--update-snapshots` rewrites mismatching baselines. An agent told to "make the tests pass" will use it, or raise the threshold.
- Why it matters: The approved UI silently stops being the reference. Playwright's default mode already fails a run that creates a missing snapshot so new baselines do not pass unnoticed.
- Remedy: Baseline folder and threshold file are write-protected. An update needs a change request, owner approval and the diff images in the pull request.
- AK-Core: `guard-paths` rule for the approved baseline and visual thresholds; generated API client folders are protected the same way.
- Source: https://playwright.dev/docs/aria-snapshots (update modes, Context7 excerpt); governance from own knowledge. Confidence: PARTIALLY_VERIFIED.

**RD-FEI-052 — Real data differs from mock data, so every screenshot differs**
- Problem: After integration, names, counts and dates come from the backend seed, not from the fixtures.
- Why it matters: The baseline cannot be used; teams drop visual checks exactly when they matter.
- Remedy: One fixture source for both sides: the backend seed and the mock fixtures are generated from, or recorded against, the same dataset with stable IDs and timestamps (RD-FEI-020).
- AK-Core: Seed version recorded in the fixture pack and in the baseline manifest; mismatch fails the visual job early with a clear message.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-053 — Structural baselines complement pixels**
- Problem: Pixel baselines are costly and brittle for every page and state.
- Why it matters: A full pixel matrix is slow to run and tiring to review.
- Remedy: Use Playwright ARIA snapshots (accessibility-tree structure) on all pages and states, and pixel baselines on key pages.
- AK-Core: Two tiers defined in the frontend plan (see Q9).
- Source: https://playwright.dev/docs/aria-snapshots (Context7 excerpt confirms the feature and update flow). Confidence: VERIFIED (feature exists); tiering is a recommendation.

**RD-FEI-054 — The state matrix explodes**
- Problem: Pages × up to 16 states × 4 modes × 2 directions × several viewports.
- Why it matters: Thousands of images per run; nobody reviews the diffs.
- Remedy: Tiers. Key pages: full matrix. Other pages: default state in light and dark, both directions, two viewports. Components: full matrix in Storybook.
- AK-Core: `PAGE-CATALOG.yaml` gets a `visualTier` field.
- Source: `AK-CORE.md` line 1847 and FR-140 (internal); own knowledge. Confidence: UNVERIFIED.

**RD-FEI-055 — Quiet UI changes during integration**
- Problem: When real data does not fit, developers adjust the layout without telling anyone.
- Why it matters: The shipped product is no longer the approved one.
- Remedy: Every visual difference after approval needs an accepted-difference record with a reason, or a change request. The phase summary reports "approved versus shipped: N accepted differences".
- AK-Core: Field in the `FRONTEND-REVIEWED` phase summary.
- Source: `AK-CORE.md` line 1896 ("accepted with reason", internal). Confidence: PARTIALLY_VERIFIED.

### F. Typed API clients and contracts

**RD-FEI-056 — Generator choice is open and matters for Angular**
- Problem: AK-Core names "orval or openapi-generator" without a decision. A 2026 comparison tested openapi-typescript 7.13.0 (types only), Hey API 0.96.1 (types, SDK functions, fetch client; MSW "limited", no Faker), Orval 8.8.1 (broad layer including Zod, MSW and Faker) and Kubb 4.37.2 (one file per operation). The comparison does not cover Angular.
- Why it matters: The wrong generator means hand-written glue for HttpClient, Zod or mocks.
- Remedy: Decide by ADR after a spike that generates an HttpClient-based Angular client, a fetch-based Expo client, Zod schemas and mock handlers from the real `openapi.yaml`.
- AK-Core: ADR at AK1 with the spike as evidence (see Q10).
- Source: https://dev.to/nyaomaru/which-openapi-codegen-should-you-choose-openapi-typescript-vs-hey-api-vs-orval-vs-kubb-100p (posted 20 May, year not shown; page updated 2026-12-14). Confidence: VERIFIED.

**RD-FEI-057 — A generated client that does not throw on 4xx/5xx**
- Problem: The comparison notes that Orval's default fetch client does not throw on 4xx/5xx and that auth and refresh usually need a custom mutator.
- Why it matters: Error responses flow into the success path; error states are never shown.
- Remedy: One custom transport for all generated calls that maps every non-2xx response to a typed error (Problem Details). A test proves that 4xx and 5xx reach the error state.
- AK-Core: Transport port in `libs/api-client` (same port as RD-FEI-018); contract test "non-2xx never resolves as success".
- Source: same as RD-FEI-056. Confidence: VERIFIED.

**RD-FEI-058 — Generators mishandle nullable and blank enums**
- Problem: The comparison observed a nullable enum degrading "into an empty enum in some cases" (Hey API) and a blank enum value turning into `never` (Kubb).
- Why it matters: Types that compile but reject valid server values, or accept none.
- Remedy: API style rules (lint on the OpenAPI document) forbidding nullable enums and empty enum values; a golden-file test on the generated types; pinned generator version.
- AK-Core: Spectral rule set and golden test in `libs/api-client`.
- Source: same as RD-FEI-056. Confidence: VERIFIED.

**RD-FEI-059 — Generated code volume**
- Problem: For the author's specification Orval produced 2,719 files (14 MB) and Kubb 3,877 files (24 MB, about 18 s, about 880 MB peak memory).
- Why it matters: Slow CI, huge diffs, and agents loading generated code into context.
- Remedy: Generate per module or tag, exclude generated folders from agent context and from review diffs, and regenerate in CI.
- AK-Core: `.claude` ignore rules for generated folders; "manual edits forbidden" already in 17.1.
- Source: same as RD-FEI-056 (figures are for that author's specification). Confidence: VERIFIED.

**RD-FEI-060 — Types disappear at runtime**
- Problem: A backend "small fix" starts returning `null` for a field; an "optimised" endpoint changes its response format and the app shows empty arrays (both anecdotes from Evil Martians).
- Why it matters: TypeScript types do not check the network.
- Remedy: Parse responses with the shared Zod schemas in development, tests, preview recording and E2E, failing loudly. In production, report-only sampling to telemetry.
- AK-Core: Transport option `validate: strict | report | off` fixed per environment (see Q12).
- Source: https://evilmartians.com/chronicles/api-contracts-and-everything-i-wish-i-knew-a-frontend-survival-guide (2025-07-23). Confidence: PARTIALLY_VERIFIED (problem verified; remedy from own knowledge).

**RD-FEI-061 — One direction for the source of truth**
- Problem: Zod contracts and `openapi.yaml` maintained separately drift apart.
- Why it matters: Clients and mocks are generated from a document the server does not obey.
- Remedy: Zod schemas produce the OpenAPI document (libraries such as `nestjs-zod` exist, located only); CI fails if the regenerated document differs from the committed one.
- AK-Core: `openapi.yaml` is a build output with a drift check.
- Source: https://github.com/BenLorantfy/nestjs-zod (located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-062 — Breaking-change gate on the contract after UI approval**
- Problem: The contract changes during integration without notice. "Backend makes changes unilaterally. Zero transparency."
- Why it matters: Fixtures, baselines and the approved UI are all built on that contract.
- Remedy: OpenAPI diff in CI; a breaking change fails the pull request unless it carries a change-request ID and regenerates clients, fixtures and affected baselines in the same change.
- AK-Core: Contract freeze marker set when the first UI slice is approved.
- Source: Evil Martians article (quote verified); diff tooling from own knowledge. Confidence: PARTIALLY_VERIFIED.

**RD-FEI-063 — Contract testing depth for a single-team codebase**
- Problem: Consumer-driven contract tools add a broker and a workflow built for many teams.
- Why it matters: For one owner the overhead can exceed the benefit; with no contract test at all, drift is found in E2E or by the client.
- Remedy: Schema-based verification: backend integration tests validate real responses against the OpenAPI document; property-based requests from the schema; fixtures validated (RD-FEI-019). Add consumer-driven contracts only when a second team or external consumer appears.
- AK-Core: 18.1 already allows "Pact or schema-based"; decide the default (see Q11).
- Source: https://www.speakeasy.com/blog/pact-vs-openapi ; https://pactflow.io/blog/schemas-can-be-contracts/ ; https://nordicapis.com/contract-testing-vs-schema-validation-know-the-difference/ (all located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-064 — Classic shape drift between mock and real API**
- Problem: Money as string versus number; dates as local strings versus UTC ISO; large IDs; `null` versus empty array; different pagination envelopes; enum values added later; over-wide "database-shaped" responses.
- Why it matters: Each one breaks rendering or arithmetic only with real data.
- Remedy: Contract style guide enforced by lint (money and date formats, envelope, nullability rules); fixtures include boundary values; unknown enum values handled by a default branch.
- AK-Core: Style rules in the API lint set; fixture checklist item.
- Source: Evil Martians article (nullability, format change and database-shaped responses verified; other cases from own knowledge). Confidence: PARTIALLY_VERIFIED.

### G. Wiring: states, auth, pagination, caching, offline

**RD-FEI-065 — States that exist in the catalogue but not in the code**
- Problem: Mock-first UIs wire the success path. The real API returns 401, 403, 404, 409, 422, 429, 5xx and timeouts.
- Why it matters: Blank screens and endless spinners in production.
- Remedy: For each page, every declared state has a component test driven by its mock scenario. A declared state without a test blocks `FRONTEND-REVIEWED`.
- AK-Core: Coverage report "declared states with tests" generated from `PAGE-CATALOG.yaml`.
- Source: `AK-CORE.md` line 1847 (internal). Confidence: UNVERIFIED.

**RD-FEI-066 — Server errors not mapped to the form**
- Problem: Validation errors from the server are shown as a generic toast.
- Why it matters: Users cannot fix their input; the mock never produced field errors.
- Remedy: One mapper from Problem Details to field errors (422), one global handler for the rest, localised messages, correlation ID visible for support.
- AK-Core: Shared error mapper in the kernel UI library; scenario `error` and `conflict` use real Problem Details fixtures.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-067 — Refresh-token race logs users out**
- Problem: Several requests refresh at once. With rotation, later requests present a replaced token; the provider treats it as replay and revokes the session ("one user, fully disconnected, needing to re-authorize, caused by your own retry").
- Why it matters: Random logouts that never occur against a mock. One provider's default grace period is 30 s (configurable 0–60 s); another invalidates the whole token family.
- Remedy: Client: single-flight refresh (one shared promise), plus a cross-tab lock. Server: short reuse grace window and conditional writes. On confirmed replay do not retry; clear state and send the user to sign in.
- AK-Core: Auth client in the kernel implements single-flight and cross-tab locking; E2E test fires parallel 401s; kernel auth module documents the grace window.
- Source: https://workos.com/blog/oauth-refresh-token-race-condition (2026-08-31); https://blog.openreplay.com/fix-token-refresh-race-web-locks-api/ (located, not opened). Confidence: VERIFIED (mechanism, server remedies); PARTIALLY_VERIFIED (cross-tab lock).

**RD-FEI-068 — Auth edge cases that mocks never produce**
- Problem: Session expiry in the middle of a form, role change while signed in, deep link to a protected page then return after login, sign-out in another tab, cookie and cross-origin rules.
- Why it matters: These are the most common post-launch support tickets for new apps.
- Remedy: Dedicated E2E auth suite on the real stack. Serve frontend and API from one origin through the reverse proxy so cross-origin and cookie issues do not exist. Keep form drafts across re-authentication.
- AK-Core: Auth journey set in the kernel E2E pack; same-origin deployment as the default topology.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-069 — Optimistic assumptions**
- Problem: The mock always succeeds, so rollback is never built. Double clicks create duplicates. After a create, the list read is stale.
- Why it matters: Duplicate orders, lost edits, "it saved but I cannot see it".
- Remedy: Optimistic updates only for listed low-risk actions with a tested rollback. Idempotency key on every mutation. The button stays disabled while its own request runs. Mutations return the entity and the cache is updated from the response. Conflicts (409 or precondition failure) have a designed state.
- AK-Core: Mutation helper in the kernel that adds the idempotency key and handles rollback; `conflict` state already in the vocabulary.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-070 — Pagination, sorting and filtering done client-side in the mock**
- Problem: The mock sorts and filters 20 rows in memory. The real API uses server-side cursors and limits, and fast typing produces out-of-order responses.
- Why it matters: Wrong rows shown, missing totals, slow pages with real volumes.
- Remedy: List contract is server-driven from the start (cursor, capped limit). Mock handlers implement the same semantics. Stale requests are cancelled. Filters live in the URL. One fixture scenario has thousands of rows.
- AK-Core: Kernel list component and list contract; "large list" scenario required for every table page.
- Source: own knowledge. Confidence: UNVERIFIED.

**RD-FEI-071 — Caching layer choice in Angular**
- Problem: Two candidates: Angular's signal-based resource APIs (`resource`, `httpResource`) and TanStack Query for Angular. Their stability status for Angular 22 was not verified in this research.
- Why it matters: The choice fixes how every page loads, invalidates and retries.
- Remedy: Decide by ADR after checking current docs. Rules either way: explicit cache keys, invalidate on mutation, clear all cached data on sign-out, never share cached personal data across users.
- AK-Core: ADR at AK1; kernel data-access helper hides the choice from pages.
- Source: https://tanstack.com/query/v5/docs/framework/angular/resource-api ; https://github.com/angular/angular/discussions/60120 (both located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-072 — Offline and unstable networks**
- Problem: A mock never fails halfway through a request.
- Why it matters: Mobile users lose input; retries duplicate writes.
- Remedy: Timeouts everywhere. Automatic retry with backoff for safe reads only. Queued writes only with idempotency keys. Offline banner state. E2E runs with offline and throttled network.
- AK-Core: `offline` state already in the vocabulary and in the 17.2 mobile row; add the offline E2E to the kernel journey pack.
- Source: `AK-CORE.md` 17.2 (internal); own knowledge. Confidence: UNVERIFIED.

### H. End-to-end testing, test data, flake control, accessibility, performance

**RD-FEI-073 — Two E2E modes, and the fast one is not proof of integration**
- Problem: UI tests against mocks are fast and stable, so teams stop running the full stack.
- Why it matters: "All green" while the real API is broken.
- Remedy: Mode 1: journey tests on the `ui-preview` build on every pull request. Mode 2: the same journeys on the full stack with seed data nightly and before release. Only mode 2 counts as integration evidence. Page states are covered by component tests, journeys by E2E.
- AK-Core: 17.3 already requires full-stack E2E; add the rule that mocked runs are never accepted as `INTEGRATION` evidence.
- Source: `AK-CORE.md` 17.3, 18.1 (internal); own knowledge. Confidence: UNVERIFIED.

**RD-FEI-074 — Test data isolation**
- Problem: Tests share one seeded dataset and change it.
- Why it matters: Order-dependent failures and parallel runs that corrupt each other.
- Remedy: Each test creates its data through the API, not the UI. One tenant per parallel worker. Shared seed data is read-only reference data.
- AK-Core: Test-data builders generated from the contract; tenant-per-worker fixture in the Playwright preset.
- Source: own knowledge (general flaky-test policy: round 1 RD-SCL-063, RD-CCA-069). Confidence: UNVERIFIED.

**RD-FEI-075 — Playwright discipline that prevents most UI flake**
- Problem: Fixed sleeps, CSS-chain selectors and a UI login in every test. Round 1 already recorded agents "fixing" flaky E2E tests with sleeps (R4 C-18).
- Why it matters: Slow, brittle suites that get ignored.
- Remedy: Role and label locators; auto-waiting assertions; no fixed waits (lint); sign-in once per role and reuse the stored session; trace on first retry; at most one retry in CI, with retried-then-passed counted as flaky. Nx documents flaky-task handling for Playwright (located).
- AK-Core: Shared Playwright preset and lint rules; flaky count feeds the existing 6.8 metric.
- Source: https://nx.dev/docs/technologies/test-tools/playwright/guides/flaky-tests ; https://currents.dev/posts/playwright-anti-patterns (both located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-076 — Mobile E2E**
- Problem: Mobile E2E is slower and more fragile than web; tests run against a development client do not reflect the release build.
- Why it matters: Regressions reach the store build.
- Remedy: Maestro flows (already chosen in ADR-0017) on a release-like build with stable `testID`s, run in CI on EAS Workflows or an equivalent (Expo publishes E2E workflow docs and a 2026 changelog on Maestro testing; located). Keep the journey count small; the vendor's own comparison with Detox was located but not used as evidence.
- AK-Core: Kernel Maestro journey pack; `testID` convention in the component library.
- Source: https://docs.expo.dev/eas/workflows/examples/e2e-tests.md ; https://expo.dev/changelog/maestro-testing-improvements (both located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-077 — Automated accessibility checks cover only part, and must run before approval**
- Problem: Automated engines find a subset of issues (the engine vendor's own report claims a majority by volume; figure not verified here). If violations are fixed after client approval, contrast and focus fixes change approved visuals.
- Why it matters: Either the product ships with accessibility defects or the approved UI changes.
- Remedy: Run axe on every page and state scenario of the `ui-preview` build, plus a manual keyboard and screen-reader pass on key journeys, before the preview goes to the client. Repeat on the integrated build.
- AK-Core: Accessibility report is a required attachment of the preview record.
- Source: https://www.deque.com/fr/automated-accessibility-testing-coverage/ (located, not opened). Confidence: PARTIALLY_VERIFIED.

**RD-FEI-078 — Performance numbers from the UI-only build are not evidence**
- Problem: A static build with in-memory data loads faster than the product. Chromium-only runs miss engine-specific problems.
- Why it matters: Budgets "pass" on the preview and fail after integration; layout issues appear only in WebKit.
- Remedy: Gate bundle-size budgets on the UI-only build. Measure LCP, INP and CLS only on the integrated build with real API latency. Run smoke journeys in WebKit and a mobile viewport, plus a manual check on a real phone before approval.
- AK-Core: 16 budgets stay; evidence must name the build type. Playwright preset includes a WebKit smoke project.
- Source: `AK-CORE.md` line 1883 (internal); own knowledge. Confidence: UNVERIFIED.

---

## Top 10 takeaways for AK-Core

1. Build the UI-only deliverable from the real apps with a compile-time `ui-preview` configuration; never a separate prototype (RD-FEI-001).
2. Make the portable artifact host-proof: hash routing, relative base, no service worker, and a nested-path crawl in CI (RD-FEI-002, 003, 004, 009).
3. Use an in-process mock transport behind the generated API client for the portable build; keep MSW for development and tests, and pin its major version (RD-FEI-015, 016, 018).
4. Because the backend is finished first, record fixtures from the seeded real backend and validate all fixtures against the contract (RD-FEI-019, 020).
5. One fixture source feeds both mocks and the backend seed, so the approved screenshots stay comparable after integration (RD-FEI-021, 052).
6. Approval is an AK-Core record tied to a commit, a ZIP hash, a screenshot set and a PDF; feedback tools only collect comments (RD-FEI-040, 042).
7. Add a baseline taken from the client-approved build, generated only in a pinned container, with write-protected baselines and thresholds (RD-FEI-048, 049, 051).
8. Mock code must be impossible in production: compile-time selection, bundle scan, and a mock burn-down to zero before `INTEGRATION` closes (RD-FEI-028, 029).
9. Every declared page state needs a reachable preview scenario and a test; the client approves states, not only happy paths (RD-FEI-025, 065).
10. Protect every preview (authentication, `noindex`, expiry, no source maps, no third-party calls) and give the client one frozen URL per round (RD-FEI-030, 034, 035, 037, 038).

---

## Owner questions

Each question is answered by picking one option. The recommended option is first.

**Q1. How should the portable UI-only build get its data?**
- A (recommended). In-process mock transport inside the generated API client (no service worker), fed by contract-derived handlers and recorded fixtures.
- B. Mock Service Worker in the browser for the demo as well.
- C. A separately hosted mock server that the static build calls.
- Reason: Only A works on any host, over plain HTTP, after a forced reload and inside a sub-folder, which is the "upload anywhere" requirement.

**Q2. Which routing does the client preview use?**
- A (recommended). Hash routing in the preview build only; path routing in production.
- B. Path routing everywhere, with generated fallback rule files for the supported hosts.
- C. Path routing, previews only on the owner's own preview server.
- Reason: A needs zero server configuration; the visible `#` in preview links is the only cost.

**Q3. What is the default preview host?**
- A (recommended). The owner's own preview server on the baseline reverse proxy (per-round sub-domain, basic authentication, `noindex`), with the ZIP remaining uploadable anywhere.
- B. A managed static host with access control (for example Cloudflare Pages with an Access policy).
- C. A managed host with paid password protection (for example Vercel at $20 per month per protected project).
- Reason: A adds no vendor and no per-project fee and keeps AK-Core market-neutral; B is the fallback when no server is available.

**Q4. Is client approval of the built UI a formal gate?**
- A (recommended). Yes: a new gate `UI-APPROVED` (client confirmation recorded by the owner) before `INTEGRATION`.
- B. Fold it into the existing `FRONTEND-REVIEWED` gate as a required evidence item.
- C. Keep it informal, outside the gate system.
- Reason: A separate gate makes "what the client approved" an explicit, hash-bound record that integration cannot overtake.

**Q5. How is client approval recorded?**
- A (recommended). AK-Core approval record: commit, ZIP hash, screenshot set, PDF snapshot and the client's written confirmation (e-mail or e-signature) filed by the owner.
- B. Approval inside a third-party proofing tool with its audit trail.
- C. A chat or call confirmation noted by the owner.
- Reason: A is tool-neutral, survives any vendor change and matches the existing design-export archive pattern.

**Q6. How do clients give feedback on the preview?**
- A (recommended). A third-party annotation tool on the live preview with guest access, exported into the review-round record.
- B. A small built-in feedback widget in the preview toolbar that posts to a form endpoint.
- C. The PDF snapshot with comments only.
- Reason: A captures URL, viewport and screenshot per comment with no build effort; B needs a backend that the static preview does not have.

**Q7. At what granularity does the client approve?**
- A (recommended). Per platform and journey group, at most two rounds each; integration of an approved slice starts at once.
- B. One approval for the whole product at the end of the UI build.
- C. Page by page.
- Reason: A keeps the pipeline moving without fragmenting decisions; B delays integration, C multiplies overhead.

**Q8. How is the mobile app previewed for approval?**
- A (recommended). Both: web export in a phone frame for fast review, then final approval on real devices through an internal build.
- B. Web export only.
- C. Device builds only.
- Reason: The web export is fast but only an approximation; approving it alone invites disputes about the native result.

**Q9. How strict is "approved UI equals shipped UI"?**
- A (recommended). Pixel baseline on key pages in the full matrix, structural (ARIA) snapshots on all pages and states.
- B. Pixel baseline for every page, state, theme, direction and viewport.
- C. Manual comparison only.
- Reason: A catches real changes with a reviewable number of images; B produces thousands of images per run.

**Q10. Which API client generator is the default (to be confirmed by a spike)?**
- A (recommended). Orval: one tool for the Angular client, Zod schemas and mock handlers with fake data.
- B. Hey API with separately built mock generation.
- C. openapi-typescript (types only) with a hand-written thin client.
- Reason: A covers client, validation and mocks from one source; its default error handling and file volume need the guard rails in RD-FEI-057 and RD-FEI-059.

**Q11. How deep is contract testing by default?**
- A (recommended). Schema-based: real responses validated against the OpenAPI document in backend tests, fixtures validated, breaking-change diff in CI.
- B. A plus consumer-driven contract tests with a broker.
- C. Generated types only.
- Reason: A stops single-team drift at low cost; B pays off only with several teams or external consumers.

**Q12. Do clients validate API responses at runtime?**
- A (recommended). Strict in development, tests, fixture recording and E2E; report-only sampling in production.
- B. Strict everywhere, including production.
- C. Never; rely on types.
- Reason: A finds drift before release without turning a harmless extra field into a production outage.

**Q13. Where does demo data come from?**
- A (recommended). Recorded from the seeded, verified backend, plus curated boundary scenarios.
- B. Generated from the schema with seeded fake data.
- C. Hand-written per page.
- Reason: A shows real shapes and behaviour and makes re-recording a drift check; it is possible because AK-Core finishes the backend first.

**Q14. What is the mock latency default in the client preview?**
- A (recommended). Realistic seeded delay (about 300–800 ms) with a visible "slow network" scenario.
- B. Instant responses.
- C. Delay only in a hidden test scenario.
- Reason: A lets the client see and approve loading states and avoids a preview that feels faster than the product.

---

## Source list

Opened (WebFetch or Context7 excerpt):

1. https://angular.dev/tools/cli/deployment
2. https://angular.dev/guide/ssr
3. https://angular.dev/guide/routing/router-reference
4. https://angular.dev/api/ssr/ServerRoutePrerenderWithParams
5. https://docs.expo.dev/guides/publishing-websites/
6. https://vercel.com/docs/deployment-protection (last updated 2026-11-24)
7. https://developers.cloudflare.com/pages/configuration/preview-deployments/
8. https://dev.to/nyaomaru/which-openapi-codegen-should-you-choose-openapi-typescript-vs-hey-api-vs-orval-vs-kubb-100p (posted 20 May, year not shown)
9. https://evilmartians.com/chronicles/api-contracts-and-everything-i-wish-i-knew-a-frontend-survival-guide (2025-07-23)
10. https://workos.com/blog/oauth-refresh-token-race-condition (2026-08-31)
11. https://marker.io/blog/client-proofing-software (vendor blog, updated 2026-07-29)
12. https://mswjs.io/docs/migrations/2.x-to-3.x
13. https://mswjs.io/docs/http/intercepting-requests/
14. https://playwright.dev/docs/test-snapshots
15. https://playwright.dev/docs/api/class-locatorassertions
16. https://playwright.dev/docs/aria-snapshots

Located in search results, not opened:

17. https://github.com/mswjs/msw/discussions/745
18. https://github.com/mswjs/msw/discussions/1012
19. https://github-redirect.dependabot.com/mswjs/msw/discussions/1756
20. https://www.npmjs.org/package/openapi-msw
21. https://npmjs.com/package/msw-auto-mock
22. https://docs.expo.dev/eas/hosting/introduction/
23. https://docs.expo.dev/eas/workflows/examples/e2e-tests.md
24. https://expo.dev/changelog/maestro-testing-improvements
25. https://storybook.js.org/releases/10.5
26. https://www.netlify.com/blog/password-protect-deploy-previews.md
27. https://github.com/BenLorantfy/nestjs-zod
28. https://www.speakeasy.com/blog/pact-vs-openapi
29. https://pactflow.io/blog/schemas-can-be-contracts/
30. https://nordicapis.com/contract-testing-vs-schema-validation-know-the-difference/
31. https://blog.openreplay.com/fix-token-refresh-race-web-locks-api/
32. https://tanstack.com/query/v5/docs/framework/angular/resource-api
33. https://github.com/angular/angular/discussions/60120
34. https://nx.dev/docs/technologies/test-tools/playwright/guides/flaky-tests
35. https://currents.dev/posts/playwright-anti-patterns
36. https://www.deque.com/fr/automated-accessibility-testing-coverage/
37. https://argos-ci.com/blog/playwright-visual-regression-testing-ci
38. https://maestro.dev/insights/detox-vs-maestro-reducing-flakiness-react-native (vendor)

Internal references: `AK-CORE.md` (lines 285, 1629, 1674, 1847, 1883, 1896, 1916–1917, 17.2, 17.3, 18.1, 2104), `AK-CORE-SRS.md` FR-140 and FR-145, `AK-CORE-TRD.md` ADR-0017, `docs/research/AK-CORE-RD.md` D-RD-028 and 11.2, round 1 items RD-SCL-063, RD-CCA-064, RD-CCA-069.
