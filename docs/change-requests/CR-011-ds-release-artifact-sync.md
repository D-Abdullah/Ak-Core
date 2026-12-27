# CR-011 — Design-system release and artifact sync; hybrid design workflow

| Field | Value |
|---|---|
| ID | CR-011 |
| Title | AK Default release procedure (PR → owner merge → signed tag → GitHub Release → Cowork sync with per-file sha256 proof) and the hybrid design production workflow |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | process + spec-text |
| Sources | D-02, D-06, D-07, D-09, D-10, D-11, D-13; PD-008, PD-009, PD-010, PD-011; GAP-027 |
| Impacted IDs | AK-CORE 2.x stage D5 (line 229), new 14.10 and 14.11, 21.4; FR-126; plan T16.x/T17.1; stages AK6; gates `DESIGN-QA`, `DESIGN_APPROVED` |

## 1. Reason

- D-07 (owner): publish = push branch + PR; the owner merges and creates the signed tag; then a GitHub Release with tarball + SHA256SUMS + release notes; then Cowork syncs the artifact. D-02: the claude.ai artifact is a downstream copy synced from the release tag. D-11: AK Default is the default everywhere (global skill, artifact, global Codex line, generated `00_Guide`). D-13: the global skill finds the system through a configurable path.
- PD-008 (owner answer, 2026-12-07): hybrid workflow — Claude Code generates pages from AK Default (tokens only, four modes, RTL, automated QA) and publishes them as Claude artifacts for owner review; artifacts in Claude for exploration; approved designs archived in `design/approved/<date>/` with manifest + sha256.
- External fact: designs, design systems and decks are artifacts in Claude; the standalone site closes 2026-12-14. <https://support.claude.com/en/articles/17440474>, fetched 2026-12-07, VERIFIED (`ai/prep/research/removed-source-pages.md`, which replaced the saved page text on 2026-12-27).
- PD-010: SSH signing with the owner's key; the owner runs the signing commands. PD-011: branch protection on `main` (PR required, no force push).
- Tool fact: `git archive` uses the commit time as entry modification time when given a tag or commit, and the current time when given a tree. Source: local `git-archive` manual, git 2.53.0, read 2026-12-07, VERIFIED. This is why step 4 archives the tag with a path, not `<tag>:design/ak-default`.
- Gap in the spec today: no section describes how AK Default is released or how the Claude artifact is kept in step. Stage D5 (`AK-CORE.md:229`) still says the owner runs prompts in Claude Design. 21.4 has one `on: release tag` pipeline that promotes production images; an `ak-default-v*` tag would trigger it.

## 2. Where it belongs

| Rule | Location | Why there |
|---|---|---|
| Release and sync procedure | **new 14.10** (Part 14, design system) | The design system's own lifecycle; referenced from 14.1 (CR-002) and 14.6.1 (CR-007) |
| Hybrid production workflow | **new 14.11** | Production of designs; complements 14.8 (order) and 15.7 (owner-run exports) |
| Tag namespace and CI behavior | **21.4** (CI/CD), one paragraph | Keeps the product release pipeline from reacting to design-system tags |
| Stage D5 summary | `AK-CORE.md:229` (2.x stage list) | One-line summary must match 14.11 |

Part 21.6 (production go/no-go) is not touched: a design-system release does not deploy anything.

## 3. Changes

Each hunk is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. Current text of each changed line is the `-` line of its hunk (exact). The inserted text follows `:1589` and `:2069`.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -227,5 +227,5 @@ STAGE D — DESIGN (parallel track from DATA_FROZEN; Part 2.2)
   D3  Page inventory         PAGE-CATALOG.yaml from PRD/SRS/API (Web, APP, Admin)
   D4  PAGE-MAP.html          prompt map: master prompt per platform, guide prompts, page prompts
-  D5  Claude Design          owner runs prompts in Claude; exports land in design/claude-design/
+  D5  Design production      Claude Code builds pages from AK Default; owner reviews artifacts in Claude; exports land in design/claude-design/ (14.11)
   D6  Design QA              scorecard, coverage, states, responsive, RTL/LTR, accessibility
       ── HUMAN GATE: design and design-system approval (mandatory)
@@ -1603,4 +1603,24 @@ Automated by Claude Code on the exports:
 Output: `design/reviews/DESIGN-QA-<date>.md` with screenshots. Then the owner reviews and approves; the approved exports are copied to `design/approved/<date>/` and become read-only references for the frontend.
 
+## 14.10 AK Default releases and artifact sync
+
+AK Default (`design/ak-default/`) is the single source of truth (14.1); the design system artifact in Claude is a downstream copy. A release runs in this order and no step is skipped:
+
+1. **Change by pull request.** Changes are made in `design/ak-default/source/**` (never in generated files), rebuilt with `node source/build.ts`, checked with the QA runner in `design/ak-default/qa/` (four modes, both directions) and reviewed independently (Codex review plus a fresh-context Claude reviewer) on a branch `agent/<agent>/<task-id>`. The pull request states what, why and how it was verified, with evidence.
+2. **Owner merge.** Only the owner merges into the protected `main`.
+3. **Owner-signed tag.** The owner creates the signed tag `ak-default-vX.Y.Z` on the merge commit (semantic versioning; the first stable public version is 1.0.0). Agents never create, move or delete release tags.
+4. **GitHub Release.** From a clean checkout of the tag Claude Code prepares: the tarball `ak-default-X.Y.Z.tar.gz` (`git archive --format=tar.gz --prefix=ak-default-X.Y.Z/ ak-default-vX.Y.Z design/ak-default`; a tag, not a tree, so entry times are the commit time), `SHA256SUMS` (one line for the tarball and one per file as extracted from it, paths `ak-default-X.Y.Z/design/ak-default/...`) and release notes (changelog section, QA evidence, review records). The owner publishes the release.
+5. **Artifact sync (Claude Cowork).** Cowork downloads the release assets, extracts the tarball next to them, runs `sha256sum -c SHA256SUMS` there (every line OK), replaces the files of the Claude design system artifact with the files of the release, and writes a sync proof: release tag, artifact link, date, and the sha256 of every file it uploaded, compared line by line with `SHA256SUMS` (zero differences required). The proof is attached to the GitHub Release. Syncing from anything other than a published release is not allowed.
+6. **Consumers.** After the sync the global `ak-default-design-system` skill finds the system through its configured path (no personal paths), the global Codex instruction line keeps pointing to AK Default, and the `00_Guide` files are regenerated (14.6.1).
+
+A change made directly in the artifact is never synced back automatically: it returns as a pull request to `design/ak-default/` (step 1) or is overwritten by the next sync.
+
+## 14.11 Design production workflow (hybrid)
+
+1. **Generate.** Claude Code builds pages from AK Default (tokens only, four modes, Arabic RTL first, page IDs and metadata per 14.6–14.7) and runs the automated Design QA (14.9) before a page is shown.
+2. **Review in Claude.** Claude Code publishes each page set as a private Claude artifact for owner review and comments; the owner may also explore directions in Claude artifacts. Artifacts are working copies, never the archive of record.
+3. **Owner-run Claude Design.** When the owner designs in Claude directly, the result enters through export intake (15.7) like any other export.
+4. **Archive.** On owner approval (`DESIGN_APPROVED`) the approved files are copied to `design/approved/<date>/` with `manifest.json` (14.1.1) and `SHA256SUMS`; the folder is read-only and is the reference for the frontend (16.2).
+
 ---
 
@@ -2086,4 +2106,6 @@ on: release tag
 Branching: trunk-based with short-lived feature branches; Conventional Commits; protected `main` (required checks, required review, no force push); release notes generated from commits.
 
+AK Default design-system releases use tags `ak-default-vX.Y.Z` and follow 14.10. They publish a GitHub Release only: the `on: release tag` production pipeline above ignores tags matching `ak-default-v*`, and the `ak-core-release` workflow (until it exists, the owner) verifies the tag signature and `SHA256SUMS` before the release is published.
+
 ## 21.5 Staging (stage G1)
 
````

## 4. Impact

- Sections: 2.x (D5 line), new 14.10, new 14.11, 21.4. Cross-references: 14.1 (CR-002), 14.1.1 export verification (CR-012), 14.6.1 (CR-007), 14.4 four modes (CR-005).
- Requirements: FR-126 (approved snapshot) is consistent; FR-124 Design QA runs on generated pages too. No new FR is proposed here; if the owner wants the release procedure testable as a requirement, a follow-up CR adds an FR under FEAT-22/FEAT-24 (not invented here).
- Plan: AK-PREP PREP-07/PREP-08 (1.0.0 release) use 14.10 directly; T16.x/T17.1 use 14.11; 3.1 `.github/workflows/` names `ak-core-release` (exists only as PLANNED).
- Roles: owner — merge, signed tag, publish release, attach sync proof; Claude Code — PR, build, QA, review dispatch, release assets and draft notes, page artifacts; Cowork — sync and proof. Agents never tag or approve (AGENTS.md rule 4).
- Prerequisites: signing set up by the owner (PD-010, GAP-027 still OWNER); branch protection (PD-011, done).
- Effort: 20 minutes for text; workflow automation later (AK4 CI).

## 5. Risk and rollback

- Risk: the sync proof depends on Cowork reporting the hashes of uploaded files; if the artifact tooling cannot expose them, the proof falls back to hashing the files Cowork read from the extracted release, and the owner spot-checks the artifact. This limit must be stated in the proof when it applies.
- Risk: `git archive` gzip output may differ between git versions; the tarball hash is recorded once in `SHA256SUMS` at release time, so reproducibility across machines is not claimed.
- Risk: the 21.4 text says "required review" while PD-011 configured 0 required approvals (single owner). Not changed here; it is a new conflict (not yet in `ai/prep/CONFLICTS.md`) for a separate CR.
- Rollback: reverse the diff; no tooling depends on it yet.

## 6. Options

| Option | Consequence |
|---|---|
| **A. Procedure as in 14.10; Claude Code prepares the release, the owner publishes it (this CR) — recommended** | Outward-facing step stays with the owner; agents do the repeatable work |
| B. A CI workflow publishes the release automatically on a verified signed tag | Less manual work; needs the `ak-core-release` workflow and tag-signature verification in CI first (AK4); can replace A later by CR |
| C. Cowork syncs from `main` instead of a release | Unreviewed or unreleased states reach the artifact; contradicts D-02/D-07 |
| Sync proof location A: attached to the GitHub Release — recommended | No commit after the tag; proof sits next to the assets it checks |
| Sync proof location B: committed via PR to `design/ak-default/governance/history/` | Proof versioned in git, but changes the DS file set after the tag |

## 7. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -n '^## 14.10\|^## 14.11\|ak-default-v\*' AK-CORE.md     # after
node tooling/validators/check-references.mjs --strict-ids
# first real release (owner), later evidence:
git verify-tag ak-default-v1.0.0
sha256sum -c SHA256SUMS
```
