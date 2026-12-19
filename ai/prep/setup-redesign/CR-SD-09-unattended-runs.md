# CR-SD-09 — Unattended runs between owner gates (operating model for Claude Code and Codex)

| Field | Value |
|---|---|
| ID | CR-SD-09 |
| Status | Rev 4 (4.2b): real unattended runs LOCKED until an isolation ADR before AK0, owner decision 2026-12-19 ~02:35Z. Rev 3 (4.2a): local-only unattended runs, owner decision 2026-12-19 00:30Z. APPROVED by owner 2026-12-18 19:47Z (rev 2), answers Q1 (a), Q2 (a), Q3 (a) as recommended (owner, thread: "done ... continue with your best recommendations", reply to the Q1-Q3 message). Implementation IN PROGRESS; protected files stay owner-apply. Nothing is applied until the owner approves; protected files (`CLAUDE.md`, `.claude/settings*.json`, `AK-CORE.md` normative parts) stay owner-apply |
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
| Agents never approve gates; owner-only signed records | AGENTS.md rule 4; AK-CORE.md 2.3, 26.1 | Autonomy runs **up to** the next owner gate, files a pending request with the phase summary (2.4), and stops |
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

**Which gates stop an unattended run (rev 2, review B5):**

| Gate kind | Examples (AK-CORE.md 26.1) | Unattended run |
|---|---|---|
| Owner gate | DOCS-REVIEW, BOOTSTRAP, BACKEND-REVIEWED, DESIGN-APPROVED, FRONTEND-REVIEWED, FULL-VERIFICATION, PRODUCTION-APPROVED, MARKET-COMPLIANCE | **Stops.** Writes the 2.4 phase summary and the pending gate request |
| Automated gate | DATA-FREEZE (+2 independent reviews), API-CONTRACT, BACKEND-VERIFIED, PAGE-MAP, DESIGN-QA, INTEGRATION | Passes only with green evidence and every required review stored; otherwise stops as a blocker |
| Gate with an external sign-off | STAGING-VERIFIED (UAT), DESIGN-APPROVED (client sign-off, 4.5) | **Stops** |

So owner intent item 2 is several runs, not one: the run stops at BOOTSTRAP and again at BACKEND-REVIEWED.

### 4.2 Unattended launcher `tooling/agents/run-unattended.sh` (new, PLANNED)

- Preconditions (refuse otherwise): validator `fails=0` within the last 24 h; AC-05 hardened; clean git tree on an
  `agent/claude/<task>` branch; current stage is not waiting on a gate; `ai/PROGRESS.json` present.
- Runs `claude -p "<MP-ORCH resume: continue until the next gate, a blocker or the budget>" --permission-mode auto
  --permission-prompts none --max-turns <N> --max-budget-usd <B>` (N, B in a pinned config; owner sets the values).
- **Run-scoped grants (rev 2, review B1):** the extra permissions an unattended run needs (Codex adapters, push to the
  run's own `agent/claude/<task>` branch, `gh pr create --draft`) are passed by the launcher for that run only
  (`--allowedTools` or a `--settings` overlay; exact flag behaviour is an ASSUMPTION verified by AC-10). The committed
  `.claude/settings.json` keeps them under `ask`, so interactive sessions are unchanged.
- Stop conditions: owner gate reached (writes the phase summary + pending gate request), blocker, budget, three
  consecutive failures of the same check — always writes `ai/HANDOFF.md`.
- Context checkpoint (rev 2, review B7): `/context` and `/ak` do not exist under `-p`; when the run reports the
  checkpoint (AK-CORE.md:2558), it writes `ai/HANDOFF.md` and exits with a dedicated code; the launcher starts a fresh
  `claude -p` from the handoff, up to the budget.
- Questions that arise during the run: recorded in `ai/OPEN-QUESTIONS.md` with a recommended option; work continues
  on items that do not depend on the answer; if everything depends on it, the run stops.
- On exit: daily-report entry (CR-SD-07 skill, local file) and a local desktop notification. No message leaves the
  machine; nothing secret is written (rev 2, review B7).

### 4.2a Rev 3 (owner decision 2026-12-19 00:30Z, question window): unattended runs are local only

Trigger: Codex re-review `ai/prep/reviews/codex-review-20261219T002101Z-3346486.json` (3 blockers, all in the push and
PR grant). In auto mode many commands run without a permission prompt, so a PermissionRequest hook cannot guarantee
that every push or PR passes its checks (re-review F-02). The owner chose option 1 of 3 (recommended): unattended runs
commit to their `agent/claude/<task>` branch and never push, open pull requests or write to GitHub; the owner reviews
the branch and publishes it (`tooling/agents/open-draft-pr.sh` stays as an owner tool). This replaces the rev 2 push
grant in 4.2. Changes:

- `tooling/agents/unattended-guard.sh` (new): run-scoped PreToolUse hook on every tool call; blocks push, `git remote`,
  `git config`, `git -c`, `gh`, the draft-PR wrapper, curl, wget, ssh-family tools, eval/base64/`sh -c` indirection and
  GitHub/GitLab MCP tools. Defence in depth: a script the run writes and executes is not inspected.
- Launcher backstop: exactly one remote (origin) with one URL and no push/URL rewriting; the digest of origin's refs and
  of the local remote configuration is taken at launch and compared after every invocation (exit 4, REMOTE_CHANGED).
- Approver: only the Codex review adapter, byte-compared (cmp) with copies extracted from the launch commit.
- Gate state re-checked before every invocation; akBuild must be AK0..AK9 with stageStatus not_started, in_progress or
  needs_revision; workflow needs `state` and an explicit `pendingApproval: null`.
- Strict continuation: exit 0, parseable result, last line exactly `AK-RUN-STATUS: ...`; every exhausted limit exits 4.
- Residual risks: a team member pushing to origin during a run also stops it (REMOTE_CHANGED, a safe false positive);
  the JSON field names `total_cost_usd`/`num_turns` and the Codex sandbox grants stay ASSUMPTIONS until the live AC-10
  run.

### 4.2b Rev 4 (owner decision 2026-12-19 ~02:35Z, question window): real runs locked until an isolation ADR

Trigger: Codex rounds 2-4 (14, 10 and 10 findings). Each round found a new way past the PreToolUse guard (path-invoked
tools, then shell wildcards and quoted directories with spaces): matching command text is defence in depth, not a
security boundary. The owner chose "fix the 8 concrete bugs, lock the launcher, close step 1" over another hardening
round or removing the mode. Changes:

- `run-unattended.sh` refuses every real run (exit 3) as its first check, before any other step (moved there in Codex
  round 5 F-06); `--dry-run` still checks every precondition. The
  guard, approver and launcher stay in the repository as reviewed, tested building blocks.
- Unlock conditions (all required; Codex round 5 F-05):
  1. an ADR, before AK0, chooses the isolated environment (for example a separate OS user or a container);
  2. the launcher ENFORCES that environment at start and refuses otherwise: it runs as a user other than the owner,
     no GitHub/GitLab credential is reachable (no `gh`/`glab` login, no git credential helper or stored credentials, no
     SSH agent socket, no readable SSH keys), and the owner's home is not writable;
  3. tests execute those refusals (one per check) and a live run records evidence that publication fails from inside
     the environment;
  4. an independent review (Codex) of the unlock change, and the owner's approval of it.
  Removing the lock without 2-4 is not an unlock. Until then the round-4 guard findings (wildcards, quoted directories) stay open by design and
  are recorded in `ai/prep/reviews/triage-CR-SD-09-round4-20261219.md`.
- The update/undo journal moved to format 2 (header, entry before the write, `ok` after it); undo acts only on
  confirmed entries and still reads legacy journals.

### 4.3 Settings deltas (owner-apply)

| File | Change | Why |
|---|---|---|
| `.claude/settings.json` | **No ask→allow change** (rev 2, review B1). `run-codex-review.sh` may move to `allow` to match AK-CORE.md 24.3 (CONFLICT-SD-10); everything else is run-scoped (4.2) | A committed `allow` applies to every interactive session too |
| `.claude/settings.json` + `settings.baseline.json` | Deny `Edit(.github/workflows/**)` and `Write(.github/workflows/**)` for agents (rev 2, review B2) | A pushed agent branch must not carry agent-written CI that runs with repository secrets |
| `.claude/hooks/guard-bash.sh:75` (project guard) | Main-push regex `[[:space:]](main\|master\|HEAD)$` → `[[:space:]/+](main\|master\|HEAD)$`, plus hook test `git push origin refs/heads/main` (rev 2, review B4) | VERIFIED 2026-12-18: the project guard lets `git push origin refs/heads/main` through (exit 0); the global guard blocks it (exit 2), so the live setup is covered, the project copy is not |
| `settings.baseline.json` (user) sandbox | Run-scoped only, via the launcher overlay: write access to the Codex state directory and the Codex API host in `allowedDomains` (exact paths and host: ASSUMPTION, verified live by AC-10) (rev 2, review B3) | Today Codex adapters cannot run inside the Claude sandbox (HANDOFF 18:20Z: writes `~/.codex`) |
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

DESIGN-APPROVED (owner, mandatory) gains a required input in **product repositories**: a reference to the client's
sign-off on the HTML designs (identifier, date, sha256 of the signed artifact), never the client document or personal
data itself; storage and retention follow the project's data classification (AK-CORE.md 19.8). In AK-Core's own sandbox
there is no client: the owner signs (as for 26.1 STAGING-VERIFIED) (rev 2, review B6). Publishing the designs for the client is an owner action
(AK-CORE.md 19.8, "publish"). Note: the design track already starts at DATA_FROZEN, in parallel with the backend, so
it can finish before BACKEND_REVIEWED; FRONTEND_PLAN still needs both.

### 4.6 Validator AC-10 (new)

Checks the launcher preconditions, the `disableBypassPermissionsMode` floor, the adapter `allow` entries and that no
settings file sets `auto`, `bypassPermissions` or `dontAsk` as a default. Rev 2 (review B2, B3): also checks that
`.github/workflows/**` edits are denied, that `main` is protected by a GitHub ruleset and that workflows triggered by
`agent/*` pushes get no secrets; and runs one live headless adapter call (`claude -p ... --permission-mode auto
--permission-prompts none` invoking `run-codex-review.sh` on a fixture) that must produce a schema-valid review. Live
check (MANUAL): Desktop picker `auto` in AK-Core starts in auto (resolves the ASSUMPTION in section 3).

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
| CONFLICT-SD-13 | `ai/prep/setup-redesign/HANDOFF.md:25-30`, `ai/prep/PROBLEM-REGISTER.md:65` vs `.claude/settings.json` | Files call the CR-SD-05 owner patch pending; the settings already contain it (commit bc87329) | Update the two status lines (documentation fix) |

| CONFLICT-SD-14 | Global rule "ask before pushing" (`tooling/claude/global/CLAUDE.md`, Safety) vs 4.2 run-scoped push | An unattended run pushes its own `agent/claude/<task>` branch without asking | Amend the global rule: "ask before pushing, except a run the owner started with `run-unattended.sh` pushing its own agent branch" |
| CONFLICT-SD-15 | Built-in starting mode is `auto` for interactive terminal and VS Code sessions since CLI 2.1.283 (VERIFIED, code.claude.com/docs/en/permission-modes, read 2026-12-18; the page also names 2.1.228/2.1.233, unreconciled) vs CR-SD-05 and 4.1 "auto only by explicit owner action" | A home whose settings set no `defaultMode` starts every session in auto; the VS Code extension ignores project `defaultMode`, so AK-Core in VS Code starts in the user-scope mode (`acceptEdits` here), not the project pin `default` | Keep the user-scope pin (`acceptEdits`, owner decision) and the project pin; AC-10 now FAILs when the user scope sets no `defaultMode`. Do not set `disableAutoMode` (it would also remove the per-run `--permission-mode auto`; ASSUMPTION, verify before relying on it). VS Code: AK-Core gates still hold through deny rules and hooks, which apply in every mode |

## 6. Questions for the owner

1. Approve CR-SD-09 as written? **(a) approve (recommended)** · (b) approve without the global part (4.4) · (c) reject
2. Default mode at user scope (affects every non-AK-Core project): **(a) keep `acceptEdits`, auto only per run
   (recommended)** · (b) `auto` as the user-scope default (AK-Core stays pinned to `default`)
3. Unattended budget per run: **(a) owner sets `--max-budget-usd` and `--max-turns` in the launcher config
   (recommended)** · (b) no budget cap, stop only at gates and blockers

## 7. Change summary

Added: this CR (CR-SD-09), CONFLICT-SD-10..14. Rev 2 changed: 4.2 run-scoped grants, gate table, headless
checkpoint, local-only notification; 4.3 no committed ask→allow, workflow-edit deny, project guard fix, run-scoped
sandbox access; 4.5 reference-only client sign-off; 4.6 AC-10 live adapter call and CI-secret checks. Nothing applied.
