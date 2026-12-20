# Setup redesign — change requests and conflict resolutions (SD-2026-12)

Date: 2026-12-17 · Author: agent (builder, Claude Code) · Every item was `PROPOSED` until the owner decision of
2026-12-18 recorded below; protected paths are still applied only by the owner.
Source: `ai/prep/setup-redesign/DESIGN.md` (v3), owner decisions 2026-12-17 (Q10, Context7, Q12 revised, models/styles).

**Owner decision 2026-12-18 (~15:20 Cairo, questions window):** every entry below APPROVED as proposed; CR-SD-04
also resolves CONFLICT-SD-06 with option 2. The agent recorded the decision and applied the edits on 2026-12-18; it
approved nothing itself. Protected paths of CR-SD-05 (`CLAUDE.md`, `.claude/settings*.json`) are denied to agents
(permission deny + `guard-paths`): their exact edits are in `CR-SD-05-owner.patch` for the owner to apply.

**Owner patches (recorded 2026-12-20, PD-029).** All three are applied and stay in this folder as a record. Proof:
`ai/prep/evidence/tidy/removal-list.md`, section D.

| Patch | Applied in commit | Date |
|---|---|---|
| `CR-SD-05-owner.patch` | `bc87329` | 2026-12-18 |
| `CR-SD-09-owner.patch` | `8ef2a10` | 2026-12-18 |
| `CR-SD-09-owner-2.patch` | `8229628` | 2026-12-19 |

| ID | Title | Location | Status |
|---|---|---|---|
| CR-SD-01 | Tooling layout for agent setup in AK-CORE 3.1 | `AK-CORE.md:349-351` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 3.1 (merged with CR-SD-06) |
| CR-SD-02 | Codex interactive use beside the adapters | `AK-CORE.md:2205`, `AK-CORE.md:2282`, `tooling/agents/README.md` "When to use what" | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 23.1, 23.3, `tooling/agents/README.md` |
| CR-SD-03 | Replace PD-002 and PD-004 | `ai/prep/DECISIONS.md:27`, `ai/prep/DECISIONS.md:29` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `ai/prep/DECISIONS.md` (PD-017) |
| CR-SD-04 | `acceptEdits` at user scope vs Part 24.8 | `AK-CORE.md:2467-2474` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 24.8 |
| CR-SD-05 | Exact L1 edits in AK-Core (`CLAUDE.md`, `.claude/`) | `CLAUDE.md:8`, `.claude/settings.json`, `.claude/agents/`, `.claude/skills/`, `.claude/output-styles/` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `.claude/agents/`, `.claude/skills/`, `.claude/output-styles/` (rows 6-8); rows 1-5, 10 APPLIED by the owner (`CR-SD-05-owner.patch`, commit `bc87329`); row 9 partly, rest CONFLICT-SD-07 **Note 2026-12-20 (A2.4):** row 9 is drafted as CR-032. |
| CR-SD-06 | Setup procedure v8: backup script + fresh-only installer, no rollback script | `DESIGN.md` §0, §6; AK-CORE.md 3.1 tooling list (with CR-SD-01) | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 3.1, `DESIGN.md` §0, §6 |
| CR-SD-07 | Daily-report skill and hooks shipped globally from AK-Core (generic) | `DESIGN.md` §2; `tooling/claude/global/skills/daily-report/`; D-13 | APPROVED by owner 2026-12-18 (questions window); APPLIED in `tooling/claude/global/skills/daily-report/`, `tooling/claude/global/settings.baseline.json` (already present; untouched in this pass) |
| CR-SD-08 | Codex skills deferred from the install inventory | `DESIGN.md` §5 `skills/` row | APPROVED by owner 2026-12-18 (questions window): deferral confirmed; APPLIED in `DESIGN.md` §5 |
| CR-SD-09 | Unattended runs between owner gates; global operating model; solo/team modes | `AK-CORE.md` 24.3, 24.8, 26.1; `settings.baseline.json`; `.claude/settings.json`; `tooling/codex/AGENTS.md` | APPROVED by owner 2026-12-18 19:47Z (Q1a, Q2a, Q3a); full text `CR-SD-09-unattended-runs.md` (rev 2, with CONFLICT-SD-10..14); implementation in progress **Note 2026-12-20 (A2.4):** no longer in progress. The current text is revision 4 (owner decisions 2026-12-19): local only, real runs locked. Implemented and merged with pull requests 3 (`d9f3faa`) and 7 (`d7fcd73`). Open: the specification text (CR-033) and the isolation ADR (ADR-0025, proposed; plan A2.7, B5). |
| CONFLICT-SD-01 | Context7: user MCP vs plugin | `AK-CORE.md:2532` vs `AK-CORE-CATALOG.md:729` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE-CATALOG.md` Parts 7, 8 |
| CONFLICT-SD-02 | Context7: stdio pinned package vs HTTP + API key | `AK-CORE.md:2532` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 24.10 |
| CONFLICT-SD-03 | User-scope MCP location | `AK-CORE.md:2502` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 24.9 |
| CONFLICT-SD-04 | GitHub: read-only MCP vs `gh` CLI | `AK-CORE.md:755, 2290, 2359` vs `CLAUDE.md` tool routing | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 6.2, 23.4, 24.x routing block, `AK-CORE-CATALOG.md` Part 8 |
| CONFLICT-SD-05 | `ASSUMPTION` label missing from Part 0.1 | `AK-CORE.md:82` | APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 0.1 |
| CONFLICT-SD-06 | Owner Q10 (`acceptEdits` at user scope) vs Codex review R-12 | `DESIGN.md` §1 Q10 | RESOLVED with owner option 2 (2026-12-18); install uses `--enable-accept-edits` after CR-SD-05 owner patch |
| CONFLICT-SD-07 | CR-SD-05 row 9 has no exact proposed text | `AK-CORE-CATALOG.md` Parts 7, 11 | OPEN (recorded 2026-12-18 by the agent; needs exact rows) **Note 2026-12-20 (A2.4):** exact rows drafted as CR-032, `PROPOSED`; the conflict stays open until the owner decides. |

---

Test status for the tooling these CRs rely on: **VERIFIED (stub age)** — install, backup and rollback were run in temp
homes with stub `age` binaries (no encryption); real `age` is unproven until installed (DESIGN §11 v4,
`ai/prep/evidence/setup-redesign/round3/test-run.log`; status file `ai/prep/evidence/setup-redesign/STATUS.txt`).

## CR-SD-01 — Tooling layout for agent setup in AK-CORE 3.1

- **Location:** `AK-CORE.md:349-351` (Part 3.1 repository tree, `tooling/` block).
- **Current text:**
  ```text
  │   ├── claude/                    # canonical Claude Code setup installed outside the repo: global/ (CLAUDE.md, settings baseline, agents, skills, hooks)
  │   ├── codex/                     # canonical Codex setup: profiles ak-review and ak-task (<name>.config.toml), global AGENTS.md
  │   ├── install-agent-setup.sh     # idempotent, backup-first installer of tooling/claude/ and tooling/codex/ (--dry-run, --with-codex)
  ```
- **Proposed text:**
  ```text
  │   ├── claude/                    # canonical Claude Code setup: global/ (L0, installed to ~/.claude: CLAUDE.md, settings baseline, output style, generic agents/skills/hooks, plugin pins, user MCP) · project/ (L1 canonical copies for .claude/, applied only through an approved CR) · claudeai/ (claude.ai skills)
  │   ├── codex/                     # canonical Codex setup: interactive config.toml, profiles ak-review, ak-task, research (<name>.config.toml), global AGENTS.md, rules/ (execpolicy)
  │   ├── install-agent-setup.sh     # idempotent, backup-first installer of tooling/claude/global and tooling/codex/ (--dry-run, --with-codex, --fresh: encrypted backup, verify, wipe, install, manifest)
  │   ├── rollback-agent-setup.sh    # restores a --fresh backup (verify, decrypt, move current aside, restore)
  ```
  and in the `validators/` line add `check-agent-setup.sh` (AC-01..AC-09 probes).
- **Reason:** owner Q2 (canonical config in AK-Core); the redesign adds `project/`, `rules/`, the rollback script and
  the acceptance-check validator. Records CONFLICT-PREP-008 resolution. `tooling/setup/` from DESIGN v2 is not needed:
  everything fits under existing folders.
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 3.1 (validators line, `claude/`
  and `codex/` lines verbatim). Merged with the later approved CR-SD-06: the `rollback-agent-setup.sh` line became
  `backup-agent-setup.sh`, and the installer line drops `--fresh`/wipe (v8 has no rollback script and no wipe).

## CR-SD-02 — Codex interactive use beside the adapters

- **Location:** `AK-CORE.md:2205` (Part 23.1 table, Codex row, first cell) and `AK-CORE.md:2282` ("Codex is reached
  only through these two adapters"); `tooling/agents/README.md` row "Interactive back-and-forth with Codex".
- **Current text (2205, first cell):** "**Codex CLI via `codex exec`, only through the `tooling/agents/` adapters**"
- **Proposed text (2205, first cell):** "**Codex CLI: reviews and tasks only through the `tooling/agents/` adapters;
  interactive `codex` sessions allowed for the owner**"; append to the second cell: "Interactive mode uses the default
  `~/.codex/config.toml` (workspace-write, on-request approvals, no MCP, execpolicy rules
  `~/.codex/rules/ak-protected.rules`). Interactive output never counts as an independent review or as gate evidence."
- **Current text (2282):** "Codex modes and profiles: Codex is reached only through these two adapters (no direct
  `codex exec`, no MCP registration)."
- **Proposed text (2282):** "Codex modes and profiles: agents reach Codex only through these two adapters (no direct
  `codex exec`, no MCP registration); the owner may also use Codex interactively (23.1), whose output is never review
  evidence."
- **README row:** "Interactive back-and-forth with Codex | owner runs `codex` (interactive default config); not review evidence".
- **Reason:** owner Q15 (Codex also daily interactive). Keeps the review/task isolation that makes Codex an independent reviewer.
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` (23.1 Codex row, 23.3 modes
  paragraph; now lines 2206 and 2283) and `tooling/agents/README.md` (row "Interactive back-and-forth with Codex").

## CR-SD-03 — Replace PD-002 and PD-004

- **Location:** `ai/prep/DECISIONS.md:27` (PD-002) and `ai/prep/DECISIONS.md:29` (PD-004). Records are append-only:
  add a new decision and mark the old ones superseded.
- **Current text (summary, PD-002):** "1a defaultMode `auto` + strong deny rules; … 5a default model `opusplan`;
  6a sandbox stays off, protection via deny rules + guard hooks."
- **Current text (summary, PD-004):** "Codex model TEMPORARY: `gpt-6-luna` for ak-review (effort high) and ak-task
  (effort medium). Owner is on ChatGPT Free …"
- **Proposed text (new row PD-0xx):** "Agent setup SD-2026-12 (owner 2026-12-17): user scope `permissions.defaultMode`
  `acceptEdits` (AK-Core project stays `default` until CR-SD-04); model `opus`, effort `high` per project; sandbox
  enabled with `failIfUnavailable: false` until AC-05 passes; Codex on ChatGPT Pro, models chosen with `/model` after
  re-login and written to `~/.codex/{config,ak-review.config,ak-task.config}.toml`. Supersedes PD-002 items 1a, 5a, 6a
  and PD-004." Mark PD-002 (items 1a, 5a, 6a) and PD-004 "superseded by PD-0xx".
- **Reason:** owner Q5, Q6, Q10, Q11 answers; PD-004 revisit trigger (paid plan) has fired.
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `ai/prep/DECISIONS.md` (new row PD-017;
  PD-002 items 1a, 5a, 6a and PD-004 marked superseded by PD-017).

## CR-SD-04 — `acceptEdits` at user scope vs Part 24.8

- **Location:** `AK-CORE.md:2467-2474` (Part 24.8 table).
- **Current text:**
  ```text
  | Docs, design QA | default (ask on edits outside docs) | — |
  | Backend/frontend build | `acceptEdits` inside worktrees | Bash allowlist |
  ```
- **Proposed text:** add below the table: "User scope (`~/.claude/settings.json`) may set `acceptEdits` as the owner's
  personal default. Every AK-Core-based project pins its phase mode in its committed `.claude/settings.json`
  (`default` for docs, verification and release phases), and project settings override user settings. Edits stay
  inside the workspace: protected paths are guarded by the project `guard-paths` hook and global `Edit(...)` deny rules."
- **Option B:** keep 24.8 unchanged and set user scope to `default` (owner revisits Q10).
- **Reason:** owner Q10 (2026-12-17); Part 24.8 allows `acceptEdits` only inside worktrees. With the project pin,
  AK-Core sessions still start in `default`.
- **Status:** APPROVED by owner 2026-12-18 (questions window; main text, not Option B); APPLIED in `AK-CORE.md` 24.8
  (paragraph below the table). Also resolves CONFLICT-SD-06 (option 2).

## CR-SD-05 — Exact L1 edits in AK-Core

Protected paths (`.claude/hooks/protected-paths.conf`); applied by the owner, or by an agent with the owner present,
after approval. Canonical sources are in `tooling/claude/project/`.

| # | Location | Current text | Proposed text | Reason |
|---|---|---|---|---|
| 1 | `CLAUDE.md:8` | "Use `tooling/agents/run-codex-review.sh` (built in AK-PREP PREP-06). Until it exists there is no approved Codex path (direct `codex exec` is denied); use the `independent-reviewer` subagent and record the pending Codex review in `ai/prep/HANDOFF.md`." | "Use `tooling/agents/run-codex-review.sh` (built in PREP-06; see `tooling/agents/README.md`). Direct `codex exec` is denied. If Codex is unavailable (not logged in, quota), use the `independent-reviewer` subagent and record the pending Codex review in `ai/prep/HANDOFF.md`." | INV-09: adapters exist; line is stale |
| 2 | `.claude/settings.json` | no `effortLevel` | `"effortLevel": "high"` | Q5; user-scope effort is ignored for Opus 5.5 (GAP-SD-02) |
| 3 | `.claude/settings.json` | no `permissions.defaultMode` | `"permissions": {"defaultMode": "default", …existing lists}` | CR-SD-04: project pins its phase mode |
| 4 | `.claude/settings.json` | plugin switches only in uncommitted `.claude/settings.local.json` (`laravel-boost`, `php-lsp`, `data-engineering`, `playwright` = false) | committed `enabledPlugins` from `tooling/claude/project/settings.delta.json`: `typescript-lsp`, `security-guidance`, `code-review` = true (after CATALOG 1.6 inspection and sha record in `tooling/claude/global/plugins.lock.json`); `laravel-boost`, `php-lsp`, `data-engineering`, `playwright` = false; remove the same keys from `.claude/settings.local.json` | INV-08: template copies must inherit plugin scope |
| 5 | `.claude/settings.json` | no `outputStyle` | `"outputStyle": "ak-report"` | Q9 |
| 6 | `.claude/output-styles/ak-report.md` | absent | copy of `tooling/claude/project/output-styles/ak-report.md` | Q9; project copy wins (DESIGN section 4) |
| 7 | `.claude/agents/` | absent (agents only global) | copy `tooling/claude/project/agents/{codex-dispatcher,ds-tech-auditor,ds-design-auditor}.md` | D-13: AK-only agents leave the global layer |
| 8 | `.claude/skills/` | `codex-review`, `codex-task`, `independent-ds-qa` only global | copy `tooling/claude/project/skills/{codex-review,codex-task,independent-ds-qa}/` | D-13 |
| 9 | `AK-CORE-CATALOG.md` Part 7 / 11 | global agents and skills not listed (INV-10); Context7 as plugin | add `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-*`, the five skills, `ak-report`; Context7 per CONFLICT-SD-01; plugin shas and removal commands from `plugins.lock.json` | INV-10, owner Context7 decision |

| 10 | `.claude/settings.json` `permissions.deny` | gate-approval deny lives only in the global baseline | add the entries of `tooling/claude/project/settings.delta.json` `permissions.deny` (gate approval via `ak` / `ak.js`); the global baseline no longer carries them (D-13, review m-11) | AK-specific rule belongs to the project layer |
| 11 | `.codex/rules/ak-project.rules` | DONE in the builder pass, outside this CR (not a protected path): file exists with the gate-approval command and its package-runner variants = `forbidden`; checked by `tooling/codex/rules/tests/test-rules.sh` and AC-07 | no edit needed; listed for reviewers. No global interim `prompt` rule is needed | review m-11; Codex scans `rules/` in the trusted project layer (VERIFIED learn.chatgpt.com/docs/agent-configuration/rules.md 2026-12-17) |

Order: 7, 8, 6, 11 (files) → 1 → 2-5, 10 (one settings edit) → run `.claude/hooks/tests/test-hooks.sh` and
`tooling/validators/check-agent-setup.sh --run-project-hook-tests`. Rollback: `git revert` of the commit.
**Status:** APPROVED by owner 2026-12-18 (questions window). Per row (current text checked first; every row matched):

| # | Result |
|---|---|
| 6, 7, 8 | APPLIED in `.claude/output-styles/ak-report.md`, `.claude/agents/{codex-dispatcher,ds-tech-auditor,ds-design-auditor}.md`, `.claude/skills/{codex-review,codex-task,independent-ds-qa}/` (byte-identical to `tooling/claude/project/`, `diff -r` clean) |
| 11 | no edit needed (as written) |
| 1, 2, 3, 4, 5, 10 | OWNER-APPLY: agent edits of `CLAUDE.md` and `.claude/settings*.json` are denied by the permission deny rules and `guard-paths` (tried 2026-12-18: "denied by your permission settings"); not bypassed. Exact edits in `ai/prep/setup-redesign/CR-SD-05-owner.patch` (`git apply --check` passes). Row 4: the three TRIAL plugins ship `false` as in `settings.delta.json`, because the CR's condition (CATALOG 1.6 inspection and sha in `plugins.lock.json`) is not met (all `PENDING-CATALOG-1.6-INSPECTION`); the installer refuses enabled unpinned plugins |
| 9 | Context7 part APPLIED through CONFLICT-SD-01 (`AK-CORE-CATALOG.md` Parts 7, 8); agent/skill/`ak-report` rows and plugin shas NOT applied: no exact proposed text and shas pending, see CONFLICT-SD-07 |

Verified 2026-12-18 on a scratch copy of the repository with the patch applied: `install-agent-setup.sh --dry-run
--with-codex --enable-accept-edits --home <mktemp>` exit 0, "done (dry run): nothing was changed"; on the live
repository (patch not applied) it refuses: "--enable-accept-edits refused: … must pin defaultMode=default …".

---

## CONFLICT-SD-01 — Context7: user-scope MCP vs plugin

- **Evidence:** `AK-CORE.md:2532` "User-scope (all projects): Context7 via `claude mcp add --transport http …`";
  `AK-CORE-CATALOG.md:729` row `plg-context7` "`context7` | Upstash | MCP + skill | … | TRIAL | user | `/plugin uninstall`".
- **Proposed resolution:** user-scope MCP (owner decision 2026-12-17). CATALOG row `plg-context7` → status
  `REMOVED (replaced by mcp-context7)`, new MCP row `mcp-context7`: `@upstash/context7-mcp@4.9.14`, stdio, user scope,
  removal `claude mcp remove --scope user context7`. Canonical entry: `tooling/claude/global/mcp.user.json`.
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE-CATALOG.md` (Part 7 `plg-context7`,
  Part 8 `mcp-context7`).

## CONFLICT-SD-02 — Context7 transport

- **Evidence:** `AK-CORE.md:2532` prescribes HTTP + `Authorization: Bearer ${CONTEXT7_API_KEY}`; owner decision
  2026-12-17: exact pinned package; Q12 revised forbids secrets in settings env.
- **Proposed resolution:** stdio `npx -y @upstash/context7-mcp@4.9.14` (version VERIFIED with
  `npm view @upstash/context7-mcp version`, 2026-12-17), keyless. If a key becomes necessary, it is read from the OS
  keyring at start by `~/.config/ak-setup/bin/keyring-exec.sh CONTEXT7_API_KEY -- npx …`, never stored in a config.
  Replace the sentence at 2532 with: "User-scope (all projects): Context7 as a stdio MCP server pinned to an exact
  package version (`tooling/claude/global/mcp.user.json`, installed into `~/.claude.json`); an API key, when used,
  comes from the OS keyring at process start."
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 24.10 (User-scope sentence).

## CONFLICT-SD-03 — User-scope MCP location

- **Evidence:** `AK-CORE.md:2502` puts "user-scope MCP servers (Context7)" in `~/.claude/settings.json`; Claude Code
  docs say `~/.claude.json` holds MCP server configurations (code.claude.com/docs/en/settings.md, VERIFIED 2026-12-17).
- **Proposed text (2502, "Holds" cell):** "Personal preferences, default model, personal permission extras" and a new
  row "User | `~/.claude.json` (written by Claude Code; installer merges `mcpServers` only) | User-scope MCP servers (Context7)".
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 24.9 (user/project table).

## CONFLICT-SD-04 — GitHub: read-only MCP vs `gh` CLI

- **Evidence:** `AK-CORE.md:755` (backlog via GitHub MCP), `:2290` and `:2359` (routing "GitHub → GitHub MCP / gh CLI"); project `CLAUDE.md` tool routing uses the `gh` CLI.
- **Proposed resolution:** keep `gh` (own keyring token, already pinned by the OS package, no extra MCP surface); mark
  the GitHub MCP line `DEFERRED (revisit at AK3 with a read-only token)`. Text for 2290 and 2359: route GitHub to `gh` CLI; for 755 append "Deferred: agents use
  the `gh` CLI with the owner's keyring login until AK3 decides otherwise."
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` (6.2 line 755, 23.4 item 1,
  CLAUDE.md template routing block in 24.x) and `AK-CORE-CATALOG.md` Part 8 (`mcp-github` status DEFERRED). The
  24.10 `.mcp.json` example block still lists `github`; no exact text was proposed for it (left unchanged).

## CONFLICT-SD-05 — `ASSUMPTION` label

- **Evidence:** `AK-CORE.md:82` lists `VERIFIED <date> <source>`, `PARTIALLY_VERIFIED`, `UNVERIFIED`, `CONTRADICTORY`;
  global `CLAUDE.md`, `ak-report` and design files use `ASSUMPTION` (CONFLICT-PREP-024).
- **Proposed text (82):** "… `VERIFIED <date> <source>`, `PARTIALLY_VERIFIED`, `UNVERIFIED`, `CONTRADICTORY`,
  `ASSUMPTION` (a stated premise not checked against a source; must name what would verify it)."
- **Status:** APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 0.1 (line 82).

## CONFLICT-SD-06 — `acceptEdits` at user scope vs Codex review R-12

- **Evidence:** owner decision Q10 (2026-12-17) sets `permissions.defaultMode: "acceptEdits"` at user scope. Codex review 1
  R-12 (blocker): the documented install applied it while AK-Core `.claude/settings.json` has no `defaultMode` and CR-SD-04
  is undecided, so the user-scope mode governed AK-Core sessions against Part 24.8.
- **Applied (v5, reversible):** baseline ships `default`; `install-agent-setup.sh --enable-accept-edits` sets `acceptEdits`
  only when the AK-Core project settings pin `defaultMode: "default"` and the gate-approval deny (CR-SD-04/05 applied).
- **Owner options:** (1) keep this opt-in until CR-SD-04 is decided (recommended); (2) approve CR-SD-04 and the project
  delta now, then run with `--enable-accept-edits`; (3) revisit Q10.
- **Status:** RESOLVED by the owner 2026-12-18 (questions window) with option (2): CR-SD-04 and the project delta
  approved; install with `--enable-accept-edits` (DESIGN §6, HANDOFF). The project delta is in
  `CR-SD-05-owner.patch` (owner applies; until then the installer refuses the flag).

## CR-SD-06 — Setup procedure v8 (owner decision after Codex review 4, 2026-12-18)

- Change: replace the backup-wipe-install installer, merge mode and `tooling/rollback-agent-setup.sh` with
  `tooling/backup-agent-setup.sh` (verified encrypted backup; prints move-aside and undo commands, never runs them) and
  a fresh-only `tooling/install-agent-setup.sh` (absent destinations or empty directories only). Undo = printed reverse
  `mv`, or decrypting the archive. DESIGN §6 rewritten.
- Why: four review rounds (22, 29, 15, 18 findings) did not converge on safe automatic deletion and merge.
- Impact: re-running the installer on an installed home is refused; later changes (for example
  `sandbox.failIfUnavailable=true`) are owner edits or a new backup + move-aside + install cycle.
- Status: APPROVED by owner 2026-12-18 (questions window); APPLIED in `AK-CORE.md` 3.1 tooling list (with CR-SD-01)
  and `DESIGN.md` §0, §6 (already v8; §6 install step now names `--enable-accept-edits`).

## CR-SD-07 — Daily-report skill and hooks shipped globally (Q13, Codex review R-81)

- Change: add a generic copy of the owner's daily-report skill under `tooling/claude/global/skills/daily-report/`
  (client and person names removed; `config.json` ships placeholders, owner-edited after install, outside the
  manifest; the machine-specific `scripts/daily-draft.sh` is not shipped, `install-cron.mjs` generates it) and register
  its PostToolUse(Bash) and SessionEnd hooks in `settings.baseline.json`. AC-06 checks the files and registrations.
- Open: the owner sets subject, greeting, area label, sign-off and project labels locally; the cron draft stays an
  owner step.
- Status: APPROVED by owner 2026-12-18 (questions window); APPLIED in `tooling/claude/global/skills/daily-report/` and
  `tooling/claude/global/settings.baseline.json` (implemented earlier; not edited in this pass, another worker owns
  those files).

## CR-SD-08 — Codex skills deferred (Codex review R-81, second part)

- DESIGN §5 lists Codex skills (`ak-default-design-system`, `evidence-capture`) that the inventory does not install.
- Proposal: defer until the Codex skill format and location are verified; the owner confirms the deferral or asks for
  them now. Recorded as deferred, not as approved.
- Status: APPROVED by owner 2026-12-18 (questions window): deferral confirmed; APPLIED in `DESIGN.md` §5 `skills/` row.

## CONFLICT-SD-07 — CR-SD-05 row 9 has no exact proposed text (recorded 2026-12-18 while applying)

- **Location:** `AK-CORE-CATALOG.md` Part 7 (plugin rows) and Part 11.2 (subagents table).
- **Evidence:** row 9 says "add `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-*`, the five skills,
  `ak-report`; … plugin shas and removal commands from `plugins.lock.json`". It gives no row text (11.2 has nine
  columns), does not name "the five skills", and every plugin sha in `tooling/claude/global/plugins.lock.json` is
  still `PENDING-CATALOG-1.6-INSPECTION`. Writing the rows would mean inventing text the owner has not seen.
- **Applied so far:** the Context7 part (CONFLICT-SD-01).
- **Proposed resolution:** the agent drafts the exact rows (from the agent frontmatter in `tooling/claude/project/` and
  `tooling/claude/global/agents/`) as a follow-up CR for the owner; plugin shas follow the CATALOG 1.6 inspection.
- **Status:** OPEN. **Note 2026-12-20 (A2.4):** see the status notes at the end of this file.

---

## Status notes and resolution proposals of 2026-12-20 (plan task A2.4)

Everything in this part is `PROPOSED`. Only the owner decides; the answer codes are in
`ai/prep/evidence/a2/decision-sheet.md`.

| ID | State on 2026-12-20 | Proposal |
|---|---|---|
| CONFLICT-SD-07 | Exact rows drafted from the real files | `docs/change-requests/CR-032-catalog-agent-setup-rows.md`. Plugin shas stay out until their inspection |
| CONFLICT-SD-08 | Open; recorded only in `ai/prep/setup-redesign/HANDOFF.md:237` | Accepted risk with a trigger, below |
| CONFLICT-SD-09 | Open; recorded only in `ai/prep/setup-redesign/HANDOFF.md:240` | Accepted risk with a trigger, below |
| CONFLICT-SD-10 | Open; the first proposal (`allow`) no longer works | Change the specification, not the settings: `docs/change-requests/CR-033-unattended-runs-spec-text.md` |
| CONFLICT-SD-16 | New, found while writing CR-033 | Below |
| CONFLICT-SD-17 | New, found by Codex (A2R-22) | Below |
| CR-SD-09 | Implemented; the lock of revision 4 is active (`tooling/agents/run-unattended.sh:47`) | The specification text is CR-033, for phase B batch 1 |

### CONFLICT-SD-08: the move-aside step takes the Codex program away

- **Evidence.** The Codex program lives in `~/.codex/packages`. `tooling/backup-agent-setup.sh:59` puts the whole `.codex`
  folder into the move-aside commands. `tooling/install-agent-setup.sh:212` then refuses `--with-codex`, because it
  needs the `codex` command. Seen on 2026-12-18.
- **Related (INFERENCE, not tested).** On a new machine where Codex is installed first, `~/.codex` is not empty, and the
  installer accepts only an absent or empty folder (`tooling/install-agent-setup.sh:52-61`).
- **What changed since.** An installed setup is now updated in place with `tooling/update-agent-setup.sh`. No normal
  update needs the move-aside step.
- **Proposed resolution.** Accept the risk until the trigger. A full installation then needs a tested way to bring Codex
  back. None exists today.
- **Known so far.** The idea of 2026-12-18 was to put the `bin` folder of the moved release first in `PATH`. No run with it is
  recorded. It would help one installer run only: it does not restore Codex, and it depends on the moved folder.
- **Effect.** The installer refuses before it writes, but the move has already happened. Until the old setup is put back or
  the installation is finished, the machine has **no working agent setup**.
- **Recovery is complete only when** Codex is back in a permanent place outside the backup folder, and it starts in a new
  terminal with the normal `PATH` while the moved folder is not reachable, and one adapter self-test passes. Not tested.
- **Who and how.** Only the owner restores: one named file or folder at a time, after comparing it with the decrypted file list
  of the backup (`files.sha256.age`), and never over something that exists. **Nobody runs the stored `UNDO.txt`**, because it could have
  been changed; this replaces the undo step in `HANDOFF.md`. Agents never run text from a backup.
- **Revisit trigger.** The next full installation, a second machine or a second developer, whichever is first. Then the
  backup or the installer gets a tested way to keep Codex.

### CONFLICT-SD-09: a Claude session recreates the files that were moved aside

- **Evidence.** Any Claude Code, Desktop or Remote Control session started after the move recreates `~/.claude` and
  `~/.claude.json` (seen 2026-12-18 14:13Z). The installer then refuses (`tooling/install-agent-setup.sh:52-61`). The printed
  text says to close the sessions before the move (`tooling/backup-agent-setup.sh:164`). It does not say to keep them
  closed until the installation is finished.
- **Proposed resolution.** Accept the risk for now, for the same reason: updates run in place. Rule for a full
  installation: run it from a plain terminal, with every Claude app closed from the backup until the installer is done. If
  the two paths came back, move them aside first.
- **Revisit trigger.** The same as CONFLICT-SD-08; the fix then is one sentence in the printed text.
- **Effect.** The installer refuses before it writes, but the old setup is already moved aside. The recreated files are a
  bare default setup without the guards. The owner closes every Claude app and continues under the rules of CONFLICT-SD-08.

### CONFLICT-SD-10: `allow` or `ask` for the Codex review adapter

- **Evidence.** `AK-CORE.md:2379` lists `run-codex-review.sh` under `allow`; `.claude/settings.json:14` has it under `ask`.
  `CR-SD-09-unattended-runs.md` section 5 proposed to follow the specification.
- **Why that proposal no longer works.** The launcher refuses to start when an `allow` rule covers `tooling/agents/`
  (`tooling/agents/run-unattended.sh:127-132`).
- **Proposed resolution.** Keep `ask` and change the specification (CR-033).

### CONFLICT-SD-16: `Write(...)` deny rules for the workflow folder

- **Evidence.** `AK-CORE.md` 24.3 says that `Write(path)` rules never match, and that `ak doctor` fails when a committed
  settings file contains one. `.claude/settings.json` denies `Write(.github/workflows/**)` and the same path with a leading
  slash. The launcher requires the first one (`tooling/agents/run-unattended.sh:125`), and check AC-10 requires one of the
  two (`tooling/validators/check-agent-setup.sh:540`).
- **Effect today.** None. The `Edit(...)` rules and the `guard-paths` hook block direct edits of the folder (not shell writes).
- **Proposed resolution.** Keep the rule of 24.3. Remove the `Write(...)` rules from the settings, the launcher check and
  AC-10 together, and only with a replacement: the launcher and AC-10 then require the `Edit(...)` deny rules, and they send
  one `Write` and one `Edit` call for a workflow file to `guard-paths.sh` and require that both are blocked.
- **Revisit trigger.** The change that unlocks the launcher, or plan task T3.2 (governed settings), whichever is first.
  A change now would make the stored adapter self-test and checks run again for no gain.

### CONFLICT-SD-17: the specification describes a Git control that is not active

- **Evidence.** `AK-CORE.md:2430` (24.3) says that branch protection requires the owner's review on guardrail paths and that CI
  fails a change without an approved change record. GitHub shows for `main`: a pull request is required, 0 approvals, no
  code-owner review, no status checks (`ai/prep/evidence/a2/github-facts.txt`). No workflow exists in the repository.
- **Effect today.** The only control on these paths in Git is the owner's own look before the merge.
- **Why one switch is not enough (INFERENCE).** Agents push with the owner's account, and GitHub does not let an author approve
  their own pull request. A required code-owner review would block every merge until agents have their own identity.
- **Proposed resolution.** Correct the text now (CR-033, block 1): manual control today, planned control with the conditions that make it
  active. Build the control with S1b (S1b.1 to S1b.3, S1b.6) and T4.7.
- **Closes when** a stored check shows every condition of the new text.
