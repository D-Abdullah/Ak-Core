# CR-002 — AK Default lives in `design/ak-default/`; the Claude artifact is a synced copy

| Field | Value |
|---|---|
| ID | CR-002 |
| Title | AK Default design system location and source-of-truth chain |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (+ process) |
| Sources | D-02, D-07, D-11; PD-007, PD-008, PD-009; GAP-022; CONFLICT-PREP-005 (partly; with CR-004, CR-022) |
| Impacted IDs | AK-CORE 3.1 (tree), 14.1 (truth chain); `readme.md` §5; `AGENTS.md` "Sources of truth"; CON-08 (wording only) |

## 1. Reason

- D-02 (owner, 2026-12-05/06; `ai/prep/DECISIONS.md`): AK Default lives inside AK-Core only; the repository copy is the single source of truth; the claude.ai artifact is a downstream copy synced from the release tag by Claude Cowork.
- PD-009 (2026-12-07): the owner already moved AK Default into Claude; that copy is synced by Cowork from the signed release tag (D-02/D-07 unchanged).
- PREP-04 (commit `e231a25`, CP-1 approved as PD-007) moved the design system to `design/ak-default/` with no version folder (GAP-022: versions are tags).
- The current truth chain in `AK-CORE.md:1456` puts the "Claude Design system artifact" in the middle of the chain as if it were a source. Under D-02 the artifact is downstream only.
- `AK-CORE.md:353` lists `design/` without any sub-structure, so the location of the design system is not stated anywhere in the specification. `readme.md` and `AGENTS.md` do not name any design location (checked: `grep -n -i design readme.md AGENTS.md`, 2026-12-07).
- External fact used: designs, design systems and decks are artifacts in Claude; standalone site closes 2026-12-14. Source: <https://support.claude.com/en/articles/17440474>, fetched 2026-12-07, VERIFIED (`ai/prep/research/removed-source-pages.md`, which replaced the saved page text on 2026-12-27).

## 2. Changes

The diff is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. CRs are applied in that order only; a CR applied out of order or after a rejected predecessor is re-issued against the tree at that time.

### 2.1 `AK-CORE.md:353` (3.1 tree)

Current text (exact): `├── design/  docs/  ai/  evals/`

Proposed: expand `design/` into its sub-folders. The `guides/` line belongs to CR-007; if CR-007 is rejected, drop that line before applying.

### 2.2 `AK-CORE.md:1456` (14.1, source-of-truth chain)

Current text (exact): `- AK-Core does not depend on Figma (CON-08). The design source of truth is: brand inputs → AK-Core design tokens → Claude Design system artifact → exported standalone HTML/ZIP → approved snapshot in \`design/approved/<date>/\` with checksums and an export manifest.`

### 2.3 `AGENTS.md:18` (Sources of truth table; new row after line 18)

### 2.4 `readme.md:84` (§5 Repository layout; new bullet before line 84)

````diff
diff --git a/AGENTS.md b/AGENTS.md
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -17,4 +17,5 @@ Current state: the specification is written. The pre-stage AK-PREP prepares the
 | `AK-Core-Master-Implementation-Plan.md` | Stages AK0–AK9, weekly tasks `T<week>.<n>`, gates `AK-SPEC` … `AK-1.0` |
 | `AK-Core-Master-Prompt.md` | `MP-ORCH` (build orchestrator) and prompts P00–P44 |
+| `design/ak-default/` | AK Default design system (tokens, components, foundations, governance, QA). Single source of truth; the Claude design-system artifact is a downstream copy synced from the signed release tag `ak-default-vX.Y.Z` |
 
 Precedence: `AK-CORE.md` Part 0.2. If two sources conflict, or a source conflicts with reality, record a CONFLICT (location, evidence, proposed resolution). Never resolve it silently.
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -351,5 +351,11 @@ ak-core/
 ├── governance/                    # principles, gate definitions (gates/*.yaml), DoD, exceptions register
 ├── infra/                         # docker, caddy, nginx (adapter), scripts (deploy, backup, restore), cloudflare, observability
-├── design/  docs/  ai/  evals/
+├── design/
+│   ├── ak-default/                # AK Default design system: the single source of truth (14.1, 14.10)
+│   │   └── guides/<Platform>/     # generated 00_Guide files per platform (14.6.1)
+│   ├── brand/  inbox/  reviews/   # brand assets (14.2), export intake (15.7), Design QA reports (14.9)
+│   ├── claude-design/             # Claude Design exports per platform (14.6)
+│   └── approved/<date>/           # approved design snapshots with manifest and checksums (14.9, 14.11)
+├── docs/  ai/  evals/
 ├── .claude/                       # settings.json, rules/, agents/, hooks/, output-styles/, skills/ (generated)
 ├── .agents/skills/                # generated projection for Codex and other Agent-Skills hosts
@@ -1454,5 +1460,5 @@ Forbidden in a single release: renaming or dropping a column still read by runni
 - Claude Design lives inside Claude: new designs, design systems and slide decks are created as **artifacts**. The standalone site (claude.ai/design) closes on **14 December 2026**; afterwards it is read-only and redirects to Claude. Design systems are migrated with "Migrate team design systems"; chats and comments are not migrated; projects that are not migrated must be exported as ZIP archives before the closure.
 - `/design-sync` and the Claude Design MCP were reported to target the closing standalone site; AK-Core does not depend on them (`AK-CORE-CATALOG.md` Part 8). If a successor integration appears, it enters through the tool adoption process.
-- AK-Core does not depend on Figma (CON-08). The design source of truth is: brand inputs → AK-Core design tokens → Claude Design system artifact → exported standalone HTML/ZIP → approved snapshot in `design/approved/<date>/` with checksums and an export manifest.
+- AK-Core does not depend on Figma (CON-08). The design system source of truth is `design/ak-default/` in this repository (AK Default). Every change to it lands by pull request and is released by an owner-signed tag `ak-default-vX.Y.Z` (14.10). The design system artifact in Claude is a downstream copy that Claude Cowork syncs from the signed release tag; it is never edited as a source, and a change made there comes back as a pull request to `design/ak-default/` before the next sync. Product designs flow: brand inputs → brand layer over AK Default tokens (14.4) → pages built from AK Default (Claude artifacts for review, or Claude Design exports as standalone HTML/ZIP; 14.11) → approved snapshot in `design/approved/<date>/` with checksums and an export manifest.
 - Never make the system depend on a single external UI or URL: every approved design is archived locally (HTML, screenshots per state/theme/direction/viewport, manifest, SHA-256 checksums).
 - Because product behavior changes, the Orchestrator re-checks the current export path at bootstrap and records it in `docs/09-design/CLAUDE-DESIGN-NOTES.md`.
diff --git a/readme.md b/readme.md
--- a/readme.md
+++ b/readme.md
@@ -82,4 +82,5 @@ The target layout is defined in `AK-CORE.md` Part 3.1:
 - `libs/`: kernel, contracts, shared
 - `tooling/`: ak-cli, nx-ak, validators, agents, doc-builder, design-qa, page-map-builder, metrics, context
+- `design/`: `ak-default/` (AK Default design system, the single source of truth; its Claude artifact is a copy synced from the signed release tag), `claude-design/` (exports), `approved/` (approved snapshots)
 - `skills/`, `catalogs/`, `schemas/`, `governance/`, `templates/`, `prompts/`, `markets/`, `infra/`, `docs/`, `ai/`
 - `AGENTS.md` and `CLAUDE.md` (imports `@AGENTS.md`)
````

## 3. Impact

- Requirements: CON-08 wording kept; FR-126 (approved snapshot) unchanged; FR-120 input changes in CR-004.
- Sections referenced but defined by other CRs: 14.4 (CR-004), 14.6.1 (CR-007), 14.10 and 14.11 (CR-011). If those CRs are rejected, the cross-references in 2.2 must be removed (14.10 → "the release procedure", 14.11 → drop).
- Plan: T15.1, T16.x, T17.1 read AK Default from `design/ak-default/` (no wording change needed here; T15.1 in CR-022, T16.2 in CR-007).
- Files: `AK-CORE.md`, `AGENTS.md`, `readme.md`. `AGENTS.md` is a guardrail file (PD-003): edit only after owner approval, before self-protection activates at the end of PREP-05.
- Effort: 15 minutes to apply; no tooling change.

## 4. Risk and rollback

- Risk: low. Text only. Wrong cross-references if CR-007/CR-011 are rejected (see Impact).
- Risk: the artifact copy is edited in Claude and diverges. Mitigated by the rule in 2.2 and by CR-011 step 5 (sync only from releases).
- Rollback: `git apply -R` with the diff above, or revert the commit that applied it.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Repository is the source; artifact is a synced copy (this CR) — recommended** | Matches D-02/PD-009; one reviewable history; every change goes through PR, review and signed tag |
| B. Artifact is the source; repository mirrors it | Contradicts D-02; edits in Claude bypass review, QA and signing; no reproducible build |
| C. Two sources kept in sync by hand | Drift (already observed with `api/` and `manifest.json`, GAP-023) |

## 6. Verification

```bash
# before applying: the diff applies to the branch
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
# after applying
grep -n "design/ak-default/" AK-CORE.md AGENTS.md readme.md
grep -c "Claude Design system artifact →" AK-CORE.md   # expect 0
node tooling/validators/check-references.mjs --strict-ids
```

Patch check (fix round, 2026-12-07): `tooling/validators/apply-crs.sh` applies all CRs in canonical order with plain `git apply` (exit 0). The earlier zero-context, any-order check is superseded.
