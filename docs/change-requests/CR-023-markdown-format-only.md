# CR-023 — Markdown format-only fixes (133 lint issues, no wording changes)

| Field | Value |
|---|---|
| ID | CR-023 |
| Title | Mechanical Markdown formatting of six documents so that markdownlint reports zero issues |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (AK-PREP PREP-05 drafting subagent) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (format only) |
| Sources | `ai/prep/evidence/prep04-markdownlint.txt` (2026-12-07T01:34Z, 133 issues in 6 files); `.markdownlint-cli2.jsonc` |
| Impacted IDs | none (no requirement, rule or ID text changes) |

## 1. Reason

`npx --yes markdownlint-cli2@0.24.2 "**/*.md"` (markdownlint v0.42.2, repository config `.markdownlint-cli2.jsonc`) reports **133 issues in 6 files**. Re-run in this session on 2026-12-07 against `HEAD` of `agent/claude/ak-prep`: same count (`Summary: 133 issues in 6 files`); the specification files are unchanged since commit `7dfe25a`, so the line numbers in the evidence file are current.

| File | Issues |
|---|---|
| `AK-CORE.md` | 81 |
| `AK-CORE-CATALOG.md` | 15 |
| `AK-CORE-TRD.md` | 14 |
| `AGENTS.md` | 11 |
| `AK-CORE-SRS.md` | 11 |
| `AK-Core-Master-Prompt.md` | 1 |

Clean formatting is a precondition for using the linter as a CI gate (T3.4) and for diffs of later CRs to stay readable. Two issues are rendering bugs, not style: an unescaped `|` inside inline code splits a table cell (`AK-CORE-SRS.md:116` FR-040 and `AK-CORE.md:2393`), so the rendered tables lose text ("extra data will be missing").

## 2. Changes

Instead of 133 one-line diffs, the change is defined as a fixed rule set plus nine manual edits. The result is deterministic: it was produced twice in scratch copies of `HEAD` on 2026-12-07 (manual edits before and after `--fix`) with byte-identical output.

### 2.1 Mechanical rules (122 issues, applied by `markdownlint-cli2 --fix`)

| Rule | Count | Mechanical change | Text effect |
|---|---|---|---|
| MD022 blanks-around-headings | 50 | Insert one blank line above/below a heading | none |
| MD032 blanks-around-lists | 34 | Insert one blank line before/after a list | none |
| MD034 no-bare-urls | 24 | Wrap a bare URL (and one bare e-mail address) in `<…>` | none (link becomes clickable) |
| MD031 blanks-around-fences | 7 | Insert one blank line around a fenced block | none |
| MD012 no-multiple-blanks | 5 | Collapse two blank lines into one | none |
| MD058 blanks-around-tables | 2 | Insert one blank line around a table | none |

### 2.2 Manual edits (11 issues, 9 edits; apply before `--fix`)

| Rule | Location | Edit |
|---|---|---|
| MD056 table-column-count (+ MD038 at the same place) | `AK-CORE-SRS.md:116`, `AK-CORE.md:2393` | Escape the pipe character inside inline code in a table cell as a backslash-pipe (it still renders as a plain pipe) |
| MD026 no-trailing-punctuation | `AK-CORE.md:978` | Drop the trailing `.` of the K07 heading |
| MD001 heading-increment | `AK-CORE.md:1210`, `:3013` | `### 10.1` → `## 10.1`, `### C.1` → `## C.1` (same level as `## 8.1`, `## A.6`; anchors unchanged) |
| MD036 no-emphasis-as-heading | `AK-CORE.md:2433`, `:2445` | Bold pseudo-headings in 24.12 become `###` headings (same words) |
| MD036 no-emphasis-as-heading | `AK-CORE.md:3296`, `AK-CORE-CATALOG.md:977`, `AK-Core-Master-Prompt.md:1164` | Remove the emphasis around the "End of …" line (same words) |

```diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -115,3 +115,3 @@ General requirements for every module:
 |---|---|---|---|---|
-| FR-040 | Each kernel module shall provide `module.manifest.yaml` (including `class: core | gated`), owned entities and migrations, a public facade, versioned REST endpoints with OpenAPI metadata, permissions, settings schema, flags, events, admin page registrations, tests and README (`AK-CORE.md` Part 8.1). | FEAT-17/18 | Must@R1 | I/T |
+| FR-040 | Each kernel module shall provide `module.manifest.yaml` (including `class: core \| gated`), owned entities and migrations, a public facade, versioned REST endpoints with OpenAPI metadata, permissions, settings schema, flags, events, admin page registrations, tests and README (`AK-CORE.md` Part 8.1). | FEAT-17/18 | Must@R1 | I/T |
 | FR-041 | When a module is disabled, the running system shall expose none of its routes, jobs, navigation entries or permissions. | FEAT-12 | Must@R1 | T |
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -977,3 +977,3 @@ Notation: **E** entities · **API** main endpoints · **A** admin pages · **Ev*
 
-### K07 Feature Flags, Kill Switches & Maintenance Mode — see Part 9.
+### K07 Feature Flags, Kill Switches & Maintenance Mode — see Part 9
 
@@ -1209,3 +1209,3 @@ Packs follow the same module contract (Part 8.1) and are enabled only when a req
 
-### 10.1 Capability pack contract and lifecycle
+## 10.1 Capability pack contract and lifecycle
 
@@ -2392,3 +2392,3 @@ User-level vs project-level configuration:
 | User | `~/.claude/CLAUDE.md` | Owner's personal working preferences (short) |
-| Project (committed) | `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.claude/rules|skills|agents|hooks`, `.mcp.json` | Everything a project needs; identical in every copy of AK-Core |
+| Project (committed) | `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.claude/rules\|skills\|agents\|hooks`, `.mcp.json` | Everything a project needs; identical in every copy of AK-Core |
 | Project (local) | `.claude/settings.local.json` | Personal overrides; never committed |
@@ -2432,3 +2432,3 @@ Context is the agent's working memory and its scarcest resource. AK-Core manages
 
-**Principles**
+### Principles
 
@@ -2444,3 +2444,3 @@ Context is the agent's working memory and its scarcest resource. AK-Core manages
 
-**Toolkit (owner decision D7: staged, measured)**
+### Toolkit (owner decision D7: staged, measured)
 
@@ -3012,3 +3012,3 @@ entries:
 
-### C.1 Decisions carried from 1.0.0 (2 December 2026)
+## C.1 Decisions carried from 1.0.0 (2 December 2026)
 
@@ -3295,2 +3295,2 @@ Explicit exclusion preserved from the blueprint: Hostinger MCP and CloudPanel MC
 
-*End of AK-CORE.md*
+End of AK-CORE.md
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -976,3 +976,3 @@ Completeness report produced by `pnpm ak catalog:report`: counts per registry, p
 
-*End of AK-CORE-CATALOG.md*
+End of AK-CORE-CATALOG.md
 
diff --git a/AK-Core-Master-Prompt.md b/AK-Core-Master-Prompt.md
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -1163,2 +1163,2 @@ Every prompt of the legacy blueprint (Part 20) is preserved by function:
 
-*End of AK-Core-Master-Prompt.md*
+End of AK-Core-Master-Prompt.md
```

### 2.3 Procedure

1. Apply this CR **last**, after every content CR of CP-2 (CR-001…CR-022, CR-024, CR-025): the inserted blank lines shift line numbers and context, so content diffs would no longer apply on top of it. Because the procedure is mechanical, re-running it after later content changes is safe.
2. Apply the nine manual edits (the diff above). CR-023 is last in the canonical order (`INDEX.md`); its diff is rebased onto the tree after all other CRs and applies with plain `git apply` (`tooling/validators/apply-crs.sh`).
3. Run `npx --yes markdownlint-cli2@0.24.2 --fix AGENTS.md AK-CORE.md AK-CORE-CATALOG.md AK-CORE-TRD.md AK-CORE-SRS.md AK-Core-Master-Prompt.md`.

Fix-round check (2026-12-07, temp copy from `tooling/validators/apply-crs.sh --keep` with all 26 CRs that carry diffs): after the diffs, markdownlint reported 129 issues in 5 files (MD034 rose from 24 to 31 because other CRs add bare URLs to the specification); after step 3 it reported `Summary: 0 issues in 0 files` for all 66 Markdown files.
4. Run the verification in section 6; commit only if all three checks pass.

## 3. Impact

- Requirements, IDs, plan tasks, prompts: none. Two table rows render complete for the first time (FR-040 and the 24.x configuration table).
- Headings: four heading-level changes, two new `###` headings in 24.12 ("Principles", "Toolkit (owner decision D7: staged, measured)"); slugs of existing headings are unchanged; `check-references.mjs` reports `"brokenLinks":0` afterwards.
- Files: `AK-CORE.md` (+ about 66 changed or inserted lines), `AK-CORE-CATALOG.md` (26), `AK-CORE-TRD.md` (7), `AK-CORE-SRS.md` (10), `AGENTS.md` (7), `AK-Core-Master-Prompt.md` (2), counted with `diff | grep -c '^[<>]'` in the trial run.
- `AGENTS.md` is a protected guardrail path once PD-003 self-protection activates at the end of PREP-05; apply before activation or through the approved-CR path.
- Effort: 15 min.

## 4. Risk and rollback

- Risk: `--fix` of a future markdownlint version could change more; the version is pinned (`0.24.2`) and the text-equality check in section 6 catches any wording change.
- Risk: someone runs `--fix` before the manual escapes; MD038 would then trim spaces inside the broken code span at `AK-CORE.md:2393`. The procedure orders the steps; the text-equality check would fail on it.
- Rollback: `git revert` of the applying commit.

## 5. Options

| Option | Consequence |
|---|---|
| **a. Fix the 133 issues as specified (recommended)** | Linter can become a CI gate with zero baseline issues |
| b. Disable MD001/MD026/MD036 in `.markdownlint-cli2.jsonc` and fix only the mechanical rules | Keeps emphasis pseudo-headings; weakens a check (not allowed without reason, AGENTS.md rule 8) |
| c. Leave as is | 133 known issues hide new ones; the FR-040 table cell keeps rendering truncated |

## 6. Verification (after applying)

```sh
F="AGENTS.md AK-CORE.md AK-CORE-CATALOG.md AK-CORE-TRD.md AK-CORE-SRS.md AK-Core-Master-Prompt.md"
# 1. Zero lint issues in the six files (and repository-wide once other new files are clean)
npx --yes markdownlint-cli2@0.24.2 $F                       # expect "Summary: 0 issues in 0 files"
npx --yes markdownlint-cli2@0.24.2 "**/*.md"                 # expect 0 issues
# 2. No wording change: text equal after removing whitespace, angle brackets, backslashes, '#', '*' and '.'
for f in $F; do diff -q <(git show HEAD:"$f" | tr -d ' \n<>\\#*.') <(tr -d ' \n<>\\#*.' < "$f") >/dev/null && echo "$f: text unchanged"; done   # expect 6 lines
# 3. Word diff shows only format tokens
git diff --word-diff=plain HEAD -- $F | grep -E '\[-|\{\+'
#   expected: <…> around URLs and one e-mail address, two '\|' escapes, '###'→'##' (2), bold→'###' (2),
#   emphasis removed from three "End of …" lines, one heading without its trailing '.'
node tooling/validators/check-references.mjs                # expect "brokenLinks":0
```

Trial run on 2026-12-07 in a scratch copy of `HEAD` (`git archive HEAD`): after the manual diff and `--fix`, markdownlint reported `Summary: 0 issues in 0 files` for all Markdown files of the archive (the then untracked `docs/change-requests/` folder was not part of it), check 2 printed "text unchanged" for all six files, and `check-references.mjs` reported `"brokenLinks":0`.
