# Part 26 — Gates, Definition of Done and Evidence

## 26.1 Gate list

| Gate ID | Exit of state | Approval | Key evidence |
|---|---|---|---|
| `DOCS-REVIEW` | DOCS_REVIEW | Owner (and client signs the proposal) | Red-team report with zero blockers, traceability report |
| `BOOTSTRAP` | BOOTSTRAP | Owner (phase summary) | Workspace builds, CI green, docs/ADRs present, modules enabled match justifications |
| `DATA-FREEZE` | DATA_MODELING | Automated + 2 independent reviews | DATA-FREEZE.md, migration tests, EXPLAIN results |
| `API-CONTRACT` | BACKEND_BUILD | Automated | OpenAPI lint clean, Postman generated, breaking-change diff reviewed |
| `BACKEND-VERIFIED` | API_CONTRACT_READY | Automated | Part 13.4 checklist |
| `BACKEND-REVIEWED` | BACKEND_VERIFIED | Owner (phase summary) | `BACKEND-VERIFIED` record; Swagger, Postman collection and test report reviewed |
| `PAGE-MAP` | PAGE_MAP_READY | Automated | Catalog coverage 100% of PRD journeys/FR UI requirements; every page has a prompt |
| `DESIGN-QA` | DESIGN_PRODUCTION | Automated | Coverage, a11y, responsive, RTL, scorecard ≥ 85, zero blockers |
| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)**; request prepared by `ak-design-qa`, approval owner-only | Owner approval record; snapshot in `design/approved/` |
| `FRONTEND-REVIEWED` | FRONTEND_BUILD | Owner (phase summary) | Fidelity, a11y, budgets, Codex review |
| `INTEGRATION` | INTEGRATION | Automated | Wiring checklist, contract + E2E journeys green |
| `FULL-VERIFICATION` | FULL_VERIFICATION | Owner (phase summary) | Part 18.4 |
| `STAGING-VERIFIED` | STAGING | Automated + client UAT sign-off (on the AK-Core sandbox the owner signs UAT) | Smoke, journeys, load, ZAP, restore drill, UAT record |
| `PRODUCTION-APPROVED` | STAGING_VERIFIED | **Owner (mandatory)** + GitHub Environment approval | Go/no-go record |
| `MARKET-COMPLIANCE` | STAGING_VERIFIED | Owner + client counsel confirmation | Market profile checklist complete (legal pages, consent, tax/e-invoicing, data transfer, accessibility law) |
| `POST-RELEASE` | PRODUCTION | Automated | Smoke in production, monitors green, error rate normal for 24 h |
| `BOOTSTRAP-LOCAL` | (inside BOOTSTRAP, run by `ak init`) | Automated | Build, lint, typecheck, unit tests, catalog validation on the new project |
| `SYNC` | Side state CHANGE_REQUEST (`ak sync` branch) | Automated → Owner merge approval | Codemods applied, `skills:sync --check`, `catalog:validate`, full test suite and affected gates green |

### 26.1.1 AK-Core's own gates (building AK-Core itself)

The pre-stage AK-PREP (Part 28) has no gate. It closes through owner checkpoints CP-1…CP-4 recorded in `ai/prep/`; `AK-SPEC` stays the first AK gate.

| Gate ID | Stage | Approval | Key evidence |
|---|---|---|---|
| `AK-SPEC` | AK0 | Owner | Nine documents approved; validation report; independent review dispositioned |
| `AK-BASELINE` | AK1 | Owner | Requirements traceability report; compatibility POC results |
| `AK-ARCH` | AK2 | Owner | ADR-0001…0021 accepted; C4 views; threat model |
| `AK-BOOTSTRAP` | AK3 | Owner | Workspace green locally and in CI; hooks tested; `ak doctor`; catalogs validated; skills sync |
| `AK-KERNEL-CORE` | AK4 | Owner | 13 core modules `BACKEND-VERIFIED` (8.4); `ak init/enable/disable`; generators |
| `AK-KERNEL-FULL` | AK5 | Owner | All 30 modules `BACKEND-VERIFIED` (8.4); sandbox `BACKEND-VERIFIED` |
| `AK-DESIGN` | AK6 | Owner | Token pipeline, PAGE-MAP builder, design ingest/QA on sample exports; sandbox guides approved |
| `AK-FRONTEND` | AK7 | Owner | UI library, shells, motion, admin pages, mobile kit; sandbox `FRONTEND-REVIEWED`; context tools measured |
| `AK-READY` | AK8 | Owner | All 30 modules `VERIFIED` (8.4); sandbox `FULL-VERIFICATION` + `STAGING-VERIFIED`; restore drill; security review zero critical/high |
| `AK-1.0` | AK9 | Owner | Release signed; fresh-machine bootstrap ≤ 1 working day; documents consistent with implementation |

### 26.1.2 Transition and gate map

Every transition of Part 2.2 is listed once. `gateId` in the transition record is the gate below, or `null` for a transition without a gate; such a transition needs the entry evidence named here.

| Track | From → To | Gate | Approval | Entry evidence when there is no gate |
|---|---|---|---|---|
| main | INTAKE → DOCS_DRAFTING | — | Orchestrator | `ai/INTAKE.md` complete; tier recorded |
| main | DOCS_DRAFTING → DOCS_REVIEW | — | Orchestrator | Every document mandatory for the tier drafted |
| main | DOCS_REVIEW → DOCS_APPROVED | `DOCS-REVIEW` | Owner | — |
| main | DOCS_APPROVED → BOOTSTRAP | — | Orchestrator | `DOCS-REVIEW` passed |
| main | BOOTSTRAP → BOOTSTRAP_REVIEWED | `BOOTSTRAP` | Owner | — |
| main | BOOTSTRAP_REVIEWED → DATA_MODELING | — | Orchestrator | `BOOTSTRAP` passed |
| main | DATA_MODELING → DATA_FROZEN | `DATA-FREEZE` | Automated + 2 independent reviews | — |
| main | DATA_FROZEN → BACKEND_BUILD | — | Orchestrator | `DATA-FREEZE` passed |
| main | BACKEND_BUILD → API_CONTRACT_READY | `API-CONTRACT` | Automated | — |
| main | API_CONTRACT_READY → BACKEND_VERIFIED | `BACKEND-VERIFIED` | Automated | — |
| main | BACKEND_VERIFIED → BACKEND_REVIEWED | `BACKEND-REVIEWED` | Owner | — |
| main | BACKEND_REVIEWED → FRONTEND_PLAN | — | Orchestrator | `BACKEND-REVIEWED` and `DESIGN-APPROVED` passed |
| main | FRONTEND_PLAN → FRONTEND_BUILD | — | Orchestrator | `docs/10-frontend/FRONTEND-PLAN.md` complete |
| main | FRONTEND_BUILD → FRONTEND_REVIEWED | `FRONTEND-REVIEWED` | Owner | — |
| main | FRONTEND_REVIEWED → INTEGRATION | — | Orchestrator | `FRONTEND-REVIEWED` passed |
| main | INTEGRATION → COMPLETION | `INTEGRATION` | Automated | — |
| main | COMPLETION → FULL_VERIFICATION | — | Orchestrator | Remaining features of the release scope merged |
| main | FULL_VERIFICATION → VERIFICATION_REVIEWED | `FULL-VERIFICATION` | Owner | — |
| main | VERIFICATION_REVIEWED → STAGING | — | Orchestrator | `FULL-VERIFICATION` passed |
| main | STAGING → STAGING_VERIFIED | `STAGING-VERIFIED` | Automated + UAT sign-off | — |
| main | STAGING_VERIFIED → PRODUCTION_APPROVED | `MARKET-COMPLIANCE` (when a market profile applies), then `PRODUCTION-APPROVED` | Owner | — |
| main | PRODUCTION_APPROVED → PRODUCTION | — | CI with GitHub Environment approval | `PRODUCTION-APPROVED` passed |
| main | PRODUCTION → HYPERCARE | `POST-RELEASE` | Automated | — |
| main | HYPERCARE → CLOSED | — | Owner (phase summary) | Handover pack delivered; hypercare period ended |
| design | NOT_STARTED → BRAND_INTAKE | — | Orchestrator | Main track at `DATA_FROZEN` or later |
| design | BRAND_INTAKE → PAGE_MAP_READY | — | Orchestrator | `BRAND-BRIEF.md` and `ART-DIRECTION.md` present |
| design | PAGE_MAP_READY → DESIGN_PRODUCTION | `PAGE-MAP` | Automated | — |
| design | DESIGN_PRODUCTION → DESIGN_QA | `DESIGN-QA` | Automated | — |
| design | DESIGN_QA → DESIGN_APPROVED | `DESIGN-APPROVED` | Owner (mandatory) | — |

`BOOTSTRAP-LOCAL` runs inside BOOTSTRAP and `SYNC` inside the CHANGE_REQUEST side state; neither moves the main track. Side states (BLOCKED, CHANGE_REQUEST, INCIDENT, PAUSED) return to the previous state with `gateId: null` and the record that closed them.

## 26.2 Gate record

```json example
{
  "gateId": "BACKEND-VERIFIED",
  "status": "passed",
  "scope": ["MOD-booking", "MOD-payments", "FR-031..FR-060"],
  "ranBy": "claude-code/test-engineer",
  "reviewedBy": ["codex", "security-reviewer"],
  "commit": "a1b2c3d",
  "environment": "ci:ubuntu-24.04 + postgres:18 + valkey:8",
  "commands": ["pnpm nx affected -t test", "pnpm api:openapi:lint", "pnpm newman:journeys"],
  "evidence": ["ai/evidence/BACKEND-VERIFIED/2026-12-20/report.md"],
  "findings": [],
  "waiver": null,
  "approvedBy": "abdullah",
  "approvedAt": "2026-12-20T18:00:00+02:00"
}
```

Status values: `not_run | running | passed | failed | blocked | waived`. A `waived` gate needs an exception record (owner, reason, expiry, compensating controls).

## 26.3 Definition of Done (any task)

- Requirement IDs referenced; acceptance criteria met.
- Tests added/updated and green; no lowered coverage on critical modules.
- Lint, typecheck, format clean; no new warnings.
- OpenAPI/catalog/docs updated where affected; no drift.
- Security considerations noted (authz, input, secrets, PII).
- Reviewed by a different agent or human; findings resolved.
- State and evidence updated.

---
