# Appendix D — Working Templates

## D.1 ADR

```markdown
# ADR-NNNN: <Decision title>
Status: proposed | accepted | superseded by ADR-XXXX | deprecated   ·   Date: YYYY-MM-DD
Deciders: <owner, agents>   ·   Related: RFC-NNN, FR/NFR IDs, modules
## Context and problem (5W2H, constraints, forces)
## Decision drivers (architecture characteristics with weights)
## Considered options (≥ 2)
## Weighted decision matrix (criteria × weight × score 1–5; total; sensitivity ±10 on top weight)
## Decision
## Consequences — positive / negative / risks / reversal cost (one-way or two-way door)
## Fitness functions guarding this decision
## Follow-ups and review date
```

## D.2 RFC

```markdown
# RFC-NNN: <Title>
Author · Date · Review deadline (≤ 2 days) · Reviewers (architect subagent, Codex, owner)
## Summary (one paragraph)   ## Motivation and goals / non-goals
## Proposal (design, diagrams, data, API, migration, rollout, flags)
## Alternatives considered   ## Pre-mortem (top failure reasons + mitigations)
## Security, privacy, cost, operability impact   ## Open questions
## Decision record (→ ADR-NNNN)
```

## D.3 User story

```markdown
US-NNN · <title> · Epic: FEAT-NNN · Trace: FR-..., JRN-... · Pages: ... · APIs: ... · Flag: ...
As a <persona>, I want <capability>, so that <outcome>.
Acceptance criteria:
- Given … When … Then …            (happy path)
- Given … When … Then …            (failure case)
- Given <role without permission> When … Then 403/permission-denied page   (authorization case)
NFR notes: performance / a11y / i18n / audit   ·   Estimate: <agent-hours>   ·   Risk: <h/m/l>
```

## D.4 Spike

```markdown
SPIKE-NNN · Question to answer · Decision it informs · Time box · Approach · Result · Recommendation (→ ADR/story)
```

## D.5 Blameless postmortem

```markdown
# Incident <ID> — <title>   Severity · Start/end · Duration · Customer impact
## Timeline (UTC)   ## Detection (how and how fast)   ## Root cause (Five Whys)
## What went well / what went poorly / where we got lucky
## Action items (owner, due date, ticket)   ## Lessons for AK-Core (→ LESSONS.md)
```

## D.6 Code review checklist

- [ ] Correct behavior for happy, failure and authorization paths; requirement IDs referenced.
- [ ] Tests meaningful (would fail if the code were wrong); critical modules keep mutation score.
- [ ] Security: authz on every route, validated input (shared Zod schemas), no secrets, PII masked, safe queries.
- [ ] Data: transactions, idempotency, concurrency guards, migration safety, no N+1.
- [ ] Resilience: timeouts, retries with budgets, circuit breakers on outbound calls; graceful degradation.
- [ ] Observability: structured logs with IDs, metrics/traces for new paths, alerts if user-facing.
- [ ] API/contract: OpenAPI updated, no unapproved breaking change, Problem Details errors.
- [ ] UI: design fidelity, states, a11y, RTL/LTR, i18n keys, performance budgets.
- [ ] Docs, ADR, traceability, catalog and state updated.

## D.7 Release notes

```markdown
# <Product> <version> — <date>
Highlights (user language) · New · Improved · Fixed · Known issues · Action required (if any)
```

## D.8 Risk register row

```text
RISK-NNN | description | category | likelihood (1–5) | impact (1–5) | score | owner | mitigation | trigger | status | review date
```

## D.9 Decision note (one page for a busy reader)

```markdown
Decision needed · By when · Options (2–3) with consequences · Recommendation · What we need from you
```

---
