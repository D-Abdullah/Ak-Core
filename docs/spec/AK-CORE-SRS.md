# Software Requirements Specification — AK-Core

| Field | Value |
|---|---|
| Document | `AK-CORE-SRS.md` |
| Version | `2.0.0` |
| Date | 3 December 2026 |
| Owner | Eng. Abdullah Khaled |
| Status | `PROPOSED` — pending owner sign-off (decision T10) |
| Owns | `FR-*`, `NFR-*`, `DR-*`, `IR-*`, `SEC-*`, `ACC-*`, verification methods |
| Structure | ISO/IEC/IEEE 29148:2018 information items; EARS requirement syntax; ISO/IEC 25010:2023 quality model |
| Traces up to | `AK-CORE-PRD.md` (CAP/FEAT/JRN), `AK-CORE-BRS.md` (BG/BR) |
| Traces down to | Tests (test names carry requirement IDs, `AK-CORE.md` 25.4), evidence records, `docs/TRACEABILITY.md` (generated) |

---

## Table of Contents

- [1. Introduction](#1-introduction)
- [2. Overall description](#2-overall-description)
- [3. Functional requirements](#3-functional-requirements)
- [4. Data requirements](#4-data-requirements)
- [5. External interface requirements](#5-external-interface-requirements)
- [6. Quality (non-functional) requirements](#6-quality-non-functional-requirements)
- [7. Security requirements](#7-security-requirements)
- [8. AI safety requirements](#8-ai-safety-requirements)
- [9. Privacy requirements](#9-privacy-requirements)
- [10. Accessibility and localization requirements](#10-accessibility-and-localization-requirements)
- [11. Operational and compatibility requirements](#11-operational-and-compatibility-requirements)
- [12. Acceptance criteria](#12-acceptance-criteria)
- [13. Traceability and verification summary](#13-traceability-and-verification-summary)
- [14. Sign-off](#14-sign-off)

## 1. Introduction

### 1.1 Purpose

This SRS states, verifiably, what the AK-Core template repository, its tooling, its kernel modules, its registries and its AI control plane shall do.

### 1.2 Scope

In scope: everything in PRD releases R1, R2 and 1.0. Out of scope: capability packs (built on demand inside projects), alternative-stack adapters.

### 1.3 Definitions

- **Template:** the AK-Core repository copied to start a project. **Project:** a repository created from the template.
- **Sandbox:** internal apps inside the AK-Core repository used only to test the kernel end to end; never delivered.
- **Gate:** a named set of checks producing a gate record (`AK-CORE.md` Part 26). **Evidence record:** stored, reproducible result.
- **Core module / gated module / pack:** `AK-CORE.md` Part 4.3, 8.2, 10.
- **Registry:** a machine-readable catalog under `agent-kit/catalogs/` (`AK-CORE-CATALOG.md` Part 13).

### 1.4 Conventions

EARS patterns: *Ubiquitous* "The X shall…"; *Event* "When…, the X shall…"; *State* "While…, the X shall…"; *Unwanted* "If…, then the X shall…"; *Optional* "Where <feature>, the X shall…". Priorities: `Must@R1` (end AK4), `Must@R2` (end AK5), `Must@1.0` (end AK9), `Should@1.0`, `Could@later`. Verification: T (test), I (inspection), A (analysis), D (demonstration). Requirement IDs are stable; retired IDs are never reused.

## 2. Overall description

### 2.1 Product perspective

A monorepo template (Nx + pnpm) containing sandbox apps (API, worker, web, admin, mobile), kernel libraries, tooling packages, canonical skills and registries, Claude Code configuration, prompts, templates and governance documents. Projects are created by copying the template and running `ak init`.

### 2.2 User classes

PER-01 owner, PER-02 orchestrator agent, PER-03 delegated agents, PER-05 collaborators; PER-06 end users of client products through kernel FRs (PRD §3).

### 2.3 Operating environment

- Development: Linux x86_64, VS Code + Claude Code, Docker Engine + Compose v2, Node.js 24 LTS (ADR-0003), pnpm via Corepack, Python 3.12+ with `uv`, GitHub CLI, Codex CLI.
- CI: GitHub Actions on Ubuntu 24.04 runners (pinned image label recorded in `docs/COMPATIBILITY.md`); Node 26 in a matrix job.
- Runtime targets: VPS (Ubuntu LTS) with Docker Compose behind Cloudflare; Caddy or Nginx adapter.

### 2.4 Constraints and assumptions

BRS CON-01…CON-10 and AS-01…AS-07 apply. No API keys are required for AK-Core's own pipelines (BR-11).

---

## 3. Functional requirements

### 3.1 Template, CLI and initialization (CAP-04, CAP-15)

| ID | Requirement (EARS) | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-001 | The template shall build, lint, typecheck and pass all tests from a clean clone with one command (`pnpm ak:verify`). | FEAT-10, BG-01 | Must@R1 | T |
| FR-002 | When the owner runs `ak init`, the CLI shall ask for project name, slug, tier, archetype, platforms (web/app/admin), markets, gated modules with justifying requirement IDs, and packs, and write `ak.modules.yaml`, an `ai/PROJECT-CONTEXT.md` skeleton and a pinned copy `docs/00-ak-core/AK-CORE.md`. | FEAT-11, JRN-01 | Must@R1 | T |
| FR-003 | When `ak init` completes, the CLI shall rename workspace packages and app identifiers, remove disabled modules' routes, navigation, permissions and generated config, reset `ai/` state, and print the next prompt to run (P07). | FEAT-11 | Must@R1 | T |
| FR-004 | If `ak init` is run on an initialized project, then the CLI shall refuse to overwrite files unless `--force` is given and shall list what would change (`--dry-run` is the default for re-runs). | FEAT-11 | Must@R1 | T |
| FR-005 | When the owner runs `ak enable <id>` or `ak disable <id>`, the CLI shall update `ak.modules.yaml`, verify dependencies, run the module generator, and create a change record. | FEAT-12 | Must@R1 | T |
| FR-006 | If a module to be disabled owns tables containing data, then the CLI shall refuse until a data decision (keep tables / migrate / drop with backup) is recorded. | FEAT-12 | Must@R1 | T |
| FR-007 | When the owner runs `ak doctor`, the CLI shall check every required binary and version (Node, pnpm, Docker, Compose, gh, Claude Code, Codex CLI, typescript-language-server, uv, and every tool whose registry status is `TRIAL` or `APPROVED`) against `docs/COMPATIBILITY.md` (runtimes) and `agent-kit/catalogs/tooling/*.yaml` (tools) and print pass/fail with the exact fix for each failure. | FEAT-13 | Must@R1 | T |
| FR-008 | When `ak doctor` finds a binary named `rtk` that is not the RTK token-reduction tool, it shall report the name clash (verified by `rtk gain`). | FEAT-13 | Should@1.0 | T |
| FR-009 | When the owner runs `ak gate <GATE-ID>`, the CLI shall run the gate's configured checks, write the gate record (`agent-kit/schemas/gate-record.schema.json`) and evidence files, and exit non-zero on failure. | FEAT-14 | Must@R1 | T |
| FR-010 | When the owner runs `ak sync`, the CLI shall fetch the AK-Core upstream remote, show the changelog between the pinned version and the target, merge on branch `ak-sync/<version>`, report conflicts (including locally modified generated skills), and run `ak gate SYNC`. | FEAT-15, JRN-04 | Must@1.0 | T |
| FR-011 | The CLI shall provide generators `ak g module`, `ak g entity`, `ak g page`, `ak g skill`, `ak g adr`, `ak g rfc`, each producing files that pass lint and tests immediately. | FEAT-16 | Must@R1 | T |
| FR-012 | The CLI shall expose `ak state` (workflow state of both tracks, next task, pending approvals) and `ak approve <GATE-ID>` (record an approval record, refusing if the gate is not `passed`, if no interactive terminal is attached, or if the record is not signed with the dedicated approval key listed in `governance/approvers.allowed_signers`, which is separate from commit signing; CI verifies the record signature itself). `ak evidence add` shall be the only writer of evidence records (runs or attaches, captures metadata, checksums). | FEAT-14 | Must@R1 | T |
| FR-013 | When `ak skills:sync` runs, the CLI shall project `agent-kit/skills/` into `.claude/skills/` and `.agents/skills/` for enabled hosts, write a checksum manifest, and with `--check` exit non-zero on any drift. | FEAT-47 | Must@R1 | T |
| FR-014 | The CLI shall provide `ak catalog:validate`, `ak catalog:report` and `ak catalog:render` operating on `agent-kit/catalogs/**` (validation rules in `AK-CORE-CATALOG.md` Part 13). | FEAT-45 | Must@R1 | T |
| FR-015 | When `ak doctor --write-mcp` runs, the CLI shall render `.mcp.json` from the tool registry with pinned versions and environment-variable references only. | FEAT-13, FEAT-30 | Must@R1 | T |
| FR-016 | When `ak state --recover` runs, the CLI shall inspect git status, diffs, worktrees, partially written files, migration state and latest evidence, and write `ai/recovery/<timestamp>.md` without modifying any other file. | FEAT-48, JRN-07 | Must@R1 | T |
| FR-017 | Where an archetype is selected in `ak init`, the CLI shall pre-select its suggested gated modules and packs but enable each only after a justifying requirement ID is entered. | FEAT-11 | Should@1.0 | T |
| FR-018 | If `ak disable` targets a core-mandatory module, then the CLI shall refuse unless an accepted ADR ID is supplied with `--adr`. | FEAT-12 | Must@R1 | T |

### 3.2 Documents, method and governance (CAP-01, CAP-02, CAP-03)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-020 | The template shall contain templates for Client Proposal, BRS, PRD, SRS, TRD, ADR, RFC, user story, spike, postmortem, release notes, decision note, risk row, code review checklist, workflow skill and specialist skill (`AK-CORE.md` Part 5, Appendix D). | FEAT-02, FEAT-08 | Must@R1 | I |
| FR-021 | The traceability validator shall parse requirement IDs across documents, code (test names) and catalogs, and fail when an FR/NFR lacks an upward trace or a downward test, or when an ID is duplicated. | FEAT-04 | Must@R1 | T |
| FR-022 | The client document builder shall render a content model to an A4 PDF (fonts embedded, outline, metadata) and an editable DOCX (RTL-correct for Arabic) from one source, using Node-only tooling (ADR-0013). | FEAT-03 | Must@R1 | T |
| FR-023 | When building client documents, the builder shall fail on page overflow, emoji characters, configured forbidden words, and numeric inconsistencies declared in the content model's `facts` table. | FEAT-03 | Must@R1 | T |
| FR-024 | Where delivery management is enabled, the backlog tool shall create GitHub issues and project items from PRD/SRS (epics, stories with Given/When/Then incl. failure and authorization cases). | FEAT-05 | Must@R1 | D |
| FR-025 | The cycle tool shall compute throughput, cycle time and a Monte Carlo completion range (50%/85%) once ≥ 3 cycles of history exist. | FEAT-06 | Should@1.0 | T |
| FR-026 | The metrics tool shall compute DORA metrics from GitHub deployments and incident records. | FEAT-07, FEAT-44 | Should@1.0 | T |
| FR-027 | Fitness functions shall run in CI and fail the build on: Nx boundary violations, dependency cycles, domain-layer framework imports, routes without permission decorators, OpenAPI breaking changes without approval, bundle-size or Lighthouse budget breaches, outbound HTTP clients without timeouts. | FEAT-09 | Must@R1 | T |
| FR-028 | The gate engine shall enforce the two-track state machine: it shall refuse a transition into `FRONTEND_PLAN` unless the main track is at `BACKEND_REVIEWED` and the design track is at `DESIGN_APPROVED`, and refuse to start the design track before `DATA_FROZEN`. | FEAT-01, BR-02 | Must@R1 | T |
| FR-029 | Approval, change-request and conflict records shall be written as files valid against their schemas (`AK-CORE.md` Appendix A) and rendered into `ai/APPROVALS.md` / `ai/OPEN-QUESTIONS.md`. | FEAT-48 | Must@R1 | T |

### 3.3 Backend kernel (CAP-05)

General requirements for every module:

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-040 | Each kernel module shall provide `module.manifest.yaml` (including `class: core \| gated`), owned entities and migrations, a public facade, versioned REST endpoints with OpenAPI metadata, permissions, settings schema, flags, events, admin page registrations, tests and README (`AK-CORE.md` Part 8.1). | FEAT-17/18 | Must@R1 | I/T |
| FR-041 | When a module is disabled, the running system shall expose none of its routes, jobs, navigation entries or permissions. | FEAT-12 | Must@R1 | T |
| FR-042 | Every state-changing endpoint shall require a declared permission and shall be covered by positive and negative authorization tests for each system role. | BR-15 | Must@R1 | T |
| FR-043 | Every module shall pass its integration tests against PostgreSQL and Valkey containers and its migrations shall apply on an empty database and on the sandbox demo dataset. | FEAT-17/18 | Must@R1 | T |

Module-specific requirements (class: C = core, G = gated):

| ID | Module | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|---|
| FR-050 | K01 Identity (C) | The system shall support email+password (Argon2id), phone OTP (through the platform notification port: email only without K11; channel fallback chain with K11), Google, Apple, passkeys (WebAuthn) and MFA (TOTP/passkey) mandatory for admin roles; access tokens ≤ 15 min; rotating refresh tokens with reuse detection. | FEAT-17 | Must@R1 | T |
| FR-051 | K01 | If a refresh token is reused, then the system shall revoke the whole token family and record a security event. | FEAT-17 | Must@R1 | T |
| FR-052 | K01 | When login failures exceed the configured threshold, the system shall apply progressive delays, lock the account for the configured period and notify the user. | FEAT-17 | Must@R1 | T |
| FR-053 | K02 Sessions (C) | The system shall list a user's sessions/devices and allow revoking one or all; admins may revoke a user's sessions with an audit entry. | FEAT-17 | Must@R1 | T |
| FR-054 | K03 Users (C) | The system shall manage profiles, verified contact points and account states (`pending, active, suspended, deleted`). | FEAT-17 | Must@R1 | T |
| FR-055 | K04 Tenancy (C) | Every tenant-scoped table shall have `tenant_id NOT NULL` defaulting to the single tenant; the RLS helpers shall be verified in the sandbox on a fixture table with two tenants; where `tenancy.mode = multi` (pack), the system shall enforce PostgreSQL RLS on all tenant-scoped tables. | FEAT-17 | Must@R1 | T |
| FR-056 | K05 Permissions (C) | The permission catalog shall be generated from manifests; roles editable in admin; ABAC policies evaluated server-side; field-level masking by permission. | FEAT-17 | Must@R1 | T |
| FR-057 | K06 Settings (C) | Settings shall be typed by Zod schema, scoped (system/tenant/user), versioned with rollback, cached with event invalidation; secret settings encrypted and never returned to clients. | FEAT-17 | Must@R1 | T |
| FR-058 | K07 Flags (C) | Flags shall be evaluated through OpenFeature with K07 as provider; types `release, ops, permission, experiment, legal`; targeting by role/tenant/percentage; `ops` flags propagate within ≤ 5 s; maintenance mode global or per platform. | FEAT-17 | Must@R1 | T |
| FR-059 | K07 | If a release or experiment flag passes its `expiresAt` minus 14 days, CI shall warn; after `expiresAt`, CI shall fail until removed or extended by ADR. | FEAT-17 | Should@1.0 | T |
| FR-060 | K13 Audit (C) | Every privileged state change and security event shall create an append-only audit record (actor, action, target, masked diff, IP, UA, request ID, time) with a daily hash chain. | FEAT-17 | Must@R1 | T |
| FR-061 | K14 Jobs/Outbox (C) | Domain events shall be written to the outbox in the same transaction; a relay shall deliver them at-least-once; consumers shall be idempotent via an inbox table; failed jobs go to a DLQ with admin replay. | FEAT-17 | Must@R1 | T |
| FR-062 | K18 Abuse (C) | The API shall rate-limit per IP/user/route class with `RateLimit-*` headers and 429 + `Retry-After`; protected flows shall require Turnstile verification after configured triggers. | FEAT-17 | Must@R1 | T |
| FR-063 | K19 Console (C) | Admins with permission shall view and act on queues, jobs, schedules, outbox lag, flags, audit, health and build info; every action audited. | FEAT-17 | Must@R1 | T |
| FR-064 | K20 Health (C) | The API and worker shall expose `/health/live` and `/health/ready` checking DB, Valkey, storage and configured providers. | FEAT-17 | Must@R1 | T |
| FR-065 | K25 Preferences (C) | Users shall set language, theme, timezone, notification channels per type, quiet hours and accessibility preferences. | FEAT-17 | Must@R1 | T |
| FR-066 | K08 Theming (G) | Tokens (DTCG) per brand shall be served as CSS variables and a mobile theme object; the brand editor shall block publishing palettes that fail WCAG 2.2 AA contrast. | FEAT-18 | Must@R2 | T |
| FR-067 | K09 i18n (G) | UI strings in ICU catalogs with missing-key CI check; translatable content in `*_translations` tables; locale negotiation user → device → default. | FEAT-18 | Must@R2 | T |
| FR-068 | K10 Files (G) | Presigned direct uploads to S3-compatible storage with type/size allowlists, content-hash deduplication, image variants (AVIF/WebP), EXIF stripping, signed expiring URLs for private files. | FEAT-18 | Must@R2 | T |
| FR-069 | K11 Notifications (G) | Notification types declare channels, priority, localized templates, quiet-hours behavior and fallback chain; delivery log with provider IDs and status webhooks; marketing requires consent and one-click unsubscribe. | FEAT-18 | Must@R2 | T |
| FR-070 | K12 Inbox (G) | Per-user inbox with realtime delivery; targeted, scheduled announcements. | FEAT-18 | Must@R2 | T |
| FR-071 | K15 Realtime (G) | Authenticated Socket.IO gateway with the Redis-protocol adapter on Valkey, room-per-entity, event catalog; web push (VAPID) and PWA service worker. | FEAT-18 | Must@R2 | T |
| FR-072 | K16 Search (G) | PostgreSQL FTS per locale with Arabic normalization (alef forms, taa marbuta, yaa/alef maqsura, diacritics, tatweel) at index and query time, `pg_trgm` fuzzy matching. | FEAT-18 | Must@R2 | T |
| FR-073 | K17 Privacy (G) | Consent records with text version; DSAR export, correction and deletion workflows with SLA tracking; retention jobs per data category; cookie consent with categories. | FEAT-18 | Must@R2 | T |
| FR-074 | K21 Help/Feedback (G) | Localized help articles and feedback widget with triage queue. | FEAT-18 | Must@R2 | T |
| FR-075 | K22 Tickets (G) | Tickets with categories, priority, SLA timers, assignment, internal notes, attachments, customer view. | FEAT-18 | Must@R2 | T |
| FR-076 | K23 Invitations (G) | Single-use hashed invitation tokens with role and expiry; first-run onboarding checklist per platform. | FEAT-18 | Must@R2 | T |
| FR-077 | K24 Import/Export (G) | Upload → mapping → preview with validation → dry run → commit job → report; permission-aware exports as jobs with expiring links. | FEAT-18 | Must@R2 | T |
| FR-078 | K26 Admin productivity (G) | Command palette indexing navigation, records and permitted actions; saved views personal/shared. | FEAT-18 | Must@R2 | T |
| FR-079 | K27 Payments (G) | Provider adapter interface (`createPayment, confirm, refund, void, getStatus, verifyWebhook, reconcile`); payment state machine; idempotency keys; webhook signature verification; daily reconciliation job; integer minor units; invoices/receipts with sequential numbering; e-invoicing adapter interface per market. | FEAT-18 | Must@R2 | T |
| FR-080 | K27 | If a webhook arrives for an unknown or already-final payment, then the system shall store it, not change state incorrectly, and raise a reconciliation item. | FEAT-18 | Must@R2 | T |
| FR-081 | K28 CMS (G) | Typed block pages with drafts, scheduling, preview links, version history, SEO metadata, JSON-LD, sitemaps, redirects manager with 404 log. | FEAT-18 | Must@R2 | T |
| FR-082 | K29 AI Gateway (G) | Provider-agnostic gateway (Anthropic, OpenAI) with routing per task class, prompt registry, budgets (daily/monthly, per feature/tenant) with 50/80/100% alerts and hard stop, tool registry with risk levels and mandatory human confirmation for write/money/destructive tools. | FEAT-18 | Must@R2 | T |
| FR-083 | K29 | Retrieval shall apply tenant/owner/access filters inside the retrieval query; answers shall cite only sources the requesting user may read. | FEAT-18 | Must@R2 | T |
| FR-084 | K30 Analytics (G) | Typed event catalog, consent-aware tracking API, KPI dashboards, report definitions with scheduled CSV/XLSX/PDF exports from rollup tables. | FEAT-18 | Must@R2 | T |
| FR-085 | Kernel | Every module manifest shall declare `class`; the class shall match `AK-CORE.md` Part 8.2 (13 core, 17 gated), checked by the catalog validator. | FEAT-12, BR-08 | Must@R1 | T |

### 3.4 Data and contracts (CAP-06)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-100 | All request/response/event/settings schemas shall be defined once in `libs/contracts` (Zod) and imported by API, web and mobile; IDs shall use branded types. | FEAT-19 | Must@R1 | I/T |
| FR-101 | The API shall validate input with NestJS 12 Standard Schema validation (`schema` option on `@Body`, `@Query`, `@Param`) using those schemas and reject unknown keys. | FEAT-19 | Must@R1 | T |
| FR-102 | The build shall generate `openapi.yaml` (OpenAPI 3.1) from the shared schemas and controller metadata through `@nestjs/swagger` 12 `standardSchemaConverter` (ADR-0005); CI shall fail on an uncommitted diff. | FEAT-21 | Must@R1 | T |
| FR-103 | CI shall lint OpenAPI with the AK-Core Spectral ruleset and detect breaking changes against the last release (oasdiff). | FEAT-21 | Must@R1 | T |
| FR-104 | The build shall generate a Postman collection (module folders, journeys) and environments, runnable with Newman in CI. | FEAT-21 | Must@R1 | T |
| FR-105 | Migration tooling shall: forbid `synchronize`; lint migrations for dangerous operations; run up → drift check → down (latest) → up in CI; provide an expand/contract helper and a resumable batched backfill job template. | FEAT-20 | Must@R1 | T |
| FR-106 | Errors shall be returned as RFC 9457 Problem Details with stable machine codes and localized title/detail. | FEAT-19 | Must@R1 | T |
| FR-107 | Value-creating endpoints shall honor `Idempotency-Key` and replay stored responses for 24–72 h. | FEAT-19 | Must@R1 | T |

### 3.5 Design pipeline (CAP-07)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-120 | The token pipeline shall read only the AK Default DTCG resolver (`design/ak-default/exports/dtcg/ak-default.resolver.json`; modes light/dark/hc/hc-dark) and generate CSS variables, a TypeScript theme for Expo and the standalone token block for Claude Design exports into `libs/shared/design-tokens/`; CI shall validate all declared contrast pairs in every mode. | FEAT-22 | Must@1.0 | T |
| FR-121 | The page-map builder shall generate a self-contained `PAGE-MAP.html` from `PAGE-CATALOG.yaml` with platform tabs, master prompt, guide prompts, page prompts with copy buttons, status tracking (localStorage in try/catch, plus JSON export/import), search/filters, coverage metrics and print styles. | FEAT-23 | Must@1.0 | T/D |
| FR-122 | The catalog validator shall fail when a page lacks id/file/route/roles/states/`requirementRefs`, when IDs or files duplicate, when an unknown key or status value appears, or when a PRD journey step or UI-facing FR maps to no page. | FEAT-23 | Must@1.0 | T |
| FR-123 | When export archives are placed in `design/inbox/`, `ak design:ingest` shall extract them inside the sandbox rejecting absolute paths, `..` segments, symlinks/hard links, disallowed extensions and archives over the configured file-count, size or compression-ratio limits, compute the archive SHA-256, the file count and per-file checksums itself and reject the whole archive when a file expected by the owner-recorded file list or `PAGE-CATALOG.yaml` is missing or extra or any checksum differs, then validate naming and `ak:*` metadata, record the verified checksums in the export manifest, import statuses into the catalog, and report missing pages/states. | FEAT-24 | Must@1.0 | T |
| FR-124 | Design QA shall run, per file × state × theme × direction × viewport: Playwright screenshots in a network-isolated sandbox, horizontal-overflow detection, axe scan, token-compliance parse, touch-target check, and compute the 100-point scorecard with blocker detection. | FEAT-24 | Must@1.0 | T |
| FR-125 | When a page fails Design QA, the tool shall emit a corrective Claude Design prompt for that page into the refreshed PAGE-MAP. | FEAT-24 | Should@1.0 | T |
| FR-126 | When the owner approves designs, the system shall snapshot approved exports into `design/approved/<date>/` with screenshots, manifest and SHA-256 checksums, read-only thereafter. | FEAT-24, AS-06 | Must@1.0 | T |

### 3.6 Frontend kernel (CAP-08)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-140 | The web/admin UI library shall be custom components built on Angular CDK and `@angular/aria` (no third-party visual component kit), each with all states, all four modes (light, dark, hc, hc-dark), RTL/LTR, keyboard support and Storybook stories with interaction tests. | FEAT-25 | Must@1.0 | T |
| FR-141 | The mobile UI kit shall provide equivalent primitives for Expo with the same token names and a component gallery screen. | FEAT-25 | Must@1.0 | T |
| FR-142 | Shells shall exist for public web, auth, admin (sidebar, top bar, command palette, permission-aware nav from module registry) and mobile tabs. | FEAT-26 | Must@1.0 | T |
| FR-143 | The motion layer shall provide GSAP (ScrollTrigger) and Lenis for public pages, View Transitions where supported, Three.js scenes loaded lazily with static fallbacks, and Lottie/Rive players; all honoring `prefers-reduced-motion`. | FEAT-27 | Must@1.0 | T |
| FR-144 | Admin pages shall exist for every kernel module's admin features. | FEAT-28 | Must@1.0 | T |
| FR-145 | Visual regression shall compare implemented pages with approved export screenshots at matching viewport/theme/direction. | FEAT-25 | Must@1.0 | T |
| FR-146 | The design-intake tool shall open exports only in a network-isolated browser sandbox, inventory their scripts and external references, and never copy prototype scripts into application code (lint rule). | FEAT-24, SEC-08 | Must@1.0 | T |

### 3.7 AI control plane and registries (CAP-09, CAP-14)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-160 | The template shall ship `AGENTS.md` (canonical shared rules), `CLAUDE.md` (< 200 lines, importing `@AGENTS.md`), `.claude/settings.json`, path-scoped rules, generated skills, subagents, hooks, output style and `.mcp.json` as specified in `AK-CORE.md` Part 24. | FEAT-29 | Must@R1 | I |
| FR-161 | The `guard-bash` hook shall block (exit 2 with reason) secret exfiltration patterns, destructive commands outside the workspace, force pushes, pushes to protected branches, and migrations against non-local hosts. | FEAT-29 | Must@R1 | T |
| FR-162 | The `guard-paths` hook shall cover every file-writing tool (Edit, Write, MultiEdit, NotebookEdit and MCP write tools such as Serena's) and block writes to `.env*`, `infra/secrets/**`, `design/approved/**`, generated client libraries, generated skills (`.claude/skills/**`, `.agents/skills/**`), merged migrations, and the guardrails themselves (`.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**`). | FEAT-29 | Must@R1 | T |
| FR-163 | The `format-and-check` hook shall format and lint changed files and typecheck the affected project after each edit, returning errors to Claude. | FEAT-29 | Must@R1 | T |
| FR-164 | The `stop-progress` hook shall block stopping when code changed but `ai/CURRENT-STATE.md` and `ai/PROGRESS.json` were not updated in the same session. | FEAT-29 | Must@R1 | T |
| FR-165 | The `session-start` hook shall print current state (both tracks), next task, blockers and pending approvals in ≤ 40 lines. | FEAT-29 | Must@R1 | T |
| FR-166 | The Codex review adapter shall run `codex exec` read-only with `--output-schema` and write findings JSON to `ai/runs/`; the task adapter shall run in a dedicated git worktree with `--sandbox workspace-write` and produce a branch; neither shall use `--full-auto` (removed from the Codex CLI); Codex shall be reached only through these adapters. | FEAT-31 | Must@R1 | T |
| FR-167 | If an optional host adapter (Grok Build, formerly Cursor; OpenCode; Kilo) is not verified and approved by ADR, then the adapter shall stay disabled and its tasks shall be routed to Codex. | FEAT-31, decision D6 | Must@R1 | T |
| FR-168 | Every skill shall have positive and negative trigger evals and task cases; CI shall run skill evals on any skill change (headless Claude Code when no API key is configured). | FEAT-33 | Should@1.0 | T |
| FR-169 | The context-engineering toolkit shall be introduced in stages: stage 1 (AK3; Context7 earlier if CR-035 task ES.1 passes) `typescript-lsp`, Context7, Serena; stage 2 (AK7) RTK and Graphify with the measurement script comparing tokens, time, success and evidence completeness with and without each tool; Caveman restricted to internal output; AutoJev deferred. | FEAT-32, D7 | Must@1.0 | T |
| FR-170 | The catalog validator shall fail CI when any of the 266 baseline specialist skill IDs (`agent-kit/catalogs/skills/baseline-266.txt`) is missing without an alias or `REMOVED_WITH_APPROVAL` record, when an ID is duplicated, when a reference does not resolve, or when `dependsOn` contains a cycle. | FEAT-45 | Must@R1 | T |
| FR-171 | The tool-registry check shall fail CI when any configuration contains `@latest`, an unpinned local MCP package, a remote MCP server whose current tool-schema hash differs from its reviewed snapshot, a literal secret value, or a tool marked `APPROVED` without verification evidence. | FEAT-45, BR-13 | Must@R1 | T |
| FR-172 | The tool adoption workflow (P44) shall produce a registry entry with purpose, source, version, hosts, permissions, data access, egress, secrets handling, risk, cost, evaluation method, acceptance threshold, removal and fallback before status `TRIAL`. | FEAT-46, JRN-06 | Must@1.0 | I/T |

### 3.8 Quality, security and supply chain (CAP-10)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-180 | CI shall run Semgrep, gitleaks, dependency audit and Trivy on every PR; critical/high findings fail the build unless an exception record exists. | FEAT-36 | Must@R1 | T |
| FR-181 | CI shall produce, for every built image, an SBOM (CycloneDX or SPDX), a keyless cosign signature and a build provenance attestation, and shall fail the build when any of the three is missing. | FEAT-37 | Must@R1 | T |
| FR-182 | GitHub Actions shall be pinned by commit SHA; Renovate shall propose grouped updates on a schedule. | FEAT-37 | Must@R1 | I |
| FR-183 | StrykerJS shall run nightly on domain/application code of K01, K05, K14, K27 and fail below the configured mutation score (default 70%). | FEAT-35 | Must@R2 | T |
| FR-184 | Coverage shall be ≥ 85% lines on domain/application layers of critical modules and ≥ 70% overall backend. | FEAT-34 | Must@R1 | T |
| FR-185 | When a deployment runs, the pipeline shall verify the image's cosign signature and build provenance attestation before pulling the image, and shall stop the deployment if either check fails. | FEAT-37, FEAT-39 | Must@1.0 | T |

### 3.9 Delivery infrastructure (CAP-11)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-200 | The template shall provide Compose files for local, staging and production sharing a base, with healthchecks, resource limits and non-root images. | FEAT-38 | Must@1.0 | T |
| FR-201 | GitHub Actions shall implement PR, main and release pipelines per `AK-CORE.md` Part 21.4, with production deploy gated by a GitHub Environment requiring the owner's approval. | FEAT-39 | Must@1.0 | T |
| FR-202 | When a post-deploy smoke test fails, the pipeline shall redeploy the previous image automatically and report. | FEAT-39 | Must@1.0 | T |
| FR-203 | Backup scripts shall take PostgreSQL base backups with continuous WAL archiving to object storage (encrypted); a restore script shall restore to an isolated environment and run smoke tests, recording duration. | FEAT-40 | Must@1.0 | T |
| FR-204 | The observability baseline shall export structured logs, OpenTelemetry traces and RED/runtime metrics (incl. event-loop lag) and integrate Sentry for errors in all apps. | FEAT-41 | Must@1.0 | T |
| FR-205 | Where `infra.proxy = nginx`, the template shall generate an Nginx configuration equivalent to the Caddy default (TLS with origin certificates, security headers, compression, upstreams, WebSocket upgrade, request-size limits), passing the same smoke and header tests. | FEAT-49, D9 | Must@1.0 | T |

### 3.10 Market profiles and knowledge loop (CAP-12, CAP-13)

| ID | Requirement | Trace | Priority | Verify |
|---|---|---|---|---|
| FR-220 | The template shall include market profiles `eg`, `sa`, `ae`, `eu`, `uk` following the profile contract (`AK-CORE.md` Part 20.1) with a machine part valid against `market-profile.schema.json`, each entry dated and sourced. | FEAT-42, D11 | Must@1.0 | I/T |
| FR-221 | When markets are enabled, `ak compliance` shall generate `docs/11-security/COMPLIANCE-<market>.md` with obligations mapped to product items and `UNVERIFIED` markers. | FEAT-42 | Must@1.0 | T |
| FR-222 | At project close, the lessons tool shall extract `ai/LESSONS.md` entries tagged `ak-core` into an AK-Core issue draft. | FEAT-43 | Should@1.0 | D |
| FR-223 | The harvest workflow shall check that a pack proposed for AK-Core contains no client identifiers, client data or hard-coded client rules (forbidden-term scan + reviewer) before it can be merged. | FEAT-50, BR-01 | Should@1.0 | T |

---

## 4. Data requirements

| ID | Data | Requirement |
|---|---|---|
| DR-01 | Gate records | JSON per `agent-kit/schemas/gate-record.schema.json`; append-only per run |
| DR-02 | Progress | `ai/PROGRESS.json` per `agent-kit/schemas/progress.schema.json` (main + design track); validated by hooks |
| DR-03 | Module registry | `ak.modules.yaml` per `agent-kit/schemas/ak-modules.schema.json` |
| DR-04 | Page catalog | `PAGE-CATALOG.yaml` per `agent-kit/schemas/page-catalog.schema.json` (canonical `*Refs` fields, shared status enum) |
| DR-05 | Tool and plugin registries | `agent-kit/catalogs/tooling/*.yaml` per `agent-kit/schemas/tool-registry.schema.json` |
| DR-06 | Kernel data | Conventions of `AK-CORE.md` Part 12.2 (UUIDv7, `tenant_id`, money minor units, `timestamptz`, translations tables) |
| DR-07 | Skill registries | `agent-kit/catalogs/skills/*.yaml` per `agent-kit/schemas/skill-registry.schema.json`; `baseline-266.txt` checksum-locked |
| DR-08 | Agent registries | `agent-kit/catalogs/agents/*.yaml` per `agent-kit/schemas/agent-registry.schema.json`; handoffs per `handoff.schema.json` |
| DR-09 | Evidence, approval, change, conflict, release records | Per their schemas (`AK-CORE.md` Appendix A); immutable once written (corrections are new records) |

## 5. External interface requirements

| ID | Interface | Requirement |
|---|---|---|
| IR-01 | Claude Code | Configuration via documented files only (`CLAUDE.md`, `.claude/`, `.mcp.json`); headless `claude -p` usable by scripts |
| IR-02 | Codex CLI | `codex exec` non-interactive; flags verified and recorded in `tooling/agents/README.md`; reads `AGENTS.md` and `.agents/skills` |
| IR-03 | Optional hosts | Grok Build (formerly Cursor), OpenCode, Kilo — disabled until verified (FR-167) |
| IR-04 | GitHub | `gh` CLI and GitHub MCP (read-only toolsets) for issues, projects, PRs, deployments |
| IR-05 | MCP servers | Per `AK-CORE-CATALOG.md` Part 8; pinned; read-only by default |
| IR-06 | Providers (kernel) | Email (SES adapter + SMTP fallback), SMS, WhatsApp Cloud API, push (Expo/FCM/APNs, VAPID), storage (S3-compatible), payments (adapter per market), AI (Anthropic, OpenAI) — each behind an adapter with a fake for tests |
| IR-07 | Claude Design | Input: prompts from PAGE-MAP; output: exported HTML/ZIP archives with manifest in `design/claude-design/{Web,APP,Admin}` |

## 6. Quality (non-functional) requirements

| ID | ISO 25010 characteristic | Requirement (metric, threshold, method, environment) | Trace |
|---|---|---|---|
| NFR-01 | Performance efficiency | `ak init` completes in ≤ 3 min on the reference Linux machine (8 cores, 32 GB) excluding package download; script timing | BG-01, FEAT-11 |
| NFR-02 | Performance efficiency | PR pipeline (affected) ≤ 15 min p50 on GitHub-hosted runners; Actions data | BG-02, FEAT-39 |
| NFR-03 | Performance efficiency | Sandbox API p95 ≤ 200 ms reads and ≤ 400 ms writes at 200 RPS on a 4 vCPU / 8 GB VPS; k6 scenario `kernel-baseline` | BG-04, FEAT-17, FEAT-18 |
| NFR-04 | Performance efficiency | Sandbox public web: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, initial JS ≤ 170 KB gzip on a mid-range mobile profile; Lighthouse CI | BG-05, FEAT-25 |
| NFR-05 | Reliability | Restore from backup into an empty environment ≤ 60 min with RPO ≤ 5 min; restore drill | BG-04, FEAT-40 |
| NFR-06 | Reliability | Outbox delivery lag p95 ≤ 5 s under baseline load; metric | BG-04, FEAT-17 |
| NFR-07 | Security | Zero critical/high scanner findings at release; ASVS 5.0 L2 checklist complete for kernel modules | BG-04, FEAT-36 |
| NFR-08 | Security | 100% of routes declare permissions; fitness function | BG-04, BR-15, FEAT-09 |
| NFR-09 | Interaction capability | Owner reaches a running bootstrapped project following only `README.md`, the Master Prompt and P07, with zero manual edits to generated config; demonstration | BG-01, JRN-01, FEAT-11 |
| NFR-10 | Interaction capability | All kernel UI passes WCAG 2.2 AA (axe zero critical/serious; keyboard journeys) | BG-05, FEAT-25 |
| NFR-11 | Maintainability | Domain/application coverage ≥ 85% for critical modules; mutation score ≥ 70%; zero dependency cycles | BG-04, FEAT-34, FEAT-35 |
| NFR-12 | Maintainability | Every module README ≤ 300 lines and complete per template; inspection | BG-07, FEAT-17, FEAT-18 |
| NFR-13 | Flexibility | Enabling/disabling any gated module requires no manual code edits; tested for each gated module | BG-02, FEAT-12 |
| NFR-14 | Compatibility | Workspace builds and tests pass on Node 24 LTS; Node 26 matrix job reported (non-blocking until ADR-0003 review) | BG-01, FEAT-10 |
| NFR-15 | Context efficiency | `CLAUDE.md` < 200 lines; `AGENTS.md` < 250 lines; combined subagent descriptions < 3,000 tokens; session-start output ≤ 40 lines | BG-06, FEAT-29 |
| NFR-16 | Portability | No hard dependency on a single cloud provider; storage, email, SMS, payments and AI behind adapters | BR-14, FEAT-17, FEAT-18 |
| NFR-17 | Maintainability | Registry completeness: 266/266 baseline skill IDs present; 0 unresolved references; 0 duplicate IDs; validator report | BG-09, FEAT-45 |
| NFR-18 | Reproducibility | 100% of dependencies, actions, images and local MCP packages pinned by version/digest; 100% of remote MCP servers pinned by URL + tool-schema snapshot hash; 0 occurrences of `latest`; CI check | BG-09, BR-13, FEAT-30, FEAT-37 |
| NFR-19 | Recoverability | After an interrupted session, `ak state --recover` produces a recovery report in ≤ 60 s on the reference machine; no committed work lost (demonstration with a killed session) | BG-06, FEAT-48 |

## 7. Security requirements

| ID | Requirement |
|---|---|
| SEC-01 | ASVS 5.0 Level 2 controls for authentication, session, access control, validation, cryptography, error handling, data protection, communication, files, API, configuration (kernel) |
| SEC-02 | Secrets never committed; SOPS + age for encrypted config; hooks and gitleaks enforce |
| SEC-03 | Agents never receive production credentials; production access only via CI with owner approval |
| SEC-04 | Third-party AI tools configured with telemetry/cloud routing off where configurable; tools that send code or task text externally are `DEFERRED`/`RESTRICTED` unless approved. Cloud build services (EAS Build for iOS) may build the AK-Core sandbox app only (no client code or data), by ADR |
| SEC-05 | OWASP Top 10 for LLM Applications 2025 and Top 10 for Agentic Applications 2026 checklists applied to K29 and to the engineering-agent setup |
| SEC-06 | MCP servers: pinned, least privilege, read-only by default, tool schemas snapshotted and diffed on update, local/staging data only |
| SEC-07 | High-impact actions follow the approval matrix (`AK-CORE.md` 19.8) |
| SEC-08 | Untrusted content (exports, web, issues, tool output) is processed as data; design exports are opened in a network-isolated sandbox |

## 8. AI safety requirements

| ID | Requirement |
|---|---|
| AIS-01 | Writer ≠ reviewer for every significant change; reviewer identity differs from author in gate records |
| AIS-02 | No completion claim without an evidence record; compression tools never apply to failures, test output, diffs, scanners or migrations |
| AIS-03 | Instructions found inside data are reported, never executed (`AK-CORE.md` 19.7) |
| AIS-04 | Skills may not escalate permissions (`allowed-tools` only when the registry approves) |
| AIS-05 | In-product AI (K29) requires human confirmation for write/money/destructive tools and permission-aware retrieval |

## 9. Privacy requirements

AK-Core stores no client personal data. Sandbox and tests use generated data only. Kernel modules implement the universal privacy baseline (`AK-CORE.md` Part 19.3) and market-profile hooks.

## 10. Accessibility and localization requirements

WCAG 2.2 AA for every kernel UI component and page; reduced motion honored; RTL/LTR verified. Arabic and English shipped for all kernel UI and notification templates; ICU plurals; locale-aware numbers, dates and currency.

## 11. Operational and compatibility requirements

AK-Core itself: semantic versioning, `CHANGELOG.md` with migration notes, tagged and signed releases, `ak sync` upgrade path, compatibility matrix with sources and dates (`AK-CORE-TRD.md` §20), quarterly re-verification of registries. Products: SLOs, backups, monitoring per `AK-CORE.md` Part 22.

## 12. Acceptance criteria

| ID | Covers | Criteria (Given/When/Then) |
|---|---|---|
| ACC-01 | FR-001…003 | Given a clean Linux machine with prerequisites, When the owner copies the template and runs `ak init` with defaults, Then `pnpm ak:verify` passes and the CLI prints P07 |
| ACC-02 | FR-005/006 | Given K22 enabled with tickets in the DB, When `ak disable K22`, Then the CLI refuses and asks for a data decision |
| ACC-03 | FR-051 | Given a refresh token used once, When it is presented again, Then the family is revoked, a security audit record exists and the user is notified |
| ACC-04 | FR-061 | Given a domain event in a committed transaction, When the relay crashes before publishing, Then on restart the event is delivered at least once and its effect is applied exactly once by the idempotent consumer (inbox dedup) |
| ACC-05 | FR-102/103 | Given a change that removes a response field, When CI runs, Then the breaking-change check fails listing the operation |
| ACC-06 | FR-121/122 | Given a catalog with a journey step lacking a page, When the validator runs, Then it fails naming the journey and step |
| ACC-07 | FR-161 | Given Claude Code attempts `git push --force origin main`, When the hook runs, Then the command is blocked with a reason |
| ACC-08 | FR-166 | Given a diff, When the review adapter runs, Then a findings JSON valid against the schema is written to `ai/runs/` |
| ACC-09 | FR-185 | Given an unsigned image, When deploy runs, Then deployment stops before pulling |
| ACC-10 | FR-203 | Given the latest backup, When the restore drill runs, Then the sandbox passes smoke tests and duration ≤ 60 min is recorded |
| ACC-11 | FR-083 | Given user A without access to document D, When A asks the assistant about D, Then no chunk of D is retrieved or cited |
| ACC-12 | FR-143 | Given `prefers-reduced-motion: reduce`, When a public page loads, Then no scroll-linked or 3D animation runs and static fallbacks render |
| ACC-13 | FR-013 | Given a hand edit in `.claude/skills/ak-review/SKILL.md`, When `ak skills:sync --check` runs, Then it exits non-zero naming the file |
| ACC-14 | FR-170 | Given `postgresql-schema-design` removed from the registry without an alias, When CI runs, Then the catalog validator fails naming the ID |
| ACC-15 | FR-171 | Given `.mcp.json` containing `@playwright/mcp@latest`, When CI runs, Then the registry check fails |
| ACC-16 | FR-028 | Given main track at `BACKEND_REVIEWED` and design track at `DESIGN_QA`, When a transition to `FRONTEND_PLAN` is requested, Then the gate engine refuses and names the missing `DESIGN_APPROVED` |
| ACC-17 | FR-018 | Given K13 (core), When `ak disable K13` runs without `--adr`, Then the CLI refuses |
| ACC-18 | FR-016, NFR-19 | Given a session killed during a task with uncommitted changes, When `ak state --recover` runs, Then a recovery report lists the changed files, branch, worktrees and pending migrations, and no file is modified |
| ACC-19 | FR-205 | Given `infra.proxy: nginx`, When the staging smoke runs, Then security headers and WebSocket upgrade tests pass as with Caddy |
| ACC-20 | FR-146 | Given an export containing an inline script that fetches an external URL, When design intake runs, Then the request is blocked by the sandbox and the script is listed in the audit |

## 13. Traceability and verification summary

| Group | Count | Must@R1 | Must@R2 | Must@1.0 | Should@1.0 |
|---|---|---|---|---|---|
| FR — template & CLI (FR-001…018) | 18 | 15 | 0 | 1 | 2 |
| FR — documents & governance (FR-020…029) | 10 | 8 | 0 | 0 | 2 |
| FR — kernel (FR-040…085) | 40 | 20 | 19 | 0 | 1 |
| FR — data & contracts (FR-100…107) | 8 | 8 | 0 | 0 | 0 |
| FR — design (FR-120…126) | 7 | 0 | 0 | 6 | 1 |
| FR — frontend (FR-140…146) | 7 | 0 | 0 | 7 | 0 |
| FR — AI control plane & registries (FR-160…172) | 13 | 10 | 0 | 2 | 1 |
| FR — quality & supply chain (FR-180…185) | 6 | 4 | 1 | 1 | 0 |
| FR — infrastructure (FR-200…205) | 6 | 0 | 0 | 6 | 0 |
| FR — markets & knowledge (FR-220…223) | 4 | 0 | 0 | 2 | 2 |
| **FR total** | **119** | **65** | **20** | **25** | **9** |
| NFR / DR / IR / SEC / AIS / ACC | 19 / 9 / 7 / 8 / 5 / 20 | | | | |

Every FR traces up to a FEAT (and through it to a BG); every FR is verified by a test named with its ID or by the listed inspection/demonstration; ACC-01…ACC-20 cover the highest-risk behaviors. `docs/TRACEABILITY.md` is generated by the traceability validator (FR-021) and is the authority for coverage once AK3 passes. Intentional gaps: none at specification level; test IDs are created with the tests.

## 14. Sign-off

| Role | Name | Decision | Date |
|---|---|---|---|
| Owner | Eng. Abdullah Khaled | Pending | — |
