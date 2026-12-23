# Part 22 — Observability and Operations

- **Logs:** structured JSON (Pino) with `requestId`, `traceId`, `userId` (pseudonymous), `tenantId`; PII redaction; shipped to a log store (Grafana Loki or provider) with retention by policy.
- **Traces:** OpenTelemetry SDK in api/worker/web SSR; sampling configurable; trace IDs in Problem Details responses.
- **Errors:** Sentry for backend, web, admin and mobile (with release tracking and source maps).
- **Metrics:** RED metrics per route, queue depth/latency, DB pool, cache hit rate, business KPIs (orders/min, payment success rate), provider error rates, AI/messaging spend.
- **SLOs:** defined in TRD (e.g., availability 99.9% monthly for checkout API; p95 latency targets); error budgets drive release pace (budget exhausted → freeze features, fix reliability).
- **DORA and flow metrics:** deployment frequency, change lead time, change failure rate, failed deployment recovery time, deployment rework rate (Part 6.8).
- **Game days:** before go-live and quarterly: planned failure injection (provider down, DB failover, Valkey loss, disk full, certificate expiry) with runbook validation.
- **Alerts:** symptom-based (multi-window, multi-burn-rate SLO alerts, payment success drop, queue backlog, 5xx spike), routed to the owner's channel; each alert links to a runbook.
- **Uptime:** external monitors (e.g., Uptime Kuma or a hosted monitor) for public endpoints and status page.
- **Backups & DR:** PostgreSQL base backups + continuous WAL archiving to R2 (pgBackRest or WAL-G), encrypted; Valkey AOF; object storage versioning; RPO ≤ 5 min and RTO ≤ 1 h targets (Standard) proven by drills.
- **FinOps:** monthly cost report (hosting, CDN, messaging, AI, payments fees) vs budget; alerts on anomalies; caps on AI and messaging.
- **Incidents:** severity levels, incident record template, communication templates, blameless post-incident review with action items tracked to closure.

---
