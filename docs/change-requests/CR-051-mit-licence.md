# CR-051: AK-Core is open source under the MIT License

| Field | Value |
|---|---|
| ID | CR-051 |
| Title | The MIT License for the whole repository; BR-07 and the texts that called AK-Core proprietary |
| Date | 2026-12-27 |
| Author | Claude Code (agent) |
| Status | Approved by the owner on 2026-12-27 (PD-184); diff applied |
| Class | business rule, spec-text |
| Sources | PD-184, which replaces PD-147 |
| Impacted IDs | BR-07; BRS sections 8 and 12; PRD BR-07 row; `AK-CORE.md` 5.3.3; Catalog skill record example; client file standard and its sample |

## Reason

PD-184: AK-Core is open source under the MIT License, the whole repository, for good. BR-07 and the texts that called
AK-Core the owner's property, proprietary or licensed per project contradict it. The code, data and brand of a client stay
with the client, and the lawyer check of a client contract stays.

## Changes

Applied in the same change: `LICENSE` and `design/ak-default/LICENSE` hold the MIT text; `NOTICE.md` lists third-party
material; a project copy gets the notice as `docs/00-ak-core/LICENSE-AK-Core.txt` while its own `LICENSE` stays a marked
place; `docs/standards/01-client-file.md` and its sample say the same for a client file. Old records stay as history.

The specification text, as one diff (lines with `-` are the earlier text):

````diff
diff --git a/docs/spec/AK-CORE-BRS.md b/docs/spec/AK-CORE-BRS.md
index 24a08fb5..0b5ff50c 100644
--- a/docs/spec/AK-CORE-BRS.md
+++ b/docs/spec/AK-CORE-BRS.md
@@ -154,7 +154,7 @@ Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, tick
 | BR-04 | Nothing is "done" without stored evidence | Test report saved under `ai/evidence/` | None |
 | BR-05 | The owner approves at the end of every phase, at design approval and before production | Phase summary presented inside Claude Code | Data-model freeze is automated with two independent reviews |
 | BR-06 | Client documents never show internal tooling detail, developer fees or maintenance terms unless the owner adds them | — | Owner decision per client |
-| BR-07 | AK-Core remains the owner's property; clients receive a permanent license to use it inside their product | Stated in every client proposal | The contract may specify source delivery |
+| BR-07 | AK-Core is open source under the MIT License, the whole repository, for good; the code, data and brand of a client stay with the client | Every client proposal states both | None for AK-Core; the contract decides the delivery of the client's own code |
 | BR-08 | A gated module, a pack or a tool is adopted only with a justifying requirement ID and, for tools, the adoption scorecard; core-mandatory modules need an ADR to be disabled | Graphify stays `TRIAL` until measured | None |
 | BR-09 | Legal and tax statements are guidance and must be confirmed by the client's counsel | Market profile checklist | None |
 | BR-10 | Real client data never enters development tools or AI prompts during build | Demo data generator used instead | Production support with explicit owner approval and masking |
@@ -168,8 +168,8 @@ Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, tick

 | Entity | Owner | Sensitivity | Retention |
 |---|---|---|---|
-| AK-Core specification, templates, prompts, registries | Owner | Internal (proprietary) | Permanent, versioned |
-| Kernel source code | Owner | Internal (proprietary, licensed to clients per project) | Permanent, versioned |
+| AK-Core specification, templates, prompts, registries | Owner | Public (MIT License) | Permanent, versioned |
+| Kernel source code | Owner | Public (MIT License) | Permanent, versioned |
 | Lessons and metrics across projects | Owner | Internal; no client personal data | Permanent |
 | Evidence and approval records inside projects | Owner and client | Internal | Life of project + warranty |
 | Tool measurements and registry history | Owner | Internal | Permanent |
@@ -217,7 +217,7 @@ Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, tick

 ## 12. Market, legal and licensing responsibilities

-- AK-Core licensing: proprietary to the owner; client license terms defined per contract (BR-07). Generic modules remain reusable by the owner; client-specific adaptations belong to the client project and are never harvested with client data or rules.
+- AK-Core licensing: open source under the MIT License (BR-07, PD-184). The code, data and brand of a client stay with the client, and a lawyer of the client's market checks a client contract before first use. Generic modules remain reusable by the owner; client-specific adaptations belong to the client project and are never harvested with client data or rules.
 - Third-party licenses: every dependency's license recorded in SBOMs; copyleft licenses require an ADR before use in the kernel; external skills are used within their licenses and never redistributed beyond them.
 - Data protection: AK-Core itself stores no client personal data; projects follow market profiles (eg, sa, ae, eu, uk).
 - AI tooling: telemetry and cloud routing of third-party tools disabled where configurable; tools that send code or task text to third parties are deferred or restricted (BR-11).
diff --git a/docs/spec/AK-CORE-CATALOG.md b/docs/spec/AK-CORE-CATALOG.md
index 432e092e..7024d76f 100644
--- a/docs/spec/AK-CORE-CATALOG.md
+++ b/docs/spec/AK-CORE-CATALOG.md
@@ -99,7 +99,7 @@ skill:
   permissionProfile: read-only        # read-only | docs-write | task-write | release
   risk: medium
   evaluations: { positive: [], negative: [], taskCases: [] }
-  provenance: { source_url: null, upstream_version: null, license: Internal, last_verified_at: null }
+  provenance: { source_url: null, upstream_version: null, license: MIT, last_verified_at: null }
   owner: ak-core
   lastReviewed: null
   evidenceRefs: []
diff --git a/docs/spec/AK-CORE-PRD.md b/docs/spec/AK-CORE-PRD.md
index 9b0ecf06..877add99 100644
--- a/docs/spec/AK-CORE-PRD.md
+++ b/docs/spec/AK-CORE-PRD.md
@@ -180,7 +180,7 @@ Every business rule in `AK-CORE-BRS.md` §7 is enforced by at least one capabili
 | BR-04 | CAP-01, CAP-04 | FEAT-14 | AIS-02, FR-009 | — |
 | BR-05 | CAP-04 | FEAT-14 | FR-009, FR-012 | — |
 | BR-06 | CAP-01 | FEAT-03 | FR-023 | — |
-| BR-07 | CAP-01 | FEAT-02, FEAT-03 | FR-020 | *gap*: the license statement is an inspection item of the Client Proposal template; no dedicated FR |
+| BR-07 | CAP-01 | FEAT-02, FEAT-03 | FR-020 | *gap*: the statement of the MIT License and of the client's own rights is an inspection item of the Client Proposal template; no dedicated FR |
 | BR-08 | CAP-04, CAP-14 | FEAT-12, FEAT-46 | FR-018, FR-085, FR-172 | — |
 | BR-09 | CAP-12 | FEAT-42 | FR-221 | — |
 | BR-10 | — | — | SRS §9 (unnumbered) | *gap*: needs an ID-bearing requirement |
diff --git a/docs/spec/core/part-05-document-standards.md b/docs/spec/core/part-05-document-standards.md
index 5a4fdc3e..e0e2a115 100644
--- a/docs/spec/core/part-05-document-standards.md
+++ b/docs/spec/core/part-05-document-standards.md
@@ -78,7 +78,7 @@ N+11. Approval and signatures + contacts
 ### 5.3.3 AK-Core statements allowed in client documents

 - Describe benefits only: modular growth without rebuild, security first, money never duplicated, human approval for sensitive actions, bespoke luxury design, accessibility, failure readiness, evidence over promises, cost control, documented knowledge.
-- Ownership: "The client owns its platform, data, brand and design. AK-Core remains the property of Eng. Abdullah Khaled, with a permanent license for the client to use it inside its platform." Whether source code is delivered is decided in the contract, not implied.
+- Ownership: "The client owns its platform, data, brand and design. AK-Core is open source under the MIT License (Copyright (c) 2026 Abdullah Khaled): the client may use and change it, and its licence notice stays with it." Whether the source code of the client's platform is delivered is decided in the contract, not implied.
 - Never state AK-Core's internal build status.

 ### 5.3.4 Build pipeline (single source → PDF + Word)
````

## Risk and rollback

MIT cannot be taken back for copies that people already have; the owner decided this knowingly. A client contract still
needs the lawyer of the client's market. The texts can be reverted with `git revert`, the granted licence cannot.

## Owner decision

Given on 2026-12-27 (PD-184).

## Note of 2026-12-27

The owner decided that the APCA contrast report and the packages `apca-w3` (restricted licence) and `colorparsley`
(AGPL v3) are removed, so the checks of the design system no longer download either.
