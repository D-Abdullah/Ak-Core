# Part 4 — Project Tiers, Archetypes and Capability Activation

## 4.1 Tiers

| Criterion | Lite | Standard (default) | Enterprise |
|---|---|---|---|
| Typical scope | Landing site, small MVP | Commercial product with several journeys | Critical platform, multi-tenant, regulated |
| Sensitive data | None, no real payments | Normal PII, payments through a provider | Sensitive PII, money held, compliance duties |
| Mandatory documents | Client Proposal, lean PRD, TRD-lite | All five documents | All five + data classification, DR plan, compliance evidence |
| Mandatory gates | `DOCS-REVIEW` (scope), `BOOTSTRAP` (build/test baseline), `DESIGN-APPROVED` (when the project has UI), `FULL-VERIFICATION` with the Lite test floor (security baseline, build/test), `PRODUCTION-APPROVED` and `POST-RELEASE` (release); every other transition records `gateId: null` with reason `tier:lite` | All gates in Part 26 | All + tenant isolation, resilience, independent security review |
| Test floor | Unit on critical logic, smoke E2E | Unit + integration + contract + E2E critical journeys + a11y + migration | Everything by risk + load/soak + DR + isolation |

Lite never removes: secrets hygiene, input validation, authorization, backups, approval of sensitive actions.

## 4.2 Graduation triggers

| Trigger | Move to | Required |
|---|---|---|
| Real payments, refunds or payouts | Standard at least | Payment threat model, idempotency, reconciliation, audit |
| Sensitive personal, financial, health or identity data | Enterprise review | Classification, encryption, retention, privacy review |
| Multi-tenancy activated | Enterprise review | Tenant isolation tests, RLS, cross-tenant negative tests |
| Sustained load beyond one VPS, zero-downtime SLA, or several independently deployed services | Kubernetes Platform pack | Capacity evidence, ADR, GitOps setup, DR rehearsal on the cluster |
| Fine-grained sharing (documents, folders, teams, external guests) | Fine-Grained Authorization pack | Relationship model ADR, authorization tests |
| Holding customer money / marketplace payouts | Enterprise | Ledger, disputes, provider eligibility, legal review |
| > 25 pages, > 8 business modules or > 3 integrations | Standard | Full documents and gates |
| Public SLA promised | Standard+ | SLOs, on-call runbook, restore drills |

## 4.3 Capability activation rule

Three levels are kept distinct (owner decision D3):

| Level | Meaning | Where recorded |
|---|---|---|
| **Available** | The module or pack exists in AK-Core's catalog (Part 8.2, Part 10) | This file |
| **Built and verified in AK-Core** | Implemented in the kernel and passing its sandbox gates (`VERIFIED`) | AK-Core `ai/evidence/`, module `README.md` status |
| **Enabled in a project** | Switched on in that project's `ak.modules.yaml` | Project `ak.modules.yaml` |

Rules:

- **Core-mandatory modules** (class `Core` in Part 8.2) are enabled in every Standard and Enterprise project without a justification; disabling one requires an ADR. In Lite projects they are enabled when the project has accounts (K01–K03, K05, K25) and always for K06, K07, K13, K14, K18, K20.
- **Requirement-gated modules** (class `Gated`) and every **capability pack** are enabled only when a requirement ID (BR/FR/NFR) justifies them; `ak.modules.yaml` records the IDs in `justifiedBy`. A gated module with no justifying requirement is disabled at the next review.
- Other module states: `experimental` (behind a flag, never in production without its gate), `deprecated` (kept for migration; replacement and removal date recorded).
- All 30 modules are built and verified inside AK-Core 1.0 (owner decision D4); being built never means being enabled.

## 4.4 Project archetypes

Each archetype pre-selects gated modules and packs, the documents to stress and the risks to test. Archetypes are starting points for P05 (TRD); requirements still justify every activation.

| Archetype | Typical gated modules / packs | Architecture & data focus | Security & operations focus | UX / design focus |
|---|---|---|---|---|
| SaaS / ERP / CRM | K08–K12, K16, K17, K21–K24, K26, K30; packs Multi-Tenancy, Subscriptions & Billing, Maker-Checker, API Keys & Outgoing Webhooks | Bounded contexts, tenant-aware repositories, entitlements | RLS, audit, quotas, export/deletion, tenant isolation tests | Dense admin, saved views, bulk actions |
| Two-sided / intermediary marketplace | K10, K11, K16, K22, K27; packs Marketplace & Payouts, Reviews & Ratings, Messaging & Chat, Booking & Inventory | Supply/demand/matching/settlement/commission/dispute domains | KYC/KYB per market, trust & safety, ledger and reconciliation, eligible payment provider + fallback | Price transparency, trust signals |
| E-commerce | K10, K11, K16, K27, K28, K30; packs Commerce, Reviews & Ratings | Catalog/variants/cart/checkout/orders/inventory/returns | Stock reservation atomicity, payment idempotency, webhook verification, refunds | Discovery, clear variants, frictionless checkout |
| Content / aggregation / media | K10, K16, K28, K30; pack Advanced Search | Ingestion, metadata normalization, provenance, dedup, cache | Copyright/licensing, takedown, safe fetching, moderation | Search, attribution, freshness |
| Brand / portfolio / landing (often Lite) | K28, K30 (consent-aware) | Static/edge rendering, minimal dependencies | CSP, form abuse controls, privacy-aware analytics | Signature art direction, SEO, Core Web Vitals |
| Realtime / LMS / mobile / desktop | K12, K15; packs Learning, Video & Live, Realtime Collaboration, Offline-First Mobile, Desktop | Events/sync/conflict model, offline queue | Connection auth, reconnect/backoff, dedup, signed builds | Presence, offline/reconnect UX |

## 4.5 Market profiles in 1.0

Egypt (`eg`), Saudi Arabia (`sa`), United Arab Emirates (`ae`), European Union and United Kingdom (`eu`, `uk`) — all five ship in 1.0 (owner decision D11), developed in that order. Part 20 defines their contract.

---
