# Part 15 — PAGE-MAP.html: The Prompt Map

## 15.1 Purpose

`docs/09-design/PAGE-MAP.html` is a single self-contained page that gives the owner, in order, every prompt to run in Claude Design: one **Platform Master Prompt** per platform, the **Guide prompts**, and one **Page prompt** per page — each with a copy button, status tracking and the expected export path. It is generated from `PAGE-CATALOG.yaml` by `tooling/page-map-builder` and filled by Claude Code after brand intake.

## 15.2 PAGE-CATALOG.yaml (source of truth for pages)

Field names and enums are canonical (`agent-kit/schemas/page-catalog.schema.json`); the validator rejects unknown keys.

```yaml example
catalogVersion: 3
project: acme
platforms:
  web:   { label: Web,   designFolder: design/claude-design/Web }
  app:   { label: APP,   designFolder: design/claude-design/APP }
  admin: { label: Admin, designFolder: design/claude-design/Admin }
pages:
  - id: WEB-03-01
    platform: web
    family: commerce              # page family (15.8)
    section: { number: 3, name: Catalog }
    file: 03_Catalog/03-01_item-detail.html
    title: { en: Item detail, ar: تفاصيل العنصر }
    purpose: Inform and convince before purchase
    route: /items/:slug
    rendering: ssr                # ssr | ssg | csr (Web/Admin) ; native (APP)
    roles: [guest, customer]
    requirementRefs: [FR-031, FR-032, FR-040]
    capabilityRefs: [CAP-03]
    journeyRefs: [JRN-01]
    dataRefs: [ENT-item, ENT-variant]
    apiRefs: ["GET /api/v1/items/{slug}", "GET /api/v1/items/{id}/availability"]
    eventRefs: [item.viewed.v1]
    componentRefs: [Gallery, VariantSelector, PriceSummary, AvailabilityBadge, ReviewList]
    states: [initial, loading, success, error, forbidden]   # from the state matrix (15.9)
    flags: [catalog.reviews]
    priority: critical            # critical | high | normal | low
    dependsOn: [WEB-00-07]
    seo: { indexable: true, schema: Product }
    analytics: [item_viewed, variant_selected]
    designStatus: not_started     # shared status enum
    buildStatus: not_started      # shared status enum
```

Shared status enum (pages, tasks, catalog items): `not_started | in_progress | in_review | needs_revision | approved | completed | blocked | retired`. Meaning for pages: `designStatus: in_progress` = prompt issued; `in_review` = export in Design QA; `approved` = owner-approved; `buildStatus: completed` = implemented and passing fidelity QA.

The catalog is built from: PRD journeys and IA, SRS functional and interface requirements, API catalog, roles matrix, system states, and enabled modules' admin pages (each enabled module contributes its admin pages automatically).

## 15.3 PAGE-MAP.html functional specification

| Area | Behavior |
|---|---|
| Header | Project, AK-Core version, catalog version, brand swatches, generated date, overall progress |
| Platform tabs | `Web`, `APP`, `Admin`, each with its own progress bar and counts by status |
| Step 1 card | **Platform Master Prompt** (sets up the Claude Design project for that platform) with copy button |
| Step 2 list | **Guide prompts** in order (`00-00` … `00-10`) |
| Step 3 list | **Page prompts** grouped by section, ordered by priority then number; each row shows ID, title, purpose, roles, states, expected export path, dependencies, and a collapsible prompt with copy button |
| Next action | "Copy next prompt" button that always copies the first item whose `designStatus` is not `approved` or `completed` |
| Status | Per-item status selector stored in `localStorage` (try/catch guarded) + export/import of status JSON so Claude Code can read it into the catalog |
| Search & filters | By platform, section, priority, role, status |
| Coverage | Pages per platform, states total, % designed, % approved |
| Print | Clean print stylesheet listing all prompts |
| Accessibility | Keyboard operable, readable in light and dark, RTL/LTR aware for Arabic titles |

## 15.4 Platform Master Prompt (template)

```text
You are the lead product designer for <PRODUCT> on the <PLATFORM> platform.
This Claude Design project will contain the <PLATFORM> design guide and every <PLATFORM> page.

PRODUCT CONTEXT
- One-line promise: <promise>
- Audiences: <personas, devices, languages>
- Brand tone: <adjectives> · Signature element: <motif> · Concept: <concept statement>

DESIGN SYSTEM (non-negotiable)
- Use only these tokens (paste of semantic tokens with values for light/dark/hc/hc-dark).
- Typography: <Arabic font> + <Latin font>, scale <…>; Arabic is the primary direction (RTL), English LTR.
- Components must match the <PLATFORM> Guide files once created; reuse them in every page.

PLATFORM RULES
- <Web: viewports 360–1920, top nav, editorial layouts, SEO structure>
- <APP: iOS/Android mobile screens 360×800, 390×844, 430×932, safe areas, tab bar + stacks, thumb-first>
- <Admin: 1280–1920 primary, sidebar + top bar + command palette, compact data density>

OUTPUT RULES FOR EVERY FILE
- One standalone HTML file per page named exactly as instructed (e.g., 03-01_item-detail.html).
- Inline CSS/JS; one :root token block; preview toolbar with theme, direction, locale, viewport and state switcher.
- <meta name="ak:page-id" content="…"> and the other ak:* metadata.
- data-ak-component markers on design-system components.
- Realistic Arabic and English content, real edge cases, no lorem ipsum.
- WCAG 2.2 AA, visible focus, reduced-motion support, no horizontal scroll at the smallest viewport.

QUALITY BAR
- Luxury, distinctive, not a template. Reject generic gradients, random glassmorphism, stock imagery.
- Every page has all its listed states. Every interaction has hover/focus/active/disabled/loading feedback.

Confirm you understand, then wait for the first Guide prompt.
```

## 15.5 Guide prompt (template; only for projects that do not use AK Default)

With AK Default the eleven `00_Guide` files are generated (14.6.1) and this template is not used. It applies only when an ADR replaces AK Default with another design system.

```text
Create <PLATFORM>/00_Guide/00-<NN>-<slug>.html — "<Guide title>".
Goal: <what this guide page defines and why>.
Must include: <explicit checklist, e.g., for 00-07 components: Button (primary, secondary, ghost,
destructive; sizes; icon-only; loading; disabled), Input, Select, Checkbox, Radio, Switch, Date
picker, Search, Tabs, Badge, Chip, Avatar, Card, Table, Pagination, Dialog, Sheet, Toast, Tooltip,
Empty state, Skeleton…> with every state, in light/dark/hc/hc-dark and RTL/LTR.
Show token names next to each value. Add usage do/don't examples.
Follow all output rules from the Master Prompt.
```

## 15.6 Page prompt (template, one per page)

```text
Create <PLATFORM>/<NN_Section>/<NN-MM>_<slug>.html — page <PAGE-ID> "<Title (en)> / <Title (ar)>".

1. Purpose & user job: <one paragraph>. Primary action: <CTA>. Success = <outcome>.
2. Users & permissions: <roles>; what each role sees or cannot do.
3. Entry points / exits: <from where, to where, deep links>.
4. Content & data: <fields with realistic examples in ar/en, including edge cases>.
5. Layout & hierarchy: <sections top to bottom, emphasis, signature element placement>.
6. Components (reuse Guide): <list with variants>.
7. States to include in the state switcher: <default, loading, empty, error, …> with exact copy.
8. Interactions & motion: <hover, transitions, micro-interactions, what animates and why>.
9. Responsive behavior: <how layout recomposes at each listed viewport>.
10. Accessibility: <landmarks, focus order, labels, announcements>.
11. SEO (Web public pages): <title, description intent, headings, structured data type>.
12. Analytics events to mark: <event names on elements via data-ak-event>.
13. Business rules visible in UI: <limits, policies, timers, flags>.
14. Prohibited: <page-specific anti-patterns>.
Acceptance: all states present; both directions; both themes; tokens only; matches Guide components.
Follow all output rules from the Master Prompt.
```

## 15.7 After design: export intake

1. Owner exports the Claude Design project archive per platform and places the **unextracted** ZIP in `design/inbox/<Platform>/`.
2. Claude Code runs `ak design:ingest`, which extracts inside the network-isolated sandbox with safeguards (reject absolute paths, `..` segments, symlinks and hard links; limits on file count, per-file and total uncompressed size and compression ratio; allowed extensions only), computes the archive SHA-256, the file count and per-file SHA-256 checksums itself and compares them with the owner-recorded file list and `PAGE-CATALOG.yaml` (14.1.1; the manifest records the result and is never the reference); an incomplete or mismatching archive is rejected as a whole; writes the result to `design/claude-design/<Platform>/`, then validates names/metadata, imports status into `PAGE-CATALOG.yaml`, runs Design QA (14.9).
3. Missing or failing pages are listed with the exact prompt to re-run (and what to fix) in a refreshed `PAGE-MAP.html`.

## 15.8 Page family catalog (inventory checklist)

Inventory is not limited to navigation links. Check each family when it applies; record why a family does not apply.

| Family | Examples | Special states to inventory |
|---|---|---|
| Public marketing | Home, About, Services, Pricing, Contact | SEO, lead forms, consent |
| Content / editorial | Blog, Article, Category, Author | Search, pagination, related content |
| Commerce | Catalog, Category, Product, Cart, Checkout, Order | Stock, variants, payment failure, refund |
| Authentication | Login, Register, Verify, Forgot, Reset, Invite | Expired token, lockout, MFA |
| User workspace | Profile, Account, Preferences, Notifications | Empty, disabled, permission state |
| Admin | Overview, Users, Roles, Teams, Settings | Tenant boundary, bulk action, audit |
| Operations | Jobs, Queue, Logs, Integrations, Health | Retry, dead letter, incident |
| Data / analytics | Reports, Dashboards, Exports | Loading data, no data, partial data |
| Workflow | Requests, Approvals, Tasks, History | Transition validation, rejection, undo |
| File management | File list, Folder, Preview, Upload | Unsupported type, malware, quota, interrupted upload |
| Realtime | Inbox, Chat, Session, Live room | Reconnect, stale data, offline, participant leave |
| Billing | Plans, Subscription, Invoices, Usage | Payment failed, grace period, cancellation |
| System | 403, 404, 500, Maintenance, Offline | Retry, support, return path |
| Mobile-specific | Permissions, camera, location, push onboarding | Denied, restricted, OS version |
| Desktop-specific | Local settings, updater, tray, file picker | Update failed, offline, permission denied |

## 15.9 Page state matrix

Each page declares the states that apply and records why others do not: `initial`, `loading`, `skeleton`, `success`, `empty`, `no-results`, `error`, `partial`, `offline`, `forbidden`, `unauthenticated`, `disabled`, `submitting`, `success-feedback`, `conflict`, `rate-limited`. States that change a user decision or affect data are never omitted. This list is the only page-state vocabulary: `PAGE-CATALOG.yaml` `states`, export manifests (14.1.1), preview toolbars (14.7) and Design QA use these IDs and no others.

---
