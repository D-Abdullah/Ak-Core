# Setup redesign — handoff (2026-12-17 22:12 Cairo)

## Update 2026-12-18 19:45Z — setup status (thread session)
- Validator (owner terminal, `...193421Z-eSbfs5.txt`): fails=0; AC-05 hardened, live check VERIFIED; AC-09 VERIFIED
  (`ai/prep/evidence/ac05-ac09-live-20261218T1938Z.md`); AC-07 adapter selftest 5/5 PASS (owner terminal 19:43Z,
  `ai/prep/evidence/codex-selftest/`) -> AC-07 VERIFIED.
- Codex review findings F-01..F-06 fixed (e17c7fa); independent review A1-A7 fixed (24ec9c7, 26/26 tests, mutation
  check); CR-SD-09 rev 2 (b10f91f) waits for owner decisions Q1-Q3. Pending: owner's Codex review of 945f3d4..b10f91f.

## Update 2026-12-19 03:35Z — Codex round 6 fixed; main merged; closing PR (resume here)

Codex round 6: 6 findings (1 blocker, 2 major, 3 minor), triage `ai/prep/reviews/triage-CR-SD-09-round6-20261219.md`,
all fixed or recorded. Owner terminal (03:22Z): update tests 35/35 (round 5 code), push to 5a82ba0. PR 3 was merged
~02:28Z, so `origin/main` (5b78a3d) is merged into this branch and STATUS.md updated (D-RD-524). Evidence in session:
test-unattended.sh 121/121.

Owner next (plain terminal, repository root):
1. `bash tooling/tests/test-update-agent-setup.sh 2>&1 | tail -12`
2. `git push`, then open the draft PR from `claude/project-thread-gg6s06` to `main` (owner tool:
   `tooling/agents/open-draft-pr.sh`, or the GitHub page), review and merge it: that closes roadmap step 1.

## Update 2026-12-19 03:15Z — Codex round 5 fixed

Codex round 5: 9 findings (1 blocker, 5 major, 3 minor), triage `ai/prep/reviews/triage-CR-SD-09-round5-20261219.md`.
All fixed or recorded. Evidence in session: test-unattended.sh 121/121, undo smoke test. Adapter unchanged (selftest
still valid). Owner update tests earlier: 31/31 (round 4); now 35 checks.

Owner next (plain terminal, repository root):
1. `bash tooling/tests/test-update-agent-setup.sh 2>&1 | tail -45`
2. `tooling/agents/run-codex-review.sh diff 4a9de1b "CR-SD-09 round 5 fixes"`, then push
3. Step 1 PR: the setup PR (PR 3) was merged by the owner ~02:28Z (coordinator, 03:09Z). The commits after it
   (4a9de1b onward) need a new PR from main, together with the STATUS.md update (decision D-RD-524).

## Update 2026-12-19 02:45Z — Codex round 4 handled; real unattended runs locked

Codex round 4: 10 findings (2 blocker, 5 major, 3 minor), `ai/prep/reviews/codex-review-20261219T021559Z-563276.json`,
triage `ai/prep/reviews/triage-CR-SD-09-round4-20261219.md`. Owner decision: fix the concrete bugs, lock real runs until
an isolation ADR before AK0 (CR-SD-09 4.2b), one last Codex round on the fixes, then close step 1. Fix commit b1c82d8.
Evidence in session: test-unattended.sh 120/120. test-update-agent-setup.sh needs the owner terminal (root-owned zstd).
The review adapter did not change in this round, so the selftest stays valid.

Owner next (plain terminal, repository root):
1. `bash tooling/tests/test-update-agent-setup.sh 2>&1 | tail -40`
2. `tooling/agents/run-codex-review.sh diff 4476859 "CR-SD-09 round 4 fixes and launcher lock"`, then push
3. Step 1 PR: confirm on GitHub whether the setup PR (draft, opened 2026-12-17) is open or already merged; the
   remaining commits then go to that PR or to a new PR from main.

## Update 2026-12-19 02:30Z — Codex round 3 fixed

Done since (owner terminal 2026-12-19 ~02:27Z): update tests 28/28, adapter selftest 5/5 (commit 4476859),
Codex round 4, push. The owner steps below are historical.

Codex round 3: 10 findings (3 blocker, 6 major, 1 minor), `ai/prep/reviews/codex-review-20261219T011024Z-28209.json`,
triage `ai/prep/reviews/triage-CR-SD-09-round3-20261219.md`. Owner chose "harden patterns again" (my recommendation,
isolate by ADR before AK0, is recorded there as the revisit trigger). All ten fixed (d0ad716 + guard regex fix).
Evidence in session: test-unattended.sh 117/117. Not runnable here: test-update-agent-setup.sh (now 29 checks).

Owner next (plain terminal, repository root):
1. `bash tooling/tests/test-update-agent-setup.sh 2>&1 | tail -35`
2. `tooling/agents/selftest/run-selftest.sh && git add ai/prep/evidence/codex-selftest && git commit -m "evidence(setup): adapter selftest after round 3"`
   (run-codex-review.sh changed: transcripts are left out of exports)
3. `tooling/agents/run-codex-review.sh diff 9473451 "CR-SD-09 round 3 fixes"`, then push

## Update 2026-12-19 01:15Z — owner terminal results after round 2 (resume here)

Owner terminal 01:04-01:06Z: update tests 25/25; validator fails=0 (AC-05 hardened, AC-07 PENDING by design, AC-10
MANUAL; `ai/prep/evidence/agent-setup-check-20261219T010407Z-L4xvxL.txt`); adapter selftest 5/5 (commit 66f83d9).
After that: AC-10 text updated to the local-only design (c3a1820). Remaining for step 1: Codex round 3
(`tooling/agents/run-codex-review.sh diff 8229628 "CR-SD-09 round 2 fixes: local-only unattended runs"`), push,
draft PR, owner merge. Live AC-10 run waits for ai/PROGRESS.json (AK0).

## Update 2026-12-19 01:30Z — Codex re-review round 2, local-only runs (resume here)

Owner terminal 00:24Z: patch 2 applied (8229628), update tests 20/20, selftest 5/5, update merged the two baseline
workflow denies, validator fails=4 (cause: helper path `/lib/ak-reap.py`, a bug of mine, fixed in 8dbaa24; in-session
rerun: only AC-05 fails, as expected inside the session sandbox). Codex re-review: 14 findings (3 blocker, 9 major,
2 minor), `ai/prep/reviews/codex-review-20261219T002101Z-3346486.json`, triage in
`ai/prep/reviews/triage-CR-SD-09-round2-20261219.md`. Owner decision: unattended runs are local only (CR 4.2a).

Owner next (plain terminal, repository root):
1. `bash tooling/tests/test-update-agent-setup.sh 2>&1 | tail -30`
2. `tooling/validators/check-agent-setup.sh --with-codex --run-project-hook-tests 2>&1 | grep -E '^AC-|result'`
3. `tooling/agents/selftest/run-selftest.sh` (the stored 5/5, committed b752a7e, hashes three tooling/agents files that
   this round changed; the launcher refuses until it is rerun), then commit `ai/prep/evidence/codex-selftest`
4. `tooling/agents/run-codex-review.sh diff 8229628 "CR-SD-09 round 2 fixes: local-only unattended runs"`, then push

## Update 2026-12-18 21:30Z — review fixes for CR-SD-09 implementation (resume here)

Codex review (11 findings) and an independent review (13 findings, 2 blockers) of 945f3d4..fb06061 are triaged in
`ai/prep/reviews/triage-CR-SD-09-impl-20261218.md`; all blockers and majors fixed in commits 97e7f8f..85fa5f4.
Evidence in session: `test-unattended.sh` 58/58, `test-validator-hardening.sh` 29/29 (`ai/prep/evidence/*-20261218T2130Z.txt`).
Not runnable in the session sandbox (zstd appears non-root-owned): `test-update-agent-setup.sh` (now 20 checks).

Owner steps below: DONE 2026-12-19 00:24Z (owner terminal; patch 2 committed as 8229628, pushed). Kept as history,
not as instructions.
1. `git apply -p1 ai/prep/setup-redesign/CR-SD-09-owner-2.patch && git add .claude tooling/claude/global/settings.baseline.json && git commit -m "chore(setup): apply CR-SD-09 owner patch 2"`
2. `bash tooling/tests/test-update-agent-setup.sh 2>&1 | tail -25`
3. `tooling/agents/selftest/run-selftest.sh` (writes `SUMMARY.txt`; the launcher needs it)
4. `tooling/update-agent-setup.sh` (merges the baseline workflow denies), then the validator
5. `tooling/agents/run-codex-review.sh diff fb06061 "CR-SD-09 review fixes"`, then push

Open: live AC-10 run needs `ai/PROGRESS.json` (AK-PREP has none; the launcher refuses by design until AK0 starts or an
owner-approved AK-PREP exception); `total_cost_usd`/`num_turns` JSON fields and the Codex sandbox grants are ASSUMPTIONS
for that live run. Owner decision: keep or remove raw self-test transcripts (Codex F-11).

## Update 2026-12-18 20:40Z — CR-SD-09 implemented (resume here)

Done (commits b30390f..fb06061, pushed by owner): unattended launcher `tooling/agents/run-unattended.sh` + run-scoped
PermissionRequest hook + `unattended.config.json` (USD 50 / 800 turns); AC-10 in the validator (FAIL when user scope
pins no `defaultMode`: CLI >= 2.1.283 starts interactive sessions in auto, CONFLICT-SD-15); safe update mode
`tooling/update-agent-setup.sh`; operating-model rule in the inventory. Evidence (owner terminal, 20:32Z):
`test-unattended.sh` 31/31 (also run in session), `test-update-agent-setup.sh` 16/16, update `--dry-run` clean
(plan: create `.claude/rules/operating-model.md`; manual review: `disableClaudeAiConnectors`, owner keeps `false`),
owner patch applied, project hook tests 207/207.

Owner next (exact): (1) `git add .claude && git commit -m "chore(setup): apply CR-SD-09 owner patch" && git push`
(patch applied in the working tree, not committed); (2) add `permissions.disableBypassPermissionsMode: "disable"` to
`tooling/claude/global/settings.baseline.json` (agent edit refused by the permission system) and commit;
(3) `tooling/update-agent-setup.sh`; (4) `tooling/validators/check-agent-setup.sh --with-codex --run-project-hook-tests`
-> expect AC-08 PASS, AC-10 MANUAL.

Agent next: independent review + Codex review of 945f3d4..HEAD, PR, first live `run-unattended.sh --dry-run`.

## Owner roadmap (2026-12-18 19:33Z, project chat) — governs the order of all remaining AK-PREP work

AK Default work (1.0.1 fixes and the rest of PREP-07) is **PAUSED** until step 1 is closed. Order:

1. **Agent setup closed** — global and project Claude Code + Codex configuration for three working modes (AI-native,
   owner as senior engineer, team of developers; solo or team): validator `fails=0`, harness `fail=0`, Codex review of
   the fixes, CR-SD-09 (unattended runs between owner gates, global operating model) decided and applied, PR merged.
   State: `ai/prep/setup-redesign/HANDOFF.md`.
2. **AK Default closed completely** (all open findings, 1.0.x release).
3. **Foundational document standards** — best-practice standards, patterns and templates for the raw material of every
   project: BRS, PRD, SRS, TRD (and client file, ADRs).
4. **Page-map prompt standards** — standards for PAGE-MAP prompts of every page (web, dashboard, responsive, guides,
   instructions, design system) plus a master prompt per platform, so every generated HTML page meets the highest
   quality bar.
5. **AK-Core Master Implementation Plan** finalised, then execution of AK-Core (AK0–AK9).

## Update 2026-12-18 ~15:20 Cairo (owner decisions) — supersedes every install command below
- Owner APPROVED all of `CRs.md` as proposed (questions window): CR-SD-01..08, CONFLICT-SD-01..05; CR-SD-04 resolves
  CONFLICT-SD-06 with option 2 (approve CR-SD-04 + project delta, install with `--enable-accept-edits`).
- Applied by the agent (uncommitted): `AK-CORE.md`, `AK-CORE-CATALOG.md`, `ai/prep/DECISIONS.md` (PD-017),
  `tooling/agents/README.md`, `.claude/agents/`, `.claude/skills/`, `.claude/output-styles/`, this folder.
- NOT applied (agent edits denied by permission rules + `guard-paths`): `CLAUDE.md:8`, `.claude/settings.json`,
  `.claude/settings.local.json`. Exact edits: `ai/prep/setup-redesign/CR-SD-05-owner.patch` (checked with
  `git apply --check`). Open: CR-SD-05 row 9 (CATALOG agent/skill rows) recorded as CONFLICT-SD-07 in `CRs.md`.

### Owner sequence (exact; real flags checked with `--help` 2026-12-18)
0. Apply the protected edits (owner terminal, repo root):
   `git apply ai/prep/setup-redesign/CR-SD-05-owner.patch && bash .claude/hooks/tests/test-hooks.sh`
   (expect `hook tests: 205 passed, 0 failed`), then commit on the branch.
1. Close every Claude Code, Claude Desktop and Codex session; install the AppArmor `bwrap` profile (DESIGN §6 step 0).
2. Backup: `tooling/backup-agent-setup.sh --age-identity <usb-mount>/ak-id.txt`
   (the backup script takes the identity; the installer has no `--fresh` and no `--age-identity` in v8).
3. Move aside: `bash ~/backups/ak-setup/<UTC>/MOVE-ASIDE.txt`
4. Install: `tooling/install-agent-setup.sh --with-codex --enable-accept-edits`
   (optional first: the same with `--dry-run`; it refuses `--enable-accept-edits` until step 0 is done).
5. Validator: `tooling/validators/check-agent-setup.sh --with-codex --run-project-hook-tests`
6. Logins: `claude`, `codex` (then `/model` per PD-017), `gh auth login`; then re-run step 5 (AC-07 needs the Codex
   login). Undo at any point: `bash ~/backups/ak-setup/<UTC>/UNDO.txt`.

## Update 2026-12-18 (design v8, after Codex review 4) — supersedes the install command below
- Owner decision: backup script + fresh-only installer; rollback and merge removed (DESIGN §6, CR-SD-06..08).
- Uncommitted on `claude/project-thread-gg6s06` (base d16871a). Harness round10: 143/143 (`ai/prep/evidence/setup-redesign/round10/`).
- Resolution: `CODEX-REVIEW-4-RESOLUTION.md`. Next: commit, Codex review of the v8 diff, owner decides CR-SD-06..08.
- Owner procedure: `tooling/backup-agent-setup.sh --age-identity <usb-mount>/ak-id.txt`, then
  `bash ~/backups/ak-setup/<UTC>/MOVE-ASIDE.txt`, then `tooling/install-agent-setup.sh --with-codex`, then the validator.
  Undo: `bash ~/backups/ak-setup/<UTC>/UNDO.txt`.

## State
- PR 3 (draft): https://github.com/D-Abdullah/Ak-Core/pull/3, branch `claude/project-thread-gg6s06`, HEAD 33352d1 (all work committed and pushed).
- Status: IMPLEMENTED. VERIFIED on temp homes with stub age only (guard 248/0, keyring-exec 35/0, Codex rules 49/0, temp-home flow 89/89).
- Codex review 1 (gpt-6.3-astra xhigh): 22 findings, all fixed (`CODEX-REVIEW-1-RESOLUTION.md`, raw: `ai/reviews/codex-review-20261217T191541Z-1750114.json`).
- Codex re-review was started at 22:05 and interrupted by shutdown: re-run it.
- Only change outside the repo: `~/.codex/ak-review.config.toml` model set to gpt-6.3-astra / xhigh (owner-approved); original at `~/.codex/ak-review.config.toml.bak-20261217`.

## Next (in order)
1. Re-run Codex review:
   `AK_CODEX_TIMEOUT=2400 tooling/agents/run-codex-review.sh diff origin/main "PR 3 re-review after Codex review 1 (R-01..R-22 fixes)"`
2. Fix any findings (writer subagent), re-test, commit, push; repeat until clean.
3. Owner: install `age` and `shellcheck`; decide CR-SD-01..05, CONFLICT-SD-01..06 (`CRs.md`), incl. acceptEdits opt-in (CONFLICT-SD-06).
4. Owner runs install with key on USB:
   `tooling/install-agent-setup.sh --fresh --with-codex --age-identity <usb-mount>/ak-id.txt`
5. Run `tooling/validators/check-agent-setup.sh`; record evidence; then owner merges PR 3.

## Update 2026-12-18 18:20Z — sandbox fixed by owner; hang fixed (commit 61897b0)
- Owner reloaded the bwrap AppArmor profile (step 1 below); sandboxed Bash works. Live AC-05 check from a sandboxed
  session (VERIFIED, this session): write to ~ refused (read-only file system), https://example.com refused (proxy 403);
  `kernel.apparmor_restrict_unprivileged_userns` still 1 (no global weakening).
- Validator run from the sandboxed session: finishes in 38 s (was endless). AC-01/02/03/04/06/08 PASS, AC-07 PENDING
  (adapter selftest), AC-09 MANUAL, AC-05 FAIL only because bwrap cannot nest inside the session sandbox. Evidence:
  `ai/prep/evidence/agent-setup-check-20261218T175140Z-ndIVUs.txt`. Two bugs the old hang had hidden were fixed:
  Codex stderr warning broke the JSON parse (AC-07); `@builtin` plugins counted as foreign (SD-FIX-03, AC-03).
- OWNER-ONLY COMMANDS (status record for the owner; an agent resuming from this file never runs them on its own):
  NOT possible from a sandboxed agent session (owner runs from a plain terminal, every Claude app closed or not):
  harness (needs /var/tmp; in-sandbox run gave 88 environment failures, exit 69 / read-only fs — not results), Codex
  review (writes ~/.codex), push (SSH keys are outside the sandbox), AC-05 bwrap probe. Commands:
  `git push -u origin claude/project-thread-gg6s06`
  `tooling/validators/check-agent-setup.sh --with-codex --run-project-hook-tests`  (expect AC-05 MANUAL)
  `(L="$(mktemp /tmp/ak-harness.XXXXXX.log)"; bash tooling/tests/test-agent-setup.sh > "$L" 2>&1; rc=$?; tail -3 "$L"; echo "log=$L exit=$rc"; exit "$rc")`
  (Codex review 2026-12-18 F-05: the previous `...; tail -3` form returned 0 even when the harness failed.)
  `AK_CODEX_TIMEOUT=1500 tooling/agents/run-codex-review.sh diff 61897b0~1 "validator hang fix SD-FIX-01..03"`
  Then, if AC-05 is MANUAL: set `"failIfUnavailable": true` under `sandbox` in `~/.claude/settings.json` and re-run the
  validator (expect "hardened").

## Update 2026-12-18 15:05Z — validator hang + sandbox breakage (thread session; UNCOMMITTED, Bash unavailable)
- Hang (owner run 14:40Z: AC-01, AC-02 PASS, then no output). Diagnosis from code (not reproduced): AC-03 ran
  `$(timeout 60 claude plugin list 2>&1)`; timeout kills `claude` only, a child it leaves running keeps the pipe open,
  so the command substitution never ends. Fix SD-FIX-01 in `tooling/validators/check-agent-setup.sh`: helper `capped`
  (timeout -k 5, stdin </dev/null, output to a private file, never a pipe) for claude/codex --version, `claude plugin
  list`, bwrap probe, guard tests (300 s), project hook tests (600 s), `codex execpolicy check`. Status: IMPLEMENTED,
  NOT RUN (no shell; `bash -n` and the harness `tooling/tests/test-agent-setup.sh` still to run).
- BLOCKER (new): with the installed sandbox every Claude Code Bash command fails before it starts:
  `apply-seccomp: write /proc/self/setgroups (nested userns is capability-restricted; caller must provide CAP_SYS_ADMIN)`.
  The plain bwrap probe of AC-05 passes anyway, so AC-05 would be a false pass. SD-FIX-02: AC-05 now also reports a
  nested-userns probe (hypothesis, reported not scored). Do NOT set `sandbox.failIfUnavailable=true` until a live
  sandboxed Bash command works.
- SUPERSEDED 2026-12-18 18:20Z (Codex review 2026-12-18 F-06): the owner fixed the sandbox with step 1 only (reload
  of the distribution bwrap AppArmor profile); `kernel.apparmor_restrict_unprivileged_userns` stays 1. Historical
  record, NOT instructions; no agent applies any of it.
  1. (applied by the owner) `/etc/apparmor.d/bwrap` matched the documented profile; `sudo apparmor_parser -r
     /etc/apparmor.d/bwrap` (docs: code.claude.com/docs/en/sandbox-troubleshooting.md, VERIFIED 2026-12-18).
  2. (withdrawn) A separate AppArmor `userns` exception for the `apply-seccomp` helper was considered; rejected because
     the helper path can be user-writable, so the exception could be reused by other code.
  3. (withdrawn) Disabling the host-wide unprivileged user-namespace restriction was considered as a last resort;
     rejected: it weakens every program on the host. Never apply.
- Then: re-run validator (`--with-codex --run-project-hook-tests`), live AC-05 check, owner sets failIfUnavailable,
  Codex review of the validator diff, commit, push to PR 3.

## Update 2026-12-18 14:20Z — owner run after MOVE-ASIDE (thread session)
- Backup re-run refused (identity on vfat USB is 0644; chmod cannot stick; fix: remount with fmask=0177,dmask=0077). No
  new backup is needed: 20261218T135423Z exists and README says verified against 16356 live files.
- MOVE-ASIDE 20261218T135423Z ran: ~/.claude, ~/.claude.json, ~/.config/ak-default, ~/.codex are in moved/.
- Install refused at the Codex check: nothing changed. The keyring-exec npx line is an expected R-33 warning (the entry is
  kept inactive by design; test-agent-setup.sh:220), not an error; no repo change made.
- CONFLICT-SD-08 (new): the Codex CLI lives in ~/.codex/packages (~/.local/bin/codex is a symlink into it), so MOVE-ASIDE
  removes the binary that `--with-codex` requires. Proposed fix: backup/MOVE-ASIDE keeps or re-links ~/.codex/packages,
  or the installer accepts `--codex-bin <path>`. Workaround: put moved/.codex/packages/standalone/releases/0.178.0-*/bin first on PATH.
- CONFLICT-SD-09 (new): any Claude Code/Desktop/RC session started after MOVE-ASIDE recreates ~/.claude and ~/.claude.json
  (observed 14:13Z), which makes the fresh-only installer refuse. Procedure must say: install from a plain terminal with
  every Claude app closed; move the recreated files aside first.
