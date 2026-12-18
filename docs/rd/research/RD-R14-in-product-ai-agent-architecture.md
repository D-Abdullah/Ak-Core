---
title: "RD-R14 — In-product AI agent: architecture and engineering"
date: 2026-12-18
status: "RESEARCH (non-normative)"
author: rd-paa
scope: "How to build a customer-facing or staff-facing AI assistant inside a product (answers + actions): architecture and engineering only"
item_count: 87
target_count: "70-90"
id_prefix: RD-PAA
---

# RD-R14 — In-product AI agent: architecture and engineering

## 1. Header

- **Date:** 2026-12-18. **Status:** `RESEARCH (non-normative)`. Nothing here changes the specification; changes go through a change request (P20).
- **Scope.** The engineering side of an AI agent that lives inside a product built on AK-Core (kernel module K29 "AI Gateway & Assistants", `AK-CORE.md` lines 1132–1142): when to build an agent at all, reference architectures, frameworks and SDKs, tool design, MCP inside products, retrieval, memory and state, multi-tenancy and authorization of agent actions, streaming, long-running jobs, model abstraction and fallback, versioning, cost and latency, structured outputs, handoff hooks, audit, deterministic testing, common engineering mistakes.
- **Out of scope (other agents own these):** prompt-injection defenses, safety, eval methodology in depth, incident catalog (security/safety agent); conversation UX and UI patterns (UX agent). Where an item touches them, only the architectural hook is described.
- **Method.** Web search and fetch on 2026-12-18, plus official documentation retrieved through the Context7 documentation index. Each item is compared with the current K29 text and tagged `COVERED`, `PARTIAL` or `GAP` (checked by `grep` on `AK-CORE.md`, not by reading the whole file).
- **Budget used (honest count).** WebSearch: 18 of 18. WebFetch: 8 of 8. Context7: 6 library look-ups and 8 documentation queries (a separate tool, not part of the web budget).
- **Limitations.**
  - The search tool returned titles and URLs only, with no snippets. An item labelled `PARTIALLY_VERIFIED` therefore rests on a URL and title that exist, plus my own knowledge of the content. It was not opened.
  - Not opened in this run: Anthropic "Building effective agents" (Dec 2024), OpenAI "A practical guide to building agents", Anthropic "Effective context engineering" and "Code execution with MCP". Their URLs were confirmed by search; the content is recalled.
  - Exact current versions of the SDKs were **not** verified against a registry. Version numbers below appear only where a search-result URL carried them, and are marked as such. Pin and verify at AK3.
  - The widely retold "$47,000 agent loop" incident was read only in a vendor's retelling; the original write-up was not opened.
  - Not verified at all: the status of the OpenTelemetry GenAI conventions beyond a title, details of the 2026 LiteLLM compromise, an Angular binding for the Vercel AI SDK, the release date of pgvector 1.0.
  - Some fetched pages were served as stored copies (the MCP changelog copy was dated 2026-10-28); later edits to those pages are not reflected.
  - Label counts: 40 `VERIFIED`, 30 `PARTIALLY_VERIFIED`, 17 `UNVERIFIED`. Where a `VERIFIED` item also contains a proposal or an unverified detail, the source line says so.
  - Numeric thresholds marked "proposal" are my engineering suggestions, not sourced facts.
- **Untrusted content.** No fetched page contained instructions aimed at this agent. One fetched page (S32) is a vendor's product page; its framing is treated as marketing.
- **Confidence labels.** `VERIFIED` = source opened (WebFetch or official docs through Context7) and it supports the claim. `PARTIALLY_VERIFIED` = title/URL only, or the source supports part of the claim. `UNVERIFIED` = from my own knowledge; no source opened.

Sources are cited by key (`S1`…`S45`); the list is in section 5.

### Category summary

| # | Category | IDs | Items |
|---|---|---|---|
| A | Agent or something simpler | 001–005 | 5 |
| B | Reference architectures | 006–012 | 7 |
| C | Frameworks and SDKs (late 2026) | 013–019 | 7 |
| D | Tool design | 020–029 | 10 |
| E | MCP inside products | 030–035 | 6 |
| F | Retrieval | 036–045 | 10 |
| G | Memory and conversation state | 046–050 | 5 |
| H | Multi-tenancy and authorization | 051–056 | 6 |
| I | Streaming and long-running jobs | 057–062 | 6 |
| J | Model abstraction, fallback, versioning | 063–068 | 6 |
| K | Cost, caching, latency | 069–076 | 8 |
| L | Structured outputs, handoff, audit, tracing | 077–080 | 4 |
| M | Deterministic testing | 081–085 | 5 |
| N | Operational mistakes | 086–087 | 2 |

---

## 2. Catalog

### A. Agent or something simpler

#### RD-PAA-001 — Over-agenting: an agent where a workflow or one call is enough
- **Problem:** Teams build an autonomous tool loop for tasks whose steps are known in advance (classify, extract, answer from documents).
- **Why it matters:** An agent trades latency and cost for flexibility; with fixed steps you pay both and gain nothing. One product team reports that its graph workflows, front-loaded context and subagent splits all became obsolete within about a year.
- **Remedy:** Start with the simplest thing: one model call plus retrieval. Use a workflow (fixed code path) for predictable tasks. Use an agent only when the number and order of steps cannot be known beforehand.
- **AK-Core:** `GAP`. K29 ships "assistants" but has no rule for choosing the level. Add a decision ladder (RD-PAA-002) to the TRD template and require an ADR for anything above "single agent".
- **Source:** S1 (Dec 2024, recalled) · S31 (2026-10-12, opened). **PARTIALLY_VERIFIED**

#### RD-PAA-002 — No explicit decision ladder for AI features
- **Problem:** "Add AI" enters the PRD without saying which kind: plain feature, single call, retrieval Q&A, workflow, single agent or multi-agent.
- **Why it matters:** Scope, cost, test strategy and risk differ by an order of magnitude between these levels; deciding late causes rework.
- **Remedy:** A six-level ladder. L0 deterministic feature. L1 single model call (classify, extract, draft). L2 retrieval Q&A with citations. L3 workflow (chain or router). L4 single agent with tools. L5 multiple agents. An agent is justified when the task needs complex judgement, has rules that are hard to maintain, or depends on unstructured data.
- **AK-Core:** `GAP`. Add the ladder as a mandatory field per AI feature in PRD/SRS templates; each feature states its level and why the level below is not enough.
- **Source:** S1, S7 (URLs confirmed; content recalled). **PARTIALLY_VERIFIED**

#### RD-PAA-003 — Step count multiplies latency, cost and error
- **Problem:** Each extra model turn adds seconds, tokens and another chance to go wrong; a ten-step task with 95% per-step reliability succeeds about 60% of the time (arithmetic, not a sourced figure).
- **Why it matters:** Users abandon slow assistants; long chains fail in ways that are hard to reproduce.
- **Remedy:** Reduce steps by design: consolidated tools (RD-PAA-021), a general query tool (RD-PAA-028), retrieval as one call. Track "steps per completed task" as a first-class metric.
- **AK-Core:** `GAP`. Add `steps_per_task`, `tool_errors_per_task` to the K29 metric set next to cost and latency.
- **Source:** S1 (recalled), S2 (opened: track runtime, tool-call counts, token use, tool errors). **PARTIALLY_VERIFIED**

#### RD-PAA-004 — Capability is chased before reliability
- **Problem:** Teams add more abilities while the existing ones behave inconsistently.
- **Why it matters:** A shipping product team reports that early user complaints were about inconsistent performance, generic errors and unclear limits, not about missing features.
- **Remedy:** Publish a bounded capability list per assistant (what it can do, what it refuses). Ship few capabilities that pass their evals, then widen.
- **AK-Core:** `PARTIAL`. K29 names two assistants but no capability manifest. Generate a `capabilities.yaml` per assistant (tools, knowledge sources, refusals) and test against it.
- **Source:** S31 item 23 (opened). **VERIFIED**

#### RD-PAA-005 — The harness is treated as the durable asset
- **Problem:** Heavy investment in orchestration code that the next model generation makes unnecessary.
- **Why it matters:** One team went through three harnesses in a year; model upgrades (cheap reasoning, reliable tool use) forced a restructure.
- **Remedy:** Keep the loop thin and replaceable. Treat tools, eval sets, traces and indexed knowledge as the durable assets.
- **AK-Core:** `PARTIAL`. K29 is "provider-agnostic" but does not say the agent runtime is replaceable. State it as a design rule: runtime behind a port; tools and evals framework-neutral.
- **Source:** S31 items 11, 15, 38 (opened). **VERIFIED**

### B. Reference architectures

#### RD-PAA-006 — Default shape: one agent, a small tool set, one loop
- **Practice:** A single model with instructions, a handful of tools and a bounded loop covers most in-product assistants.
- **Why it matters:** One loop is easy to trace, test and cost. Vendor guidance says to maximise a single agent before splitting.
- **Remedy:** Make "single agent + tool registry + step cap" the kernel default. Split only when evals show that tool confusion or prompt size is the limiting factor.
- **AK-Core:** `PARTIAL`. K29 has the registry; it does not name the default shape. Name it.
- **Source:** S7 (recalled), S1 (recalled), S31 (opened: subagent splits dropped). **PARTIALLY_VERIFIED**

#### RD-PAA-007 — Router plus specialists, only for clearly separate jobs
- **Practice:** A cheap classifier routes to a specialist (own prompt, own tools, maybe own model). Two variants: handoff (control moves to the specialist) and "agent as tool" (a manager keeps control).
- **Why it matters:** Useful when categories are distinct (billing vs technical support); harmful when categories overlap, because the router becomes the main source of errors.
- **Remedy:** Add a router only with a labelled routing eval set. Prefer "agent as tool" when one voice must own the conversation.
- **AK-Core:** `GAP`. Provide the router as an optional pattern with a routing-accuracy eval template; not on by default.
- **Source:** S1, S7 (recalled); S8 (opened: handoffs and `Agent.asTool()` both exist in the OpenAI Agents SDK for TypeScript). **PARTIALLY_VERIFIED**

#### RD-PAA-008 — Workflow graph with saved state for multi-step business processes
- **Practice:** When a process has known stages, waits for people, and must survive restarts (onboarding, refund review), model it as a workflow whose state is checkpointed, with model calls inside steps.
- **Why it matters:** A free-running agent cannot guarantee stage order or resumption.
- **Remedy:** Use a checkpointed workflow: LangGraph (checkpointer + `interrupt()`), Mastra workflows (`suspend`/`resume`), AI SDK `WorkflowAgent`, or plain queue jobs with database checkpoints (RD-PAA-059).
- **AK-Core:** `GAP`. K14 has jobs and outbox; K29 does not connect to them. Define "agent run" as a K14 job type with checkpoints.
- **Source:** S14, S16 (docs via Context7), S10 (opened). **VERIFIED**

#### RD-PAA-009 — Subagents cost more and are harder to observe than expected
- **Problem:** Splitting work across subagents looks clean but each one starts with a cold prompt cache and its own context.
- **Why it matters:** Reported from production: subagents did not share the parent's cache, weak observability hurt reliability, and some subagent runs took longer or never returned.
- **Remedy:** Use subagents only for context isolation or parallel read-only research. Give each a token budget, a timeout and a trace span under the parent.
- **AK-Core:** `GAP`. If subagents are allowed, enforce a per-subagent budget and timeout in the runtime, not in the prompt.
- **Source:** S31 item 26 (opened). **VERIFIED**

#### RD-PAA-010 — No layered component model for the assistant
- **Problem:** Chat endpoint, prompt, tools, model calls and persistence are written as one controller.
- **Why it matters:** Nothing can be tested or replaced alone; authorization and budgets end up scattered.
- **Remedy:** Fixed layers: channel adapter (web, mobile, messaging) → conversation service (state) → policy (authorization, budgets, rate limits) → agent runtime (loop) → tool gateway → model gateway → trace and audit store. Each layer has a port.
- **AK-Core:** `PARTIAL`. K29 lists gateway, registry and budgets but not the layers or their ports. Add a C4 component view for K29 to the TRD template.
- **Source:** own synthesis. **UNVERIFIED**

#### RD-PAA-011 — Tools implemented as a second business-logic path
- **Problem:** Tool handlers query the database or call repositories directly, bypassing the application layer.
- **Why it matters:** Validation, permission checks, audit and events are skipped or duplicated; the agent becomes a way around the rules the REST API enforces.
- **Remedy:** A tool is a thin adapter over the same use case a controller calls. Same guard, same validation, same events. Lint rule: tool handlers may import only application-layer ports.
- **AK-Core:** `GAP`. Add an architecture test (dependency rule) for `tools/**` → application layer only; generate tools from the same Zod contracts as the API.
- **Source:** own synthesis. **UNVERIFIED**

#### RD-PAA-012 — The model is asked to do what code should do
- **Problem:** Arithmetic, date maths, ID lookup, policy thresholds and long reference lists are left to the model or pasted into the prompt.
- **Why it matters:** These are exactly where models are inconsistent. One team's system prompt once listed every event and property; a lookup tool replaced it.
- **Remedy:** Decisions by the model, facts and calculations by tools. Reference data is fetched by a lookup tool, not embedded in the prompt.
- **AK-Core:** `GAP`. Checklist item in the assistant design review: "no calculation or policy threshold in prompt text".
- **Source:** S31 item 29 (opened). **VERIFIED**

### C. Frameworks and SDKs (late 2026)

#### RD-PAA-013 — Vercel AI SDK 7: provider-agnostic TypeScript runtime
- **Fact:** AI SDK 7 was announced on 2026-06-25. It has `ToolLoopAgent`; `toolApproval` (type `'user-approval'`, with opt-in HMAC-signed approvals); `timeout` with `totalMs`, `stepMs`, `chunkMs`, `toolMs`; `contextSchema` on tools and `toolsContext` on the agent; `runtimeContext`; `WorkflowAgent` in `@ai-sdk/workflow` for durable agents; telemetry through `@ai-sdk/otel`; performance fields `timeToFirstOutputMs` and `outputTokensPerSecond`. A 7.1 post exists.
- **Why it matters:** It matches the AK-Core stack (TypeScript, NestJS, Zod) and covers approvals, timeouts and telemetry without tying the product to one model provider.
- **Remedy:** Candidate default runtime behind the K29 port. Verify at AK3: exact version, licence, ESM compatibility with NestJS 12, and whether an Angular binding exists (not verified here).
- **AK-Core:** `GAP` (no runtime chosen). Owner question Q1.
- **Source:** S10 (opened). 7.1: S12 (title only). **VERIFIED** (7.1 and Angular: UNVERIFIED)

#### RD-PAA-014 — Claude Agent SDK is Claude Code as a library, not a chat-widget runtime
- **Fact:** The official overview describes it as "a library that runs the Claude Code binary" with built-in file, command and web tools, hooks, subagents, MCP, permissions and sessions, in a process you operate. Use is under Anthropic's Commercial Terms; third parties may not offer claude.ai login or its rate limits; products must not present themselves as Claude Code. For calling the API directly, Anthropic points to the client SDK (write the tool loop yourself, or use the beta tool runner) and to Managed Agents (hosted harness, with Anthropic-managed or self-hosted sandboxes).
- **Why it matters:** A per-session process with filesystem tools is a heavy and risky fit for a multi-tenant customer chat. It fits staff or back-office tasks that really need files and commands, inside a sandbox.
- **Remedy:** Do not make it the kernel default. Allow it by ADR for sandboxed back-office agents. For ordinary assistants use the Messages API through the model gateway.
- **AK-Core:** `GAP`. Owner question Q14.
- **Source:** S5 (opened). **VERIFIED**

#### RD-PAA-015 — OpenAI Agents SDK: harness and sandbox first in Python
- **Fact:** On 2026-04-15 OpenAI announced a model-native harness with configurable memory, sandbox execution (several sandbox providers or your own), a `Manifest` for the workspace, and snapshot/rehydration so a run resumes in a fresh container. These launched in Python first; TypeScript support was "planned for a future release". The TypeScript SDK already has handoffs, tool and output guardrails, per-tool `needsApproval`, and a serialisable `RunState` for pausing and resuming.
- **Why it matters:** For a TypeScript backend the newest harness features may lag. Its design guidance is general: assume injection and exfiltration attempts, keep credentials out of places where generated code runs, keep agent state outside the sandbox.
- **Remedy:** Treat as an alternative runtime behind the same port; adopt its three design rules regardless of SDK.
- **AK-Core:** `GAP`. Record in the framework comparison ADR.
- **Source:** S6 (opened), S8, S9 (docs via Context7). **VERIFIED**

#### RD-PAA-016 — LangGraph: durable graphs, but resume means replay
- **Fact:** LangGraph (1.0 reported in October 2025) persists state through a checkpointer and pauses with `interrupt()`, resumed by `Command({ resume })` on the same `thread_id`. The docs state that resume does not continue from the line where execution stopped: it returns to a checkpoint boundary and replays forward. Side effects and non-deterministic work must be wrapped in tasks so results are restored instead of re-run.
- **Why it matters:** A write placed outside a task runs twice after a pause. This is a general property of checkpoint-and-replay engines.
- **Remedy:** If a graph engine is used: every side effect in its own task, plus idempotency keys (RD-PAA-026).
- **AK-Core:** `GAP`. The same rule applies to K14 job retries; state it once for both.
- **Source:** S14 (docs via Context7). 1.0 date: S15 (title only). **VERIFIED** (date PARTIALLY_VERIFIED)

#### RD-PAA-017 — Mastra: batteries-included TypeScript framework
- **Fact:** Mastra provides agents, workflows with `suspend`/`resume` (storage required), tool approval (`requireApproval`, `approveToolCall`/`declineToolCall`), a `RequestContext` for per-request user, tenant, locale and role, and layered memory (recent messages, token-budgeted history, semantic recall, working memory, "observational memory").
- **Why it matters:** It ships the most ready-made pieces, at the price of a larger framework surface and its own storage conventions.
- **Remedy:** Consider only if the owner prefers more built-ins over a thinner dependency. Version and licence not verified here.
- **AK-Core:** `GAP`. Owner question Q1.
- **Source:** S16 (docs via Context7). **VERIFIED** (version UNVERIFIED)

#### RD-PAA-018 — Framework lock-in and weekly release drift
- **Problem:** Tools, prompts and state are written in one framework's types, and that framework releases constantly. Search results in this run showed changelog URLs for `ai@7.0.173`, Claude Agent SDK TypeScript `v0.3.273` and Python `v0.2.153`, and `@openai/agents@0.11.4`.
- **Why it matters:** Hundreds of patch releases a year break silently; a rewrite is needed when the framework changes direction.
- **Remedy:** Define tools framework-neutrally (name, Zod input, Zod output, risk level, handler) and adapt them. Pin exact versions. Upgrade only through a PR that passes the replay tests and the eval set.
- **AK-Core:** `PARTIAL`. Rule 5 "pin everything" covers pinning. Add: upgrade of any AI SDK requires the K29 eval gate.
- **Source:** S43, S44, S45 (URLs seen in search results, files not opened); S31 (opened). **PARTIALLY_VERIFIED**

#### RD-PAA-019 — Hosted agent runtimes move state and data out of your system
- **Problem:** Vendor-hosted agents (hosted harness, hosted sessions and sandboxes) are quick to start but keep conversation state, tool results and sometimes files on the vendor side.
- **Why it matters:** Data residency, tenant deletion, audit and provider fallback all become harder.
- **Remedy:** Default to a self-run loop with state in your own PostgreSQL. Use hosted runtimes only by ADR with a data-flow record.
- **AK-Core:** `GAP`. Add to the ADR template for AI features: "where does conversation state live, who can delete it".
- **Source:** S5 (opened: Managed Agents described as an Anthropic-hosted harness with managed or self-hosted sandboxes). **PARTIALLY_VERIFIED**

### D. Tool design

#### RD-PAA-020 — One tool per API endpoint
- **Problem:** The whole REST surface is exposed as tools.
- **Why it matters:** "More tools don't always lead to better outcomes": the model picks wrong tools and wastes steps listing things.
- **Remedy:** Build a few tools around high-impact user tasks. Prefer `search_contacts` over `list_contacts`. Proposal: start under about ten tools per assistant and add only with eval evidence.
- **AK-Core:** `PARTIAL`. The registry exists; no rule against endpoint mirroring. Forbid auto-generating tools 1:1 from `openapi.yaml`.
- **Source:** S2 (2025-09-11, opened). **VERIFIED** (the number ten is a proposal)

#### RD-PAA-021 — Multi-step chores left to the model
- **Problem:** The model must call three tools in the right order to do one obvious thing.
- **Why it matters:** More steps, more errors (RD-PAA-003).
- **Remedy:** Consolidate: `schedule_event` (find availability and book) instead of list users + list events + create event; `get_customer_context` instead of three lookups.
- **AK-Core:** `GAP`. Tool design checklist: "can a frequent sequence be one tool?".
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAA-022 — Vague names, vague parameters, unversioned descriptions
- **Problem:** Tools called `get_data`, parameters called `user`, descriptions written once and never tested.
- **Why it matters:** A tool description is a prompt. A small wording fix removed a systematic error in one documented case (the model kept appending a year to search queries).
- **Remedy:** Namespace by resource (`orders_search`). Unambiguous parameter names (`user_id`). Describe the tool as to a new colleague. Version descriptions and re-run evals when they change.
- **AK-Core:** `PARTIAL`. Prompt registry exists; tool descriptions are not named as versioned prompts. Put them under the same registry and eval gate.
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAA-023 — Tool results full of low-level noise
- **Problem:** Tools return raw rows with UUIDs, MIME types and every column.
- **Why it matters:** Tokens are wasted, and models hallucinate more on opaque identifiers; resolving IDs to readable names improved precision in the cited work.
- **Remedy:** Return high-signal fields. Offer a `response_format` of `concise` or `detailed` (in the cited example 72 vs 206 tokens). Keep IDs only where a later tool call needs them.
- **AK-Core:** `GAP`. Tool output schemas are separate "agent views", not the API DTOs.
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAA-024 — Unbounded tool output
- **Problem:** A search tool returns thousands of rows into the context.
- **Why it matters:** Context fills, cost jumps, quality drops. Claude Code caps tool responses at 25,000 tokens by default for this reason.
- **Remedy:** Pagination, filters and truncation with sensible defaults on every list tool; when truncating, tell the model how to narrow the query.
- **AK-Core:** `GAP`. Registry field `maxResultTokens` per tool, enforced by the tool gateway (proposal: default page size 20, hard cap configurable).
- **Source:** S2 (opened). **VERIFIED** (default page size is a proposal)

#### RD-PAA-025 — Tool errors the model cannot act on
- **Problem:** Tools return stack traces or bare codes.
- **Why it matters:** The model retries blindly or gives up.
- **Remedy:** Error envelope for tools: what went wrong, what to change, whether a retry makes sense. Never leak internals.
- **AK-Core:** `GAP`. Map Problem Details errors to a tool-error envelope (`code`, `hint`, `retryable`) in the tool gateway.
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAA-026 — Write tools that are not idempotent
- **Problem:** The same write runs twice: the model retries, a stream reconnects, a job is retried, a paused run is replayed.
- **Why it matters:** Duplicate orders, messages or refunds. Checkpoint engines replay code on resume (RD-PAA-016), and MCP 2026-07-28 tells clients to re-issue a request after a broken stream (RD-PAA-031).
- **Remedy:** Every write tool takes a server-generated idempotency key derived from conversation ID + tool-call ID. The application layer stores the key and returns the first result on repeats.
- **AK-Core:** `PARTIAL`. Idempotency keys are required for money operations (K27). Extend to every tool with risk level `write` or above.
- **Source:** S14, S17 (opened/docs). The key scheme is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAA-027 — Confirmation implemented in the prompt or the browser
- **Problem:** "Ask the user before deleting" is written in the system prompt, or approval state is held client-side.
- **Why it matters:** A prompt is not a control; client-held state can be forged. The OpenAI docs say browser and mobile approval UIs should keep run snapshots on the server.
- **Remedy:** Two-phase writes enforced by the runtime: propose (dry-run preview of the change) → user confirms → commit. The approval record is stored server-side and bound to the exact tool name and arguments (hash), the user and an expiry. Frameworks expose this as `toolApproval` (AI SDK, with HMAC-signed approvals), `needsApproval` (OpenAI), `requireApproval` (Mastra), `interrupt()` (LangGraph).
- **AK-Core:** `PARTIAL`. K29 requires confirmation for write, money and destructive tools; it does not say where approval state lives or that it binds to arguments. Add both, plus a `preview` handler per write tool.
- **Source:** S8, S10, S14, S16 (opened/docs). Argument binding is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAA-028 — Many narrow read tools where one query tool would do
- **Practice:** One team replaced several read endpoints with a general SQL tool: a question that took four tool calls took one.
- **Why it matters:** Fewer steps and tools. But a free query tool is the easiest way to leak another tenant's data or to run an expensive query.
- **Remedy:** Allow only for analytics or staff assistants, on a read-only role, with row-level security, a statement timeout, a row cap and a curated schema view. Otherwise offer typed query tools with filters.
- **AK-Core:** `GAP`. Offer a "safe query tool" pack with those five guards; off by default.
- **Source:** S31 item 20 (opened). The guards are own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAA-029 — Tool catalogue too large for the context
- **Problem:** Dozens of tool schemas are loaded on every turn.
- **Why it matters:** Baseline context and cost grow; tool selection degrades.
- **Remedy:** First reduce tools. If still large, use tool search: mark rarely used tools `defer_loading: true`, keep the 3–5 most used loaded. It costs one extra turn of latency. Also enforce `strict: true` with `additionalProperties: false` on schemas so arguments always parse.
- **AK-Core:** `GAP`. Registry flag `deferred` and a per-assistant limit on always-loaded tools.
- **Source:** S29, S28 (docs via Context7). **VERIFIED**

### E. MCP inside products

#### RD-PAA-030 — MCP 2026-07-28 is stateless: old server designs break
- **Fact:** The 2026-07-28 revision removes protocol sessions and the `Mcp-Session-Id` header, removes the `initialize` handshake (each request carries protocol version and client capabilities in `_meta`), and requires `server/discover`. State across calls uses explicit server-minted handles passed as tool arguments.
- **Why it matters:** A product MCP server can now sit behind an ordinary load balancer with no sticky sessions; servers written for earlier revisions need changes.
- **Remedy:** Build the Product MCP Server pack against 2026-07-28: no in-memory session state, handles for multi-call flows.
- **AK-Core:** `PARTIAL`. The pack exists (`AK-CORE.md` line 1253) without a spec revision. Pin the revision in the pack definition.
- **Source:** S17 (opened). **VERIFIED**

#### RD-PAA-031 — MCP dropped stream resumability
- **Fact:** SSE resumability and redelivery (`Last-Event-ID`) were removed. A broken response stream loses the in-flight request and the client must re-issue it with a new request ID.
- **Why it matters:** Any write tool exposed over MCP will be called twice sooner or later.
- **Remedy:** Idempotency keys on every MCP write tool (RD-PAA-026). For slow operations use the tasks extension (RD-PAA-032).
- **AK-Core:** `GAP`. Acceptance check for the MCP pack: "repeat of the same write returns the first result".
- **Source:** S17 (opened). **VERIFIED**

#### RD-PAA-032 — Long operations, user input and deprecations in MCP
- **Fact:** Tasks moved to an official extension (`io.modelcontextprotocol/tasks`) with polling via `tasks/get`. Server-initiated requests are replaced by the multi-round-trip pattern: the server returns `input_required` and the client retries with the answers. Roots, Sampling and Logging are deprecated (minimum twelve-month window). Dynamic Client Registration is deprecated in favour of Client ID Metadata Documents.
- **Why it matters:** Designs that rely on sampling or on dynamic registration are on a removal path.
- **Remedy:** Do not use Sampling, Roots or MCP Logging in new servers; log through OpenTelemetry; use Client ID Metadata Documents for client registration.
- **AK-Core:** `GAP`. Add these four "do not adopt" lines to the MCP pack and to Part 24.7 admission review.
- **Source:** S17 (opened). **VERIFIED**

#### RD-PAA-033 — Unstable tool lists destroy prompt-cache hits
- **Fact:** The spec now says servers SHOULD return `tools/list` in a deterministic order "to improve LLM prompt cache hit rates", and list results carry `ttlMs` and `cacheScope` (`public` or `private`).
- **Why it matters:** Tool definitions sit at the front of the prompt; any reordering invalidates the cache for everything after them.
- **Remedy:** Sort tools by name everywhere (MCP and in-process). Set `cacheScope: private` when the list depends on the user.
- **AK-Core:** `GAP`. Registry returns tools in a stable sorted order; test asserts byte-identical tool blocks across requests of the same assistant version.
- **Source:** S17 (opened). **VERIFIED**

#### RD-PAA-034 — Two tool implementations: one for the assistant, one for MCP
- **Problem:** The in-product assistant and the outward MCP server each get their own tool code.
- **Why it matters:** Behaviour and permissions drift apart. One product team now uses MCP as its canonical tool interface to avoid this.
- **Remedy:** One tool registry, two transports: in-process calls for the product's own assistant (no network hop, full request context), MCP for external agents. Same handlers, same guards.
- **AK-Core:** `PARTIAL`. Registry and MCP pack exist separately in the text. State that the pack is a transport over the K29 registry. Owner question Q7.
- **Source:** S31 item 11 (opened); the two-transport design is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAA-035 — Connecting third-party MCP servers to a customer-facing assistant
- **Problem:** External MCP servers are attached to widen what the assistant can do.
- **Why it matters:** Every tool definition and every intermediate result passes through the context; cost and latency rise, and foreign tool descriptions enter the prompt.
- **Remedy:** Customer-facing assistants use only first-party tools. External MCP only for staff assistants, admitted through Part 24.7, with tools loaded on demand.
- **AK-Core:** `PARTIAL`. Part 24.7 covers engineering-agent MCP admission. Extend it explicitly to in-product assistants.
- **Source:** S4 (URL confirmed; content recalled). **PARTIALLY_VERIFIED**

### F. Retrieval

#### RD-PAA-036 — Retrieval always injected instead of offered as a tool
- **Problem:** Every user message triggers a vector search whose results are pasted into the prompt.
- **Why it matters:** Irrelevant chunks dilute the context on messages that need no knowledge ("thanks"), and one fixed query cannot cover multi-part questions.
- **Remedy:** For L2 (Q&A) keep the fixed pipeline. For L4 (agent) expose `knowledge_search` as a tool so the model decides when and what to search, with several targeted searches.
- **AK-Core:** `PARTIAL`. K29 has RAG; the mode is unspecified. Define both modes and pick per assistant.
- **Source:** S3 (URL confirmed; content recalled), S2 (opened: steer towards many small targeted searches). **PARTIALLY_VERIFIED**

#### RD-PAA-037 — Vector-only search
- **Problem:** Only embeddings are used.
- **Why it matters:** Exact terms (product codes, names, error numbers) are missed.
- **Remedy:** Hybrid search in PostgreSQL: full-text (or BM25) plus vector, merged with reciprocal rank fusion, in one database.
- **AK-Core:** `PARTIAL`. K16 has `tsvector` search and K29 has pgvector, but they are not combined. Add a hybrid retrieval query to K29 that reuses K16's per-locale text configuration.
- **Source:** S21, S22 (titles only). **PARTIALLY_VERIFIED**

#### RD-PAA-038 — Filtered vector search returns too few results
- **Problem:** An approximate index finds the nearest vectors first and the tenant or permission filter is applied afterwards, so a small tenant gets few or no rows.
- **Why it matters:** The assistant "knows nothing" for small tenants while the data exists.
- **Remedy:** pgvector iterative index scans (documented default `strict_order` since 1.0; `hnsw.max_scan_tuples` default 20,000; `hnsw.ef_search` default 40). For few large tenants, partial indexes or partitioning by tenant. Test with a tenant that owns under 1% of rows.
- **AK-Core:** `PARTIAL`. Permission filters "inside the retrieval query" are required (FR-083); the recall problem is not mentioned. Add a small-tenant recall test and record the pgvector version in the TRD.
- **Source:** S20 (pgvector docs via Context7). **VERIFIED** (1.0 release date not verified)

#### RD-PAA-039 — Chunks cut blindly, without context or metadata
- **Problem:** Fixed-size chunks split tables and sentences and lose the heading they belong to.
- **Why it matters:** Retrieved text is ambiguous out of context; answers cite the wrong section.
- **Remedy:** Structure-aware chunking (by heading and block), each chunk prefixed with its document and section title. Store per chunk: source ID, source version, checksum, language, tenant, access metadata, embedding model ID.
- **AK-Core:** `PARTIAL`. K29 lists tenant, owner and access metadata. Add version, checksum, language and embedding model to the chunk schema; K28 typed blocks give natural chunk boundaries.
- **Source:** own knowledge. **UNVERIFIED**

#### RD-PAA-040 — No reranking step
- **Problem:** The top five by vector distance go straight to the model.
- **Why it matters:** First-stage retrieval is tuned for recall, not precision.
- **Remedy:** Retrieve wide, rerank with a cross-encoder or a small model, pass few. Proposal: 50 candidates → 5–8 passed. Measure the added latency against the budget (RD-PAA-074).
- **AK-Core:** `GAP` (0 hits for "rerank"). Add an optional rerank stage with an on/off decision backed by retrieval evals.
- **Source:** S24 (title only). **PARTIALLY_VERIFIED** (numbers are a proposal)

#### RD-PAA-041 — Stale index: edits, deletions and permission changes do not reach it
- **Problem:** Content is indexed by a nightly batch or only at creation.
- **Why it matters:** The assistant cites deleted or outdated policies, or still returns a document after access was revoked.
- **Remedy:** Event-driven indexing through the outbox: create, update, delete and access-change events enqueue re-index jobs. Tombstones for deletes. A daily drift check compares source checksums with index checksums. Target (proposal): index lag under five minutes for content, under one minute for access revocation.
- **AK-Core:** `PARTIAL`. K14 has the outbox; K29 does not say indexing is event-driven. Add the events, the drift job and an "index lag" metric.
- **Source:** S25, S26 (titles only). **PARTIALLY_VERIFIED** (targets are a proposal)

#### RD-PAA-042 — Embedding model changed without a migration plan
- **Problem:** A new embedding model is switched on while old vectors remain.
- **Why it matters:** Vectors from different models are not comparable; search quality collapses silently. Frameworks now fail fast on dimension mismatch for this reason.
- **Remedy:** Store model ID and dimension per row. Migrate with expand/contract: new column or table, background re-embed, compare retrieval evals, switch, drop old.
- **AK-Core:** `GAP` (0 hits for "embedding model"). Treat an embedding change as a data migration under the existing expand/contract rule.
- **Source:** S16 (Mastra `embeddingDimension` mismatch error, docs via Context7); the plan is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAA-043 — Retrieval quality is never measured on its own
- **Problem:** Only final answers are evaluated.
- **Why it matters:** When an answer is wrong, nobody knows whether search or generation failed.
- **Remedy:** A golden set of question → expected source documents; measure recall@k and rank; run it whenever chunking, embedding, hybrid weights or reranker change.
- **AK-Core:** `PARTIAL`. "Golden question sets per assistant" exist; add a retrieval-only set and metric.
- **Source:** own knowledge. **UNVERIFIED**

#### RD-PAA-044 — Assuming pgvector scales without limit (or leaving it too early)
- **Problem:** Either a dedicated vector database is added on day one, or pgvector is kept past the point where index memory and build times hurt the primary database.
- **Why it matters:** The first adds an extra system to secure and keep consistent with permissions; the second degrades the transactional database.
- **Remedy:** Start with pgvector in the main PostgreSQL. Watch index size against memory, build time and query p95. Use half-precision vectors to cut storage. Move (separate instance or dedicated engine) only by ADR with measurements.
- **AK-Core:** `COVERED` in direction (pgvector via K29, upgrade by ADR). Add the three watch metrics. Owner question Q6.
- **Source:** S23 (title only), S20 (types, docs via Context7). **PARTIALLY_VERIFIED**

#### RD-PAA-045 — Citations not checked by the server
- **Problem:** The model is asked to cite, and whatever it writes is shown.
- **Why it matters:** Invented or unauthorised source references reach the user.
- **Remedy:** The answer carries source IDs in a structured field. The server checks each ID was in this request's retrieved set and that the user may read it, then renders the links. No retrieved source → the assistant says it does not know and offers handoff.
- **AK-Core:** `PARTIAL`. K29 requires citations and that answers cite only readable sources; add the server-side check as the mechanism.
- **Source:** own synthesis. **UNVERIFIED**

### G. Memory and conversation state

#### RD-PAA-046 — Conversation state held in the browser
- **Problem:** The client sends the whole message history on each request.
- **Why it matters:** History can be forged (fake assistant or tool messages), is lost across devices, and cannot be audited.
- **Remedy:** Server-side threads, messages and tool calls in PostgreSQL, scoped by tenant and user. The client sends only the chat ID and the new message.
- **AK-Core:** `GAP` (0 hits for "conversations"). Add entities to K29: `ai_threads`, `ai_messages`, `ai_tool_calls`, `ai_approvals`, `ai_runs`.
- **Source:** S11 (AI SDK docs via Context7: request body carries `id` and the last message). **VERIFIED** (entity names are a proposal)

#### RD-PAA-047 — Context bloat in long conversations
- **Problem:** History and old tool results grow until the window is full.
- **Why it matters:** Cost per turn rises linearly, quality falls, and the request eventually fails.
- **Remedy:** A token budget for history with a sliding window; clear old tool results first (API-side `clear_tool_uses` strategy); summarise (compaction) beyond a threshold. Mastra's default drops the oldest messages down to 75% of the budget.
- **AK-Core:** `GAP`. Per-assistant settings: `historyTokenBudget`, `toolResultRetention`, `compactionThreshold`.
- **Source:** S30, S16 (docs via Context7). **VERIFIED**

#### RD-PAA-048 — Long-term memory added without scope, consent or deletion
- **Problem:** The assistant remembers facts across sessions with no model of who owns them.
- **Why it matters:** Wrong or injected "memories" persist; personal data spreads into a store outside the privacy tooling.
- **Remedy:** Separate layers: thread history; a small structured profile ("working memory") per user; optional recall across past threads. Every memory is scoped to tenant and user, visible and deletable by the user, covered by retention and the privacy centre. Off by default for customer-facing assistants.
- **AK-Core:** `GAP`. Connect to K17 Privacy Center (export and erase include AI memory). Owner question Q5.
- **Source:** S16 (memory layers and scopes, docs via Context7); the policy is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAA-049 — Secrets and stale code inside a saved run
- **Problem:** A paused run (waiting for approval) is serialised with its context object and resumed later.
- **Why it matters:** The OpenAI docs warn that serialised state includes the app context, so secrets placed there are persisted; and a resume needs the same agent graph, with older snapshots failing closed.
- **Remedy:** Keep only IDs in run context, never tokens. Store run state server-side. Record the assistant version in the run; on resume with a different version, either load the old version or cancel cleanly with a message.
- **AK-Core:** `GAP`. `ai_runs` stores `assistant_release_id`; resume path handles version mismatch.
- **Source:** S8 (docs via Context7). **VERIFIED**

#### RD-PAA-050 — Volatile content at the front of the prompt
- **Problem:** The current time, the user's name or per-request data is placed in the system prompt.
- **Why it matters:** Everything after the first changed byte is a cache miss (RD-PAA-069).
- **Remedy:** Order: tools → stable system prompt → stable knowledge → conversation → volatile context at the end. Per-request facts go in the latest message or come from a tool.
- **AK-Core:** `PARTIAL`. Part 24 already tells engineering agents to keep stable prefixes (line 2551). Apply the same rule to K29 prompts and test it.
- **Source:** S27 (pricing opened); ordering recalled from the same docs. **PARTIALLY_VERIFIED**

### H. Multi-tenancy and authorization of agent actions

#### RD-PAA-051 — The assistant runs as a privileged service account
- **Problem:** Tools execute with one powerful credential regardless of who is asking.
- **Why it matters:** Any user can make the assistant do or reveal what they cannot. Identity vendors summarise it as "agents are not users" and "do not let the agent become the user".
- **Remedy:** Every tool call runs under the asking user's principal and passes the same permission guard as the API. The agent has no rights of its own.
- **AK-Core:** `PARTIAL`. The registry declares a permission per tool; state that the check uses the end user's principal (K05), never a service role.
- **Source:** S41 (titles only). **PARTIALLY_VERIFIED**

#### RD-PAA-052 — Tenant or user ID accepted as a tool argument
- **Problem:** The tool schema has `tenant_id` or `user_id` fields that the model fills.
- **Why it matters:** The model can be talked into passing another ID.
- **Remedy:** Identity comes from the server-side request context, never from model output. Frameworks support this: `contextSchema`/`toolsContext` and `runtimeContext` in AI SDK 7, `RequestContext` in Mastra.
- **AK-Core:** `GAP`. Lint rule on tool schemas: no parameter named or typed as tenant or acting-user identity.
- **Source:** S10 (opened), S16 (docs via Context7). **VERIFIED**

#### RD-PAA-053 — All tools shown to every user
- **Problem:** The model sees tools the current user is not allowed to use.
- **Why it matters:** Wasted steps on refusals, and tool names and descriptions leak what exists.
- **Remedy:** Filter the tool list by the user's permissions before the model call, and enforce again at execution. Keep the list stable per role so the cache still works (RD-PAA-033).
- **AK-Core:** `GAP`. Registry resolves tools per role set; cache key includes the role set.
- **Source:** own synthesis. **UNVERIFIED**

#### RD-PAA-054 — Shared stores and caches without tenant scope
- **Problem:** Conversations, memories, embeddings, response caches and traces are keyed without tenant, user and permission scope.
- **Why it matters:** One user receives an answer cached for another. Semantic caches are the worst case: "similar question" is not "same person with same rights".
- **Remedy:** Tenant ID on every AI table with row-level security. Response caching only for public, non-personalised content, exact-match, key = assistant version + tenant + permission scope + normalised question. No semantic cache for personalised answers.
- **AK-Core:** `PARTIAL`. K29 says "response caching where safe" without defining safe. Define it as above.
- **Source:** own synthesis; MCP `cacheScope` shows the same public/private split (S17, opened). **UNVERIFIED**

#### RD-PAA-055 — Calling other systems for the user with a shared key
- **Problem:** A tool calls a third-party API with the product's own API key although the action is for one user.
- **Why it matters:** The downstream system cannot apply that user's rights or attribute the action.
- **Remedy:** Delegated, short-lived, scoped tokens per user (token exchange / on-behalf-of flows). Store no long-lived user tokens in agent state.
- **AK-Core:** `GAP` (0 hits for token exchange). Add to the integration pattern for packs that act on user accounts elsewhere.
- **Source:** S41 (titles only). **PARTIALLY_VERIFIED**

#### RD-PAA-056 — Background runs with unclear authority
- **Problem:** A run started by a user continues in a worker hours later, or a scheduled agent runs with nobody attached.
- **Why it matters:** The user may have lost access meanwhile; scheduled agents tend to get a broad service role.
- **Remedy:** Persist the initiating user and granted scopes with the job. Re-check permission at execution time of every tool. Scheduled agents get a named, minimal, audited service principal and no write tools without a human approval step.
- **AK-Core:** `GAP`. Rule for K14 agent jobs: "authority is re-evaluated at execution, not at enqueue".
- **Source:** own synthesis. **UNVERIFIED**

### I. Streaming and long-running jobs

#### RD-PAA-057 — Streaming plain text instead of typed events
- **Problem:** The endpoint streams raw text; tool activity, approvals and errors have no representation.
- **Why it matters:** The UI cannot show steps, ask for confirmation or recover from an error mid-stream. A team reports that hiding steps and failed tool calls made users distrust the agent.
- **Remedy:** Server-Sent Events with a typed, versioned event protocol: `text-delta`, `tool-call`, `tool-result`, `approval-request`, `citation`, `error`, `done`, plus a heartbeat. Disable proxy buffering for the route. Define the events as Zod contracts shared by web and mobile.
- **AK-Core:** `PARTIAL`. K29 says "streaming"; K15 has realtime. Add the event contract and a Caddy rule for unbuffered streaming routes.
- **Source:** S31 item 36 (opened); protocol is own synthesis in line with the AI SDK UI message stream (S11). **PARTIALLY_VERIFIED**

#### RD-PAA-058 — Generation tied to the HTTP connection
- **Problem:** A page reload, tab switch or mobile network change kills the answer.
- **Why it matters:** Lost answers, repeated requests, double cost, and double writes when the user retries.
- **Remedy:** Decouple generation from the connection: the run writes events to a Valkey stream; the client reconnects with the chat ID and replays from its last event; the server returns 204 when no run is active. A closed connection does not cancel; only an explicit Stop does (abort signal through to the model call and tools).
- **AK-Core:** `GAP` (no hit for resumable streams). Add to K29 using Valkey, which the stack already has.
- **Source:** S11 (AI SDK resume-stream docs via Context7); S40 (titles only). **VERIFIED** (Valkey mapping is own design)

#### RD-PAA-059 — Long agent tasks run inside the request
- **Problem:** A multi-minute task runs in the API process.
- **Why it matters:** Deploys and timeouts kill it; nothing is resumable.
- **Remedy:** One BullMQ job per run with a stable job ID; checkpoint to PostgreSQL after every step; progress published to the stream of RD-PAA-058; maximum duration and step count per run. Rule from vendor guidance: keep agent state outside the execution environment so losing it does not lose the run. SDK alternatives exist (`WorkflowAgent`, LangGraph checkpointers, Mastra workflows, OpenAI snapshot/rehydrate).
- **AK-Core:** `GAP`. Define the agent-run job type on K14. Owner question Q11.
- **Source:** S6, S10 (opened), S14, S16 (docs). **VERIFIED** (BullMQ design is own synthesis)

#### RD-PAA-060 — Missing timeouts at one or more levels
- **Problem:** Only a total request timeout exists, or none.
- **Why it matters:** A stalled stream or a hung tool holds a worker and the user indefinitely.
- **Remedy:** Four timeouts: total run, per step, per chunk (stream stall), per tool. AI SDK 7 exposes exactly these (`totalMs`, `stepMs`, `chunkMs`, `toolMs`). Proposal for interactive chat: total 120 s, step 60 s, chunk 15 s, tool 20 s; tune per project.
- **AK-Core:** `GAP`. Four timeout settings per assistant with template defaults.
- **Source:** S10 (opened). **VERIFIED** (values are a proposal)

#### RD-PAA-061 — No concurrency limits or backpressure
- **Problem:** Each user or tenant can start unlimited simultaneous runs; provider rate limits are hit and everyone fails.
- **Why it matters:** One tenant's burst degrades all tenants; retries amplify the load.
- **Remedy:** Limits on concurrent runs per user and per tenant; a fair queue for background runs; honour provider `retry-after`; shed load with a clear "busy" state.
- **AK-Core:** `PARTIAL`. K18 has rate limits per IP, user and route class; add concurrency limits and a provider-quota view to K29.
- **Source:** own knowledge. **UNVERIFIED**

#### RD-PAA-062 — Approvals that must be answered while a process waits
- **Problem:** The run blocks in memory until the user confirms.
- **Why it matters:** Approvals can take hours (a manager, a second person); the process will not live that long.
- **Remedy:** Suspend: persist run state, release the worker, resume on the approval event. The OpenAI docs describe the flow as "interruptible for longer periods of time without keeping your server running". Approvals expire.
- **AK-Core:** `GAP`. `ai_approvals` with status, expiry and approver; resume through a K14 job. Fits the optional maker-checker pack.
- **Source:** S8 (docs via Context7). **VERIFIED**

### J. Model abstraction, fallback and versioning

#### RD-PAA-063 — Model abstraction that hides capability differences
- **Problem:** A "provider-agnostic" interface assumes all models support the same features.
- **Why it matters:** Strict tool schemas, structured output, caching, context size and reasoning controls differ; the lowest common denominator wastes the better model.
- **Remedy:** A capability matrix per configured model (tool use, strict schemas, structured output, caching, context size, vision). Task classes map to models through the matrix; unsupported combinations fail at configuration time.
- **AK-Core:** `PARTIAL`. Routing per task class exists (`cheap | standard | premium`). Add the capability matrix and a config-time check.
- **Source:** own synthesis; S10 shows per-provider options such as `reasoning` (opened). **UNVERIFIED**

#### RD-PAA-064 — A fallback that is configured but never tested
- **Problem:** A secondary provider is listed for failover; nobody has run the assistant on it.
- **Why it matters:** Prompts and tool schemas behave differently across model families. Practitioner posts from 2026 report fallbacks failing during real provider outages: untested prompts, no quota on the secondary, everyone failing over at once.
- **Remedy:** A fallback counts only if the eval set passes on it. Circuit breaker with health probe. Keep some quota warm on the secondary. Define a degraded mode (retrieval-only answers, or handoff to a human) for when no model is healthy.
- **AK-Core:** `PARTIAL`. Graceful degradation names "AI assistant hands over to a human" (line 1344). Add "fallback must pass evals" and the breaker. Owner question Q8.
- **Source:** S39 (titles only). **PARTIALLY_VERIFIED**

#### RD-PAA-065 — A third-party LLM proxy as a single point of compromise
- **Problem:** All model traffic and all provider keys go through one external proxy or gateway library.
- **Why it matters:** Several 2026 articles discuss a supply-chain compromise of a popular LLM proxy. A gateway holds every key and sees every prompt.
- **Remedy:** Prefer an in-process abstraction with first-party provider SDKs. If a proxy is used: pin by digest, isolate its network, scope keys per environment, rotate on any advisory.
- **AK-Core:** `PARTIAL`. K29's gateway is an in-product module, which is the safer shape. State explicitly that no external proxy is in the default path. Owner question Q12.
- **Source:** S38 (titles only; details not verified). **PARTIALLY_VERIFIED**

#### RD-PAA-066 — Prompt, tools, model and retrieval settings versioned separately
- **Problem:** The prompt is versioned, but the tool schemas, model ID and retrieval configuration change independently.
- **Why it matters:** Behaviour cannot be reproduced or rolled back; a regression has no single cause to revert.
- **Remedy:** An "assistant release": one immutable record of prompt version + tool schema versions + model ID + retrieval config + limits. Every trace and run stores the release ID. Roll out by percentage or by tenant; roll back by switching the active release.
- **AK-Core:** `PARTIAL`. Prompt registry and "switchable without deploy" exist. Add the release object and use K07 flags for staged rollout.
- **Source:** own synthesis. **UNVERIFIED**

#### RD-PAA-067 — Model aliases instead of pinned model IDs
- **Problem:** Configuration points to a floating alias, or a model is retired with short notice.
- **Why it matters:** Behaviour changes without a deploy; model upgrades have forced whole redesigns in practice.
- **Remedy:** Pin exact model IDs. Keep a deprecation calendar. Upgrade through the same eval gate as a prompt change.
- **AK-Core:** `PARTIAL`. Rule 5 "pin everything" should name model IDs explicitly.
- **Source:** S31 item 15 (opened); pinning practice is own knowledge. **PARTIALLY_VERIFIED**

#### RD-PAA-068 — New release applied to conversations already in progress
- **Problem:** A conversation starts on release N and continues on N+1 with different tools.
- **Why it matters:** History references tools that no longer exist; pending approvals point to old schemas; the cache is cold.
- **Remedy:** Pin a thread to its release for a bounded time (proposal: until 24 h idle), then start the next turn on the active release with a compacted history.
- **AK-Core:** `GAP`. `ai_threads.assistant_release_id` plus a migration rule.
- **Source:** S8 (resume requires the same agent graph; docs via Context7); the pinning rule is own synthesis. **PARTIALLY_VERIFIED**

### K. Cost, caching and latency

#### RD-PAA-069 — Prompt caching not designed in
- **Fact:** On the Claude API a 5-minute cache write costs 1.25× base input, a 1-hour write 2×, and a cache read 0.1× on most models. Automatic caching defaults to five minutes.
- **Why it matters:** Tools + system prompt + history are resent on every step; with a stable prefix most of that is billed at a tenth, and latency drops.
- **Remedy:** Stable prefix (RD-PAA-050), deterministic tool order (RD-PAA-033), a cache breakpoint after the stable part. Record cache-read and cache-write tokens per request and alert when the hit ratio falls.
- **AK-Core:** `GAP` for K29 (the only hit is for engineering agents). Add cache metrics and a "cache hit ratio" check to the K29 dashboard.
- **Source:** S27 (Claude docs via Context7). **VERIFIED**

#### RD-PAA-070 — Budgets that alert but do not stop
- **Problem:** Spending limits exist as dashboards and e-mails.
- **Why it matters:** A widely retold case: two agents in a four-agent pipeline looped requests to each other for about eleven days; the bill reached about $47,000; alerts fired and nobody acted. The stated root causes were no per-agent budget cap and no way to end the session before the next API call. (Read in a vendor's retelling; original not opened.)
- **Remedy:** Enforcement in the request path, checked before every model call, at three levels: per run, per user per day, per tenant per month. On breach: stop the run, tell the user, offer handoff.
- **AK-Core:** `PARTIAL`. K29 has daily and monthly caps per feature and tenant with a hard stop. Add per-run and per-user caps and state that the check runs before each call. Owner question Q9.
- **Source:** S32 (opened; secondary, vendor page). **PARTIALLY_VERIFIED**

#### RD-PAA-071 — No loop guards
- **Problem:** The loop has no step cap, or only the framework default.
- **Why it matters:** Runaway loops are the common cause of overnight bills in practitioner reports. The AI SDK default stop condition is 20 steps, which is high for a support chat.
- **Remedy:** Explicit step cap per assistant (proposal: 8 for chat, higher by ADR for background runs); detect the same tool called with the same arguments repeatedly; detect no progress; wall-clock cap (RD-PAA-060).
- **AK-Core:** `GAP` (0 hits for step cap). Add `maxSteps` and a repeated-call detector to the runtime.
- **Source:** S11 (AI SDK source/docs via Context7: default `isStepCount(20)`); S33 (titles only). **VERIFIED** for the default; proposal otherwise

#### RD-PAA-072 — A public chat widget is a free model proxy
- **Problem:** An unauthenticated chat endpoint can be scripted.
- **Why it matters:** Abuse spends the tenant's budget and can exhaust provider quota for real users.
- **Remedy:** Rate limits per IP, device and session; bot challenge before the first message; small per-session token budget; retrieval-only mode for anonymous visitors; short maximum input length.
- **AK-Core:** `PARTIAL`. K18 has rate limiting and abuse protection; add an "anonymous assistant" profile with these defaults. Owner question Q13.
- **Source:** own knowledge. **UNVERIFIED**

#### RD-PAA-073 — One model for everything
- **Problem:** Titles, routing, summaries and hard reasoning all use the premium model.
- **Why it matters:** Most calls in an assistant are small jobs. One team halved the cost of a summarisation job by moving it to a smaller model on a flexible (slower, cheaper) tier.
- **Remedy:** Task classes with different models; batch or flexible tiers for offline work (summaries, indexing, evals); premium only where evals show a gain.
- **AK-Core:** `COVERED` (routing per task class). Add an `offline` class for batch-priced work.
- **Source:** S31 item 25 (opened). **VERIFIED**

#### RD-PAA-074 — No latency budget
- **Problem:** Nobody decided how long the first token or the full answer may take.
- **Why it matters:** Each added stage (rerank, tool search, router, guard model) looks cheap alone; together they make the assistant feel broken.
- **Remedy:** Budget per assistant and measure it: time to first output, output tokens per second, total time, steps. AI SDK 7 reports `timeToFirstOutputMs` and `outputTokensPerSecond`. Proposal for interactive chat: first visible output p95 under 2 s (show progress events earlier), simple answer p95 under 10 s.
- **AK-Core:** `PARTIAL`. "Cost and latency per request recorded as metrics" exists; add targets (NFR) and time-to-first-output.
- **Source:** S10 (opened); S29 (tool search adds a turn). **VERIFIED** (targets are a proposal)

#### RD-PAA-075 — Cost is known per month, not per conversation
- **Problem:** Only the provider invoice shows spending.
- **Why it matters:** Pricing, plan limits and "is this feature worth it" cannot be answered. One team knows its figure exactly: $6.67 per run of one agent.
- **Remedy:** Record per request: input, output, cache-read and cache-write tokens, model, tenant, user, feature, assistant release, computed cost. Report cost per conversation and per resolved task.
- **AK-Core:** `PARTIAL`. Cost per request is recorded; add attribution dimensions and the two unit metrics.
- **Source:** S31 item 25 (opened). **VERIFIED**

#### RD-PAA-076 — Launching without checking provider quota
- **Problem:** The account's rate limits (requests and tokens per minute) are far below launch traffic.
- **Why it matters:** The assistant fails for most users on day one although the code is correct.
- **Remedy:** Capacity estimate before launch (peak conversations × steps × tokens); request quota increases early; load test against a mock model with realistic latency, not against the live provider.
- **AK-Core:** `GAP`. Add to the release checklist for projects with K29 enabled.
- **Source:** own knowledge. **UNVERIFIED**

### L. Structured outputs, handoff, audit and tracing

#### RD-PAA-077 — Parsing free text for machine-consumed results
- **Problem:** Code extracts JSON from prose with regular expressions, or trusts unvalidated JSON.
- **Why it matters:** Occasional malformed output becomes a production error.
- **Remedy:** Schema-constrained output (`output_config.format` with a JSON schema on the Claude API) and `strict: true` tools, both with `additionalProperties: false`. Still validate with Zod on receipt, and handle refusal and truncated responses as explicit states.
- **AK-Core:** `GAP`. Rule: any model output consumed by code uses a schema from the same Zod contracts.
- **Source:** S28 (Claude docs via Context7). **VERIFIED**

#### RD-PAA-078 — Handoff to a human as an afterthought
- **Problem:** The only path to a person is the user typing "agent".
- **Why it matters:** Users get stuck in loops; staff receive tickets without context.
- **Remedy:** Handoff is a tool and a system trigger. Triggers: user request, repeated failure, step or budget cap reached, sensitive category, no model healthy. The ticket carries a summary, the transcript link, what was tried and the user's goal. The conversation shows the handoff state.
- **AK-Core:** `PARTIAL`. "Human handover to K22" exists. Add the trigger list and the handoff payload schema.
- **Source:** S7 (recalled: human intervention on failure thresholds and high-risk actions). **PARTIALLY_VERIFIED**

#### RD-PAA-079 — No audit trail of what the agent did
- **Problem:** Conversation logs exist, but tool executions are not recorded as actions.
- **Why it matters:** "Who changed this order?" cannot be answered; disputes and incidents cannot be reconstructed.
- **Remedy:** Append-only record per tool execution: acting user, "via assistant" marker, assistant release, tool, argument hash (and redacted arguments), approval record, result status, trace ID. Written through the normal audit module.
- **AK-Core:** `PARTIAL`. K13 Audit Log exists; no hit links it to agent actions. Add an `actor_channel = assistant` dimension and the fields above.
- **Source:** own synthesis. **UNVERIFIED**

#### RD-PAA-080 — Tracing added late, or with full prompt content and no policy
- **Problem:** No per-step traces, or traces that store complete prompts with personal data indefinitely.
- **Why it matters:** Without traces, failures cannot be diagnosed ("trace from day one" is a stated lesson). With unfiltered traces, the trace store becomes the largest pile of personal data in the system.
- **Remedy:** OpenTelemetry spans per run, model call and tool call, following the GenAI semantic conventions (reported as still not stable in 2026, so pin the version). Propagate trace context into tools and MCP (`traceparent` in `_meta`). Content capture is configurable: off, redacted or full, with retention.
- **AK-Core:** `PARTIAL`. OpenTelemetry is in the stack (line 2183) and K29 keeps "full conversation logs with retention policy". Add span structure and a content-capture setting.
- **Source:** S31 item 22, S10, S17 (opened); S37 (titles only). **PARTIALLY_VERIFIED**

### M. Deterministic testing

#### RD-PAA-081 — No deterministic base layer of tests
- **Problem:** The only tests call a live model.
- **Why it matters:** Slow, costly and flaky; ordinary bugs (retry logic, step caps, schema validation) hide behind model noise.
- **Remedy:** Base layer with a mock model provider returning canned responses: loop limits, retries, tool schema validation, approval flow, budget stop, timeouts. As one engineering team puts it, this layer answers "did we write correct software?".
- **AK-Core:** `GAP`. Ship a `FakeModelProvider` in the K29 test kit and require these tests for every assistant.
- **Source:** S34 (2026-01-12, opened). **VERIFIED**

#### RD-PAA-082 — No record-and-replay layer
- **Problem:** Integration behaviour is tested live or not at all.
- **Why it matters:** Real model and tool interactions cannot be reproduced when a bug appears.
- **Remedy:** Record real model responses keyed by a hash of the input messages, and real tool sessions; replay them in CI. Assert the sequence of tool calls and arguments, not the exact wording.
- **AK-Core:** `GAP`. Add a recording provider and a `recordings/` convention; refresh recordings on prompt, tool or model change.
- **Source:** S34 (opened); S35, S36 (titles only). **VERIFIED**

#### RD-PAA-083 — Live model calls on every pull request
- **Problem:** The full eval suite runs live in CI for each change.
- **Why it matters:** The cited team states they do not run live LLM tests in CI: "too expensive, too slow, and too flaky".
- **Remedy:** Every PR: deterministic and replay layers. Live evals: when prompt, tool description, model or retrieval config changes, and on a schedule. Note: K29 already scopes its eval run to "prompt/model changes"; keep that scope and add tool and retrieval changes to it.
- **AK-Core:** `PARTIAL`. Clarify the trigger list. Owner question Q10.
- **Source:** S34 (opened). **VERIFIED**

#### RD-PAA-084 — Pass/fail thinking for probabilistic behaviour
- **Problem:** One live run decides whether a change is good.
- **Why it matters:** "Regression does not mean 'the output changed'. It means 'success rates dropped.'"
- **Remedy:** Run each live eval case several times and compare success rates with a threshold. For judged rubrics, three judge runs with majority and a tie-breaker. Build eval cases from real failed traces; start small. Hold out a test set so prompts are not over-fitted.
- **AK-Core:** `PARTIAL`. Golden sets exist; add repeat count, threshold and "evals from traces" to the harness spec.
- **Source:** S34, S31 item 34, S2 (opened). **VERIFIED**

#### RD-PAA-085 — Tools are not tested as contracts
- **Problem:** Tools are exercised only through the model.
- **Why it matters:** Schema drift, missing permission checks and duplicate writes are found in production.
- **Remedy:** Per tool, without a model: schema snapshot test; permission negative tests (other user, other tenant, missing role); idempotency test (same key twice → one effect); result-size test; error-envelope test.
- **AK-Core:** `PARTIAL`. ACC-11 covers cross-user retrieval. Generate the five contract tests for every registered tool.
- **Source:** own synthesis. **UNVERIFIED**

### N. Operational mistakes

#### RD-PAA-086 — No kill switch or per-tenant control for the assistant
- **Problem:** The assistant can only be turned off by a deploy, and all tenants share one configuration.
- **Why it matters:** During an incident (cost spike, bad release, provider outage) minutes matter; tenants differ in allowed tools and budgets.
- **Remedy:** Flags for: whole assistant, each write tool, each knowledge source. Per-tenant settings: enabled tools, model tier, budgets, sources. A "read-only mode" switch that disables all write tools at once.
- **AK-Core:** `PARTIAL`. P11 demands a kill switch per feature (K07). List the K29 switches explicitly and add read-only mode.
- **Source:** own synthesis. **UNVERIFIED**

#### RD-PAA-087 — Model calls or provider keys in the client
- **Problem:** The web or mobile app calls the model provider directly, or agent logic lives in the frontend.
- **Why it matters:** Keys leak, budgets and permissions cannot be enforced, and tools would have to trust the client.
- **Remedy:** All model traffic goes through the backend gateway. The client receives only the typed event stream (RD-PAA-057). Secret scanning in CI checks built bundles for provider key patterns.
- **AK-Core:** `PARTIAL`. Rule 6 (secrets) covers the principle; add the bundle check for K29-enabled apps.
- **Source:** own knowledge. **UNVERIFIED**

---

## 3. Top 10 takeaways for AK-Core

1. **Add a decision ladder (L0–L5) to PRD/SRS templates**: most "AI features" should be a single call or retrieval Q&A, and anything above one agent needs an ADR (001, 002).
2. **Keep the default shape boring**: one agent, a small tool registry, a hard step cap, state in PostgreSQL, runtime behind a port (005, 006, 018, 071).
3. **Tools are thin adapters over existing use cases** and run under the asking user's principal; identity never comes from model output (011, 051, 052).
4. **Every write tool is idempotent and two-phase** (preview → server-side approval bound to arguments → commit); MCP 2026-07-28 and replay engines make duplicates certain otherwise (026, 027, 031).
5. **Enforce cost in the request path at three levels** (run, user/day, tenant/month) plus loop guards and four timeouts; alerts alone did not stop a reported $47k loop (060, 070, 071).
6. **K29 lacks a conversation and run data model**: add threads, messages, tool calls, approvals, runs and the "assistant release" object (046, 049, 066, 068).
7. **Decouple generation from the HTTP connection**: typed SSE events, resumable through Valkey, long runs as K14 jobs with checkpoints (057, 058, 059, 062).
8. **Retrieval needs engineering beyond "pgvector"**: hybrid search, small-tenant recall with filtered ANN, event-driven indexing including permission changes, embedding migrations, retrieval-only evals (037, 038, 041, 042, 043).
9. **Design for prompt caching from the start**: stable prefix, deterministic tool order, cache metrics; reads cost about a tenth of base input on the Claude API (033, 050, 069).
10. **Test in four layers**: mock-model tests and record/replay on every PR, live evals with success-rate thresholds only on prompt, tool, model or retrieval changes (081–085).

---

## 4. Owner questions

Each question lists the recommended option first.

**Q1. Which agent runtime does K29 use by default?**
- A. **(Recommended)** Vercel AI SDK 7.x behind a K29 port. *Reason: TypeScript, provider-agnostic, already has approvals, four-level timeouts and OpenTelemetry; fits NestJS and Zod.*
- B. Own thin loop directly on the provider SDKs (fewest dependencies, more code to own).
- C. Mastra (most built-ins: memory, workflows; largest framework surface).
- D. LangGraph.js (strongest for graph workflows; heavier concepts).

**Q2. What is the default assistant architecture in the kernel?**
- A. **(Recommended)** Single agent + tool registry + step cap; router or multi-agent only by ADR. *Reason: easiest to trace, test and cost; teams that started with graphs and subagents removed them.*
- B. Router plus specialists by default.
- C. Workflow graphs by default.

**Q3. What does the kernel assistant do at its first release level?**
- A. **(Recommended)** Retrieval Q&A with checked citations, read-only tools and human handoff; write tools as an opt-in per project. *Reason: delivers most of the value with the smallest risk surface.*
- B. Read and write tools from the first release.
- C. Retrieval Q&A only, no tools.

**Q4. How strict is confirmation for write tools?**
- A. **(Recommended)** Always confirm money and destructive actions; other writes confirm by default, and a project may exempt low-risk reversible writes with undo by ADR. *Reason: confirming every small action trains users to click "yes" without reading.*
- B. Every write always confirms, no exceptions (current K29 text).
- C. Confirm only money and destructive actions.

**Q5. Long-term memory across conversations?**
- A. **(Recommended)** Off by default; opt-in per project, visible and deletable by the user, included in privacy export and erase. *Reason: memory adds privacy duties and a poisoning surface that most assistants do not need.*
- B. On by default for signed-in users.
- C. Not offered in the kernel at all.

**Q6. Where do vectors live?**
- A. **(Recommended)** pgvector in the main PostgreSQL until measured limits; move by ADR. *Reason: one database keeps permission filters, transactions and backups in one place.*
- B. A separate PostgreSQL instance for vectors from the start.
- C. A dedicated vector database from the start.

**Q7. What is the role of MCP in products?**
- A. **(Recommended)** One tool registry, two transports: in-process for the product's own assistant, MCP server as an optional pack for external agents. *Reason: no duplicate tool code and no network hop for the built-in assistant.*
- B. MCP is the canonical interface for everything, including the built-in assistant.
- C. No MCP server in products.

**Q8. Provider fallback policy?**
- A. **(Recommended)** One primary provider plus one secondary that must pass the eval set, for critical assistant paths; otherwise degrade to retrieval-only or human handoff. *Reason: an untested fallback fails exactly when it is needed.*
- B. Single provider; degrade only.
- C. Full parity across two or more providers for every feature.

**Q9. Budget limits enforced by default?**
- A. **(Recommended)** Hard caps at three levels: per run, per user per day, per tenant per month, checked before every model call; template defaults, overridable per project. *Reason: tenant-level caps alone let one loop or one user consume the whole month.*
- B. Tenant and feature caps only (current K29 text).
- C. Alerts only, no hard stop.

**Q10. When do live-model evals run?**
- A. **(Recommended)** Mock and replay tests on every PR; live evals on prompt, tool, model or retrieval changes and nightly. *Reason: live calls on every PR are slow, costly and flaky.*
- B. Live evals on every PR.
- C. Live evals manually before each release.

**Q11. How are long-running agent tasks executed?**
- A. **(Recommended)** BullMQ jobs with PostgreSQL checkpoints, on the existing stack. *Reason: no new infrastructure; same operations and monitoring as other jobs.*
- B. Add a durable-workflow engine or an SDK workflow package.
- C. No long-running agent tasks in the kernel.

**Q12. Model gateway form?**
- A. **(Recommended)** In-process abstraction inside K29 with first-party provider SDKs; no external proxy. *Reason: a proxy holds all keys and sees all prompts, and one was reported compromised in 2026.*
- B. Self-hosted proxy service.
- C. Hosted vendor gateway.

**Q13. May anonymous visitors use the assistant?**
- A. **(Recommended)** Yes, but only retrieval-only answers with a bot challenge, strict rate limits and a small session budget. *Reason: keeps pre-sales value while stopping abuse of the model budget.*
- B. Signed-in users only.
- C. Fully open, same as signed-in.

**Q14. Claude Agent SDK and hosted agent runtimes in products?**
- A. **(Recommended)** Not in the default kernel; allowed by ADR for sandboxed staff or back-office tasks. *Reason: it runs a coding-agent binary with file and command tools, which is heavy for multi-tenant chat.*
- B. Include as a second supported runtime.
- C. Never in products.

---

## 5. Source list

Opened with WebFetch (8):

- S2 — Anthropic, "Writing effective tools for agents", 2025-09-11. https://anthropic.com/engineering/writing-tools-for-agents
- S5 — Claude Code Docs, "Agent SDK overview". https://code.claude.com/docs/en/agent-sdk/overview.md
- S6 — OpenAI, "The next evolution of the Agents SDK", 2026-04-15. https://openai.com/index/the-next-evolution-of-the-agents-sdk/
- S10 — Vercel, "AI SDK 7", 2026-06-25. https://vercel.com/blog/ai-sdk-7
- S17 — Model Context Protocol, specification 2026-07-28, changelog. https://modelcontextprotocol.io/specification/2026-07-28/changelog.md
- S31 — PostHog, "38 things we've learned about building AI products", 2026-10-12. https://posthog.com/newsletter/building-ai-products.md
- S32 — Waxell (vendor page on dev.to), "The $47,000 agent loop: why token budget alerts aren't budget enforcement", undated. https://dev.to/waxell/the-47000-agent-loop-why-token-budget-alerts-arent-budget-enforcement-389i
- S34 — Block Engineering, "Testing pyramid for AI agents", 2026-01-12. https://engineering.block.xyz/blog/testing-pyramid-for-ai-agents

Official documentation read through the Context7 index:

- S8 — OpenAI Agents SDK (TypeScript), human-in-the-loop. https://openai.github.io/openai-agents-js/guides/human-in-the-loop/
- S9 — OpenAI Agents SDK (TypeScript), guardrails and MCP. https://openai.github.io/openai-agents-js/guides/guardrails/ · https://openai.github.io/openai-agents-js/guides/mcp/
- S11 — Vercel AI SDK docs, resume streams and building agents. https://github.com/vercel/ai/blob/main/content/docs/04-ai-sdk-ui/03-chatbot-resume-streams.mdx · https://github.com/vercel/ai/blob/main/content/docs/03-agents/02-building-agents.mdx
- S14 — LangGraph (JavaScript), functional API and interrupts. https://docs.langchain.com/oss/javascript/langgraph/functional-api · https://docs.langchain.com/oss/javascript/langgraph/interrupts
- S16 — Mastra docs. https://mastra.ai/docs/agents/human-in-the-loop · https://mastra.ai/docs/guides/context-engineering · https://mastra.ai/docs/memory/observational-memory · https://mastra.ai/reference/memory/memory-class
- S20 — pgvector README and configuration. https://github.com/pgvector/pgvector
- S27 — Claude Platform, prompt caching and pricing. https://platform.claude.com/docs/en/build-with-claude/prompt-caching · https://platform.claude.com/docs/en/about-claude/pricing
- S28 — Claude Platform, structured outputs. https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- S29 — Claude Platform, tool search tool and managing tool context. https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool · https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context
- S30 — Claude Platform, context editing. https://platform.claude.com/docs/en/build-with-claude/context-editing

Seen in search results only (title and URL; not opened):

- S1 — Anthropic, "Building effective agents", Dec 2024. https://www.anthropic.com/engineering/building-effective-agents
- S3 — Anthropic, "Effective context engineering for AI agents". https://anthropic.com/engineering/effective-context-engineering-for-ai-agents
- S4 — Anthropic, "Code execution with MCP". https://www.anthropic.com/engineering/code-execution-with-mcp
- S7 — OpenAI, "A practical guide to building agents" (PDF). https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf
- S12 — Vercel, "AI SDK 7.1". https://vercel.com/blog/ai-sdk-7-1
- S13 — Developers Digest, "What's New in Vercel AI SDK 7 (October 2026)". https://www.developersdigest.tech/blog/vercel-ai-sdk-whats-new-2026
- S15 — LangChain, "LangChain and LangGraph Agent Frameworks Reach v1.0 Milestones". https://blog.langchain.com/langchain-langgraph-1dot0
- S18 — Claude blog, "Bringing MCP 2026-07-28 to Claude". https://claude.com/fr/blog/bringing-mcp-2026-07-28-to-claude
- S19 — WorkOS, MCP stateless spec 2026-07-28. https://workos.com/blog/mcp-stateless-spec-2026-07-28
- S21 — Neon, hybrid search in Postgres with BM25, vectors and RRF. https://neon.com/guides/hybrid-search-postgres-bm25-vector-rrf
- S22 — Crunchy Data, "Hybrid Search Patterns with Postgres and pgvector". https://www.crunchydata.com/blog/hybrid-vector-search
- S23 — ClickHouse, "How to scale vector search in Postgres (pgvector) for RAG and AI agents". https://clickhouse.com/resources/engineering/scale-vector-search-postgres
- S24 — Canonical, "Hybrid search and reranking: a deeper look at RAG". https://canonical.com/blog/hybrid-search-and-reranking-a-deeper-look-at-rag
- S25 — Oracle Developers, "How to detect RAG index drift: deleted docs, stale chunks and duplicate embeddings". https://blogs.oracle.com/developers/how-to-detect-rag-index-drift-deleted-docs-stale-chunks-and-duplicate-embeddings
- S26 — dev.to, "Why your RAG accuracy problem is probably stale data (2026)". https://dev.to/promptcloud_services/why-your-rag-accuracy-problem-is-probably-stale-data-2026-4b7b
- S33 — dev.to practitioner reports of runaway agent cost. https://dev.to/magicrails/i-let-my-ai-agent-run-overnight-it-cost-437-dd7 · https://dev.to/nerudek/400-million-tokens-burned-overnight-5bbg · https://dev.to/gabrielanhaia/an-ai-agent-burned-4200-in-63-hours-three-guardrails-that-catch-it-1jpk
- S35 — Docker, "Deterministic AI Testing with Session Recording in cagent". https://www.docker.com/blog/deterministic-ai-testing-with-session-recording-in-cagent/
- S36 — arXiv, "Chronicle: Cut-Point Replay for Regression Testing of LLM Agents". https://arxiv.org/pdf/2609.20625 · arXiv, "Testing What Agents Do: An Open Checklist of 110 Test Designs…". https://arxiv.org/pdf/2612.11767
- S37 — OpenTelemetry, "Semantic Conventions for GenAI agent and framework spans". https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans/index.md · dev.to, "OpenTelemetry's GenAI semantic conventions are not stable yet…". https://dev.to/azena-ai/opentelemetrys-genai-semantic-conventions-are-not-stable-yet-heres-what-actually-shipped-in-2026-3mke
- S38 — Articles on the 2026 LiteLLM supply-chain compromise. https://dev.to/deeptishuklatfy/your-ai-gateway-just-became-an-attack-vector-anatomy-of-the-litellm-supply-chain-compromise-1g7m · https://pub.towardsai.net/self-hosting-litellm-lessons-2026-1133fa37e16b
- S39 — Fallback failure reports. https://dev.to/gabrielanhaia/claude-went-down-twice-in-48-hours-last-week-if-you-noticed-your-fallback-failed-36je · https://dev.to/gad_ofir_076c468dd15d483b/your-llm-fallback-probably-isnt-a-fallback-34fk · https://www.ninetwothree.co/blog/llm-fallback-failure-modes
- S40 — Resumable streams. https://upstash.com/blog/resumable-llm-streams · https://tanstack.com/ai/latest/docs/resumable-streams/overview · https://ably.com/blog/ai-chat-stream-resumption
- S41 — Agent authorization and delegation. https://auth0.com/blog/ai-agents-are-not-users/ · https://aws.amazon.com/blogs/machine-learning/implement-on-behalf-of-token-exchange-for-multi-tenant-agents-with-amazon-bedrock-agentcore-gateway/ · https://aws.amazon.com/blogs/security/propagate-user-authorization-context-in-ai-agents-with-amazon-bedrock-agentcore/ · https://workos.com/blog/ai-agent-permissions-checklist · https://www.loginradius.com/blog/engineering/ai-agent-delegation-vs-impersonation
- S42 — Further practitioner reports, not used for claims; suggested for a follow-up read. https://www.elastic.co/fr/blog/building-ai-agents-elasticsearch-platform · https://www.metabase.com/blog/lessons-learned-building-ai-analytics-agents · https://contexthorizon.substack.com/p/unlearnings-from-building-grafana · https://blogs.cisco.com/ai/non-obvious-patterns-in-building-enterprise-ai-assistants
- S43 — Claude Agent SDK changelogs (version tags seen in URLs). https://raw.githubusercontent.com/anthropics/claude-agent-sdk-typescript/v0.3.273/CHANGELOG.md · https://raw.githubusercontent.com/anthropics/claude-agent-sdk-python/v0.2.153/CHANGELOG.md
- S44 — OpenAI Agents SDK for TypeScript on npm. https://www.npmjs.com/package/@openai/agents · https://cdn.jsdelivr.net/npm/@openai/agents@0.11.4/README.md
- S45 — Vercel AI SDK changelog on unpkg (version seen in URL). https://app.unpkg.com/ai@7.0.173/files/CHANGELOG.md
