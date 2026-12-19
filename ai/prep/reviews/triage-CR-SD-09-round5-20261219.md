# Triage — CR-SD-09 Codex review round 5 (2026-12-19)

Input: `codex-review-20261219T024425Z-926574.json` (diff 4476859..4a9de1b; 1 blocker, 5 major, 3 minor). This was the
"last round on the fixes" from the owner's round-4 decision. All findings are small and local, so they were fixed.

Evidence in session: `tooling/tests/test-unattended.sh` 121/121 (`ai/prep/evidence/test-unattended-20261219T0315Z.txt`);
undo journal-format smoke test (`ai/prep/evidence/undo-smoke-20261219T0315Z.txt`). Owner terminal run pending:
`tooling/tests/test-update-agent-setup.sh` (now 35 checks).

| ID | Sev | Decision | Change | Verification |
|---|---|---|---|---|
| F-01 | blocker | Accepted | `is_written` reads digest, mode and inode through one open descriptor and requires the path to still name that inode; residual: the instant between check and rename | code review; smoke test |
| F-02 | major | Accepted | Headerless four-field journals (round-3 updates, written before each write) are read; their entries count as confirmed only when "end" is present | update tests "round-3 journal with/without end"; smoke test |
| F-03 | major | Accepted | Legacy three-field entries (mode unknown) change nothing unless the owner passes `--legacy-ignore-mode`; otherwise CONFLICT with instructions | update tests "legacy entry", "--legacy-ignore-mode"; smoke test |
| F-04 | major | Accepted | Both git config queries tell "no match" (exit 1) from failure; the remote digest reads only the relevant keys, never the whole configuration; empty output is a failure | code review |
| F-05 | major | Accepted | CR-SD-09 4.2b unlock now requires the launcher to enforce isolation at start (non-owner user, no reachable GitHub/GitLab credential, no SSH agent or keys, owner home not writable), executed tests, live evidence, Codex review and owner approval | document review |
| F-06 | major | Accepted | The lock is now the first check of a real run; two tests execute the launcher (plain refusal, and refusal before the branch check) | launcher tests 115-116 |
| F-07 | minor | Accepted | A torn last line of an older-format journal is reported as an unresolved write (CONFLICT); format 2 still ignores it (unconfirmed by construction) | update test "torn legacy record"; smoke test |
| F-08 | minor | Accepted | `ai/prep/HANDOFF.md` step 1b now cites the global no-merge rules and the AGENTS.md roles table; AGENTS.md rule 4 (owner-only gates) is not to be amended. The same wrong citation went to the owner in chat on 2026-12-19 ~02:25Z; corrected there | document review |
| F-09 | minor | Accepted as residual, no change | Same as round 4 F-10: review inputs are data by contract, proven by the selftest's hostile fixture | selftest |

Trend: 14 → 10 → 10 → 9 findings; since the lock (round 4 decision) no finding concerns a way to publish. Recommendation
for closing step 1: one Codex pass on this round's diff only; fix blockers, record anything else in the triage as
follow-up, then the PR.
