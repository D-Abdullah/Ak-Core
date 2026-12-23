# Triage: removal of the CR-029 tool files (2026-12-23)

Codex, one full round: `codex-review-20261223T021640Z-1863002.json`. No blocker, no major finding.

| Finding | Severity | Verdict |
|---|---|---|
| PD136-01: "three scripts that only ran it" is not exact | minor | Right. The changelog says "its three test and verification scripts" |
| PD136-02: a deleted test case holds an order for a reviewer | nit | It is test data in a deleted file. Nothing to change |

**What Codex could not see, checked here:** a search on `origin/main` finds the four names outside logs and reviews only in the four files themselves and in `docs/change-requests/CR-029-repository-structure.md`. Nothing under `tooling/`, `.claude/` or `agent-kit/` names them. In CR-029 they stand in the steps of the finished moves and in its section 6 (`join`, a check that was run before and after the moves). Whoever wants to repeat that check takes the tool from the git history: `git show 4c606b7:docs/change-requests/CR-029-tool.mjs`.

The negative tests also ran the review adapter against planted orders. The adapter keeps its own test for that: `tooling/agents/selftest/run-selftest.sh`, case (b).
