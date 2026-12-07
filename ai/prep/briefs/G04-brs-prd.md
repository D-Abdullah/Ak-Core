# G04 — Brief: AK-CORE-BRS.md and AK-CORE-PRD.md

- Reader: spec-reader subagent (read-only). Date: 2026-12-06.
- Sources: `AK-CORE-BRS.md` (242 lines, v2.0.0, PROPOSED), `AK-CORE-PRD.md` (268 lines, v2.0.0, PROPOSED). Both read in full.
- Cross-checks were run with grep against `AK-CORE.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Implementation-Plan.md`, `AK-Core-Master-Prompt.md`, `readme.md` and `AGENTS.md`.
- TOC anchors: a slug check over both files found 0 broken in-page anchors.
- Injected instructions: **none found**. Neither file contains text addressed to AI agents that tries to steer the reader.

---

## 1. Purpose and obligations per section

### 1.1 AK-CORE-BRS.md

| Section | Lines | Purpose | Main obligations |
|---|---|---|---|
| Header | BRS:1-13 | Document metadata | Status PROPOSED until the owner signs (decision T10). The BRS owns BG, BR, CON, AS, RK, STK, licensing and cost principles (BRS:11) |
| 1 Document control | BRS:35-42 | Version history | Changes after approval go through change control, `AK-CORE.md` 6.9 (BRS:42) |
| 2.1 Operating model | BRS:46-48 | Solo owner with AI agents | Claude Code is the only orchestrator. Codex reviews and is the second implementer. Other agents run only through verified adapters (BRS:48) |
| 2.2-2.4 Problem, opportunity, cost of doing nothing | BRS:50-68 | Business case (5W2H) | Measure the foundation share of build time on the first two projects (BRS:60) |
| 2.5 Strategic decision D1 | BRS:70-72 | Build order | AK-Core is built completely first. Client deadlines and AK-Core never block each other. The first client project after 1.0 is the golden reference (BRS:72) |
| 3 Goals and KPIs | BRS:74-86 | BG-01 to BG-09 | Each goal has a KPI, baseline, target and date. BG-01: bootstrap in ≤ 1 working day. BG-02: 40% shorter delivery. BG-06: 100% reviewed with evidence. BG-09: 100% registry coverage |
| 4 Stakeholders and RACI | BRS:88-99 | STK-01 to STK-08 | The owner is the sole approver of human gates (BRS:92). Optional agents stay disabled until verified (BRS:96) |
| 5.1 In scope for 1.0 | BRS:103-113 | 1.0 scope | All 30 modules (13 core, 17 gated), design pipeline, AI control plane, registries (266 skills), `ak` tooling, infrastructure and 5 market profiles |
| 5.2 Out of scope | BRS:115-117 | Exclusions | Capability packs (Part 10), alternative stacks, SaaS, marketplace, private registry |
| 5.3 Capability map | BRS:119-131 | L1/L2 business capabilities | None (descriptive). It is not linked to PRD CAP IDs |
| 6 As-is / to-be | BRS:133-145 | Target state | Descriptive. It implies `ak init` presets, signed images and harvested lessons |
| 7 Business rules | BRS:147-165 | BR-01 to BR-15 | Market neutrality, backend first, writer ≠ reviewer, evidence, owner approvals, no real client data, subscription-only AI with keychain tokens, single owning document, dated external facts, human approval for high-impact actions |
| 8 Business data | BRS:167-175 | Data ownership and retention | Lessons and metrics hold no client personal data. Evidence is kept for the project life plus warranty |
| 9 Constraints | BRS:177-190 | CON-01 to CON-10 | Golden Path versions (BRS:183), nine canonical files (BRS:189), 22-26 week window (BRS:190) |
| 10 Assumptions | BRS:192-202 | AS-01 to AS-07 | Each assumption has an owner and a validate-by stage |
| 11 Risks | BRS:204-216 | RK-01 to RK-09 | Mitigations: Monte Carlo forecast from week 4, scope re-decision at R2, 90-day registry re-verification |
| 12 Market, legal, licensing | BRS:218-224 | Licensing and data protection | SBOM licences. Copyleft in the kernel needs an ADR. Third-party telemetry off. Market profiles are guidance only |
| 13 Cost control | BRS:226-230 | Running-cost rules | A new paid tool needs an ADR with cost and value. Each client gets a cost model before signature. Spend caps in K29/K11 |
| 14 Benefits realization | BRS:232-234 | KPI measurement | Measure BG KPIs at each project close into `docs/METRICS.md`. Quarterly promote/deprecate review |
| 15 Acceptance | BRS:236-242 | Sign-off criteria | Accepted when every goal has a KPI with baseline and target, every rule has an example and an exception, constraints reflect D1-D11 and T1-T11, and the owner records approval. Currently Pending |

### 1.2 AK-CORE-PRD.md

| Section | Lines | Purpose | Main obligations |
|---|---|---|---|
| Header | PRD:1-12 | Metadata | Owns PER, JRN, CAP, FEAT, UX, release scope and non-goals. Traces up to the BRS and down to the SRS and TRD |
| 1 Vision | PRD:37-45 | Positioning | Template plus method. 30 modules (13 on, 17 by requirement). D2 hybrid identity (PRD:45) |
| 2 Goals served | PRD:47-59 | BG to product mapping | One row per BG (all 9 covered). No CAP IDs are cited |
| 3 Personas | PRD:61-72 | PER-01 to PER-06 | PER-06 (end users) is served only through kernel FRs |
| 4 Jobs to be done | PRD:74-84 | Nine JTBD statements | No IDs |
| 5 Journeys | PRD:86-126 | JRN-01 to JRN-07 | JRN-01 maps the lifecycle to prompts P00-P40. JRN-02 and JRN-07 cover recovery (`AK-CORE.md` 25.5). JRN-06 covers tool adoption (P44) |
| 6 Surfaces | PRD:128-147 | Interfaces and platforms | `ak` sub-commands (PRD:133). Product platforms: Angular 22 SSR/CSR, Expo SDK 58, NestJS 12 + BullMQ/Valkey |
| 7 Catalog | PRD:149-169 | CAP-01 to CAP-15, FEAT-01 to FEAT-50, release per feature | R1 at about week 9, R2 at about week 14, 1.0 at about week 24 (PRD:151) |
| 8 Feature details | PRD:171-186 | Behaviour and edge cases for 12 FEATs | Examples: idempotent `ak init` with `--dry-run` default; disabling a core module refused without an ADR; `@latest` detection; signed gate enforcement |
| 9 Module activation UX | PRD:188-194 | `ak init` and `ak state --modules` flow | Each gated module needs a justifying requirement ID |
| 10 Roles | PRD:196-205 | Permissions | The orchestrator cannot approve human gates or deploy outside CI. Delegated agents work only in their worktree. Points to CATALOG Part 11 |
| 11 Experience principles | PRD:207-214 | UX-01 to UX-06 | Honest status labels. Exact-fix errors |
| 12 Localization | PRD:216-218 | Language | Engineering content in English. Client outputs in the client's language. Arabic and English in the kernel |
| 13 Metrics | PRD:220-224 | North star and supporting metrics | Forecast at 50% and 85% from week 4 |
| 14 Release plan | PRD:226-232 | R1, R2 and 1.0 contents and exit criteria | R1 exit includes `AK-KERNEL-CORE` and CI green with signing. R2 exit: all 30 modules `BACKEND-VERIFIED` and `AK-KERNEL-FULL` |
| 15 Non-goals | PRD:234-240 | Exclusions | Mirrors BRS 5.2 |
| 16 Product acceptance | PRD:242-250 | PAC-01 to PAC-05 | Each criterion maps to SRS ACC/NFR IDs |
| 17 Risks, open questions | PRD:252-262 | OQ-01 to OQ-05 | Risks and assumptions are taken from the BRS by reference |
| 18 Sign-off | PRD:264-268 | Owner decision | Pending |

---

## 2. IDs

### 2.1 IDs defined

| Prefix | Count | File:lines | Notes |
|---|---|---|---|
| BG- | 9 | BRS:78-86 | BG-01 to BG-09 |
| STK- | 8 | BRS:92-99 | STK-01 to STK-08 |
| BR- | 15 | BRS:151-165 | BR-01 to BR-15 |
| CON- | 10 | BRS:181-190 | CON-01 to CON-10 |
| AS- | 7 | BRS:196-202 | AS-01 to AS-07 |
| RK- | 9 | BRS:208-216 | RK-01 to RK-09 |
| PER- | 6 | PRD:67-72 | PER-01 to PER-06 |
| JRN- | 7 | PRD:88, 104, 108, 112, 116, 120, 124 | JRN-01 to JRN-07 |
| CAP- | 15 | PRD:155-169 | CAP-01 to CAP-15 |
| FEAT- | 50 | PRD:155-169 | FEAT-01 to FEAT-50. FEAT-49 sits in CAP-11 and FEAT-50 in CAP-13 (numbered out of order, appended later) |
| UX- | 6 | PRD:209-214 | UX-01 to UX-06 |
| PAC- | 5 | PRD:246-250 | PAC-01 to PAC-05. **Not listed in the PRD "Owns" line (PRD:9)** |
| OQ- | 5 | PRD:258-262 | OQ-01 to OQ-05. **Not listed in the PRD "Owns" line** |
| **Total** | **152** | | No duplicate definitions found |

### 2.2 IDs referenced but defined elsewhere

| ID | Referenced at | Defined at | Resolved? |
|---|---|---|---|
| D1 | BRS:40, 70 | AK-CORE.md:3053 | yes |
| D1-D11 (range) | BRS:10, 40, 240 | AK-CORE.md:3053-3063 | yes |
| D2 | PRD:45 | AK-CORE.md:3054 | yes |
| T1-T11 (range) | BRS:40, 240 | AK-CORE.md:3064-3074 | yes |
| T10 (decision) | BRS:10, PRD:8 | AK-CORE.md:3073 | yes. The name looks like a T<week>.<n> task (the plan has 4 `T10.x` tasks). See F-14 |
| K01-K30 | BRS:106, 229 (K29/K11); PRD:159 | AK-CORE.md:898-933 | yes. The PRD core list (K01-K07, K13, K14, K18, K19, K20, K25) matches the Part 8.2 classes |
| P00, P01, P02-P05, P06, P07, P08, P09-P10, P11, P12, P13-P14, P15-P16, P17, P18, P20, P25, P26, P31-P35, P40, P44 | PRD:92-101, 110, 122, 246, 258 | AK-Core-Master-Prompt.md (Part E, from line 223) | yes, all have headings |
| ACC-01, 02, 14, 16, 17, 18 | PRD:246-250 | AK-CORE-SRS.md:338-355 | yes |
| NFR-09, NFR-13, NFR-17 | PRD:246-249 | AK-CORE-SRS.md:287, 291, 295 | yes |
| ADR-0003 | PRD:260 | AK-CORE-TRD.md:84 | yes |
| ADR-0005 | PRD:259 | AK-CORE-TRD.md:86 | yes |
| FR / NFR / ACC (generic) | PRD:11 | SRS | yes (generic) |
| Gates `BOOTSTRAP`, `DATA-FREEZE`, `AK-KERNEL-CORE`, `AK-KERNEL-FULL`, `SYNC` | BRS:78, 80; PRD:179, 230-231 | AK-CORE.md:2568, 1362, 2593 and others | yes |
| States `FRONTEND_PLAN`, `BACKEND_REVIEWED`, `BACKEND_VERIFIED`, `DESIGN_APPROVED`, `DATA_FROZEN` | BRS:152; PRD:178 | AK-CORE.md:262-282 | yes |
| FR-* by number | none cited in either file | — | — |
| T<week>.<n> | none cited | — | — |

**Unresolved referenced IDs: 0.**

---

## 3. Internal references

| Line | Text (paraphrased) | Kind |
|---|---|---|
| BRS:12, PRD:10-11 | List of related canonical files | doc |
| BRS:42 | Change control, `AK-CORE.md` Part 6.9 | section (exists, AK-CORE.md:806) |
| BRS:117 | Capability packs, `AK-CORE.md` Part 10 | section (exists, :1177) |
| BRS:111 | `AK-CORE-CATALOG.md` registries | doc |
| BRS:154 | `ai/evidence/` | path (planned, used across the spec) |
| BRS:155 | Phase summary inside Claude Code | section concept (`AK-CORE.md` 2.4) |
| BRS:189 | Nine canonical files | doc (all 9 exist) |
| BRS:224, 222 | BR-07, BR-09, BR-11 self-references | id |
| BRS:228 | BG-08 | id |
| BRS:229 | K29, K11 spend caps | id |
| BRS:234 | Delivery metrics, `AK-CORE.md` Part 6.8 | section (exists, :793) |
| BRS:234 | `docs/METRICS.md` | path. **Not used anywhere else.** AK-CORE.md:804 uses `docs/12-quality/DELIVERY-METRICS.md` (F-09) |
| PRD:8 | BRS BG-01 to BG-09, BR-01 to BR-15 | id range |
| PRD:91 | `ai/INTAKE.md` | path (planned, also in AK-CORE.md and the Master Prompt) |
| PRD:106 | `AK-CORE.md` 25.5 recovery protocol | section (exists, :2517) |
| PRD:118 | `ai/LESSONS.md` | path (planned) |
| PRD:133 | `ak` sub-commands | CLI surface |
| PRD:135 | `catalogs/` | path (planned) |
| PRD:177 | `docs/COMPATIBILITY.md` | path (planned, defined in the TRD) |
| PRD:176 | `ak.modules.yaml` | path (planned) |
| PRD:180 | `PAGE-CATALOG.yaml` | path (planned) |
| PRD:181 | `tooling/agents/README.md` | path (planned. Today `tooling/` contains only `claude/`, `codex/` and `install-agent-setup.sh`) |
| PRD:183 | `catalogs/**`, schemas | path (planned) |
| PRD:185 | `AK-CORE.md` Part 25 | section (exists, :2480) |
| PRD:186 | `ak.modules.yaml` `infra.proxy` | path/key (also in SRS FR-205 and AK-CORE.md) |
| PRD:190 | Archetypes, `AK-CORE.md` Part 4.4 | section (exists, :468) |
| PRD:193 | `ak state --modules` | CLI. **Not defined in the SRS or anywhere else** (F-11) |
| PRD:204 | Role catalog and permission matrix, `AK-CORE-CATALOG.md` Part 11 | section (exists, CATALOG:862) |
| PRD:246-250 | ACC, NFR IDs | id |
| PRD:254 | RK-01 to RK-09, AS-01 to AS-07 | id range |
| PRD:259-260 | ADR-0005, ADR-0003 | id |

---

## 4. Traceability

- **BG → CAP.** PRD §2 (PRD:51-59) covers all 9 BGs, but it names features in prose, not CAP or FEAT IDs. So no BG → CAP link can be machine-checked.
- **BR → CAP/FEAT.** There is **no link at all**. The PRD cites BR only as the range in its header (PRD:8).
- **BR → FR (SRS).**
  - Explicitly traced: BR-01 (SRS:245), BR-02 (SRS:107), BR-08 (SRS:160), BR-11 (SRS:66), BR-13 (SRS:214), BR-15 (SRS:118). BR-10 is cited only in AK-CORE.md:1970.
  - **No downstream trace: BR-03, BR-04, BR-05, BR-06, BR-07, BR-09, BR-12, BR-14** (8 of 15).
- **BG → FR.**
  - Only BG-01 is traced (SRS:76, FR-001).
  - **BG-02 to BG-09 have no FR or NFR trace.** BG-09 appears only in the plan's quarterly review (Plan:397).
  - No plan task records the BG-02 baseline that BRS:79 says must be captured before 1.0.
- **CAP/FEAT → FR.**
  - All 15 CAPs are cited in the SRS.
  - All 50 FEATs are cited by at least one FR (SRS:76-245). **No orphan FEAT.**
  - FR-042 (SRS:118) has no FEAT and traces only to BR-15.
  - NFR-01 to NFR-19 (SRS:279-297) carry **no upward trace** (no FEAT, BG or BR). SRS FR-021 requires the traceability validator to fail on any FR or NFR without an upward trace, so the spec would fail its own validator (F-04).
- **Release consistency (FEAT vs FR priority).**
  - FEAT-37 is R1 (PRD:164, and the R1 exit "CI green with signing", PRD:230), but FR-181 (signing and provenance) is `Must@1.0` (SRS:222) (F-05).
  - FEAT-05 (backlog generation) is R1 (PRD:156), but the R1 row of the release plan (PRD:230) omits CAP-02 entirely (F-06).
- **Other upstream IDs with no downstream use.**
  - STK-*: none.
  - PER-04: not in the SRS.
  - JRN-02, JRN-03, JRN-05: not in the SRS.
  - AS-02, AS-04, AS-05: not referenced.
  - RK-02 to RK-09: not referenced (only RK-01, at Plan:40).
  - CON-02, 04, 05, 06, 07, 09: not referenced.
  - UX-*, PAC-*: not referenced outside the PRD.
  - OQ-03 and OQ-04: not tracked in the plan. OQ-01, OQ-02 and OQ-05 are tracked (Plan:431, 152, 432).
- **PAC → ACC strength.**
  - PAC-02 (PRD:247) maps to ACC-02, which only tests that disabling a module with data is refused. That does not prove "no manual code edits". NFR-13 covers the claim.
  - PAC-01 maps to ACC-01, which has no timing. Only NFR-09 is a demonstration, so the "≤ 1 working day" limit is not measured.

---

## 5. Findings

Severity scale: blocker / major / minor.

| # | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F-01 | major | BRS:96, 161, 197, 210 | Optional agent named "Cursor" ("Cursor post-acquisition", "optionally Cursor"). It is stale against the rename to Grok Build (CLI `grok`) dated 2026-11-30 and already reflected in the repo `AGENTS.md:27`. The rename also predates the BRS v2.0.0 date (3 Dec 2026). The same stale name is in SRS FR-167 and IR-03, AK-CORE.md:2116 and 2715, CATALOG:781 and 953, TRD:67, and readme:49 | Raise a CONFLICT and change request. Rename to "Grok Build (formerly Cursor; CLI `grok`)" in STK-05, BR-11, AS-02 and RK-03. Replace the acquisition wording in AS-02 with a dated, sourced verification label (BR-13). Apply across all nine files in one CR |
| F-02 | major | BRS:201 (AS-06) | The assumption says the Claude Design standalone site closes on 14 Dec 2026, but its validate-by is AK6. AK6 falls months after the closure, and the closure is 8 days from today (2026-12-06). The assumption will be decided by events before it is validated | Set validate-by to "now (AK0/AK1), before 14 Dec 2026". Add an immediate task to confirm the export path and archive any designs (T11) |
| F-03 | major | PRD:8; BRS:147-165 | There is no BR → CAP/FEAT trace. 8 of 15 BRs (BR-03 to 07, 09, 12 and 14) have no downstream FR. Rules like BR-03 (writer ≠ reviewer) and BR-04 (evidence) are core to the method but cannot be traced | Add a "Rules enforced" column to PRD §7 or a BR → CAP matrix. Add BR refs to the relevant SRS FRs (for example the review-gate FRs for BR-03 and evidence for BR-04) |
| F-04 | major | PRD §2 (51-59); SRS:279-297 | BG-02 to BG-09 have no measurable downstream requirement. NFRs have no upward trace at all, which FR-021 would reject | Give each NFR a trace column (BG/FEAT). Map BG-02 to BG-09 to metric FRs (FR-025, FR-026) or NFRs |
| F-05 | major | PRD:164, 230 vs SRS:222 | Supply chain FEAT-37 is R1, and the R1 exit requires "CI green with signing", but FR-181 (SBOM, cosign, provenance) is Must@1.0 | Decide one release. Either split FR-181 (signing at R1, deploy-time verification at 1.0) or move FEAT-37 signing to 1.0 and fix the R1 exit criterion |
| F-06 | minor | PRD:156 vs PRD:230 | FEAT-05 is labelled R1, but the R1 row of the release plan omits CAP-02 (05). The 1.0 row lists only CAP-02 (06-07), so FEAT-05 is in no release | Add "CAP-02 (05)" to the R1 row |
| F-07 | minor | BRS:156 vs BRS:240 | BR-06 has the example "—". §15 requires every rule to have an example and an exception, so the BRS fails its own acceptance test | Add an example, for example "Proposal shows provider running costs only" |
| F-08 | minor | BRS:106, PRD:39 vs AK-CORE.md:463 | "13 core-mandatory / 13 always on" is stated without qualification. In Lite projects K04 and K19 are not always on, and K01-K03, K05 and K25 depend on the project having accounts | Add "in Standard/Enterprise tiers (Lite: see `AK-CORE.md` 4.3)" |
| F-09 | minor | BRS:234 | Metrics path `docs/METRICS.md` is used nowhere else. AK-CORE.md:804 uses `docs/12-quality/DELIVERY-METRICS.md` | Align to one path, owned by AK-CORE.md |
| F-10 | minor | PRD:214 vs AK-CORE.md:69-78 | UX-06 lists 4 status labels and omits `BACKEND-VERIFIED`, `BLOCKED`, `NOT RUN` and `DEPRECATED` (Part 0.1) | Reference "Part 0.1 labels" instead of listing them |
| F-11 | minor | PRD:193 | `ak state --modules` is defined nowhere in the SRS, TRD or plan, so it has no FR | Add an FR under FEAT-14 (or drop the flag) |
| F-12 | minor | PRD:259 vs AK-CORE.md:3066 | OQ-02 is shown as open, but decision T3 says it "closes OQ-02" (pending the AK1 POC). OQ-01 vs T6 is similar | Mark OQ-02 "decided (T3), proof pending AK1". Add OQ-03 and OQ-04 to the plan's decision list (Plan:431-434), which tracks only OQ-01 and OQ-05 |
| F-13 | minor | PRD:9; AK-CORE.md:84-96 | The PRD defines PAC-* and OQ-*, and the BRS defines STK-*, but the "Owns" lines and the AK-CORE.md 0.2 ownership table omit them. That breaks BR-12 "one owning document" for the validator | Add PAC, OQ and STK (and UX, PER) to the Owns lines and to Part 0.2 |
| F-14 | minor | BRS:10, PRD:8 | "Decision T10" can be confused with plan task notation `T10.n` (4 tasks exist) | Write it as "technical decision T10 (Appendix C)" or rename the technical baseline to `TB-nn` |
| F-15 | minor | BRS:183 (CON-03) | BRS restates the technology versions owned by the TRD (BR-12). It also gives them without the date and source that BR-13 requires. AK-CORE.md 29.1 marks several of them PARTIALLY_VERIFIED as of 3 Dec 2026 | Reference the TRD compatibility matrix by ID instead of restating, or add "as of 2026-12-03, see TRD" |
| F-16 | minor | BRS:79 (BG-02) | The baseline is "record the owner's last comparable project before 1.0", but no plan task captures it | Add a plan task (AK0/AK1) to record the baseline with evidence |
| F-17 | minor | BRS:84 (BG-07), BRS:86 (BG-09), PRD:213 (UX-05), PRD:43 | Ambiguous or untestable wording. "≥ 5 lessons per project" can be gamed and does not measure quality. "Measured value" is undefined. "Luxury bar from the first run" has no metric. "Everything switchable" contradicts the core modules that need an ADR to disable | BG-07: count lessons *promoted after review*. BG-09: reference the adoption-scorecard threshold. UX-05: bind to the design scorecard ≥ 85/88 and the document-builder checks. Reword "everything switchable" to "every gated module switchable" |
| F-18 | minor | BRS:153 (BR-03) | "Significant change" is undefined in the BRS. AK-CORE.md P4 (line 182) also leaves it undefined | Define it once in AK-CORE.md (for example non-trivial code, schema, contract, config, gate or spec change) and reference that |
| F-19 | minor | PRD:247 | PAC-02 is verified by ACC-02, which tests a refusal, not "no manual edits". PAC-01's "≤ 1 working day" has no timed ACC | Add ACC-13-type evidence (NFR-13 per module) and a timed run to ACC-01 or NFR-09 |
| F-20 | minor | BRS:119-131 vs PRD:155-169 | The BRS capability map (L1/L2) and the PRD CAP-01 to CAP-15 are parallel taxonomies with no mapping | Add a CAP column to BRS 5.3 or drop the BRS map in favour of the PRD |
| F-21 | minor | BRS:115-117 vs PRD:234-240 | Non-goals are duplicated in BRS 5.2 and PRD §15 (BR-12) | Keep one owner (BRS 5.2) and reference it from PRD §15 |

No blocker found. No contradiction found on gates or state names: BR-02 and BR-05 match AK-CORE.md:179 and 280-282.

---

## 6. Summary

- **Defined IDs: 152.** BG 9, STK 8, BR 15, CON 10, AS 7, RK 9, PER 6, JRN 7, CAP 15, FEAT 50, UX 6, PAC 5, OQ 5. No duplicates.
- **Referenced external IDs:** D1-D11, T1-T11, K01-K30, P00-P44 (subset), ACC ×6, NFR ×3, ADR ×2. **Unresolved: 0.**
- **Broken anchors:** 0.
- **Findings:** 21 in total. 0 blocker, 5 major, 16 minor.
