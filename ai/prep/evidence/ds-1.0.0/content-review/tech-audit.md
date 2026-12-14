# Content pass — ds-tech-auditor (fresh context, read-only) — 5d3988b..51d912e

Result: FAIL (zero-finding bar). 14 findings: 0 blocker, 1 major, 8 minor, 5 nit. Full QA was not run (the gate in content-gate/ is still running; 11-qa had no result at 07:24 EET).

## Verified (all run in /tmp/claude-1000/s/604369830519/scratchpad, git archive 51d912e)
- Build x2: rc 0/0, "OK 1.0.0 ... 108 component previews, 75 icons". Tree sha256 before = after build 1 = after build 2 (rebuild equals repo, deterministic). My file list matches content-gate/build-1.sha256 exactly (534 files).
- DT5-02 fixed (probe log PASS; check/apply/recheck in Slider.html.tpl:52-63). DT5-03 fixed (probe PASS, LTR+RTL). DT5-06 fixed: M4 mutation -> "BUILD FAILED (1) .ak-cal__day ... has no :focus-visible rule of its own". lint-cases.ts at 51d912e: "all 46 cases as expected". DT5-04/05: partial, see DTC-04/05.
- Inventory 06 (108 rows) = prompt-digest (108) = source/previews (108); 112 cards = 112 aria snapshots; 11 foundations. New previews: no raw literals, no physical props; print selectors all exist.
- SKILL.md frontmatter valid (name ak-default-documents, description present, closes at line 4); no domain terms.
- No stale template names in tooling/, platforms/, qa/*.ts, accepted.json.

## Findings
| id | sev | file:line | title | evidence | fix |
|---|---|---|---|---|---|
| DTC-01 | major | source/build.ts:744,748 | Arabic domain lint misses common forms | Probe on the exact regexes: MISS يحجز, نحجز (verb prefix), وبالحجز (two proclitics), حَجز (diacritic), حـجز (tatweel), قاعه/مناسبه (ه for ة), الإسكندرية/الجيزة (EN has Alexandria/Giza), ج.م (no final dot). | Strip \p{M} and U+0640 and fold ه->ة before matching; allow stacked proclitics and verb prefixes [يتنأس]; add AR twins of every EN place term; ج\.م\.? . Add these as negative-test cases. |
| DTC-02 | minor | source/build.ts:747 | English lint misses hyphenated compounds | lookbehind/lookahead exclude "-": MISS pre-booking, post-event, booking-id, re-book. Also LE/£E currency and synonyms (reservation, banquet, RSVP, ceremony) not listed. | Exclude only pointer-events/$event explicitly; let "-" be a boundary; extend list or document the intended scope. |
| DTC-03 | minor | source/build.ts:757-758 | Lint scope omits shipped files | platforms/, qa/aria/*.yml, design-system.json and tooling/claude/claudeai/ are not scanned (grep currently clean). | Add them, or state the scope in qa-report §17. |
| DTC-04 | minor | source/checks.ts:196-202 | DT5-04 only partly fixed | `background: linear-gradient(...) var(--color-surface)` -> false "horizontal position var(--color-surface)"; `background: url(x) no-repeat var(--x) [var(--y)]` -> [] (missed). | Treat var() after image as position only when another position/size token follows or "/" follows; skip repeat/attachment/box keywords when looking back. Add both lint cases. |
| DTC-05 | nit | source/checks.ts:147 | DT5-05 colour detection is name-based | COLOR_TOKEN accepts only var(--color*/--shadow-color*); `box-shadow: var(--palette-x) 0 ...` style colour-first still false-flags (probe with var(--elev-color) flagged). | Accept var(--palette-*) or treat a var() followed by >=2 lengths as colour. |
| DTC-06 | minor | ai/prep/inventory-files.md:341-346,526-528,650-652; ai/prep/inventory.json:2398-2433,3695-3709,4563+ | Inventory lists deleted files | Rows for TemplateBookingFlow/BookingStates/VenueDetail; new Template* files absent. | Regenerate the inventory. |
| DTC-07 | nit | governance/qa-report.md:454,483 | Historical text points to removed paths | `components/TemplateBookingStates/README.md` no longer exists. | Add "(renamed TemplateFlowStates in 1.0.0)". |
| DTC-08 | minor | qa/results/latest.json; governance/qa-report.md:§17 | QA result not current; cited draft crashed | latest.json: 111 pages, no TemplateDocument, last changed 1e9c6d2. Committed content-gate-draft/11-qa.log ends in "page.setContent: Target page, context or browser has been closed"; its SUMMARY has no 11-qa line. §17 cites it without saying so. | State "draft QA crashed, not run" in §17; replace latest.json from the clean gate; keep 1.0.0 IMPLEMENTED until then. |
| DTC-09 | minor | ai/prep/evidence/ds-1.0.0/content-gate-draft/* | Committed evidence overwritten | Working tree: 10 draft files modified; committed head=70f944c, now head=51d912e. | Never rewrite stored evidence; write reruns to a new folder and restore the committed files. |
| DTC-10 | minor | ai/prep/evidence/ds-1.0.0/negative-tests/results/SUMMARY.txt:19 | Negative-test results not stored for 51d912e | SUMMARY still "all 39 cases"; no M4 or D1 result under results/; slider-dt5-probe.log has no commit/date header. | Rerun run-negative-tests.sh at the final head and store it with head. |
| DTC-11 | minor | source/previews/AssistantChat.html.tpl:10,13; Card.html.tpl:8-9,20 | Booking semantics survive the rename | "Reserve Project Atlas for me", "Availability calendar", "2027 price list"; AR says "خصّص لي مكانًا" (allocate me a place), not the EN meaning. Card keeps the venue-card shape (region, "Up to 400 members", "From ¤280 per unit", "Available"). | Rewrite as a neutral task/document example; match AR and EN. |
| DTC-12 | nit | design-system.json lastChange | Change note is stale | Note dated 2026-12-13 lists rounds 0-5 only; no content pass or TemplateDocument. | Update the note. |
| DTC-13 | nit | foundations/11-document-standards.md:30; SKILL.md:25 | Status set differs from AGENTS.md rule 3 | AGENTS.md:38 has BACKEND-VERIFIED; 11 and SKILL.md omit it. | Record a CONFLICT; owner decides whether to include it. |
| DTC-14 | nit | source/components.css:1461 | Unscoped element selectors in component CSS | `@media print { ... h1, h2, h3 { break-after: avoid; } }` applies to the whole host page. | Scope it, e.g. `.ak-doc :is(h1,h2,h3)`, or document it as intentional. |

Note: the brief puts the domain lint in checks.ts. It is in build.ts:737-759.

## Commands (summary)
git archive 51d912e design/ak-default | tar -x -C $S; node source/build.ts (x2) with sha256 before and after each run; diff against content-gate/build-1.sha256; node lint-cases.ts $S; patch M4 diff + build; regex probes extracted from build.ts:742-754 and checks.ts lintCss; grep for old names and domain terms across the repo; checked counts with diff of inventory/digest/previews; node read of qa/results/latest.json; git show 51d912e: draft gate logs.
