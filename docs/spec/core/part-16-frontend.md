# Part 16 — Frontend Engineering

## 16.1 Apps and rendering

| App | Tech | Rendering | Notes |
|---|---|---|---|
| `apps/web` | Angular (standalone components, Signals, zoneless where supported; UI from the AK-Core CDK-based library) | Hybrid per route: SSG for marketing/content, SSR for dynamic public pages, CSR for authenticated areas | Incremental hydration where supported; SEO via K28 metadata |
| `apps/admin` | Angular | CSR | Lazy routes per module; permission-aware navigation from module registry |
| `apps/mobile` | React Native + Expo (EAS Build/Update) | Native | Expo Router; secure storage for tokens; push via Expo Notifications |

State: Signals for local and shared UI state; RxJS for async streams (HTTP, realtime). Server state through a thin query layer with caching and invalidation by realtime events. Forms: typed reactive forms with validation messages from a shared i18n catalog.

## 16.2 Design intake (stage E1) → `docs/10-frontend/FRONTEND-PLAN.md`

The Orchestrator (with subagent `design-intake`) reads every approved export and produces:

1. **Token reconciliation:** tokens found in exports vs the resolver-generated set in `libs/shared/design-tokens/`; any drift resolved before coding.
2. **Component inventory:** every `data-ak-component` (and unmarked recurring element) → library component, variants, props, states, accessibility contract; mapped to `libs/ui` (web) and `libs/ui-native` (mobile). Duplicates merged.
3. **Layout & pattern inventory:** shells (public layout, auth layout, admin shell, mobile tabs), page templates, patterns (list-detail, wizard, settings form, data table with filters).
4. **Route map:** page ID → route → guard (auth/permission/flag) → rendering mode → data dependencies (API operations from the catalog) → realtime subscriptions.
5. **Interaction specs:** motion (durations/easing from tokens), gestures (mobile), keyboard shortcuts (admin).
6. **Build order:** foundations → primitives → patterns → shells → critical journey pages → remaining pages → system pages.
7. **Risk list:** designs that need API changes (→ change request), heavy visuals needing performance work, ambiguous states.
8. **Task graph** written to `ai/TODO.md` with page IDs, ready for parallel batches.

## 16.3 Build rules

- Components are built in isolation first (Storybook for web; Expo component gallery screen for mobile) with every state and both directions/themes.
- Pages consume only library components; no one-off styling except page-level layout.
- All copy through i18n keys; no hard-coded strings (lint).
- Logical CSS properties (`margin-inline-start`), `dir` set at the root, icons that imply direction mirrored.
- Accessibility: Angular CDK a11y utilities; focus management on route change and dialogs; live regions for async updates.
- Performance budgets (CI-enforced): initial JS ≤ 170 KB gzip for public routes, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a mid-range mobile profile; images AVIF/WebP with explicit dimensions; fonts self-hosted from the product's own origin as subset WOFF2 files per script, set up from `design/ak-default/exports/fonts/` (`font-face.css` template and README): text faces `font-display: swap`, display faces `optional`; no font is loaded from a third-party origin (19.2). Only design-system preview pages may load Google Fonts.
- UI library: custom components built on Angular CDK and `@angular/aria` (overlay, a11y, listbox, menu, dialog, drag-drop, scrolling, layout) and styled only with tokens; no third-party visual component kit, so every product looks bespoke.
- Motion stack (public web; admin uses subtle CSS transitions only):
  - **GSAP + ScrollTrigger** for orchestrated and scroll-linked sequences, registered through an SSR-safe service.
  - **Lenis** smooth scrolling on public pages, disabled for reduced motion, on touch devices if it hurts native feel, and on admin.
  - **View Transitions API** for route and state transitions where supported, with instant fallback.
  - **Three.js** scenes only where art direction requires (hero, product showcase): lazy-loaded, started/stopped by visibility, WebGL capability check, static image fallback, frame budget monitored.
  - **Lottie / Rive** for lightweight vector animation (icons, empty states, onboarding).
  - Every motion respects `prefers-reduced-motion`, never blocks interaction, and stays within performance budgets.
- Security: no tokens in `localStorage` on web; CSP with nonces; sanitize any HTML from CMS; Trusted Types where supported.

## 16.4 Fidelity QA (gate `FRONTEND-REVIEWED`)

- Visual regression: Playwright screenshots of each implemented page/state compared with screenshots of the approved export at the same viewport, theme and direction; differences above threshold reviewed and either fixed or accepted with reason.
- Accessibility: axe on every route and state; keyboard-only journey tests.
- Responsive and RTL screenshot matrix.
- Lighthouse CI for public routes.
- Codex review of frontend diffs; zero blockers.

## 16.5 Angular design-to-code contract

Every approved export follows this sequence; no step is skipped:

`Untrusted HTML prototype → isolated security & asset audit (sandboxed browser, no network, scripts inventoried) → token extraction and reconciliation with the resolver-generated tokens in libs/shared/design-tokens → component extraction (data-ak-component markers) → interaction/state specification → native Angular standalone components with Signals → Angular CDK / @angular/aria for behavior and accessibility → Storybook stories with interaction tests → accessibility tests (axe + keyboard) → visual regression against the approved export`.

Prototype scripts are never copied into production. Assets keep provenance and license records (`design/brand/ASSETS.md`).

---
