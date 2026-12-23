# Part 29 — Versions, Compatibility and Reference Library

## 29.1 Versions and compatibility (canonical matrix: `AK-CORE-TRD.md` §20)

The version matrix is owned by `AK-CORE-TRD.md` §20 (Part 0.2: the TRD owns technology versions); this file does not copy it. Exact pins: `docs/COMPATIBILITY.md` for runtimes, frameworks and libraries; the `version` field of `agent-kit/catalogs/tooling/*.yaml` for tools, CLIs, MCP servers and plugins (Part 24.13). Re-verify with source links at T1.3 and at every bootstrap.

Rule: never write `latest` in documents, Dockerfiles, CI or `.mcp.json`. Pin exact versions in lockfiles, record runtime and framework versions with source links and verification date in `docs/COMPATIBILITY.md`, and record tool versions in `agent-kit/catalogs/tooling/*.yaml`.

## 29.2 Reference library

| Area | Reference |
|---|---|
| Claude Code | <https://code.claude.com/docs/en/features-overview> · skills · sub-agents · hooks · settings · mcp · plugins |
| Claude Design migration | <https://support.claude.com/en/articles/17440474> |
| Codex non-interactive | <https://learn.chatgpt.com/docs/non-interactive-mode.md> · profiles <https://learn.chatgpt.com/docs/config-file/config-advanced.md> · MCP server removal <https://learn.chatgpt.com/docs/mcp-server.md> (VERIFIED 2026-12-06; `developers.openai.com/codex/*` redirects here) |
| Grok Build (formerly Cursor) | VERIFIED (agreement only): SpaceX agreed to acquire Anysphere (Cursor) on 16 Jun 2026, closing expected Q3 2026 — <https://techrepublic.com/article/news-spacex-cursor-acquisition/> ; completion UNVERIFIED; rename to Grok Build PARTIALLY_VERIFIED 2026-12-07 (undated banner on <https://cursor.com/blog>); rename date 2026-11-30 and CLI `grok`: ASSUMPTION (owner baseline); verify CLI docs at bootstrap |
| Requirements | ISO/IEC/IEEE 29148:2018; BABOK v3; EARS (Mavin et al.) |
| Quality model | ISO/IEC 25010:2023 |
| Architecture | arc42 (arc42.org); C4 model (c4model.com); ADRs (adr.github.io) |
| API | OpenAPI 3.1; RFC 9457 Problem Details; IETF RateLimit header fields draft; Spectral |
| Security | OWASP ASVS 5.0; OWASP Top 10; OWASP API Security Top 10; STRIDE |
| Accessibility | WCAG 2.2 |
| Design tokens | W3C Design Tokens Community Group format |
| Web performance | Core Web Vitals (web.dev) |
| Backend | NestJS docs; TypeORM docs and 1.0 upgrade guide; PostgreSQL docs; BullMQ docs |
| Frontend | Angular docs (SSR, hydration, Signals); Expo docs; Playwright docs |
| Testing | Testcontainers; k6; axe-core; Lighthouse CI; OWASP ZAP |
| Infra | Docker docs; Caddy docs; Cloudflare docs (WAF, Waiting Room, R2, Tunnel); GitHub Actions docs; pgBackRest/WAL-G |
| Observability | OpenTelemetry; Sentry; Grafana stack; Google SRE books (SLOs, burn-rate alerting) |
| Delivery | DORA metrics (dora.dev); Scrum Guide 2020; Kanban Guide; SPIDR, RICE, WSJF |
| Feature flags | OpenFeature specification and SDKs (openfeature.dev) |
| Supply chain | SLSA (slsa.dev); Sigstore cosign; CycloneDX/SPDX; GitHub artifact attestations; OpenSSF Scorecard |
| Architecture fitness | Building Evolutionary Architectures (fitness functions); dependency-cruiser; Nx module boundaries |
| Authorization | OpenFGA (openfga.dev) |
| AI security | OWASP Top 10 for LLM Applications 2025; OWASP Top 10 for Agentic Applications 2026 (genai.owasp.org) |
| Collaboration & messaging | Yjs; RabbitMQ; Apache Kafka; AsyncAPI; OpenSearch |
| Platform | k3s; Helm; Argo CD; cert-manager; Kyverno; SOPS |
| Testing | StrykerJS (mutation testing) |
| Agent Skills | <https://agentskills.io/> (open standard, Agentic AI Foundation) |
| Node.js releases | <https://nodejs.org/en/about/previous-releases> · release schedule announcement (one major per year from 27) |
| Angular Aria | <https://angular.dev/guide/aria/overview> |
| Valkey | <https://valkey.io/> · BullMQ compatibility <https://docs.bullmq.io/guide/redis-tm-compatibility> |
| MCP security | GitHub MCP server docs (read-only mode, toolsets); archived reference servers notice |
| Market law | Per market profile (Part 20), each line with its official source and verification date |

---
