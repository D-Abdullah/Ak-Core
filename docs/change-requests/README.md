# Change requests

One file per change request: `CR-nnn-<slug>.md` (P20, `AK-Core-Master-Prompt.md`; skill `change-request`).
Statuses: `PROPOSED` → `IMPLEMENTED` (diff applied after owner approval) → `APPROVED` (owner only).

## Required sections

1. Header table: ID, title, date, author (agent), status, class (scope | schema | API | design | infra | process | spec-text),
   sources (decision, GAP, CONFLICT IDs), impacted IDs.
2. Reason — why the change is needed, with evidence (`file:line`, URL + access date + VERIFIED / PARTIALLY_VERIFIED / ASSUMPTION).
3. Changes — for every location: file and line range, the current text quoted exactly, and the proposed text as a unified diff
   (```diff fenced). Diffs are written against the tree after all earlier CRs in the canonical order (`INDEX.md`) and must apply with plain `git apply`
   (no `--unidiff-zero`); check with `tooling/validators/apply-crs.sh`.
4. Impact — requirement IDs, plan tasks, prompts, files and dates affected; effort.
5. Risk and rollback.
6. Options — when more than one fix exists, list them with consequences and mark the recommendation.
7. Verification — commands that prove the change after it is applied (e.g. `node tooling/validators/check-references.mjs`).

## Index

See `INDEX.md` (CP-2): recommendations, canonical apply order, mutually exclusive pairs and deferred follow-ups.
