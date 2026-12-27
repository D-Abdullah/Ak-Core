# Appendix A — Canonical Schemas and Data Contracts

Each schema is defined once in `agent-kit/schemas/<name>.schema.json` (JSON Schema 2020-12) and referenced everywhere else. Examples below are **illustrative, not evidence**; they parse as valid JSON/YAML. Shared enums:

- Item status (pages, tasks, catalog items): `not_started | in_progress | in_review | needs_revision | approved | completed | blocked | retired`
- Gate status: `not_run | running | passed | failed | blocked | waived` (a `waived` gate needs an exception record: owner, reason, risk acceptance, compensating controls, expiry)
- Finding severity: `blocker | major | minor | nit | question`

| # | Schema file | Instance location | Section |
|---|---|---|---|
| 1 | `progress.schema.json` | `ai/PROGRESS.json` | A.1 |
| 2 | `page-catalog.schema.json` | `docs/09-design/PAGE-CATALOG.yaml` | Part 15.2 |
| 3 | `ak-modules.schema.json` | `ak.modules.yaml` | Part 9.1 |
| 4 | `module-manifest.schema.json` | `libs/kernel/**/module.manifest.yaml` | A.3 |
| 5 | `skill-registry.schema.json` | `agent-kit/catalogs/skills/*.yaml` | Catalog 1.4 |
| 6 | `tool-registry.schema.json` | `agent-kit/catalogs/tooling/*.yaml` | Part 24.13 |
| 7 | `agent-registry.schema.json` | `agent-kit/catalogs/agents/*.yaml` | Catalog 11 |
| 8 | `gate-record.schema.json` | `ai/evidence/<gate>/<date>/gate.json` | Part 26.2 |
| 9 | `evidence-record.schema.json` | `ai/evidence/**/evidence.json` | A.4 |
| 10 | `approval-record.schema.json` | `ai/approvals/*.json` (rendered into `ai/APPROVALS.md`) | A.5 |
| 11 | `change-request.schema.json` | `docs/changes/CR-*.yaml`, `docs/07-data/changes/SCR-*.yaml` | A.6 |
| 12 | `conflict-report.schema.json` | `ai/conflicts/CONFLICT-*.yaml` | A.7 |
| 13 | `handoff.schema.json` | `ai/handoffs/*.yaml` | Catalog 11.4 |
| 14 | `market-profile.schema.json` | `agent-kit/markets/<code>.yaml` (+ `.md` narrative) | A.8 |
| 15 | `release-record.schema.json` | `docs/14-releases/RELEASE-<version>.json` | A.9 |
| 16 | `review-findings.schema.json` | Findings of a reviewer without a review pack, stored in `ai/reviews/` | A.2 |

## A.1 `ai/PROGRESS.json`

AK-Core's own `ai/PROGRESS.json` (building AK-Core itself, Part 28) adds an `akBuild` object: `stage` (`AK-PREP | AK0 | AK1 | … | AK9`), `stageStatus` (item status enum), `previousStage`, `enteredAt` and `gates` (one entry per `AK-*` gate of 26.1.1, gate status enum). Projects generated from AK-Core omit it. Example written at the close of AK-PREP:

```json
{
  "akCore": "2.0.0",
  "project": "ak-core",
  "akBuild": {
    "stage": "AK0",
    "stageStatus": "not_started",
    "previousStage": "AK-PREP",
    "enteredAt": "2026-12-20T10:00:00+02:00",
    "gates": { "AK-SPEC": "not_run", "AK-BASELINE": "not_run", "AK-ARCH": "not_run" }
  },
  "lastSession": { "at": "2026-12-20T10:00:00+02:00", "summary": "AK-PREP closed", "next": "MP-ORCH first session (AK0)" }
}
```

Project example:

```json
{
  "akCore": "2.0.0",
  "project": "acme",
  "tier": "standard",
  "workflow": {
    "state": "BACKEND_BUILD",
    "designTrack": "PAGE_MAP_READY",
    "previousState": "DATA_FROZEN",
    "enteredAt": "2026-12-08T10:00:00+02:00",
    "pendingApproval": null,
    "transitions": [
      { "from": "DATA_MODELING", "to": "DATA_FROZEN", "track": "main", "gateId": "DATA-FREEZE", "at": "2026-12-08T09:55:00+02:00", "evidence": ["ai/evidence/DATA-FREEZE/2026-12-08/"] }
    ]
  },
  "gates": { "DOCS-REVIEW": "passed", "BOOTSTRAP": "passed", "DATA-FREEZE": "passed", "BACKEND-VERIFIED": "not_run" },
  "milestones": [ { "id": "M3", "name": "Backend verified", "due": "2026-12-12", "status": "in_progress" } ],
  "tasks": { "total": 142, "completed": 61, "inProgress": 6, "blocked": 1 },
  "blockers": [ { "id": "BLK-004", "summary": "Payment provider sandbox keys missing", "owner": "client", "since": "2026-12-07" } ],
  "modules": { "enabled": 19, "verified": 13 },
  "pages": { "total": 96, "designApproved": 0, "buildCompleted": 0 },
  "lastSession": { "at": "2026-12-08T18:30:00+02:00", "summary": "Orders module integration tests green", "next": "Payments adapter webhooks" }
}
```

## A.2 `agent-kit/schemas/review-findings.schema.json`

The findings schema for every reviewer that works without a review pack (Claude reviewer subagents, P29 sent without a pack, and every other prompt that returns findings). A review with a pack (every Codex review, P21) uses `tooling/review/findings.schema.json` instead, which has three severities and adds coverage. Every property is listed in `required`; `file`, `line` and `testToProve` are `null` when they do not apply, so the schema also works with structured-output modes that require every property. Review findings use four severities; the shared severity `question` is not a finding: a reviewer puts open questions into `summary`, and the Orchestrator records them in `ai/OPEN-QUESTIONS.md`.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["summary", "findings"],
  "additionalProperties": false,
  "properties": {
    "summary": { "type": "string" },
    "findings": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "severity", "file", "line", "title", "evidence", "recommendation", "testToProve", "confidence"],
        "additionalProperties": false,
        "properties": {
          "id": { "type": "string" },
          "severity": { "enum": ["blocker", "major", "minor", "nit"] },
          "file": { "type": ["string", "null"] },
          "line": { "type": ["integer", "null"] },
          "title": { "type": "string" },
          "evidence": { "type": "string" },
          "recommendation": { "type": "string" },
          "testToProve": { "type": ["string", "null"] },
          "confidence": { "enum": ["confirmed", "likely", "uncertain"] }
        }
      }
    }
  }
}
```

## A.3 Module manifest (`module.manifest.yaml`)

```yaml
id: K27-payments
class: gated
version: 1.0.0
dependsOn: [K01-identity, K05-permissions, K06-settings, K13-audit, K14-jobs]
entities: [payments, payment_attempts, refunds, invoices, invoice_lines, provider_events]
permissions: [payments.read, payments.refund, payments.reconcile, invoices.read, invoices.export]
flags: [payments.provider.stripe, payments.refund.partial, payments.apple_pay]
settings:
  schema: ./settings.schema.json
  scope: [system, tenant]
events: [payment.captured.v1, payment.failed.v1, refund.completed.v1]
jobs: [payments.reconcile.daily, payments.expire-pending]
routes: { api: /api/v1/payments, webhooks: /api/v1/webhooks/payments/:provider }
adminPages: [ADM-20-01, ADM-20-02, ADM-20-03, ADM-20-04]   # payments list, payment detail, refunds, reconciliation
```

## A.4 Evidence record

```json
{
  "id": "EV-2026-12-20-001",
  "gateId": "BACKEND-VERIFIED",
  "taskId": "T6.3",
  "requirementRefs": ["FR-061", "ACC-04"],
  "command": "pnpm nx run kernel-jobs:test:integration",
  "commit": "a1b2c3d",
  "environment": "ci:ubuntu-24.04 + postgres:18 + valkey:8",
  "startedAt": "2026-12-20T17:40:00+02:00",
  "durationSeconds": 212,
  "result": "passed",
  "counts": { "passed": 48, "failed": 0, "skipped": 0 },
  "artifacts": ["ai/evidence/BACKEND-VERIFIED/2026-12-20/junit.xml"],
  "ranBy": "claude-code/test-engineer"
}
```

## A.5 Approval record

```json
{
  "id": "APR-014",
  "gateId": "BACKEND-REVIEWED",
  "decision": "APPROVE_WITH_CHANGES",
  "scope": "Backend phase of sandbox",
  "conditions": ["Add rate-limit test for OTP resend before FRONTEND_BUILD"],
  "approver": "abdullah",
  "at": "2026-12-21T11:00:00+02:00",
  "evidenceReviewed": ["ai/evidence/BACKEND-VERIFIED/2026-12-20/"]
}
```

## A.6 Change request

```yaml example
id: CR-007
type: schema            # scope | schema | api | design | infra
source: owner
summary: Add optional delivery window to orders
reason: FR-088 (new)
impact:
  requirements: [FR-031]
  modules: [MOD-orders]
  entities: [ENT-order]
  apis: ["POST /api/v1/orders"]
  pages: [WEB-05-02]
  tests: [ACC-21]
  effortHours: { low: 6, high: 10 }
  dates: none
strategy: expand-contract
options:
  - { id: A, summary: Nullable column + backfill, risk: low }
  - { id: B, summary: Separate table, risk: medium }
decision: { option: A, by: abdullah, at: "2026-12-22" }
status: approved
```

## A.7 Conflict report

```yaml
id: CONFLICT-003
expected: "FR-079 requires partial refunds through the payment adapter"
observed: "Provider sandbox rejects partial refunds for wallet payments (log ref in evidence)"
evidence: [ai/evidence/SPIKE-12/refund.log]
affected: { requirements: [FR-079], documents: [SRS, TRD], code: [libs/kernel/backend/payments], tests: [ACC-15] }
options:
  - { id: A, summary: "Full refund only for wallets; document limitation", risk: low }
  - { id: B, summary: "Manual partial refund workflow with maker-checker", risk: medium }
decisionOwner: owner
status: open
```

## A.8 Market profile (machine part)

```yaml
code: eg
name: Egypt
reviewedAt: 2026-12-03
reviewer: orchestrator
counselConfirmation: required
entries:
  - id: EG-DP-01
    area: data-protection
    statement: Personal Data Protection Law 151/2020 and executive regulations apply
    source: <official URL>
    verifiedAt: 2026-12-03
    status: UNVERIFIED     # VERIFIED | PARTIALLY_VERIFIED | UNVERIFIED | CONTRADICTORY
    productHooks: [K17, K11]
```

## A.9 Release record

```json
{
  "version": "1.4.0",
  "environment": "production",
  "imageDigests": { "api": "sha256:<digest>", "web": "sha256:<digest>" },
  "signatureVerified": true,
  "provenanceVerified": true,
  "migrations": ["202612201030-orders-add-delivery-window"],
  "backupId": "pgbackrest-20261222-0200",
  "approvals": ["APR-021", "github-environment:production"],
  "smoke": "passed",
  "rollbackPlan": "docs/14-releases/GO-NO-GO-1.4.0.md#rollback",
  "deployedAt": "2026-12-22T03:10:00+02:00"
}
```

---
