# Part 9 — Feature Toggling: Modules, Flags, Kill Switches

Three distinct mechanisms. Never mix them.

| Mechanism | Granularity | Changes at | Stored in | Used for |
|---|---|---|---|---|
| **Module enablement** | Whole module or pack | Build/deploy time | `ak.modules.yaml` (+ generated config) | Including or excluding capabilities from a project |
| **Feature flags** | A behavior inside an enabled module | Runtime | `feature_flags` table, cached in Valkey | Gradual release, per-role/tenant/segment targeting, experiments, legal-pending features |
| **Kill switches & maintenance** | Any flagged capability or the whole app | Runtime, instant | Same flag service, `ops` type, highest priority | Turning off a failing feature or the site without a deploy |

## 9.1 `ak.modules.yaml`

```yaml
akCore: "2.0.0"
tier: standard
tenancy: single            # single | multi (multi requires pack-multi-tenancy)
markets: [<market>]        # market profiles (Part 20), e.g. eg | sa | ae | eu | uk
platforms: [web, admin, app]
stack: golden-path         # golden-path | <adapter-id> (ADR required)
modules:                   # Core modules are listed for clarity; they cannot be disabled without an ADR
  K01-identity:      { class: core,  enabled: true }
  K14-jobs:          { class: core,  enabled: true }
  K27-payments:      { class: gated, enabled: true,  providers: [<payment-adapter>], justifiedBy: [BR-<nn>] }
  K29-ai:            { class: gated, enabled: true,  providers: [<ai-adapter>], justifiedBy: [FEAT-<nnn>] }
  K22-tickets:       { class: gated, enabled: false, reason: "<why not needed>" }
packs:
  pack-<name>:       { enabled: true,  justifiedBy: [CAP-<nn>] }
  pack-loyalty:      { enabled: false }
```

`ak enable <module>` / `ak disable <module>` update this file, run the generator (routes, nav, permissions, migrations), and open a change record. CI validates that enabled modules' dependencies are enabled.

## 9.2 Flag model

```yaml
key: orders.express_checkout     # <module>.<feature>
type: release                    # release | ops | permission | experiment | legal
description: One-step checkout for returning customers with saved preferences
owner: abdullah
default: false
environments: { dev: true, staging: true, production: false }
targeting:                       # evaluated in order, first match wins
  - { when: { role: [admin] },   value: true }
  - { when: { tenant: [t_123] }, value: true }
  - { rollout: { percent: 10, by: userId } }
dependsOn: [orders.core]
expiresAt: 2027-03-01            # release/experiment flags must expire; CI warns 14 days before
linkedRequirements: [FR-122]
```

Rules:

- Evaluation is server-side and authoritative; clients receive a resolved, signed flag snapshot for UI decisions only.
- Every flag check in code uses a typed accessor generated from the registry (no string literals); unused flags fail lint.
- `ops` flags (kill switches) bypass caches with a short TTL and are visible in the System Console with one-click toggle + reason (audited).
- Maintenance mode: global or per platform; allowlist for admins and health checks; localized maintenance page; scheduled windows.
- `legal` flags keep legally sensitive features off until approval is recorded.
- Flag lifecycle: `proposed → active → rolled_out → removed`. A flag at 100% for 30 days opens a cleanup task.
- An SRS "Where <feature is enabled>" requirement must name its flag key.
- **Standard interface:** application code evaluates flags only through the **OpenFeature** SDK (server SDK + NestJS integration; web SDK for Angular). K07 is implemented as an OpenFeature provider, so a hosted flag service (Flagsmith, Unleash, LaunchDarkly, etc.) can replace it later without touching call sites.

---
