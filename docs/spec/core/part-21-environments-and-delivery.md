# Part 21 — Environments, Docker, CI/CD, Staging and Production

## 21.1 Environments

| Env | Purpose | Data | Deploy trigger | Access |
|---|---|---|---|---|
| `local` | Development | Seed/demo | Developer | Developer |
| `preview` (optional) | Per-PR preview of web/admin | Demo | PR | Team |
| `staging` | Release candidate, UAT, load tests | Demo + anonymized copies when needed | Merge to `main` (auto) | Team + client UAT |
| `production` | Live | Real | Release tag + manual approval | Restricted |

Parity: same Docker images promoted from staging to production (build once, deploy many); configuration only differs by environment variables and secrets.

## 21.2 Default topology (VPS + Docker Compose + Cloudflare)

```text
Users → Cloudflare (DNS, CDN, WAF, bot protection, rate limiting, optional Waiting Room)
      → VPS (Ubuntu LTS, firewall allows only Cloudflare IPs on 80/443 + SSH by key, or Cloudflare Tunnel)
          Caddy or Nginx adapter (TLS with origin cert, reverse proxy, compression, security headers)
          ├── web (Angular SSR server)
          ├── admin (static files)
          ├── api (NestJS) ×N replicas
          ├── worker (NestJS BullMQ workers + scheduler)
          ├── postgres (with WAL archiving)  — or managed PostgreSQL by ADR
          ├── valkey (AOF on)
          └── monitoring agents (node exporter, cAdvisor, OTel collector) as needed
Object storage: Cloudflare R2 (files, backups)
Email: Amazon SES · Messaging: WhatsApp Cloud API / SMS provider · Errors: Sentry
```

Graduation: when Part 4.2 triggers fire, move to the Kubernetes Platform pack (same images, Helm charts, Argo CD GitOps) instead of growing Compose beyond its limits.

Single-server risk is documented in every TRD with mitigations: off-server backups every few minutes (WAL), tested rebuild-from-scratch runbook with a target time, Cloudflare caching for public pages, change freezes during peaks, and the option of a temporary standby server for peak periods.

## 21.3 Docker standards

- Multi-stage builds, pinned base image digests, non-root user, healthchecks, minimal runtime images (distroless or slim).
- One Compose file per environment (`compose.local.yml`, `compose.staging.yml`, `compose.prod.yml`) sharing a base; resource limits set; restart policies; named volumes for data.
- Images published to GitHub Container Registry, tagged with commit SHA and semantic version.

## 21.4 CI/CD (GitHub Actions)

```text
on: pull_request
  install (pnpm, cached) → affected lint/typecheck → unit → integration (Testcontainers)
  → migration checks → OpenAPI regenerate + lint + breaking-change diff
  → build affected apps → component tests → a11y on changed routes
  → security: Semgrep, gitleaks, dependency audit, Trivy (on built images)
  → fitness functions (Part 7.5): boundaries, cycles, API diff, budgets
  → Codex review: run locally by the Orchestrator (subscription login); a CI job is added only if an API key is provided
on: push to main
  everything above → build images → SBOM (Syft) → sign (cosign, keyless) → provenance attestation
  → push → deploy to staging (verify signature + provenance) → migrations (job) → smoke + Newman journeys
  → E2E nightly suite → Lighthouse CI → ZAP baseline
on: release tag
  promote staging images → GitHub Environment "production" (required reviewer: owner)
  → backup snapshot → migrations → deploy (rolling or blue/green on the VPS) → smoke → monitors
  → automatic rollback on failed smoke (previous image + forward-fix migration plan)
```

Branching: trunk-based with short-lived feature branches; Conventional Commits; protected `main` (pull request required, required checks, no force push, no deletion, conversation resolution); release notes generated from commits. Review on `main`: required human approvals = the number of human reviewers available other than the author (0 for a solo owner). Independent agent reviews are always required: Codex through `tooling/agents/run-codex-review.sh` for every significant change, plus a fresh-context Claude reviewer for high-risk changes (23.3 adapter rules); their records in `ai/reviews/` are verified by a required status check once CI exists (T3.4) and by the owner before that. The owner merges. When a second human reviewer joins, the required approval count is raised to match.

AK Default design-system releases use tags `ak-default-vX.Y.Z` and follow 14.10. They publish a GitHub Release only: the `on: release tag` production pipeline above ignores tags matching `ak-default-v*`, and the `ak-core-release` workflow (until it exists, the owner) verifies the tag signature and `SHA256SUMS` before the release is published.

## 21.5 Staging (stage G1)

- Provision via scripts in `infra/` (idempotent), Cloudflare config as code.
- Deploy, run full smoke and journeys, load test scenarios from TRD, ZAP baseline, restore drill, UAT with the client (checklist from PRD journeys), fix loop.
- `STAGING_VERIFIED` when all release-readiness items pass.

## 21.6 Production (stages G2–G4)

- Go/no-go record (`docs/14-releases/GO-NO-GO-<version>.md`): evidence links, open risks, rollback plan, on-call, communication plan.
- Owner approval inside Claude Code (recorded in `ai/APPROVALS.md`) **and** GitHub Environment approval.
- Launch-day runbook for high-demand launches: rehearsal (limited presale), provider notifications (payment gateway volume), waiting room enabled, change freeze, war-room roles, public status messaging templates.
- Hypercare (default 14 days): heightened alert thresholds, daily health report, defect triage priority, then handover pack (runbooks, credentials ownership transfer, architecture summary, warranty terms).

## 21.7 Reverse-proxy adapters (owner decision D9)

Caddy is the default (`infra/caddy/`). An Nginx adapter (`infra/nginx/`) provides equivalent configuration — TLS with Cloudflare origin certificates, security headers, compression, upstreams for web/api/admin, WebSocket upgrade for realtime, request-size limits — for servers already managed with Nginx or CloudPanel. The adapter is chosen in `ak.modules.yaml` (`infra.proxy: caddy | nginx`). No project is forced to migrate its proxy without a real requirement; both adapters pass the same smoke and header tests.

---
