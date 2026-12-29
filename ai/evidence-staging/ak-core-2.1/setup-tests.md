# Tests of the computer's setup, run by the owner

Run on 2026-12-29 by the owner in an own terminal, in the main checkout of the branch `agent/claude/ak-core-2.1`. Only the owner runs these two: they make throwaway keys and start the real programs.

| Command | Result, last line | Seen by |
|---|---|---|
| `bash tooling/tests/test-agent-setup.sh` | `SUMMARY steps=165 pass=165 fail=0` | The owner, and the agent in the log (head `6125b4b0`) |
| `bash tooling/tests/test-update-agent-setup.sh` | `SUMMARY steps=54 pass=54 fail=0` | The owner; told to the agent in the conversation, no log was read |

165 is the number that was expected by reading before the run. The commit of the CR-053 block (`ace2b10c`) was there, so the switched-off sandbox counts as an accepted risk and not as a failure.

The raw log of the first test is not in the repository: it was not checked for private content, and the repository is public. It lies unchanged on the owner's computer in the ignored folder `.scratch/`.

Not shown by these tests: macOS and Windows, and the real installation in the home folder of the owner, which they do not touch.
