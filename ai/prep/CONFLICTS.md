# AK-PREP Conflict Register

Format: ID, location, evidence, proposed resolution, status. A CONFLICT is recorded whenever a source disagrees with another
source or with reality (AK-CORE.md Part 0.2; owner rule). Resolutions that change spec text go through CRs at CP-2.
Location of conflicts during AK-PREP: this file. Long-term location is itself a conflict (CONFLICT-PREP-007).

| ID | Location | Evidence | Proposed resolution | Status |
|---|---|---|---|---|
| CONFLICT-PREP-001 | AK-PREP prompt "verified starting state" (ZIP sha256 `e3a919b8…`) vs disk | `sha256sum "ai/AK Default.zip"` = `fc4588e3…`; brief G12: the ZIP is a re-zip of the current folder (631 entries, CRC-identical) | Record both hashes in DS governance; ZIP stays backup-only | OPEN (owner to confirm) |
| CONFLICT-PREP-002 | AK-CORE.md 24.3 (guardrail files protected from the start) vs AK-PREP (must edit them under approved CRs) | AK-CORE.md:2284–2287, 2317 | Stage self-protection; activate at end of PREP-05 (PD-003) | ACCEPTED as PD-003; CR-013 |
| CONFLICT-PREP-003 | D-05 / AK-CORE 23.x expect a Codex MCP server; `gpt-6.2-astra` expected | `codex mcp-server` removed in Codex 0.154.0 (evidence/prep-01/codex-cli-checks.txt); account catalog lacks gpt-6.2-astra (codex-models.txt) | Adapters via `codex exec` only (PD-005); `gpt-6-luna` temporary (PD-004) | ACCEPTED (owner delegated, relay 2026-12-06T20:21Z); CR-010 |
| CONFLICT-PREP-004 | AK-PREP prompt's expected tree (`README.md`, `docs/spec/`, `docs/prompts/`, `.node-version`) vs AK-CORE 3.1 (spec at root, `readme.md` lowercase by decision, `prompts/`, `.nvmrc`) | AK-CORE.md:315–358; prompt PREP-03; Plan D0.5 | Follow 3.1 (Option A) | RESOLVED: owner chose Option A at CP-1 (PD-007) |
| CONFLICT-PREP-005 | Design-token source of truth: D-02 makes `design/ak-default/` the DS source of truth (incl. `tokens.json`); AK-CORE.md:1498 and 3.1:333 store tokens in `libs/shared/design-tokens/tokens.json` | AK-CORE.md:1498, 333; MIGRATION-MAP §1 | `design/ak-default/` is canonical; `libs/shared/design-tokens` is generated from the DTCG resolver export (matches C-02 "resolver is the only input to libs/shared/design-tokens") | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-002 + CR-004 |
| CONFLICT-PREP-006 | Bootstrap review: MP-ORCH (owner runs read-only `codex exec`) vs project CLAUDE.md (direct Codex denied; Claude `independent-reviewer` until PREP-06) — loses cross-model review temporarily | MP:105–108; CLAUDE.md:8 | Temporary; PREP-06 adapters restore Codex review; every PREP-01…05 artifact gets a Codex review once the adapter exists | OPEN; CR-010 |
| CONFLICT-PREP-007 | Hand-off and conflict locations: spec puts hand-offs in `ai/handoffs/*.yaml` (handoff.schema) and conflicts in both `ai/OPEN-QUESTIONS.md` and `ai/conflicts/CONFLICT-*.yaml`; map moves Cowork hand-off documents to `docs/handoffs/` | AK-CORE.md:110, 2768, 2769; MIGRATION-MAP M-11/M-14 | Agent hand-off records (machine, YAML) stay in `ai/handoffs/`; human hand-off documents from other surfaces go to `docs/handoffs/`; conflicts: `ai/conflicts/` (machine) with this register as the AK-PREP view | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-016 |
| CONFLICT-PREP-008 | Tooling layout: map uses `tooling/checks/`, `tooling/claude/global/`, `tooling/codex/`, `tooling/install-agent-setup.sh`; 3.1 lists `tooling/validators/` and none of the others | AK-CORE.md:336–345 | Move checks under `tooling/validators/` in PREP-04, add `tooling/claude/` and `tooling/codex/` to 3.1 via CR | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-021 (new) |
| CONFLICT-PREP-009 | Generated 00_Guide files: D-11d / C-06 vs AK-CORE 14.x where `design/claude-design/<Platform>/` holds owner exports | AK-CORE.md:229, 1460, 1514–1545 | Generated guides go to `design/ak-default/guides/<Web\|APP\|Admin>/00_Guide/`; exports stay in`design/claude-design/` | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-007 (C-06) |
| CONFLICT-PREP-010 | C-07 says products self-host WOFF2 from `exports/fonts/`, but that folder holds only `font-face.css` and a README (no WOFF2 files) | `design/ak-default/exports/fonts/`; CR-008 | Ship the WOFF2 subsets (license-checked) in PREP-07 or reword C-07 to "fetched at build from a pinned source" | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-008 |
| CONFLICT-PREP-011 | AK-CORE.md:1454 says the standalone site "redirects to Claude" and names "Migrate team design systems"; the official article (2026-12-07) says "Move to Claude" and mentions no redirect | `ai/prep/research/removed-source-pages.md`, which replaced the saved page text on 2026-12-27 | Rewrite 14.1 to the verified wording | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-012 |
| CONFLICT-PREP-012 | AK-CORE.md:2069 (21.4) requires a review approval on `main`; branch protection set 0 required approvals (single owner, PD-011) | `ai/prep/evidence/branch-protection.txt` | 21.4 states "owner merges after independent agent reviews; required approvals = number of human reviewers available" | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-027 (and CR-011 for tag namespaces) |
| CONFLICT-PREP-013 | The 21.4 `on: release tag` production pipeline would fire on `ak-default-v*` design-system tags | AK-CORE.md 21.4 | Tag namespaces: product releases `vX.Y.Z`, design system `ak-default-vX.Y.Z` excluded from deploy | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-027 (and CR-011 for tag namespaces) |
| CONFLICT-PREP-014 | P31 (Master-Prompt:907) and CATALOG:194 output a per-project `tokens.json`, which contradicts C-02 (resolver/brand layer is the only input) | CR-022 §3 | Owner decision between the options in CR-022 | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-022 (owner choice) |
| CONFLICT-PREP-015 | 15.3 PAGE-MAP, FR-121 and T15.3 assume hand-written guide prompts; 00_Guide files are now generated (D-11d, C-06) | CR-007 follow-ups | Follow-up CR after CP-2 (not diffed now) | OPEN; follow-up to CR-007 |
| CONFLICT-PREP-016 | Shared severity enum `blocker\|major\|minor\|nit\|question` (AK-CORE.md:2753) vs the review-findings severity enum without `question` (Appendix A.2, ~:2818) | AK-CORE.md:2753, ~2818 | One enum; `question` stays out of findings and goes to a separate questions list | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-015 |
| CONFLICT-PREP-017 | Plan D0.2 says the repository is private; GitHub reports it PUBLIC | `gh repo view` 2026-12-07 (PD-011) | Owner decides visibility; plan text follows | DECIDED by the owner: the repository stays public (R&D decision card D-RD-444, 2026-12-19). Plan D0.2 text is corrected by CR-028 (merged 2026-12-19); `readme.md` follows in plan task A1.4 |
| CONFLICT-PREP-018 | `design/ak-default/README.md:15` state names (`default`, `permission-denied`) vs spec 15.9 (`forbidden`) | DS README:15; AK-CORE 15.9 | One state vocabulary (CR-025 S03) applied to DS source in PREP-07 | CLOSED 2026-12-25: `design/ak-default/README.md` uses `forbidden` on the 2.0 branch. Was: OPEN; CR-025 |
| CONFLICT-PREP-019 | AK-CORE 0.4 requires `tool-`/`mcp-` ID prefixes; CATALOG Part 9 uses unprefixed IDs (`axe-core`, `storybook`, `git`) | AK-CORE 0.4; CATALOG Part 9 | Prefix catalog IDs (follow-up CR) | OPEN |
| CONFLICT-PREP-020 | GAP-017 counts 8 untraced business rules; grep finds 9 (BR-10 too) | CR-018 | GAP-017 corrected to 9 | RESOLVED in CR-018 |
| CONFLICT-PREP-021 | Two version matrices: TRD §20 vs AK-CORE 29.1 with different rows (GAP-020) | TRD:10, 292; AK-CORE.md 29.1 | TRD §20 canonical, 29.1 points to it | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-017 |
| CONFLICT-PREP-022 | CR-012 compares export hashes "against the manifest" while CR-025 S08 makes `ak design:ingest` write that manifest from its own checksums (circular check) | CR-012:36; CR-025:181 | Compare against the owner-recorded file list / PAGE-CATALOG only; the manifest records the result | CLOSED 2026-12-25: its change request is in force since CP-2 (2026-12-08). Was: OPEN; CR-012 + CR-025 (fix round) |

## CONFLICT-PREP-023 — AK Default sample content is domain-specific (2026-12-13)
- Location: design/ak-default previews, templates, foundations/09-sample-data.md, 10-content-glossary.md (booking 82 files, venue 55, guest 43, EGP 36, Cairo districts; templates TemplateBookingFlow, TemplateBookingStates, TemplateVenueDetail).
- Evidence: grep counts in session 2026-12-13; owner message (relayed) requires generic, domain-neutral content reusable for e-commerce, LMS, portfolio, SaaS and client documents (BRS/SRS/PRD/TRD).
- Rule: AGENTS.md "project-agnostic and market-neutral".
- Resolution (in progress, release blocker for 1.0.0): neutral, domain-free fixtures and copy (no tailoring to any product type, per owner 2026-12-13 21:04Z), layout-based template names with migration rows, currency as a single fixture placeholder formatted by locale, build lint that fails on domain terms. Owner 21:07Z: add one domain-free TemplateDocument (requirements document layout following AK-Core document standards: BR/FR/NFR/ACC IDs, requirement and traceability tables, explicit statuses, decision/risk callouts). Follow-up after release: plan reuse of templates across products the same way AK-Core is reused. Also covers RR-14 note: first Claude publish follows PD-015 (Claude Code publishes after checks), later syncs from the signed tag.

## CONFLICT-PREP-026 — Name of the second reviewer for high-risk changes (2026-12-22)

| Source | Text |
|---|---|
| `AK-CORE.md:2281` | High-risk diffs get a second reviewer, the Claude subagent `security-reviewer`, in addition to Codex |
| `.claude/agents/codex-dispatcher.md:15`, `CLAUDE.md` (tool routing) | `independent-reviewer` for high-risk changes |
| `AK-CORE-CATALOG.md`, Part 11.2 | `security-reviewer` is `PLANNED`; it does not exist yet |

Proposed resolution: `independent-reviewer` stands in until `security-reviewer` is built; then the three files name `security-reviewer`. The owner's rule of 2026-12-22 (PD-087) asks for a review by both models and names no agent. **Open**; the text changes with a change request of phase B, batch 1.

## CONFLICT-PREP-029 — Arabic sample text and the English rule (2026-12-22)

- **Places:** `AGENTS.md` rule 10 ("All repository content is English") against the Arabic sentences in the trigger tests of CR-035 (local branch) and in the released `design/ak-default/`. The samples under `docs/standards/` had some too; they now hold the mark `[Arabic text]`.
- **Proposed:** a narrow exception for sample and test data in a second language, as an owner patch of rule 10.
- **State:** RESOLVED 2026-12-22 by the owner: Arabic sentences are allowed in test data and samples only, the rest of the repository stays English (PD-130). The text of rule 10 follows as an owner patch (PD-132).

## CONFLICT-PREP-035 — Gaps and older rules in the text of plan 3.0.4 (2026-12-23)

- **Places:** (1) PD-103 names task B0.4 (catalog checks before batch 2); the task table of plan 13.3 has no such row. (2) Plan 13.1, step 3, allows at most three review rounds (D-RD-110); PD-136 allows one full round and one re-check. (3) The critical path in plan section 4 puts flags, audit, jobs and abuse protection after identity; plan section 6 (T6.1 to T6.5 before T7.1) and `docs/spec/AK-CORE-TRD.md`, "Build order inside AK4/AK5", put them before it.
- **In force:** PD-103 and PD-136, as decisions of the owner; for the build order section 6 and the TRD, because they follow the dependencies.
- **Proposed:** the change request on the small texts of batch 1 corrects the three places.
- **State:** open.

## CONFLICT-PREP-034 — R&D decisions of batch 1 against the exception of CR-038 (2026-12-23)

- **Places:** the reading of D-RD-432 in `docs/research/AK-CORE-RD-ROUND2.md` 9.1 ("before that, the only project is AK-Core itself") and lifecycle v4 (CR-RD-07: design starts after the backend gate) against CR-038, limits 2 and 8, and `docs/spec/core/part-02-lifecycle.md` 2.2, whose exception counts on a design track that starts at `DATA_FROZEN`.
- **In force:** CR-038 (PD-127, PD-139, PD-140), for one project. The R&D decisions are `PROPOSED`.
- **Proposed:** CR-RD-07 and CR-RD-15 carry the exception over in their own text, with the same limits.
- **State:** open, closes with these change requests.

## CONFLICT-PREP-033 — MIT licence against BR-07 (2026-12-23)

- **Places:** `LICENSE` (MIT; PD-007 of 2026-12-07) against `docs/spec/AK-CORE-BRS.md`, BR-07 ("AK-Core remains the owner's property; clients receive a permanent license to use it inside their product") and section 12 ("proprietary to the owner"), and against D-RD-477 of 2026-12-19 ("a licence file reserves all rights"; `PROPOSED`, for CR-RD-15).
- **Evidence:** MIT lets anybody use, change and sell the code. The repository is public (PD-067) and has no forks (GitHub API, 2026-12-23).
- **In force:** `LICENSE` as it stands, until the owner decides. Not legal advice: rights already given with a copy under MIT are a question for a lawyer.
- **Proposed:** BR-07 holds. The repository stays public, and `LICENSE` becomes a text that reserves all rights, in a pull request of its own.
- **State:** decided 2026-12-23 (PD-147): BR-07 holds, all rights reserved, the repository stays public. CLOSED: pull request 30 changed `LICENSE` (merged 2026-12-25).

## CONFLICT-PREP-032 — Where the first client project gets a missing general feature (2026-12-23)

- **Places:** `AK-CORE.md` 10.1 (a pack is built in the client project and harvested after delivery), Part 28 ("Client deadlines are never blocked on AK-Core changes") and the plan, section 7, item 3, against the owner's decision of 2026-12-23 (PD-139): a general feature that the first client project needs and AK-Core lacks is built and released in AK-Core first.
- **In force:** PD-139, for this one project. The rules of 10.1 and Part 28 are written for projects after 1.0 and stay for them.
- **Effect:** the project can have to wait for a release of AK-Core.
- **State:** RESOLVED 2026-12-23 by the owner (PD-139); written into CR-038 as limit 9 and into MP-D-05 of the plan. Replaced on 2026-12-25 by PD-150: what is missing is built in the private copy.

## CONFLICT-PREP-031 — Release bar of 1.0.1 in the plan (2026-12-22)

- **Places:** plan, MP-D-04 ("Zero open findings, minor included", from PD-031) against PD-096 (no blocker or major open; accessibility and right-to-left findings are fixed now), which replaced PD-031, and PD-113, PD-115 and PD-122 (PRB-DS-266 closes before 2.0).
- **In force:** PD-096 with its named exceptions; the owner approved the release on that ground (PD-131).
- **Proposed:** the text of MP-D-04 follows in the pull request that applies CR-037 and CR-038 to the plan.
- **State:** RESOLVED: the bar is on `main` with pull request 26 (plan 3.0.3). That text names PRB-DS-265 as the exception, which is fixed; the open known issue is PRB-DS-266. Corrected in plan 3.0.4.

## CONFLICT-PREP-030 — Who removes the three tool files of CR-029 (2026-12-22)

- **Places:** PD-049 and CR-029 2.9 (after the moves the agent opens a pull request of its own that removes them) against the later limit of the owner in PD-122 (agents do not delete).
- **Proposed:** the later limit counts. The agent prepares nothing; the files stay until the owner removes them or asks for that pull request. They do no harm.
- **Added on 2026-12-23:** a fourth file belongs to the question, `ai/prep/evidence/a1/cr-029-suites.sh` (CR-029, 2.9). The moves are merged.
- **State:** decided 2026-12-23 (PD-143): one pull request of the agent removes these four files only, and the owner merges it. CLOSED: merged with pull request 29 (2026-12-25).

## CONFLICT-PREP-028 — Start of CR-035 before the release of 1.0.1 (2026-12-22)

- **Places:** plan section 0 rule 1 and section 12.4 (CR-035 starts after the signed tag `ak-default-v1.0.1`) against the owner's order of 2026-12-22 (PD-122: standards, moves, CR-035, CR-036), which does not name the release.
- **In force:** the condition of the plan stays. The preparation on a local branch is not the start of the batch: the owner allowed it in his own words ("prepare the next steps on local branches: the CR-029 moves (merge commit only), then CR-035, then the CR-036 build and test inside AK-Core only", PD-114, point 3).
- **Proposed:** no change of the plan. The pull request of CR-035 opens when the tag exists, or when the owner says that it need not wait.
- **State:** RESOLVED 2026-12-22 by the owner: the local preparation goes on, the pull request waits for the release of 1.0.1 (PD-129). The plan does not change.

## CONFLICT-PREP-027 — Place of the early starter batch (CR-035) and of its fallback (2026-12-22)

| Source | Text |
|---|---|
| PD-105 (owner, order of work) | After the release of 1.0.1: CR-035, **then** AK Default 2.0 |
| `AK-Core-Master-Implementation-Plan.md`, section 0 rule 1 and section 12.4 (text of CR-035, PD-098 to PD-100) | The batch runs **beside** A4 and does not hold it back |
| Same file, 12.4 "Exit" | If the batch is not finished when phase B could start, the owner decides whether phase B waits |
| PD-100 (owner) | Already decided: phase B starts, and the rest returns to its original tasks |

State today: CR-035 is parked (PD-116, a choice of the agent). Working rule until the owner decides: AK Default 2.0 starts after the release of 1.0.1 and does not wait for a parked batch; PD-114 (2) says that the next independent item is taken. If the owner allows one more attempt, the batch runs beside A4.

Proposed resolution: the owner confirms "beside A4"; the next change request that touches plan 12.4 replaces its last sentence by PD-100. **RESOLVED** 2026-12-23 with CR-039 (PD-138): the batch holds back neither phase B nor A4, and 12.4 says so.

## CONFLICT-PREP-024 — Document-rule inconsistencies in the specification (2026-12-13)
Found while extracting rules for AK Default "Document standards" (brief ai/prep/briefs/G13-document-rules.md). Not resolved here; spec edits need a change request.
1. BRS ID set: AK-CORE.md:90 (AS, RK) vs :514 (KPI, STK); risk IDs RK-* (:90) vs RISK-NNN (:3334).
2. Priority: Must@R1/Should@R1/Could@R2 (:537) vs Must@1.0/Could@later (AK-CORE-SRS.md:54).
3. Document status PROPOSED (AK-CORE-BRS.md:10) is not in the Part 0.1 enum; requirement status lowercase (:538).
4. Claim labels: Part 0.1 has CONTRADICTORY, no ASSUMPTION; owner global rules use ASSUMPTION.
5. No general CR ID format (only SCR-###); no BRD type (nearest BRS).
6. AK-CORE-SRS.md:82 FR table omits owner, status, rationale required by :538.
Proposed handling for AK Default 1.0.0: the Document standards foundation documents the union (ASSUMPTION allowed as a claim label alongside CONTRADICTORY; BRD treated as BRS alias; CR-NNN for change requests) and cites this conflict; spec CR to align AK-CORE.md follows after release.

## CONFLICT-PREP-025 — K-07 has two different targets (2026-12-20)
- Location: `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` K-07 (recommendation, approved with PD-016) and `ai/prep/PROBLEM-REGISTER.md` PRB-DS-011 ask for the full QA gate on the tag `ak-default-v1.0.0`. `AK-Core-Master-Implementation-Plan.md`, task A3.6, defines K-07 as the full gate on the 1.0.1 release candidate.
- Evidence: the four texts as they stand; found by the Codex review of the 1.0.1 diff (DS101B-05). A run on 1.0.1 says nothing about the files of the old tag, because the CSS, the cards and the runner have changed since.
- Proposed resolution: the gate on 1.0.1 replaces the run on the old tag. 1.0.1 replaces 1.0.0 for every product, and the old runner has the gap K-01. After the gate has passed, K-07 gets the status "superseded by the gate on 1.0.1", and the record keeps saying that 1.0.0 was never run in full after its last CSS change.
- Status: RESOLVED 2026-12-22. The owner approved the proposed resolution (PD-041).
