# New payments in the plan and catalog, and the proposed catalog refresh

Date: 2026-12-22. Source: owner message of 2026-12-22, rows 33 and 35 (PD-043, PD-045). This record flags and proposes. It changes no specification text.

Rule of the owner: AK-Core uses nothing paid beyond the subscriptions that exist already.

Method: search of `AK-CORE-CATALOG.md` Parts 6 to 12, the plan, BRS, SRS, TRD and the R&D files for accounts, hosting, stores, keys and paid tiers. Prices were read on the pages named here on 2026-12-22. An item without a source has not been checked.

## 1. Needs a new payment

| # | Item | Where | Cost | Proposal |
|---|---|---|---|---|
| 1 | Staging server (VPS, 4 vCPU / 8 GB) | Plan D0.3, T22.1; `AK-CORE-BRS.md:228`; TRD 284; SRS NFR-03 | Monthly, not checked | Owner decision, section 3 |
| 2 | Test domain | Plan D0.3; `AK-CORE-BRS.md:228` | Yearly, not checked | Same decision |
| 3 | Apple Developer Program | Plan D0.4b, section 7.1 | 99 USD per year (VERIFIED, <https://developer.apple.com/support/enrollment/>) | Already optional. Remove it for AK-Core itself: D-RD-062 uses only the client's account. Done in CR-RD-06 (batch 3) |
| 4 | 21st.dev MCP server and plugin | Catalog `mcp-21st`, `plg-21st`, Part 10 | MCP is listed on the paid plans, from 6 USD per month billed yearly; the free plan does not mention it (PARTIALLY_VERIFIED, <https://21st.dev/pricing>) | Out of the active list |
| 5 | OpenAI API key for unattended Codex runs | ADR-0025, question 2 | Per use | Done: option E is the fallback |
| 6 | Codex review as a CI job | `AK-CORE.md:2147` ("only if an API key is provided") | Per use | Remove the condition in batch 1. Reviews stay local |

## 2. Free today, but a payment is close

| Item | Where | What is free | What would cost money |
|---|---|---|---|
| Sentry | Plan D0.4, T22.4; `mcp-sentry`, `sentry-cli` | Developer plan: one user, 5,000 errors per month (VERIFIED, <https://sentry.io/pricing/>) | More users or errors |
| Cloudflare R2 | Plan D0.4 | 10 GB-month, 1 million writes, 10 million reads per month (VERIFIED, <https://developers.cloudflare.com/r2/pricing/>). Whether a payment card is required is not on that page | More use. Local MinIO is already named as the alternative |
| Expo builds | Plan D0.4b, 7.1; `eas-cli` | 15 Android and 15 iOS builds on the free plan (VERIFIED, <https://expo.dev/pricing>) | More builds. Local Android builds need no account |
| Context7 | Catalog `mcp-context7` | Free account: 1,000 calls per month (VERIFIED, <https://context7.com/plans>). In use without a key | Pro: 10 USD per seat and month. Not used |
| Nx Cloud | Catalog `nx`; D-RD-224 | Off by default | "A paid tier is revisited by ADR": that door closes with the new rule |
| AI module K29 | Plan T14.2; D-RD-196; TRD 296 | Tests use fakes | A test against a real model provider needs a key that the project pays for. AK-Core itself never does it |
| Managed code review of Claude | `docs/rd/AK-CORE-RD-ROUND2.md:416-417` | The GitHub Action accepts a subscription token (PARTIALLY_VERIFIED there) | The managed version needs a Team or Enterprise plan |
| Email, SMS, WhatsApp | Plan D0.4b; D-RD-265 | Mailpit locally; a free email tier | Real SMS and WhatsApp messages |
| Jev, Builder.io, Anima | Catalog Parts 6, 8, 10 | Already `DEFERRED` | Cost not checked; stays out |
| Grok Build | Decision D6; BRS BR-11 | Disabled | Counts as new only if the owner has no plan today |

Costs of a client project (server, domain, store accounts, SMS) are paid by the client (D-RD-056, D-RD-062) and are not part of this rule.

## 3. Conflicts for the owner

| # | Conflict | Proposed resolution |
|---|---|---|
| 1 | `AK-CORE-BRS.md:228` allows a staging server and a test domain, and plan stage AK8 needs both. The new rule excludes both unless the owner already pays for them | Decide with CR-RD-09 in batch 4; needed by week 22. Recommended: a local virtual machine of the same size and a local domain. Cloudflare and public-network checks then stay unverified until a real project |
| 2 | `AK-CORE-BRS.md:228` opens a way for any paid tool "by ADR with cost and measured value"; D-RD-224 and other rows use it. The new rule has no such way | Replace the sentence in batch 1. A paid tool then needs a new owner decision that changes the rule |

## 4. Catalog refresh (row 35)

**Proposal: batch 2 of phase B, with the checking done first as a new task B0.4.** The decision belongs to batch 2 because that batch fixes what AK3 builds and installs. The checking comes earlier because later clusters use the same facts.

| Part | Rows, about | Content |
|---|---|---|
| 6 | 30 | Skill sources and external skills |
| 7 | 12 | Plugins |
| 8 | 15 | MCP servers |
| 9 | 50 | CLI and engineering tools |
| 10 | 29 | Design tools |
| 12 | 7 | Hosts, for example Claude Code and Codex |
| Total | About 143 | Counted by script on 2026-12-22 |

| Step | Content |
|---|---|
| B0.4 | For each row: official source, newest version, maintained or archived, security notices, licence, cost (free, free tier with its limit, paid), account or card needed, data that leaves the machine, date. A row that cannot be confirmed is marked `UNVERIFIED` |
| Change request in batch 2 | Adds the columns cost, licence and last check. Rows that need a new payment get `DEFERRED` with the reason "new payment" and leave the active list. A row whose cost is unknown is not active either, until the cost is confirmed. Nothing is deleted |
| At install time | A row older than 30 days is checked again before it is installed |

The internal skills of Parts 3 to 5 and the subagents of Part 11 are our own text; row 35 names external skills only, so they are not part of this work. No effort is estimated, because no row has been timed yet; the first ten rows will be timed and the total reported.
