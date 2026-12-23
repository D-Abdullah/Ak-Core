# AK-CORE

## The AK-Core Operating System — Governed Foundation for Every Product

| Field | Value |
|---|---|
| Document | `AK-CORE.md` — the canonical **operating specification** of AK-Core (normative rules, lifecycle, governance, module contracts, agent/tool controls, gates) |
| Version | `2.0.0` (Definitive Edition) |
| Date | 3 December 2026 |
| Owner | Eng. Abdullah Khaled (<info@abdullahkhaled.com> · abdullahkhaled.com) |
| Status | `SPECIFICATION` — decision baseline D1–D11 and T1–T11 approved by the owner on 2026-12-03 (Appendix C). Nothing in this file is implemented until evidence says so (Part 0). |
| Supersedes | `AK-CORE.md` 1.0.0 (2 Dec 2026) and `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md`; every unique blueprint item is accounted for in Appendix F |
| Language | English (owner decision D10). Client-facing documents are produced in the client's language |
| Scope | Project-agnostic and market-neutral. Market specifics live in market profiles (Part 20); nothing here belongs to a specific client project |
| Primary reader | Claude Code acting as the AK-Core Orchestrator. Secondary: the owner, Codex, optional adapters, human collaborators |
| Canonical set (9 documents) | `README.md` (entry point, in the root) · in `docs/spec/`: `AK-CORE.md` (this document: the index, with one file per Part in `docs/spec/core/`) · `AK-CORE-BRS.md` · `AK-CORE-PRD.md` · `AK-CORE-SRS.md` · `AK-CORE-TRD.md` · `AK-CORE-CATALOG.md` (skills, tools, MCP, plugins, agents, hosts) · `AK-Core-Master-Implementation-Plan.md` · `AK-Core-Master-Prompt.md` (prompt library) |
| Distribution | Template repository copied per project (`ak init`); updates pulled with `ak sync` |

> **How to use this document.** In the AK-Core repository, `docs/spec/AK-CORE.md` is the index. Each Part and each Appendix is one file in `docs/spec/core/`; the files joined in order are the whole document. "`AK-CORE.md` 24.3" means section 24.3 in the file of Part 24. Every generated project receives the joined document, pinned to the AK-Core version that created it (`docs/00-ak-core/AK-CORE.md`). Claude Code reads the sections it needs through skills and path-scoped rules generated from it; it never loads the whole file at once. Prompts live in `AK-Core-Master-Prompt.md`; registries live in `AK-CORE-CATALOG.md`; this file defines the rules both must obey.

---

## Table of Contents

- [Part 0 — Truth, Status Labels and Reading Rules](core/part-00-truth-and-status.md)
- [Part 1 — Vision and Non-Negotiable Principles](core/part-01-vision-and-principles.md)
- [Part 2 — The AK-Core Lifecycle: From Client Idea to Production](core/part-02-lifecycle.md)
- [Part 3 — Repository Layouts](core/part-03-repository-layouts.md)
- [Part 4 — Project Tiers, Archetypes and Capability Activation](core/part-04-tiers-and-activation.md)
- [Part 5 — Document Standards: Client Proposal, BRS, PRD, SRS, TRD](core/part-05-document-standards.md)
- [Part 6 — Product and Delivery Management (Agent-Ready)](core/part-06-delivery-management.md)
- [Part 7 — Decision and Architecture Governance Toolkit](core/part-07-decision-toolkit.md)
- [Part 8 — The Platform Kernel: Modules K01–K30](core/part-08-platform-kernel.md)
- [Part 9 — Feature Toggling: Modules, Flags, Kill Switches](core/part-09-feature-toggling.md)
- [Part 10 — Capability Packs (Opt-in)](core/part-10-capability-packs.md)
- [Part 11 — Backend Architecture and Engineering Rules](core/part-11-backend.md)
- [Part 12 — Data Architecture, Modeling and Migrations](core/part-12-data.md)
- [Part 13 — API Contracts: OpenAPI, Swagger, Postman](core/part-13-api-contracts.md)
- [Part 14 — Design System and Claude Design Production](core/part-14-design-system.md)
- [Part 15 — PAGE-MAP.html: The Prompt Map](core/part-15-page-map.md)
- [Part 16 — Frontend Engineering](core/part-16-frontend.md)
- [Part 17 — Integration and Wiring](core/part-17-integration.md)
- [Part 18 — Quality Engineering and Verification](core/part-18-quality.md)
- [Part 19 — Security, Privacy and Compliance Baseline](core/part-19-security-and-privacy.md)
- [Part 20 — Market Profiles (Law, Tax, Payments, Messaging)](core/part-20-market-profiles.md)
- [Part 21 — Environments, Docker, CI/CD, Staging and Production](core/part-21-environments-and-delivery.md)
- [Part 22 — Observability and Operations](core/part-22-observability.md)
- [Part 23 — AI Orchestration: Claude Code as the Manager](core/part-23-ai-orchestration.md)
- [Part 24 — Claude Code Setup: CLAUDE.md, Rules, Skills, Agents, Hooks, MCP, Plugins](core/part-24-claude-code-setup.md)
- [Part 25 — State, Memory, Progress, Resume and Safe Recovery](core/part-25-state-and-recovery.md)
- [Part 26 — Gates, Definition of Done and Evidence](core/part-26-gates-and-evidence.md)
- [Part 27 — Prompt Library Operating Rules](core/part-27-prompt-library-rules.md)
- [Part 28 — Building AK-Core Itself: Stages AK0–AK9](core/part-28-building-ak-core.md)
- [Part 29 — Versions, Compatibility and Reference Library](core/part-29-versions-and-references.md)
- [Appendix A — Canonical Schemas and Data Contracts](core/appendix-a-schemas.md)
- [Appendix B — Checklists](core/appendix-b-checklists.md)
- [Appendix C — Decisions Taken in This Version](core/appendix-c-decisions.md)
- [Appendix D — Working Templates](core/appendix-d-templates.md)
- [Appendix E — Engineering Competency Coverage Map](core/appendix-e-competency-map.md)
- [Appendix F — Source Preservation and Reconciliation Matrix](core/appendix-f-source-matrix.md)
- [Appendix G — Cross-Reference and Change Impact Matrix](core/appendix-g-change-impact-matrix.md)

---
