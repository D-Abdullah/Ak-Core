# CR-048: The layout of a project copy, and two moved state files

| Field | Value |
|---|---|
| ID | CR-048 |
| Title | Part 3.2 names the folders that a project copy really gets; the long plan names the present place of two state files |
| Date | 2026-12-26 |
| Author | Claude Code (agent) |
| Status | Approved by the owner on 2026-12-26 as written, option 1 (PD-173) |
| Class | spec-text |
| Sources | Plan task T4.7; PD-172 |
| Impacted IDs | `AK-CORE.md` 3.2; Master Implementation Plan (text only, no task or gate) |

## Reason

1. `tooling/copy/make-copy.mjs` writes a project with folders that Part 3.2 does not name: `design/ak-default/`,
   `docs/15-plan/`, `docs/standards/`, `tooling/`, `scripts/`, `agent-kit/`, `private/`, `.codex/` and `.githooks/`.
   Whoever compares a project with Part 3.2 finds a difference that is intended.
2. `DECISIONS.md` and `PROBLEM-REGISTER.md` stand in `ai/`, no longer in `ai/prep/`. The long plan still names the old
   place.

## Changes

````diff
--- a/docs/spec/core/part-03-repository-layouts.md
+++ b/docs/spec/core/part-03-repository-layouts.md
@@ -90,2 +90,3 @@
 ├── design/
+│   ├── ak-default/                # the design system: its source, build and checks, changed by the project
 │   ├── brand/                     # logo, colors, fonts, references (owner input)
@@ -96,3 +97,3 @@
 ├── docs/
-│   ├── 00-ak-core/                # pinned AK-Core version and local exceptions
+│   ├── 00-ak-core/                # pinned AK-Core version and local exceptions; adr/ (inherited decisions), page-example/ (one worked page)
 │   ├── 01-client/                 # proposal content, built PDF/DOCX, signed copy
@@ -110,3 +111,5 @@
 │   ├── 13-operations/             # runbooks, deploy, backup/restore, incident playbooks
-│   └── 14-releases/               # release notes, go/no-go records
+│   ├── 14-releases/               # release notes, go/no-go records
+│   ├── 15-plan/                   # the plan of the project and its task graph
+│   └── standards/                 # how to write documents, code and page maps
 ├── ai/
@@ -119,3 +122,8 @@
 │   └── runs/                      # logs of delegated Codex/Grok Build runs
-├── .claude/  CLAUDE.md  AGENTS.md
+├── tooling/                       # what the agents and checks run: agents/, claude/ (source of the skills), code-rules/,
+│                                  # debug-kit/, eslint/, patterns/, review/, session/, validators/, waves/
+├── scripts/                       # commands of the project: app/, docs/, plan/, report/
+├── agent-kit/                     # prompt and schema of the independent review
+├── private/                       # client material; Git ignores its content
+├── .claude/  .codex/  .githooks/  CLAUDE.md  AGENTS.md
 ├── ak.modules.yaml                # enabled kernel modules and packs (Part 9)
--- a/docs/spec/AK-Core-Master-Implementation-Plan.md
+++ b/docs/spec/AK-Core-Master-Implementation-Plan.md
@@ -77,3 +77,3 @@
 
-Owner decisions already taken for this plan (19 to 23 December 2026; recorded in `ai/prep/DECISIONS.md` as PD-018 to PD-020, PD-022, PD-031, PD-032, PD-096, PD-113, PD-126, PD-127, PD-136, PD-138 and PD-139; 25 December 2026: PD-148 to PD-155):
+Owner decisions already taken for this plan (19 to 23 December 2026; recorded in `ai/DECISIONS.md` as PD-018 to PD-020, PD-022, PD-031, PD-032, PD-096, PD-113, PD-126, PD-127, PD-136, PD-138 and PD-139; 25 December 2026: PD-148 to PD-155):
 
@@ -615,3 +615,3 @@
 
-- **Pull request 1, safe tidy:** removals, banners, corrections of stale text and additions. Nothing in it contradicts 3.1, so it needs no change request. Removing a tracked file needs an owner approval record: the owner approves the removal list before anything is removed (A1.3), and the approval is written as a `PD` entry in `ai/prep/DECISIONS.md`.
+- **Pull request 1, safe tidy:** removals, banners, corrections of stale text and additions. Nothing in it contradicts 3.1, so it needs no change request. Removing a tracked file needs an owner approval record: the owner approves the removal list before anything is removed (A1.3), and the approval is written as a `PD` entry in `ai/DECISIONS.md`.
 - **Pull request 2, structure moves:** every move that changes 3.1 waits for a structure change request (CR-029, alias CR-RD-13 part 1) and the owner's decision on it (see MP-C-01 in section 19).
@@ -650,5 +650,5 @@
 | A2.3 | Global parity: the installed files under `~/.claude` and `~/.codex` equal the templates in `tooling/claude/global/` and `tooling/codex/`; Desktop parity; provider and login checks | OW | Validator output | All parity rows pass |
-| A2.4 | Close the open setup records: exact CATALOG rows for CONFLICT-SD-07; a resolution or an accepted-risk record for CONFLICT-SD-08, -09 and -10; the CR-SD-09 amendments of `AK-CORE.md` 24.3, 24.8 and 26.1 as a change request for phase B batch 1; stale rows corrected in `ai/prep/PROBLEM-REGISTER.md` section 7 and `ai/prep/setup-redesign/CRs.md` | CC + OW (decisions) | Updated records | Every record is closed, accepted with a revisit trigger, or handed to a named change request |
+| A2.4 | Close the open setup records: exact CATALOG rows for CONFLICT-SD-07; a resolution or an accepted-risk record for CONFLICT-SD-08, -09 and -10; the CR-SD-09 amendments of `AK-CORE.md` 24.3, 24.8 and 26.1 as a change request for phase B batch 1; stale rows corrected in `ai/PROBLEM-REGISTER.md` section 7 and `ai/prep/setup-redesign/CRs.md` | CC + OW (decisions) | Updated records | Every record is closed, accepted with a revisit trigger, or handed to a named change request |
 | A2.5 | Owner security actions, first step of phase A, not after A1: rotate the leaked personal access token and write the rotation record (PRB-SD-030); register the SSH signing key on GitHub (BLK-002) | OW | Rotation record; signing key listed | Both records exist; BLK-002 closed |
-| A2.6 | The list of pending owner decisions (`ai/prep/PROBLEM-REGISTER.md` section 7): each remaining entry is decided or deferred with a trigger, as decision cards with the recommendation first | OW | `PD` entries | No undecided entry remains |
+| A2.6 | The list of pending owner decisions (`ai/PROBLEM-REGISTER.md` section 7): each remaining entry is decided or deferred with a trigger, as decision cards with the recommendation first | OW | `PD` entries | No undecided entry remains |
 | A2.7 | Draft the ADR that isolates unattended runs, against the unlock conditions of CR-SD-09 4.2b. Real unattended runs stay locked until the owner accepts it; the decision is an entry criterion of AK0 | CC drafts, OW decides in phase B | ADR draft | Draft reviewed independently; options with a weighted matrix |
@@ -663,3 +663,3 @@
 
-**Goal.** The known issues of 1.0.0 are closed by a clean 1.0.1 release. Roadmap step 2 closes with track A4 (MP-D-06). AK Default 1.0.0 was released on 14 December 2026 (signed tag `ak-default-v1.0.0`). The work list is `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` and `ai/prep/PROBLEM-REGISTER.md` (design-system rows). Release bar: MP-D-04, with its rule on accessibility and right-to-left findings and its one exception. A finding closes by a fix, or by evidence that it is wrong; another minor may stay open when it is recorded with a place. K-05 (accepted, PD-016) and K-08 (moved to A4) are owner decisions, not open findings.
+**Goal.** The known issues of 1.0.0 are closed by a clean 1.0.1 release. Roadmap step 2 closes with track A4 (MP-D-06). AK Default 1.0.0 was released on 14 December 2026 (signed tag `ak-default-v1.0.0`). The work list is `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` and `ai/PROBLEM-REGISTER.md` (design-system rows). Release bar: MP-D-04, with its rule on accessibility and right-to-left findings and its one exception. A finding closes by a fix, or by evidence that it is wrong; another minor may stay open when it is recorded with a place. K-05 (accepted, PD-016) and K-08 (moved to A4) are owner decisions, not open findings.
 
````

## Impact

Text only. No requirement, task, gate, schema or date changes. The copy tool, its manifest and its check stay as they are.

## Risk and rollback

Low. Rollback: `git revert` of the commit that applies the diff.

## Options

1. (recommended) Apply the diff.
2. Leave the specification as it is until the stages AK0 to AK9 start; the difference stays noted in this request.

## Verification

`git apply --check` on the diff; `node tooling/validators/check-references.mjs`; a new copy compared with 3.2:
`node tooling/copy/make-copy.mjs <new folder>`.
