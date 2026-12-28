---
name: evidence-capture
description: Use before saying done, verified, fixed or "the tests pass", to store the proof of a claim (test run, build, scan, review, measurement), and to verify a backend or the whole project before a review, a release or a hand over. Also "prove it works", "verify the backend", "run the full verification". The same requests in Arabic count. Not for approvals (only the owner approves) and not for finding the cause of a failure (ak-debug).
---
# Proof for a claim

A claim without a command and its result is not made. A summary or a shortened output is not proof.

## Store it

1. A project with its own evidence command or folder rule: use it. Never write by hand into a folder that the project protects (in a project made from the template: `ai/evidence/`).
2. **Decide before the run** whether the command can print secrets or data about people (settings, environment, tokens, real records). If it can, run it with the option that hides them. If there is none, do not store or show its output (`> /dev/null 2>&1`): the record says which command ran, its exit code, and that the output is not stored and why. The command goes into the record too, so write it without secret values: a token given as an argument would leak. Hidden output shows no number of tests, and exit code 0 can mean that none ran: without that number a test run is not `VERIFIED`.
3. Otherwise keep the whole output in a file that Git ignores, `.scratch/_tmp/evidence/<name>.log`: the date in UTC, `git rev-parse HEAD`, `git status --short`, the command, its output, its exit code. Write these lines from a script file, not from a long one-liner, and redirect both outputs.
4. The record that stays is short: the claim, the command, the exit code, the counts, the commit. It goes into the pull request or the log of the task. For a release or a review add `sha256sum` of the log.
5. A failed run is kept and reported too. Never change or remove a check to make it pass.
6. Status words: `IMPLEMENTED` (in the repository), `VERIFIED` (a named check passed), `APPROVED` (only the owner). A check that should run and did not is `NOT RUN`, with the reason. Zero tests run is a failure.
7. Never open a log to clean a secret out of it. If one got in anyway, do not read, copy or attach the log: delete the log that you wrote, and tell the owner which command printed it, so that the secret can be changed.

## ak-verify-backend

Before "the backend works", in a project made from the template (from its root, after the last edit). Elsewhere: the same five points with the project's commands.

```bash
docker compose up --build --wait
docker compose run --rm --build tools
bash scripts/app/flow-test.sh
docker compose run --rm --build tools node tooling/code-rules/check.mjs
```

| Point | Done when |
|---|---|
| Tests | The `tools` run (lint, types, every test) ends with 0, and its counts are read |
| Requirements | Each acceptance case of the feature has a test that names it (`node scripts/docs/trace.mjs`) |
| Who may do it | A test shows that the wrong role and the other tenant are refused; without sign-in yet, write "not checked: no sign-in" |
| From outside | `flow-test.sh` passes. It writes a row into the local database |
| Failure | With a queue or worker change also `bash scripts/app/outage-test.sh` (about five minutes; it stops containers of this project) |

A test that cannot fail proves nothing (skill `ak-tests`). Then the review: `ak-review`.

## ak-verify-full

Before a release or a hand over. Start from a committed tree (`git status --short` empty) and name the commit; a result of another commit does not count.

1. The whole of `ak-verify-backend`, with the outage test.
2. `node tooling/validators/scan-secrets.mjs`, `node tooling/validators/check-references.mjs`, `node tooling/validators/check-language.mjs`, `node scripts/docs/check.mjs`.
3. If the design system or pages changed: `independent-ds-qa`, and the rendered pages in Arabic and English.
4. What no command here covers is listed as `NOT RUN` with its owner: load (`ak-operations`), a restore of the backup (`ak-recovery`), accessibility by hand (`ak-accessibility`), a test on a real phone.
5. Stop at the first failure, fix it, start again from step 1 on the new commit.

The result goes to the owner as: what is verified, at which commit, by which commands, and what is not run. Release itself: `ak-release`. Approval is the owner's.
