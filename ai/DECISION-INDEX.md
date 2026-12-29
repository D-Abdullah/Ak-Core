# Decisions that still bind

One line for each decision that somebody still has to follow. A replaced decision is not here, only the one that replaced
it. The full words are in [DECISIONS.md](DECISIONS.md) (`D-`, `PD-`), [change requests](../docs/change-requests/) (`CR-`)
and `docs/adr/`. Who decided is written there: some rows are an agent's choice. If a line and its source differ, the source wins.

## Owner's authority and safety

- Agents never merge, push to `main`, tag, release, publish, delete or approve; the owner does ([PD-114](DECISIONS.md), [AGENTS.md](../AGENTS.md)).
- Publishing is a branch and a pull request; the owner merges and signs the tag ([D-07](DECISIONS.md), [PD-010](DECISIONS.md), [PD-064](DECISIONS.md)).
- `main` is protected: pull request required, no force push, no deletion ([PD-011](DECISIONS.md)).
- Nothing paid beyond the subscriptions the owner already has; a paid tool needs a new decision ([PD-043](DECISIONS.md), [PD-102](DECISIONS.md)).
- No program may read the keyring; the first approval gets a decision entry first ([PD-062](DECISIONS.md)).
- The Bash sandbox is off; deny rules, guard hooks, secret scan and review protect instead ([PD-027](DECISIONS.md), [CR-034](../docs/change-requests/CR-034-sandbox-off-accepted-risk.md)).
- The secret scan runs before every pull request ([PD-026](DECISIONS.md)).
- The owner applies patches of protected files and changes of the home folder, once and with a backup ([PD-075](DECISIONS.md), [PD-112](DECISIONS.md)).
- Unattended runs stay locked until ADR-0025 is decided ([PD-076](DECISIONS.md), [ADR-0025](../docs/adr/ADR-0025-isolated-environment-for-unattended-runs.md)).
- The old unencrypted backup stays; its check waits for the end of phase A and no agent deletes it ([PD-050](DECISIONS.md), [PD-135](DECISIONS.md)).

## The repository

- Public and open source under the MIT License, the whole repository, for good ([PD-184](DECISIONS.md), which replaces [PD-147](DECISIONS.md); [PD-067](DECISIONS.md)).
- No client name, data, rule or hint in it ([PD-127](DECISIONS.md), [PD-150](DECISIONS.md)).
- English everywhere; Arabic only as product content, samples and test data, never removed or translated ([PD-160](DECISIONS.md)).
- The user name stays in 26 old evidence files until those folders are copied into a client project ([PD-063](DECISIONS.md)).

## How the work is done

- Fourteen light working rules: lanes, thin slice first, checks, review, effort, parallel work, reports ([PD-152](DECISIONS.md), [CR-046](../docs/change-requests/CR-046-ak-default-2-and-light-rules.md), [AGENTS.md](../AGENTS.md)).
- Disk space is checked at the start and before heavy work; under 40 GB free the owner is told; agents remove their own joined worktrees and test copies ([PD-174](DECISIONS.md)).
- One review per batch by a reviewer that did not write it, without waiting for Codex; high risk gets two ([PD-159](DECISIONS.md)).
- Agents are Sonnet (medium, high if hard); Opus orchestrates, takes high-risk and final reviews and a task that failed once ([PD-165](DECISIONS.md)).
- Codex works at medium effort for tasks and high for reviews; fast mode, dynamic workflows and agent teams stay off ([PD-155](DECISIONS.md)).
- Codex is reached only through `tooling/agents/`, there is no Codex MCP server ([PD-005](DECISIONS.md), [CR-010](../docs/change-requests/CR-010-codex-adapters-no-mcp.md)).
- One worktree for each writer, under `.claude/worktrees` ([PD-085](DECISIONS.md)).
- One heavy job at a time; no credits are bought at a usage limit ([PD-086](DECISIONS.md)).
- A task that fails twice is held ([PD-158](DECISIONS.md)).
- Grok Build stays disabled until stage AK3 and an ADR ([D-12](DECISIONS.md)).

## Agent setup

- All Claude Code plugins stay off, and claude.ai plugins are not synced ([PD-060](DECISIONS.md), [PD-028](DECISIONS.md)).
- claude.ai connectors are off for this project ([PD-051](DECISIONS.md)); Context7 is used without a key ([PD-061](DECISIONS.md)).
- No `.codex/config.toml` in the project ([PD-088](DECISIONS.md)).
- "One AI setup" is built and tested inside AK-Core only; the global install needs a separate approval ([PD-110](DECISIONS.md), [CR-036](../docs/change-requests/CR-036-one-ai-setup.md)).

## Order and scope

- AK Default 2.0 is built now on its own branch ([PD-148](DECISIONS.md)); its scope is CR-031 plus the plan's additions ([PD-149](DECISIONS.md), [CR-031](../docs/change-requests/CR-031-ak-default-2.0-scope.md)).
- AK-Core 2.1.0 is built now; phase B and the stages AK0 to AK9 wait ([PD-151](DECISIONS.md), [PD-198](DECISIONS.md), [plan](waves/ak-core-2.1-plan.md)).
- A project is a private copy and AK-Core files may be edited there ([PD-150](DECISIONS.md)). AK-Core is no longer parked, and 2.1.0 brings an update package for copies made from 2.0.0 ([PD-198](DECISIONS.md), [plan](waves/ak-core-2.1-plan.md)).
- All 28 improvements of the owner are finished before the copy is made ([PD-164](DECISIONS.md)).
- The catalog only grows by `PROPOSED` entries; at most 12 skills are visible ([PD-153](DECISIONS.md)). "Visible" means shown with its description: since 2.1.0 that is 10 at the start of a session and 2 more after a matching file, beside 32 listed by name only and 3 that only the owner starts.

## The first client project

- Design comes before the backend: page map, three home page styles, full mock UI, then backend; other projects keep the usual order ([PD-123](DECISIONS.md), [PD-127](DECISIONS.md), [CR-038](../docs/change-requests/CR-038-first-project-design-first.md)).
- Its gates are set in its copy ([PD-154](DECISIONS.md)).
- The owner approves a plan version by pasting its start prompt; the new session writes the approval line ([PD-166](DECISIONS.md)).

## AK Default (design system)

- The repository folder is the single source of truth; the Claude artifact is a copy of it ([D-02](DECISIONS.md), [PD-015](DECISIONS.md)).
- It is the default design system everywhere ([D-11](DECISIONS.md)).
- Release bar of 2.0: no blocker, major or high open; accessibility and right-to-left count as major; each minor has a task and release ([PD-156](DECISIONS.md), [PD-080](DECISIONS.md)).
- A VoiceOver and TalkBack pass is no release condition of 2.0, and the release texts say that no screen reader was used ([PD-183](DECISIONS.md), which drops [PD-081](DECISIONS.md)).
- The finish of 2.0 includes a tested owner block that signs and publishes, and steps for the private copy ([PD-162](DECISIONS.md)).
- 2.0 removes no token; old names stay as deprecated aliases until 3.0.0 ([PD-077](DECISIONS.md), [ADR-0023](../docs/adr/ADR-0023-ak-default-motion-and-chart-tokens.md)).
- Typefaces are the IBM Plex pair; charts are Apache ECharts 6.1.0 ([PD-078](DECISIONS.md), [PD-079](DECISIONS.md), [ADR-0022](../docs/adr/ADR-0022-ak-default-typefaces.md), [ADR-0024](../docs/adr/ADR-0024-ak-default-chart-library.md)).
- Charts run right to left in Arabic, plot included ([PD-170](DECISIONS.md)).
- English is formatted as `en-GB`, Arabic as `ar-EG` with Western digits ([DS-50](../design/ak-default/governance/finding-codes.md)).
- Minimum browsers: Chrome and Edge 123, Safari 17.5, Firefox 125; a calendar day may be under 48px on a narrow phone ([PD-039](DECISIONS.md)).
- A product changes a brand layer, not a hand-made token file ([PD-067](DECISIONS.md)).
- Page speed is measured compressed ([PD-167](DECISIONS.md), rule 1; rule 2 is replaced by PD-188).
- The home page is Bold and the choice is closed; the calm one stays on its own branch ([PD-182](DECISIONS.md)).

## Release of 2.0 (2026-12-27)

- Phone test acceptable, home page Bold, two more protected paths, what happens to old files ([PD-182](DECISIONS.md)).
- The screen-reader pass is no release condition; replaces PD-081 ([PD-183](DECISIONS.md)).
- The whole repository is open source under MIT; replaces PD-147 ([PD-184](DECISIONS.md)).
- No APCA code, report or package in the product; the stored results of old gates keep their reports; replaces the test-only rule of PD-167 and PD-185 ([PD-188](DECISIONS.md)). The code of conduct names GitHub only ([PD-185](DECISIONS.md)).
- The release of 2.0.0 has the approval of the owner; merge, tag and publishing stay steps of the owner ([PD-186](DECISIONS.md)).
- Ten accessibility and Arabic findings are fixed before the release, the temporary Arabic font waits for 2.0.1 ([PD-187](DECISIONS.md)).
- No full texts of other companies in the current files; links, dates and facts stay ([PD-189](DECISIONS.md)).
- BL-099, BL-102 and BL-103 are named limits of 2.0.0, target 2.0.1 ([PD-190, PD-191](DECISIONS.md)); the small points of the phone test come later ([PD-192](DECISIONS.md)).
- What the cleanup after the release removes, and the four GitHub settings that the owner sets ([PD-193, PD-194](DECISIONS.md)).
- BL-106 and BL-107 are named limits of 2.0.0, target 2.0.1; the Arabic text for "Running check" is good, BL-012 is closed ([PD-195, PD-196](DECISIONS.md)).
- The owner merged pull request 36 and published 2.0.0 on 2026-12-28 ([release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0), [PD-197](DECISIONS.md)).

## Documents and specification

- Document standards and the Page Map standard live in `docs/standards/` as `PROPOSED` ([PD-126](DECISIONS.md), [CR-037](../docs/change-requests/CR-037-standards-first.md)).
- One form of independent review by Codex: the review pack; P21 asks for its coverage list ([PD-173](DECISIONS.md), [CR-047](../docs/change-requests/CR-047-review-pack-p21.md)).
- The sample application: a payment start can be switched off, ending or settling a hold never; five gaps to the specification wait for a change request ([PD-169](DECISIONS.md)).
- Decided for later: the R&D change-request clusters are approved before the build starts ([PD-020](DECISIONS.md)); CR-033 is decided in phase B ([PD-052](DECISIONS.md)).
