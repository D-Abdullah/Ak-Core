# Part 18 — Quality Engineering and Verification

## 18.1 Test portfolio

| Layer | Tooling | Scope | Gate |
|---|---|---|---|
| Static | ESLint, Nx boundaries, TypeScript strict, Prettier, Spectral, Stylelint | All code/specs | Every PR |
| Unit | Vitest | Domain, application, utilities, components | Every PR |
| Integration | Vitest + Testcontainers (PostgreSQL, Valkey) + Supertest | Repositories, use cases, HTTP, jobs | Every PR |
| Contract | OpenAPI schema validation + consumer contract tests | API ↔ clients | Every PR |
| Migration | Up/down/drift/lint (Part 12.7) | Schema changes | Every PR touching migrations |
| Component | Storybook interaction tests / Testing Library | UI states | Every PR |
| E2E | Playwright (web/admin), Maestro/Detox (mobile) | Journeys | Nightly + before release |
| Visual | Playwright screenshots | Pages × states × themes × directions | Before release |
| Accessibility | axe-core, keyboard scripts | All routes | Every PR (changed routes) + release |
| Performance | Lighthouse CI, k6 | Public routes, top APIs | Release |
| Load/stress/soak | k6 (+ distributed runners when needed) | Peak scenarios from TRD | Before go-live and big events |
| Mutation | StrykerJS on domain/application code of critical modules (money, auth, permissions, inventory) | Test effectiveness | Nightly + before release |
| Security | Semgrep, gitleaks, dependency audit, Trivy (images), OWASP ZAP | Code, deps, images, running app | PR + release |
| Supply chain | SBOM generation, signature and provenance verification | Images and artifacts | Every build + every deploy |
| Resilience | Kill dependencies (DB failover simulation, provider down, Valkey restart) | Degradation modes | Before go-live |
| Restore drill | Restore latest backup into an isolated environment, run smoke tests, measure time | Data safety | Before go-live, then monthly |

Coverage floors: critical modules ≥ 85% lines (domain/application), overall backend ≥ 70%, UI library components 100% of states rendered in stories. Coverage never replaces scenario tests. Mutation score floor on critical modules: ≥ 70% (raised per project in the TRD). Flaky tests are quarantined within 24 h and fixed or deleted within one cycle.

## 18.2 Test data

- Factories and builders per entity; deterministic seeds; demo dataset generator with realistic Arabic/English data and edge cases.
- Production data never used in dev; staging uses anonymized copies only when needed for migration rehearsal.

## 18.3 Definition of a verified result

A test result counts as evidence only with: command, commit SHA, environment, date, pass/fail counts, artifacts (reports, screenshots) stored under `ai/evidence/<gate>/<date>/`.

## 18.4 Full verification (gate `FULL-VERIFICATION`)

All layers green; zero open blockers/criticals; performance and load targets met; a11y zero critical/serious; security scans zero critical/high (or approved exception); restore drill passed within RTO; release checklist complete (Appendix B.4).

---
