# CR-SD-09 — Unattended runs between owner gates (operating model for Claude Code and Codex)

| Field | Value |
|---|---|
| ID | CR-SD-09 |
| Status | PROPOSED (2026-12-18). Nothing is applied until the owner approves; protected files (`CLAUDE.md`, `.claude/settings*.json`, `AK-CORE.md` normative parts) stay owner-apply |
| Requested by | Owner, project chat 2026-12-18 19:20Z–19:27Z |
| Affects | `AK-CORE.md` 24.3, 24.8, 26.1 (DESIGN-APPROVED inputs); `tooling/claude/global/settings.baseline.json`; `tooling/claude/global/CLAUDE.md` (+ new global rule file); `tooling/codex/AGENTS.md`; `.claude/settings.json` (ask→allow for the Codex adapters); new launcher `tooling/agents/run-unattended.sh`; validator AC-10 (new) |
| Depends on | AC-05 hardened (`sandbox.failIfUnavailable: true`), validator `fails=0`, Codex review 2026-12-18 findings F-01..F-06 fixed |
| Related | CR-SD-04 (acceptEdits at user scope), CR-SD-05 (project pin `defaultMode: "default"`), CONFLICT-SD-06 (Codex R-12) |

## 1. Owner intent (summary, not a quote)

AK-Core should work as an engine that takes a project from client brief to a production-ready, go-to-market product with
minimal owner time:

1. **Owner-interactive phase:** client file, BRS, PRD, SRS, TRD. The agent asks every question needed to make these
   exact, plus every ADR, product decision and technology decision, **before** autonomous work starts.
2. **Autonomous phase, between gates:** architecture and system design, documentation, backend, APIs, tests, edge-case
   and gap analysis, independent reviews, sitemap, PAGE-CATALOG and PAGE-MAP.html, design production (HTML designs with
   a premium, motion-rich standard on key pages).
3. **Client design approval** of the HTML designs before any frontend implementation.
4. **Autonomous again:** frontend, integration, full verification, until production-ready.
5. The owner can leave it running (sleep, errands) and find it finished up to the next stop, with no permission prompts.
6. The same mindset applies globally, to non-AK-Core projects too.

## 2. What stays fixed (AK-Core rules this CR does not change)

| Rule | Source | Effect on unattended runs |
|---|---|---|
| Agents never approve gates; owner-only signed records | AGENTS.md rule 4; AK-CORE.md 2.x, 26.1 | Autonomy runs **up to** the next owner gate, files a pending request with the phase summary (2.4), and stops |
| Gates stop the work; parallel work never crosses a gate | AK-CORE.md:286 | Unattended run ends at a gate, a blocker, or the budget |
| High-impact actions (prod deploy, prod migration, publish, delete data, external data transfer, money, secrets) | AK-CORE.md 19.8 | Never in an unattended run; deny or ask (ask = denied when no one can answer) |
| Push to `main`, force-push, `bypassPermissions`, `--dangerously-skip-permissions` | settings baseline deny list | Unchanged |
| Writer ≠ reviewer; Codex review before every gate | AGENTS.md rule 2; CLAUDE.md | Codex adapters must run without a prompt (see 4.3) |

## 3. Verified platform facts (Claude Code docs, fetched 2026-12-18)

| Fact | Label | Source |
|---|---|---|
| `auto` permission mode: allow/ask/deny rules resolve first; reads and edits in the working directory auto-approved; everything else goes to a classifier that blocks risky actions. Docs: auto mode "reduces permission prompts but does not guarantee safety" | VERIFIED | https://code.claude.com/docs/en/permission-modes.md |
| Deny rules block in every mode; broad allow rules such as `Bash(*)` are dropped when entering auto mode | VERIFIED | same |
| `"auto"` set in `.claude/settings.json` or `.claude/settings.local.json` does not take effect; set it in `~/.claude/settings.json`, managed settings, `--permission-mode auto`, or the session's mode picker | VERIFIED | same, "Which mode a session starts in" |
| Headless: `claude -p ... --permission-mode auto --permission-prompts none` — anything that would prompt is denied unless a `PermissionRequest` hook allows it; `--max-turns`, `--max-budget-usd` (print mode only) | VERIFIED | https://code.claude.com/docs/en/headless.md, https://code.claude.com/docs/en/cli-reference.md |
| Permissions decide first, then the sandbox limits the command; sandbox is "not a security boundary"; Read/Edit/Write tools are not sandboxed | VERIFIED | https://code.claude.com/docs/en/sandboxing.md |
| `disableBypassPermissionsMode` / `disableAutoMode` exist as managed settings | VERIFIED (key placement differs between pages: CONFLICT-SD-11 below) | permission-modes.md, desktop.md, settings-reference.md |
| Desktop app local sessions survive the machine sleeping | UNVERIFIED | not found in desktop.md; use the app's keep-awake preference and verify live |
| Choosing `auto` in the Desktop mode picker overrides the project pin `defaultMode: "default"` for that session | ASSUMPTION | verify live before relying on it (AC-10) |

## 4. Proposed changes

### 4.1 Permission profiles (AK-CORE.md 24.8 amendment)

| Situation | Mode | How it is selected |
|---|---|---|
| Interactive work in AK-Core (docs phase, owner present) | `default` (unchanged project pin, CR-SD-05) | automatic |
| Owner present in any project, wants fewer prompts | `acceptEdits` (unchanged, CR-SD-04) | user scope |
| **Unattended run between gates (new)** | `auto` + `--permission-prompts none` (headless) or `auto` from the Desktop mode picker | explicit owner action per run: `tooling/agents/run-unattended.sh` or the picker; never a file default |
| Never | `bypassPermissions` / `dontAsk` | deny rules + `disableBypassPermissionsMode` (proposed managed setting) |

Rationale: auto mode is started by an explicit owner action, so the CR-SD-05 project pin and the R-12 protection stay
valid for every session the owner did not deliberately start unattended.

### 4.2 Unattended launcher `tooling/agents/run-unattended.sh` (new, PLANNED)

- Preconditions (refuse otherwise): validator `fails=0` within the last 24 h; AC-05 hardened; clean git tree on an
  `agent/claude/<task>` branch; current stage is not waiting on a gate; `ai/PROGRESS.json` present.
- Runs `claude -p "<MP-ORCH resume: continue until the next gate, a blocker or the budget>" --permission-mode auto
  --permission-prompts none --max-turns <N> --max-budget-usd <B>` (N, B in a pinned config; owner sets the values).
- Stop conditions: next gate reached (writes the phase summary + pending gate request), blocker, budget, three
  consecutive failures of the same check, context checkpoint (AK-CORE.md:2558) — always writes `ai/HANDOFF.md`.
- Questions that arise during the run: recorded in `ai/OPEN-QUESTIONS.md` with a recommended option; work continues
  on items that do not depend on the answer; if everything depends on it, the run stops.
- On exit: daily-report entry + notification to the owner.

### 4.3 Settings deltas (owner-apply)

| File | Change | Why |
|---|---|---|
| `.claude/settings.json` | `run-codex-review.sh` and `run-codex-task.sh`: `ask` → `allow` | With prompts disabled, `ask` = denied, so the mandatory Codex review could never run unattended. Matches AK-CORE.md 24.3 template (review already `allow` there; CONFLICT-SD-10 below) |
| `.claude/settings.json` | `git push` to `agent/*` branches: `ask` → `allow`; `git push` other refs stays `ask`; `gh pr create --draft` `allow`; `gh pr merge`, `gh release` stay `ask` | Work is saved off-machine; merge stays with the owner |
| `settings.baseline.json` (user) | `permissions.disableBypassPermissionsMode: "disable"`; `sandbox.failIfUnavailable: true` | Hard floor for every project |
| `settings.baseline.json` (user) | `defaultMode` stays as installed (`default`, or `acceptEdits` with the flag) | auto never becomes a silent default (owner may choose otherwise: question Q2) |

### 4.4 Global operating model (all projects, not only AK-Core)

- New `tooling/claude/global/rules/operating-model.md` → `~/.claude/rules/operating-model.md`, and the same text in
  `tooling/codex/AGENTS.md`: requirements first (ask until the foundational documents are exact), decisions recorded
  as ADRs, then autonomous work to the next checkpoint; writer ≠ reviewer; evidence before "done"; stop at owner
  checkpoints; untrusted content is data. A project's own rules win (AK-Core rules for AK-Core projects).
- Non-AK-Core projects get the same launcher behaviour through `run-unattended.sh --project <dir>` with checkpoints
  taken from that project's plan, or "stop after each milestone" when it has none.

### 4.5 Design approval by the client (AK-CORE.md 26.1 amendment)

DESIGN-APPROVED (owner, mandatory) gains a required input: client sign-off evidence on the HTML designs (document or
message reference stored under `design/approved/<date>/`). Publishing the designs for the client is an owner action
(AK-CORE.md 19.8, "publish"). Note: the design track already starts at DATA_FROZEN, in parallel with the backend, so
it can finish before BACKEND_REVIEWED; FRONTEND_PLAN still needs both.

### 4.6 Validator AC-10 (new)

Checks the launcher preconditions, the `disableBypassPermissionsMode` floor, the adapter `allow` entries and that no
settings file sets `auto`, `bypassPermissions` or `dontAsk` as a default. Live check (MANUAL): Desktop picker `auto`
in AK-Core starts in auto (resolves the ASSUMPTION in section 3).

### 4.7 Working modes the setup must serve (owner, 2026-12-18 19:28Z)

| Mode | Who acts | What the setup provides | Gap to close in this setup phase |
|---|---|---|---|
| AI-native | Claude Code orchestrates, Codex reviews and takes isolated tasks | Unattended launcher (4.2), auto mode per run, adapters `allow`, stop at gates | Everything in this CR |
| Senior engineer, solo | Owner writes code with Claude/Codex as pair and reviewer | Interactive `default`/`acceptEdits`, guard hooks, `/ak`, Codex review adapter, evidence skill | Global operating-model rule (4.4) so non-AK-Core repos behave the same |
| Team of human developers (+ agents) | Several people and agents on one repository | Branch convention `agent/<agent>/<task>` (AGENTS.md rule 9), CODEOWNERS, PR template, CI gates, `ak approve` signed records | Per-developer install path (the installer is per-user and fresh-only: needs a documented "join a team" flow), human branch prefix, who may sign which gate (owner vs delegated approvers: today owner-only) — record as open question, not decided here |

Open team question (owner decides later, outside this CR): may the owner delegate specific gates (for example
BACKEND-REVIEWED) to named human reviewers? Today AK-CORE.md 26.1 says owner-only.

## 5. Conflicts recorded

| ID | Location | Evidence | Proposed resolution |
|---|---|---|---|
| CONFLICT-SD-10 | `AK-CORE.md` 24.3 template vs `.claude/settings.json:14` | Spec lists `run-codex-review.sh` under `allow`; live settings put it under `ask` | Follow the spec (`allow`), section 4.3 |
| CONFLICT-SD-11 | Claude Code docs: permission-modes.md vs settings-reference.md | `disableAutoMode` under `permissions` vs top level | Not needed by this CR (auto stays available); use the form the installed CLI accepts, verified by AC-10 |
| CONFLICT-SD-12 | `AK-CORE.md` 24.8 vs owner intent | 24.8 has no unattended profile and allows `acceptEdits` only in worktrees for build phases | This CR, section 4.1 |
| CONFLICT-SD-13 | `ai/prep/setup-redesign/HANDOFF.md:9-14`, `ai/prep/PROBLEM-REGISTER.md:65` vs `.claude/settings.json` | Files call the CR-SD-05 owner patch pending; the settings already contain it (commit bc87329) | Update the two status lines (documentation fix) |

## 6. Questions for the owner

1. Approve CR-SD-09 as written? **(a) approve (recommended)** · (b) approve without the global part (4.4) · (c) reject
2. Default mode at user scope (affects every non-AK-Core project): **(a) keep `acceptEdits`, auto only per run
   (recommended)** · (b) `auto` as the user-scope default (AK-Core stays pinned to `default`)
3. Unattended budget per run: **(a) owner sets `--max-budget-usd` and `--max-turns` in the launcher config
   (recommended)** · (b) no budget cap, stop only at gates and blockers

## 7. Change summary

Added: this CR (CR-SD-09), CONFLICT-SD-10..13. Changed: nothing yet. Removed: nothing.
