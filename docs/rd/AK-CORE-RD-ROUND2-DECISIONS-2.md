---
title: "AK-Core R&D Round 2 — Decision Register 2: In-Product AI Agent, Operations, Go-to-Market, Security"
id: AK-CORE-RD-R2-DEC-2
version: 0.3.0
date: 2026-12-18
status: PROPOSED
owner: AK-Core owner
author: Claude (R&D thread)
normative: false
parent: AK-CORE-RD-ROUND2.md
---

# AK-Core R&D Round 2 — Decision Register 2: In-Product AI Agent, Operations, Go-to-Market, Security

> **Status: `PROPOSED`.** Research and discovery input, **not normative**. Rows marked Recommended, Owner's own
> choice or Owner rule are decisions the owner made on decision cards or in their own words on 2026-12-18 and
> 2026-12-19 (UTC; a closed round shows its time in the heading). Rows marked "not answered yet" are **not
> decisions**. Everything reaches the specification only through change requests. Nothing here is `IMPLEMENTED`.

Covers the AI agent that runs inside delivered products, deployment and operations, go-to-market and
security. "Choice" shows whether the owner took the recommended option.

## R2-09 — In-product AI agent: architecture

Answered 22:45Z-22:52Z. Research: RD-R14.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-170 | Agent framework | Vercel AI SDK behind a K29 port; pinned version and a spike first | Recommended |
| D-RD-171 | Agent shape | A single agent with a tool registry and a step cap. Multi-agent designs only by ADR | Recommended |
| D-RD-172 | First release scope | Retrieval question-answering with checked citations, read-only tools and human handoff. Write tools are opt-in per project | Recommended |
| D-RD-173 | Confirmation of actions | Always for money and irreversible actions. Other writes confirm by default; an ADR may exempt low-risk reversible ones | Recommended |
| D-RD-174 | Long-term memory | On by default for signed-in users | **Owner's own choice** |
| D-RD-175 | Vector store | pgvector inside the main PostgreSQL database until measured limits are reached | Recommended |
| D-RD-176 | Tool registry | One registry with two transports: in-process, and an optional MCP server pack | Recommended |
| D-RD-177 | Provider resilience | A primary provider plus one tested secondary for critical paths; otherwise degrade | Recommended |
| D-RD-178 | Budget caps | Hard caps at three levels (per run, per user per day, per tenant per month), checked before every model call | Recommended |
| D-RD-179 | Agent testing | Mock and replay tests on every PR; live evaluations on every prompt, tool or model change and nightly | Recommended |
| D-RD-180 | Long tasks | BullMQ jobs with PostgreSQL checkpoints | Recommended |
| D-RD-181 | Model gateway | In-process, inside K29. No external proxy | Recommended |
| D-RD-182 | Hosted agent runtimes | Claude Agent SDK and similar hosted runtimes are a second supported runtime in the kernel, not ADR-only | **Owner's own choice** |

## R2-10 — In-product AI agent: safety

Answered 22:53Z-22:58Z. Research: RD-R15, RD-R14.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-183 | Rule of Two | A hard runtime rule: one session never combines untrusted input, access to private data and the ability to act or send data outside | Recommended |
| D-RD-184 | Who may use the assistant | Anonymous visitors are allowed by default, with quotas and retrieval-only answers | **Owner's own choice** |
| D-RD-185 | Release gate | Blocking: safety, tenant-isolation and red-team cases must pass 3 of 3 trials, and the quality suite must meet a per-project threshold (RD-R15, owner question) | Recommended |
| D-RD-186 | Runtime prompt edits | A regression suite, a versioned release and a rollback path for every prompt edit | Recommended |
| D-RD-187 | Guardrail classifiers | On by default for customer-facing assistants only | Recommended |
| D-RD-188 | Transcript retention | 30 days of full content | Recommended |
| D-RD-189 | Telemetry | Metadata only; no message content | Recommended |
| D-RD-190 | AI label | The AI label and the recording notice are always on, in every market, with recorded consent | Recommended |
| D-RD-191 | Provider adoption record | A provider or model is usable only with a complete record (no training on the data, retention at most 30 days, region, DPA). Otherwise it is blocked | Recommended |
| D-RD-192 | Adverse decisions | The assistant never issues an adverse or significant decision. It prepares a summary and routes the case to a human | Recommended |
| D-RD-193 | Failover | Automatic to the tested secondary if it passed the same suite in the last 30 days; otherwise degrade to help search and human handoff | Recommended |
| D-RD-194 | Human review | A named owner per assistant reviews an agent-prepared weekly sample of about 30 minutes | Recommended |
| D-RD-195 | Memory controls | Memory ships with every control: the user can view, edit, delete and turn it off; entries expire; no writes from tainted sessions; included in export and erase | Recommended |

## R2-10b — In-product AI agent: model flexibility and personalisation

Answered 22:58Z-23:02Z. Research: RD-R14, RD-R15, RD-R22.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-196 | Owner rule: flexible and personal | The in-product agent can switch between any model and provider (Google, OpenAI, Anthropic and others) with any API key. Every user, admin or regular, has an AI profile to adjust tone, way of speaking, voice, dialect and more | **Owner rule** |
| D-RD-197 | Who switches models | An admin switches among approved models from settings. Adding a model or key runs the evaluations automatically before activation | Recommended |
| D-RD-198 | API key level | Platform keys plus per-tenant keys, encrypted and masked | Recommended |
| D-RD-199 | Style personalisation | Structured options (tone, length, formality, dialect and similar) plus one short filtered free note | Recommended |
| D-RD-200 | Control layers | Three layers in strict order: safety rules, then the tenant's brand persona, then user preferences | Recommended |
| D-RD-201 | Voice | An optional voice pack (speech in and out), not part of the default kernel | Recommended |
| D-RD-202 | Languages and dialects | A tested list only; each language or dialect passes evaluations before it is offered | Recommended |
| D-RD-203 | User model choice | Regular users do not pick raw models. They get two modes, fast and accurate, mapped by the admin | Recommended |
| D-RD-204 | Task routing | A static table by task type: a cheap model for simple tasks, the top model for hard ones. No learned router | Recommended |

## R2-11 — In-product AI agent: user experience

Answered 23:02Z-23:11Z. Research: RD-R16.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-205 | When a customer chat exists | Only when the PRD writes a defined job for the agent. In-page AI actions and the admin assistant can be enabled on their own | Recommended |
| D-RD-206 | Placement | A side panel on desktop and a full-height sheet on mobile | Recommended |
| D-RD-207 | Screen readers | One announcement region; the reply is read when complete, with a loading notice every 5 seconds. The AK Default AssistantChat changes by CR after a screen-reader test | Recommended |
| D-RD-208 | Human handoff | A 'talk to a person' control is always visible while support is enabled, with a ticket fallback | Recommended |
| D-RD-209 | Rendering | The agent renders only AK Default catalog components with server-validated data. The model never writes HTML | Recommended |
| D-RD-210 | Anonymous chat history | Kept for the browser session only | Recommended |
| D-RD-211 | Headline metric | Confirmed resolution and repeat use. Containment is secondary | Recommended |
| D-RD-212 | Feedback | Thumbs up or down with optional reasons; no survey in the middle of a chat | Recommended |
| D-RD-213 | Opt-out | AI can be hidden per user and disabled per tenant. Every task has a non-AI path | Recommended |
| D-RD-214 | Release test | Tests plus a trial with at least five target users, including one screen-reader session and one Arabic session | Recommended |
| D-RD-215 | Confidence display | No confidence percentage. The agent shows scope, sources and a server-decided 'could not verify' state | Recommended |

## R2-12 — Leftover defaults

Answered 23:06Z-23:15Z. Research: RD-R6, RD-R7, RD-R8.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-216 | Small tweak allowance | A small, visible allowance of minor adjustments per milestone; when it is used up, the change process applies (RD-CLI-035) | Recommended |
| D-RD-217 | Cancellation terms | Outside AK-Core, in the private agreement. AK-Core only records the project state at the stop | Recommended |
| D-RD-218 | Data-processing agreement | Only when the client asks for one | **Owner's own choice** |
| D-RD-219 | Changes to closed documents | Three lanes: a correction without behaviour change (reviewer approves), a behaviour change inside the agreed scope (owner approves), a scope or cost change (owner and client approve) (RD-R7, owner question) | Recommended |
| D-RD-220 | Changed ADR | A new ADR supersedes the old one; ADRs are never edited | Recommended |
| D-RD-221 | Threat model | STRIDE for the system, plus a small model for each risky feature | Recommended |
| D-RD-222 | Data residency | Fixed at intake | Recommended |
| D-RD-223 | Automated check per ADR | Every ADR carries an automated check (lint, test or CI rule) or a written reason why not | Recommended |
| D-RD-224 | Module boundaries | Nx boundaries with the free tools; a paid tier is revisited by ADR | Recommended |

## R2-13 — Deployment and operations

Answered 23:15Z-23:27Z. Research: RD-R17.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-225 | Recovery tiers | An optional High tier (5 minutes RPO, 1 hour RTO) above the default of 15 minutes and 4 hours | Recommended |
| D-RD-226 | Deploy behaviour | Two API replicas with a rolling deploy and a zero-failed-requests test | Recommended |
| D-RD-227 | Backup tool | A tool-neutral backup contract, an ADR per release and a nightly logical dump | Recommended |
| D-RD-228 | Monitoring location | On the production server | **Owner's own choice** |
| D-RD-229 | Monitoring safeguard | A free external heartbeat check on top of the on-server monitoring | Recommended |
| D-RD-230 | Staging | On the production server, as a separate Compose project | **Owner's own choice** |
| D-RD-231 | Staging safeguard | Full isolation: separate Compose project, database and secrets, CPU and memory limits, sample data only, a password-protected domain, and no load tests there | Recommended |
| D-RD-232 | Edge provider dependence | Accept one edge provider and document it. A tested bypass only for money or regulated projects | Recommended |
| D-RD-233 | Readiness checklist | Three risk tiers choose the depth: T1 public content, T2 accounts and personal data, T3 money, health or regulated data. A waiver needs a reason and an expiry date (RD-DEP-004) | Recommended |
| D-RD-234 | Support promise | Support hours and response targets by severity; outside those hours automation (restart, automatic rollback, maintenance page, rate limits) and best effort (RD-DEP-058) | Recommended |
| D-RD-235 | End of hypercare | After 30 days at the earliest and only when the exit criteria are met | Recommended |
| D-RD-236 | Agents in deployment | Agents deploy to staging alone. Production is always approved by the owner from a separate identity | Recommended |
| D-RD-237 | Restore test | Monthly, plus a full rebuild from an empty account every quarter | Recommended |

## R2-14 — Go-to-market

Answered 23:24Z-23:27Z. Research: RD-R18.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-238 | Readiness evidence | A readiness checklist with evidence feeds the existing gates. No new gate | Recommended |
| D-RD-239 | Legal documents | A full legal template set, with mandatory sign-off by the client's lawyer | Recommended |
| D-RD-240 | Checkout | Provider-hosted checkout by default; merchant of record by ADR | Recommended |
| D-RD-241 | In-app digital goods | Decided per project by ADR, behind one purchase interface | Recommended |
| D-RD-242 | Store submission | The store-submission pack is kept as code | Recommended |
| D-RD-243 | Consent banner | Shown only when a tracker that needs consent is enabled | Recommended |
| D-RD-244 | Consumer-law mechanisms | On by default in every project that sells to consumers: withdrawal function, symmetric cancellation, renewal reminders, honest reference prices. A market profile may relax them (RD-GTM-035, 037, 038) | Recommended |
| D-RD-245 | Audience | Declared in every PRD (general audience, not for children). An age-signal interface is planned | Recommended |
| D-RD-246 | Enterprise sales pack | Optional, on request | Recommended |
| D-RD-247 | Launch | A production rehearsal, then a soft launch of three to seven days | Recommended |
| D-RD-248 | Market-profile freshness | Market-profile lines expire after 90 days and then fail the check | Recommended |
| D-RD-249 | Readiness re-checks | Monthly, and whenever a new third-party script or SDK is added | Recommended |
| D-RD-250 | Google Play account | The client's organisation account only | Recommended |

## R2-15 — Distinctive agent and production-server-first

Answered 23:27Z-23:50Z. Research: RD-R14, RD-R16, RD-R17.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-251 | Owner rule: economy option | A client may run the in-product agent on one light model to reduce cost, controlled from the dashboard | **Owner rule** |
| D-RD-252 | Owner rule: production server first | Helper services start on the production server. AK-Core ships a ready adapter and documentation for the best external provider of each service. When the client pays the subscription and the owner connects it and updates the ADR, the service switches to the provider by configuration, with no code change | **Owner rule** |
| D-RD-253 | Owner rule: distinctive agent | The in-product agent must be distinctive: professional, very smart, energetic, enthusiastic, innovative and unique, built on the best available practices | **Owner rule** |
| D-RD-254 | Persona | A written persona per product. Honesty comes before enthusiasm | Recommended |
| D-RD-255 | Proactivity | Bounded proactive suggestions: the assistant may suggest within limits set per product and never acts unasked. Exact limits are written in CR-RD-08 | Recommended |
| D-RD-256 | Signature skills | Three read-only signature skills: explain this page or number, find anything, and a since-your-last-visit summary | Recommended |
| D-RD-257 | Self-check | A second verification pass on important answers only | Recommended |
| D-RD-258 | Learning from failures | Every failed conversation becomes an evaluation test | Recommended |
| D-RD-259 | Speed target | First word in about one second | Recommended |
| D-RD-260 | Economy mode | One light model; any feature that fails its evaluations on that model is switched off in this mode | Recommended |
| D-RD-261 | AI cost dashboard | Full cost view and controls for the client | Recommended |
| D-RD-262 | Visual identity | An animated identity with visible states | Recommended |
| D-RD-263 | Services that start on the production server | All of them, without exception, including backups and email | **Owner's own choice** |
| D-RD-264 | Backup safeguard | Backups stay on the server as chosen, plus a second encrypted copy every night to free storage in the client's account. No subscription | Recommended |
| D-RD-265 | Email safeguard | Email is sent through the free tier of an email provider through the same adapter; the tier is raised when the client pays | Recommended |

## R2-16 — Security and privacy

Answered 23:44Z-23:49Z. Research: RD-R19.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-266 | Urgent fix inside the 7-day package quarantine | An exception with owner approval | Recommended |
| D-RD-267 | Admin sign-in | Passkey or TOTP | **Owner's own choice** |
| D-RD-268 | Recovery of an admin account | Recovery codes or a second admin | Recommended |
| D-RD-269 | Token model | A cookie for the web and DPoP-bound tokens elsewhere | Recommended |
| D-RD-270 | Device-bound sessions (DBSC) | Tracked for after 1.0 | Recommended |
| D-RD-271 | Certificate pinning (mobile) | Off by default | Recommended |
| D-RD-272 | Third-party scripts | Forbidden on sign-in, admin and payment pages | Recommended |
| D-RD-273 | Malware scan of uploads | Required when anyone other than the uploader can download the file | Recommended |
| D-RD-274 | External penetration test | Before go-live for every ASVS L3 project and for L2 projects that handle payments or sensitive personal data; other projects use automated testing plus the independent review (RD-SEC-091) | Recommended |
| D-RD-275 | Vulnerability disclosure | A disclosure policy plus security.txt | Recommended |
| D-RD-276 | Breach notice to the client | Within 24 hours | Recommended |
| D-RD-277 | EU Cyber Resilience Act | For a product installed and sold in the EU, the client is the manufacturer | Recommended |
| D-RD-278 | Field-level encryption | Always for sensitive fields | Recommended |
| D-RD-279 | Compliance evidence file | A SOC 2 and ISO 27001 evidence mapping for every Standard and Enterprise project | Recommended |

IDs in this file: D-RD-170 to D-RD-279.
