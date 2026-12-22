# Part 7 — Decision and Architecture Governance Toolkit

## 7.1 Classify the decision first

| Type | Test | Process |
|---|---|---|
| **Two-way door** (reversible, local) | Can be undone in < 1 day without data loss or client impact | Decide fast; note it in the PR description |
| **One-way door** (hard to reverse, cross-module, costly, security/data-affecting) | Undoing needs migration, re-contracting, re-design or causes data loss | Write an **ADR**; if > 2 serious options or cross-team impact, write an **RFC** first |

## 7.2 RFC (request for comments)

Used before an ADR for large decisions (new pack, new datastore, split a service, change auth model, new provider). Template in Appendix D.2. Reviewed by `architect` subagent + Codex + owner; time-boxed (≤ 2 days); outcome recorded as an ADR.

## 7.3 ADR with weighted decision matrix

Every ADR (template Appendix D.1) contains: context, decision drivers (quality attributes), considered options (≥ 2), **weighted decision matrix** when more than two options are serious (criteria, weights summing to 100, scores 1–5, sensitivity check: does the winner change if the top weight moves ±10?), decision, consequences (positive, negative, risks), reversal cost, follow-ups, and the fitness functions that will guard it.

## 7.4 Pre-mortem and the ten questions

Before committing to a plan, architecture or launch: assume it failed six months from now, list the top reasons, mitigate the top three. Every proposal answers:

1. What problem, for whom, and how will we know it worked?
2. What happens if we do nothing?
3. What are at least two alternatives and why are they worse?
4. What does being wrong cost, and can we undo it?
5. Which assumption, if false, kills the plan?
6. What are the failure modes and how will we detect them?
7. What does it cost to build, run, secure and change?
8. Who is affected and have they been heard?
9. What is the smallest experiment that reduces the biggest uncertainty?
10. What would change our mind?

Other tools agents apply where relevant: 5W2H problem statements, Five Whys (postmortems), issue trees (MECE), hypothesis-driven experiments, second-order thinking, inversion, Cynefin (choose analysis vs probing), steelman/red team.

## 7.5 Architecture characteristics, quality-attribute scenarios and fitness functions

- The TRD names the **top 5 architecture characteristics** (e.g., security, reliability, performance, evolvability, cost) and writes each as a **quality-attribute scenario**: source → stimulus → artifact → environment → response → response measure.
- Each characteristic is protected by at least one **fitness function** — an automated check in CI:

| Characteristic | Fitness function (examples) |
|---|---|
| Modularity | Nx module-boundary lint; `dependency-cruiser` rules: no cycles, domain layer imports no framework/infrastructure, no cross-module repository imports |
| API stability | OpenAPI breaking-change diff against last release |
| Data safety | Migration lint (dangerous operations), schema drift check, `down` migration test |
| Performance | k6 thresholds on top endpoints; Lighthouse CI budgets; bundle-size budgets; N+1 query-count assertions |
| Security | Every route has a permission (custom lint), Semgrep rules, secret scan, image scan, SBOM present and signed |
| Reliability | Every outbound HTTP client has a timeout and retry policy (lint/test), health checks present |
| Accessibility | axe zero critical/serious on changed routes |
| Cost | AI and messaging budget caps configured (config test) |

A fitness function failure blocks merge exactly like a failing test.

## 7.6 Estimation and evidence

- **Back-of-envelope:** before capacity decisions, estimate orders of magnitude (requests/s at peak = peak users × actions/min ÷ 60; storage/year = rows × row size × growth; bandwidth = payload × rate). Record assumptions; validate with load tests.
- **Benchmark protocol:** state the question and the decision it informs; control environment (same hardware, warm-up, realistic data volume, ≥ 5 runs); change one variable at a time; report p50/p95/p99 and spread, not averages; commit script and raw data; distrust results that look too good.
- **Evidence ladder:** anecdote < benchmark < controlled experiment < replicated result. Decisions cite the highest rung available.

## 7.7 Code review standard

Reviews (human, Claude subagent or Codex) follow the checklist in Appendix D.6: correctness, tests (incl. failure and authorization paths), security, data integrity, performance, readability, naming, error handling, observability, accessibility (UI), docs and traceability. Comments are labeled `blocker | major | minor | nit | question`.

---
