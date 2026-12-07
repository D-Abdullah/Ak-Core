---
name: evidence-capture
description: Record proof for a claim (test run, build, scan, review, measurement) before saying done, verified or fixed. Use whenever work is about to be reported as complete, a status moves to VERIFIED, or a gate/phase summary is prepared. Not for approvals (owner-only).
---
# Evidence capture

Evidence or it did not happen. Compressed or summarized output is never evidence.

1. If the project has an evidence CLI (for example `pnpm ak evidence add`), use it; never write `ai/evidence/` by hand.
2. Otherwise run the command yourself and store the full output:
   `mkdir -p <evidence-dir> && { date -u +%FT%TZ; git rev-parse HEAD; echo "\$ <cmd>"; <cmd>; echo "exit=$?"; } > <evidence-dir>/<name>.log 2>&1`
   Use the project's staging directory (for example `ai/evidence-staging/` or the stage's `evidence/` folder).
3. Add `sha256sum` of each stored artifact to the entry.
4. Append an entry to the project's evidence log: ID, date (UTC), claim, requirement/task IDs, command, exit code,
   evidence paths, checksums, status (IMPLEMENTED or VERIFIED — never APPROVED).
5. A failing run is evidence too: store it and report it; never delete or weaken a check to make it pass.
