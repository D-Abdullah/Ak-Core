# CR-019 — Split FR-181: produce signatures at R1, verify at deploy in 1.0

| Field | Value |
|---|---|
| ID | CR-019 |
| Title | Split FR-181 into build-side generation (Must@R1) and deploy-time verification FR-185 (Must@1.0) |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (AK-PREP PREP-05 drafting subagent) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | scope (release assignment of a requirement) + spec-text |
| Sources | GAP-018; briefs G04 F-05, G05 F-02 |
| Impacted IDs | FR-181, FR-185 (new), FEAT-37, FEAT-39, ACC-09, R1 exit criterion, T3.5, T22.2, AK8 DoD |

## 1. Reason

- FEAT-37 "supply chain (SBOM, signing, provenance)" ships in R1 (`AK-CORE-PRD.md:164`) and the R1 exit criterion requires "CI green with signing" (`AK-CORE-PRD.md:230`).
- FR-181 combines generation and deploy-time verification and is `Must@1.0` (`AK-CORE-SRS.md:222`). R1 therefore requires signing while the only requirement that defines it is not due until 1.0.
- The plan already splits the work: T3.5 builds the SBOM, signature and provenance on a sample image ("deploy-time verification follows in T22.2", `AK-Core-Master-Implementation-Plan.md:198`) and T22.2 adds verification at deploy (`:365`); the AK8 DoD says "FR-181 (deploy-time verification)" (`:356`). The requirement split makes the SRS match the plan and the PRD.
- No external facts are introduced; tool choices (Syft, cosign keyless, GitHub artifact attestations) stay as decided in ADR-0016 (`AK-CORE-TRD.md:97`).

## 2. Changes

| # | File and lines | What changes |
|---|---|---|
| 1 | `AK-CORE-SRS.md:222` | FR-181 becomes generation only, `Must@R1`, and fails the build when an artifact is missing |
| 2 | `AK-CORE-SRS.md:225` (after FR-184) | New FR-185: deploy-time verification, `Must@1.0`, traces FEAT-37 and FEAT-39 |
| 3 | `AK-CORE-SRS.md:346` | ACC-09 covers FR-185 (its text is already about deploy) |
| 4 | `AK-CORE-SRS.md:370`, `:373` | §13 counts: group 5 → 6 FRs (Must@R1 3 → 4); totals 118 → 119, Must@R1 64 → 65 |
| 5 | `AK-Core-Master-Implementation-Plan.md:198`, `:356`, `:365` | T3.5 → FR-181; AK8 DoD and T22.2 → FR-185 |

Count check: before, group FR-180…184 = FR-180, 182, 184 (R1), 183 (R2), 181 (1.0). After, FR-180…185 = FR-180, 181, 182, 184 (R1), 183 (R2), 185 (1.0). `grep -c 'Must@R1' AK-CORE-SRS.md` is 64 today (matches the table) and becomes 65.

```diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -220,8 +220,9 @@ Module-specific requirements (class: C = core, G = gated):
 |---|---|---|---|---|
 | FR-180 | CI shall run Semgrep, gitleaks, dependency audit and Trivy on every PR; critical/high findings fail the build unless an exception record exists. | FEAT-36 | Must@R1 | T |
-| FR-181 | Every built image shall have an SBOM (CycloneDX or SPDX), a keyless cosign signature and a build provenance attestation; deployments shall verify signature and provenance before running. | FEAT-37 | Must@1.0 | T |
+| FR-181 | CI shall produce, for every built image, an SBOM (CycloneDX or SPDX), a keyless cosign signature and a build provenance attestation, and shall fail the build when any of the three is missing. | FEAT-37 | Must@R1 | T |
 | FR-182 | GitHub Actions shall be pinned by commit SHA; Renovate shall propose grouped updates on a schedule. | FEAT-37 | Must@R1 | I |
 | FR-183 | StrykerJS shall run nightly on domain/application code of K01, K05, K14, K27 and fail below the configured mutation score (default 70%). | FEAT-35 | Must@R2 | T |
 | FR-184 | Coverage shall be ≥ 85% lines on domain/application layers of critical modules and ≥ 70% overall backend. | FEAT-34 | Must@R1 | T |
+| FR-185 | When a deployment runs, the pipeline shall verify the image's cosign signature and build provenance attestation before pulling the image, and shall stop the deployment if either check fails. | FEAT-37, FEAT-39 | Must@1.0 | T |
 
 ### 3.9 Delivery infrastructure (CAP-11)
@@ -344,5 +345,5 @@ AK-Core itself: semantic versioning, `CHANGELOG.md` with migration notes, tagged
 | ACC-07 | FR-161 | Given Claude Code attempts `git push --force origin main`, When the hook runs, Then the command is blocked with a reason |
 | ACC-08 | FR-166 | Given a diff, When the review adapter runs, Then a findings JSON valid against the schema is written to `ai/runs/` |
-| ACC-09 | FR-181 | Given an unsigned image, When deploy runs, Then deployment stops before pulling |
+| ACC-09 | FR-185 | Given an unsigned image, When deploy runs, Then deployment stops before pulling |
 | ACC-10 | FR-203 | Given the latest backup, When the restore drill runs, Then the sandbox passes smoke tests and duration ≤ 60 min is recorded |
 | ACC-11 | FR-083 | Given user A without access to document D, When A asks the assistant about D, Then no chunk of D is retrieved or cited |
@@ -368,8 +369,8 @@ AK-Core itself: semantic versioning, `CHANGELOG.md` with migration notes, tagged
 | FR — frontend (FR-140…146) | 7 | 0 | 0 | 7 | 0 |
 | FR — AI control plane & registries (FR-160…172) | 13 | 10 | 0 | 2 | 1 |
-| FR — quality & supply chain (FR-180…184) | 5 | 3 | 1 | 1 | 0 |
+| FR — quality & supply chain (FR-180…185) | 6 | 4 | 1 | 1 | 0 |
 | FR — infrastructure (FR-200…205) | 6 | 0 | 0 | 6 | 0 |
 | FR — markets & knowledge (FR-220…223) | 4 | 0 | 0 | 2 | 2 |
-| **FR total** | **118** | **64** | **20** | **25** | **9** |
+| **FR total** | **119** | **65** | **20** | **25** | **9** |
 | NFR / DR / IR / SEC / AIS / ACC | 19 / 9 / 7 / 8 / 5 / 20 | | | | |
 
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -230,5 +230,5 @@ AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week
 | T3.3 | Verify and harden the hooks installed in AK-PREP (`guard-bash`, `guard-paths`, `session-start`, `stop-progress`, `checkpoint`, `format-and-check`) and their tests; add what is missing | CC | `.claude/hooks/` | FR-161…165; ACC-07 |
 | T3.4 | CI `pr.yml`: install, lint, typecheck, unit, Semgrep, gitleaks, audit, Trivy, catalog/registry checks; Actions pinned by SHA; Renovate | CC | Workflows | FR-027, FR-180, FR-182 |
-| T3.5 | Supply chain on a sample image: Syft SBOM, cosign keyless signature, provenance attestation (deploy-time verification follows in T22.2) | CC | Workflow jobs | FR-181 (build side) |
+| T3.5 | Supply chain on a sample image: Syft SBOM, cosign keyless signature, provenance attestation (deploy-time verification follows in T22.2) | CC | Workflow jobs | FR-181 |
 | T3.6 | Generate `prompts/21-INDEPENDENT-REVIEW.md` from the Master Prompt; verify and harden the Codex adapters built in AK-PREP (`run-codex-review.sh` diff and path modes, mktemp, delimited data, read-only sandbox; `run-codex-task.sh`; findings schema; profiles in `tooling/codex/`); second-reviewer rule for high-risk diffs | CC | `tooling/agents/`, `prompts/` | ACC-08; FR-166 |
 | T4.1 | CLI core: `doctor` (+ `--write-mcp`), `state` (+ `--recover`), `gate`, `approve` | CC/backend-builder | `tooling/ak-cli` | FR-007, 008, 009, 012, 015, 016; ACC-18 |
@@ -388,5 +388,5 @@ Lane-B early start allowed from week 14 for T15.1–T15.3, after the last data f
 | Deliverables | Staging/prod Compose, Caddy + Nginx adapter, Cloudflare config as code, VPS hardening; `main.yml`/`release.yml` with verification and auto-rollback; backups + restore drill; observability; `ak sync`; full verification; security review |
 | Owner / executor / reviewer | Owner (VPS, approvals) / CC/release-manager + test-engineer + CX / Codex + `security-reviewer` |
-| DoD | FR-181 (deploy-time verification), FR-200…205, FR-010 verified; all 30 modules `VERIFIED` (`AK-CORE.md` 8.4); NFR-03, NFR-05, NFR-07 met; ACC-09, ACC-10, ACC-19 |
+| DoD | FR-185, FR-200…205, FR-010 verified; all 30 modules `VERIFIED` (`AK-CORE.md` 8.4); NFR-03, NFR-05, NFR-07 met; ACC-09, ACC-10, ACC-19 |
 | Gates / evidence | Sandbox `FULL-VERIFICATION`, `STAGING-VERIFIED`; `AK-READY` |
 | Risks | VPS/networking surprises (start provisioning on Monday of week 22) |
@@ -397,5 +397,5 @@ Lane-B early start allowed from week 14 for T15.1–T15.3, after the last data f
 |---|---|---|---|---|
 | T22.1 | Compose staging/prod, Caddy + Nginx adapter, Cloudflare as code, VPS hardening script | CC | `infra/` | FR-200, 205; ACC-19 |
-| T22.2 | `main.yml` deploy with signature/provenance verification; `release.yml` with environment approval and auto-rollback | CC/release-manager | workflows | FR-181, FR-201/202; ACC-09 |
+| T22.2 | `main.yml` deploy with signature/provenance verification; `release.yml` with environment approval and auto-rollback | CC/release-manager | workflows | FR-185, FR-201/202; ACC-09 |
 | T22.3 | Backups (WAL-G or pgBackRest, ADR) + restore drill | CC | scripts | FR-203; ACC-10 |
 | T22.4 | Observability baseline (OTel, metrics incl. event-loop lag, Sentry, dashboards as code) | CX | `infra/observability` | FR-204 |
```

## 3. Impact

- Requirements: FR-181 moves to `Must@R1` (scope pulled forward, already planned in T3.5, week 3); FR-185 added at `Must@1.0` (already planned in T22.2). No new work, no date change.
- PRD: none (FEAT-37 at R1 and the R1 exit "CI green with signing" now have a matching R1 requirement).
- Plan: requirement IDs in T3.5, T22.2 and the AK8 DoD.
- Prompts: none cite FR-181 (`grep -n FR-181 AK-Core-Master-Prompt.md`: no match).
- Effort: 15 min to apply and verify.
- Ordering with sibling CRs: CR-001, CR-010 and CR-016 edit neighbouring plan rows (T3.2/T3.3, T3.6, T4.2). The hunks do not change the same lines, but the `T3.5` hunk shares context lines with them. The diff is rebased onto the tree after those CRs (canonical order, `INDEX.md`).

## 4. Risk and rollback

- Risk: R1 now hard-requires keyless signing in CI (GitHub OIDC); a sample image is enough (T3.5), so no staging infrastructure is needed before 1.0.
- Rollback: `git revert` of the applying commit restores the single `Must@1.0` FR-181.

## 5. Options

| Option | What | Consequence |
|---|---|---|
| **a. Split FR-181 (recommended)** | Generation at R1 (FR-181), verification at deploy in 1.0 (FR-185) | Matches PRD R1 scope, R1 exit and plan tasks; smallest change in meaning |
| b. Move signing to 1.0 | Keep FR-181 `Must@1.0`; change FEAT-37 release to 1.0 and drop "with signing" from the R1 exit (`AK-CORE-PRD.md:164`, `:230`) | R1 ships unsigned images; contradicts T3.5 and Principle 22 "supply chain by default" (`AK-CORE.md:3038`) |

## 6. Verification (after applying)

```sh
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -c 'Must@R1' AK-CORE-SRS.md                                  # expect 65 (64 before)
grep -E '^\| FR-1(81|85) ' AK-CORE-SRS.md | cut -d'|' -f2,5       # FR-181 Must@R1, FR-185 Must@1.0
grep -n 'FR-181' AK-Core-Master-Implementation-Plan.md            # only T3.5
node tooling/validators/check-references.mjs --strict-ids | grep -E 'FR-185'   # expect no output (defined)
```

Pre-check run on 2026-12-07 in a scratch copy of `HEAD`: the diff applied; `grep -c 'Must@R1'` gave 64 before; `check-references.mjs` reported FR-185 as defined and `"brokenLinks":0` after applying CR-017, CR-018, CR-019, CR-024 and CR-025 together.
