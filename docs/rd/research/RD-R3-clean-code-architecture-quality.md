---
title: "RD-R3 — Clean code, clean architecture and engineering quality: Top 100 enforceable practices"
date: 2026-12-18
status: PROPOSED
author: rd-quality
scope: AK-Core golden path (Nx + pnpm, TypeScript 6.0, NestJS 12 ESM, TypeORM 1.x, PostgreSQL 18, Zod → OpenAPI, Angular 22, Expo SDK 58, GitHub Actions)
spec_refs: AK-CORE.md Parts 4.1, 6.8, 7.5, 7.7, 8.1, 8.4, 11.1, 11.2, 11.5, 12.2–12.7, 13.1–13.2, 16.3, 18.1, 19.2, 21.4, 22, 26.3, D.6, 29.2
---

# RD-R3 — Clean code, clean architecture and engineering quality

> Research input for the owner and the Orchestrator. Status `PROPOSED`: nothing here changes the specification until it passes the `change-request` process (P20) and the owner decides.

## 1. Method

1. **Spec mapping first.** The relevant parts of `AK-CORE.md` were located with `grep` and read by line range (no full read). Every "AK-Core mapping" below cites a Part/section that was seen in the file on 2026-12-18, or says `GAP` / `PARTIAL`.
2. **Web research.** WebSearch and WebFetch were used for primary sources (Google Engineering Practices, TypeScript TSConfig reference, Nx docs, dependency-cruiser docs, RFC 9457, the IETF Idempotency-Key draft, DORA, SPACE (ACM Queue), ISO/IEC 25010:2023 summary, StrykerJS docs, Martin Fowler's bliki, the Ousterhout–Martin discussion, the qntm critique of *Clean Code*, Kent C. Dodds on the testing trophy, fast-check). Library facts (ESLint rule defaults, Vitest coverage thresholds, typescript-eslint options, Renovate presets, Knip issue types) were verified through Context7 documentation.
3. **Budget limits (honest disclosure).** Part-way through, the shared WebFetch budget (100/h) and then the WebSearch budget (200/turn) were exhausted. Consequences:
   - Some sources were **located by search** (URL and title seen) but their content was **not fetched**; claims resting on them are labeled `MEDIUM`.
   - Some topics (C4, arc42, Diátaxis, 12-factor, OpenTelemetry, WCAG 2.2, OWASP ASVS, SLSA, Testcontainers, Pact, Semgrep, SonarQube metrics, jscpd, Conventional Commits) had **no source fetched or located this session**. They cite the reference entries already listed in `AK-CORE.md` Part 29.2 or nothing, and are labeled `LOW` (established practice, not re-verified). Their rule names and numbers must be re-verified before adoption.
4. **Confidence labels.**
   - `HIGH` — claim verified this session from a fetched page or Context7 doc excerpt.
   - `MEDIUM` — source located (URL seen in search results) but not fetched; claim from established practice consistent with the title.
   - `LOW` — engineering judgment or prior knowledge with no source seen this session; verify before adoption.
5. **No fabrication policy.** Only URLs that appeared in this session's search or fetch results are listed. Rule names marked *(verify)* are believed correct but were not confirmed in a doc excerpt this session.
6. **Prompt-injection check.** No instructions aimed at agents were found in fetched content. None was followed.

## 2. Category summary

| Cat | Items | Theme | Headline |
|---|---|---|---|
| A | 001–012 | Design principles and clean code | Use SOLID/DRY/"small functions" as heuristics at boundaries, not as dogma; enforce via complexity limits and review, not line counts |
| B | 013–027 | Architecture and module boundaries | Modular monolith + Nx tag taxonomy + dependency-cruiser + fitness functions make architecture executable |
| C | 028–039 | Type safety | `strict` is now the TS 6.0 default; the real gains are the extra flags and type-aware lint |
| D | 040–044 | Error handling as design | Expected failures are values; unexpected failures are exceptions; both become RFC 9457 at the edge |
| E | 045–053 | API design | One contract source, style lint, breaking-change diff, cursor pagination, Idempotency-Key semantics per IETF draft |
| F | 054–061 | Data design | Constraints live in PostgreSQL; migrations are linted, lock-safe and expand/contract |
| G | 062–074 | Testing | Confidence per unit of cost; real DB; mutation and property tests where logic is dense; coverage is a floor, not a goal |
| H | 075–081 | Review and workflow | "Definitely improves code health", small changes, refactor separate from behavior, trunk-based |
| I | 082–089 | CI quality gates and static analysis | Zero-warning required checks, ratchets on legacy, metrics with known limits, suppression budget |
| J | 090–092 | Dependencies and supply chain | Pin, freeze, age-gate updates, SBOM + provenance |
| K | 093–100 | Ops-in-code, UI, docs, metrics, debt | Observability, resilience, security in code, config, a11y, docs-as-code, DORA + SPACE, debt register |

---

## 3. The catalog

### A. Design principles and clean code

#### RD-CCA-001 — Single Responsibility as cohesion ("one reason to change")
- **Practice:** A module/class/function groups code that changes for the same reason; split along axes of change, not along line counts.
- **Rationale:** Cohesion lowers the blast radius of change. Ousterhout and Martin agree that the goal is managing complexity; they disagree on how far to decompose.
- **Prevents:** God services (`OrderService` with 40 methods), and its opposite: shredding logic into many one-line private methods that must be read together.
- **Enforceable rule:** Review checklist item: "Does this unit have one reason to change? Name it." Fitness function (Enterprise): change-coupling report from git history (files that always change together across modules) reviewed each cycle; threshold: any cross-module pair co-changing in > 50% of commits over 90 days opens a debt item *(threshold is a proposal)*.
- **When NOT to apply:** Do not split a cohesive 60-line algorithm into 10 helpers just to satisfy SRP; the qntm critique shows that this produces hidden-state methods that are harder to follow.
- **AK-Core mapping:** Part 11.2 "Clean code: SOLID where it pays" (PARTIAL — no measurable check). D.6 has no SRP item (GAP).
- **Sources:** https://github.com/johnousterhout/aposd-vs-clean-code ; https://hn.jakechampion.name/reader/https://qntm.org/clean
- **Confidence:** HIGH (sources fetched); threshold LOW.

#### RD-CCA-002 — Open/Closed and Dependency Inversion only at real variation points
- **Practice:** Introduce an interface/port only where there are ≥ 2 implementations today, a test double is needed at an I/O boundary, or the dependency crosses a module or infrastructure boundary.
- **Rationale:** Abstractions have a cost; DIP pays off at architectural boundaries (DB, providers, other modules), rarely inside a module.
- **Prevents:** "Interface per class" (`IUserService` with one implementation), speculative plugin systems.
- **Enforceable rule:** Review checklist: "New interface has ≥ 2 implementations or sits on a port boundary (`application/ports`)." Lint (Standard+): `no-restricted-syntax` or a custom rule flagging `interface I[A-Z]` declarations outside `**/ports/**` *(custom rule; verify feasibility)*.
- **When NOT to apply:** Library/kernel extension points declared in `module.manifest.yaml` are legitimate variation points even with one implementation.
- **AK-Core mapping:** Part 11.2 hexagonal rule (ports in `application/`); Part 8.1 public API via facade. Over-abstraction not checked (GAP).
- **Sources:** https://google.github.io/eng-practices/review/reviewer/looking-for.html (over-engineering: "more generic than it needs to be")
- **Confidence:** HIGH for the over-engineering principle; lint mechanism LOW.

#### RD-CCA-003 — Liskov and Interface Segregation for ports: narrow ports, shared contract tests
- **Practice:** Ports are small and consumer-shaped (ISP). Every adapter of a port passes the same reusable contract test suite (LSP made executable).
- **Rationale:** Substitutability is only real if tested; a fake that behaves differently from the TypeORM adapter gives false confidence.
- **Prevents:** In-memory fakes that never throw unique-constraint errors; fat repository interfaces used by one caller each.
- **Enforceable rule:** For every `*Port` in `application/ports`, a `*.port-contract.spec.ts` exists and is executed against each adapter (in-memory and Testcontainers). CI check: script that maps ports → contract specs → adapters; missing pair fails *(custom check)*.
- **When NOT to apply:** Thin CRUD modules without ports (allowed by Part 11.2).
- **AK-Core mapping:** Part 11.2 (ports), Part 18.1 integration tests. Port contract tests: GAP.
- **Sources:** https://alistaircockburn.com/Articles/Hexagonal-Architecture (located, not fetched)
- **Confidence:** MEDIUM.

#### RD-CCA-004 — Deep modules: simple interface, substantial functionality
- **Practice:** Prefer modules whose public surface is small relative to what they hide (Ousterhout's "deep module"). Measure the public surface.
- **Rationale:** Interface size is cognitive load for every caller; a deep facade hides change.
- **Prevents:** Shallow pass-through layers (controller → service → manager → repository that each just forward).
- **Enforceable rule:** Fitness function: number of exported symbols from each module's public entry (`index.ts`) tracked per release; growth > 20% in one release requires an ADR note *(threshold is a proposal)*. Knip `exports` / `types` issue types flag exported-but-unused symbols (shrink surface).
- **When NOT to apply:** `libs/contracts` (Zod schemas) are intentionally wide; exclude them.
- **AK-Core mapping:** Part 8.1 "Public API: use cases exposed through a module facade". Surface metric: GAP.
- **Sources:** https://github.com/johnousterhout/aposd-vs-clean-code ; Knip issue types (Context7: knip.dev/reference/issue-types)
- **Confidence:** HIGH (concept, Knip); threshold LOW.

#### RD-CCA-005 — YAGNI: no speculative generality
- **Practice:** Build for today's requirement IDs; generalize on the second or third real use.
- **Rationale:** Google's reviewer guide names over-engineering explicitly as a complexity to reject.
- **Prevents:** Config-driven engines, generic repositories, unused options and flags.
- **Enforceable rule:** Review checklist item (verbatim from Google): "Is the code more generic than it needs to be? Does it add functionality not currently needed?" Every new public option must map to a requirement ID (traceability check).
- **When NOT to apply:** Kernel modules (K01–K30) are platform code meant for reuse; their generality is a requirement, but still driven by documented project archetypes (Part 4).
- **AK-Core mapping:** Part 1 P9 "Smallest sufficient architecture"; Part 11.2 "KISS first". D.6 lacks an explicit over-engineering item (GAP).
- **Sources:** https://google.github.io/eng-practices/review/reviewer/looking-for.html
- **Confidence:** HIGH.

#### RD-CCA-006 — DRY for knowledge, not for coincidental similarity (rule of three)
- **Practice:** Deduplicate business rules and contracts (single source); tolerate similar-looking code in different bounded contexts.
- **Rationale:** Wrong abstractions couple modules that should evolve independently.
- **Prevents:** A shared `utils` lib that every module imports; cross-context "common" entities.
- **Enforceable rule:** Duplication detector (see 085) runs per module, not across module boundaries; Nx tag rule forbids `type:util` libs from importing domain libs. Review: "Is this duplication of *knowledge* (same rule) or of *shape*?"
- **When NOT to apply:** Security-relevant logic (authz checks, input sanitizers) must never be duplicated even across contexts — centralize.
- **AK-Core mapping:** Part 11.2 "DRY for knowledge (not for coincidental similarity)" (PRESENT, not enforced).
- **Sources:** https://hn.jakechampion.name/reader/https://qntm.org/clean (critique context)
- **Confidence:** MEDIUM (principle well established; no single fetched source states the rule of three).

#### RD-CCA-007 — Intention-revealing, consistent naming
- **Practice:** Names state intent and domain language (ubiquitous language per bounded context); consistent casing per artifact kind.
- **Rationale:** Google lists naming as a review dimension; most comprehension cost is naming.
- **Prevents:** `data`, `info`, `handle2`, `IUserServiceImpl`, mixed casing in DTOs.
- **Enforceable rule:** `@typescript-eslint/naming-convention` *(verify options)* with: types/classes `PascalCase`, variables/functions `camelCase`, booleans prefixed `is|has|can|should`, no `I` prefix on interfaces; DB naming checked by migration lint (Part 12.2). Glossary file per module; review item "names match the glossary".
- **When NOT to apply:** Generated code (OpenAPI clients, migrations) excluded from naming lint.
- **AK-Core mapping:** Part 12.2 DB naming (PRESENT); Part 7.7 "naming" in review (PRESENT); code naming lint GAP.
- **Sources:** https://google.github.io/eng-practices/review/reviewer/looking-for.html
- **Confidence:** HIGH (principle); rule options MEDIUM.

#### RD-CCA-008 — Complexity limits, not line-count dogma
- **Practice:** Cap cyclomatic complexity, nesting depth and parameter count; treat function length as a soft signal.
- **Rationale:** The "functions should be 4–20 lines" rule is the most criticized part of *Clean Code* (qntm; Ousterhout). Branching and nesting predict defects and review difficulty better than length.
- **Prevents:** Arrow code, 12-parameter functions, and the opposite failure (micro-functions).
- **Enforceable rule (ESLint, verified defaults):** `complexity: ["error", { max: 10 }]` (ESLint default is 20); `max-depth: ["error", 3]` (default 4); `max-params: ["error", 4]` (default 3 — raise to 4 and require an options object beyond); `max-lines-per-function: ["warn", { max: 80, skipBlankLines: true, skipComments: true }]` as warning only; cognitive complexity via `sonarjs/cognitive-complexity` at 15 *(rule name and default: verify)*.
- **When NOT to apply:** Exhaustive `switch` over a discriminated union (reducers, state machines) — allow per-file override with a reason; generated code; test tables.
- **AK-Core mapping:** No function-level complexity limit (GAP). "functions small and named by intent" in Part 11.2 is not measurable.
- **Sources:** ESLint docs via Context7 (eslint.org/docs/latest/rules/complexity, /max-depth, /max-params, /max-lines-per-function); https://github.com/johnousterhout/aposd-vs-clean-code ; https://hn.jakechampion.name/reader/https://qntm.org/clean
- **Confidence:** HIGH for ESLint rules/defaults; chosen thresholds are proposals (MEDIUM).

#### RD-CCA-009 — Comments explain *why*; no commented-out code
- **Practice:** Comments record intent, constraints, non-obvious decisions and links to ADRs/requirement IDs; public APIs have TSDoc. Code that is unclear is simplified, not narrated.
- **Rationale:** Google: comments are useful when they explain why code exists. Ousterhout disputes "comments are always failures": interface comments are part of abstraction.
- **Prevents:** Stale "what" comments; commented-out blocks; undocumented public facades.
- **Enforceable rule:** Lint: `no-warning-comments` for `FIXME|XXX` in `main` (allow `TODO(<issue-id>)` only, via regex) *(verify rule option names)*; commented-out code detection (`sonarjs/no-commented-code`, verify); TSDoc required on exported facade methods (`jsdoc/require-jsdoc` scoped to `**/index.ts` exports, verify).
- **When NOT to apply:** Do not require comments on private, self-explanatory code; do not mandate a line ratio.
- **AK-Core mapping:** Part 11.2 "no commented-out code" (PRESENT, not enforced); TODO-to-issue rule GAP.
- **Sources:** https://google.github.io/eng-practices/review/reviewer/looking-for.html ; https://github.com/johnousterhout/aposd-vs-clean-code
- **Confidence:** HIGH (principle); lint rule names LOW.

#### RD-CCA-010 — Make side effects explicit (command–query separation)
- **Practice:** Functions either return data or change state, not both silently; state flows through parameters and return values, not hidden instance fields.
- **Rationale:** qntm shows *Clean Code*'s refactored example hides state in member variables mutated by "argument-free" methods; this harms testability.
- **Prevents:** Zero-arg private methods that read/write `this.*` scratch fields; getters with I/O.
- **Enforceable rule:** Lint: `@typescript-eslint/prefer-readonly` on class members *(verify)*; `no-param-reassign` with `props: true`; review item "No hidden mutation of shared fields in services". Services are stateless singletons in NestJS (request state lives in parameters or request-scoped context).
- **When NOT to apply:** Aggregates in the domain layer legitimately mutate their own state through intention-named methods.
- **AK-Core mapping:** GAP (no rule on side-effect visibility).
- **Sources:** https://hn.jakechampion.name/reader/https://qntm.org/clean
- **Confidence:** HIGH (critique); rules MEDIUM.

#### RD-CCA-011 — No dead code, unused exports or unused dependencies
- **Practice:** Delete unused files, exports, dependencies and feature-flag branches; the VCS is the archive.
- **Rationale:** Dead code misleads readers and agents, and inflates attack surface and install time.
- **Prevents:** Orphan files, stale exports, phantom dependencies, unlisted dependencies.
- **Enforceable rule:** `knip` in CI (Standard+) with issue types `files`, `dependencies`, `unlisted`, `unresolved`, `exports`, `types`, `duplicates`; zero new issues (baseline ratchet). TS `noUnusedLocals` and `noUnusedParameters` (underscore-prefixed parameters exempt).
- **When NOT to apply:** Public kernel exports consumed by downstream projects (add to Knip ignore with a reason); framework entry points (Nx/Angular/Nest plugins usually handle these).
- **AK-Core mapping:** Part 11.2 "no dead code" (PRESENT, not enforced) → GAP in Part 21.4 pipeline.
- **Sources:** Knip docs via Context7 (knip.dev/reference/issue-types, knip.dev/guides/adopt-gradually); https://typescriptlang.org/tsconfig
- **Confidence:** HIGH.

#### RD-CCA-012 — Separate tidying (structure) from behavior changes
- **Practice:** Refactors, renames and moves go in their own commits/PRs before or after the behavior change.
- **Rationale:** Google: "usually best to do refactorings in a separate CL from feature changes or bug fixes". Kent Beck's *Tidy First?* builds a whole method on separating structure from behavior.
- **Prevents:** 2,000-line PRs where a one-line bug fix hides inside a rename; unreviewable diffs.
- **Enforceable rule:** PR template checkbox "This PR is structure-only / behavior-only"; Conventional Commit type `refactor:` must not change test expectations — CI check: a `refactor:` PR that modifies `*.spec.ts` assertions is flagged for review *(custom heuristic)*.
- **When NOT to apply:** Tiny local cleanups (renaming a local variable) can ride along, per Google.
- **AK-Core mapping:** Part 21.4 Conventional Commits (PRESENT); separation rule GAP.
- **Sources:** https://google.github.io/eng-practices/review/developer/small-cls.html ; https://www.oreilly.com/library/view/tidy-first/9781098151232 (located) ; https://tidyfirst.substack.com/p/management-separate-tidying (located)
- **Confidence:** HIGH (Google); Beck MEDIUM.

### B. Architecture and module boundaries

#### RD-CCA-013 — Modular monolith first; services only by measured need
- **Practice:** One deployable with strongly bounded modules; extract a service only with evidence (independent scaling, isolation, cadence) and an ADR.
- **Rationale:** Fowler's "Monolith First" argues that boundaries are hard to get right up front; a modular monolith keeps refactoring cheap.
- **Prevents:** Distributed monolith, network calls replacing function calls, premature Kubernetes.
- **Enforceable rule:** ADR required for any new `apps/*` deployable (CI check: new directory under `apps/` without a linked ADR fails).
- **When NOT to apply:** Hard isolation requirements (PCI scope reduction, untrusted code execution) may justify an early separate service — still via ADR.
- **AK-Core mapping:** Part 1 P9; Part 11.2 "Modular monolith… Microservices only via ADR with measured need" (PRESENT). CI check for new apps: GAP.
- **Sources:** https://www.martinfowler.com/bliki/MonolithFirst.html (located) ; https://www.martinfowler.com/articles/dont-start-monolith.html (located, counterpoint)
- **Confidence:** MEDIUM.

#### RD-CCA-014 — Two-dimensional Nx tag taxonomy with `depConstraints`
- **Practice:** Every project has a `scope:` (module/bounded context) and a `type:` (feature, ui, data-access, domain, util, contracts) tag, plus `platform:`; constraints allow only intended directions.
- **Rationale:** Nx tags turn the intended architecture into a lint error. Untagged projects cannot depend on anything unless `*` is allowed.
- **Prevents:** UI importing data-access of another scope; domain importing infrastructure; kernel importing product code.
- **Enforceable rule:** `@nx/enforce-module-boundaries` with `depConstraints` per dimension, e.g. `{ sourceTag: 'type:domain', onlyDependOnLibsWithTags: ['type:domain','type:util'] }`, `{ sourceTag: 'scope:orders', onlyDependOnLibsWithTags: ['scope:orders','scope:shared'] }`; kernel rule: `kernel:*` must not depend on `scope:product-*`. CI: lint error = merge blocked. For non-TS projects, Nx Conformance `@nx/conformance/enforce-project-boundaries` (Nx Enterprise feature).
- **When NOT to apply:** Do not invent more than 3 dimensions; tag sprawl becomes unmaintainable.
- **AK-Core mapping:** Part 8.1 tags `kernel:<slug>` and `platform:<…>` (PRESENT); Part 7.5 "Nx module-boundary lint" (PRESENT). A `type:` (layer) dimension is not defined (GAP).
- **Sources:** https://nx.dev/docs/features/enforce-module-boundaries ; https://nx.dev/docs/guides/enforce-module-boundaries/tag-multiple-dimensions (located) ; https://nx.dev/docs/guides/enforce-module-boundaries/ban-dependencies-with-tags.md (located)
- **Confidence:** HIGH.

#### RD-CCA-015 — Zero import cycles at file and project level
- **Practice:** No circular dependencies between files, libs or modules.
- **Rationale:** Cycles make initialization order fragile (ESM especially), block extraction and hide coupling.
- **Prevents:** `A → B → A` through barrels; NestJS `forwardRef` sprawl.
- **Enforceable rule:** dependency-cruiser `forbidden: [{ name: 'no-circular', severity: 'error', from: {}, to: { circular: true } }]`; Knip `--cycles` as a second signal; NestJS `forwardRef(` usage allowed only with an inline reason (`no-restricted-syntax`, custom).
- **When NOT to apply:** Type-only cycles can be tolerated (`dependencyTypesNot: ['type-only']`) if they do not exist at runtime — document in the rule.
- **AK-Core mapping:** Part 7.5 "dependency-cruiser rules: no cycles" (PRESENT).
- **Sources:** https://raw.githubusercontent.com/sverweij/dependency-cruiser/HEAD/doc/rules-reference.md ; Knip issue types (Context7)
- **Confidence:** HIGH.

#### RD-CCA-016 — Hexagonal layering inside complex modules
- **Practice:** `domain/` (no framework imports) ← `application/` (use cases, ports) ← `infrastructure/` and `interface/`. Dependencies point inward.
- **Rationale:** Business rules become testable without NestJS/TypeORM; adapters are replaceable.
- **Prevents:** TypeORM decorators on domain entities leaking persistence concerns into rules; controllers with business logic.
- **Enforceable rule:** dependency-cruiser: `from: { path: '/domain/' }, to: { path: '(@nestjs|typeorm|/infrastructure/|/interface/)' }` → error; `from: { path: '/application/' }, to: { path: '/infrastructure/|/interface/' }` → error; `required` rule: every `interface/**/*.controller.ts` must reach an `application/` use case.
- **When NOT to apply:** Simple CRUD modules may use thinner layering, documented in the module README (as the spec already allows).
- **AK-Core mapping:** Part 11.2 hexagonal rule (PRESENT); Part 7.5 "domain layer imports no framework/infrastructure" (PRESENT).
- **Sources:** https://raw.githubusercontent.com/sverweij/dependency-cruiser/HEAD/doc/rules-reference.md ; https://en.wikipedia.org/wiki/Hexagonal_architecture_(software) (located)
- **Confidence:** HIGH.

#### RD-CCA-017 — Ports owned by the application, adapters by infrastructure
- **Practice:** Port interfaces are declared where they are consumed (`application/ports`), never in `infrastructure/`; DI tokens bind adapters at module composition.
- **Rationale:** Dependency inversion only holds if the abstraction lives on the policy side.
- **Prevents:** "Ports" that are just re-exported TypeORM repositories.
- **Enforceable rule:** dependency-cruiser: no file under `application/` imports from `infrastructure/` (016); lint: `typeorm` imports allowed only under `infrastructure/**` and `*.migration.ts` (`no-restricted-imports` with overrides).
- **When NOT to apply:** Same exception as 016.
- **AK-Core mapping:** Part 11.2, Part 12.3 "Repository pattern behind module ports" (PRESENT); import restriction GAP.
- **Sources:** https://alistaircockburn.com/Articles/Hexagonal-Architecture (located)
- **Confidence:** MEDIUM.

#### RD-CCA-018 — Module public API only (no deep imports)
- **Practice:** Other modules import a module only through its facade entry point.
- **Rationale:** Encapsulation is what makes a modular monolith modular.
- **Prevents:** `import { OrderEntity } from '@app/orders/src/infrastructure/...'`.
- **Enforceable rule:** Nx `@nx/enforce-module-boundaries` flags deep imports into other projects' internals; dependency-cruiser `forbidden` rule: cross-module paths must end at `index.ts`.
- **When NOT to apply:** Tests of the same module.
- **AK-Core mapping:** Part 8.1 "other modules never import internals" (PRESENT); Part 7.5 (PRESENT).
- **Sources:** https://nx.dev/docs/features/enforce-module-boundaries
- **Confidence:** HIGH.

#### RD-CCA-019 — No shared tables, no cross-module joins or repository access
- **Practice:** Each module owns its tables; other modules read via facade, events or read models.
- **Rationale:** Shared schema is the strongest coupling there is; it defeats module extraction.
- **Prevents:** Reporting queries joining five modules' tables inside application code.
- **Enforceable rule:** `module.manifest.yaml` lists owned entities; CI check: every TypeORM entity belongs to exactly one manifest; static check that QueryBuilder/raw SQL in module X does not reference tables owned by Y (SQL table-name scan, custom); dependency-cruiser "no cross-module repository imports".
- **When NOT to apply:** A dedicated reporting module with read-only views, documented by ADR.
- **AK-Core mapping:** Part 8.1 "Owned tables only; no cross-module foreign writes"; Part 11.2 "no cross-module joins"; Part 7.5 (PRESENT). Raw SQL table scan: GAP.
- **Sources:** https://martinfowler.com/bliki/BoundedContext.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-020 — Asynchronous integration through the outbox with versioned event schemas
- **Practice:** Cross-module side effects are domain events written in the same transaction (outbox), delivered at least once, consumed idempotently; event payloads are Zod-schema'd and versioned (`entity.event.v1`).
- **Rationale:** Avoids dual writes and tight temporal coupling.
- **Prevents:** Calling another module's facade after commit and losing the call on crash.
- **Enforceable rule:** Lint/review: no `EventEmitter`/BullMQ `add()` in use cases except through the outbox port; contract test per event schema; consumer idempotency test (same event twice → one effect).
- **When NOT to apply:** Pure in-process notifications without durability needs (UI cache invalidation) may use in-memory events.
- **AK-Core mapping:** Part 8.1 Events via outbox; Part 11.2; Part 13.1 versioned event names (PRESENT). Consumer idempotency test: PARTIAL (inbox for webhooks only).
- **Sources:** none fetched this session.
- **Confidence:** LOW (established practice; verify).

#### RD-CCA-021 — Bounded contexts = modules, with a context map
- **Practice:** Each module is a bounded context with its own ubiquitous language; a context map records relationships (customer/supplier, conformist, anticorruption layer).
- **Rationale:** Fowler: bounded contexts are the central DDD pattern for dividing large models.
- **Prevents:** One `Customer` entity serving billing, CRM and auth with conflicting meanings.
- **Enforceable rule:** `docs/06-architecture/context-map.md` (or C4 container view) lists every module and its upstream/downstream relations; CI check that every `scope:` tag appears in the map.
- **When NOT to apply:** Lite projects with 2–3 modules: a short table in the TRD suffices.
- **AK-Core mapping:** Part 11.2 "Each bounded context is a module" (PRESENT); context map artifact GAP.
- **Sources:** https://martinfowler.com/bliki/BoundedContext.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-022 — Tactical DDD only where the domain is complex
- **Practice:** Aggregates, value objects and domain events for rich domains (money, inventory, scheduling); transaction-script/CRUD for simple ones.
- **Rationale:** DDD tactical patterns add code and indirection; they pay off only with real invariants.
- **Prevents:** Aggregate-root ceremony around a settings table.
- **Enforceable rule:** Module README declares `architecture: hexagonal | thin-crud` with justification; fitness function verifies the declared shape (dependency-cruiser rules applied only to `hexagonal` modules).
- **When NOT to apply:** n/a (this item is itself the anti-dogma rule).
- **AK-Core mapping:** Part 11.2 "Simple CRUD modules may use a thinner layering, documented in the module README" (PRESENT). Machine-readable declaration: GAP.
- **Sources:** https://martinfowler.com/bliki/BoundedContext.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-023 — CQRS only for specific portions, never by default
- **Practice:** Separate read models only where read/write shapes or loads diverge strongly (reporting, search, dashboards).
- **Rationale:** Fowler: "for most systems CQRS adds risky complexity"; "CQRS should only be used on specific portions of a system".
- **Prevents:** Command bus + query bus + handlers for every CRUD endpoint (a common NestJS `@nestjs/cqrs` overuse).
- **Enforceable rule:** ADR required to introduce CQRS or event sourcing in a module; lint: `@nestjs/cqrs` import allowed only in modules listed in an allowlist file.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** No mention of CQRS in AK-CORE.md (GAP); Part 11.2 "use read models or a reporting module" (PARTIAL).
- **Sources:** https://www.martinfowler.com/bliki/CQRS.html ; https://msdn.microsoft.com/library/jj591573(v=pandp.10) (located)
- **Confidence:** HIGH.

#### RD-CCA-024 — Functional core, imperative shell
- **Practice:** Decisions (pricing, eligibility, state transitions) are pure functions over values; the shell does I/O, then calls the core, then persists.
- **Rationale:** Pure cores are trivially unit- and property-testable and safe to reason about.
- **Prevents:** Domain logic interleaved with awaits on repositories and HTTP calls.
- **Enforceable rule:** Lint scoped to `domain/**`: ban `async`/`await`, `Date.now`, `Math.random`, `new Date()` without argument, and imports of I/O libs (`no-restricted-syntax`, `no-restricted-globals`, `no-restricted-imports`); time/IDs injected via ports.
- **When NOT to apply:** Thin CRUD modules; performance-critical streaming code.
- **AK-Core mapping:** GAP (no purity rule for domain).
- **Sources:** https://l-lin.github.io/architecture/functional-core-imperative-shell (located) ; https://blogs.perl.org/users/mascip/2014/06/functional-core-imperative-shell-explanation-with-code.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-025 — Depend in the direction of stability
- **Practice:** Volatile code depends on stable code, never the reverse (Stable Dependencies Principle).
- **Rationale:** dependency-cruiser implements Martin's instability metric (`moreUnstable`).
- **Prevents:** Kernel/core libs depending on frequently changing feature libs.
- **Enforceable rule:** dependency-cruiser rule `{ name: 'sdp', severity: 'warn', from: { path: '^libs/kernel' }, to: { moreUnstable: true } }` (warn first, error in Enterprise).
- **When NOT to apply:** Early prototyping; metric is noisy for very small graphs.
- **AK-Core mapping:** GAP.
- **Sources:** https://raw.githubusercontent.com/sverweij/dependency-cruiser/HEAD/doc/rules-reference.md
- **Confidence:** HIGH.

#### RD-CCA-026 — ADRs for significant, hard-to-reverse decisions
- **Practice:** Context, options, decision, consequences, status; superseded not edited; linked from code.
- **Rationale:** Prevents decision amnesia and re-litigation; reviewers can check code against decisions.
- **Prevents:** "Why do we use X?" archaeology; silent divergence from decisions.
- **Enforceable rule:** CI: ADR files follow template (front matter `status: proposed|accepted|superseded|deprecated`, `date`, `supersedes`); a PR that changes `package.json` major versions, adds a deployable, or adds a datastore must reference an ADR ID in its description.
- **When NOT to apply:** Reversible, local decisions (library-internal refactors) — a PR description is enough.
- **AK-Core mapping:** Part 7.1/7.3, Appendix D.1 (PRESENT); PR-to-ADR linkage check GAP.
- **Sources:** AK-CORE.md 29.2 lists adr.github.io (not fetched).
- **Confidence:** LOW (re-verify reference).

#### RD-CCA-027 — Fitness functions for the top architecture characteristics (mapped to ISO/IEC 25010:2023)
- **Practice:** Each top characteristic is written as a quality-attribute scenario with a response measure and protected by ≥ 1 automated fitness function; characteristics use ISO/IEC 25010:2023 vocabulary (9 characteristics incl. new *Safety*; *Interaction capability* replaces Usability; *Flexibility* replaces Portability, with *Scalability*; *Resistance* under Security).
- **Rationale:** Makes architecture testable and auditable; ISO vocabulary avoids ambiguous "-ilities".
- **Prevents:** Architecture that erodes silently; NFRs without measures.
- **Enforceable rule:** CI job `fitness` fails on any red function; TRD lint: every NFR has `iso25010:` tag and a numeric response measure.
- **When NOT to apply:** Do not create fitness functions for characteristics not in the top 5; they become noise.
- **AK-Core mapping:** Part 7.5 (PRESENT, strong); Part 5 TRD "NFR mapped to ISO/IEC 25010:2023" (PRESENT). NFR lint for numeric measures: GAP.
- **Sources:** https://www.sonarsource.com/resources/library/iso-iec-25010-explained/ ; https://www.iso.org/standard/78176.html (located)
- **Confidence:** HIGH (ISO summary fetched).

### C. Type safety

#### RD-CCA-028 — Strict compiler beyond `strict`
- **Practice:** `strict` (TS 6.0 default true) plus: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals`, `noUnusedParameters`.
- **Rationale:** `strict` already covers `strictNullChecks`, `noImplicitAny`, `useUnknownInCatchVariables`, etc.; the extra flags close common runtime-undefined holes.
- **Prevents:** `arr[i].x` crashes, `{ a: undefined }` vs missing-key bugs, accidental overrides.
- **Enforceable rule:** `tsconfig.base.json` committed with those flags; CI check that no project `tsconfig*.json` overrides them to `false` (JSON scan).
- **When NOT to apply:** `exactOptionalPropertyTypes` can clash with some third-party typings; allow per-project opt-out with ADR. Generated code may be excluded.
- **AK-Core mapping:** Part 11.1 "`strict: true`; `noUncheckedIndexedAccess` on" (PARTIAL); other flags GAP.
- **Sources:** https://typescriptlang.org/tsconfig (fetched; also confirms TS 6.0: `strict` default true, `noUncheckedSideEffectImports` default true, `types` default `[]`, `baseUrl` deprecated)
- **Confidence:** HIGH.

#### RD-CCA-029 — No `any`, no unsafe flows
- **Practice:** Use `unknown` and narrow; `any` only in quarantined adapters with a reason.
- **Rationale:** One `any` disables checking transitively.
- **Prevents:** Untyped JSON flowing into domain logic.
- **Enforceable rule:** typescript-eslint `strictTypeChecked` shared config (includes `no-explicit-any` and the `no-unsafe-*` family — verify exact membership per version); count of `eslint-disable` for these rules tracked (088).
- **When NOT to apply:** Type-level library code (generics utilities) may need `any` internally — isolated with a reason.
- **AK-Core mapping:** Part 11.1 "No unjustified `any`" (PRESENT, not enforced); typed lint config GAP.
- **Sources:** typescript-eslint shared configs (Context7: docs/users/Shared_Configurations.mdx)
- **Confidence:** HIGH (config exists); membership MEDIUM.

#### RD-CCA-030 — Exhaustiveness checks
- **Practice:** Every `switch` over a union handles all members; `default` does not silently swallow new members.
- **Rationale:** Adding a status to a union must break the build where it is not handled.
- **Prevents:** New enum value falls into `default` and does the wrong thing.
- **Enforceable rule:** `@typescript-eslint/switch-exhaustiveness-check` with `{ allowDefaultCaseForExhaustiveSwitch: false, considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true }`; plus an `assertNever(x: never)` helper.
- **When NOT to apply:** Open sets (admin-managed lookup tables) are not unions — use lookups.
- **AK-Core mapping:** GAP.
- **Sources:** https://typescript-eslint.io/rules/switch-exhaustiveness-check (located); options verified via Context7 (source file `switch-exhaustiveness-check.ts`)
- **Confidence:** HIGH.

#### RD-CCA-031 — Branded identifiers and value types
- **Practice:** `UserId`, `OrderId`, `Money`, `Email` as branded types created only by parsers.
- **Rationale:** Prevents mixing IDs/units at compile time.
- **Prevents:** `cancelOrder(userId)` compiling.
- **Enforceable rule:** Lint: ban `as UserId` casts outside `*.brand.ts`/parsers (`no-restricted-syntax` on `TSAsExpression` with branded target, custom); Zod `.brand<'UserId'>()` in contracts *(verify Zod 4 API)*.
- **When NOT to apply:** Internal loop indices, UI-only display strings.
- **AK-Core mapping:** Part 11.1 "Branded types (`UserId`, `OrderId`)" (PRESENT); cast ban GAP.
- **Sources:** https://cekrem.github.io/posts/parse-dont-validate-typescript (located)
- **Confidence:** MEDIUM.

#### RD-CCA-032 — Parse, don't validate, at every boundary
- **Practice:** Input at HTTP, queue, webhook, env, file and DB-JSONB boundaries is parsed into typed values with a strict schema (unknown keys rejected); the core never sees raw input.
- **Rationale:** Parsing produces evidence in the type; validation that returns `boolean` is forgotten.
- **Prevents:** Mass assignment, prototype pollution, shotgun validation.
- **Enforceable rule:** Custom lint: every controller handler parameter decorated with `@Body/@Query/@Param` has a `schema` option (NestJS 12 Standard Schema); Spectral rule `additionalProperties: false` on request bodies; BullMQ processors parse `job.data` with a schema (custom lint).
- **When NOT to apply:** Trusted internal pure functions after the boundary — do not re-validate everywhere.
- **AK-Core mapping:** Part 11.1 Zod + Standard Schema `strict()` (PRESENT); Part 19.2 "validation at edges" (PRESENT); queue/JSONB parsing lint GAP.
- **Sources:** https://cekrem.github.io/posts/parse-dont-validate-typescript (located)
- **Confidence:** MEDIUM.

#### RD-CCA-033 — `unknown` in catch and only `Error` objects thrown
- **Practice:** Catch variables are `unknown` and narrowed; only `Error` subclasses are thrown or rejected.
- **Rationale:** Throwing strings loses stacks; assuming `e.message` crashes.
- **Prevents:** `throw 'not found'`, `catch (e: any)`.
- **Enforceable rule:** TS `useUnknownInCatchVariables` (in `strict`); typescript-eslint `only-throw-error`, `prefer-promise-reject-errors`, `use-unknown-in-catch-callback-variable` *(verify names)*.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** GAP (no rule).
- **Sources:** https://typescriptlang.org/tsconfig
- **Confidence:** HIGH (TS flag); lint names MEDIUM.

#### RD-CCA-034 — No floating or misused promises
- **Practice:** Every promise is awaited, returned, or explicitly `void`-ed with a reason.
- **Rationale:** Floating promises swallow errors and break transaction boundaries.
- **Prevents:** Unawaited `repository.save()` inside a use case; async callbacks passed to `forEach`.
- **Enforceable rule:** `@typescript-eslint/no-floating-promises: error`, `@typescript-eslint/no-misused-promises: error`, `@typescript-eslint/await-thenable: error`.
- **When NOT to apply:** Fire-and-forget telemetry — must use `void` and a `.catch` handler.
- **AK-Core mapping:** GAP.
- **Sources:** https://typescript-eslint.io/rules/no-floating-promises (located)
- **Confidence:** HIGH (rule exists); MEDIUM for companions.

#### RD-CCA-035 — Immutability by default
- **Practice:** `const`, `readonly` properties and arrays, `as const` for literals, no mutation of inputs; mutation localized and named.
- **Rationale:** Reduces aliasing bugs; enables safe sharing (Angular signals, caches).
- **Prevents:** A shared config object mutated by one request.
- **Enforceable rule:** `prefer-const`; `@typescript-eslint/prefer-readonly`; `no-param-reassign: ["error", { props: true }]`; Zod-inferred DTOs wrapped as `Readonly<…>` at the facade *(lint rule names: verify)*.
- **When NOT to apply:** Hot loops/buffers where copying costs matter (measure first); TypeORM entity hydration.
- **AK-Core mapping:** GAP.
- **Sources:** none fetched this session.
- **Confidence:** LOW.

#### RD-CCA-036 — No non-null assertions or silent type escapes
- **Practice:** No `!`; no `@ts-ignore`; `@ts-expect-error` only with a description.
- **Rationale:** Escapes accumulate silently and survive refactors.
- **Prevents:** Runtime `undefined` behind `user!.id`.
- **Enforceable rule:** `@typescript-eslint/no-non-null-assertion: error`; `@typescript-eslint/ban-ts-comment` with `ts-expect-error: 'allow-with-description'`, `minimumDescriptionLength: 10` *(verify option names)*.
- **When NOT to apply:** Test files may allow `!` after an explicit `expect(x).toBeDefined()`.
- **AK-Core mapping:** GAP.
- **Sources:** none fetched this session.
- **Confidence:** MEDIUM (well-known rules; options unverified).

#### RD-CCA-037 — Make illegal states unrepresentable
- **Practice:** Discriminated unions for state (`{ status: 'paid', paidAt } | { status: 'pending' }`), state machines with explicit transitions.
- **Rationale:** Types prevent half-valid objects; pairs with 030.
- **Prevents:** `paidAt` set on a pending order; boolean flag explosions.
- **Enforceable rule:** Review item: "No ≥ 2 boolean flags describing one lifecycle"; transition table unit-tested exhaustively (property test 066).
- **When NOT to apply:** Persistence shape may stay flat (DB columns) — map at the repository.
- **AK-Core mapping:** Part 12.2 "Explicit state machine per aggregate" (PRESENT at data level); code-level guidance GAP.
- **Sources:** none fetched.
- **Confidence:** LOW.

#### RD-CCA-038 — Explicit types on public module APIs
- **Practice:** Exported functions/facades declare parameter and return types; consider `isolatedDeclarations` for libs.
- **Rationale:** Prevents accidental API changes via inference; speeds builds.
- **Prevents:** A facade's return type widening silently after an internal change.
- **Enforceable rule:** `@typescript-eslint/explicit-module-boundary-types` on `libs/**` *(verify)*; optional `isolatedDeclarations: true` on publishable libs.
- **When NOT to apply:** Apps and tests; internal functions where inference is clearer.
- **AK-Core mapping:** GAP.
- **Sources:** https://typescriptlang.org/tsconfig (index lists `isolatedDeclarations`; its description was not read)
- **Confidence:** MEDIUM.

#### RD-CCA-039 — ESM and import hygiene
- **Practice:** `verbatimModuleSyntax`, `import type` for types, no side-effect imports without intent, consistent extensions for ESM.
- **Rationale:** NestJS 12 ESM; type-only imports avoid runtime cycles and accidental side effects.
- **Prevents:** Runtime import of type-only modules creating cycles; missing side-effect files.
- **Enforceable rule:** tsconfig `verbatimModuleSyntax: true`; `@typescript-eslint/consistent-type-imports: error` *(verify)*; TS 6.0 `noUncheckedSideEffectImports` (default true) kept on.
- **When NOT to apply:** CommonJS-only dependencies (ADR per Part 11.1).
- **AK-Core mapping:** Part 11.1 ESM (PRESENT); flags GAP.
- **Sources:** https://typescriptlang.org/tsconfig
- **Confidence:** MEDIUM (flag names seen in index; semantics of `verbatimModuleSyntax` not read this session).

### D. Error handling as design

#### RD-CCA-040 — Expected failures are values; bugs are exceptions
- **Practice:** Use cases return `Result<T, DomainError>` for business outcomes (not found, conflict, rule violated); exceptions only for unexpected faults.
- **Rationale:** Callers are forced by types to handle business outcomes; exceptions stay meaningful.
- **Prevents:** `try/catch` used as control flow; unhandled "insufficient balance" turning into 500.
- **Enforceable rule:** Lint: in `domain/**` and `application/**`, `throw` only of `InvariantViolation`/`Unexpected*` classes (`no-restricted-syntax`, custom); a "must-use result" check (custom rule or `@typescript-eslint/no-unused-expressions` + wrapper) so results are not ignored.
- **When NOT to apply:** Infrastructure adapters can throw; the application maps them.
- **AK-Core mapping:** Part 11.1 "`Result<T, DomainError>`… Recorded as an ADR" (PRESENT); enforcement GAP.
- **Sources:** none fetched this session.
- **Confidence:** LOW.

#### RD-CCA-041 — Never swallow errors
- **Practice:** Every `catch` rethrows, converts to a typed error, or handles with a documented fallback plus a log/metric.
- **Rationale:** Silent failure is the most expensive failure mode.
- **Prevents:** `catch {}`; `catch (e) { console.log(e) }` then continue.
- **Enforceable rule:** `no-empty` (with `allowEmptyCatch: false`); custom/`no-restricted-syntax` rule: `CatchClause` whose body lacks `throw`, `return`, or a logger call → error; `no-console` (Part 11.1 "No `console.log`").
- **When NOT to apply:** Best-effort cleanup in `finally` — still log at debug.
- **AK-Core mapping:** Part 11.1 "No `console.log`" (PRESENT, not enforced); swallow rule GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-042 — RFC 9457 Problem Details at the edge, with stable codes
- **Practice:** All HTTP errors are `application/problem+json` with `type`, `title`, `status`, `detail`, `instance` plus extension `code`, `errors[]`, `traceId`; problem `type` URIs documented; no stack traces.
- **Rationale:** RFC 9457 (obsoletes 7807) gives clients a uniform error shape; it warns against exposing implementation details.
- **Prevents:** Ad-hoc `{ error: 'x' }` bodies; leaked stack traces.
- **Enforceable rule:** Spectral rule: every 4xx/5xx response references the shared `Problem` schema with media type `application/problem+json`; contract test: forced error per route returns that schema; E2E check that `detail` never contains `at ` stack frames.
- **When NOT to apply:** Health/metrics endpoints; streaming endpoints mid-stream.
- **AK-Core mapping:** Part 11.2 "Errors… RFC 9457"; Part 13.1 (PRESENT); Part 13.2 Spectral "error schemas" (PRESENT). Stack-leak test GAP.
- **Sources:** https://datatracker.ietf.org/doc/html/rfc9457
- **Confidence:** HIGH.

#### RD-CCA-043 — Preserve causes across layers
- **Practice:** Wrap with `new XError(msg, { cause })`; log the chain once at the edge.
- **Rationale:** Root cause survives mapping; avoids double logging.
- **Prevents:** "Something went wrong" with no origin; same error logged five times.
- **Enforceable rule:** `preserve-caught-error` style lint *(rule availability: verify)* or custom: rethrows inside `catch (e)` must pass `{ cause: e }`; logging only in the global exception filter and job wrapper (review item).
- **When NOT to apply:** When the cause contains secrets/PII — redact before wrapping.
- **AK-Core mapping:** GAP.
- **Sources:** none fetched.
- **Confidence:** LOW.

#### RD-CCA-044 — Fail fast on invalid configuration
- **Practice:** Config parsed by a schema at boot; process exits non-zero on invalid/missing values; no `process.env` reads elsewhere.
- **Rationale:** Misconfiguration found at deploy, not at the first payment.
- **Prevents:** `undefined` API keys discovered in production traffic.
- **Enforceable rule:** `no-restricted-properties` on `process.env` outside `config/**`; boot test in CI with an empty env expects exit code ≠ 0.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 11.1 "Typed config validated by a Zod schema at boot" (PRESENT); `process.env` lint GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

### E. API design

#### RD-CCA-045 — One contract source, generated OpenAPI, drift fails CI
- **Practice:** Zod schemas in `libs/contracts` generate validation, types and OpenAPI; the committed spec is regenerated in CI and diffed.
- **Rationale:** Single source removes drift between docs, server and clients.
- **Prevents:** Swagger that lies; hand-written client types.
- **Enforceable rule:** CI: regenerate `openapi.yaml`; `git diff --exit-code` on it.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 11.1, 11.4, 13.2 "CI regenerates it and fails on unreviewed diff" (PRESENT).
- **Sources:** none fetched (spec-internal).
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-046 — API style guide as executable lint
- **Practice:** Naming, required descriptions/examples, security on every operation, pagination shape, error schema — all as a Spectral ruleset.
- **Rationale:** Consistency across 30 modules cannot rely on review.
- **Prevents:** Mixed casing, undocumented operations, endpoints without security.
- **Enforceable rule:** Spectral with AK ruleset, `--fail-severity=warn` on changed operations.
- **When NOT to apply:** Internal admin-only debug endpoints should still be linted; exceptions recorded inline in the ruleset.
- **AK-Core mapping:** Part 13.2 (PRESENT).
- **Sources:** https://raw.githubusercontent.com/stoplightio/spectral/develop/README.md (located); https://github.com/stoplightio/spectral/blob/13291133b5b8ab853e9e911bc85e3241c67a3b16/docs/guides/4-custom-rulesets.md (located)
- **Confidence:** MEDIUM.

#### RD-CCA-047 — Breaking-change detection against the last release
- **Practice:** Diff the spec against the last released tag; breaking changes need a new major version or an approved exception.
- **Rationale:** Hyrum's-law consumers break on any observable change.
- **Prevents:** Removing a field or tightening a request schema in a minor release.
- **Enforceable rule:** `oasdiff breaking base.yaml head.yaml --fail-on ERR` *(flag syntax: verify against the pinned version)*.
- **When NOT to apply:** Pre-1.0 internal APIs with a single client deployed atomically (document in TRD).
- **AK-Core mapping:** Part 7.5, 13.2, 21.4 (PRESENT).
- **Sources:** https://www.github.com/Tufin/oasdiff (located); https://github.com/tufin/oasdiff/blob/v1.10.16/BREAKING-CHANGES.md (located)
- **Confidence:** MEDIUM.

#### RD-CCA-048 — Versioning and deprecation lifecycle
- **Practice:** `/api/v1` major in URI; additive changes only within a major; `Deprecation` and `Sunset` headers before removal.
- **Rationale:** Predictable evolution for mobile clients that cannot be force-updated.
- **Prevents:** Silent removals breaking old Expo builds.
- **Enforceable rule:** Spectral rule: operations marked `deprecated: true` must declare `Sunset` response header; CI fails if a sunset date in the past still has the route.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 13.1 (PRESENT); sunset-date check GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-049 — Bounded, cursor-based pagination on every list
- **Practice:** All list endpoints paginate; `limit` has a default and a hard maximum; cursor opaque.
- **Rationale:** Unbounded lists are latent outages.
- **Prevents:** `GET /orders` returning 2 million rows.
- **Enforceable rule:** Spectral: every `GET` returning an array has `limit` with `maximum` ≤ 100 (proposal) and `nextCursor` in the response; integration test asserts 400 for `limit` above max.
- **When NOT to apply:** Small fixed enumerations (countries) — mark `x-unpaginated: true` with reason.
- **AK-Core mapping:** Part 11.2 "pagination mandatory on lists", Part 13.1 cursor default (PRESENT); hard maximum not stated (GAP).
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-050 — Idempotency keys with defined reuse semantics
- **Practice:** Non-idempotent creates of value accept `Idempotency-Key`; store request fingerprint + response; same key + different payload → 422; retry while in flight → 409; publish expiry policy.
- **Rationale:** The IETF httpapi draft (draft-ietf-httpapi-idempotency-key-header-09, 21 Nov 2026, still an Internet-Draft) defines these semantics; aligning avoids bespoke behavior.
- **Prevents:** Double charges on client retry; replay of a key with a different body returning the wrong result.
- **Enforceable rule:** Integration test template per idempotent route: (a) replay returns identical response, (b) different payload → 422, (c) concurrent duplicate → 409; Spectral: annotated routes document the header.
- **When NOT to apply:** Naturally idempotent operations (PUT by ID, DELETE).
- **AK-Core mapping:** Part 11.2 "stores the result for replay (24–72 h)"; Part 13.1 (PRESENT). 422/409 semantics and fingerprinting: GAP.
- **Sources:** https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
- **Confidence:** HIGH (draft status: not an RFC; may change).

#### RD-CCA-051 — Optimistic concurrency on human-edited resources
- **Practice:** `ETag` + `If-Match`; `version` column; 412 on mismatch; 428 if missing where required.
- **Rationale:** Prevents lost updates.
- **Prevents:** Two admins overwriting each other.
- **Enforceable rule:** Integration test: stale `If-Match` → 412; Spectral: `PUT/PATCH` on resources tagged `x-human-edited` require `If-Match`.
- **When NOT to apply:** Append-only or system-only writes.
- **AK-Core mapping:** Part 11.2, 13.1 (PRESENT); test template GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-052 — Allowlisted filtering and sorting
- **Practice:** Only documented fields can be filtered/sorted; values parsed by schema; mapped to indexed columns.
- **Rationale:** Prevents injection and unindexed scans.
- **Prevents:** `sort=password_hash`; `filter[anything]` building dynamic SQL.
- **Enforceable rule:** Zod enum for `sort` and `filter` keys per route; test that unknown field → 400.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 13.1 "allowlisted fields only" (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-053 — Strict response shapes (do not leak unspecified behavior)
- **Practice:** Responses are serialized through the response schema (strip unknown fields); entities never returned directly.
- **Rationale:** Anything observable becomes a contract (Hyrum's law); leaking entity fields leaks data.
- **Prevents:** `password_hash` or internal flags in JSON; accidental contract growth.
- **Enforceable rule:** Lint: controllers must not return TypeORM entity types (custom type-aware rule); contract test validates responses against schema with `additionalProperties: false`.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** PARTIAL (Part 11.4 shared contracts); response-serialization rule GAP.
- **Sources:** none fetched.
- **Confidence:** LOW.

### F. Data design

#### RD-CCA-054 — Invariants as database constraints
- **Practice:** `NOT NULL`, `CHECK`, `UNIQUE` (partial where soft delete), FKs inside a module, exclusion constraints for overlaps; the app validates too, but the DB is the last guard.
- **Rationale:** Constraints hold under concurrency, scripts and future code.
- **Prevents:** Duplicate bookings under race; negative stock.
- **Enforceable rule:** Schema test (Testcontainers): introspect `information_schema` — every `*_id` column has FK or is listed as cross-module reference; every enum-like `text` column has a `CHECK`; money columns `bigint`.
- **When NOT to apply:** Cross-module references (IDs without FK, by design).
- **AK-Core mapping:** Part 12.2 (PRESENT, detailed); schema introspection test GAP.
- **Sources:** none fetched (spec-internal).
- **Confidence:** MEDIUM.

#### RD-CCA-055 — Reviewed, single-purpose, reversible migrations
- **Practice:** Generated then hand-reviewed; one logical change; `up` and `down` or documented irreversibility.
- **Rationale:** ORMs render renames as drop+add.
- **Prevents:** Data loss from autogenerated SQL.
- **Enforceable rule:** CI: migration file name pattern; `down` present or `// irreversible: <reason>`; up → down → up on empty DB.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 12.3, 12.7 (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-056 — Expand → migrate → contract
- **Practice:** Breaking schema changes span releases.
- **Rationale:** Zero-downtime deploys require old and new code to run against one schema.
- **Prevents:** Dropping a column still read by the previous release.
- **Enforceable rule:** Migration lint: drop/rename of a column in the same release where the column is still referenced in entity code → error (custom scan); SCR required.
- **When NOT to apply:** Pre-production environments with no running traffic.
- **AK-Core mapping:** Part 12.6 (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-057 — Automated migration linting
- **Practice:** Lint SQL for dangerous operations before merge.
- **Rationale:** Lock-taking DDL is the top cause of migration incidents.
- **Prevents:** Non-concurrent index creation on big tables, `NOT NULL` without default, type changes that rewrite tables.
- **Enforceable rule:** Squawk on generated SQL (rules such as `require-concurrent-index-creation`, `adding-not-nullable-field`, `ban-drop-column`, `renaming-column`, `changing-column-type`, `constraint-missing-not-valid` — *names from memory; verify against the pinned squawk version*).
- **When NOT to apply:** Tables created in the same migration (no data yet) — squawk supports excluding.
- **AK-Core mapping:** Part 12.7 "migration lint" (PRESENT; tool unnamed). Tool choice GAP.
- **Sources:** https://github.com/sbdchd/squawk (located; README fetch failed — budget)
- **Confidence:** MEDIUM.

#### RD-CCA-058 — Lock-safe DDL and timeouts
- **Practice:** `CREATE INDEX CONCURRENTLY`; add constraints `NOT VALID` then `VALIDATE`; set `lock_timeout`/`statement_timeout` in migrations; batch backfills.
- **Rationale:** Keeps write traffic flowing during deploys.
- **Prevents:** Table-wide locks queueing all writes.
- **Enforceable rule:** Migration template sets `SET lock_timeout = '5s'` *(value proposal)*; TypeORM migrations using `CONCURRENTLY` must set `transaction = false` *(verify TypeORM 1.x API)*; squawk rules (057).
- **When NOT to apply:** Small lookup tables (< 10k rows) where locks are negligible.
- **AK-Core mapping:** Part 12.6 "without `CONCURRENTLY` (indexes) or batching" (PRESENT); timeouts GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-059 — Correct types for money and time
- **Practice:** Money in integer minor units + currency; `timestamptz` UTC; dates as `date`.
- **Rationale:** Floats and naive timestamps are classic defect sources.
- **Prevents:** Rounding drift; DST bugs.
- **Enforceable rule:** Schema introspection test: no `real/double precision/numeric` columns named `*amount*|*price*`; no `timestamp without time zone`; lint: ban `number` type on properties named `amount|price` in contracts (custom).
- **When NOT to apply:** Scientific measurements (not money).
- **AK-Core mapping:** Part 12.2, 13.1 (PRESENT); automated check GAP.
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified rule); check is a proposal.

#### RD-CCA-060 — N+1 detection by query-count assertions
- **Practice:** Integration tests for list endpoints assert the number of SQL queries is constant in N.
- **Rationale:** N+1 hides in ORMs and only appears at scale.
- **Prevents:** Lazy relation loading per row.
- **Enforceable rule:** Test helper counting queries via TypeORM logger; assertion `queries(n=50) == queries(n=5)`; `eager: true` banned (lint on decorator options).
- **When NOT to apply:** Admin export jobs designed for streaming.
- **AK-Core mapping:** Part 11.2, 12.3, 7.5 (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-061 — Index the access paths; EXPLAIN the hot queries
- **Practice:** Indexes for every FK and filter/sort allowlist field; composite indexes start with `tenant_id`; EXPLAIN plans for top queries checked in CI against seeded volume.
- **Rationale:** Performance regressions are data-shape regressions.
- **Prevents:** Sequential scans appearing after data growth.
- **Enforceable rule:** Schema test: every FK column has an index; perf test: `EXPLAIN (FORMAT JSON)` for registered hot queries contains no `Seq Scan` on tables > threshold rows *(proposal)*.
- **When NOT to apply:** Tiny tables; write-heavy tables where an index costs more than it saves (ADR).
- **AK-Core mapping:** Part 12.2 tenancy indexes (PRESENT); FK index and EXPLAIN gates GAP (learning-map line mentions "EXPLAIN gates" but no rule found in Part 12).
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

### G. Testing

#### RD-CCA-062 — Choose tests by confidence per cost (trophy for UI/API, pyramid for domain)
- **Practice:** Static checks everywhere; integration tests as the bulk for API/UI; unit/property tests for dense domain logic; few E2E for critical journeys.
- **Rationale:** Dodds: "return is confidence, investment is time"; arguing about percentages is a distraction.
- **Prevents:** Mock-heavy unit suites that pass while the system is broken; slow, flaky E2E-heavy suites.
- **Enforceable rule:** Per module, the README test section states which layers cover which risks; CI reports test count per layer (trend, not threshold).
- **When NOT to apply:** Do not enforce a fixed ratio.
- **AK-Core mapping:** Part 18.1 portfolio (PRESENT).
- **Sources:** https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications ; https://kentcdodds.com/blog/write-tests (located)
- **Confidence:** HIGH.

#### RD-CCA-063 — Integration tests against real dependencies (Testcontainers)
- **Practice:** Repositories, migrations, locks and queues tested on real PostgreSQL/Valkey containers pinned to production major versions.
- **Rationale:** SQLite/in-memory fakes miss constraints, locking and JSONB semantics.
- **Prevents:** "Works in tests, fails on Postgres".
- **Enforceable rule:** Container images pinned by digest; lint bans `sqlite` and in-memory TypeORM drivers in `*.int.spec.ts`.
- **When NOT to apply:** Pure domain tests.
- **AK-Core mapping:** Part 8.1, 18.1 (PRESENT).
- **Sources:** AK-CORE.md 29.2 (Testcontainers) — not fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-064 — Contract tests between API and clients
- **Practice:** Provider verified against the OpenAPI schema; consumers (web, admin, mobile) verified against the same contract or Pact.
- **Rationale:** Catches breaking changes before deploy across independently released clients.
- **Prevents:** Mobile app crashing on a renamed field.
- **Enforceable rule:** CI job validates recorded responses against `openapi.yaml`; consumer tests run on every PR touching `libs/contracts`.
- **When NOT to apply:** Single-client internal tools deployed atomically.
- **AK-Core mapping:** Part 18.1 "Contract" (PRESENT).
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-065 — Mutation testing with a breaking threshold and incremental PR runs
- **Practice:** StrykerJS on domain/application code of critical modules; nightly full run; incremental run on PRs touching critical modules.
- **Rationale:** Coverage shows execution, not assertion strength.
- **Prevents:** Tests that execute code but assert nothing.
- **Enforceable rule:** `thresholds: { high: 80, low: 70, break: 70 }` on critical modules (Stryker default `break` is `null` = never fails, so it must be set explicitly); `incremental: true` with `incrementalFile` cached in CI.
- **When NOT to apply:** UI templates, glue code, generated code — exclude via `mutate` globs.
- **AK-Core mapping:** Part 18.1 "Mutation score floor on critical modules: ≥ 70%… Nightly + before release" (PRESENT); explicit `break` and PR incremental run GAP.
- **Sources:** https://stryker-mutator.io/docs/stryker-js/configuration/ ; https://stryker-mutator.io/docs/stryker-js/incremental/ (located)
- **Confidence:** HIGH.

#### RD-CCA-066 — Property-based tests for invariants
- **Practice:** Money arithmetic, state machines, parsers/serializers (round-trip), permission evaluation and date logic tested with generated inputs; model-based tests for stateful components.
- **Rationale:** Finds edge cases humans do not enumerate; shrinking yields minimal counterexamples.
- **Prevents:** Off-by-one in proration; parser accepting what serializer cannot produce.
- **Enforceable rule:** Critical modules must have ≥ 1 fast-check property per aggregate invariant (review checklist + grep for `fc.assert` in critical modules); seed printed on failure for reproduction.
- **When NOT to apply:** CRUD mapping code; UI layout.
- **AK-Core mapping:** GAP (no property-based testing in Part 18).
- **Sources:** https://fast-check.dev/llms.txt ; https://github.com/dubzzz/fast-check (located)
- **Confidence:** HIGH.

#### RD-CCA-067 — Coverage as a floor and ratchet, never a target
- **Practice:** Global floor + stricter per-glob floors on critical code; thresholds may rise automatically, never fall.
- **Rationale:** Goodhart: targets get gamed; floors catch regressions.
- **Prevents:** Coverage drop on critical modules; assertion-free tests written to hit numbers.
- **Enforceable rule:** Vitest `coverage.thresholds` with per-glob entries (`'libs/kernel/backend/payments/**': { lines: 85, branches: 80, perFile: true }`); `autoUpdate` used only via a bot PR (not on developer machines).
- **When NOT to apply:** Do not apply perFile to UI shells or bootstrap files.
- **AK-Core mapping:** Part 18.1 floors 85%/70% (PRESENT); Part 26.3 "no lowered coverage on critical modules" (PRESENT); per-glob config and branch floors GAP.
- **Sources:** Vitest docs via Context7 (github.com/vitest-dev/vitest/blob/main/docs/config/coverage.md)
- **Confidence:** HIGH.

#### RD-CCA-068 — Diff coverage on changed lines
- **Practice:** New/changed executable lines in a PR must be covered (e.g., ≥ 80%).
- **Rationale:** Global coverage hides untested new code in large codebases; mirrors the "new code" quality-gate idea.
- **Prevents:** Untested hotfixes merged under a healthy global number.
- **Enforceable rule:** CI step comparing LCOV against the PR diff *(tool choice open — see Q5)*; threshold 80% Standard, 90% Enterprise (proposal).
- **When NOT to apply:** Pure refactors with unchanged behavior (covered by existing tests); generated code.
- **AK-Core mapping:** GAP.
- **Sources:** none fetched.
- **Confidence:** LOW.

#### RD-CCA-069 — Flaky-test policy with quarantine and SLA
- **Practice:** Detect (retries recorded), quarantine fast, fix or delete within a cycle; flakiness tracked as a metric.
- **Rationale:** Google reports flakiness as a major cost; flaky tests train people to ignore red builds.
- **Prevents:** "Just re-run it" culture.
- **Enforceable rule:** CI retries at most 1 and records retried-then-passed tests as flaky; quarantine list file with owner and date; CI fails if a quarantine entry is older than 7 days *(proposal; spec says one cycle)*.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 18.1 "quarantined within 24 h and fixed or deleted within one cycle" (PRESENT); Part 6.8 flaky count (PRESENT). Automated age check GAP.
- **Sources:** https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html (located) ; https://testing.googleblog.com/2017/04/where-do-our-flaky-tests-come-from.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-070 — Deterministic tests: inject time, randomness and IDs
- **Practice:** Clock, RNG and ID generators behind ports; fake timers; no real network.
- **Rationale:** The largest flakiness sources are time, order and concurrency.
- **Prevents:** Tests failing at midnight UTC or on leap days.
- **Enforceable rule:** Lint in `domain/**` and `application/**`: ban `Date.now()`, `new Date()` (no args), `Math.random()`, `crypto.randomUUID()` (`no-restricted-syntax`); test runner blocks outbound network except containers.
- **When NOT to apply:** Infrastructure adapters implementing the clock/ID ports.
- **AK-Core mapping:** GAP.
- **Sources:** https://testing.googleblog.com/2017/04/where-do-our-flaky-tests-come-from.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-071 — Test behavior, mock only at owned boundaries
- **Practice:** Assert observable outcomes; mock ports you own, not library internals; no tests of private methods.
- **Rationale:** Implementation-coupled tests block refactoring and pass when code is wrong.
- **Prevents:** `expect(repo.save).toHaveBeenCalledWith(...)` as the only assertion.
- **Enforceable rule:** Review checklist (D.6 already: "would fail if the code were wrong"); mutation score (065) as the objective check; `vi.mock` of third-party modules in domain tests banned (lint).
- **When NOT to apply:** Verifying a side effect that *is* the behavior (an email sent) via a port fake.
- **AK-Core mapping:** D.6 (PRESENT); mock lint GAP.
- **Sources:** https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications
- **Confidence:** MEDIUM.

#### RD-CCA-072 — Authorization negative tests for every route
- **Practice:** Generated matrix: each route × each role (incl. anonymous, other tenant) → expected allow/deny.
- **Rationale:** BOLA/IDOR is the top API risk class; deny paths are rarely tested by hand.
- **Prevents:** Cross-tenant reads.
- **Enforceable rule:** Test generator reads permissions from manifests and the route table; CI fails if any route lacks a matrix entry.
- **When NOT to apply:** Public routes (explicitly marked `@Public()` and listed).
- **AK-Core mapping:** Part 8.4 "authorization matrix… tested"; Part 7.5 "Every route has a permission"; Part 4.2 cross-tenant negative tests (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-073 — Accessibility tests in components and pages
- **Practice:** axe on every component story and changed route; keyboard scripts for dialogs/menus; template a11y lint.
- **Rationale:** Automated tools catch a subset; lint catches it earliest.
- **Prevents:** Missing labels, unreachable controls.
- **Enforceable rule:** `@angular-eslint/template` accessibility rules enabled (e.g., `alt-text`, `label-has-associated-control`, `click-events-have-key-events`, `interactive-supports-focus` — *verify names in the pinned version*); axe zero critical/serious.
- **When NOT to apply:** Never skip; manual review still required for flows.
- **AK-Core mapping:** Part 7.5, 16.3, 18.1 (PRESENT); template lint rules unnamed (GAP).
- **Sources:** https://www.npmjs.com/@angular-eslint/eslint-plugin-template (located); https://dev.to/angular/angular-eslint-rules-for-accessible-html-content-kf5 (located)
- **Confidence:** MEDIUM.

#### RD-CCA-074 — Performance budgets as tests
- **Practice:** Bundle, Core Web Vitals and API latency budgets enforced in CI; load tests before go-live.
- **Rationale:** Performance is a feature that regresses silently.
- **Prevents:** A dependency doubling bundle size.
- **Enforceable rule:** Angular `budgets` in `angular.json` (`initial` error at 170 kB gzip proposal aligned to 16.3); Lighthouse CI assertions; k6 thresholds `http_req_duration{p(95)}<…`.
- **When NOT to apply:** Admin apps can have looser budgets (documented).
- **AK-Core mapping:** Part 16.3, 18.1, 7.5 (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

### H. Code review and workflow

#### RD-CCA-075 — Review standard: approve when it definitely improves code health
- **Practice:** Reviewers approve a change once it definitely improves overall code health, even if not perfect; nothing that definitely worsens code health is merged (except emergencies); style guide is the authority on style; personal preferences are not blockers.
- **Rationale:** Balances velocity and quality; prevents both rubber-stamping and perfectionism.
- **Prevents:** Endless nit cycles; "LGTM" on degrading changes.
- **Enforceable rule:** Review template asks "Does this change improve or worsen code health? Why?"; comments labeled (077); a blocker requires a cited rule, test or requirement.
- **When NOT to apply:** Emergency fixes — follow up with a debt item (100).
- **AK-Core mapping:** Part 7.7, D.6 (PRESENT); explicit approval standard GAP.
- **Sources:** https://google.github.io/eng-practices/review/reviewer/standard.html ; https://google.github.io/eng-practices/review/reviewer/looking-for.html
- **Confidence:** HIGH.

#### RD-CCA-076 — Small, self-contained changes
- **Practice:** One self-contained change per PR, including its tests; "100 lines is usually a reasonable size… 1000 lines is usually too large" (Google); file spread matters too.
- **Rationale:** Review quality collapses with size; small changes merge faster and revert cleanly.
- **Prevents:** Mega-PRs from agents; unreviewable diffs.
- **Enforceable rule:** CI label/warn at > 400 changed non-generated lines, require `size-exception` label with reason at > 1000 (thresholds are proposals); generated files excluded via `.gitattributes linguist-generated`.
- **When NOT to apply:** Mechanical codemods and generated migrations — reviewed as a separate structure-only PR (012).
- **AK-Core mapping:** Part 6.2 "Task… one worktree, one PR" (PARTIAL); size limit GAP.
- **Sources:** https://google.github.io/eng-practices/review/developer/small-cls.html
- **Confidence:** HIGH (Google numbers); AK thresholds MEDIUM.

#### RD-CCA-077 — Labeled review comments with severity
- **Practice:** Every comment carries a label (`blocker | major | minor | nit | question`); nits are optional for the author.
- **Rationale:** Google recommends prefixing non-mandatory points with "Nit:".
- **Prevents:** Authors guessing which comments block merge.
- **Enforceable rule:** Review output schema (Codex/subagent JSON) requires `severity`; merge blocked while any `blocker` is unresolved.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 7.7 labels (PRESENT).
- **Sources:** https://google.github.io/eng-practices/review/reviewer/standard.html
- **Confidence:** HIGH.

#### RD-CCA-078 — PR descriptions: what, why, how verified
- **Practice:** First line summarizes; body explains why, links requirement IDs/ADRs, and lists verification evidence.
- **Rationale:** Descriptions are the permanent record in history; reviewers need context.
- **Prevents:** "fix stuff" PRs; unverifiable "done" claims.
- **Enforceable rule:** PR template with required sections; CI check that the body contains a requirement ID pattern and a "How verified" section.
- **When NOT to apply:** Renovate PRs (bot template).
- **AK-Core mapping:** AGENTS.md rule 9 "PRs with what/why/how-verified"; Part 26.3 (PRESENT); CI body check GAP.
- **Sources:** https://google.github.io/eng-practices/review/developer/cl-descriptions.html (located)
- **Confidence:** MEDIUM.

#### RD-CCA-079 — Trunk-based development with short-lived branches
- **Practice:** Branches live hours to ~2 days; integrate to `main` daily; incomplete work hidden behind flags.
- **Rationale:** Reduces merge pain and integration risk; DORA associates it with higher delivery performance.
- **Prevents:** Long-lived feature branches and big-bang merges.
- **Enforceable rule:** Scheduled job lists branches with open PRs older than 3 days *(proposal)*; feature flags required for incomplete user-facing work.
- **When NOT to apply:** Release branches for hotfixing a supported mobile version.
- **AK-Core mapping:** Part 21.4 "trunk-based with short-lived feature branches" (PRESENT); age check GAP.
- **Sources:** https://trunkbaseddevelopment.com/short-lived-feature-branches/ (located); https://trunkbaseddevelopment.com/ (located)
- **Confidence:** MEDIUM.

#### RD-CCA-080 — Conventional Commits and generated release notes
- **Practice:** Typed commit messages (`feat`, `fix`, `refactor`, `docs`, `chore`, `!` for breaking).
- **Rationale:** Machine-readable history drives changelogs and semver.
- **Prevents:** Unannounced breaking changes.
- **Enforceable rule:** commitlint in CI on PR title (squash merges); `feat!`/`BREAKING CHANGE` must correlate with oasdiff result (047).
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 21.4 (PRESENT); correlation check GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-081 — Writer ≠ reviewer, including AI agents
- **Practice:** The author (human or agent) never approves its own change; a different model/agent or human reviews significant changes; high-risk areas get two independent reviews.
- **Rationale:** DORA 2025 associates higher AI adoption with higher delivery instability; independent review is a key counterweight.
- **Prevents:** Self-verified agent output; correlated blind spots.
- **Enforceable rule:** Review record lists author agent and reviewer agent; CI fails if equal; high-risk paths (auth, money, permissions, migrations) need two review records.
- **When NOT to apply:** Typos in docs (still auto-reviewed).
- **AK-Core mapping:** AGENTS.md rule 2; Part 21.4 independent agent reviews; Part 26.3 (PRESENT).
- **Sources:** https://redmonk.com/rstephens/2025/12/18/dora2025/ ; https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf (located)
- **Confidence:** HIGH (DORA finding as reported by RedMonk).

### I. CI quality gates and static analysis

#### RD-CCA-082 — Zero-warning lint and typecheck as required checks
- **Practice:** Lint warnings are errors in CI (`--max-warnings 0`); typecheck all projects including tests; required status checks on `main`.
- **Rationale:** Warnings that do not fail are ignored and accumulate.
- **Prevents:** Warning debt; broken test types.
- **Enforceable rule:** `eslint --max-warnings 0`; `tsc -b` / `nx affected -t typecheck`; branch protection lists each job by name.
- **When NOT to apply:** Rules intentionally at `warn` for migration periods — those must be in a ratchet baseline (083), not ignored.
- **AK-Core mapping:** Part 26.3 "no new warnings"; Part 21.4 (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified); `--max-warnings` flag MEDIUM.

#### RD-CCA-083 — Ratchets and "new code" gates for anything with a legacy baseline
- **Practice:** For metrics where existing code is not yet compliant (complexity, knip, suppressions, coverage), store a baseline; CI fails only if the number grows; baselines only go down.
- **Rationale:** Lets strict rules land without a big-bang cleanup; the "clean as you code" pattern popularized by SonarQube.
- **Prevents:** Rules never enabled because "too many violations".
- **Enforceable rule:** `quality-baseline.json` per metric committed; CI script compares counts; baseline increases require owner-approved CR.
- **When NOT to apply:** Security rules (secrets, SAST high) — no baseline; zero tolerance.
- **AK-Core mapping:** GAP.
- **Sources:** none fetched (SonarQube docs not reached — budget).
- **Confidence:** LOW.

#### RD-CCA-084 — Use static metrics with known limits
- **Practice:** Complexity, duplication, coverage and "maintainability ratings" are signals for review focus, not verdicts; no single composite score gates merges.
- **Rationale:** Metrics are gameable (Goodhart, as DORA warns for its own metrics); line-based rules mislead (qntm/Ousterhout on function length).
- **Prevents:** Refactoring to satisfy a tool rather than a reader; splitting functions to lower complexity numbers.
- **Enforceable rule:** Gates use specific, explainable rules (008, 085, 067) with documented overrides; dashboards show trends; review checklist asks "did you change the design to satisfy a metric?".
- **When NOT to apply:** n/a.
- **AK-Core mapping:** GAP (no guidance on metric use).
- **Sources:** https://dora.dev/guides/dora-metrics/ ; https://github.com/johnousterhout/aposd-vs-clean-code
- **Confidence:** MEDIUM.

#### RD-CCA-085 — Duplication detection within modules
- **Practice:** Detect copy-paste clones above a token threshold; fix by extraction only when the knowledge is shared (006).
- **Rationale:** Clones duplicate bugs; agents copy-paste readily.
- **Prevents:** Five copies of the same validation with one fixed.
- **Enforceable rule:** jscpd (or equivalent) on changed files, `--min-tokens 70` and failing above a duplication percentage on new code *(tool flags and values: verify; not confirmed this session)*.
- **When NOT to apply:** Tests (table-driven repetition is fine), generated code, migrations.
- **AK-Core mapping:** GAP.
- **Sources:** none fetched.
- **Confidence:** LOW.

#### RD-CCA-086 — SAST and secret scanning on every PR
- **Practice:** Semgrep (custom AK rules + community) and secret scanning (gitleaks) block merge on high findings; push protection on the host.
- **Rationale:** Cheap early detection of injection, unsafe APIs, leaked keys.
- **Prevents:** Raw SQL concatenation; committed tokens.
- **Enforceable rule:** Semgrep `--error` on severity ≥ ERROR; gitleaks with `--redact`; GitHub push protection enabled.
- **When NOT to apply:** False positives suppressed inline with reason and counted (088).
- **AK-Core mapping:** Part 7.5, 18.1, 21.4 (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified); flags MEDIUM.

#### RD-CCA-087 — Dependency license allowlist
- **Practice:** Only allowlisted licenses in production dependencies; copyleft and unknown licenses blocked unless approved.
- **Rationale:** Client products must be legally shippable; AK-Core is reused across clients.
- **Prevents:** AGPL/unknown-license packages entering a commercial product.
- **Enforceable rule:** dependency-cruiser rule `{ name: 'no-copyleft', severity: 'error', from: {}, to: { dependencyTypesNot: ['npm-dev'], license: 'GPL|AGPL|SSPL|EUPL' } }` (license attribute verified in docs) plus an SBOM-based license report on release.
- **When NOT to apply:** Dev-only tooling (excluded via `dependencyTypesNot`).
- **AK-Core mapping:** Part 11.1 Valkey vs "Redis 8 only by ADR (license)" shows awareness; automated license gate GAP.
- **Sources:** https://raw.githubusercontent.com/sverweij/dependency-cruiser/HEAD/doc/rules-reference.md
- **Confidence:** HIGH (mechanism); license regex is a proposal.

#### RD-CCA-088 — Suppression budget
- **Practice:** Every `eslint-disable`, `@ts-expect-error`, Semgrep `nosemgrep`, Knip ignore and coverage ignore carries a reason; the total count is tracked and ratcheted.
- **Rationale:** Suppressions are where quality rules quietly die.
- **Prevents:** Blanket `/* eslint-disable */` at file top.
- **Enforceable rule:** `@eslint-community/eslint-comments/require-description` and `no-unlimited-disable` *(verify plugin/rule names)*; CI counts suppressions vs baseline (083).
- **When NOT to apply:** Generated files (excluded from lint entirely).
- **AK-Core mapping:** GAP.
- **Sources:** none fetched.
- **Confidence:** LOW.

#### RD-CCA-089 — Affected-only CI on PRs, full run nightly
- **Practice:** `nx affected` for PR speed; full lint/test/mutation nightly and on release to catch graph-detection misses.
- **Rationale:** Fast feedback without blind spots.
- **Prevents:** Slow PRs that encourage batching; missed failures from implicit dependencies.
- **Enforceable rule:** PR workflow uses `nx affected -t lint,typecheck,test`; nightly workflow `nx run-many -t …` for all projects; nightly failure opens an issue automatically.
- **When NOT to apply:** Changes to root config (`tsconfig.base.json`, lockfile, ESLint config) trigger full runs.
- **AK-Core mapping:** Part 21.4 "affected lint/typecheck" (PRESENT); full-run-on-root-config rule GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

### J. Dependencies, supply chain and reproducibility

#### RD-CCA-090 — Exact pins, frozen lockfile, pinned toolchain
- **Practice:** Exact versions; `pnpm install --frozen-lockfile` in CI; Node and pnpm versions pinned (`packageManager`, `.nvmrc`/`engines`); Actions and images pinned by SHA/digest.
- **Rationale:** Reproducible builds and no surprise upgrades.
- **Prevents:** "Works on my machine"; drive-by transitive upgrades.
- **Enforceable rule:** CI fails if lockfile changes during install; lint on workflows: `uses:` must reference a 40-char SHA; `@latest` and caret ranges rejected (repo hooks already block `@latest`).
- **When NOT to apply:** Peer-dependency ranges in publishable libraries.
- **AK-Core mapping:** Part 19.2 lockfiles, Actions pinned by SHA; T7 "`@latest` fails CI"; AGENTS.md rule 5 (PRESENT). Toolchain pin (`packageManager`) not found (GAP).
- **Sources:** Renovate `config:best-practices` (Context7: docs.renovatebot.com/presets-config/) — includes `helpers:pinGitHubActionDigests`, `docker:pinDigests`, `:pinDevDependencies`.
- **Confidence:** HIGH (Renovate preset); flags MEDIUM.

#### RD-CCA-091 — Automated, age-gated, grouped dependency updates
- **Practice:** Renovate with `config:best-practices` (includes `security:minimumReleaseAgeNpm`: wait 3 days before raising npm updates; `abandonments:recommended`: packages without a release for 1 year treated as abandoned; weekly lockfile maintenance); grouped, scheduled, automerge only for patch/dev with green CI.
- **Rationale:** Freshness without exposure to just-published malicious versions.
- **Prevents:** Stale dependencies; zero-day supply-chain malware via fresh releases.
- **Enforceable rule:** `renovate.json` extends `config:best-practices`; CI validates the config (`renovate-config-validator`, verify); abandoned critical packages open a debt item.
- **When NOT to apply:** Security fixes — allow bypass of the age gate (documented pattern in Renovate docs for digest pins; for vulns use `vulnerabilityAlerts`, verify).
- **AK-Core mapping:** Part 19.2 "Renovate with grouped and scheduled updates… no unmaintained critical packages" (PRESENT); age gate not stated (GAP).
- **Sources:** Renovate docs via Context7 (docs.renovatebot.com/presets-config/ ; docs.renovatebot.com/key-concepts/minimum-release-age/ ; docs.renovatebot.com/upgrade-best-practices/); https://docs.renovatebot.com/configuration-options/ (located)
- **Confidence:** HIGH.

#### RD-CCA-092 — SBOM, signing, provenance and verify-before-deploy
- **Practice:** SBOM for every image; keyless signing; SLSA-format provenance; deploy verifies signature and provenance.
- **Rationale:** Proves what was built from which commit.
- **Prevents:** Tampered or unknown artifacts in production.
- **Enforceable rule:** Deploy job fails if `cosign verify` / attestation verification fails; SBOM attached to release.
- **When NOT to apply:** n/a (default on in spec).
- **AK-Core mapping:** Part 19.2 supply chain; Part 21.4 (PRESENT).
- **Sources:** none fetched (AK-CORE.md 29.2 lists slsa.dev, Sigstore).
- **Confidence:** HIGH (spec-verified).

### K. Ops-in-code, UI, documentation, metrics and debt

#### RD-CCA-093 — Observability in code
- **Practice:** Structured JSON logs (Pino) with request/trace IDs and PII redaction; OpenTelemetry spans on use cases and outbound calls; RED metrics per route; no `console.*`.
- **Rationale:** Systems you cannot see you cannot operate; logs without correlation IDs are noise.
- **Prevents:** Unstructured logs; PII in logs; un-traceable incidents.
- **Enforceable rule:** `no-console: error`; logger redaction paths test (log a fixture with PII, assert redacted); integration test asserts `traceId` present in Problem Details and logs for a sample route.
- **When NOT to apply:** CLI scripts may print to stdout.
- **AK-Core mapping:** Part 11.1 logging; Part 22 (PRESENT); D.6 observability (PRESENT); redaction test GAP.
- **Sources:** none fetched.
- **Confidence:** MEDIUM.

#### RD-CCA-094 — Resilience rules in code
- **Practice:** Every outbound call has a timeout; retries only for idempotent operations with backoff+jitter and a budget; circuit breakers around providers.
- **Rationale:** Default infinite waits cascade into outages.
- **Prevents:** Hung requests exhausting pools; retry storms.
- **Enforceable rule:** Lint/test: HTTP clients created only via a factory that requires `timeoutMs` (custom rule banning raw `fetch`/`axios.create` outside `infrastructure/http`); fitness function from Part 7.5.
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 11.5; Part 7.5 Reliability (PRESENT).
- **Sources:** none fetched.
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-095 — Security in code: deny-by-default authorization on every route
- **Practice:** Global auth guard; permission decorator mandatory; object-level checks in use cases (tenant + ownership); parameterized queries only.
- **Rationale:** Broken object-level authorization is the most common API flaw class.
- **Prevents:** Forgotten guards; IDOR.
- **Enforceable rule:** Custom lint: every controller method has `@RequirePermission` or `@Public` (spec already plans this); Semgrep rule banning string-concatenated SQL in `query(`; authz matrix tests (072).
- **When NOT to apply:** n/a.
- **AK-Core mapping:** Part 11.2 security defaults; Part 7.5 Security; Part 19.2 (PRESENT).
- **Sources:** none fetched (AK-CORE.md 29.2 lists OWASP ASVS 5.0, OWASP API Security Top 10).
- **Confidence:** HIGH (spec-verified).

#### RD-CCA-096 — Config, processes and disposability (12/15-factor)
- **Practice:** Config in environment (validated), stateless processes, backing services as attached resources, fast startup and graceful shutdown, dev/prod parity, logs as event streams, admin tasks as one-off jobs.
- **Rationale:** Portable, scalable, operable services.
- **Prevents:** Local-file state, config baked into images, different DB engines in dev.
- **Enforceable rule:** Checklist in `BOOTSTRAP` gate; tests: SIGTERM drains in < 30 s *(proposal)*; image built once and promoted (spec 21.4 already promotes staging images).
- **When NOT to apply:** Desktop/mobile apps (different model).
- **AK-Core mapping:** Parts 11.1 config, 11.5 graceful shutdown, 21.4 image promotion (PRESENT in pieces); no explicit 12/15-factor checklist (GAP).
- **Sources:** none fetched this session.
- **Confidence:** LOW.

#### RD-CCA-097 — Accessible, strict, presentational components
- **Practice:** Angular components with strict template type checking, `OnPush`/signals, no hard-coded strings, design tokens only; every state in Storybook with axe.
- **Rationale:** UI quality is enforced at the component library, not page by page.
- **Prevents:** Untyped templates, inaccessible custom widgets, inconsistent styling.
- **Enforceable rule:** `angularCompilerOptions.strictTemplates: true` *(verify current option name for Angular 22)*; `@angular-eslint` rule for `OnPush` (`prefer-on-push-component-change-detection`, verify); i18n lint (16.3); Stylelint bans raw colors/px outside tokens.
- **When NOT to apply:** Third-party embeds.
- **AK-Core mapping:** Part 16.3, 16.5, 14 (PRESENT); strictTemplates/OnPush lint not stated (GAP).
- **Sources:** https://angular.dev/assets/context/best-practices.md (located) ; https://www.npmjs.com/@angular-eslint/eslint-plugin-template (located)
- **Confidence:** MEDIUM.

#### RD-CCA-098 — Docs-as-code: arc42 + C4 for architecture, Diátaxis for developer docs
- **Practice:** Architecture docs in repo (arc42 sections, C4 context/container/component diagrams as code); developer docs separated into tutorials, how-to guides, reference and explanation; docs built, linted and link-checked in CI.
- **Rationale:** Docs next to code are reviewed with code; Diátaxis prevents mixing tutorial and reference.
- **Prevents:** Stale wiki pages; READMEs that are half tutorial, half reference.
- **Enforceable rule:** CI: markdown lint, link check, diagram render; module README has required sections (Part 8.1 list) — check by heading scan; doc folder structure check.
- **When NOT to apply:** Lite tier: README + one-page architecture.
- **AK-Core mapping:** Part 2 B2 "arc42 + C4"; Part 3 `06-architecture/`; Part 8.1 module README (PRESENT). Diátaxis and doc lint/link-check GAP.
- **Sources:** none fetched (AK-CORE.md 29.2 lists arc42.org, c4model.com).
- **Confidence:** LOW.

#### RD-CCA-099 — Balanced delivery metrics: DORA five + SPACE, never for individuals
- **Practice:** Track DORA's five metrics (change lead time, deployment frequency, failed deployment recovery time, change fail rate, deployment rework rate) per service, plus at least three SPACE dimensions including a perceptual one (developer satisfaction survey).
- **Rationale:** DORA warns against Goodhart targets, single metrics and cross-team comparisons; SPACE warns activity metrics "should never be used in isolation" to judge productivity. The 2025 DORA report replaced elite/high/low tiers with seven team archetypes.
- **Prevents:** Gaming deploy counts; ranking agents/people by commits.
- **Enforceable rule:** Weekly generated `DELIVERY-METRICS.md` includes all five DORA metrics and a quarterly survey score; metrics dashboard has no per-person view.
- **When NOT to apply:** Very early projects with < 1 deploy/week — trend only.
- **AK-Core mapping:** Part 6.8, Part 22 DORA five (PRESENT); SPACE/perceptual dimension GAP.
- **Sources:** https://dora.dev/guides/dora-metrics/ ; https://queue.acm.org/detail.cfm?id=3454124 ; https://redmonk.com/rstephens/2025/12/18/dora2025/ ; https://www.thoughtworks.com/en-de/radar/techniques/dora-metrics (located)
- **Confidence:** HIGH.

#### RD-CCA-100 — Technical debt register with interest, owner and expiry (incl. flag debt)
- **Practice:** Each debt item records type (Fowler quadrant: deliberate/inadvertent × prudent/reckless), location, interest (cost per cycle), owner, payoff plan and review date; temporary feature flags and suppressions are debt with an expiry.
- **Rationale:** Prudent deliberate debt is legitimate only if tracked and repaid; reckless debt must be visible.
- **Prevents:** Invisible debt; flags that live forever; "temporary" hacks.
- **Enforceable rule:** `type:debt` issues need fields `quadrant`, `interest`, `expires`; CI warns when a feature flag of type `release` is older than 90 days *(proposal)*; cycle review shows debt count and trend; reckless debt cannot pass a release gate.
- **When NOT to apply:** Do not log every nit as debt.
- **AK-Core mapping:** Part 6.2 label `type:debt`; TRD section "Risks, technical debt" (PARTIAL); register fields, flag expiry GAP.
- **Sources:** https://martinfowler.com/bliki/TechnicalDebtQuadrant.html ; https://martinfowler.com/bliki/TechnicalDebt.html (located) ; https://arxiv.org/pdf/2601.11430 (located)
- **Confidence:** HIGH (quadrant); register fields MEDIUM.

---

## 4. Proposed AK-Core Quality Bar

Mandatory automated checks. "Block" = merge blocked; "Warn" = reported, counted in ratchet. Thresholds marked † are proposals from this research (not yet in the spec). Thresholds without † already exist in `AK-CORE.md`.

| # | Check | Tool / mechanism | Lite | Standard (default) | Enterprise | Items |
|---|---|---|---|---|---|---|
| Q1 | Typecheck | `tsc` with `strict` + `noUncheckedIndexedAccess` + extra flags† | Block (strict + nUIA) | Block (all flags†) | Block (all flags†, `isolatedDeclarations` on libs†) | 028, 039 |
| Q2 | Type-aware lint | typescript-eslint `strictTypeChecked`†, `no-floating-promises`, `switch-exhaustiveness-check` | Block (`recommendedTypeChecked`†) | Block | Block | 029–036 |
| Q3 | Lint warnings | `eslint --max-warnings 0` | Block | Block | Block | 082 |
| Q4 | Complexity | `complexity` ≤ 10†, `max-depth` ≤ 3†, `max-params` ≤ 4† | Warn | Block on new code (ratchet) | Block | 008 |
| Q5 | Module boundaries | `@nx/enforce-module-boundaries` (scope + type† + platform) | Block | Block | Block | 014, 018 |
| Q6 | Architecture rules | dependency-cruiser: no cycles, domain purity, layer direction, SDP† | Block (cycles) | Block (all) | Block (all; SDP error†) | 015–017, 025 |
| Q7 | Dead code | Knip (files, deps, exports, unlisted) † | Warn | Block on new issues† | Block on new issues† | 011 |
| Q8 | Duplication | jscpd or equivalent† | — | Warn† | Block on new clones† | 085 |
| Q9 | Suppressions | require-description + count ratchet† | Warn | Block on growth† | Block on growth† | 088 |
| Q10 | Unit + integration tests | Vitest + Testcontainers | Block (critical logic) | Block | Block | 062–063 |
| Q11 | Coverage floor | Vitest thresholds | Critical logic ≥ 70%† | Critical ≥ 85% lines, backend ≥ 70%; branches ≥ 75%† on critical | Same + `perFile` on critical† | 067 |
| Q12 | Diff coverage | LCOV vs PR diff† | — | ≥ 80%† | ≥ 90%† | 068 |
| Q13 | Mutation score | StrykerJS `break` | — | Critical modules ≥ 70% nightly; `break: 70`† | ≥ 70% nightly + incremental on PR† | 065 |
| Q14 | Property tests | fast-check† | — | ≥ 1 per critical invariant† (review) | Required per aggregate invariant† | 066 |
| Q15 | Contract & API | OpenAPI regen diff, Spectral, oasdiff | Block (regen) | Block | Block | 045–050 |
| Q16 | Pagination max | Spectral `limit.maximum` ≤ 100† | Block | Block | Block | 049 |
| Q17 | Migrations | up/drift/down/up + migration lint (squawk†) | Block (up/down) | Block | Block + timed run on prod copy | 055–058 |
| Q18 | Query discipline | N+1 query-count assertions; FK index check† | — | Block (list endpoints) | Block + EXPLAIN gate on hot queries† | 060–061 |
| Q19 | Authorization | Permission-per-route lint; authz matrix tests | Block | Block | Block + cross-tenant negatives | 072, 095 |
| Q20 | Security scans | Semgrep, gitleaks, dependency audit, Trivy | Block (high) | Block (high) | Block (medium+)† | 086 |
| Q21 | Licenses | dependency-cruiser `license` rule / SBOM report† | Warn† | Block† | Block† | 087 |
| Q22 | Dependency hygiene | frozen lockfile, SHA-pinned Actions, Renovate `config:best-practices`† | Block | Block | Block | 090–091 |
| Q23 | Supply chain | SBOM + cosign + provenance verify | Block (SBOM) | Block | Block | 092 |
| Q24 | Accessibility | axe zero critical/serious; template a11y lint† | Block (changed routes) | Block | Block | 073 |
| Q25 | Performance | Angular budgets, Lighthouse CI, k6 thresholds | Bundle budget | Block (release) | Block + load/soak | 074 |
| Q26 | Flaky tests | Retry=1, quarantine age ≤ 7 days† | Warn | Block on overdue quarantine† | Block | 069 |
| Q27 | PR hygiene | Size warn > 400†/label > 1000†; template sections; Conventional Commit title | Warn | Block (template, title) | Block | 076, 078, 080 |
| Q28 | Independent review | Review record author ≠ reviewer; 2 reviews on high-risk paths | Block | Block | Block | 081 |
| Q29 | Docs | Markdown lint, link check, module README sections† | Warn | Block† | Block† | 098 |
| Q30 | Fitness functions | Part 7.5 set, per TRD top-5 characteristics | Boundaries + cycles | Full Part 7.5 set | Full set + custom per NFR | 027 |

**Rules for the bar itself.** (a) Any threshold change is a change request. (b) Thresholds only tighten through the ratchet. (c) Security, secrets and authorization checks have no baseline and no Lite exemption (Part 4.1 "Lite never removes…").

## 5. Top 20 AK-Core gaps with proposed controls

| # | Gap (verified by grep, 2026-12-18) | Proposed control | Items |
|---|---|---|---|
| G1 | Only `strict` and `noUncheckedIndexedAccess` are specified (Part 11.1) | Add `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals/Parameters`, `verbatimModuleSyntax` to `tsconfig.base.json`; CI guard against overrides | 028, 039 |
| G2 | No type-aware lint baseline named (no typescript-eslint config, no `no-floating-promises`, no exhaustiveness) | Adopt `strictTypeChecked` + listed rules as the AK ESLint preset | 029–036 |
| G3 | No complexity/size limits; "functions small" not measurable (Part 11.2) | `complexity` 10, `max-depth` 3, `max-params` 4, cognitive complexity 15 (verify), ratcheted | 008 |
| G4 | "No dead code" not enforced; no unused-export/dependency check in Part 21.4 | Knip in PR pipeline with baseline | 011 |
| G5 | No duplication detection | jscpd (or equivalent) on new code, per module | 085 |
| G6 | Nx tags lack a layer/`type:` dimension (Part 8.1 has `kernel:`, `platform:` only) | Define `type:` taxonomy + depConstraints matrix in the kernel contract | 014 |
| G7 | No property-based testing in Part 18.1 | fast-check required for critical-module invariants | 066 |
| G8 | Mutation floor exists but no explicit `break` and no PR-time run | Stryker `break: 70`, incremental on PRs touching critical modules | 065 |
| G9 | Coverage is aggregate only; no diff coverage, no branch floor, no per-file floors | Vitest per-glob thresholds + diff coverage gate | 067–068 |
| G10 | No PR size policy; no refactor/behavior separation rule | Size warn/label thresholds; "structure-only vs behavior-only" PR template field | 012, 076 |
| G11 | No ratchet/baseline mechanism for legacy violations | `quality-baseline.json` + CI comparison; baseline increase = CR | 083 |
| G12 | No suppression policy (`eslint-disable`, `@ts-expect-error`, `nosemgrep`) | Require descriptions; count and ratchet | 036, 088 |
| G13 | No dependency license gate | dependency-cruiser `license` rule + SBOM license report | 087 |
| G14 | Idempotency semantics stop at "store and replay" — no fingerprint, 422/409 behavior | Align with IETF draft-09 semantics; test template | 050 |
| G15 | No hard maximum page size | Spectral rule `limit.maximum` + 400 test | 049 |
| G16 | Migration lint tool unnamed; no `lock_timeout` rule | Adopt squawk (verify rules) + migration template with timeouts | 057–058 |
| G17 | CQRS/event sourcing not governed | ADR-gated; `@nestjs/cqrs` import allowlist | 023 |
| G18 | Domain purity not enforced beyond imports (time/random/async in domain) | `no-restricted-syntax` rules for `domain/**`; clock/ID ports | 024, 070 |
| G19 | Metrics lack a perceptual/SPACE dimension; no guidance against metric misuse | Add quarterly developer-experience survey to Part 6.8; forbid per-person dashboards | 084, 099 |
| G20 | Debt register is only a label; no quadrant, interest, expiry; no flag expiry | Debt issue form fields + release-flag age check | 100 |

Further gaps noted but outside the top 20: Diátaxis/doc lint (098), 12/15-factor checklist (096), context map artifact (021), port contract tests (003), `process.env` restriction (044), response-schema strictness (053), stack-leak test (042), toolchain pin via `packageManager` (090), naming-convention lint (007), FK-index/EXPLAIN gate (061).

## 6. Open questions for the owner

1. **How should stricter lint and type rules be introduced into the kernel?**
   - (a) **Recommended:** Enforce fully on new code from AK3; ratchet existing code via baselines (G11).
   - (b) Enforce everywhere at once and fix all violations before AK4.
   - (c) Warnings only until AK-1.0.
2. **Should `exactOptionalPropertyTypes` be mandatory in the golden path?**
   - (a) **Recommended:** Yes, with per-project opt-out by ADR when a dependency's typings conflict.
   - (b) Enterprise tier only.
   - (c) No.
3. **What PR size policy should apply to agent-authored PRs?**
   - (a) **Recommended:** Warn > 400 changed lines, require a `size-exception` label with reason > 1000 (generated files excluded).
   - (b) Hard block > 400.
   - (c) No size policy.
4. **Mutation testing scope?**
   - (a) **Recommended:** Keep critical modules only; add `break: 70` and incremental PR runs (G8).
   - (b) All domain/application code in Standard and Enterprise.
   - (c) Keep as is (nightly, no break).
5. **Which diff-coverage approach?**
   - (a) **Recommended:** A small in-repo script comparing Vitest LCOV to the PR diff (no external service, no new credentials).
   - (b) A hosted coverage service (needs an account and token — an owner decision on credentials).
   - (c) No diff coverage; aggregate floors only.
6. **Adopt property-based testing (fast-check) as a requirement?**
   - (a) **Recommended:** Required for critical modules' invariants (money, permissions, inventory, scheduling).
   - (b) Recommended but optional.
   - (c) Not now.
7. **Duplication and complexity tooling — which stack?**
   - (a) **Recommended:** ESLint core rules + `eslint-plugin-sonarjs` (cognitive complexity) + jscpd, all local, no server.
   - (b) A SonarQube server/SonarCloud quality gate (adds infrastructure or a hosted account).
   - (c) ESLint core rules only.
8. **Should the license gate be blocking from Lite upward?**
   - (a) **Recommended:** Warn in Lite, block in Standard and Enterprise with an owner-approved allowlist.
   - (b) Block in all tiers.
   - (c) Report only at release.

## 7. Source index (distinct URLs seen this session)

Fetched (content read): google.github.io eng-practices standard / looking-for / small-cls; typescriptlang.org/tsconfig; nx.dev enforce-module-boundaries; dependency-cruiser rules-reference; github.com/johnousterhout/aposd-vs-clean-code; qntm "Clean Code" critique (reader mirror); RFC 9457 (datatracker); IETF Idempotency-Key draft page; sonarsource ISO/IEC 25010 explainer; RedMonk DORA 2025 review; ACM Queue SPACE; dora.dev metrics guide; StrykerJS configuration; kentcdodds.com testing trophy; fast-check llms.txt; martinfowler.com CQRS and TechnicalDebtQuadrant.

Context7 documentation (verified excerpts): ESLint rules (`complexity`, `max-depth`, `max-params`, `max-lines-per-function`); Vitest coverage thresholds; typescript-eslint shared configs and `switch-exhaustiveness-check` options; Renovate `config:best-practices` and `minimumReleaseAge`; Knip issue types and gradual adoption.

Located only (URL seen in search results, not fetched): typescript-eslint.io rules pages; nx.dev tag guides; Fowler MonolithFirst, BoundedContext, TechnicalDebt, "Don't start with a monolith"; alistaircockburn.com hexagonal; Wikipedia hexagonal; Microsoft CQRS reference; Thoughtworks Radar CUPID and DORA metrics; O'Reilly *Tidy First?* and Beck's newsletter; Google cl-descriptions; trunkbaseddevelopment.com; Google Testing Blog flaky-test posts; DORA 2025 PDF; iso.org 25010; cekrem "parse don't validate"; functional-core articles; angular.dev best-practices; @angular-eslint template plugin; squawk; oasdiff; Spectral; Renovate configuration options; fast-check GitHub; Stryker incremental; Kent C. Dodds "Write tests"; arXiv TDM guide.

Not reached this session (budget exhausted; verify before adoption): C4, arc42, Diátaxis, 12-factor, OpenTelemetry, WCAG 2.2, OWASP ASVS, SLSA, Testcontainers, Pact, Semgrep, gitleaks, SonarQube quality gates, jscpd, Conventional Commits, commitlint, eslint-comments plugin, Angular `strictTemplates` docs for v22, TypeORM 1.x migration transaction API, Zod 4 `.brand()`.
