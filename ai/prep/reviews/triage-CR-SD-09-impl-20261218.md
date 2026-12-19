# Triage — CR-SD-09 implementation reviews (2026-12-18)

Inputs: Codex review `codex-review-20261218T204608Z-2314931.json` (diff 945f3d4..fb06061; 2 blocker, 8 major, 1 minor)
and the independent reviewer (fresh context; 2 blocker, 4 major, 7 minor). Writer: Claude Code (thread session).

| ID | Sev | Decision | Change (commit) | Verification |
|---|---|---|---|---|
| Codex F-01 | blocker | Accepted | Launcher refuses without `ai/PROGRESS.json`, on `workflow.pendingApproval`, stage `in_review`/`blocked`, a gate `running`/`blocked`, or unclear state (launcher hardening commit) | test-unattended.sh cases 41–46 |
| Codex F-02 / review F1, F5 | blocker | Accepted | No sandbox exclusions; Codex state dir + API hosts granted per run (ASSUMPTION, AC-10 live); approver is a private read-only copy outside the repo; review adapter, prompt and schema bound to the launch commit; Codex reviewer config bound to a launch digest; hook `cwd` must be the repo root; Codex task mode removed from unattended runs | cases 1, 5, 27–31, “another working directory” |
| Codex F-03 / review F3, F4 | major | Accepted | `gh pr create` never approved; fixed `tooling/agents/open-draft-pr.sh` (draft, base main, head = run branch, generated body, origin repo only) | cases 4, 6, 7 |
| Codex F-04 / review F7 | major | Accepted | Every preflight must complete; validator exit 0, `fails=0`, AC-10 MANUAL, no PENDING except AC-07 backed by `SUMMARY.txt` 5/5 over unchanged adapters; refuses allow rules that bypass the approver | code review; launcher tests |
| Codex F-05 / review F6, F8, F12 | major | Accepted | Exact Edit and Write rules required (launcher + AC-10); push grant only when GitHub reports main protected and no workflow reads secrets; approver refuses a push that changes `.github/workflows`; AC-10 text no longer claims unchecked protection; owner patch 2: anchored rules + baseline deny | cases “workflow change”; owner patch 2 apply-check |
| review F2 | blocker | Accepted | Push approved only to the launch-time origin push URL, with no `remote.origin.push/pushurl/mirror/receivepack`, `url.*.insteadOf`, `core.hooksPath` | cases “remote.origin.push”, “pushInsteadOf”, “push URL differs” |
| Codex F-06 | major | Accepted | `--permission-prompts none`, JSON output, up to `max_runs` invocations on CHECKPOINT with cumulative budget/turns, stop after 3 failures, fallback summary when no handoff written. JSON field names `total_cost_usd`/`num_turns`: ASSUMPTION (a missing cost counts as the whole remaining budget) | live AC-10 run pending |
| Codex F-07 | major | Accepted | Revalidate destination bytes right before each write; creates via `link(2)` (97e7f8f) | update tests (owner terminal) |
| Codex F-08 | major | Accepted | Backups keep modes; manifest backed up at its real path; undo bound to the selected home (97e7f8f) | update test “undo restores …” |
| Codex F-09 | major | Accepted | Manifest-only drift is an update action (97e7f8f) | update test “manifest-only drift” |
| Codex F-10 | major | Accepted | `tooling/lib/ak-reap.py` subreaper; no `/proc/*/environ` read anywhere | test-validator-hardening.sh 29/29 |
| Codex F-11 | minor | Partly | README marks transcripts as data and forbids feeding them to reviewers; removal of raw transcripts = owner decision | — |
| review F9 | minor | Accepted | Manual review lists every differing baseline value | jq preview on the owner's settings |
| review F10 | minor | Accepted | Update tests must be re-run from the owner terminal (now 20 checks) | pending owner |
| review F11 | minor | Accepted | Negative cases added (quotes, glob, tab, non-ASCII, env prefix, redirects, cwd) | test-unattended.sh 58/58 |
| review F13 | minor | Partly | (c) manual list quoted; (d) hook command built with `printf %q`; (a) undo deletes created files without a hash check and (b) quoting: left, owner-run undo only | — |
| review: protect `tooling/agents/` | — | Not taken | Launch-commit binding + private approver copy close the attack without blocking normal agent edits of the tooling | — |
