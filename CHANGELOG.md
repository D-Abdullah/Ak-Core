# Changelog

All notable changes to AK-Core. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow SemVer.
Statuses follow AK-CORE.md Part 0 (PLANNED → IMPLEMENTED → VERIFIED → APPROVED by the owner).

## [2.1.0] — 2026-12-29 — AK-Core 2.1.0, with AK Default 2.0.1

AK-Core 2.1.0, with the design system patch AK Default 2.0.1. Approved by the owner 2026-12-29 (PD-219, PD-218).

### Skills

- 47 skills in `tooling/claude/project/skills/`, up from 13: from requirements, plans and design through Angular, the server, the database, APIs, mobile and desktop, security, tests, releases and recovery, to motion, 3D and a page that scrolls through a film. Four skills that were on the owner's computer only (change request, evidence, design system, documents) now live in the project, so a copy has them, for Claude and for Codex.
- The catalog says for each entry whether a skill holds it: 273 specialist entries, the P0 and P1 ones written.
- Three skills (release to staging, release to production, update from AK-Core) start only when the owner types them.

### Finding the right skill

- Nobody has to name a skill: a table in `CLAUDE.md` says which request needs which. In a test of 100 short requests in English and Arabic, Sonnet opened the right skill for 98 and Opus for 97. Opus missed the pass mark, because once, in an emergency about a live site, it also read the instructions for a production release; it started nothing.
- Many skills are listed by their name only, so that a session stays short.

### Starter project

- The database keeps the data of each tenant apart: the API and the worker sign in with a user that does not own the tables.
- The daily matching notices a refund of the wrong amount; the client logs lose no failure and show fewer secrets.
- Web server with compression, caching and a real "not found"; its container runs without root rights; a backup that was proven bad loses its mark.
- Deleted people can be deleted again after a restore.
- `bullmq` 6, `cron-parser` 5.10.1 and `minimatch` 11.0.10 close four security alerts.
- A copy brings checks for GitHub, grouped dependency updates, a security page and a guide for the first day.

### Design system: AK Default 2.0.1

- Behaviour faults are fixed in the sample cart, the notification list, the assistant page and the chart adapter. Labels, hints and error messages of fields follow a larger text size. At 200% text the phone, date range and money fields of the sample cards no longer cut their text where the row is narrow (measured in Chromium and Firefox); other inputs are still cut, see the known limits. In popups on low screens the focused button stays in sight in Firefox. No token or class is added, removed or renamed; one attribute of the sample cart is new and optional. What a product changes: `design/ak-default/governance/migration.md` (2.0.0 → 2.0.1).
- `node-forge` 1.5.0 in the Expo reference closes three security alerts.

### Tools

- Context7 is pinned in `.mcp.json`. Gitleaks, Chrome DevTools MCP, Lighthouse CI, the TypeScript language server, syft with grype, oasdiff and a read-only PostgreSQL server were tried and are pinned; others were refused, with a reason (`tooling/tools/README.md`).

### Guards and settings

- The guards stop more: merging a pull request, a changed hooks path, the usual shell commands that write to a protected file, changes to `main` through the GitHub API, and tags and releases by an agent. The Bash guard blocks a command that it cannot check within 7 seconds; a guard that breaks, or that Claude Code stops at its limit, blocks the command too (Claude Code 2.1.295 or newer). They read the text of a command and are a second line, not a wall.
- GitHub checks each pull request of this repository: secrets, links, language, guards, skills and the tests of the tools.
- The setup scripts no longer change the permission mode of the owner; a new installation has the sandbox off, recorded as an accepted risk.
- `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, issue forms and a pull request template for the public repository.

### Updating a project from 2.0.0

- `node tooling/update-copy/update-copy.mjs --project <folder>` shows what would change and, with `--apply`, writes it. A file that the project changed is never overwritten; protected files come out as one block that the owner runs; uncommitted files stop it before the first write.
- Two changes need more than new files, the tenant wall and `bullmq` 6: [tooling/copy/UPDATE-2.1.md](tooling/copy/UPDATE-2.1.md). Read it first, and move old repeatable jobs before the upgrade.

### Repaired faults

- A fresh project copy names no path that it does not have.
- A project can renew its copies of the skills, and a hand edit is never overwritten.

### Known limits

- The open points are in `ai/BACKLOG.md`. In the design system among them: a popup centred by the browser under CSS `zoom` can run off the screen; the Arabic stand-in font is sized on Linux only; in WebKit on Linux two Arabic marks stand wrongly.
- At large text some things stay cut or small. With only the root font size raised, the labels of checkboxes and radio buttons and the text of buttons keep their size on pages that are not marked as web (BL-129). In the sample cards the two dates of the date range picker are cut by 3 px at 320 px with usual text, and long values or placeholders are cut in 14 other cards at 200% text, in eight of them also at 320 px with usual text (BL-134).
- A skill that opens is not proof that its advice was tried in a real project.
- Never tried: the workflows of a project copy on GitHub (those of this repository ran and passed), a real release with these scripts, macOS and Windows, a phone app on a device, a real payment provider.
- Safari on an iPhone: not looked at on purpose. The browser of the owner's phone test was not named.

### Removed

- The two one-time scripts of the pre-stage, `tooling/validators/restructure-prep04.sh` and `ai/prep/rollback.sh`
  (PD-182). Git history holds them.

## [2.0.0] — 2026-12-28 — AK Default 2.0, with stage AK-PREP (before AK0)

Published 2026-12-28: [release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0), tag `ak-default-v2.0.0`.

### Added

- AK Default 2.0.0 in `design/ak-default/` (`APPROVED` by the owner 2026-12-27 (PD-186)): new components and page
  templates, shipped font files, motion levels, client themes, visitor preferences, chart adapter, illustrations, email
  files and stricter build and browser checks. What a product changes:
  `design/ak-default/governance/migration.md` (1.0.1 → 2.0.0).
- The project copy (change requests CR-046 and CR-048): `tooling/copy/` builds, checks and rehearses one private copy of
  AK-Core for a first project, with a sample application, system patterns, a code standard and its checker, a debug kit and
  the commands for plans, documents and reports. Guide: `docs/copy-guide/README.md`.
- Skills in `tooling/claude/project/skills/`: `ak`, `ak-plan`, `ak-run-waves`, `ak-page-map`, `ak-prototype`,
  `ak-art-direction`, `ak-slice`, `ak-copy-ar-en`, `ak-debug` and `ak-review`; trial tasks that grade them in `tooling/evals/`.
- Review packs in `tooling/review/` (change request CR-047): one independent review gets a limited pack and answers in a
  fixed form; the Codex adapter and the design system audit use it.
- Session tools in `tooling/session/`: context meter, check of the changed files at the end of a turn, run log of agents.
- A package for the global settings of the owner in `tooling/global-settings/`, with apply and undo; only the owner runs it.
- A README for each group of tools, and one table of every subject in the root README.
- Wave scripts in `tooling/waves/`: they check the task graph, the files that a task may change, and that tests really ran.
- `tooling/validators/check-language.mjs`: English in the repository, Arabic only as product content.
- Design system QA: `npm run show` (all cards, also on a phone in the same network), `npm run look` (picture sheets), and the
  browser gate in parallel parts with a strict merge and stricter checks.
- Guarded agent setup: project hooks (`.claude/hooks/`, with tests), project settings, `/ak` entry stub, pinned Playwright MCP
  (`.mcp.json`), canonical global Claude Code and Codex configuration under `tooling/claude/` and `tooling/codex/` with an
  idempotent, backup-first installer (`tooling/install-agent-setup.sh`).
- Validators: `tooling/validators/check-references.mjs`, `tooling/validators/inventory.mjs`, and the secret scan
  `tooling/validators/scan-secrets.mjs` with its tests (PD-026).
- A README in each folder of the first two levels that had none (repository tidy, task A1.5), `VERSION` (`0.0.0`: nothing
  is released) and `SECURITY.md`.
- AK-PREP state and evidence under `ai/prep/` (setup audit, inventory, gaps, conflicts, migration map, reviews).
- `STATUS.md` in the repository root: one status file for an owner who returns after an absence (R&D decisions D-RD-510,
  D-RD-523 to D-RD-527). First version hand-written; generated by the `ak` tool later (`PLANNED`).
- R&D files under `docs/rd/` (`PROPOSED`, not normative): master file, round-2 supplement, three decision registers and
  30 research files.
- Repository files: `LICENSE` (MIT), `.nvmrc` (24.23.0), `.editorconfig`, `.gitattributes`, `.gitignore`, `.github/CODEOWNERS`.

### Changed

- AK-Core and AK Default are now released under the MIT License, and the design system carries its own `LICENSE` file
  ([LICENSE](LICENSE), [design/ak-default/LICENSE](design/ak-default/LICENSE)).
  This covers the whole repository (owner decision of 2026-12-27, PD-184; change request CR-051; BR-07) and replaces the
  restricted licence of 2026-12-23. Third-party material keeps its own licence and is listed in `NOTICE.md` in the root.
- NotificationCentre: while the product loads the list, `aria-busy="true"` on `.ak-notices__body` keeps the rows that
  come then from being announced.
- MobileDrawer: in a browser without invoker commands the phone menu is modal only with the short script of the card;
  without it the drawer is a popover and the page behind it stays reachable.
- Charts: `buildOption` takes `view.width` and `view.textWidth(text)`. Without the first, category names are never turned;
  without the second, the width of a name is estimated.
- Charts: category names that are too wide are turned. A turned name longer than 12 times the text size, or than 40% of
  the picture, ends in "…".
- AK Default design system moved to `design/ak-default/` (source of truth, D-02); the 12 files missing from the 1.4.0
  checksum list were restored from byte-identical copies; the 1.4.0 list is kept in `design/ak-default/governance/history/`.
  Version mapping (D-08, 2026-12-08): the internal numbers 1.0.0-rc.1…1.4.0 were renumbered 0.1.0…0.15.0, so "1.4.0" above
  is 0.15.0 (APPROVED by the owner 2026-12-05); full table in `design/ak-default/governance/governance.md`.
- AK Default 1.0.0 (release approved by the owner on 2026-12-14, PD-016): first stable public version; 0.15.0 plus the AK-PREP changes
  and the D-10 fixes of rounds 0–5 (component CSS, tokens, QA runner, build gates, platform kits, some cards). Changelog in
  `design/ak-default/governance/governance.md`; consumer changes in `design/ak-default/governance/migration.md`.
- AK Default 1.0.1 (release approved by the owner on 2026-12-22, PD-131): closes the known issues K-01, K-02, K-04 and
  K-06 of 1.0.0; K-07 (a full QA run) closes with the final gate of 1.0.1 (PD-041), K-08 stays deferred. The QA runner measures
  the interactive ARIA roles, the copy gate uses reviewed exceptions, 78 findings of two card audits are fixed, and the release
  records are corrected. No API is removed or renamed; some behaviours change
  (`design/ak-default/governance/migration.md`). No authored design value changes; the exported dark DTCG `elevation.1` to `elevation.5` are corrected (a lost
  layer, a null spread); the reference kits gain optional API. `tooling/validators/ds-checksums.sh` writes and checks the checksum list.
- Cowork hand-offs and the AK-PREP prompt moved to `docs/handoffs/`.
- `AK-Core-Master-Implementation-Plan.md` 3.0.0 (change request CR-028, merged by the owner on 2026-12-19): program plan
  with the phases before the build (repository tidy, agent settings, AK Default 1.0.1, merge pipeline, specification 3.0),
  the R&D work packages mapped to the build stages, the AK Default 2.0 track, the readiness list for real projects and a
  labelled forecast. The plan reports that the forecast cannot meet the 22–26-week window; the window is amended, with the
  committed duration, by one change request at checkpoint CP-5.
  Sections 1 to 11 keep their numbers and every task table of 2.0.0.
- `AK-Core-Master-Implementation-Plan.md` 3.0.1 (change request CR-030, merged): AK Default 2.0
  moves from a parallel track into phase A as phase A4, phase B starts after it (replaced by CR-039 and CR-046), AK Default 1.0.1 ships with zero open
  findings, and nine findings of the Codex review of 3.0.0 are corrected.
- `daily-report` skill: a crashed clean-up no longer locks the worklog for ever, and `pnpm test; rc=$?` no longer counts as a passed
  gate. The setup tests stop when no temporary folder can be made and never touch an inherited repository (PRB-SD-201, -203, -204, -207).
- Change request CR-029 (merged with pull request 25): specification under `docs/spec/`, `AK-CORE.md` split by Part, at most
  nine root folders. 52 files moved; old and new places: `docs/change-requests/CR-029-move-map.tsv`.
- Change request CR-046 (plan 3.0.5): AK Default 2.0 now, ten light working rules, nine first skills, `docs/STRUCTURE.md`,
  `.scratch/` for temporary work, one live state file `ai/HANDOFF.md`.

### Fixed

- Accessibility and Arabic findings that were open before the release (PD-187): the range error of the sample cart is
  spoken; a long top bar name wraps instead of being cut; Arabic emphasis shows in headings; the first load of a
  notification list is not announced (with `aria-busy`); the message box of the assistant page stays in view on a phone;
  the phone menu is modal in browsers without invoker commands; menus and popovers stay on the screen under CSS `zoom` (not a tall calendar or filter panel that the browser centres,
  see the last point below);
  a phone chart names all months of a year; the least width of a field follows the text size. A reported cut in the last
  row of the command palette did not reproduce; a test was added.
- Four later points: typed text and the rest of what stands in a field follow the root font size (labels, hints and error
  messages only under `data-ak-platform="web"` or with the large-text preference); Arabic emphasis (`em`, `i`, `cite`,
  `dfn`, also inside `strong`) stands out from the words around it; the names and values of crowded charts are placed so
  that they do not cover each other, and the table has all; the limit of a tall centred calendar or filter panel under
  CSS `zoom` above 1 is documented, with two ways out.
- Known limits of 2.0.0, accepted by the owner for 2.0.1 (PD-190, PD-191): the centred calendar or filter panel under CSS
  `zoom` (BL-099); Arabic `strong` inside text of weight 700 does not stand out by weight, as 700 is the heaviest font
  file (BL-102); labels, hints and error messages of fields do not grow when only the root font size is 200%, except
  under `data-ak-platform="web"` (BL-103).

### Removed

- The advisory APCA Lc values are no longer in the colour documentation or the build code. The separate report
  `design/ak-default/qa/results/contrast-apca.md` and the packages `apca-w3` and `colorparsley`, added while 2.0 was
  built, are gone too. The WCAG 2 contrast ratios stay the rule and are unchanged.
- The one-use migration tool of CR-029 and its three test and verification scripts: `docs/change-requests/CR-029-tool.mjs`, and
  `cr-029-negative-tests.mjs`, `cr-029-runbook.mjs` and `cr-029-suites.sh` under `ai/prep/evidence/a1/` (owner approval of
  2026-12-23). The maps, patches and logs stay as the record; the scripts stay readable in the git history.
- From the tree (kept in the PREP-00 backup): the design system's `api/` (Claude Design artifacts), `archived/` (superseded
  Python generator), `manifest.json` (Claude Design export manifest), and the incomplete export ZIP.
- Hash-proven duplicate copies under `ai/Claude outputs/` and `ai/handoffs/`.
- 31 duplicate adapter outputs of the Codex self-test; each has an identical copy that stays (owner approval PD-029, list
  in `ai/prep/evidence/tidy/removal-list.md`).
