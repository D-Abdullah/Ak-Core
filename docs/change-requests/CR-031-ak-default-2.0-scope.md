# CR-031 — AK Default 2.0: scope, release bar and scoring method

| Field | Value |
|---|---|
| ID | CR-031 |
| Title | Scope of AK Default 2.0: adopted R&D decisions, page patterns, motion, illustration, typefaces, charts, client themes, K-08, release bar, scoring and estimate |
| Date | 2026-12-20 |
| Author (agent) | Claude (Phase A, task A4.1) |
| Status | Approved by the owner on 2026-12-22: Q1 a, Q2 b with two limits, Q3 to Q9 a (PD-077 to PD-082). Work starts after AK Default 1.0.1 is released |
| Class | design (+ scope, process) |
| Sources | Plan 3.0.1 section 16 (A4.0 to A4.7), section 0 rule 5, PR-17, PR-18; PD-014 to PD-016, PD-022, PD-031; K-08; PRB-DS-012, PRB-DS-017, PRB-DS-019; R&D rounds R2-34 and R2-37; CONFLICT-RD-20, CONFLICT-RD-49, CONFLICT-RD-51 |
| Depends on | CR-030, option (a) or (b), merged. Until then plan 3.0.1 is itself a proposal, and this request cannot take effect |
| Impacted IDs | Tasks A4.2 to A4.7; D-RD-437, D-RD-490 to D-RD-502, D-RD-505, D-RD-506; proposed ADR-0022, ADR-0023, ADR-0024 |

## 1. Reason

Plan task A4.1 asks for one change request that fixes the scope of 2.0 before work starts. Until it is approved, the R&D decisions about AK Default 2.0 are `PROPOSED` and bind nothing (plan, section 0 rule 5), and A4.2 to A4.6 cannot start.

What exists today (VERIFIED: read from the repository at commit `219d7c5`, 2026-12-20):

- 112 component cards, 11 of them templates (`design/ak-default/components/`).
- Four modes (`MODES` in `design/ak-default/source/model.ts`), three densities, Arabic as the primary rendering.
- Motion tokens and rules (`design/ak-default/foundations/05-motion.md`), but no expressiveness levels.
- Chart colours (`color-dataviz-*`), but no tokens for lines, points or bars, and no chart library.
- No font files: `exports/fonts/` holds a CSS template and a README (PRB-DS-017).
- No illustrations.

## 2. Decisions the owner takes

The recommendation is option (a) in every row. "Approve all with (a)" is a complete answer. Details are in section 3.

| # | Question | (a) Recommended | Other options |
|---|---|---|---|
| Q1 | Scope of 2.0 | Everything in section 3 | (b) Reduced: no illustration set and no chart library; chart tokens stay. (c) Only fonts, tokens and the three key patterns |
| Q2 | Release bar of 2.0 | The bar of 1.0.1: zero open findings, minor included; after three review rounds the work stops and the owner is asked | (b) No blocker, major or high finding open; minor ones recorded as known issues |
| Q3 | Typefaces (ADR-0022) | Keep the IBM Plex pair, with the Latin file variable and the Arabic files static, from IBM's own unmodified files | (b) Inter with Noto Sans Arabic, both variable |
| Q4 | Chart library (ADR-0024) | Apache ECharts 6.1.0 | (b) Observable Plot 0.6.19. (c) No library in 2.0 |
| Q5 | Rule for renamed tokens. The present plan renames none (ADR-0023); the rule covers a rename that a batch may still need | 2.0.0 removes no token. An old name becomes a deprecated alias until 3.0.0 | (b) Remove in 2.0.0 with a migration row, as 1.0.0 did |
| Q6 | Judges of the blind comparison | Owner, Codex and a fresh `ds-design-auditor`; the majority decides | (b) Codex and a fresh `ds-design-auditor` only. (c) The owner alone |
| Q7 | Product-type templates of K-08 | Four neutral recipes built from the twelve patterns; no market-specific cards | (b) One full template set per product type |
| Q8 | Screen readers and real devices (K-08) | VoiceOver and TalkBack on one form, one dialog and one data grid are a release condition. The owner provides the devices | (b) Not a condition; recorded as not covered |
| Q9 | Four round-1 decisions of 1.0.0 (PRB-DS-019) | Keep all four | (b) Reopen named ones |

**What another answer changes.** The text below is written for option (a) everywhere. Another answer changes it as follows:

| Answer | Effect on this request | Can work start at once? |
|---|---|---|
| Q1 (b) | B1.8, B2.4 and B2.5 are dropped. The SVG charts of B1.4 stay and are checked by the QA run of every card; ADR-0024 does not apply. In the rubric, the check "motif and illustration style" (4 points) is scored on the motif alone. The `PD` entry names the exceptions to D-RD-497 and D-RD-500; Q4 is not asked | Yes |
| Q1 (c) | Nine patterns, the scores of task A4.4 and the batches no longer fit | No: a revised request first |
| Q2 (b) | 6.1 item 1 reads: no blocker, major or high finding open; each open minor finding is in the release notes with a reason | Yes |
| Q3 (b) | ADR-0022 is rewritten with files, versions and licences of the other pair; C-2 and C-5 change | No: a revised ADR first |
| Q4 (b) | ADR-0024 is rewritten for Plot 0.6.19: rules, test page, size measurement and licence files. The limits and the accessibility checks stay the same | Batch 1 yes; B2.4 only after the revised ADR |
| Q4 (c) | B2.4 is dropped as in Q1 (b), and ADR-0024 does not apply. The exception to D-RD-500 is named in the `PD` entry | Yes |
| Q5 (b) | 4.1 and 4.2 no longer fit | No: a revised request first |
| Q6 (b) | A pair is lost when one agent prefers the reference and the other does not prefer our page. When the two prefer different pages, the owner decides that pair | Yes |
| Q6 (c) | A pair is lost when the owner prefers the reference. No image goes to any agent for judging | Yes |
| Q7 (b) | Scope and estimate grow by an unknown amount | No: a revised request first |
| Q8 (b) | B3.7 is dropped, and 6.1 item 4 no longer asks for the screen-reader pass. The release notes say that it was not done | Yes |
| Q9 (b) | The named decisions become tasks of batch 2 | Yes |

## 3. Scope

### 3.1 R&D decisions that 2.0 adopts

Approval makes these binding **for `design/ak-default/` only**. For the rest of AK-Core they stay `PROPOSED` until phase B.

| Decision | Adopted as |
|---|---|
| D-RD-437 | 2.0 is a major release after 1.0.1: pattern library, motion tokens, three expressiveness levels, reference pages |
| D-RD-490 | Done: the owner picked the ten products (D-RD-506) |
| D-RD-491 | Character: quiet premium. Generous space, strong typography, few colours, precise motion |
| D-RD-492 | Motion default and three signature moments per product (3.4) |
| D-RD-493 | Light and dark designed from the start, **with the reading of conflict C-1**: high contrast stays too |
| D-RD-494 | Arabic and right-to-left first class: every component is checked in both directions |
| D-RD-495 | Twelve page patterns (3.3) |
| D-RD-496 | No loss in the blind comparison. Its score of 90 is refined by D-RD-505 |
| D-RD-497 | One own illustration style with a licence record (3.5) |
| D-RD-498 | Open-licence, self-hosted typefaces, **with the exception of conflict C-2** (3.6) |
| D-RD-499 | Client themes change tokens only (3.8) |
| D-RD-500 | Chart tokens and one pinned library (3.7) |
| D-RD-501 | Migration guide, transforms, and six months of fixes for 1.x |
| D-RD-502 | Three owner review batches (section 5) |
| D-RD-505 | Key patterns (landing, pricing, onboarding) at least 92; the others at least 90; blind comparison for all |
| D-RD-506 | The ten reference products, for comparison only |

Not adopted here: D-RD-438 (review of the reference set every three months), because the first review comes after the release of 2.0; and D-RD-138, D-RD-139 (motion stack of products), which belong to phase B (C-3).

### 3.2 Conflicts found

| ID | Conflict | Proposed resolution |
|---|---|---|
| C-1 | D-RD-493 names two modes. `AK-CORE.md` 14.4 (CR-005) and `source/model.ts` have four: `light`, `dark`, `hc`, `hc-dark` | All four stay. D-RD-493 is read as: light and dark are both designed by hand. `hc` and `hc-dark` are derived and pass every automated check |
| C-2 | D-RD-498 asks for variable families. The npm package `@ibm/plex-sans-arabic` 1.1.0 has only static weights | Latin variable, Arabic static (ADR-0022). Trigger: IBM publishes a variable Arabic file |
| C-3 | `AK-CORE.md` 16.3 puts GSAP and Lenis in the motion stack. `foundations/05-motion.md` makes them opt-in, and D-RD-138, D-RD-139 want native CSS first (CONFLICT-RD-20) | 2.0 uses CSS and View Transitions only and has no dependency on GSAP or Lenis. `AK-CORE.md` is not changed; CR-RD-11 decides for products |
| C-4 | `governance/governance.md` line 77 keeps an old name "for one minor version"; line 82 says that a removal is a `MAJOR` change. Together they do not say when an alias may go | New wording in 4.1 |
| C-5 | `exports/fonts/README.md` tells products to take IBM Plex from `@fontsource` and to subset it. "Plex" is a Reserved Font Name, and the OFL FAQ says that subsetting normally rules out using such a name | Ship IBM's own unmodified WOFF2 files; reword the README in batch 1 (ADR-0022) |
| C-6 | D-RD-499 lists spacing and motion level as theme slots. The brand layer has no spacing slot, calls motion a "personality", and also has a motif slot | 3.8 |
| C-7 | D-RD-492 asks for three signature moments per product. An admin tool at level `quiet` has no place for them | Three is the number wherever the level is `standard` or `expressive`. A product that uses only `quiet` has none and says so in its brand layer (3.4) |
| C-8 | `AK-CORE.md` 16.3 asks for "subset WOFF2 files per script". ADR-0022 forbids subsetting of Plex | IBM's own files are already split by script and are used as they are. Our own subsetting stops. The wording of 16.3 is handed to phase B; `AK-CORE.md` is not changed here |

### 3.3 The twelve page patterns

Existing card names stay. New cards follow the `Template…` naming. Every pattern ships in Arabic and English, four modes, at 320, 390, 768, 1280 and 1440 px, with every state that applies.

| # | Pattern | Card | Today | Threshold |
|---|---|---|---|---|
| 1 | Landing | `TemplateWebHome` (redesigned) | exists | 92 |
| 2 | Pricing | `TemplatePricing` | new page; `PricingTable` exists | 92 |
| 3 | Sign-in | `TemplateSignIn` | new | 90 |
| 4 | Onboarding | `TemplateOnboarding` | new | 92 |
| 5 | Dashboard | `TemplateDashboard` | new; `KpiStat`, `ChartKit` exist | 90 |
| 6 | Table | `TemplateAdminList` (redesigned) | exists | 90 |
| 7 | Detail | `TemplateDetail`, `TemplateAdminDetail` (redesigned) | exist | 90 |
| 8 | Form | `TemplateFlow` (redesigned) | exists | 90 |
| 9 | Settings | `TemplateSettings` | new | 90 |
| 10 | Empty and error states | The four `Template…States` cards, joined into one reference page `TemplateStates` | parts exist | 90 |
| 11 | Checkout | `TemplateCheckout` | new | 90 |
| 12 | Assistant chat | `TemplateAssistant` | new page; `AssistantChat` exists | 90 |

`TemplateDocument` and `TemplateAppHome` stay and get the new tokens. They are not scored. Sample content stays domain-free (`foundations/09-sample-data.md`). Checkout uses the placeholder currency and names no payment gateway.

### 3.4 Motion rules

1. Motion explains a change: enter, exit, relationship or feedback. It never blocks input. Nothing loops except the spinner.
2. Three levels: `quiet`, `standard`, `expressive` (table below; token names in ADR-0023).
3. A product has exactly three signature moments, or none when it uses only `quiet` (C-7). Each is declared with its purpose and its still alternative, and the check counts the declarations. The reference pages show: first reveal of the landing hero, completion of onboarding, and success of checkout.
4. Under `prefers-reduced-motion: reduce`, every level behaves the same: no movement, short fades only.
5. Springs stay critically damped: no visible bounce.

| Level | Default for | Allows |
|---|---|---|
| `quiet` | Admin | Feedback and fades; overlays move 8 px at most |
| `standard` | Web product pages and APP | The above, plus small movement, list stagger, view transitions, and section reveals that move 8 px at most |
| `expressive` | Marketing pages only, by choice | The above, with reveals of up to 24 px and one hero sequence |

### 3.5 Illustration style

| Option | Assessment |
|---|---|
| **(a) Line and plane (recommended)**: flat shapes and 1.5 px lines, derived from the hairline motif and the icon grid, coloured only by tokens | Works in four modes and with any client theme; small SVG files; can be reviewed as code |
| (b) Isometric scenes | Recognisable, but a common SaaS look, which the anti-generic policy rejects |
| (c) 3D renders | Rich, but heavy, fixed in colour, and hard to theme |

Rules: hand-written SVG only, no stock and no generated raster images; no text inside the image; a right-to-left variant when the image has a direction; decorative images are hidden from screen readers. First set: eight images (four empty or error states, three onboarding steps, one landing hero). The licence record `exports/illustrations/LICENSES.md` lists for each file the author, date, tool and licence.

### 3.6 Typefaces

Full reasoning, sources and file list: [ADR-0022](../adr/ADR-0022-ak-default-typefaces.md). In short: IBM Plex Sans (variable), IBM Plex Sans Arabic (static 400, 500, 600, 700), IBM Plex Mono for text and code; Fraunces and Amiri for display. All are under SIL OFL 1.1. APP needs static TTF or OTF files, because Android does not load WOFF2. The font files and licence texts are committed to `design/ak-default/exports/fonts/`, which closes PRB-DS-017.

### 3.7 Charts

Token names: [ADR-0023](../adr/ADR-0023-ak-default-motion-and-chart-tokens.md). Library: [ADR-0024](../adr/ADR-0024-ak-default-chart-library.md). The `color-dataviz-*` names stay. New `chart-*` tokens cover line, point, bar, area and grid. Every chart keeps a title, a one-sentence summary and a table view, whatever the library gives.

### 3.8 Client themes

A theme has these properties and no others: token values for colour, type and radius; the spacing value; the motion level; and one switch, motif on or off. The last three choose between variants that AK Default ships, so none of them changes component structure. Any other change needs a change request to AK Default. The theme check rejects an unknown property.

- **Spacing** is a new slot with three values: `compact`, `regular` (default), `generous`. It scales only `space-stack-*` and `space-section-*`. Control heights and touch targets never change.
- **Motion**: the theme names the highest level that the product may use. The page type still limits it: Admin at most `quiet`, product pages and APP at most `standard`, marketing pages up to `expressive` (3.4). A theme with `expressive` therefore never makes a settings page expressive. The level replaces `brand.motion.personality`. Mapping: `calm-precise` to `standard`, `brisk` to `quiet`, `expressive` to `expressive`.
- **Motif** (hairlines and markers): on by default. This is narrower than 1.x, where a product could draw its own motif from its logo. A different motif now needs a change request.

Proof: two demo themes (the existing aubergine one, and a second one with other spacing and with the text typefaces in the display slot, so that it needs no new font files) render all twelve patterns and pass the contrast gate in four modes with no component CSS.

### 3.9 K-08

| Item | Proposal |
|---|---|
| Product-type templates | Four neutral recipes as documentation: public site, self-service portal, admin back office, mobile app. Each names its patterns, density and motion level. This respects the owner's rule of no product-type tailoring in samples (`ai/prep/CONFLICTS.md`, CONFLICT-PREP-023) |
| APCA contrast | Report only, never a gate. WCAG 2.2 AA stays the gate. `apca-w3` 0.1.9 has a "Limited W3 License" that allows web content and excludes fields such as medical use ([licence](https://raw.githubusercontent.com/Myndex/apca-w3/master/LICENSE.md), [registry](https://registry.npmjs.org/apca-w3), 2026-12-20, VERIFIED). It may be a development dependency of `qa/` only, never shipped to a product |
| Screen readers and devices | VoiceOver on iOS and TalkBack on Android, on one form, one dialog and one data grid, Arabic and English. An agent writes the script; the owner runs it or names a tester. NVDA is recorded as not covered unless a Windows machine is available |

Note of 2026-12-27: the owner removed the APCA report (row "APCA contrast" above, and B1.7). The report, its result file
and the packages `apca-w3` and `colorparsley` are no longer in the repository. The WCAG 2.2 AA gate is unchanged.

### 3.10 PRB-DS-019

Keep all four round-1 decisions: text wraps instead of ending in an ellipsis; the wording of the accent rule; the recorded status of Batch 8; the Angular id service. No finding since 1.0.0 disputes them in the records that were read.

## 4. Changes to files

This request changes no specification text. After approval, its content reaches `design/ak-default/` through the batches of section 5. One rule needs exact text now.

### 4.1 Deprecation rule: `design/ak-default/source/templates/gov.md.tpl`, lines 77 and 82

The build writes `governance/governance.md` from this template, so the diff changes the template, and `node source/build.ts` then writes the same lines into `governance.md`. Applied in batch 1, after approval. If release 1.0.1 moves these lines first, the diff is re-issued with the same wording.

```diff
--- a/design/ak-default/source/templates/gov.md.tpl
+++ b/design/ak-default/source/templates/gov.md.tpl
@@ -74,12 +74,12 @@
 
 - Change values only in `source/model.ts`; run `node source/build.ts`; commit generated files with the source change in one change.
 - New semantic or component token: name it by role, add a usage note (when / when not), add its contrast pairs to `source/checks.ts`.
-- A rename or removal needs a deprecation entry below and keeps the old name for one minor version. Exception: the 1.0.0 rows below (see *Deprecations*).
+- A rename or removal needs a deprecation entry below. The old name stays as an alias for at least one minor version and is removed only in a major version. Exception: the 1.0.0 rows below (see *Deprecations*).
 - Never lower a contrast requirement or the CVD gate to make a build pass.
 
 ## Versioning
 
-Semantic versioning on the whole system. `MAJOR` = a semantic or component token renamed or removed, or a component API break. `MINOR` = new tokens, components or variants. `PATCH` = value tuning that keeps every check passing. A deprecated token stays for one minor version with `$deprecated` (DTCG) and its replacement in its usage note.
+Semantic versioning on the whole system. `MAJOR` = a semantic or component token removed, or renamed without an alias, a brand-layer slot removed or narrowed, or a component API break. `MINOR` = new tokens, components or variants, or a rename that keeps the old name as an alias. `PATCH` = value tuning that keeps every check passing. A deprecated token stays for at least one minor version, until the next major version, with `$deprecated` (DTCG) and its replacement in its usage note.
 
 ## Deprecations
 
```

### 4.2 Effect on 2.0.0

2.0.0 removes no token and no card name. A renamed token keeps its old name as an alias with `$deprecated` in every export that 1.x has (CSS, DTCG, Expo). Removal is possible in 3.0.0 at the earliest. The build fails when an alias has no row in *Deprecations*, or when a component still reads an alias. 2.0 is a major version because two slots of the brand layer change (motion personality, motif) and the look of the templates changes. A brand layer with its own motif does not migrate by itself: the transform stops and names it (6.5).

## 5. Content of the three batches

Each batch ends with the build, the full QA run, independent technical and design audits, and a one-screen brief for the owner. The next batch starts only after the owner's approval (D-RD-502, A4.3).

### Batch 1: foundations and tokens

| ID | Task | Acceptance check |
|---|---|---|
| B1.1 | Add the WOFF2 files for Web and Admin, the static TTF or OTF files for APP, licence texts and hashes (ADR-0022); update `font-face.css` and the fonts README | WOFF2 hashes equal the pinned packages. Each APP file has a recorded SHA-256 and the same glyph set as the WOFF2 file of its weight. The browser reports the shipped face as the rendered font for Arabic and Latin sample text at every weight, with no false bold and no request to another origin. A negative test without the Arabic `@font-face` rule fails |
| B1.2 | Tune Arabic and Latin sizes and line heights on the real fonts | No clipped Arabic marks at any type style; text-spacing check passes |
| B1.3 | Motion tokens and three levels (ADR-0023), each used by at least one card in this batch; the template of `foundations/05-motion.md` updated | The unused-token gate passes without a new exception; every level resolves in CSS, DTCG and Expo; the reduced-motion check passes in each |
| B1.4 | Chart tokens (ADR-0023), and the present SVG charts of `ChartKit` moved to them in the same batch | Contrast and colour-blindness gates pass in four modes; the unused-token gate passes without a new exception |
| B1.5 | Spacing slot, motion slot, second demo theme, and the theme check of 3.8 in the build | Both demo themes pass the contrast gate in four modes without component CSS. A theme with an unknown property fails the check (negative test) |
| B1.6 | Deprecation text of 4.1 and a build check for aliases | A negative test with an undocumented alias fails the build |
| B1.7 | APCA report | The report is written for every contrast pair and cannot fail the build |
| B1.8 | Illustration rules and two sample images | Both render in four modes and both demo themes; the licence record is complete |
| B1.9 | The QA runner measures LCP and CLS on a fixed, recorded throttling profile | Values are written for every template. A test page with a late layout shift fails |

### Batch 2: components and states

| ID | Task | Acceptance check |
|---|---|---|
| B2.1 | Move all component cards to the new tokens | No component reads a deprecated name; QA has no open finding |
| B2.2 | Refine spacing, type and states to the character of D-RD-491 | Design audit of every changed card; all applicable states present in light and dark |
| B2.3 | Motion per component, with level and reduced alternative | Each animated card declares its purpose; the runner finds no undeclared animation |
| B2.4 | Charts on the pinned library: bar, line, area, donut, sparkline | All acceptance checks of ADR-0024 pass, the size limit included; colours come from tokens in four modes. Escalation as in ADR-0024 |
| B2.5 | Remaining six illustrations | Licence record complete; right-to-left variants checked |
| B2.6 | Angular and Expo reference kits updated | `npm run platforms` passes in both kits |

### Batch 3: page patterns and reference pages

| ID | Task | Acceptance check |
|---|---|---|
| B3.1 | Key patterns: landing, pricing, onboarding | Self-check with the rubric at 92 or more before the audit |
| B3.2 | Sign-in, form, checkout, settings | Self-check at 90 or more; every error and success state present |
| B3.3 | Dashboard, table, detail | Self-check at 90 or more; usable at 390 px |
| B3.4 | States page and assistant chat | Self-check at 90 or more; live regions are announced |
| B3.5 | Four product-type recipes | Each recipe names patterns, density and motion level; no market-specific term |
| B3.6 | Both demo themes on the twelve patterns | Screens in four modes and both directions; no component CSS |
| B3.7 | Device and screen-reader script, then the pass (Q8) | Record with device, system version, steps and results; findings count towards the release bar |
| B3.8 | Migration transforms and their test samples (A4.5) | 6.5 passes |

## 6. Quality rule and release

### 6.1 Release bar (Q2)

2.0.0 is released only when all of these hold on one release candidate:

1. Zero open findings of any severity. A finding closes by a fix, or by evidence that it is wrong. After three review rounds with a finding open, the work stops and the owner decides.
2. Full QA gate passes on every card, as in A3.6 to A3.9.
3. Scores, measured as in 6.2, reach the thresholds of 3.3, and no blind comparison is lost (6.3).
4. The migration checks of 6.5 pass and the guide is written (A4.5), and the screen-reader pass is recorded (Q8).
5. The owner approves. Agents never do.

### 6.2 Scoring rubric

The eleven criteria and weights are those of `AK-CORE.md` 14.9. Each is split into yes/no checks with fixed points. A check earns all its points or none.

| Criterion | Points | Checks |
|---|---|---|
| Product fit and UX | 14 | Purpose clear in the first screen (4) · one evident primary action (4) · main task has no dead end at 390 and 1280 px (3) · every applicable state present (3) |
| Art direction and originality | 14 | No hit in the anti-generic policy (4) · motif and illustration style used consistently (4) · hierarchy survives in grayscale (3) · one accent, and signature colour on at most 3% of the area (3) |
| Composition and hierarchy | 12 | First focal point is the main message or action (4) · all spacing from tokens, edges on the grid (4) · at most four text sizes in the first screen (4) |
| Typography and content | 9 | Correct type styles, no false bold or italic (3) · real copy in both languages, long strings included (3) · action labels and errors follow the content rules (3) |
| Colour and materials | 8 | Light and dark both deliberate, with visible layers (3) · no meaning by colour alone (3) · charts and images use tokens in four modes (2) |
| Component craft | 9 | Hover, focus, pressed, disabled and loading correct (3) · no clipping or misalignment (3) · library components only (3) |
| Responsive | 8 | No sideways scroll at 320, 390, 768, 1280 and 1440 px (4) · layout recomposes instead of shrinking (4) |
| Right-to-left and localization | 5 | Arabic layout fully mirrored where it should be (3) · mixed-direction text isolated (2) |
| Motion | 6 | Each animation has a declared purpose and fits its level (3) · reduced-motion alternative works (3) |
| Accessibility | 10 | axe clean in four modes and both directions (4) · keyboard path and visible focus (3) · target sizes and names correct (3) |
| Performance and stability | 5 | LCP at most 2.5 s and CLS at most 0.1 on the QA profile (3) · only needed fonts, no third-party request (2) |
| **Total** | **100** | |

Method:

1. Machine checks run once on the frozen candidate. Their results are given to every scorer.
2. Three scorers work alone in fresh contexts: `ds-design-auditor`, Codex, and `independent-reviewer`. None of them wrote the page. Each "no" needs evidence.
3. The score of a pattern is the median of the three totals, with no rounding. Detail has two cards; the lower score counts.
4. A spread above 10 points goes to the owner with the differing checks.
5. Any accessibility, flow or mobile blocker fails the pattern, whatever its score.
6. Scores, evidence, commit and model names are stored under `ai/prep/evidence/a4/`.

### 6.3 Blind comparison (Q6)

1. **Pairs.** A list of pairs, `ai/prep/evidence/a4/pair-list.md`, is committed at the end of A4.2, before any page of batch 3 is built. It does not change after that without an owner decision.
   - A4.2 first decides which public page of which product matches which pattern. When a product has several matching pages, the first one in the record is used, and the reason for that order is written down.
   - Each match gives two expected pairs, 1440 and 390 px, whether a capture succeeded or not. The first screen is compared, in light mode, in Arabic when the reference has an Arabic page, otherwise in English.
   - Detail has two cards. Each one is paired on its own.
   - Each row names pattern, product, card, viewport, capture ID and the SHA-256 of the masked image. The hash is checked before each vote, so no other image can take its place. A broken capture is taken again before the list is committed.
   - An expected pair whose capture is missing or unusable goes to the owner, and so does a pattern with no match. The owner's answer is written in the list. Neither passes by default.
   - The comparison is complete only when every expected pair has a result or an exception that the owner approved by name.
2. **Blinding.** Same viewport, mode and language where the reference allows it. Names and logos are masked on both sides. Order is random; a key file holds the mapping and is opened after the votes.
3. **Judges.** The owner, Codex and a fresh `ds-design-auditor`. Question: "Which screen does this job better, and looks more finished?" Answers: A, B or equal, with one reason. Each agent votes twice with the sides swapped; contradicting votes count as equal.
4. **Pass rule.** A pattern loses a pair when at least two of three judges prefer the reference. Every other result is no loss. One lost pair fails the pattern; it is improved and compared again on a new candidate, with fresh agent contexts.
5. **Limits, stated in the record.** A judge may recognise a famous product. Agents that share a model family with the author may prefer its style; this is why the owner and Codex judge too.

### 6.4 If the automated scorer of AK6 disagrees later

The 2.0.0 tag and its record are never rewritten.

| Case | Action |
|---|---|
| Both above the threshold | Note the difference |
| AK6 scorer below the threshold | Re-score the same page once with the three scorers of 6.2. If their median is also below, fix the pattern in a 2.x release **before** an AK6 page uses it. If not, the scorer is calibrated and the case becomes a test for it |
| AK6 scorer finds an accessibility or flow blocker that is confirmed | Patch release 2.0.x at once |
| No agreement after one re-score | The owner decides |

### 6.5 Migration checks (A4.5)

The transforms take a brand layer and the files of a 1.0.1 product as input. Test samples are stored beside them.

| Case | Expected result |
|---|---|
| Brand layer with each of the three `personality` values | The level of 3.8. With `expressive`, a sample with a landing page and an admin settings page runs the settings page at `quiet` |
| A deprecated token name in CSS, TypeScript or DTCG (a made-up alias when 2.0 has none) | The new name; the value is equal |
| Text outside the brand layer that the migration does not know | Unchanged, byte for byte |
| A property in the brand layer that 2.0 does not allow (3.8) | The run stops and names the property; no file is written |
| The migrated brand layer | Passes the 2.0 theme check before any file is written |
| An unknown `personality` value, or a file that cannot be read | The run stops with the file and the line; no file is written |
| A second run, after the first result was committed | The run completes, and there is no difference |
| A folder with uncommitted changes | The tool refuses and writes nothing |
| Recovery | Because of that rule, `git restore` returns the old state. It has a mode that only prints the changes |

## 7. Assumptions about phase B

2.0 ships before these clusters are decided (PR-18). If a trigger fires, a 2.x change request follows; 2.0 is not edited silently.

| Cluster | Assumption | Trigger |
|---|---|---|
| CR-RD-06 (mobile) | APP keeps Expo and touch density. The twelve patterns are responsive Web references with a React Native mapping; no native page kit in 2.0. Charts in APP use SVG | The cluster chooses another mobile stack, or requires native reference pages |
| CR-RD-11 (motion, performance) | Native CSS first; GSAP only with a declared reason; Lenis off by default; the budgets of `AK-CORE.md` 16.3 stay. The score thresholds match the cluster's score rule | The cluster keeps GSAP or Lenis as default, changes a budget, or changes the thresholds of D-RD-046 |
| CR-RD-14 (page map) | The twelve pattern names cover the page families. Client documents use `TemplateDocument` | The page map needs a family that no pattern covers, or uses other names |

## 8. Estimate of A4.2 to A4.6

**Label: INFERENCE. Confidence: low.** These are hours of agent run time on the clock, not human working days.

**Method.** The best local measure is AK Default 1.0.0. The commits of 12 to 14 December 2026 that touch `design/ak-default/` show five long intervals between one fix state and the next: 7.6, 5.8, 11.6, 8.7 and 8.4 hours. Each covers fixes, reviews, one or more QA runs of about one hour, and idle time. One review round is therefore taken as 6 to 12 hours. Writing is the small part: the text sources of the system are about 0.64 MB, so checking and fixing set the pace. The number of rounds is a judgement.

| Task | Building | Review rounds | Range |
|---|---|---|---|
| A4.2 Reference set | 2–4 h | none | 2–4 h |
| A4.3 Batch 1 | 2–4 h | 2–3 | 14–40 h |
| A4.3 Batch 2 | 4–8 h | 2–3 | 16–44 h |
| A4.3 Batch 3 | 4–8 h | 2–3 | 16–44 h |
| A4.4 Scoring and comparison | 4–12 h | 0–1 | 4–24 h |
| A4.5 Migration | 2–6 h | inside A4.6 | 2–6 h |
| A4.6 Release | none | 1–2 | 6–24 h |
| **Sum** | | | **60–186 h, about 3 to 8 days of continuous running** |

**Owner time comes on top.** There are six stops: manual captures (A4.2), three batch approvals, the blind vote with the device pass, and the release. At one working day per answer (the trigger of PR-11) this adds up to six working days.

**What can break the range:** usage limits, more than three rounds, a pattern that keeps losing the comparison, patterns without a reference screen, missing test devices. Batch 1 gives the first real measurement; the estimate is corrected in its owner brief. Option Q1 (b) removes B1.8, B2.5 and most of B2.4. The saving was not measured.

## 9. Impact, risk and rollback

**Impact.** Tasks A4.2 to A4.7. No change to `AK-CORE.md`, the plan or the prompts. The starts of phase B, CP-5 and AK0 move by the length of A4 (PR-17).

| Risk | Mitigation |
|---|---|
| The zero-findings bar never closes | Stop after three rounds; the owner chooses |
| ECharts makes pages heavy | Import only the used parts; load on demand; measure in B2.4 before it is accepted |
| Some patterns may have no public reference screen. Today none is known for sign-in, onboarding and assistant chat, and onboarding is a key pattern | A4.2 lists the gaps before the build; the owner decides for each one (6.3) |
| Screens of other companies leak into a public repository | They stay local; only hashes and notes are committed ([preparation](../../ai/prep/evidence/a4/reference-set-preparation.md)) |
| 2.0 drifts towards copying a reference | Notes record principles and measurements, never assets, code or copy |

**Rollback.** Before the release, the branch is dropped and 1.0.1 stays current. After it, 1.x receives fixes for six months from the day of the 2.0.0 release (D-RD-501), on branch `support/ak-default-1.x`. Claude prepares the fixes and the owner releases them.

## 10. Findings handed to this request

`ai/prep/reviews/triage-A0.4-plan-and-rd-20261220.md` was read in full. It hands **no finding** to CR-031 by name. One finding has a parallel here: RD-04, which is about database columns and endpoints (removal while a supported version still uses the old name), answered by 4.2.

## 11. Assumptions for the owner's review

1. ASSUMPTION: the plan's list of decisions is complete for 2.0; D-RD-438 is left out on purpose.
2. ASSUMPTION: empty and error states count as one pattern. Only then does the list in D-RD-495 have twelve entries.
3. ASSUMPTION: Codex can receive images for the comparison. `tooling/agents/run-codex-review.sh` was not tested with images. If it cannot, the owner is asked for a replacement judge; no other agent takes the vote without that decision.
4. ASSUMPTION: the owner has, or can borrow, one iPhone and one Android phone.
5. ASSUMPTION: the spacing slot, the set of eight illustrations and the four recipes are this author's proposals; no R&D decision fixes them.
6. ASSUMPTION: ADR numbers 0022 to 0024 are free. No other use was found in the repository.

## 12. Verification

```bash
node tooling/validators/check-references.mjs
node tooling/validators/scan-secrets.mjs --commits refs/remotes/origin/main
```

After approval, the diff of 4.1 is checked with `git apply --check`. This request needs an independent review before the owner decides; the author did not review it.
