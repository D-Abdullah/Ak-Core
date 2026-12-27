# `ai/reviews/` — stored review results

| | |
|---|---|
| Purpose | Findings of independent Codex reviews, one JSON file per run |
| Owner | Written by `tooling/agents/run-codex-review.sh`; never edited by hand |
| Format | `agent-kit/schemas/review-findings.schema.json` |

The adapter writes here by default. The reviews of the finished stage AK-PREP are in `ai/prep/reviews/`. The six files
from 17 and 18 December 2026 are reviews of the agent setup; `ai/prep/setup-redesign/` holds their resolutions.

**Does not belong here:** working notes of a review (`.scratch/`, ignored by git), raw run logs (folder ai/runs, ignored by git).
