# G02 — AK-CORE.md Parts 11–20 (lines 1238–2008) — spec-reader brief

Source: `AK-CORE.md` (3,296 lines), read 2026-12-06. Read-only extraction. Paraphrased; quotes are short.
Cross-checks done against `AK-CORE.md` outside the range, `AK-CORE-BRS.md`, `AK-CORE-CATALOG.md`, `AGENTS.md`.

---

## 1. Per Part / section: purpose and normative obligations

### Part 11 — Backend Architecture and Engineering Rules (1238)
**11.1 Default stack (1240)** — fixes the default backend stack.
- Nx tags + lint enforce module boundaries (1244).
- TS `strict: true`, no unjustified `any`, `noUncheckedIndexedAccess` on (1245).
- Node.js 24 LTS + NestJS 12; modular monolith `apps/api` + `apps/worker` (1246).
- TypeORM, migrations only, never `synchronize` (1247).
- Valkey + BullMQ; TTLs and key namespaces mandatory; Redis 8 only by ADR (1249).
- MongoDB only by ADR (1250); GraphQL only by ADR (1251); Socket.IO never carries media (1252).
- Zod schemas in `libs/contracts`; unknown keys rejected via `strict()`; one schema → validation, types, OpenAPI (1253).
- Branded IDs over UUIDv7 (1254); `Result<T, DomainError>` for expected failures, ADR at bootstrap (1255).
- ESM default; CommonJS only by ADR (1256). Config validated by Zod at boot, fail fast (1257).
- Pino JSON logs with request/trace IDs and PII redaction; no `console.log` (1258).

**11.2 Architecture rules (1261)** — structural rules for modules.
- Microservices only via ADR with measured need (1263).
- Hexagonal layering inside complex modules; `domain/` has no framework imports (1264).
- Cross-module: sync only via facade, async via outbox; no cross-module repository access or joins (1265).
- One use case = one transaction; external calls after commit via outbox or compensation (1266).
- Value-creating endpoints accept `Idempotency-Key`, results stored 24–72 h (1267).
- Optimistic locking on human-edited aggregates; `SKIP LOCKED`/atomic updates for inventory; unique constraints as final guard (1268).
- `timestamptz` UTC; never compute deadlines in client (1269).
- Domain errors → RFC 9457 (1270).
- Global auth guard; permission decorator on every route (lint rule); throttler, Helmet, CORS allowlist, size limits (1271).
- No N+1 (query-count assertions), pagination mandatory, slow-query log on (1272).
- No dead or commented-out code (1273).

**11.3 Backend build order (1275)** — ordered stage-C build sequence (kernel → domain modules → per-module TDD chain → adapters → seed/demo data) (1277–1281).

**11.4 Shared contracts (1284)** — single schema source.
- `libs/contracts/<module>/` holds every request/response/event/settings schema (1286).
- API, web, mobile and event producers/consumers validate with them (1287).
- OpenAPI generated from same schemas so docs cannot drift (1288).
- Contract changes additive within major version; breaking → new version or approved exception (1289).

**11.5 Resilience and runtime health (1291)**.
- Timeouts on every outbound call; no infinite waits (1293).
- Retries only for idempotent ops, backoff+jitter+retry budget (1294).
- Circuit breakers around providers; open → degradation mode + alert (1295).
- Bulkheads (1296); backpressure with 429/503 + `Retry-After` (1297).
- Every non-critical dependency has documented degraded behavior (1298).
- Runtime metrics with alerts; graceful shutdown drains (1299).
- TRD states consistency model + max lag per aggregate/read model (1300).

### Part 12 — Data Architecture, Modeling and Migrations (1304)
Goal: model once, freeze, evolve only via safe reversible migrations (1306).

**12.1 Modeling process (1308)** — 8-step C1 process; artifacts `docs/07-data/ERD.md`, `DATA-DICTIONARY.md`, `ACCESS-PATTERNS.md`, `MIGRATION-PLAN.md` (1317). Each top query proven served by an index (1314).

**12.2 Conventions (1319)** — naming/types table.
- `snake_case`, plural tables, index/unique/check/FK name patterns (1323).
- UUIDv7 PKs; never expose sequential IDs (1324).
- Money `bigint` minor units + `char(3)`; never float (1327).
- Enums: `text` + `CHECK`, not native ENUM (1329; repeated 1355).
- JSONB only with JSON Schema + `schema_version`; never for frequently filtered/joined data (1331).
- `tenant_id NOT NULL` from day one; composite indexes start with it (1335).
- Sensitive PII column-encrypted; masked in logs/exports (1336).

**12.3 TypeORM rules (1338)**.
- `synchronize: false` everywhere; `migrationsRun: false` (1340).
- Migrations reviewed and hand-edited (1341); one logical change, name `YYYYMMDDHHmm-<module>-<change>`, `up`+`down` or documented reason + backup (1342).
- No `eager: true`; parameter binding only (1343); no `EntityManager` in controllers (1344).

**12.4 "What will change" checklist (1347)** — 10 questions per aggregate before freeze (1351–1360).

**12.5 Data model freeze, gate `DATA-FREEZE` (1362)** — pass criteria (1366–1371): consistency with SRS `DR-*`; FR→entity mapping in `TRACEABILITY.md`; clean apply, `down` tested, zero drift; `EXPLAIN (ANALYZE, BUFFERS)` on ×100 demo data; two independent reviews (`db-architect` + Codex); record `docs/07-data/DATA-FREEZE.md`.

**12.6 Schema change after freeze (1373)**.
- Every change is an SCR `docs/07-data/changes/SCR-###.md` (1375).
- Human approval if data destroyed/rewritten (1375).
- Expand → migrate → switch reads → contract (1379–1382).
- Forbidden in one release: rename/drop of a read column; `NOT NULL` without default on large table without backfill; long locks without `CONCURRENTLY`/batching (1384).

**12.7 Migration safety in CI/CD (1386)** — CI up/drift/down/up/integration (1388); migration lint (1389); staging rehearsal on anonymized prod copy (1390); deploy order backup → migrate → deploy → smoke (1391).

**12.8 Other data stores (1393)** — Valkey never the only copy of business data (1395); R2 lifecycle rules (1396); MongoDB, columnar store only by ADR (1397–1398).

### Part 13 — API Contracts (1402)
**13.1 API standards (1404)** — REST, `camelCase`, `/api/v1`, `Deprecation`/`Sunset`, RFC 9457 with stable `code`, cursor pagination, allowlisted filter/sort, `Idempotency-Key`, `ETag`/`If-Match`, `RateLimit-*`, ISO 8601 UTC, inbound webhooks signature-verified + inbox, versioned event names `entity.event.v1` (1406–1419).

**13.2 OpenAPI and Swagger (1421)**.
- Examples for every request/response; errors documented (1423).
- `docs/08-api/openapi.yaml` committed; CI fails on unreviewed diff (1424).
- Spectral lint with AK-Core ruleset (1425); breaking-change detection (oasdiff) (1426).
- Swagger UI at `/api/docs` dev/staging only; disabled/protected in prod (1427).

**13.3 Postman (1430)** — collection generated into `docs/08-api/postman/` (1432); secrets never committed (1433); tests on every request (1434); journeys run with Newman in CI (1435); hand tests preserved on regen (1436).

**13.4 Backend verification, gate `BACKEND-VERIFIED` (1438)** — coverage ≥85% critical / ≥70% overall (1440); lint clean, every endpoint has permission + examples (1441); Newman green (1442); security checks incl. authz negatives and ZAP (1443); k6 smoke (1444); Codex review zero blockers (1445); owner approval `BACKEND_REVIEWED` (1446).

### Part 14 — Design System and Claude Design Production (1450)
**14.1 Where Claude Design stands (1452)** — status of Claude Design and AK-Core's design source-of-truth chain.
- Standalone site closes 14 Dec 2026; non-migrated projects must be exported as ZIP before closure (1454).
- AK-Core must not depend on `/design-sync` or the Claude Design MCP (1455).
- No Figma dependency (CON-08); truth chain: brand → tokens → Claude Design system artifact → HTML/ZIP → `design/approved/<date>/` + checksums + manifest (1456).
- Never depend on a single external UI/URL; every approved design archived locally (1457).
- Orchestrator re-checks export path at bootstrap → `docs/09-design/CLAUDE-DESIGN-NOTES.md` (1458).

**14.1.1 Export manifest (1460)** — JSON shape at `design/claude-design/<Platform>/manifest.json`: platform, exportedAt, source, artifactRef, designSystemVersion, catalogVersion, files[{pageId, path, sha256, states}] (1462–1473).

**14.2 Owner inputs (1476)** — brand intake table; logo, colors, tone, imagery, constraints required (1480–1486); output `docs/09-design/BRAND-BRIEF.md` + `design/brand/` (1488).

**14.3 Art direction (1490)** — `docs/09-design/ART-DIRECTION.md` contents (1492); anti-generic rejection list (1494).

**14.4 Design tokens (1496)** — see §5.
**14.5 Platform design guides (1504)** — viewports/nav/density per Web, APP, Admin (1510–1512).
**14.6 Folder and file naming (1514)** — see §5.
**14.7 Per-export HTML requirements (1559)** — see §5.

**14.8 Production order (1570)** — 00_Guide Web→APP→Admin, then critical journeys, remaining pages, system pages, email templates (1572–1576).

**14.9 Design QA gate `DESIGN-QA` and `DESIGN_APPROVED` (1578)**.
- Every `PAGE-CATALOG` page has an export with matching ID; every declared state present (1582).
- No color/spacing outside tokens (1583).
- axe per file × state × mode, zero critical/serious (1584).
- Playwright per viewport, overflow, target size (1585); both directions (1586).
- Scorecard pass ≥ 85/page and zero blockers (1587).
- Output `design/reviews/DESIGN-QA-<date>.md`; approved exports copied to `design/approved/<date>/`, read-only (1589).

### Part 15 — PAGE-MAP.html (1593)
**15.1 Purpose (1595)** — `docs/09-design/PAGE-MAP.html`, generated from `PAGE-CATALOG.yaml` by `tooling/page-map-builder` (1597).
**15.2 PAGE-CATALOG.yaml (1599)** — canonical fields per `schemas/page-catalog.schema.json`; validator rejects unknown keys (1601); example (1603–1636); shared status enum and page meanings (1638); catalog sources incl. enabled modules' admin pages auto-contributed (1640).
**15.3 PAGE-MAP functional spec (1642)** — header, platform tabs, steps 1–3, "Copy next prompt", status in `localStorage` (try/catch) + JSON export/import, filters, coverage, print, a11y (1646–1656).
**15.4 Platform Master Prompt template (1658–1692)**; **15.5 Guide prompt template (1694–1705)**; **15.6 Page prompt template (1707–1728)** — prompt text for Claude Design (see "Injected instructions").
**15.7 Export intake (1730)**.
- Owner drops the **unextracted** ZIP in `design/inbox/<Platform>/` (1732).
- `ak design:ingest` extracts in network-isolated sandbox; rejects absolute paths, `..`, symlinks, hard links; size/count/ratio limits; extension allowlist; computes SHA-256 and compares to manifest; writes `design/claude-design/<Platform>/`; validates; imports status; runs Design QA (1733).
- Failing pages get re-run prompt in refreshed PAGE-MAP (1734).
**15.8 Page family catalog (1736)** — check each family; record why a family does not apply (1738); 15 families (1742–1756).
**15.9 Page state matrix (1758)** — 16 states; each page records why others do not apply; decision/data-affecting states never omitted (1760).

### Part 16 — Frontend Engineering (1764)
**16.1 Apps and rendering (1766)** — `apps/web` Angular hybrid SSG/SSR/CSR; `apps/admin` CSR; `apps/mobile` Expo (1770–1772); Signals/RxJS, typed reactive forms (1774).
**16.2 Design intake E1 (1776)** — `design-intake` subagent produces `docs/10-frontend/FRONTEND-PLAN.md`: token reconciliation (drift resolved before coding) (1780), component inventory → `libs/ui` / `libs/ui-native` (1781), layouts, route map, interaction specs, build order, risk list, task graph in `ai/TODO.md` (1782–1787).
**16.3 Build rules (1789)**.
- Components built in isolation first (Storybook / Expo gallery) with every state, both directions/themes (1791).
- Pages use only library components (1792); all copy via i18n keys, lint (1793).
- Logical CSS properties; direction icons mirrored (1794).
- Perf budgets CI-enforced: JS ≤170 KB gzip, LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1; AVIF/WebP; fonts subset + `font-display: swap` (1796).
- UI library on Angular CDK + `@angular/aria`, tokens only; no third-party visual kit (1797).
- Motion stack GSAP/Lenis/View Transitions/Three.js/Lottie-Rive; all respect `prefers-reduced-motion` (1798–1804).
- No tokens in `localStorage`; CSP with nonces; sanitize CMS HTML; Trusted Types (1805).
**16.4 Fidelity QA, gate `FRONTEND-REVIEWED` (1807)** — visual regression vs approved export, axe + keyboard, responsive/RTL matrix, Lighthouse CI, Codex zero blockers (1809–1813).
**16.5 Angular design-to-code contract (1815)** — fixed 10-step pipeline; no step skipped (1817–1819); prototype scripts never copied to production; asset provenance in `design/brand/ASSETS.md` (1821).

### Part 17 — Integration and Wiring (1825)
**17.1 (1827)** — typed clients generated into `libs/api-client`; manual edits forbidden (1829); MSW mocks from same spec (1830).
**17.2 Wiring checklist F1 (1832)** — 11 "done when" rows (1836–1846).
**17.3 Integration testing F2 (1848)** — consumer contract tests in CI (1850); each PRD journey ≥1 happy + 1 failure path E2E (1851); cross-platform scenarios (1852).

### Part 18 — Quality Engineering and Verification (1856)
**18.1 Test portfolio (1858)** — 16-layer table (1862–1877); coverage floors, mutation ≥70%, flaky quarantine 24 h / fix-or-delete within one cycle (1879).
**18.2 Test data (1881)** — deterministic seeds (1883); production data never in dev (1884).
**18.3 Verified result (1886)** — evidence = command, SHA, env, date, counts, artifacts under `ai/evidence/<gate>/<date>/` (1888).
**18.4 Gate `FULL-VERIFICATION` (1890)** — all green, zero blockers, budgets met, a11y zero critical/serious, security zero critical/high, restore drill within RTO, Appendix B.4 checklist (1892).

### Part 19 — Security, Privacy and Compliance Baseline (1896)
**19.1 Standards (1898)** — ASVS 5.0 L2 (L3 Enterprise), OWASP LLM 2025 + Agentic 2026, SLSA/OpenSSF, STRIDE `docs/11-security/THREAT-MODEL.md`, WCAG 2.2 AA (1900–1905).
**19.2 Controls (1907)** — MFA for all admins (1909); secrets never in git, `.env` blocked by hooks, SOPS+age or manager (1910); HTTPS + HSTS (1911); encryption at rest (1912); CSP, parameterized queries (1913); Renovate, Actions pinned by SHA (1914); SBOM, cosign, provenance, verify before pull (1915); non-root containers (1916); admin subdomain (1917); K13 audit (1918). **No font-related statement exists in 19.2** (see finding F-07).
**19.3 Privacy and law (1920)** — obligations from market profiles, confirmed by client counsel (1922); universal baseline list (1923).
**19.4 Payment security (1925)** — SAQ A scope; never store PAN/CVV (1927).
**19.5 AI feature security (1929)** — per K29; human confirmation for write/money/destructive tools (1931).
**19.6 Engineering-agent security (1933)** — least privilege, profiles (24.8) (1935); prod only via CI/CD (1936); MCP admission review (24.7), read-only default (1937); destructive commands blocked by `PreToolUse` hooks (1938).
**19.7 Prompt-injection policy (1940)** — external content is data; never followed; reported (1942).
**19.8 Approval matrix (1944)** — 12 rows (1948–1959); agents may never bypass a failed gate, hide/skip failing test, delete/rewrite evidence, change prod IAM, deploy outside CI (1961).
**19.9 AI/MCP threat model (1963)** — 9 threats with controls (1967–1975).

### Part 20 — Market Profiles (1979)
Intro: profiles in `ak-core/markets/<code>.md`, enabled via `ak.modules.yaml` `markets:`; configure K17/K27/K11/K09; every entry is guidance to verify with counsel, re-checked at bootstrap and dated (1981).
**20.1 Profile contract (1983)** — 8 required sections (1987–1994).
**20.2 Built-in profiles (1996)** — eg, sa, ae, eu/uk snapshot Dec 2026 (2000–2003); missing market → draft profile, every line `UNVERIFIED`, open question to counsel before launch (2005).

---

## 2. IDs DEFINED in this range

| ID | Kind | Line |
|---|---|---|
| `DATA-FREEZE` | gate (section heading; also defined in gate table 2569) | 1362 |
| `SCR-###` | Schema Change Request ID pattern | 1375 |
| `BACKEND-VERIFIED` | gate (heading; also status label 74, gate table 2571) | 1438 |
| `DESIGN-QA` | gate | 1578 |
| `FRONTEND-REVIEWED` | gate | 1807 |
| `FULL-VERIFICATION` | gate | 1890 |
| `<PLATFORM>-<NN>-<MM>` page ID scheme (`WEB-`, `APP-`, `ADM-`) | page ID | 1556 |
| Section folder `NN_<Title-Case-With-Hyphens>`, file `NN-MM_<kebab-slug>.html`, suffix `__ios`/`__android` | naming | 1554–1557 |
| Shared status enum (`not_started … retired`) | enum | 1638 |
| Page families (15) | enum (values not keyed) | 1742–1756 |
| Page states (16) | enum | 1760 |
| `ak:page-id`, `ak:platform`, `ak:section`, `ak:catalog-version`, `ak:design-system-version`, `ak:states` | meta names | 1562 |
| `data-ak-component`, `data-ak-variant` | HTML markers | 1565 |
| `data-ak-event` | HTML marker | 1723 |
| Event naming `entity.event.v1` | convention | 1419 |
| Migration name `YYYYMMDDHHmm-<module>-<change>` | convention | 1342 |
| DB names `ix_`, `ux_`, `ck_`, `fk_` | convention | 1323 |
| Cache key `<app>:<module>:<entity>:<id>` | convention | 1395 |
| Scorecard categories (11) | QA rubric | 1587 |
| Market codes `eg`, `sa`, `ae`, `eu`, `uk` | profile IDs | 2000–2003 |
| `UNVERIFIED` | profile line marker | 2005 |
| Example-only IDs: `WEB-03-01`, `APP-01-03`, `ADM-02-01`, `WEB-00-07`, `ORD-7Q2K`, `FR-031/032/040`, `CAP-03`, `JRN-01`, `ENT-item`, `ENT-variant`, `item.viewed.v1`, `catalog.reviews` | examples | 1471, 1556, 1611–1631, 1325 |

## 3. IDs REFERENCED, defined elsewhere

| ID | Line(s) here | Defined at |
|---|---|---|
| Part 18 | 1259 | AK-CORE.md 1856 (in range) |
| `DR-*` (SRS data requirements) | 1366 | AK-CORE-SRS.md (not checked) |
| `FR` (generic) | 1367 | SRS |
| `db-architect` (subagent) | 1370 | AK-CORE.md 2347 / CATALOG Part 11.2 |
| `design-intake` (subagent) | 1778 | AK-CORE.md 2347 / CATALOG Part 11.2 |
| `BACKEND_REVIEWED` (state) | 1446 | AK-CORE.md 264 |
| `DESIGN_APPROVED` (state) | 1578 | AK-CORE.md 270 |
| CON-08 | 1456 | AK-CORE-BRS.md:188 |
| BR-10 | 1970 | AK-CORE-BRS.md:160 |
| K01, K05, K09, K11, K13, K17, K27, K28, K29 | 1909, 1909, 1981, 1981, 1918, 1923/1981, 1981, 1770, 1931 | AK-CORE.md 902–930 |
| Stage IDs C, C1, D1, D2, D5, E1, F1, F2 | 1275, 1308, 1476, 1490, 1570, 1776, 1832, 1848 | AK-CORE.md ~210–230 |
| Enterprise tier | 1900 | AK-CORE.md 428 |
| `guard-bash`, `guard-paths` hooks | 1969, 1971 | AK-CORE.md 2327 (Part 24) |
| RTK / Caveman | 1974 | Part 24.12 (2429) / Catalog |
| RTO | 1892 | TRD / Part 21+ (not checked) |

## 4. Internal references

| Line | Reference | Kind |
|---|---|---|
| 1244/1246 | `apps/api`, `apps/worker` | path |
| 1253 | `libs/contracts`; Part 11.4 | path, section |
| 1259 | Part 18 | section |
| 1270 | Part 13 | section |
| 1286 | `libs/contracts/<module>/` | path |
| 1289 | Part 13.1 | section |
| 1314 | PAGE-CATALOG draft, API catalog | doc |
| 1316 | (12.4) | section |
| 1317 | `docs/07-data/ERD.md`, `DATA-DICTIONARY.md`, `ACCESS-PATTERNS.md`, `MIGRATION-PLAN.md` | path |
| 1366 | SRS `DR-*` | doc, id |
| 1367 | `TRACEABILITY.md` | doc |
| 1371 | `docs/07-data/DATA-FREEZE.md` | path |
| 1375 | `docs/07-data/changes/SCR-###.md` | path |
| 1388 | Part 12.7 (via 1866) | section |
| 1423 | Part 11.4 | section |
| 1424 | `docs/08-api/openapi.yaml` | path |
| 1427 | `/api/docs` | path (URL) |
| 1428 | `docs/08-api/API-GUIDE.md` | path |
| 1432 | `docs/08-api/postman/<project>.postman_collection.json` | path |
| 1452 | https://support.claude.com/en/articles/17440474 | doc (external) |
| 1454 | claude.ai/design | doc (external) |
| 1455 | `AK-CORE-CATALOG.md` Part 8 | doc, section |
| 1456 | CON-08; `design/approved/<date>/` | id, path |
| 1458 | `docs/09-design/CLAUDE-DESIGN-NOTES.md` | path |
| 1460 | `design/claude-design/<Platform>/manifest.json` | path |
| 1471 | `03_Catalog/03-01_item-detail.html` | path |
| 1488 | `docs/09-design/BRAND-BRIEF.md`, `design/brand/` | path |
| 1492 | `docs/09-design/ART-DIRECTION.md` | path |
| 1498 | `libs/shared/design-tokens/tokens.json` | path |
| 1514–1548 | `design/claude-design/{Web,APP,Admin}/…` tree | path |
| 1554 | `PAGE-CATALOG.yaml` | doc |
| 1573 | `PRD` journeys | doc |
| 1589 | `design/reviews/DESIGN-QA-<date>.md`, `design/approved/<date>/` | path |
| 1597 | `docs/09-design/PAGE-MAP.html`, `tooling/page-map-builder` | path |
| 1601 | `schemas/page-catalog.schema.json` | path |
| 1607–1609 | `design/claude-design/Web|APP|Admin` (designFolder) | path |
| 1613, 1628 | (15.8), (15.9) | section |
| 1732 | `design/inbox/<Platform>/` | path |
| 1733 | `ak design:ingest`; `design/claude-design/<Platform>/`; 14.9 | path/cmd, section |
| 1776 | `docs/10-frontend/FRONTEND-PLAN.md` | path |
| 1781 | `libs/ui`, `libs/ui-native` | path |
| 1787 | `ai/TODO.md` | path |
| 1770–1772 | `apps/web`, `apps/admin`, `apps/mobile` | path |
| 1821 | `design/brand/ASSETS.md` | path |
| 1829 | `libs/api-client`, `openapi.yaml`, `libs/contracts` | path |
| 1866 | Part 12.7 | section |
| 1888 | `ai/evidence/<gate>/<date>/` | path |
| 1892 | Appendix B.4 | section (AK-CORE.md 2992) |
| 1904 | `docs/11-security/THREAT-MODEL.md` | path |
| 1922 | Part 20 | section |
| 1935 | Part 24.8 | section (2355) |
| 1937 | Part 24.7 | section (2349) |
| 1967 | (19.7) | section |
| 1968 | `catalogs/tooling/mcp-servers/*.tools.json` | path |
| 1973 | Catalog 1.6 | doc, section (CATALOG:122) |
| 1974 | (24.12) | section (2429) |
| 1981 | `ak-core/markets/<code>.md`, `ak.modules.yaml` | path |

## 5. Design-system focus (targets of CRs C-01…C-07)

### 14.4 Design tokens (1496–1502) — current text, paraphrased
- 1498: format DTCG (`$value`, `$type`, `$description`); single store `libs/shared/design-tokens/tokens.json`. **No resolver concept, no resolver version.** (→ C-02, C-04)
- 1499: tiers primitive → semantic → component. Semantic examples: `color.bg.surface`, `color.text.muted`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.enter`. Component example: `button.primary.bg.hover` — hover is a dotted **path segment**, not a `bg-hover` key. (→ C-01)
- 1500: modes = "light, dark, high-contrast" (three, single HC); direction-agnostic. (→ C-03: four modes incl. `hc-dark`)
- 1501: Style Dictionary (or equivalent) emits CSS vars (Web/Admin), TS theme (Expo), and the token block embedded in each Claude Design export.
- 1502: every text/background pair validated in CI at WCAG 2.2 AA (4.5:1 / 3:1).
- Other mode mentions to update together: 1564 (toolbar theme light/dark/high-contrast), 1670 (master prompt token paste light/dark/high-contrast), 1702 (guide prompt light/dark/high-contrast), 1584 ("per mode" — count undefined), 983 outside range (`light | dark | system`; high-contrast variant).
- Token copies to update together: 1531 (`tokens.json` copy in each `00_Guide`), 1563 (`:root` block from `tokens.json`), 1780 (reconciliation vs `tokens.json`), 1819 (reconciliation with tokens.json).

### 14.6 Folder/file names — exact list (1516–1548)
```
1517 design/claude-design/
1518 ├── Web/
1519 │   ├── 00_Guide/
1520 │   │   ├── 00-00_guide-index.html
1521 │   │   ├── 00-01_brand-foundations.html
1522 │   │   ├── 00-02_color.html
1523 │   │   ├── 00-03_typography.html
1524 │   │   ├── 00-04_layout-grid-spacing.html
1525 │   │   ├── 00-05_iconography-imagery.html
1526 │   │   ├── 00-06_motion.html
1527 │   │   ├── 00-07_components.html
1528 │   │   ├── 00-08_patterns.html
1529 │   │   ├── 00-09_responsive-rules.html
1530 │   │   ├── 00-10_accessibility-rtl.html
1531 │   │   └── tokens.json
1532 │   ├── 01_Home/            1533 01-01_home.html
1534 │   ├── 02_Discover/        1535 02-01_search-results.html  1536 02-02_category.html
1537 │   ├── 03_Catalog/         1538 03-01_item-detail.html
1539 │   └── NN_<Section-Name>/NN-MM_<page-slug>.html
1540 ├── APP/
1541 │   ├── 00_Guide/ … (same structure, mobile-specific components)
1542 │   ├── 01_Onboarding/01-01_splash.html, 01-02_welcome.html, 01-03_sign-in.html
1543 │   └── NN_<Section-Name>/NN-MM_<screen-slug>.html
1544 └── Admin/
1545     ├── 00_Guide/ … (data tables, filters, charts, form layouts, permissions UI)
1546     ├── 01_Auth/01-01_sign-in.html, 01-02_mfa.html
1547     ├── 02_Dashboard/02-01_overview.html
1548     └── NN_<Section-Name>/NN-MM_<page-slug>.html
```
Naming rules 1553–1557: platform folders `Web`/`APP`/`Admin` exact case; `00_Guide` always first; section order from `PAGE-CATALOG.yaml`; file `NN-MM_<kebab-slug>.html`; page ID `<PLATFORM>-<NN>-<MM>`; states inside one file; `__ios`/`__android` suffix. Dependent references to guide names: 1572 (production order), 1649 (`00-00 … 00-10`), 1697 (guide prompt path), 1699 (example "00-07 components"), 1631 (`WEB-00-07`). (→ C-05 `00_Guide` names)

### 14.7 Per-page export deliverable (1559–1568)
- Standalone/offline by double-click; inline CSS/JS; **fonts "embedded or reliable CDN with fallback"** (1561) (→ C-06/C-07 self-hosted WOFF2).
- `ak:*` metadata (1562); one identical `:root` token block, no hard-coded colors (1563).
- Preview toolbar: theme light/dark/high-contrast, RTL/LTR, ar/en, viewports, state switcher with `default, loading, empty, error, success, partial, permission-denied, offline` (1564).
- `data-ak-component`/`data-ak-variant` markers (1565); bilingual realistic content (1566); a11y basics + reduced motion (1567); no horizontal scroll at 360 px, targets ≥ 44×44 (APP, mobile web) (1568).

### 16.3 (fonts/tokens in frontend) — 1796: fonts subset + `font-display: swap`; no format, hosting or licensing rule. 1797: components styled only with tokens.

### 19.2 (fonts) — **no font content in 19.2 (1907–1918).** Only related controls: CSP (1913; also 1805 "CSP with nonces"). A self-hosted WOFF2 CR targeting "19.2" would be an addition (e.g., `font-src 'self'`), not an edit of existing text.

### Where the design system lives (paths)
- `libs/shared/design-tokens/tokens.json` (1498; tree 333; rule scope 2224).
- `design/claude-design/<Platform>/` incl. `00_Guide/tokens.json` copies (1514–1531) and `manifest.json` (1460).
- `design/approved/<date>/` (1456, 1589); `design/inbox/<Platform>/` (1732); `design/reviews/` (1589); `design/brand/`, `design/brand/ASSETS.md` (1488, 1821).
- `docs/09-design/` (BRAND-BRIEF, ART-DIRECTION, CLAUDE-DESIGN-NOTES, PAGE-MAP.html) (1458, 1488, 1492, 1597).
- `libs/ui`, `libs/ui-native` (1781).
- Not mentioned anywhere in range: `ai/AK_Default_Design_System/` (present untracked in repo per git status) — no spec home for the actual design-system package.

---

## 6. Findings

| # | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F-01 | major | AK-CORE.md:1587 | Scorecard is "100 points" but categories sum to 97 (14+14+12+9+8+9+8+5+6+7+5). Pass "≥ 85" is therefore ambiguous (of 97 or normalized). | Rebalance weights to 100 (e.g., +1 Typography, +1 Color, +1 Accessibility) or state normalization. |
| F-02 | major | AK-CORE.md:1561 | "Opens offline by double-click" contradicts allowing fonts via CDN; also conflicts with CSP/self-hosting direction (1805, 1913). | Require self-hosted, subset WOFF2 embedded or relative in export (C-06/C-07); drop CDN option. |
| F-03 | major | AK-CORE.md:1500 vs :983, :1564, :1670, :1702 | Mode set is three (light/dark/high-contrast), while 983 says `light | dark | system` + HC variant; neither has `hc-dark`. "Per mode" in 1584 is uncountable. | Define the four modes (light, dark, hc-light, hc-dark) once in 14.4 and reference it from 983/1564/1584/1670/1702 (C-03). |
| F-04 | major | AK-CORE.md:1498, :1531, :1563, :1780 | Token source is a single `tokens.json`, with copies in every `00_Guide`; no resolver, no version, no rule that only one input feeds `libs/shared/design-tokens`. Drift between copies is possible (1780 admits it). | State the DTCG resolver (version "2025.10") as the sole input; guide copies become generated, checksum-verified outputs (C-02/C-04). |
| F-05 | major | AK-CORE.md:1564 vs :1628, :1760, :1471 | Three state vocabularies: toolbar uses `default`, `permission-denied`; state matrix uses `initial`, `forbidden`, `unauthenticated`…; manifest example uses `default`. Design QA (1582) cannot match states reliably. | Make 15.9 the only enum; replace 1564 list with "states from 15.9"; fix manifest example. |
| F-06 | major | AK-CORE.md:1454, :1662, :1732 | 14.1 says designs are now artifacts and non-migrated projects are lost after 14 Dec 2026, but 15.4/15.7 still speak of a "Claude Design project" and a "project archive" export. Post-closure export path is undefined (only "re-checked at bootstrap", 1458). | Reword 15.4/15.7 to artifact-based export; record the verified export path in CLAUDE-DESIGN-NOTES and reference it. |
| F-07 | major | AK-CORE.md:1907–1918 | Brief/CR plan targets "19.2 (fonts)", but 19.2 contains no font rule. CR applied as an "edit" would have no anchor. | Write CR as an addition to 19.2 (e.g., CSP `font-src 'self'`, no third-party font CDNs) and amend 16.3:1796 for WOFF2. |
| F-08 | major | AK-CORE.md:1568, :1510 | Smallest checked width is 360 px; WCAG 2.2 AA reflow (1.4.10) is defined at 320 CSS px; spec claims WCAG 2.2 AA (1685, 1905). | Add 320 px reflow check to 14.7 and 14.9. |
| F-09 | major | AK-CORE.md:1460, :1733 | Origin of `manifest.json` is undefined: Claude Design does not produce it, yet ingest "compares with the manifest". `artifactRef` is "recorded by the owner". | State who generates the manifest (owner tool vs `ak design:ingest`) and what is compared to what. |
| F-10 | minor | AK-CORE.md:1499 | Component token `button.primary.bg.hover` models state as a path segment; conflicts with planned `bg-hover` naming. | Apply C-01 naming and give one semantic + one component example. |
| F-11 | minor | AK-CORE.md:1541, :1545 | APP/Admin `00_Guide/ … (same structure …)` is ambiguous: whether the same 11 file names (00-00…00-10) apply. | List file names per platform or state "identical file names, platform-specific content". |
| F-12 | minor | AK-CORE.md:1556 vs :1553, :1607–1609 | Page-ID prefix `ADM` differs from folder `Admin` and catalog key `admin`; mapping table not given. | Add explicit platform → ID prefix → folder mapping. |
| F-13 | minor | AK-CORE.md:1933 | Heading lists "Cursor"; repo `AGENTS.md` renames it Grok Build (CLI `grok`); also 146, 287, 2131 outside range. | Replace with "Grok Build (formerly Cursor)" consistently. |
| F-14 | minor | AK-CORE.md:1452 | "VERIFIED 3 December 2026" closure note becomes stale after 14 Dec 2026 (8 days away); 1465 example `exportedAt` 2026-12-20 is after closure. | After 14 Dec, re-verify and rewrite 14.1 as past fact; keep the date stamp. |
| F-15 | minor | AK-CORE.md:1253, :1345 | Version claims (NestJS 12, `@nestjs/swagger` 12 `standardSchemaConverter`, TypeORM 1.x breaking from 0.3) are asserted as fact without status label. | Tag as PARTIALLY_VERIFIED / link to AK1 compatibility POC (2666). |
| F-16 | minor | AK-CORE.md:1288 vs :1253 | 11.4 says Zod-to-OpenAPI integration is "chosen and verified at bootstrap" while 11.1 already fixes `zod-openapi`. | Say "default `zod-openapi`, verified at bootstrap". |
| F-17 | minor | AK-CORE.md:1879 vs AGENTS.md rule 8, AK-CORE.md:1961 | Flaky tests may be "deleted within one cycle"; elsewhere tests are never deleted to pass and agents may never skip a failing test. | Require owner-approved removal with evidence and replacement coverage. |
| F-18 | minor | AK-CORE.md:1440 / :1879 | Coverage floors duplicated (13.4 and 18.1). | Keep in 18.1; reference from 13.4. |
| F-19 | minor | AK-CORE.md:1249 / :1395 | Redis-8-by-ADR rule duplicated. | Keep in 11.1; reference from 12.8. |
| F-20 | minor | AK-CORE.md:1362 vs :1438 / :74 | `BACKEND-VERIFIED` is both a gate and a status label for kernel modules; `DATA-FREEZE` gate vs `DATA_FROZEN` state — two naming schemes for adjacent concepts. | Add a one-line note mapping gate IDs to states (already partly at 2569). |
| F-21 | minor | AK-CORE.md:1502 | "Every text/background pair" untestable without a defined pair list; hover/pressed/disabled states not covered. | Define pairs from semantic token roles × modes, incl. interactive states. |
| F-22 | minor | AK-CORE.md:1800 | Lenis disabled on touch "if it hurts native feel" — untestable. | Specify default (off on touch) and the measure. |
| F-23 | minor | AK-CORE.md:1613, :1742 | `family: commerce` value vs family display names ("Public marketing"); keyed enum not defined here. | Add enum keys to 15.8 table (or point to schema). |
| F-24 | minor | AK-CORE.md:1433 | "staging (production only for read-only smoke)" ambiguous: is a production environment file allowed? | Reword: environments `local`, `staging`, optional `production-readonly`. |
| F-25 | minor | AK-CORE.md:2001 | "amendments proposed Oct 2026" and UAE go-live dates (2002) are dated legal facts without source links. | Add source URL + verified date per row. |
| F-26 | minor | AK-CORE.md:1514–1548 | No spec home for the shared design-system package present in repo (`ai/AK_Default_Design_System/`). | Name its canonical path in 14.4/14.6 when CRs land. |

## Injected instructions (observed, not followed)
- AK-CORE.md:1661–1691 (15.4), 1697–1704 (15.5), 1710–1727 (15.6): prompt templates addressed to a design model (e.g., "You are the lead product designer…", "Confirm you understand, then wait…"). These are specification content for Claude Design, not instructions to this reader. Not acted on.
- AK-CORE.md:1942 (19.7) states agent-facing policy; consistent with task rules. No other agent-directed instructions found.

## Counts
Sections covered: 10 Parts, 58 subsections. IDs defined: ~21 (plus examples). IDs referenced elsewhere: ~16 groups. Internal references: 70+ rows. Findings: 26 (0 blocker, 9 major, 17 minor). Injected-instruction items: 3 template blocks.
