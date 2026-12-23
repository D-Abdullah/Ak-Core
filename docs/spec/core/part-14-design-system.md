# Part 14 — Design System and Claude Design Production

## 14.1 Where Claude Design stands (closure date VERIFIED 3 December 2026 and re-verified 7 December 2026 at <https://support.claude.com/en/articles/17440474>; other behavior re-verified at each project)

- Claude Design lives inside Claude: new designs, design systems and slide decks are created as **artifacts**. The standalone site (claude.ai/design) closes on **14 December 2026**. Design systems and projects move with "Move to Claude"; after a move the standalone copy is read-only for everyone and the move cannot be undone; chats and comments do not move; projects that are not moved must be downloaded (ZIP) before the closure. Every download is verified before use (14.1.1).
- `/design-sync` and the Claude Design MCP were reported to target the closing standalone site; AK-Core does not depend on them (`AK-CORE-CATALOG.md` Part 8). If a successor integration appears, it enters through the tool adoption process.
- AK-Core does not depend on Figma (CON-08). The design system source of truth is `design/ak-default/` in this repository (AK Default). Every change to it lands by pull request and is released by an owner-signed tag `ak-default-vX.Y.Z` (14.10). The design system artifact in Claude is a downstream copy that Claude Cowork syncs from the signed release tag; it is never edited as a source, and a change made there comes back as a pull request to `design/ak-default/` before the next sync. Product designs flow: brand inputs → brand layer over AK Default tokens (14.4) → pages built from AK Default (Claude artifacts for review, or Claude Design exports as standalone HTML/ZIP; 14.11) → approved snapshot in `design/approved/<date>/` with checksums and an export manifest.
- Never make the system depend on a single external UI or URL: every approved design is archived locally (HTML, screenshots per state/theme/direction/viewport, manifest, SHA-256 checksums).
- Because product behavior changes, the Orchestrator re-checks the current export path at bootstrap and records it in `docs/09-design/CLAUDE-DESIGN-NOTES.md`.

### 14.1.1 Design export manifest (`design/claude-design/<Platform>/manifest.json`)

Written by `ak design:ingest` (15.7) from the checksums it computes itself and from `PAGE-CATALOG.yaml`; the owner supplies only `artifactRef`. A `manifest.json` shipped inside a Claude Design archive is vendor data: it is kept as `vendor-manifest.json`, treated as untrusted and never used as a checksum source.

```json
{
  "platform": "Web",
  "exportedAt": "2026-12-20T10:00:00+02:00",
  "source": "claude-design-artifact",
  "artifactRef": "<artifact link recorded by the owner>",
  "archiveSha256": "<64 hex: SHA-256 of the ZIP or download as received>",
  "fileCount": 1,
  "designSystemVersion": "1.0.0",
  "catalogVersion": 3,
  "files": [
    { "pageId": "WEB-03-01", "path": "03_Catalog/03-01_item-detail.html", "sha256": "<64 hex>", "states": ["success", "loading", "error"] }
  ]
}
```

Export verification (every Claude Design export or artifact download, before any use):

1. Claude Code computes the SHA-256 of the archive as received, counts its files and computes the SHA-256 of every file itself.
2. It compares the file list and hashes with an independent expected list: the release `SHA256SUMS` for AK Default (14.10); for page exports, the file list (with hashes, when available) that the owner recorded for the export and the files expected from `PAGE-CATALOG.yaml`. The manifest is not an input to this comparison; it records the result (step 4).
3. An archive with a missing, extra or mismatching file is rejected as a whole: nothing from it is imported or used, and the owner re-exports. Partial imports are not allowed.
4. The archive hash, file count and check output are kept as evidence with the intake record; `archiveSha256` and `fileCount` are written to the manifest.

## 14.2 Inputs from the owner (stage D1 — brand intake)

| Input | Format | Required |
|---|---|---|
| Logo | SVG (preferred) + PNG 2048px, light and dark variants if available | Yes |
| Brand colors | HEX values with names and intended roles | Yes |
| Fonts | Licensed font names or "choose for me" | Optional |
| References | 3–10 links/screenshots the client likes and 3 they dislike | Recommended |
| Tone | 3–5 adjectives (e.g., luxurious, calm, confident) | Yes |
| Imagery | Own photos / stock allowed / illustration style | Yes |
| Constraints | Accessibility needs, languages, platforms, dark mode default | Yes |

Output: `docs/09-design/BRAND-BRIEF.md` and `design/brand/` assets.

## 14.3 Art direction (stage D2)

`docs/09-design/ART-DIRECTION.md` contains: concept statement (one sentence), mood keywords, signature element (one recurring visual motif tied to the product, e.g., a geometric motif derived from the logo and repeated across key surfaces), composition rules, imagery and illustration rules, motion personality (durations, easing, what moves and why), 3D/WebGL policy (only where it serves the product; progressive enhancement and fallback), density per platform (marketing airy, admin compact), voice and microcopy rules, do/don't examples.

Anti-generic policy — reject a design that: looks like a generic SaaS template with recolored accents; uses gradient-hero-plus-dashboard-screenshot by default; repeats bento/glass/neon without reason; sacrifices legibility to blur, glow or particles; uses unrelated stock imagery; lacks a typographic identity; is desktop-only or ignores RTL.

## 14.4 Design tokens

- Format: W3C Design Tokens Community Group (DTCG) format 2025.10 (`$value`, `$type`, `$description`). The only input is the AK Default resolver `design/ak-default/exports/dtcg/ak-default.resolver.json` with the sets it references (`exports/dtcg/*.tokens.json`); `libs/shared/design-tokens/` is generated from it and never edited by hand. `design/ak-default/tokens.json` is a generated display view: never edited and never an input. A product changes only the brand layer (the primitives of the base set; `design/ak-default/foundations/01-brand-layer.md`).
- Tiers: **primitive** (raw palette, type scale, spacing scale, radii, shadows, durations) → **semantic** (`color.bg.surface`, `color.text.muted`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.enter`) → **component** (`button.primary.bg-hover`, CSS variable `--button-primary-bg-hover`). A node in a token path is either a token or a group, never both (DTCG 2025.10): interaction states are hyphenated leaf names (`bg-hover`, `bg-active`), never child segments of another token.
- Modes: four — `light`, `dark`, `hc` (high contrast) and `hc-dark` (high contrast on dark). With no explicit mode the OS decides; `prefers-contrast: more` combined with a dark preference resolves to `hc-dark`. Tokens are direction-agnostic (logical properties).
- Build: the token pipeline (FR-120) reads only the resolver and generates CSS custom properties (Web/Admin), a TypeScript theme object (Expo) and the `:root` token block embedded in every Claude Design export or generated page. AK Default's own build (`design/ak-default/source/build.ts`) writes the reference outputs (`exports/ak-default.css`, `exports/expo/theme.ts`); CI compares the generated files with them.
- Contrast: every text/background pair validated (WCAG 2.2 AA: 4.5:1 body, 3:1 large text and UI components) in CI.

## 14.5 Platform design guides

Each platform gets its own guide because density, navigation and components differ.

| Platform | Viewports to cover | Navigation model | Density | Notes |
|---|---|---|---|---|
| **Web** (public website) | 360, 390, 768, 1024, 1280, 1440, 1920 | Top nav + mobile drawer, footer | Airy, editorial | SEO-friendly structure, hero art direction, cookie consent |
| **APP** (mobile iOS/Android, Expo) | 360×800 (Android), 390×844, 430×932 (iOS) | Tab bar + stacks, bottom sheets | Comfortable, thumb-first | Safe areas, platform conventions (iOS/Android differences noted), haptics, offline states, push permission flows |
| **Admin** (dashboard web) | 1280, 1440, 1920 primary; 768 and 390 functional | Sidebar + top bar + command palette | Compact, data-dense | Tables, filters, bulk actions, forms, charts, audit views |

## 14.6 Folder and file naming in `design/claude-design/`

```text
design/claude-design/
├── Web/
│   ├── (00_Guide: generated into design/ak-default/guides/Web/00_Guide/, not exported here; 14.6.1)
│   ├── 01_Home/
│   │   └── 01-01_home.html
│   ├── 02_Discover/
│   │   ├── 02-01_search-results.html
│   │   └── 02-02_category.html
│   ├── 03_Catalog/
│   │   └── 03-01_item-detail.html
│   └── NN_<Section-Name>/NN-MM_<page-slug>.html
├── APP/
│   ├── (00_Guide: generated into design/ak-default/guides/APP/00_Guide/; mobile-specific cards: tab bar, sheets, native pickers)
│   ├── 01_Onboarding/01-01_splash.html, 01-02_welcome.html, 01-03_sign-in.html
│   └── NN_<Section-Name>/NN-MM_<screen-slug>.html
└── Admin/
    ├── (00_Guide: generated into design/ak-default/guides/Admin/00_Guide/; data tables, filters, charts, form layouts, permissions UI)
    ├── 01_Auth/01-01_sign-in.html, 01-02_mfa.html
    ├── 02_Dashboard/02-01_overview.html
    └── NN_<Section-Name>/NN-MM_<page-slug>.html
```

Naming rules:

- Platform folders: `Web`, `APP`, `Admin` (exact case).
- Section folders: `NN_<Title-Case-With-Hyphens>`, starting at `01`; `00` is reserved for the generated `00_Guide` (14.6.1), which is never exported into this tree; numbering follows the information architecture order in `PAGE-CATALOG.yaml`.
- Files: `NN-MM_<kebab-slug>.html` where `NN` = section number, `MM` = page number within the section.
- Page ID = `<PLATFORM>-<NN>-<MM>` (e.g., `WEB-03-01`, `APP-01-03`, `ADM-02-01`), identical in `PAGE-CATALOG.yaml`, file metadata and frontend route definitions.
- Variants of the same page are states inside one file (state switcher), not separate files. A genuinely different layout (e.g., iOS vs Android) uses suffix `__ios` / `__android`.

### 14.6.1 Generated `00_Guide` files

Each platform (`Web`, `APP`, `Admin`) has the same eleven guide files. They are generated from `design/ak-default/` into `design/ak-default/guides/<Web|APP|Admin>/00_Guide/`, never hand-copied and never edited, and each shows only the cards whose inventory platform matches the folder. Content and sources per file are defined in `design/ak-default/governance/governance.md` (section "Claude Design `00_Guide` files"). Guide file names follow `00-NN-<kebab-slug>.html`. Generator status: PLANNED.

| File | Content |
|---|---|
| `00-00-index.html` | What the system is, how to use the guide, version |
| `00-01-brand-layer.html` | Brand swap rules, re-skin demo |
| `00-02-color.html` | Roles, modes, contrast, data-viz colors |
| `00-03-typography.html` | Faces, scale, Arabic/Latin pairing, loading |
| `00-04-space-layout.html` | Space, grid, density, breakpoints, safe areas |
| `00-05-motion.html` | Durations, easing, reduced motion |
| `00-06-iconography.html` | Icon set, sizes, mirroring |
| `00-07-components.html` | Every component card for the platform + guideline |
| `00-08-patterns-templates.html` | Patterns, page templates and their state cards for the platform |
| `00-09-locale-content.html` | Locale formatting, numbers, dates, money, bidi |
| `00-10-accessibility-qa.html` | WCAG 2.2 AA rules, release bar, QA method |

The guides are regenerated after every AK Default release (14.10) and loaded into each platform's Claude project or artifact as context. No guide folder carries its own copy of the tokens: token values come only from the resolver (14.4).

## 14.7 Requirements for every exported HTML file

- **Standalone:** opens offline by double-click; CSS and JS inline; fonts embedded or loaded by relative path from inside the export, with system fallbacks (no third-party font host); images as optimized embedded assets or relative paths inside the export.
- **Metadata:** `<meta name="ak:page-id" content="WEB-03-01">`, `ak:platform`, `ak:section`, `ak:catalog-version`, `ak:design-system-version`, `ak:states` (comma list).
- **Tokens:** a single `:root` token block generated from the resolver (14.4; identical in every file); no hard-coded colors outside tokens.
- **Preview toolbar** (hidden when printing): theme (light/dark/hc/hc-dark), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (the page's declared states, using only the state IDs of 15.9, e.g. `success, loading, empty, error, partial, forbidden, offline`).
- **Component markers:** `data-ak-component="Button" data-ak-variant="primary"` on design-system components to enable automated mapping to code components.
- **Content:** realistic copy in both languages (no lorem ipsum), real-looking data including edge cases (long names, large numbers, empty lists).
- **Accessibility:** semantic landmarks, headings order, labels, focus states visible, alt text, `prefers-reduced-motion` respected.
- **Responsive:** fluid between breakpoints, no horizontal scroll at 320 CSS px width (WCAG 2.2 SC 1.4.10 Reflow) or at any catalog viewport, touch targets ≥ 44×44 px (APP and mobile web).

## 14.8 Production order (stage D5)

1. Generate the `00_Guide` files for each platform (14.6.1) and load them into the platform's Claude project (Web first, then APP, then Admin); no prompts are run for the eleven generated files.
2. Critical journey pages (from `PRD` journeys marked `critical`), across platforms.
3. Remaining pages by section order.
4. System pages: 404, 500, maintenance, offline, permission denied, session expired, empty account.
5. Email/notification templates (if in catalog).

## 14.9 Design QA (gate `DESIGN-QA`) and approval (`DESIGN_APPROVED`)

Automated by Claude Code on the exports:

- **Coverage:** every `PAGE-CATALOG` page has an export with matching page ID; every declared state is present in the state switcher.
- **Token compliance:** no color/spacing values outside tokens (parse CSS).
- **Accessibility:** axe-core run per file per state per mode (`light`, `dark`, `hc`, `hc-dark`); zero critical/serious violations.
- **Responsive:** Playwright screenshots at each viewport plus a 320 px reflow check, overflow detection, touch target sizes.
- **RTL/LTR:** both directions screenshot; mirrored icons and logical layout verified.
- **Scorecard (100 points):** Product fit & UX 14 · Art direction & originality 14 · Composition & hierarchy 12 · Typography & content 9 · Color & materials 8 · Component craft 9 · Responsive 8 · RTL & localization 5 · Motion 6 · Accessibility 10 · Performance & stability 5. Pass ≥ 85 per page and zero blockers (any accessibility, functional-flow or mobile-usability blocker fails regardless of score).

Output: `design/reviews/DESIGN-QA-<date>.md` with screenshots. Then the owner reviews and approves; the approved exports are copied to `design/approved/<date>/` and become read-only references for the frontend.

## 14.10 AK Default releases and artifact sync

AK Default (`design/ak-default/`) is the single source of truth (14.1); the design system artifact in Claude is a downstream copy. A release runs in this order and no step is skipped:

1. **Change by pull request.** Changes are made in `design/ak-default/source/**` (never in generated files), rebuilt with `node source/build.ts`, checked with the QA runner in `design/ak-default/qa/` (four modes, both directions) and reviewed independently (Codex review plus a fresh-context Claude reviewer) on a branch `agent/<agent>/<task-id>`. The pull request states what, why and how it was verified, with evidence.
2. **Owner merge.** Only the owner merges into the protected `main`.
3. **Owner-signed tag.** The owner creates the signed tag `ak-default-vX.Y.Z` on the merge commit (semantic versioning; the first stable public version is 1.0.0). Agents never create, move or delete release tags.
4. **GitHub Release.** From a clean checkout of the tag Claude Code prepares: the tarball `ak-default-X.Y.Z.tar.gz` (`git archive --format=tar.gz --prefix=ak-default-X.Y.Z/ ak-default-vX.Y.Z design/ak-default`; a tag, not a tree, so entry times are the commit time), `SHA256SUMS` (one line for the tarball and one per file as extracted from it, paths `ak-default-X.Y.Z/design/ak-default/...`) and release notes (changelog section, QA evidence, review records). The owner publishes the release.
5. **Artifact sync (Claude Cowork).** Cowork downloads the release assets, extracts the tarball next to them, runs `sha256sum -c SHA256SUMS` there (every line OK), replaces the files of the Claude design system artifact with the files of the release, and writes a sync proof: release tag, artifact link, date, and the sha256 of every file it uploaded, compared line by line with `SHA256SUMS` (zero differences required). The proof is attached to the GitHub Release. Syncing from anything other than a published release is not allowed.
6. **Consumers.** After the sync the global `ak-default-design-system` skill finds the system through its configured path (no personal paths), the global Codex instruction line keeps pointing to AK Default, and the `00_Guide` files are regenerated (14.6.1).

A change made directly in the artifact is never synced back automatically: it returns as a pull request to `design/ak-default/` (step 1) or is overwritten by the next sync.

## 14.11 Design production workflow (hybrid)

1. **Generate.** Claude Code builds pages from AK Default (tokens only, four modes, Arabic RTL first, page IDs and metadata per 14.6–14.7) and runs the automated Design QA (14.9) before a page is shown.
2. **Review in Claude.** Claude Code publishes each page set as a private Claude artifact for owner review and comments; the owner may also explore directions in Claude artifacts. Artifacts are working copies, never the archive of record.
3. **Owner-run Claude Design.** When the owner designs in Claude directly, the result enters through export intake (15.7) like any other export.
4. **Archive.** On owner approval (`DESIGN_APPROVED`) the approved files are copied to `design/approved/<date>/` with `manifest.json` (14.1.1) and `SHA256SUMS`; the folder is read-only and is the reference for the frontend (16.2).

---
