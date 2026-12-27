# `agent-kit/schemas/` — JSON Schemas

| | |
|---|---|
| Purpose | Machine-readable formats that tools and agents must produce. Source of the rules: `AK-CORE.md` Appendix A |
| Owner | The owner approves a schema change through a change request |

| File | Describes | Used by |
|---|---|---|
| `review-findings.schema.json` | The result of a review without a review pack (Appendix A.2) | Claude reviewers and prompts. A pack brings `tooling/review/findings.schema.json`, which the review adapter uses |

The other schemas of Appendix A are `PLANNED` (stage AK3).

**Does not belong here:** API contracts of the kernel (later under libs/contracts), example data, design tokens
(`design/ak-default/`).
