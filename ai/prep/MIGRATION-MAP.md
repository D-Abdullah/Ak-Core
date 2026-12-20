# AK-PREP Migration Map (PREP-03, for CP-1)

> **Historical record.** The owner approved this map at CP-1 (PD-007), and it was executed
> (`ai/prep/evidence/prep04-restructure.txt`). It does not describe the repository of today.

Date: 2026-12-07. Status: PROPOSED — nothing below is executed before the owner's CP-1 decision.
Basis: AK-CORE.md 3.1 (normative layout, lines 315–358), D-02, D-03, D-08, D-11, `ai/prep/GAPS.md`, `ai/prep/inventory.json`
(792 files, sha256 per file), `ai/prep/evidence/ds-restore-sources.txt`.

## 1. Target tree (Option A — follow AK-CORE 3.1; recommended)

```text
AK-Core/
├── readme.md                     # stays lowercase (3.1: "lowercase by decision; no README.md")
├── AK-CORE.md  AK-CORE-BRS.md  AK-CORE-PRD.md  AK-CORE-SRS.md  AK-CORE-TRD.md  AK-CORE-CATALOG.md
├── AK-Core-Master-Implementation-Plan.md  AK-Core-Master-Prompt.md
├── AGENTS.md  CLAUDE.md  .mcp.json
├── CHANGELOG.md                  # NEW (AK-PREP entry)
├── LICENSE                       # NEW only if the owner chooses one (CP-1 Q5)
├── .gitignore  .gitattributes  .editorconfig  .nvmrc        # .nvmrc = 24.23.0 (3.1 uses .nvmrc, not .node-version)
├── .claude/                      # settings.json, hooks/ (+tests), skills/ak (stub); rules/, agents/, output-styles/ later
├── design/
│   ├── ak-default/               # AK Default source of truth (D-02); no version folder — versions are git tags
│   │   ├── VERSION               # NEW in PREP-07 (1.0.0, D-08)
│   │   ├── README.md  tokens.css  tokens.json  design-system.json (restored)
│   │   ├── source/  components/  exports/  foundations/  platforms/  qa/
│   │   └── governance/ (governance.md, migration.md, qa-report.md, history/SHA256SUMS-1.4.0.txt)
│   │   └── guides/<Web|APP|Admin>/00_Guide/   # generated in PREP-07 (D-11d; CONFLICT-PREP-009)
│   └── claude-design/            # owner exports from Claude Design (AK-CORE 14.x)
├── docs/
│   ├── change-requests/          # CR-nnn-<slug>.md (PREP-05)
│   ├── decisions/                # ADRs (empty until the first ADR)
│   └── handoffs/                 # Cowork hand-offs + the AK-PREP prompt (inputs, read-only history)
├── prompts/                      # 3.1 path; `21-INDEPENDENT-REVIEW.md` is generated from P21 in PREP-06
├── schemas/                      # review-findings.schema.json (PREP-06; one canonical copy, GAP-012)
├── tooling/
│   ├── agents/                   # run-codex-review.sh, run-codex-task.sh, README.md (PREP-06)
│   ├── validators/               # check-references.mjs, inventory.mjs (moved from tooling/checks/, CONFLICT-PREP-008)
│   ├── claude/global/  codex/    # canonical global configs (installed copies live in ~/.claude, ~/.codex)
│   └── install-agent-setup.sh
├── VERSION  SECURITY.md  .github/   # 3.1 root items — deferred: .github/CODEOWNERS with owner branch protection (GAP-027), VERSION/SECURITY.md at AK0
└── ai/                           # orchestrator state only: prep/ now; PROGRESS.json, HANDOFF.md, runs/, reviews/,
                                  # evidence-staging/ when AK0 starts
```

Deviations from 3.1 in Option A are recorded in `ai/prep/CONFLICTS.md` (CONFLICT-PREP-005…009).

Option B (AK-PREP prompt's expected shape: `README.md`, `docs/spec/`, `docs/plan/`, `docs/prompts/`, `.node-version`) needs a
CR against AK-CORE 3.1, D0.5 and 24.2 and rewrites the spec's root-path references (count from `REFERENCE-GRAPH.json` before CP-2 if chosen); recorded as CONFLICT-PREP-004.

## 2. Moves, restorations and removals (Option A)

Action key: `git mv` (tracked), `copy+verify` (copy, `sha256sum` equal, then remove source and log in OPERATIONS-LOG),
`restore` (copy from a byte-identical source, prove with `sha256sum -c`), `delete-dup` (remove after hash-proven duplicate is kept),
`backup-only` (removed from the tree; preserved in `~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz`).

| # | Old path | New path | Action | References to update | Risk |
|---|---|---|---|---|---|
| M-01 | `ai/AK Default/` minus M-02/M-03 (514 files; renamed externally from `ai/AK_Default_Design_System/` — the PREP-00 backup stores it under the old name, BLK-003) | `design/ak-default/` | copy+verify (untracked) | DS README/templates paths (`project/...`), `qa/github-actions.example.yml` (`design-system/qa`), handoffs, AGENTS.md, CLAUDE.md, readme.md, `~/.config/ak-default/path` (re-run installer) | Medium: generated docs must be fixed in templates, then rebuilt (PREP-04/07) |
| M-02 | `ai/AK Default/archived/` (4 files) | — | backup-only | `governance.md:61` deprecation row (keep; add changelog note) | Low |
| M-03 | `ai/AK Default/api/` (112) + `manifest.json` | — (Option: `design/ak-default/claude-design-artifacts/`) | backup-only (recommended, CP-1 Q3) | none in-repo (no producer/consumer) | Low |
| M-04 | `ai/Claude outputs/design-system.json` | `design/ak-default/design-system.json` | restore | — | Low |
| M-05 | `ai/Claude outputs/package.json`, `package-lock.json`, `tsconfig.json` | `design/ak-default/qa/` | restore | — | Low |
| M-06 | `ai/Claude outputs/gitignore` (= `ai/handoffs/.gitignore`) | `design/ak-default/platforms/expo/.gitignore` | restore; other copy delete-dup | — | Low |
| M-07 | `ai/handoffs/package.json`, `package-lock.json`, `tsconfig.json` | `design/ak-default/platforms/expo/` | restore | — | Low |
| M-08 | `ai/handoffs/ai/gitignore`, `package.json`, `package-lock.json`, `tsconfig.json` (= `ai/handoffs/.tsconfig.json`) | `design/ak-default/platforms/angular/` (`.gitignore`, …) | restore; `.tsconfig.json` delete-dup | — | Low |
| M-09 | `ai/Claude outputs/README.md`, `governance.md`, `gov.md.tpl`, `qa-report.md` | — | delete-dup (hash-identical to DS copies) | none | Low |
| M-10 | `ai/Claude outputs/SHA256SUMS-ak-default-1.4.0.txt` | `design/ak-default/governance/history/SHA256SUMS-1.4.0.txt` | copy+verify | handoffs, AK-PREP prompt | Low |
| M-11 | `ai/Claude outputs/AK-CORE-PATH-ANALYSIS.md`, `HANDOFF-claude-code-ak-default-integration.md`, `HANDOFF-codex-ak-default-1.4.0-audit.md`, `codex-prompt-ak-default-1.4.0-audit.txt`, `codex-findings.schema.json` | `docs/handoffs/2026-12-05-cowork/` | copy+verify (history; paths inside not rewritten — dated documents) | AK-PREP prompt mentions | Low |
| M-12 | `PROMPT-claude-code-AK-PREP.md` | `docs/handoffs/PROMPT-claude-code-AK-PREP.md` | copy+verify | `.claude/skills/ak/SKILL.md`, `ai/prep/HANDOFF.md`, project memory | Low |
| M-13 | `ai/AK Default.zip` | — | backup-only (already git-ignored); record sha256 `fc4588e3…` (re-zip) and original `e3a919b8…` in DS governance | DS governance | Low |
| M-14 | `ai/Claude outputs/`, `ai/handoffs/` (empty after M-04…M-11) | — | remove empty dirs | — | Low |
| M-15 | `.remember/` | stays (git-ignored plugin journal) | none | — | — |

Counts (Option A): moved 521 (DS 631 − 117 excluded = 514, + 5 Cowork documents, + 1 checksum list, + 1 AK-PREP prompt;
exact list generated at execution from `inventory.json`), restored 12, deleted duplicates 6 (`README.md`, `governance.md`, `gov.md.tpl`,
`qa-report.md`, second `.gitignore`, `.tsconfig.json`), backup-only 117 (`archived/` 4, `api/` 112, `manifest.json` 1) + ZIP,
merged 0, tracked spec files moved 0.

## 3. Execution checks (PREP-04)

1. Commit current state first so moves are traceable: untracked inputs except the ZIP and the 117 backup-only files (`api/`, `archived/`, `manifest.json` stay out of git history).
2. Order is fixed: copy the DS (514 files) → restore the 12 files → `sha256sum -c --quiet governance/history/SHA256SUMS-1.4.0.txt` (exit 0) → commit → only then edit templates/source for new paths → rebuild.
3. Rebuild in a scratch copy (`node source/build.ts`); only `foundations/08-locale.md:3` (Node version) may differ.
4. `node tooling/checks/check-references.mjs --strict-ids` → 0 broken links; unresolved IDs only those listed in GAPS (CRs).
5. `node tooling/checks/inventory.mjs` → 0 duplicate groups outside `.remember/`.
6. Re-run `tooling/install-agent-setup.sh` so `~/.config/ak-default/path` points to `design/ak-default/`.
