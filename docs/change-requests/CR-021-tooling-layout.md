# CR-021 — Tooling layout: add `tooling/claude/`, `tooling/codex/`, `tooling/install-agent-setup.sh` and the validators from AK-PREP to the 3.1 tree

| Field | Value |
|---|---|
| ID | CR-021 |
| Title | AK-CORE 3.1 tree lists the tooling created in AK-PREP |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (repository layout) |
| Sources | CONFLICT-PREP-008; PD-007 (CP-1: layout follows 3.1); brief G08 F16; MIGRATION-MAP (validators moved from `tooling/checks/`) |
| Impacted IDs | AK-CORE 3.1 (tree); `readme.md` §5; plan T1.1 |

## 1. Reason

- CONFLICT-PREP-008: AK-PREP created `tooling/claude/global/`, `tooling/codex/` and `tooling/install-agent-setup.sh`, and PREP-04 moved the checkers to `tooling/validators/check-references.mjs` and `tooling/validators/inventory.mjs`. The normative tree (`AK-CORE.md:336–345`) lists `tooling/validators/` but none of the others, so the repository disagrees with 3.1.
- Verified on disk (2026-12-07, `find tooling -maxdepth 3`): `tooling/claude/global/{CLAUDE.md,settings.baseline.json,remove-allow.json,agents,skills,hooks}`, `tooling/codex/{AGENTS.md,ak-review.config.toml,ak-task.config.toml}`, `tooling/install-agent-setup.sh` (usage `[--dry-run] [--with-codex] [--home <dir>]`), `tooling/validators/{check-references.mjs,inventory.mjs}`.
- G08 F16: plan T1.1 names `infra/scripts/setup-dev.sh` as the machine setup script; the agent-configuration installer is a different script, and the plan does not say how they relate.
- No external facts are used.
- Not included: `tooling/validators/restructure-prep04.sh` is a one-off AK-PREP migration script; it is not listed in 3.1 (recommend moving it to `ai/prep/` or deleting it after PREP-10, owner decision).

## 2. Changes

Each location quotes the current text exactly and gives a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. CR-017 changes plan context near line 148; no line is replaced by two CRs.

### C1. AK-CORE 3.1 tree: tooling entries created in AK-PREP

`AK-CORE.md`, line 340. Current text:

````text
│   ├── validators/                # schemas, traceability, catalog, page catalog, drift, forbidden words
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -338,5 +338,8 @@
 │   ├── ak-cli/                    # ak init | enable | disable | doctor | gate | state | approve | sync | skills:sync | catalog:* | g …
 │   ├── nx-ak/                     # Nx generators: module, entity, page, skill, adr, rfc, prune, rename
-│   ├── validators/                # schemas, traceability, catalog, page catalog, drift, forbidden words
+│   ├── validators/                # schemas, traceability, catalog, page catalog, drift, forbidden words; check-references.mjs, inventory.mjs
+│   ├── claude/                    # canonical Claude Code setup installed outside the repo: global/ (CLAUDE.md, settings baseline, agents, skills, hooks)
+│   ├── codex/                     # canonical Codex setup: profiles ak-review and ak-task (<name>.config.toml), global AGENTS.md
+│   ├── install-agent-setup.sh     # idempotent, backup-first installer of tooling/claude/ and tooling/codex/ (--dry-run, --with-codex)
 │   ├── page-map-builder/          # PAGE-CATALOG.yaml → PAGE-MAP.html
 │   ├── doc-builder/               # client content model → PDF + DOCX
````

### C2. `readme.md` section 5: tooling entries

`readme.md`, line 83. Current text:

````text
- `tooling/`: ak-cli, nx-ak, validators, agents, doc-builder, design-qa, page-map-builder, metrics, context
````

Proposed change:

````diff
diff --git a/readme.md b/readme.md
--- a/readme.md
+++ b/readme.md
@@ -81,5 +81,5 @@ The target layout is defined in `AK-CORE.md` Part 3.1:
 - `apps/`: sandbox API, worker, web, admin and mobile apps
 - `libs/`: kernel, contracts, shared
-- `tooling/`: ak-cli, nx-ak, validators, agents, doc-builder, design-qa, page-map-builder, metrics, context
+- `tooling/`: ak-cli, nx-ak, validators, agents, claude, codex, `install-agent-setup.sh`, doc-builder, design-qa, page-map-builder, metrics, context
 - `design/`: `ak-default/` (AK Default design system, the single source of truth; its Claude artifact is a copy synced from the signed release tag), `claude-design/` (exports), `approved/` (approved snapshots)
 - `skills/`, `catalogs/`, `schemas/`, `governance/`, `templates/`, `prompts/`, `markets/`, `infra/`, `docs/`, `ai/`
````

### C3. Plan T1.1: machine setup calls the agent-setup installer

`AK-Core-Master-Implementation-Plan.md`, line 149. Current text (first cells):

````text
| T1.1 | Machine setup script `infra/scripts/setup-dev.sh` (idempotent; Node 24 via fnm, pnpm via Corepack, Docker, gh, uv, Claude Code, Codex, typescript-language-server) |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -147,5 +147,5 @@
 | ID | Task | Exec | Output | Acceptance |
 |---|---|---|---|---|
-| T1.1 | Machine setup script `infra/scripts/setup-dev.sh` (idempotent; Node 24 via fnm, pnpm via Corepack, Docker, gh, uv, Claude Code, Codex, typescript-language-server) | CC + OW (sudo) | Script, `docs/COMPATIBILITY.md` draft | Re-runs cleanly; prints versions |
+| T1.1 | Machine setup script `infra/scripts/setup-dev.sh` (idempotent; Node 24 via fnm, pnpm via Corepack, Docker, gh, uv, Claude Code, Codex, typescript-language-server); agent configuration stays with `tooling/install-agent-setup.sh` (from AK-PREP), which the script calls | CC + OW (sudo) | Script, `docs/COMPATIBILITY.md` draft | Re-runs cleanly; prints versions |
 | T1.2 | Verify `codex exec` flags today; record in `tooling/agents/README.md`; record optional hosts as `DISABLED` | CC | README with date | Read-only dry run succeeds (FR-166); optional hosts disabled (FR-167) |
 | T1.3 | Compatibility POC: Nx 23.2 + pnpm workspace with NestJS 12 (ESM) + TypeORM 1.x + PostgreSQL 18 + Valkey/BullMQ, Angular 22 app, Expo SDK 58 app on Node 24; Node 26 run recorded | CC/architect | `spikes/compat/` | All build and run (AS-03) |
````

## 3. Impact

- Layout only; no requirement IDs change. The tree now matches the repository after PREP-04, closing CONFLICT-PREP-008 once applied.
- Files: `AK-CORE.md`, `readme.md`, `AK-Core-Master-Implementation-Plan.md`. Effort: under 30 minutes.

## 4. Risk and rollback

- Risk: `tooling/claude/` could be mistaken for the project `.claude/`. Mitigation: the comment states it is installed outside the repository (user scope).
- Rollback: revert the commit (text only).

## 5. Options

| Option | Consequence |
|---|---|
| **A. Add the AK-PREP tooling to 3.1 as is (recommended)** | Spec matches the repository; installer and canonical configs are discoverable |
| B. Move `tooling/claude/` and `tooling/codex/` under `tooling/agents/` | Fewer top-level entries, but mixes adapters (run-time) with user-scope configuration (install-time); requires installer and documentation edits |
| C. Move the installer to `infra/scripts/` | Mixes machine provisioning with agent configuration; breaks `ai/prep/evidence/prep-01/install-apply-*.txt` paths |

## 6. Verification

```bash
for p in tooling/claude tooling/codex tooling/install-agent-setup.sh tooling/validators/check-references.mjs tooling/validators/inventory.mjs; do
  grep -q "$(basename "$p")" AK-CORE.md && test -e "$p" && echo "ok $p" || echo "MISSING $p"
done
node tooling/validators/check-references.mjs --strict-ids
```

Patch check: `tooling/validators/apply-crs.sh` applies all CRs in canonical order with plain `git apply` (fix round, 2026-12-07, exit 0).
