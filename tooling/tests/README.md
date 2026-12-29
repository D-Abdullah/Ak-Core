# `tooling/tests/` — tests of the agent setup

| | |
|---|---|
| Purpose | Prove that backup, installation, update, validator and unattended guard behave as specified |
| Owner | The Orchestrator. A test is never weakened to make it pass |

| File | Covers |
|---|---|
| `test-agent-setup.sh` | Backup, installer, validator, guard, keyring wrapper, Codex rules |
| `test-update-agent-setup.sh` | Update in place |
| `test-unattended.sh` | Guards and refusals of the unattended launcher |
| `test-validator-hardening.sh` | Time limits and probes of the setup validator |
| `test-setup-review5.sh`, `test-review6.sh` | Findings of Codex setup reviews 5 and 6 |
| `test-setup-temp-failure.sh` | Setup test allocation failures (PRB-SD-204), using only the startup paths |
| `owner-block.test.mjs` | The block of CR-053 in a small invented repository: to its end, twice, stopped in each phase, with a failing Git. `OWNER_BLOCK_FULL=<checkout>` adds the real patch and tests |
| `test-daily-report-review5.mjs`, `test-daily-report-review6.mjs` | Findings on the daily-report skill |

They use temporary homes. Output that proves a claim for a gate or a release goes to `ai/evidence-staging/`; other work names the command and its result in the pull request.

**Does not belong here:** hook tests (`.claude/hooks/tests/`), validator unit tests (`tooling/validators/tests/`), adapter
self-tests (`tooling/agents/selftest/`).
