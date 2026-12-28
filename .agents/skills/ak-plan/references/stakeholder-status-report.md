# stakeholder-status-report

| Reader | Made from | By |
|---|---|---|
| Owner | `node scripts/report/progress.mjs`, then the NEEDS YOU block of `ak` | you |
| Client | `node scripts/report/client.mjs check`, then `client.mjs`: it writes `docs/01-client/REPORT-<language>.md` from the features that passed review | the owner sends it, then `client.mjs sent <date>` |

- No inflation: "works on mock data", "built, not reviewed" and "not tried" are said as such. A feature that is not finished is not listed as delivered.
- Every number comes from a command run today.
- The client gets no tool names, file paths, costs or internal remarks. The script knows only common ones, so read the report before it goes.
- Sending is outward-facing: never yours to do.
