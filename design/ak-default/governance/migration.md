# Migration notes: 0.11.0 → 0.15.0 → 1.0.0

> **Renumbered on 2026-12-08 (AK-PREP, D-08):** the internal history 1.0.0-rc.1…1.4.0 is now 0.1.0…0.15.0 (1.0.0 → 0.11.0, 1.0.1 → 0.11.1, 1.1.0 → 0.12.0, 1.1.1 → 0.12.1, 1.2.0 → 0.13.0, 1.2.1 → 0.13.1, 1.3.0 → 0.14.0, 1.4.0 → 0.15.0; full table in `governance/governance.md`). The rows below use the new numbers; "rc only" means a pre-release before 0.11.0 (old 1.0.0-rc.N = 0.N.0).

For teams that adopted 0.11.0 (AK-Core `libs/shared/design-tokens`, Angular wrappers, Expo theme). Every change below is additive unless it says **Action**. Rows marked "rc only" shipped inside 0.11.0 (Batch 8 QA); they matter only if you built from a release candidate (0.1.0–0.10.0).

## Tokens

| Change | Since | Action |
| --- | --- | --- |
| `tokens.css` is inside `@layer ak.tokens` | 0.11.1 | Load order stays the same; local overrides outside a layer still win |
| `--font-weight-{display,regular,medium,semibold,bold}`, `--line-height-{none,tight,snug,normal,relaxed,arabic}` | 0.13.0 | Use them instead of raw numbers; the build fails on raw values |
| `--type-<style>-{size,line-height,weight,tracking}` and `-ar` variants | 0.14.0 | Type classes read these; restyle a type style by overriding its tokens, not the class |
| `card-bg` maps to `color-bg-surface-raised` (no visual change); `.ak-card` reads `--card-bg` / `--card-border` | 0.11.1 | None, unless you overrode `--card-bg` |
| Read-only fields use `--color-border-strong` | 0.11.1 | None |
| z-index scale used by overlays and the FAB dock; exit motion through `data-closing` + `--motion-duration-exit` | 0.12.0 | **Action:** set `data-closing`, wait for `animationend`, then remove overlays |
| `--motion-duration-exit` is 0 ms under reduced motion | 0.12.1 | None |
| `--bp-xs` (400px), `--bp-sm` (480px) | 0.13.0 | In CSS write `{bp-md-down}` placeholders only inside this repo; products read `breakpoints` from `exports/expo/theme.ts` or the DTCG set |
| Semantic motion tokens alias primitives (`--motion-duration-enter: var(--duration-base)`) | 0.13.0 | None |
| Demo brand block follows system dark, `prefers-contrast` and forced colors | 0.12.1 | **Action:** regenerate client brand files from `exports/brands/demo-aubergine.css` |

## Components

| Change | Since | Action |
| --- | --- | --- |
| TabBar (web) is `<nav>` + `aria-current="page"`, not a tablist | 0.11.0 (rc only) | **Action:** drop `role="tablist"`/`role="tab"` in wrappers |
| Calendar day selection lives on the `<td aria-selected>`; day buttons have no role | 0.11.0 (rc only) | **Action:** update the DatePicker wrapper |
| Every table scroll region: `tabindex="0" role="region" aria-label` | 0.11.0 (rc only) | **Action:** add to the Table/DataGrid wrappers |
| MultiSelect: decorative `.ak-check__box`, footer outside the listbox | 0.11.0 (rc only) | **Action:** update the wrapper markup |
| Selected plain table rows use `data-selected`, not `aria-selected` (only grids use `aria-selected`) | 0.11.1 | **Action:** update Table wrappers |
| Sidebar collapse button keeps one label and toggles `aria-expanded` | 0.11.1 | **Action:** update the Sidebar wrapper |
| DatePicker field has `aria-controls` pointing to the popup | 0.11.1 | **Action:** add it in the wrapper |
| Admin switches to touch density below 768 px | 0.11.1 | None (CSS); do not hard-code compact density in Admin pages |
| CommandPalette results are grouped (`role="group"` + label); shortcut hints are `aria-hidden` | 0.14.0 | **Action:** update the palette wrapper |
| Divider and Spinner cards | 0.14.0 | Use `.ak-divider` / `.ak-spinner` + `.ak-loading`; spinner owner carries `aria-busy` and a status message |
| Layout primitives `.ak-stack`, `.ak-cluster`, `.ak-card-grid` | 0.12.1 | Use them in templates instead of page-specific CSS |
| PricingTable phone layout `.ak-plans` | 0.13.0 | **Action:** render the plan cards next to the table (CSS shows one per width) |
| State templates: Admin list, Admin detail, booking, APP | 0.12.0–0.13.0 | Implement every state per DS-48 |

## Content and locale

| Change | Since | Action |
| --- | --- | --- |
| Glossary and fixture sheet (`foundations/09`, `10`) | 0.12.0 | Copy and demo data come only from these (DS-49) |
| Arabic product buttons use the verbal noun | 0.12.1 | **Action:** rename imperative buttons (ادفع → دفع) |
| Glossary renames: Retry now → Try again, Delete booking → Cancel booking, Pending → In review, Reset → Clear filters, Deposit → First payment | 0.12.0–0.12.1 | **Action:** rename in product copy; the build gate rejects the old terms in previews |
| English: en-GB formatting, 12-hour clock, US spelling | 0.13.1 | **Action:** format through `exports/locale/format.ts` |

## QA

`qa/` holds the reproducible checks (`npm run all` = build, strict typecheck, QA runner; Node ≥ 22.18, `npm ci` with the committed lock file). Add `qa/github-actions.example.yml` to AK-Core CI. Treat new findings outside `qa/accepted.json` as release blockers (DS-47).

## 0.15.0

| Change | Before | After | Action |
| --- | --- | --- | --- |
| Expo theme colour keys | `colors.hcDark` | `colors['hc-dark']` (keyed by `Mode`, so `colors[mode]` type-checks) | Replace `colors.hcDark` with `colors['hc-dark']` |
| Table sort button | no minimum height | `min-block-size: var(--size-target-pointer)` | None (CSS only) |
| Expo `textStyle()` | size, line height, weight, tracking | also `fontFamily` (through the provider's `font` resolver) and `writingDirection` | Pass `font` to `AkThemeProvider` if your loader registers per-weight names |
| Expo theme exports | — | `fontFamiliesAr`, `borderWidth` | None (additive) |
| Angular `akButton` | `(click)` | `(pressed)` output that never fires while busy | Bind `(pressed)` where `busy` is used |
| Angular `AkDialogs.confirm()` | role on the component host | role, `aria-modal` and name on the CDK container; buttons destructive first, safe action focused | None for callers |
| Expo `AkButton` | busy announced as disabled; disabled by opacity | busy only; disabled uses the `action.disabled` colour roles | Update tests that expect `disabled` while busy |
| Expo `AkTextField` | error in the hint | error in the accessible name ("label, error") and announced | Update test selectors that match the exact name |
| Angular toast close | "Close notification", text "×" | "Dismiss notification", sprite icon `#ak-icon-close` | Inline `exports/icons/sprite.svg` once in the host document |
| `.ak-scrim` | — | scrim class for non-native dialogs (`--color-scrim`) | None (additive) |
| Expo `fontFamiliesAr.mono` | — | IBM Plex Mono (ids and codes are Latin) | None |

## 0.15.0 → 1.0.0

1.0.0 is the first stable public version (D-08). Its content equals 0.15.0: no token, class, component, markup or API change. Only version strings change.

| Change | Before | After | Action |
| --- | --- | --- | --- |
| Version strings (`tokens.json` `meta.semver`, file headers in `exports/`, DTCG `$description`, `platforms/*/package.json`) | `1.4.0` (now called 0.15.0) | `1.0.0` | None, unless your tooling compares the version string; treat 1.0.0 as newer than every 0.x and than the old 1.4.0 label |
