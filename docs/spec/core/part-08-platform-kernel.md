# Part 8 — The Platform Kernel: Modules K01–K30

## 8.1 Kernel contract (every module follows it)

Each kernel module is a set of Nx libraries laid out platform-first (ADR-0021): `libs/kernel/backend/<slug>` (NestJS module with `module.manifest.yaml`), `libs/kernel/web/admin-<slug>` (admin pages), module-specific web or mobile parts under `libs/kernel/web/` and `libs/kernel/mobile/`, and `libs/contracts/<slug>` (shared Zod contracts); only the parts that exist. `<slug>` is the module slug of Part 0.4 without the `K<NN>-` prefix (`jobs` for `K14-jobs`). Every kernel library carries the Nx tags `kernel:<slug>` and `platform:<backend|web|mobile|shared>`; `ak disable` finds a module's parts by its `kernel:<slug>` tag. A module ships with:

| Item | Required content |
|---|---|
| `module.manifest.yaml` | id, version, dependencies, settings schema, permissions, flags, events, entities, routes, admin pages, jobs |
| Entities + migrations | Owned tables only; no cross-module foreign writes |
| Public API | Use cases exposed through a module facade; other modules never import internals |
| HTTP endpoints | OpenAPI-annotated controllers, versioned (`/api/v1`) |
| Events | Domain events published through the outbox (Part 8.3 K14) |
| Permissions | Declared in the manifest, registered automatically in the permission catalog |
| Settings | Typed schema with defaults and scope (system / tenant / user) |
| Admin pages | Registered into the admin shell navigation when enabled |
| Tests | Unit, integration (Testcontainers), contract, and E2E for its critical flow |
| Docs | `README.md` (purpose, config, events, permissions, extension points) |
| Kill switch | Every user-facing capability is guarded by a flag |

Disabling a module removes its routes, navigation entries, jobs and permissions from the running system; its tables remain until an explicit, approved data-removal migration.

## 8.2 Kernel module catalog (all 30 built and verified in AK-Core 1.0; project activation per Part 4.3)

| ID | Module | Class | Why it exists |
|---|---|---|---|
| K01 | Identity & Authentication | Core | Every product needs secure sign-in |
| K02 | Sessions & Devices | Core | Users and admins control where they are signed in |
| K03 | Users & Profiles | Core | One identity across Web, APP and Admin |
| K04 | Organizations & Tenancy (single-tenant mode, tenant-ready) | Core | Switch to multi-tenant without rebuild |
| K05 | Roles & Permissions (RBAC + ABAC policies) | Core | Fine-grained, auditable access |
| K06 | Settings | Core | Configure without code at system, tenant and user scope |
| K07 | Feature Flags, Kill Switches & Maintenance Mode | Core | Ship safely, turn off failures instantly |
| K08 | Theming & Branding | Gated | Brand editor, light/dark, tokens served to all apps |
| K09 | Localization & Multilingual Content | Gated | Arabic and English everywhere, RTL/LTR |
| K10 | Files & Media | Gated | Secure uploads, image variants, deduplication |
| K11 | Notifications (multi-channel) | Gated | Email, SMS, WhatsApp, web push, mobile push, in-app |
| K12 | In-App Inbox & Announcements | Gated | Messages and announcements inside the product |
| K13 | Audit Log & Activity | Core | Who did what, when, from where |
| K14 | Jobs, Scheduler & Outbox | Core | Reliable background work and events that never get lost |
| K15 | Realtime, Web Push & PWA | Gated | Live updates, push, installable web app |
| K16 | Search | Gated | Arabic/English full-text search from day one |
| K17 | Privacy Center | Gated | Consent records, data export, deletion, retention (rights per enabled market profiles) |
| K18 | Abuse Protection | Core | Rate limits, bot challenges, lockouts, anomaly flags |
| K19 | System Console | Core | Jobs, queues, schedules, errors, audit, health in one admin place |
| K20 | Status & Health | Core | Health endpoints and a public status page |
| K21 | Help Center & Feedback | Gated | Articles, FAQs, in-product feedback |
| K22 | Support Tickets | Gated | Track customer issues from the admin |
| K23 | Invitations & Onboarding | Gated | Invite staff/users, guided first-run |
| K24 | Bulk Import / Export | Gated | CSV/XLSX with preview, validation and dry-run |
| K25 | User Preferences | Core | Language, theme, notification channels, quiet hours |
| K26 | Admin Productivity (Command Palette & Saved Views) | Gated | Ctrl+K navigation, saved filters and views |
| K27 | Payments & Invoicing | Gated | Provider adapters per market profile, idempotency, refunds, reconciliation, receipts, e-invoicing adapters |
| K28 | CMS | Gated | Pages, blocks, posts, FAQs, SEO metadata, redirects, sitemaps |
| K29 | AI Gateway & Assistants | Gated | Provider-agnostic AI (Anthropic/OpenAI), budgets, tools with approval |
| K30 | Analytics, Reports & Export | Gated | Event tracking with consent, KPI dashboards, scheduled exports |

Infrastructure baseline (not a module, always on): automated database backups to off-server object storage with retention, plus a restore procedure. A **restore drill** is a mandatory release gate (Part 26), even though automated restore testing is not a default module.

## 8.3 Module specifications

Notation: **E** entities · **API** main endpoints · **A** admin pages · **Ev** events · **F** flags · **P** permissions · **S** settings.

### K01 Identity & Authentication

- Methods: email + password (Argon2id), phone OTP (channel chain WhatsApp → SMS → email when K11 is enabled; email only through the platform notification port otherwise), Google, Apple, passkeys (WebAuthn), magic link (optional flag).
- Admin MFA mandatory (TOTP + passkey); recovery codes; step-up auth for sensitive actions.
- Tokens: short-lived access token (JWT, 10–15 min) + rotating refresh token (httpOnly, Secure, SameSite cookie on web; secure storage on mobile) with reuse detection.
- Account lockout and progressive delays; breached-password check (k-anonymity API) behind flag.
- Guest checkout pattern: browse anonymously, create account at commitment point without losing state.
- **E** `identity_accounts, credentials, oauth_links, passkeys, otp_challenges, mfa_factors, recovery_codes` · **API** `/auth/*` · **A** auth settings, providers · **Ev** `user.registered, user.signed_in, auth.mfa_enabled, auth.suspicious_login` · **F** `auth.method.*`, `auth.magic_link` · **P** `auth.providers.manage` · **S** password policy, OTP TTL, lockout thresholds, allowed providers.

### K02 Sessions & Devices

- Session list with device, location (coarse), last activity; revoke one or all; admin can revoke for a user (audited).
- New-device sign-in notification. Idle and absolute session timeouts per role.
- **E** `sessions, devices` · **Ev** `session.revoked, device.new`.

### K03 Users & Profiles

- Profile, avatar, contact points (verified email/phone), locale, timezone, date of birth (only if justified).
- Account states: `pending, active, suspended, deleted(pending purge)`.
- Admin user management with search, filters, export, suspension with reason; saved views appear only when K26 is enabled (core modules never depend on gated ones, 8.3.1).
- **E** `users, user_profiles, contact_points` · **P** `users.read, users.manage, users.suspend, users.export`.

### K04 Organizations & Tenancy

- Default mode `single`: one implicit organization. All tenant-scoped tables still carry `tenant_id` (NOT NULL, defaulted to the single tenant) so multi-tenancy is a configuration switch plus RLS policies, never a data migration.
- Mode `multi` (pack, Part 10): tenant resolution (subdomain/header/path), PostgreSQL Row-Level Security, per-tenant settings/branding/flags, tenant admin, cross-tenant negative tests.
- **E** `tenants, organizations, memberships, teams` · **S** `tenancy.mode`.

### K05 Roles & Permissions

- Permission catalog generated from module manifests (`<module>.<resource>.<action>`), never hand-maintained.
- Relationship-based sharing (owners, editors, viewers of nested resources, external guests) is delegated to the Fine-Grained Authorization pack (OpenFGA, Zanzibar-style) when enabled; K05 stays the gateway so call sites do not change.
- Roles = bundles of permissions; system roles (`super_admin, admin, staff, customer`) + custom roles editable in admin.
- ABAC policies for ownership and context (e.g., `order.owner == user`, `tenant match`, `time window`, `amount ≤ limit`) evaluated in a central policy engine (CASL-style rules compiled server-side).
- Field-level visibility for sensitive attributes (PII masking by permission).
- Deny by default; every endpoint declares its permission; CI fails if an endpoint lacks one.
- Authorization matrix document generated: `docs/11-security/AUTHZ-MATRIX.md`.
- **E** `roles, role_permissions, user_roles, policies` · **A** roles editor with diff preview · **Ev** `role.changed` (audited, notified).

### K06 Settings

- Typed settings registry; each module contributes a JSON-Schema; scope `system | tenant | user`; secret settings stored encrypted and never returned to clients.
- Versioned changes with audit and rollback to previous value; cache with invalidation via event.
- Admin UI auto-generated from schema (grouped, searchable, validation, "reset to default").

### K07 Feature Flags, Kill Switches & Maintenance Mode — see Part 9

### K08 Theming & Branding

- Design tokens (DTCG format) stored per brand/tenant; served as CSS variables to Web/Admin and as a JSON theme to the Expo app.
- Brand editor: logo variants, colors with automatic contrast check (WCAG), typography choices from an approved list, radius/density presets, preview in light/dark and RTL/LTR.
- Theme modes: `light | dark | hc | hc-dark`, plus `system` (follow the OS: `prefers-color-scheme`; `prefers-contrast: more` selects `hc`, or `hc-dark` together with a dark preference).
- **E** `brands, theme_versions` · **P** `branding.manage` · publish requires preview + approval.

### K09 Localization & Multilingual Content

- UI strings: ICU MessageFormat catalogs per app; missing-key CI check; pseudo-localization in dev.
- Content: translatable fields stored as per-locale rows (`*_translations` tables) — not JSON blobs — for searchability and constraints.
- Locale negotiation: user preference → device → default; `ar` and `en` by default; RTL/LTR switching with logical CSS properties.
- Numbers, dates, currency formatted per locale; Arabic-Indic digits optional by setting.
- Arabic search normalization handled by K16.

### K10 Files & Media

- S3-compatible storage (Cloudflare R2 default); presigned direct uploads; content-type and size allowlists; optional malware scan hook; private vs public buckets.
- Content hash deduplication; image variants (AVIF/WebP, responsive sizes) generated by worker; EXIF stripping.
- Signed, expiring URLs for private files; file ownership and permission checks.
- **E** `files, file_variants, file_links` · **Ev** `file.uploaded, file.processed`.

### K11 Notifications

- Channels: email (Amazon SES default; adapter interface), SMS (provider adapter), WhatsApp Business (Cloud API adapter), web push (VAPID), mobile push (Expo Push / FCM / APNs), in-app (K12).
- Notification types registry: each type declares channels, priority (`transactional | operational | marketing`), template per locale, quiet-hours behavior, fallback chain (e.g., WhatsApp → SMS → email).
- Templates: versioned, localized, previewable, with variables schema; WhatsApp templates track Meta approval status.
- Delivery log with provider message IDs, status webhooks, retries with backoff, cost tracking per channel.
- Marketing requires recorded consent (K17) and one-click unsubscribe.
- **E** `notification_types, templates, deliveries, channel_providers` · **A** templates editor, delivery log, provider settings.

### K12 In-App Inbox & Announcements

- Per-user inbox with read/unread, archive, deep links; realtime delivery via K15.
- Announcements: targeted by role/segment/platform, scheduled, with start/end, dismissible, optional banner/modal.

### K13 Audit Log & Activity

- Append-only audit records for every state-changing admin action and every security event: actor, action, target, before/after diff (PII masked), IP, user agent, request ID, timestamp.
- Tamper evidence: hash chain per day; export; retention by setting.
- User-facing activity feed (subset) where the product needs it.

### K14 Jobs, Scheduler & Outbox

- BullMQ on Valkey (Redis-compatible); workers in `apps/worker`; idempotent jobs with deduplication keys; retries with exponential backoff and jitter; dead-letter queue with admin replay.
- Transactional outbox: domain events written in the same DB transaction, relayed to queues/webhooks by a dispatcher; consumers idempotent (inbox table).
- Scheduler: cron-like repeatable jobs registered by modules (cleanup, retention, reminders, reconciliation).
- **E** `outbox_events, inbox_events, job_runs`.

### K15 Realtime, Web Push & PWA

- Socket.IO gateway with the Redis-protocol adapter on Valkey; authenticated namespaces; room-per-entity; server-only emit through an event service; backpressure and rate limits.
- Web push subscriptions (VAPID); PWA manifest, service worker (Angular), offline fallback page, install prompt.
- Realtime events catalog documented next to OpenAPI (`docs/08-api/EVENTS.md`, AsyncAPI optional).

### K16 Search

- PostgreSQL full-text search with `tsvector` per locale, `pg_trgm` for fuzzy matching, `unaccent`; Arabic normalization (alef forms, taa marbuta, yaa/alef maqsura, diacritics and tatweel removal) applied at index and query time.
- Search index tables maintained by events; ranking configurable; synonyms dictionary in admin.
- Upgrade path (ADR): Meilisearch or OpenSearch when data size or relevance needs justify; vector search (pgvector) for AI retrieval via K29.

### K17 Privacy Center

- Consent records (purpose, version of text, channel, timestamp, source, withdrawal) — evidence-grade.
- Data subject requests: export (machine-readable archive), correction, deletion (soft-delete → scheduled purge, keeping legally required financial records), with identity verification and SLA tracking.
- Retention policies per data category executed by scheduled jobs; data classification tags on entities.
- Cookie/tracking consent banner for web with category choices; analytics tags load only after consent.
- Breach response support: incident record, affected-subject query, notification templates (regulator and data-subject notification deadlines come from the enabled market profiles, Part 20).

### K18 Abuse Protection

- Rate limiting at Cloudflare (edge) and in the API (per IP, per user, per route class) with Valkey token buckets.
- Bot challenge (Cloudflare Turnstile) on sign-up, login after failures, OTP requests, contact forms, checkout.
- OTP abuse guards (per number/day caps, cost alarms), disposable-email detection (flag), velocity checks (purchases per card/device), anomaly flags into the System Console.

### K19 System Console (admin)

- Views: queues and jobs (with retry/replay/cancel), schedules, outbox lag, errors (linked to Sentry), audit search, feature flags, cache keys (read-only by default), health, versions/build info, provider status, cost meters (AI, messaging).
- Every console action is permissioned and audited.

### K20 Status & Health

- `/health/live`, `/health/ready` (DB, Valkey, storage, providers) for orchestration; public status page (static, updated by monitors and incidents) optional per project.

### K21 Help Center & Feedback

- Localized articles and FAQ categories (stored in K21's own tables; edited through K28 when K28 is enabled), contextual help links from pages, search via K16.
- Feedback widget: rating + text + screenshot (opt-in) + page context; triage queue in admin; optional conversion to ticket.

### K22 Support Tickets

- Tickets from users, AI assistant handover, or staff; categories, priority, SLA timers, assignment, internal notes, canned replies, attachments (K10), status notifications; customer view in Web/APP.

### K23 Invitations & Onboarding

- Staff invitations with role and expiry; user invitations/referrals (when product needs); single-use, hashed tokens.
- Onboarding: per-platform first-run checklist, product tours (flag), progressive profile completion.

### K24 Bulk Import / Export

- Upload → schema mapping → preview with validation errors → dry run → commit as a job → result report; idempotent re-runs; templates downloadable.
- Exports run as jobs with filters, permission-aware columns (PII masked unless permitted), expiring download links.

### K25 User Preferences

- Language, theme, timezone, number format, notification channel opt-ins per type, quiet hours, marketing consent (linked to K17), accessibility preferences (reduced motion, larger text).

### K26 Admin Productivity

- Command palette (Ctrl/Cmd+K) indexing navigation, records and actions the user may perform.
- Saved views: filters, columns, sort per list, personal or shared; default view per role.
- Keyboard shortcuts, bulk actions with confirmation and undo where possible.

### K27 Payments & Invoicing

- Provider adapter interface: `createPayment, confirm, refund (full/partial), void, getStatus, verifyWebhook, reconcile`. Adapters are selected from the enabled market profiles (Part 20), e.g., Paymob, Kashier or Fawry (Egypt); Moyasar, HyperPay or Tap (Saudi Arabia); Network International or Checkout.com (UAE); Stripe or Adyen (international).
- Idempotency keys on every money operation; payment state machine (`created → pending → authorized → captured → refunded/partially_refunded → failed/cancelled/expired`); webhook signature verification; reconciliation job comparing provider reports with internal records; never store card data (provider-hosted fields or redirect).
- Money stored as integer minor units + ISO currency; prices with tax breakdown; invoices/receipts generated (PDF) with sequential numbering; e-invoicing / e-receipt adapters per market profile (e.g., ETA in Egypt, ZATCA in Saudi Arabia, the accredited-provider network in the UAE) when the client is obligated (confirm with the client's accountant).
- Refund approvals by policy (amount thresholds → maker-checker pack optional).
- **E** `payments, payment_attempts, refunds, invoices, invoice_lines, ledger_entries (double-entry, optional), provider_events` · **Ev** `payment.captured, payment.failed, refund.completed`.

### K28 CMS

- Pages composed of typed blocks (hero, rich text, media, FAQ, CTA, gallery, embed) with schema validation; drafts, scheduling, preview links, version history and rollback.
- Posts/articles, FAQs, legal pages (terms, privacy) with versioning for consent references.
- SEO: per-page meta, Open Graph, canonical, hreflang, JSON-LD (Organization, Event, Product, FAQ, Article as relevant), sitemaps, robots, redirects manager (301/302) with 404 log.
- AI/answer-engine visibility: clean semantic HTML, structured data, `llms.txt` (optional), fast SSR pages.

### K29 AI Gateway & Assistants

- Provider-agnostic gateway: Anthropic and OpenAI adapters (more later), model routing per task class (`cheap | standard | premium`), configured in settings, switchable without deploy.
- Prompt registry (versioned prompts, variables schema, eval cases), response caching where safe, streaming.
- Budgets: monthly and daily caps per feature and per tenant; alerts at 50/80/100%; hard stop with graceful fallback.
- Tools/function calling through a registry: each tool declares permission, risk level (`read | write | money | destructive`), and whether human confirmation is required. Write/money/destructive tools always require explicit confirmation.
- Retrieval (RAG): content from CMS/help center/policies indexed with pgvector; citations shown to users.
- **Permission-aware retrieval:** every chunk carries tenant, owner and access metadata; filters are applied inside the retrieval query (never by filtering results afterwards); answers cite only sources the asking user may read; tested with cross-user and cross-tenant negative cases.
- Safety (OWASP Top 10 for LLM Applications 2025 and Top 10 for Agentic Applications 2026 as checklists): prompt-injection defenses (untrusted content tagged and isolated), PII redaction before sending where configured, output filtering, full conversation logs with retention policy.
- Assistants shipped: customer support assistant (with human handover to K22) and admin assistant (reports, drafting content, read-only by default). Channels: web/app chat; Telegram/WhatsApp admin bot via pack.
- Eval harness: golden question sets per assistant, run in CI on prompt/model changes; cost and latency per request recorded as metrics.

### K30 Analytics, Reports & Export

- First-party event tracking API with a typed event catalog (`docs/09-design/EVENTS-CATALOG.md`), consent-aware, mirrored to GA4/Meta/TikTok via server-side tagging when enabled.
- KPI dashboards in admin (sales, funnel, retention, sources, operations), date-range comparisons, drill-down.
- Report builder lite: predefined report definitions with filters; scheduled email exports; CSV/XLSX/PDF.
- Materialized views / rollup tables refreshed by jobs; heavy queries never on the request path.

## 8.3.1 Notification port for core modules

Core modules never depend on a gated module. Messages from core modules (OTP, lockout notices, new-device alerts, invitations to reset) go through the platform `NotificationPort` (`libs/kernel/backend/platform`). Without K11 it uses a built-in email adapter (SMTP; Mailpit locally) and stores nothing beyond a delivery log line. When K11 is enabled it binds the port to K11 (templates, preferences, channel fallback, delivery log). K25 stores channel preferences whether or not K11 is enabled; its consent link to K17 applies only when K17 is enabled.

## 8.4 Kernel quality bar

A kernel module is `BACKEND-VERIFIED` (the status used at R1 and R2) when: its tests pass in CI on PostgreSQL and Valkey containers; its migrations apply and roll forward on an empty database and on the sandbox demo dataset; its OpenAPI passes lint; its authorization matrix and enable/disable path are tested (NFR-13); and its security review (where required) has zero blockers. It becomes `VERIFIED` only when all `BACKEND-VERIFIED` checks above still pass and, in addition, its admin pages pass accessibility checks and it passes the full gate set inside the sandbox apps (AK8). Use by the first client project after 1.0 (the golden reference validation) moves it from `VERIFIED` to *field-proven*, recorded in its README.

---
