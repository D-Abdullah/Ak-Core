# Setup redesign — change requests and conflict resolutions (SD-2026-12)

Date: 2026-12-17 · Author: agent (builder, Claude Code) · Every item: status `PROPOSED`. The owner decides; nothing
below is applied to a protected path or to a source-of-truth document.
Source: `ai/prep/setup-redesign/DESIGN.md` (v3), owner decisions 2026-12-17 (Q10, Context7, Q12 revised, models/styles).

| ID | Title | Location | Status |
|---|---|---|---|
| CR-SD-01 | Tooling layout for agent setup in AK-CORE 3.1 | `AK-CORE.md:349-351` | PROPOSED |
| CR-SD-02 | Codex interactive use beside the adapters | `AK-CORE.md:2205`, `AK-CORE.md:2282`, `tooling/agents/README.md` "When to use what" | PROPOSED |
| CR-SD-03 | Replace PD-002 and PD-004 | `ai/prep/DECISIONS.md:27`, `ai/prep/DECISIONS.md:29` | PROPOSED |
| CR-SD-04 | `acceptEdits` at user scope vs Part 24.8 | `AK-CORE.md:2467-2474` | PROPOSED |
| CR-SD-05 | Exact L1 edits in AK-Core (`CLAUDE.md`, `.claude/`) | `CLAUDE.md:8`, `.claude/settings.json`, `.claude/agents/`, `.claude/skills/`, `.claude/output-styles/` | PROPOSED |
| CR-SD-06 | Setup procedure v8: backup script + fresh-only installer, no rollback script | `DESIGN.md` §0, §6; AK-CORE.md 3.1 tooling list (with CR-SD-01) | PROPOSED (owner decision 2026-12-18 recorded; doc edit pending) |
| CR-SD-07 | Daily-report skill and hooks shipped globally from AK-Core (generic) | `DESIGN.md` §2; `tooling/claude/global/skills/daily-report/`; D-13 | PROPOSED |
| CR-SD-08 | Codex skills deferred from the install inventory | `DESIGN.md` §5 `skills/` row | PROPOSED (needs owner confirmation) |
| CONFLICT-SD-01 | Context7: user MCP vs plugin | `AK-CORE.md:2532` vs `AK-CORE-CATALOG.md:729` | PROPOSED resolution |
| CONFLICT-SD-02 | Context7: stdio pinned package vs HTTP + API key | `AK-CORE.md:2532` | PROPOSED resolution |
| CONFLICT-SD-03 | User-scope MCP location | `AK-CORE.md:2502` | PROPOSED resolution |
| CONFLICT-SD-04 | GitHub: read-only MCP vs `gh` CLI | `AK-CORE.md:755, 2290, 2359` vs `CLAUDE.md` tool routing | PROPOSED resolution |
| CONFLICT-SD-05 | `ASSUMPTION` label missing from Part 0.1 | `AK-CORE.md:82` | PROPOSED resolution |
| CONFLICT-SD-06 | Owner Q10 (`acceptEdits` at user scope) vs Codex review R-12 | `DESIGN.md` §1 Q10 | PROPOSED resolution |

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
- **Status:** PROPOSED.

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
- **Status:** PROPOSED.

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
- **Status:** PROPOSED.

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
- **Status:** PROPOSED (recommendation: accept, because the project pin keeps 24.8 behaviour inside AK-Core).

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
**Status:** PROPOSED.

---

## CONFLICT-SD-01 — Context7: user-scope MCP vs plugin

- **Evidence:** `AK-CORE.md:2532` "User-scope (all projects): Context7 via `claude mcp add --transport http …`";
  `AK-CORE-CATALOG.md:729` row `plg-context7` "`context7` | Upstash | MCP + skill | … | TRIAL | user | `/plugin uninstall`".
- **Proposed resolution:** user-scope MCP (owner decision 2026-12-17). CATALOG row `plg-context7` → status
  `REMOVED (replaced by mcp-context7)`, new MCP row `mcp-context7`: `@upstash/context7-mcp@4.9.14`, stdio, user scope,
  removal `claude mcp remove --scope user context7`. Canonical entry: `tooling/claude/global/mcp.user.json`.
- **Status:** PROPOSED.

## CONFLICT-SD-02 — Context7 transport

- **Evidence:** `AK-CORE.md:2532` prescribes HTTP + `Authorization: Bearer ${CONTEXT7_API_KEY}`; owner decision
  2026-12-17: exact pinned package; Q12 revised forbids secrets in settings env.
- **Proposed resolution:** stdio `npx -y @upstash/context7-mcp@4.9.14` (version VERIFIED with
  `npm view @upstash/context7-mcp version`, 2026-12-17), keyless. If a key becomes necessary, it is read from the OS
  keyring at start by `~/.config/ak-setup/bin/keyring-exec.sh CONTEXT7_API_KEY -- npx …`, never stored in a config.
  Replace the sentence at 2532 with: "User-scope (all projects): Context7 as a stdio MCP server pinned to an exact
  package version (`tooling/claude/global/mcp.user.json`, installed into `~/.claude.json`); an API key, when used,
  comes from the OS keyring at process start."
- **Status:** PROPOSED.

## CONFLICT-SD-03 — User-scope MCP location

- **Evidence:** `AK-CORE.md:2502` puts "user-scope MCP servers (Context7)" in `~/.claude/settings.json`; Claude Code
  docs say `~/.claude.json` holds MCP server configurations (code.claude.com/docs/en/settings.md, VERIFIED 2026-12-17).
- **Proposed text (2502, "Holds" cell):** "Personal preferences, default model, personal permission extras" and a new
  row "User | `~/.claude.json` (written by Claude Code; installer merges `mcpServers` only) | User-scope MCP servers (Context7)".
- **Status:** PROPOSED.

## CONFLICT-SD-04 — GitHub: read-only MCP vs `gh` CLI

- **Evidence:** `AK-CORE.md:755` (backlog via GitHub MCP), `:2290` and `:2359` (routing "GitHub → GitHub MCP / gh CLI"); project `CLAUDE.md` tool routing uses the `gh` CLI.
- **Proposed resolution:** keep `gh` (own keyring token, already pinned by the OS package, no extra MCP surface); mark
  the GitHub MCP line `DEFERRED (revisit at AK3 with a read-only token)`. Text for 2290 and 2359: route GitHub to `gh` CLI; for 755 append "Deferred: agents use
  the `gh` CLI with the owner's keyring login until AK3 decides otherwise."
- **Status:** PROPOSED.

## CONFLICT-SD-05 — `ASSUMPTION` label

- **Evidence:** `AK-CORE.md:82` lists `VERIFIED <date> <source>`, `PARTIALLY_VERIFIED`, `UNVERIFIED`, `CONTRADICTORY`;
  global `CLAUDE.md`, `ak-report` and design files use `ASSUMPTION` (CONFLICT-PREP-024).
- **Proposed text (82):** "… `VERIFIED <date> <source>`, `PARTIALLY_VERIFIED`, `UNVERIFIED`, `CONTRADICTORY`,
  `ASSUMPTION` (a stated premise not checked against a source; must name what would verify it)."
- **Status:** PROPOSED.

## CONFLICT-SD-06 — `acceptEdits` at user scope vs Codex review R-12

- **Evidence:** owner decision Q10 (2026-12-17) sets `permissions.defaultMode: "acceptEdits"` at user scope. Codex review 1
  R-12 (blocker): the documented install applied it while AK-Core `.claude/settings.json` has no `defaultMode` and CR-SD-04
  is undecided, so the user-scope mode governed AK-Core sessions against Part 24.8.
- **Applied (v5, reversible):** baseline ships `default`; `install-agent-setup.sh --enable-accept-edits` sets `acceptEdits`
  only when the AK-Core project settings pin `defaultMode: "default"` and the gate-approval deny (CR-SD-04/05 applied).
- **Owner options:** (1) keep this opt-in until CR-SD-04 is decided (recommended); (2) approve CR-SD-04 and the project
  delta now, then run with `--enable-accept-edits`; (3) revisit Q10.
- **Status:** PROPOSED.

## CR-SD-06 — Setup procedure v8 (owner decision after Codex review 4, 2026-12-18)

- Change: replace the backup-wipe-install installer, merge mode and `tooling/rollback-agent-setup.sh` with
  `tooling/backup-agent-setup.sh` (verified encrypted backup; prints move-aside and undo commands, never runs them) and
  a fresh-only `tooling/install-agent-setup.sh` (absent destinations or empty directories only). Undo = printed reverse
  `mv`, or decrypting the archive. DESIGN §6 rewritten.
- Why: four review rounds (22, 29, 15, 18 findings) did not converge on safe automatic deletion and merge.
- Impact: re-running the installer on an installed home is refused; later changes (for example
  `sandbox.failIfUnavailable=true`) are owner edits or a new backup + move-aside + install cycle.

## CR-SD-07 — Daily-report skill and hooks shipped globally (Q13, Codex review R-81)

- Change: add a generic copy of the owner's daily-report skill under `tooling/claude/global/skills/daily-report/`
  (client and person names removed; `config.json` ships placeholders, owner-edited after install, outside the
  manifest; the machine-specific `scripts/daily-draft.sh` is not shipped, `install-cron.mjs` generates it) and register
  its PostToolUse(Bash) and SessionEnd hooks in `settings.baseline.json`. AC-06 checks the files and registrations.
- Open: the owner sets subject, greeting, area label, sign-off and project labels locally; the cron draft stays an
  owner step.

## CR-SD-08 — Codex skills deferred (Codex review R-81, second part)

- DESIGN §5 lists Codex skills (`ak-default-design-system`, `evidence-capture`) that the inventory does not install.
- Proposal: defer until the Codex skill format and location are verified; the owner confirms the deferral or asks for
  them now. Recorded as deferred, not as approved.
