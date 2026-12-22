# Part 10 — Capability Packs (Opt-in)

Packs follow the same module contract (Part 8.1) and are enabled only when a requirement justifies them.

| Pack | Contents | Typical trigger |
|---|---|---|
| Multi-Tenancy | Tenant resolution, RLS policies, tenant admin, per-tenant billing hooks, isolation tests | SaaS for several organizations |
| Impersonation | "Sign in as user" for support, time-boxed, banner, double audit, permission-gated | Support-heavy products |
| API Keys & Outgoing Webhooks | Scoped keys, rotation, usage limits; webhook endpoints, signing, retries, delivery log | Integrations with client systems |
| Maker-Checker Approvals | Two-person approval workflows for configurable actions | Finance, refunds, bulk messaging |
| Experiments (A/B) | Variant assignment, exposure logging, metrics, guardrails | Growth optimization |
| Booking & Inventory | Resources, slots, capacity, holds with expiry, seat/table maps, waitlists | Events, venues, services |
| Ticketing & Access Control | Rotating QR tickets, transfers, resale with price cap, offline gate scanning, door sales with cash custody | Events |
| Loyalty & Rewards | Points ledger, tiers, badges, challenges, referrals, prize mechanics (legal flag) | Retention programs |
| Commerce | Catalog, variants, cart, checkout, promotions, shipping, stock | Online stores |
| Subscriptions & Billing | Plans, trials, proration, dunning, invoices | SaaS revenue |
| Marketplace & Payouts | Sellers, KYC hooks, commissions, payouts ledger | Multi-vendor |
| Messaging & Chat | 1:1 and group chat, moderation, attachments | Communities, support |
| Video & Live (WebRTC) | Rooms, SFU integration, recording hooks | Learning, consultations |
| Learning | Courses, lessons, progress, quizzes, certificates | LMS products |
| Maps & Geo | Places, geosearch (PostGIS), directions links | Location products |
| Reviews & Ratings | Verified reviews, moderation, AI summaries | Marketplaces, venues |
| Admin Bot | Telegram then WhatsApp admin assistant on top of K29 | Owners managing by voice |
| Desktop | Electron shell with strict IPC contracts | Desktop requirement |
| Offline-First Mobile | Local DB, sync engine, conflict policy | Field operations, poor connectivity |
| Messaging & Event Streaming | RabbitMQ (work queues, routing, DLX) and/or Kafka (durable event log, replay, read models); outbox relay; consumer idempotency; **sagas / process managers** with compensation; event schema versioning and registry; AsyncAPI docs; failure-injection tests | Cross-module workflows that outgrow BullMQ, many consumers, replay or audit-grade event history |
| Advanced Search | OpenSearch/Elasticsearch with Arabic/English analyzers, synonyms, facets, relevance tuning, zero-downtime reindex via aliases, indexing pipeline from outbox | Large catalogs, faceted search, relevance beyond PostgreSQL FTS |
| GraphQL Gateway | Schema-first module federation inside the monolith, DataLoader batching, depth/complexity limits, persisted queries, cursor pagination, field-level authorization, subscriptions over WebSocket | Many clients needing flexible aggregation |
| Realtime Collaboration | Yjs CRDT documents, WebSocket sync provider with Valkey fan-out, persistence and snapshots, presence/awareness, history and restore, permission checks per document | Live co-editing, whiteboards, shared plans |
| Product MCP Server | Exposes selected product capabilities as MCP tools/resources to AI agents (customers' or internal); OAuth scopes, per-tool permissions, rate limits, audit, read-only by default, human confirmation for write tools | AI-native products, integrations with assistants |
| Fine-Grained Authorization | OpenFGA (relationship-based, Zanzibar-style) model, tuples sync from domain events, check/list APIs behind K05, model tests | Sharing of nested resources, teams, guests |
| Kubernetes Platform | k3s cluster on VPS nodes, Helm charts, Argo CD GitOps, cert-manager, SOPS/sealed secrets, network policies, Kyverno admission (signed images only), Prometheus/Grafana/Loki/Tempo, Velero or volume snapshots, progressive delivery (canary) | Graduation triggers in Part 4.2 |

## 10.1 Capability pack contract and lifecycle

Every pack ships: `pack.manifest.yaml` (id, version, dependsOn kernel modules, activation conditions, data owned, permissions, flags, events, admin pages, jobs, market hooks), migrations, contracts, tests (unit, integration, isolation where relevant), README, and an uninstall path (data decision required, as for modules).

Lifecycle: `PROPOSED → BUILT_IN_PROJECT → HARVEST_CANDIDATE → GENERALIZED → VERIFIED_IN_SANDBOX → RELEASED_IN_AK_CORE → DEPRECATED`. A pack built inside a client project is harvested only after delivery: client-specific rules are removed, configuration replaces hard-coding, tests and docs are completed, the sandbox exercises it, and a minor AK-Core release ships it with migration notes. Client code or data never enters AK-Core (BR-01).

### 10.2 Lineage from the legacy blueprint

| Blueprint pack / kernel capability | Location in this edition |
|---|---|
| Commerce / Payments / Inventory & Fulfillment | Commerce pack + K27 |
| CMS & Publishing | K28 |
| CRM & Support | K22 + Messaging & Chat pack |
| HR & Workforce / Employees & Teams | K04 (teams, memberships) + `employee-organization-structure` skill; HR features as a future pack (`PROPOSED`) |
| Workflow & Approvals | Maker-Checker pack (+ future Workflow Engine pack, `PROPOSED`) |
| Learning / LMS | Learning pack |
| Booking & Scheduling | Booking & Inventory pack |
| Documents & Records | K10 + K13 (retention); signatures pack `PROPOSED` |
| Analytics & Reporting | K30 |
| Collaboration & Realtime | K15 + Realtime Collaboration pack |
| AI Features / AI Knowledge Search | K29 (+ Advanced Search pack) |
| SaaS Core / Multi-tenant / White-label | Multi-Tenancy pack + Subscriptions & Billing pack + K08 |
| Marketplace | Marketplace & Payouts pack |
| Mobile / Desktop packs | Expo kernel (APP) + Desktop pack + Offline-First Mobile pack |
| Integrations (credential lifecycle) | API Keys & Outgoing Webhooks pack + K06 encrypted settings |

---
