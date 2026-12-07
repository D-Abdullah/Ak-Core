# AK-Core path analysis — AK Default 1.4.0 integration

| Field | Value |
|---|---|
| Date | 2026-12-05 |
| Author | Claude (Cowork), design-system author. Not an independent reviewer of its own work |
| Status | PROPOSED — input for MP-ORCH; owner decisions listed in §8 |
| Inputs | `readme.md`, `AGENTS.md`, `CLAUDE.md`, `AK-CORE.md` Parts 3.1, 14.1–14.6, `AK-Core-Master-Implementation-Plan.md` stages AK0–AK9 (AK6 tasks T15.1–T17.2), `AK-Core-Master-Prompt.md` Part B (MP-ORCH), P21, P31; `AK_Design_System/` (AK Default 1.4.0) |

## 1. Bottom line

1. AK-Core is at **AK0 (specification only, `AK-SPEC` not yet approved)**. AK Default 1.4.0 is a finished, owner-approved (2026-12-05), brand-neutral design system. It is roughly 15 weeks ahead of the plan's design stage (AK6, weeks 15–17).
2. Do **not** reorder the plan. Treat AK Default as a **pinned, verified input asset** to AK6 (the same way a vendored library is an input), recorded with one CONFLICT record and one ADR. No `libs/` or frontend code before the gates the plan defines.
3. Three things are time-critical now: (a) the Claude Design closure on **14 Dec 2026** (AK-CORE 14.1, plan D0.6), (b) the ZIP export **is incomplete** (finding F-01 below) so every export must be verified against a checksum list, (c) the Codex audit of 1.4.0 should run once, now, while the author's context is fresh.

## 2. Where things stand

| Item | State | Evidence |
|---|---|---|
| AK-Core spec 2.0.0 | Written; implementation PLANNED | `readme.md` |
| Git | 2 commits on `main`; `AGENTS.md`, `CLAUDE.md`, `AK Default.zip`, `AK_Design_System/`, `ai/` untracked | `git status` 2026-12-05 |
| `ai/` state files (PROGRESS.json etc.) | Not created; MP-ORCH first session creates them | — |
| AK Default | 1.4.0, APPROVED by the owner 2026-12-05; scorecard 88/100 vs bar 85 | `AK_Design_System/governance/governance.md`, `qa-report.md` §12 |
| AK Default integrity in the folder | Matches `ai/handoffs/SHA256SUMS-ak-default-1.4.0.txt` (526 files) after restoring 11 files the export dropped | `sha256sum -c` exit 0, 2026-12-05 |
| AK Default build on this machine | `node source/build.ts` exit 0 on Node 22.23.4; rebuild reproduces every checksum except one line in `foundations/08-locale.md` that records the Node patch version | rebuild in a scratch copy, 2026-12-05 |

## 3. Findings from the hand-over

| ID | Severity | Finding | Action |
|---|---|---|---|
| F-01 | major | The design-system ZIP export (`AK Default.zip`, sha256 `e3a919b8…9015129`) omitted 11 files: `package.json`, `package-lock.json`, `tsconfig.json` in `qa/`, `platforms/angular/`, `platforms/expo/` and both `.gitignore` files. Without them `npm ci`, the QA runner and both typechecks cannot run. Restored on 2026-12-05 from the source project. | Never trust an export alone: verify against `SHA256SUMS` (AK-CORE 14.1.1 manifest should carry hashes). Apply the same check to every D0.6 export before 14 Dec 2026. |
| F-02 | minor | The export adds `api/` and `manifest.json` (Claude Design export layer) and keeps `archived/` (superseded Python generator). | Vendor without `archived/`; keep `api/` and `manifest.json` (they are part of the 14.1.1 export contract). |
| F-03 | minor | `foundations/08-locale.md` embeds the Node patch version, so a rebuild on another patch differs by one line. | Accept; the evidence step compares with that line excluded. |
| F-04 | info | `AK Default.zip` (3.3 MB binary) is untracked in the repo root. | Do not commit the ZIP. Record its sha256 in the vendor manifest; keep the ZIP outside git (or in release storage). |

## 4. Conflicts to record (CONFLICT records, `ai/OPEN-QUESTIONS.md`)

| ID | Location | Conflict | Proposed resolution |
|---|---|---|---|
| CF-DS-01 | AGENTS.md rule 1; MP-ORCH rules; plan AK6 | "Design track starts only after `DATA_FROZEN`" vs a design system that already exists at AK0 | The rule governs **product** design work. AK Default is a brand-neutral kernel asset; vendoring it is not design-track work. AK6 still runs in weeks 15–17 and *consumes* it (T15.1). Record as ADR (§6). |
| CF-DS-02 | AK-CORE 14.4 | Component token naming `button.primary.bg.hover` vs AK Default `bg-hover` (C-01) | Adopt AK Default naming in 14.4 via change request (P20). |
| CF-DS-03 | AK-CORE 14.4, P31 | "light, dark, high-contrast" (3 modes) vs AK Default 4 modes incl. `hc-dark` (C-03) | Update 14.4 and P31 to 4 modes. |
| CF-DS-04 | AK-CORE 14.6 | `00_Guide` file names (`00-00_guide-index` … `00-10_accessibility-rtl`) vs AK Default C-06 (`00-00-index` … `00-10-accessibility-qa`, owner decision 2026-12-04, `governance/governance.md`) | Owner already chose the C-06 names: update AK-CORE 14.6 via change request. |
| CF-DS-05 | AK-CORE 14.x, 29.1, 16.3, 19.2 | C-02: `exports/dtcg/ak-default.resolver.json` is the only input to `libs/shared/design-tokens`; C-04: resolver `version` is the string `2025.10`; C-07: products self-host WOFF2 from `exports/fonts/`, never Google Fonts (CSP 19.2, budgets 16.3) | Same change request as CF-DS-02 (full text: `AK_Design_System/governance/qa-report.md` §5). |
| CF-DS-06 | readme stack vs DS kits | AK-Core targets Node 24 LTS; AK Default build and QA declare Node ≥ 22.18 and were verified on Node 22.23.x | Re-run the evidence on Node 24 at AK3 when the toolchain is pinned. |

## 5. Recommended placement

```
design/ak-default/1.4.0/          # vendored, read-only, no archived/
design/ak-default/1.4.0/VENDOR.md # source artifact, version, approval date, ZIP sha256, SHA256SUMS ref, restored files
design/ak-default/CURRENT -> 1.4.0 (text file, not a symlink)
```

Mapping to the plan:

| Plan task | Uses from AK Default |
|---|---|
| T15.1 token pipeline → `libs/shared/design-tokens` (FR-120) | `exports/dtcg/*.tokens.json` + `ak-default.resolver.json`; CSS: `exports/ak-default.css`; Expo: `exports/expo/theme.ts`; locale: `exports/locale/format.ts` |
| `libs/kernel/web` (CDK UI library) | `platforms/angular/` as the reference contract (8 controls); `exports/ak-components.css` |
| `libs/kernel/mobile` (Expo UI kit) | `platforms/expo/` reference (theme provider + 4 controls) |
| T16.3 `tooling/design-qa` (`design:ingest`, `design:qa`) | `qa/run.ts` (axe ×4 modes, focus walk, hover/pressed contrast, reflow, target size, ARIA snapshots) as the starting runner |
| T16.1 sandbox brand | `exports/brands/demo-aubergine.css` shows the re-skin path |
| T16.2 `00_Guide` prompts | `exports/prompt-digest.txt` as the token block; file names per C-06 (generator PLANNED) |

## 6. ADR to propose (owner decides)

**ADR-DS-0001 (number assigned by DECISIONS-INDEX): Adopt AK Default 1.4.0 as the kernel design system input.**
Options: (A) vendor now as a pinned input, consume in AK6 — **recommended**, reversible (delete folder); (B) ignore until AK6 and rebuild via P31 — wastes approved work, loses QA evidence; (C) start `libs/` now — violates stage order and `AK-SPEC` gate.
Consequences of A: one more input to keep pinned; change requests for 14.4/14.6/P31; Codex audit before AK6 relies on it.

## 7. Sequence

| # | When | What | Who | Gate |
|---|---|---|---|---|
| 1 | Now, before 14 Dec | Codex audit of AK Default 1.4.0 (`HANDOFF-codex-ak-default-1.4.0-audit.md`) | Owner runs Codex | — |
| 2 | Now, before 14 Dec | Export every Claude Design project to ZIP and verify each against a hash list (D0.6, F-01) | Owner | — |
| 3 | MP-ORCH first session (AK0) | Normal AK0 steps; add DS-INT tasks from `HANDOFF-claude-code-ak-default-integration.md` as AK0 side tasks on branch `agent/claude/ak0-ds-int` | Claude Code | `AK-SPEC` (owner) |
| 4 | AK0 | CONFLICT records CF-DS-01…06, ADR proposal, evidence in `ai/evidence-staging/ak-default-1.4.0/` | Claude Code | — |
| 5 | After Codex findings | Triage: blockers fixed in AK Default 1.4.1 (Cowork), re-vendored and re-verified | Claude (Cowork) + Claude Code | — |
| 6 | AK3 | Re-run DS evidence on pinned Node 24 toolchain (CF-DS-06) | Claude Code | — |
| 7 | AK6 weeks 15–17 | T15.1 consumes the vendored DTCG; kernel web/mobile libraries built from the reference contracts; screen-reader and device tests | Claude Code | `DESIGN_APPROVED` (owner) |

## 8. Decisions needed from the owner

1. Accept ADR option A (vendor now, consume in AK6)? Recommended: yes.
2. Confirm that the C-06 `00_Guide` names you chose on 2026-12-04 replace the AK-CORE 14.6 list (CF-DS-04)? Recommended: yes.
3. Run the Codex audit now (before AK0) rather than inside T0.2? Recommended: now, then attach its report to T0.2.

## 9. Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Claude Design closure 14 Dec loses unexported work | Medium | High | Export + hash-verify this week |
| Incomplete exports go unnoticed | Shown (F-01) | High | Hash list per export; CI check later in `tooling/design-qa` |
| Reference kits mistaken for production libraries | Medium | Medium | `VENDOR.md` states IMPLEMENTED-as-reference only; kernel libs built in AK6 with tests |
| No screen-reader / device evidence yet | Certain | Medium | Planned for AK6; not claimed anywhere |
| Same-model QA bias (Claude built and Claude reviewed) | Certain | Medium | Codex audit (different vendor model) before AK6 |
