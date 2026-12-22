# CR-032 — Catalog rows for the agents and skills of the agent setup

| Field | Value |
|---|---|
| ID | CR-032 |
| Title | `AK-CORE-CATALOG.md` lists the five subagents and eight skills that the agent setup already ships, and names its output style |
| Date | 2026-12-20 |
| Author (agent) | Claude Code (Phase A, task A2.4) |
| Status | Option a approved by the owner on 2026-12-22 (PD-055). `IMPLEMENTED` with the pull request that carries this line |
| Class | spec-text |
| Sources | CONFLICT-SD-07 and CR-SD-05 row 9 (`ai/prep/setup-redesign/CRs.md`); PRB-SD-196; plan task A2.4 |
| Impacted IDs | CATALOG Part 7 (new section 7.1) and Part 11.2; `AK-CORE.md` 24.6 (one sentence). No requirement ID changes |

## 1. Reason

- The owner approved CR-SD-05 on 2026-12-18. Its row 9 says "add `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-*`, the five skills, `ak-report`", but it gives no row text. The agent did not invent it and recorded CONFLICT-SD-07.
- The files exist and are in use, and the catalog does not know them. The catalog "owns the content of every registry" (`AK-CORE-CATALOG.md`, header).
- Every cell below comes from the frontmatter or body of the real file. Checked on 2026-12-20 at `219d7c5`:

| Fact | Check |
|---|---|
| Five agents: name, `tools`, `disallowedTools`, `model` | Frontmatter in `tooling/claude/global/agents/` (2) and `tooling/claude/project/agents/` (3) |
| The installed project copies equal the source | `diff -r tooling/claude/project/agents .claude/agents`: no difference; the same for `output-styles`; for `skills` the only extra folder is `.claude/skills/ak` |
| What the installer puts in the user scope | `tooling/agent-setup.inventory:9-33` |

### What differs from the words of row 9

| Row 9 | This CR | Why |
|---|---|---|
| "the five skills", without names | Eight skills, all named | The repository ships eight besides the `ak` stub, which is row 1 of Part 3 already. No set of exactly five is named in any record |
| Rows in Part 7 or Part 11 | A new section 7.1 with two tables, and one sentence for the output style | Part 1.1 forbids mixing entry kinds. It has no kind for an output style. Which skill belongs in which table is an ASSUMPTION from the definitions in 1.1 |
| Plugin shas and removal commands | **Left out** | Every sha in `tooling/claude/global/plugins.lock.json` is still `PENDING-CATALOG-1.6-INSPECTION`. Nothing is invented here |

**Trigger for the plugin rows.** When the inspection of a plugin by CATALOG 1.6 is finished and its sha is in `plugins.lock.json` with status `PINNED`, a follow-up change request updates its Part 7 row. The first candidate is `typescript-lsp` at plan task T4.8.

## 2. Changes

The status `IMPLEMENTED` is a value of the second skills row in Part 1.2; `AK-CORE.md` Part 0 asks for a path and a commit, so each row has both. The catalog version does not change here; phase B sets one version per batch (plan 13.1, step 6).

````diff
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -732,6 +732,34 @@
 | plg-21st | 21st.dev Claude Code plugin | 21st.dev | MCP + CLI skills | Component discovery | PROPOSED (React-centric; inspiration only) | user | `/plugin uninstall` |
 | plg-graphify | Graphify (not a plugin: `graphify install` writes a skill + hooks) | see ext-graphify-skill | Skill, PreToolUse hook on Glob/Grep, CLAUDE.md block | Knowledge graph | TRIAL | project | `graphify claude uninstall` (verify) |
 | plg-dash0 | `dash0` (OTel for Claude Code sessions) | Dash0 | Hooks/exporter | Agent session observability | DEFERRED | — | — |
+
+## 7.1 Skills and output style of the agent setup (not plugins)
+
+These files ship with this repository and were built in AK-PREP. They are not plugins, and they are not counted in the 36 workflow skills of Part 3 or the 266 specialist skills of Part 4. The `ak` entry skill is row 1 of Part 3. "User" means that `tooling/install-agent-setup.sh` copies the file into `~/.claude/`; "project" means that the owner copies it into `.claude/` of this repository.
+
+The commit in each status is the last change of the source.
+
+Setup skills that steer a step of the work (not `ak-*` lifecycle skills, so not entries of Part 3):
+
+| Name | Scope | Canonical source | Purpose | Invocation | Status |
+|---|---|---|---|---|---|
+| `change-request` | user | `tooling/claude/global/skills/change-request/` | Drafts a change request with exact diffs | model | IMPLEMENTED (`d9dd973`) |
+| `codex-review` | project | `tooling/claude/project/skills/codex-review/` | Independent Codex review through the adapter | model | IMPLEMENTED (`e73400d`) |
+| `codex-task` | project | `tooling/claude/project/skills/codex-task/` | Isolated Codex implementation task through the adapter | explicit request only (`disable-model-invocation: true`) | IMPLEMENTED (`e73400d`) |
+| `daily-report` | user | `tooling/claude/global/skills/daily-report/` | Work log and daily report; it never sends a message | model; hooks on PostToolUse(Bash) and SessionEnd | IMPLEMENTED (`33ff695`) |
+| `evidence-capture` | user | `tooling/claude/global/skills/evidence-capture/` | Records proof before a claim of done, verified or fixed | model | IMPLEMENTED (`d9dd973`) |
+
+Setup skills that bring knowledge of a field (not entries of Part 4):
+
+| Name | Scope | Canonical source | Purpose | Invocation | Status |
+|---|---|---|---|---|---|
+| `ak-default-design-system` | user | `tooling/claude/global/skills/ak-default-design-system/` | Applies AK Default to any UI or design work | model | IMPLEMENTED (`e73400d`) |
+| `ak-default-documents` | user, and claude.ai by owner upload | `tooling/claude/claudeai/ak-default-documents/` | Document standards for requirements and project documents | model | IMPLEMENTED (`93a3926`) |
+| `independent-ds-qa` | project | `tooling/claude/project/skills/independent-ds-qa/` | Method for the independent QA of a design system | model | IMPLEMENTED (`e73400d`) |
+
+The output style `ak-report` (`tooling/claude/global/output-styles/ak-report.md`, same content in `tooling/claude/project/output-styles/`; user and project scope; IMPLEMENTED, `e73400d`) sets the format of replies and reports. It is not an entry kind of Part 1.1, so it has no registry row.
+
+Retire an entry in the repository: delete the source, its line in `tooling/agent-setup.inventory`, and every reference to it (the two hooks of `daily-report` in `tooling/claude/global/settings.baseline.json`; `outputStyle` in that file, in `tooling/claude/project/settings.delta.json` and in `.claude/settings.json`). On the machine, the owner deletes the installed copy and the same references in `~/.claude/settings.json`: `tooling/update-agent-setup.sh` reports such leftovers and never removes them.
 
 ---
 
@@ -902,6 +930,13 @@
 | `release-manager` | R19 | Read, Bash (`gh`, CI) | ssh, direct server access, deploy without approval | default | none | release stages | release record, GO-NO-GO | PLANNED |
 | `doc-reviewer` | R17 | Read, Grep, Glob | Edit, Write | strongest | none | DOCS-REVIEW gate | findings | PROPOSED |
 | `perf-reviewer` | R15 | Read, Grep, Bash (profilers, k6, Lighthouse) | Edit | default | none | budgets breached, release | profile + prioritized fixes | PROPOSED |
+| `spec-reader` | none (supports R01) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | `sonnet` | none | "use proactively" when facts are needed from large specifications, plans, prompts or design-system documents | brief with `file:line` citations | IMPLEMENTED (user scope; source `tooling/claude/global/agents/spec-reader.md`, `e73400d`) |
+| `independent-reviewer` | R18 (when Codex wrote the work or cannot run) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | `opus` | none | "use proactively" before any merge, gate, release or "done" claim on significant work | findings table, or JSON by the project's findings schema, and a PASS/FAIL line per check | IMPLEMENTED (user scope; source `tooling/claude/global/agents/independent-reviewer.md`, `e73400d`) |
+| `codex-dispatcher` | none (routes work to Codex, which fills R18, R09 or R10) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit; direct `codex exec` | inherit | none; a Codex task gets its own worktree from the adapter | "use proactively" before significant merges, gates and releases, and for isolated implementation tasks | adapter command, exit code, output paths, finding counts by severity | IMPLEMENTED (project scope; source `tooling/claude/project/agents/codex-dispatcher.md`, `d16871a`) |
+| `ds-tech-auditor` | none (technical audit of a design system) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | inherit | none; builds and QA run in a scratch copy | "use proactively" when a design system, its tokens, cards, platform kits or QA runner change, or before its release | findings in the `independent-reviewer` format and the commands that ran | IMPLEMENTED (project scope; source `tooling/claude/project/agents/ds-tech-auditor.md`, `e73400d`) |
+| `ds-design-auditor` | none (visual and UX audit of a design system) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | inherit | none; screenshots in a scratch copy | "use proactively" with `ds-tech-auditor` before a design-system release or after component changes | findings in the `independent-reviewer` format | IMPLEMENTED (project scope; source `tooling/claude/project/agents/ds-design-auditor.md`, `e73400d`) |
+
+The last five rows come from the agent setup of AK-PREP and are in use. Their source is the file named in each row until plan task T4.4 creates `catalogs/agents/subagents.yaml`; from then on that file is the only source (`AK-CORE.md` 24.6); "user scope" means `~/.claude/agents/`, not `.claude/agents/`.
 
 Combined subagent descriptions stay under 3,000 tokens (NFR context budget).
 
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2457,7 +2457,7 @@
 
 ## 24.6 Subagents (`.claude/agents/`)
 
-Defined in `AK-CORE-CATALOG.md` Part 11.2 (9 retained: `architect`, `db-architect`, `backend-builder`, `frontend-builder`, `test-engineer`, `security-reviewer`, `design-intake`, `doc-keeper`, `release-manager`; 2 proposed: `doc-reviewer`, `perf-reviewer`) and generated from `catalogs/agents/subagents.yaml`. Rules: reviewers and explorers are described with "use proactively"; builders run with `isolation: worktree`; reviewers have no edit tools; combined descriptions stay under 3,000 tokens; the Orchestrator accepts a delegated result only after checking its evidence.
+Defined in `AK-CORE-CATALOG.md` Part 11.2 (9 retained: `architect`, `db-architect`, `backend-builder`, `frontend-builder`, `test-engineer`, `security-reviewer`, `design-intake`, `doc-keeper`, `release-manager`; 2 proposed: `doc-reviewer`, `perf-reviewer`; 5 in use since AK-PREP: `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-tech-auditor`, `ds-design-auditor`). Source: the 5 AK-PREP agents are kept by hand in `tooling/claude/global/agents/` (user scope, installed to `~/.claude/agents/`) and `tooling/claude/project/agents/` (project scope, copied to `.claude/agents/`) until plan task T4.4 creates `catalogs/agents/subagents.yaml`; from then on that file is the only source and generates every agent of this Part. Rules: reviewers and explorers are described with "use proactively"; builders run with `isolation: worktree`; reviewers have no edit tools; combined descriptions stay under 3,000 tokens; the Orchestrator accepts a delegated result only after checking its evidence.
 
 ## 24.7 MCP servers (admission policy and defaults)
 
````

## 3. Impact

- Files: `AK-CORE-CATALOG.md`, `AK-CORE.md` 24.6. No code, setting or agent file changes.
- T4.4 (catalog import) takes these rows over with the others. Until then the files in `tooling/claude/` are the source and are kept by hand; from then on `catalogs/agents/subagents.yaml` is the only source.
- Effort: a few minutes to apply; no effect on dates.

## 4. Risk and rollback

| Risk | Control |
|---|---|
| A row and its file drift apart | The rows name the source file; the registry check arrives in AK3 and AK4 |
| The "36" and "266" counts look wrong | Section 7.1 says that these entries are not counted |

Rollback: `git revert` of the commit that applies it.

## 5. Options

| Option | Consequence |
|---|---|
| **(a) Apply as written (recommended)** | CONFLICT-SD-07 closes, except the plugin rows with their trigger |
| (b) Only the five agent rows (Part 11.2 and 24.6) | The skills stay unlisted until T4.4 |
| (c) Defer everything to T4.4 | No catalog edit now; CONFLICT-SD-07 stays open with the trigger T4.4 |

## 6. Order with other change requests

CR-033 also edits `AK-CORE.md`, in other places. The two apply in either order (checked, section 7).

## 7. Verification

| Check | Result 2026-12-20 |
|---|---|
| `git apply --check` of the block above, on the tree `219d7c5` plus the records of this branch | exit 0 |
| CR-032 then CR-033, and CR-033 then CR-032, with plain `git apply` | exit 0 in both orders |

After it is applied: `grep -c "IMPLEMENTED (user scope\|IMPLEMENTED (project scope" AK-CORE-CATALOG.md` prints 5, and `node tooling/validators/check-references.mjs` reports 0 broken links.

`tooling/validators/apply-crs.sh` does not know this CR: its order list ends with the CP-2 set (`INDEX.md`, section 2).
