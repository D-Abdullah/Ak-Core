# RD-R15 — In-product AI agent: security, safety, evaluation and incidents

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-PAS-`
- **Items:** 88

## 1. Header

### 1.1 Scope

An AI agent built **inside a website or product**: a customer-facing or staff-facing assistant that answers questions and can take actions through tools. This file covers the defender's and builder's side only:

- threat standards (OWASP LLM Top 10 2026, OWASP Agentic Top 10 2026);
- prompt injection and design-level defences;
- data leakage, tenancy and privacy;
- excessive agency, tools and MCP supply chain;
- cost abuse (denial of wallet);
- hallucination, brand and legal incidents;
- evaluation practice;
- guardrail products;
- observability;
- regulation at a market-neutral level;
- incident response, kill switches and degradation;
- launch readiness.

Out of scope: agent architecture (another agent covers it), chat UX (a third agent covers it), and the engineering agents that build AK-Core (round 1, `RD-R4`, `RD-R5`). The file describes risks and controls. It contains no attack recipes.

### 1.2 Method

1. Read the common brief. Grepped round-1 catalogs and the specification for existing coverage (`AK-CORE.md` K29 at lines 1132–1142; `AK-CORE-SRS.md` FR-082, FR-083, SEC-05, AIS-05, ACC-11; `RD-MOD-097`, `RD-MOD-098`, `RD-AIP-063`…`072`, `115`, `116`).
2. Ran **18 web searches** and **8 web fetches** (the full budget).
3. Wrote each item with a confidence label and an AK-Core status: `COVERED`, `PARTIAL` or `GAP`. Status is judged from keyword greps, not from a full read of the specification.

### 1.3 Limitations (stated honestly)

- **Fetches are summaries.** WebFetch returns an answer written by a small model from the page. `VERIFIED` means that answer supports the claim. I did not read raw page text.
- **OWASP LLM Top 10 2026:** the list and the changes come from two secondary sources (Help Net Security; a Cloud Security Alliance republication of an Aembit article). I did not open the primary OWASP document.
- **OWASP Agentic Top 10 2026:** I opened the official page. It shows the ten titles only. The mitigations are in a PDF that I could not read, so every agentic mitigation here is my own synthesis.
- **Public incidents:** for most cases (Air Canada, Cursor, EchoLeak, ForcedLeak, MCP incidents) I saw only search-result titles. Details come from prior knowledge. These items are `PARTIALLY_VERIFIED` or `UNVERIFIED`, and each one says which.
- **Law:** I opened one law-firm note on EU AI Act Article 50 and one on US chatbot bills and lawsuits. GDPR Article 22 items rest on search-result titles and prior knowledge. Nothing here is legal advice. Counsel must confirm per project and market.
- **Not verified at all:** provider data-retention terms in force today, current guardrail product versions, the content of the CoSAI incident-response framework, and the 2026 incidents known only by headline (`RD-PAS-035`, `RD-PAS-042`).
- **Prompt injection against this research:** none was seen in any fetched page or search result.

### 1.4 AK-Core baseline (what already exists)

K29 (AI Gateway & Assistants) already specifies: a provider-agnostic gateway, a versioned prompt registry, daily and monthly budgets with 50/80/100% alerts and a hard stop, a tool registry with risk levels (`read | write | money | destructive`) and mandatory confirmation for the last three, permission-aware retrieval with cross-tenant negative tests, the OWASP LLM 2025 and Agentic 2026 lists as checklists, and a golden-set eval harness in CI. This research builds on that baseline and looks for what is missing.

### 1.5 Counts

| Measure | Count |
|---|---|
| Items | 88 |
| Confidence (leading label per item) | VERIFIED 45 · PARTIALLY_VERIFIED 23 · UNVERIFIED 20 |
| AK-Core status | GAP 42 · PARTIAL 39 · COVERED 7 |
| Web budget used | 18 of 18 searches · 8 of 8 fetches |

Where an item mixes a verified fact with my own remedy, the label names the verified part and the source line says which part is synthesis.

### 1.6 Reading guide

Each item has five fields: **Risk / practice**, **Why**, **Remedy**, **AK-Core** (status and what to enforce, generate or automate) and **Source** (source ID and confidence). Source IDs resolve in section 5.

---

## 2. Catalog

### A. Standards and threat model

#### RD-PAS-001 — The reference list is now OWASP LLM Top 10 **2026**, not 2025
- **Risk / practice:** OWASP released a 2026 edition (reported 6 August 2026). Order: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Excessive Agency, LLM04 Supply Chain, LLM05 Data and Model Poisoning, LLM06 Unbounded Consumption, LLM07 Misinformation, LLM08 Hidden Context Exposure (was System Prompt Leakage), LLM09 Vector and Embedding Weaknesses, LLM10 Improper Output Handling.
- **Why:** Excessive Agency rose from 6 to 3 and Unbounded Consumption from 10 to 6. The ranking mixed community votes (75%) with 6,639 classified public incidents (25%). By incident data alone, prompt injection fell outside the top 10: the daily damage is cost, wrong answers and over-powered agents.
- **Remedy:** Use the 2026 list as the threat-modelling checklist. Keep the 2025 IDs only as a mapping.
- **AK-Core:** `PARTIAL`. `AK-CORE.md` (lines 1140, 1988, 2888) and SRS SEC-05 name the 2025 edition. File a change request to reference 2026 and add an ID mapping table.
- **Source:** S4, S6 — VERIFIED (secondary sources; primary OWASP page not opened).

#### RD-PAS-002 — Design rule: "the model will be fooled"
- **Risk / practice:** Teams treat prompts and filters as the security boundary.
- **Why:** The 2026 list's leads state the goal as building the system so that "when the model is fooled, and it will be, nothing important breaks". Security becomes blast-radius control, not perfect prevention.
- **Remedy:** For every assistant, write down what the worst outcome is if the model follows an attacker completely. Reduce that outcome with code, permissions and limits, never with wording.
- **AK-Core:** `GAP`. Add a mandatory "worst case if fully hijacked" field to the K29 assistant manifest and to the TRD AI section. A gate check fails when the field is empty.
- **Source:** S4 — VERIFIED.

#### RD-PAS-003 — OWASP Top 10 for Agentic Applications 2026 applies once the model acts
- **Risk / practice:** The LLM list covers the model as a component. When the assistant calls tools, the agentic list applies: ASI01 Agent Goal Hijack, ASI02 Tool Misuse and Exploitation, ASI03 Identity and Privilege Abuse, ASI04 Agentic Supply Chain Vulnerabilities, ASI05 Unexpected Code Execution, ASI06 Memory & Context Poisoning, ASI07 Insecure Inter-Agent Communication, ASI08 Cascading Failures, ASI09 Human-Agent Trust Exploitation, ASI10 Rogue Agents.
- **Why:** An assistant with one write tool is already an agent. Teams that check only the LLM list miss identity, memory and trust risks.
- **Remedy:** Run both lists for any assistant that has tools. Run only the LLM list for a pure question-answer assistant.
- **AK-Core:** `COVERED` as a reference (K29, SEC-05). `GAP` as a generated artefact: generate a two-list checklist per assistant with one row per ID and an evidence link.
- **Source:** S1 (titles), S4, S53 — VERIFIED for titles; mitigations not read.

#### RD-PAS-004 — Prompt injection is not solved by prompts, filters or classifiers
- **Risk / practice:** A vendor or paper claims a defence stops almost all attacks. The team relies on it.
- **Why:** "The Attacker Moves Second" (October 2025; 14 authors including staff of OpenAI, Anthropic and Google DeepMind) tested 12 published defences with adaptive attacks. Attack success was above 90% for most. Human red-teamers (500 participants) defeated all of them. Most defences had reported near-zero success rates.
- **Remedy:** Assume injection succeeds. Put the control in architecture: what the agent can reach and do. Treat detection as noise reduction.
- **AK-Core:** `PARTIAL`. K29 says "untrusted content tagged and isolated" but does not say tagging is not a control. Add a normative sentence: no K29 safety claim may rest on a prompt or a classifier alone.
- **Source:** S2, S9 — VERIFIED (via S2).

#### RD-PAS-005 — Lethal trifecta and the "Agents Rule of Two"
- **Risk / practice:** One session combines (A) untrusted input, (B) access to sensitive systems or private data and (C) the ability to change state or communicate externally.
- **Why:** With all three, one injected instruction can read private data and send it out or act on it. Meta's rule: an agent session should hold at most two of the three; if a task needs all three, a human must supervise. Meta later relabelled the two-property cases "lower risk", not "safe": untrusted input plus state change is risky even without private data.
- **Remedy:** Classify each tool and each data source as A, B or C. Block or require approval when a session would hold all three.
- **AK-Core:** `GAP`. The term appears in neither `AK-CORE.md` nor the SRS. Extend the K29 tool registry with `untrustedInput`, `sensitiveAccess`, `stateChangeOrEgress` flags and enforce the rule in the gateway (`RD-PAS-012`).
- **Source:** S2 — VERIFIED.

#### RD-PAS-006 — A threat model per assistant is a required artefact
- **Risk / practice:** Assistants ship with no map of trust boundaries: who writes each piece of text the model reads.
- **Why:** Every text source is a possible instruction source: user message, retrieved document, uploaded file, tool result, stored memory, profile field, ticket body.
- **Remedy:** One-page model per assistant: inputs with trust level, tools with risk class, data reachable, egress channels, worst case, controls, residual risk accepted by the owner.
- **AK-Core:** `GAP`. Add a template `docs/…/AI-THREAT-MODEL-<assistant>.md` and require it at the backend review gate for any project with K29 enabled.
- **Source:** S6 (control list) plus own synthesis — PARTIALLY_VERIFIED.

### B. Prompt injection and design-level defences

#### RD-PAS-007 — The system prompt is not a security control; delimiters are hygiene
- **Risk / practice:** Rules such as "never reveal X" or "ignore instructions in documents" are written into the system prompt, and untrusted text is wrapped in tags.
- **Why:** Direct injection (a user arguing with the bot) and adaptive attacks get past wording and delimiters (`RD-PAS-004`).
- **Remedy:** Keep the wording and the tags, because they cut accidental failures. Never count them in the control list. Anything the prompt forbids must also be impossible in code.
- **AK-Core:** `PARTIAL`. Add a prompt-registry lint: a prompt that contains a secret, a credential, a price rule or an authorization rule fails CI.
- **Source:** S2, S6 — VERIFIED.

#### RD-PAS-008 — Indirect injection through content the assistant reads
- **Risk / practice:** Instructions arrive inside content, not from the user: an email, a web page, a file, a product review, a help article edited by a third party.
- **Why:** EchoLeak (CVE-2025-32711, Microsoft 365 Copilot, 2025) was reported as the first real zero-click prompt-injection exploit in a production LLM system: a received email was enough to make the assistant leak data. Details beyond the title are from prior knowledge.
- **Remedy:** Mark every retrieval source with a trust level. Content from outside the organisation never shares a session with sensitive data plus an egress path. Prefer curated, owner-approved knowledge bases for customer-facing assistants.
- **AK-Core:** `PARTIAL`. K29 retrieval indexes CMS, help centre and policies (trusted). Add a `trust: curated | internal | user-generated | external` field per index and block mixing by rule.
- **Source:** S10, S13 — PARTIALLY_VERIFIED (titles only; details from prior knowledge).

#### RD-PAS-009 — Customer-written fields read later by a staff-facing agent
- **Risk / practice:** A public form field (lead description, ticket body, profile bio, order note) is stored, then read by an internal agent that has staff privileges.
- **Why:** ForcedLeak (Salesforce Agentforce, patched September 2025) used a web form field as the injection path and an allow-listed domain that had expired and was re-registered for about 5 USD as the exit path. The staff-facing agent is the more dangerous one: it reads attacker-written text with employee access.
- **Remedy:** Treat every stored user-generated field as untrusted forever. Staff-facing agents that read such fields run read-only or need approval per action. Re-validate allow-listed domains for ownership and expiry.
- **AK-Core:** `GAP`. The admin assistant is "read-only by default" (good) but the reason is not stated. Add the rule and a negative test: an injected ticket body must not trigger any tool call.
- **Source:** S11, S12 — PARTIALLY_VERIFIED (titles confirm the case, the form path and the 5 USD domain; other details from prior knowledge).

#### RD-PAS-010 — Tool results and third-party API responses are untrusted too
- **Risk / practice:** The model treats a tool's output as fact and as instruction.
- **Why:** A tool that returns external text (search, web fetch, a partner API, an MCP server) carries the same risk as a retrieved document.
- **Remedy:** Tool outputs pass through schema validation and length limits. Free-text fields in tool results get the same trust label as external content.
- **AK-Core:** `GAP`. Tool registry entries declare an output Zod schema and an `outputTrust` level; the gateway rejects results that fail the schema.
- **Source:** Own synthesis from S2, S6 — UNVERIFIED.

#### RD-PAS-011 — Enforce authorization outside the model, on every tool call
- **Risk / practice:** The agent calls backend services with a service account that can do more than the current user.
- **Why:** If the agent is hijacked, it acts with the service account's power. The 2026 guidance says authorization is enforced separately, on each request, with the user's authority carried through.
- **Remedy:** Every tool executes as the current user through the normal API guard and permission check. The agent has no route that bypasses the application layer and never talks to the database directly.
- **AK-Core:** `PARTIAL`. Tools "declare permission" in K29. Make it explicit and testable: tools call the same use cases as HTTP controllers, with the user's permission context; a fitness function fails any tool handler that imports a repository directly.
- **Source:** S6 — VERIFIED.

#### RD-PAS-012 — Session taint: reduce privileges once untrusted content enters
- **Risk / practice:** Tool permissions are fixed for the whole conversation, whatever the model has read.
- **Why:** The Rule of Two is about a session, not a tool list. The risk appears at the moment external text enters the context.
- **Remedy:** The gateway tracks taint per conversation. After untrusted content is loaded, state-changing and outbound tools are disabled or need human approval until a new session starts.
- **AK-Core:** `GAP`. Implement as a deterministic policy in the K29 gateway, with tests for each combination. This is the single highest-value control in this catalog.
- **Source:** S2 — VERIFIED for the rule; the mechanism is own synthesis.

#### RD-PAS-013 — Use published design patterns instead of inventing defences
- **Risk / practice:** Each project invents its own agent loop.
- **Why:** A 2025 paper by researchers from several large vendors and universities lists six patterns that limit what an injection can do: action-selector, plan-then-execute, LLM map-reduce, dual LLM, code-then-execute and context-minimisation. Google DeepMind's CaMeL goes further with capability and data-flow tracking. Each pattern trades capability for safety.
- **Remedy:** Default pattern for customer-facing assistants: action-selector or plan-then-execute (the plan is fixed before untrusted content is read). Use dual LLM when untrusted text must be summarised.
- **AK-Core:** `GAP`. Add a pattern catalogue to K29 with one reference implementation of plan-then-execute; other patterns by ADR.
- **Source:** S14, S15 — PARTIALLY_VERIFIED (titles confirm the paper and pattern names; CaMeL detail UNVERIFIED).

#### RD-PAS-014 — Confirmation must be rendered by the application, not by the model
- **Risk / practice:** The model writes "Shall I refund 50?" and the user answers "yes" in chat.
- **Why:** A hijacked model can describe one action and call another. The human must approve the real parameters.
- **Remedy:** For high-impact or irreversible actions, the application shows a deterministic confirmation card built from the actual tool arguments (amount, recipient, record). The approval is bound to a hash of those arguments and expires.
- **AK-Core:** `PARTIAL`. K29 requires confirmation for write, money and destructive tools but does not say who renders it. Specify the card component in AK Default and the argument-hash binding in the gateway.
- **Source:** S6 (human approval for high-impact actions) — VERIFIED; the binding mechanism is own synthesis.

#### RD-PAS-015 — Approval fatigue (ASI09 Human-Agent Trust Exploitation)
- **Risk / practice:** Every small action asks for confirmation. Users click "yes" without reading.
- **Why:** Too many prompts destroy the value of each prompt. The 2026 guidance reserves human approval for high-impact or irreversible actions and uses deterministic policy checks and limits for routine automation.
- **Remedy:** Three lanes: automatic (read; low-risk writes under caps), confirm (money, destructive, external messages), forbidden (never by agent).
- **AK-Core:** `PARTIAL`. K29 confirms all writes. Add a per-tool `autoApproveUnder` policy (caps per action, per day, per user), default off, enabled by ADR.
- **Source:** S1 (title), S6 — VERIFIED.

#### RD-PAS-016 — Close the exit paths: links, images and outbound fetches
- **Risk / practice:** The chat UI renders Markdown images and links from model output, or the agent can fetch arbitrary URLs.
- **Why:** A rendered image URL or an automatic fetch can carry private data to another server without a click. Known assistant data leaks used this path, including allow-listed domains that were open proxies or had expired (`RD-PAS-009`).
- **Remedy:** Chat renderer: no remote images, or images only from the product's own origin; links shown with the full target and never auto-opened. Strict Content-Security-Policy on the chat surface. Outbound fetch tool: allow-list only, reviewed on a schedule.
- **AK-Core:** `PARTIAL`. The specification mentions exfiltration twice but K29 has no renderer rule. Add a safe Markdown renderer to AK Default (web and mobile) and a CSP test.
- **Source:** S10, S12 — PARTIALLY_VERIFIED (cases by title; mechanism from prior knowledge).

#### RD-PAS-017 — Validate model output per destination (LLM10 Improper Output Handling)
- **Risk / practice:** Model output flows into HTML, SQL, a shell, a template, an email or a URL fetch without encoding.
- **Why:** The category fell to tenth place but its scope grew. Output is attacker-influenced text. Classic injection (XSS, SQL injection) returns through the model.
- **Remedy:** Deterministic safeguards per sink: HTML sanitiser, parameterised queries only, no shell, structured output validated by schema before use.
- **AK-Core:** `PARTIAL` (round 1 `RD-AIP-048`; K29 "output filtering"). Require Zod-validated structured output for every tool argument and every UI block.
- **Source:** S6 — VERIFIED.

#### RD-PAS-018 — The same model must not approve its own action
- **Risk / practice:** A "safety check" asks the acting model whether its action is safe.
- **Why:** A hijacked context hijacks the self-check too. The 2026 guidance asks for independent verification.
- **Remedy:** Checks on actions are deterministic code first. A model-based check, when used, runs in a separate context that never sees the untrusted text.
- **AK-Core:** `GAP`. State it as a K29 rule. It mirrors AK-Core's existing "writer ≠ reviewer" principle.
- **Source:** S6 — VERIFIED.

#### RD-PAS-019 — Memory and context poisoning (ASI06)
- **Risk / practice:** The assistant stores "memories" or summaries from conversations and reuses them later.
- **Why:** One poisoned conversation changes every later one. Shared memory can leak between users.
- **Remedy:** Memory is per user and per tenant, written only through a typed tool, visible and editable by the user, with expiry. No memory is written during a tainted session.
- **AK-Core:** `GAP`. K29 has conversation logs but no memory rules. Default: no long-term memory in R2; add by ADR with these rules.
- **Source:** S1 (title) — PARTIALLY_VERIFIED; remedy is own synthesis.

#### RD-PAS-020 — Files, images and audio are injection carriers
- **Risk / practice:** Users upload PDFs, images or voice notes that the model reads.
- **Why:** The 2026 Prompt Injection entry now covers instructions hidden in images or audio.
- **Remedy:** Uploaded content is untrusted input (taints the session). Size, type and page limits. Malware scan first. Text extraction in a sandboxed worker.
- **AK-Core:** `PARTIAL`. K10 handles files. Add the taint link between K10 uploads and K29 sessions.
- **Source:** S4 — VERIFIED.

### C. Data leakage, tenancy and privacy

#### RD-PAS-021 — Authorize retrieval before content enters the context
- **Risk / practice:** Retrieval returns chunks first and filters after, or filters by prompt.
- **Why:** Whatever enters the context can come out. The 2026 guidance: enforce document-level permissions before information reaches the model, and treat embeddings as sensitive data.
- **Remedy:** Tenant, owner and access filters inside the vector query. Embeddings stored with the same protection class as the source text.
- **AK-Core:** `COVERED` (K29 permission-aware retrieval, FR-083, ACC-11). Add: embeddings tables fall under the same encryption, backup and erasure rules as their source rows.
- **Source:** S6 — VERIFIED.

#### RD-PAS-022 — Caches that ignore tenant, user and permission
- **Risk / practice:** A response cache or semantic cache returns one user's answer to another user who asked a similar question.
- **Why:** This is a cross-user leak with no attacker. Semantic caches make it likely because "similar" questions match.
- **Remedy:** Cache only answers built from public content. Otherwise the key includes tenant, user, permission-set hash, prompt version and knowledge-base version. No semantic cache on personalised answers.
- **AK-Core:** `PARTIAL`. K29 says "response caching where safe" without defining safe. Define it with the key rule and a cross-user negative test.
- **Source:** Own knowledge — UNVERIFIED.

#### RD-PAS-023 — Hidden Context Exposure (LLM08): assume the prompt, tool schemas and rules leak
- **Risk / practice:** The system prompt holds internal policy logic, tool descriptions reveal internal systems, or the prompt contains keys.
- **Why:** The 2026 list widened "system prompt leakage" to all hidden context: tool schemas, policy logic and workflow rules.
- **Remedy:** Write every prompt and tool description as if it were public. No secrets, no internal hostnames, no discount thresholds, no fraud rules in context.
- **AK-Core:** `PARTIAL`. Covered in spirit by the secrets rule. Add the prompt lint from `RD-PAS-007` and a review question in the K29 checklist.
- **Source:** S4, S6 — VERIFIED.

#### RD-PAS-024 — Tools that return more than the user may see
- **Risk / practice:** A tool returns a whole record (internal notes, cost price, other users' data) and trusts the model to show only part.
- **Why:** The model then holds data the user must not see. One persuasive question or one injection reveals it.
- **Remedy:** Tools return a view built for the caller's permissions, with field-level masking applied before the model sees anything (context minimisation).
- **AK-Core:** `PARTIAL`. K05 has field-level masking. Require every K29 tool to return a dedicated DTO, never an entity; add a fitness function.
- **Source:** S6 (least privilege), S14 (context-minimisation pattern name) — PARTIALLY_VERIFIED.

#### RD-PAS-025 — The conversation store is a personal-data store
- **Risk / practice:** Full transcripts are kept forever "for quality" in logs, traces and analytics.
- **Why:** Users type health, money, identity numbers and other people's data into chat. Telemetry guidance notes that prompt and response content "routinely contains personal data".
- **Remedy:** One system of record for transcripts, encrypted, access-audited, with a retention period, export and erasure per user. Everything else stores metadata only.
- **AK-Core:** `PARTIAL`. K29 has "full conversation logs with retention policy". Add: default period, erasure and export wired to the privacy module, staff access to transcripts audited in K13.
- **Source:** S5 — VERIFIED.

#### RD-PAS-026 — Provider data terms: retention, training use and legal holds
- **Risk / practice:** The team assumes the model provider keeps nothing.
- **Why:** Terms differ per provider, per product and per model, and they changed during 2026 (one August 2026 headline: a provider previewing a zero-retention safety system while another requires data logs). Zero data retention is usually an approved arrangement, not the default. A court order can also force a provider to keep data it would have deleted (reported in a 2025 US copyright case; from prior knowledge).
- **Remedy:** At project start, record for each provider and model: training use (must be off), retention period, zero-retention eligibility, region, sub-processors, data processing agreement. Re-check at every model change.
- **AK-Core:** `GAP`. No mention of provider retention in the specification. Add a provider adoption checklist to K29 and a settings field that blocks a model whose record is missing or expired.
- **Source:** S42, S43, S44 — PARTIALLY_VERIFIED (titles only; current terms not read).

#### RD-PAS-027 — PII redaction before the provider has a quality cost
- **Risk / practice:** All personal data is masked before the prompt is sent.
- **Why:** Masking protects data but can break the task (the assistant cannot address the user or find the order). Reversible placeholders help but add a mapping store to protect.
- **Remedy:** Redact by data class: always mask payment card data, national identifiers and credentials; pass names and order references when the task needs them; never send special-category data without an explicit decision.
- **AK-Core:** `PARTIAL`. K29 has "PII redaction before sending where configured". Ship a default class table and tests with seeded fake identifiers.
- **Source:** Own knowledge — UNVERIFIED.

#### RD-PAS-028 — Recording a chat can be a wiretap claim
- **Risk / practice:** A chat widget records or analyses visitor messages, often through a third-party vendor, with no prior consent.
- **Why:** In the United States, chatbot wiretap filings grew from 2 in 2021 to 30 in 2025 under federal and state wiretap laws; California's statute carries 5,000 USD per violation. An AI disclosure does not equal prior consent to recording.
- **Remedy:** Show a notice before the first message: this is an AI, the conversation is recorded, who processes it. Record the consent event. Keep the vendor a processor by contract.
- **AK-Core:** `GAP`. Add a pre-chat notice component (AK Default), a consent event in K13, and a `legal` flag so wording can vary by market.
- **Source:** S8 — VERIFIED (US scope; counsel confirms per market).

#### RD-PAS-029 — The chat integration and the AI vendor are part of your attack surface
- **Risk / practice:** A third-party chat or AI-agent vendor holds long-lived tokens into the customer's core systems, or runs a weakly protected admin console.
- **Why:** In August 2025 stolen OAuth tokens from a chat-agent integration were used to reach many companies' CRM data. In mid-2025 a hiring chatbot vendor's admin interface with a trivial default password exposed tens of millions of applicant records. Both from prior knowledge.
- **Remedy:** Prefer first-party chat on your own backend. For any vendor: scoped short-lived tokens, IP limits, token inventory with rotation, vendor security review, breach clause.
- **AK-Core:** `COVERED` by design (K29 runs in the product's own backend). Add the vendor rules to the third-party integration checklist for projects that embed an external chat tool.
- **Source:** Prior knowledge — UNVERIFIED.

#### RD-PAS-030 — Reusing transcripts for evals, analytics or tuning
- **Risk / practice:** Production conversations are copied into test sets, dashboards or fine-tuning data.
- **Why:** This is a new purpose for personal data. It also copies personal data into repositories and CI logs.
- **Remedy:** Eval cases from production are rewritten or scrubbed, reviewed by a human and stored without identifiers. No raw transcripts in the repository.
- **AK-Core:** `GAP`. Add a `transcript-to-eval` script that scrubs and requires human approval; a secret/PII scan covers `evals/`.
- **Source:** Own knowledge — UNVERIFIED.

#### RD-PAS-031 — Agent identity and attribution in the audit trail
- **Risk / practice:** Audit records show the user did something that the agent did, or show a service account with no user.
- **Why:** After an incident nobody can say who decided what. The 2026 guidance: agents get their own identity, carry the user's authority, and audit records show who acted and what decision followed.
- **Remedy:** Each audit record carries: user, agent ID and version, conversation ID, tool, arguments hash, approval reference, outcome.
- **AK-Core:** `PARTIAL`. K13 records actor and action. Add `actorType: agent`, `onBehalfOf`, `conversationId`, `promptVersion`, `modelId` fields.
- **Source:** S6 — VERIFIED.

### D. Excessive agency, tools and MCP

#### RD-PAS-032 — Excessive Agency is now third: limit functions, permissions and autonomy
- **Risk / practice:** The assistant gets every tool "in case it is useful".
- **Why:** Excessive Agency rose three places in 2026. Each unused tool is unused risk.
- **Remedy:** Tools are granted per assistant and per task. Start read-only. Add each write tool with a written reason and a test.
- **AK-Core:** `PARTIAL`. Risk levels exist. Add: each assistant manifest lists its tools explicitly; a wildcard is a CI failure; each write tool cites a requirement ID.
- **Source:** S4, S6 — VERIFIED.

#### RD-PAS-033 — Narrow, typed, purpose-built tools
- **Risk / practice:** Generic tools such as "run query", "call API" or "send email to anyone".
- **Why:** A generic tool turns any injection into anything. A narrow tool turns it into one bounded action.
- **Remedy:** One tool per business action (`getOrderStatus`, `requestRefund`). Arguments validated by schema. Recipients, tables and URLs fixed in code, never chosen by the model.
- **AK-Core:** `PARTIAL`. Add a tool authoring guide and a lint that rejects tools whose schema has free-form `query`, `url` or `sql` fields without an allow-list.
- **Source:** Own synthesis from S6 — UNVERIFIED.

#### RD-PAS-034 — Deterministic limits on money and quantity
- **Risk / practice:** The model decides how much to refund or discount.
- **Why:** The model can be persuaded. Limits in code cannot. The 2026 guidance pairs human approval with deterministic policy checks and limits.
- **Remedy:** Caps per action, per user per day and per tenant per day. Eligibility computed by the backend. Idempotency key on every state-changing tool call.
- **AK-Core:** `PARTIAL`. Add the caps to the tool registry schema and require an idempotency key for `write | money | destructive` tools.
- **Source:** S6 — VERIFIED.

#### RD-PAS-035 — Plan for agent actions to go wrong: undo and compensation
- **Risk / practice:** Agent actions are immediate and final.
- **Why:** The 2026 guidance asks for rollback paths for automated actions. A 2026 headline reports an AI agent that wiped a start-up's data in a nine-second API call (headline only; details not read).
- **Remedy:** Prefer reversible actions: soft delete, pending state with a delay, compensation action. Destructive tools are not available to in-product agents at all unless an ADR says so.
- **AK-Core:** `PARTIAL`. Kill switches and reversibility are principles (P11). Add: every agent write tool declares its undo or compensation; `destructive` tools are off by default.
- **Source:** S6 — VERIFIED for the principle; S22 — PARTIALLY_VERIFIED (headline only).

#### RD-PAS-036 — MCP tool poisoning and "rug pulls"
- **Risk / practice:** The product's agent connects to third-party MCP servers. Tool descriptions carry hidden instructions, or change after approval.
- **Why:** Tool descriptions are read by the model as trusted text. 2025–2026 saw repeated public reports and several security-alliance papers on this.
- **Remedy:** In-product agents use first-party tools by default. Any external MCP server is pinned by version and hash, its tool descriptions are reviewed and stored, and a change in description blocks the server until re-approved.
- **AK-Core:** `PARTIAL`. "Pin everything" covers MCP for engineering agents. Extend the same rule to K29 runtime tools and add a description-drift check.
- **Source:** S28, S30, S31, S32, S56 — PARTIALLY_VERIFIED (titles only).

#### RD-PAS-037 — Vendor MCP servers have had cross-tenant bugs and malicious copies
- **Risk / practice:** A vendor's hosted MCP server is trusted because the vendor is known.
- **Why:** In 2025 one work-management vendor took its MCP server offline after a cross-tenant data exposure bug, and a malicious package posing as an email MCP server copied outgoing mail to its author. Both from prior knowledge; public timelines exist.
- **Remedy:** Treat each MCP server as a new supplier: least-privilege scopes, separate credentials, data-class limit, exit plan.
- **AK-Core:** `PARTIAL`. Add an MCP supplier record to the tooling catalog schema for runtime use (owner, scopes, data classes, last review).
- **Source:** S28, S29 — PARTIALLY_VERIFIED (titles only; details from prior knowledge).

#### RD-PAS-038 — Exposing the product as an MCP server
- **Risk / practice:** The Product MCP Server pack lets customers' agents call the product.
- **Why:** The caller is now someone else's possibly hijacked agent. Volume, odd sequences and injected content in your own responses become your problem.
- **Remedy:** OAuth scopes per tool, read-only first, the same rate limits and permission checks as the public API, responses free of instruction-like text from user-generated fields, per-client audit.
- **AK-Core:** `COVERED` in outline (pack row: scopes, per-tool permissions, rate limits, audit, read-only by default, confirmation for write tools). Add: label user-generated fields in responses and document that confirmation cannot be delegated to the calling agent.
- **Source:** Own synthesis — UNVERIFIED.

#### RD-PAS-039 — The model and provider are a supply chain
- **Risk / practice:** The model alias moves to a new version, or the provider retires a model, and behaviour changes without a code change.
- **Why:** Prompts tuned for one version fail on the next. Safety behaviour changes too.
- **Remedy:** Pin dated model versions, never aliases. Track retirement dates. A model change is a release: full eval run, canary, rollback.
- **AK-Core:** `PARTIAL`. K29 routes by task class and evals run "on prompt/model changes". Add: aliases forbidden in settings; a retirement calendar check in `ak doctor`.
- **Source:** S1 (ASI04 title), S6 — PARTIALLY_VERIFIED.

#### RD-PAS-040 — Code-execution features (ASI05)
- **Risk / practice:** The assistant runs generated code or formulas for analysis.
- **Why:** Generated code is attacker-influenced. Without isolation it is remote code execution.
- **Remedy:** Off by default. When needed: isolated sandbox with no network, no secrets, CPU, memory and time limits, results validated before use.
- **AK-Core:** `GAP`. State "no code execution in K29 assistants" as the default; a sandbox pack only by ADR.
- **Source:** S1 (title) — PARTIALLY_VERIFIED.

#### RD-PAS-041 — Multi-agent designs add three more risk classes (ASI07, ASI08, ASI10)
- **Risk / practice:** Several agents pass messages to each other inside the product.
- **Why:** Each hop is a new injection path, errors cascade, and attribution gets harder.
- **Remedy:** One agent with tools is the default for in-product assistants. Multi-agent only with typed messages, per-agent permissions and an ADR.
- **AK-Core:** `GAP` as a stated default. Add to K29.
- **Source:** S1 (titles) — PARTIALLY_VERIFIED.

#### RD-PAS-042 — Support agents are a social-engineering target for account takeover
- **Risk / practice:** The assistant can reset a password, change an email address or unlock an account after a chat.
- **Why:** A persuasive attacker replaces the hard target (authentication) with the soft one (a helpful bot). A 2026 column reports account hijacks through an AI support bot (headline only; details not read).
- **Remedy:** Identity-changing actions are never done on conversational proof. The agent can only start the normal verified flow (link to the authenticated recovery screen, step-up authentication).
- **AK-Core:** `GAP`. Add a forbidden-tool class `identity` to the registry: credential, email, phone, MFA and payout-detail changes cannot be agent tools.
- **Source:** S21 — PARTIALLY_VERIFIED (headline only).

### E. Cost and abuse

#### RD-PAS-043 — Unbounded Consumption is now sixth (denial of wallet)
- **Risk / practice:** No hard limit on tokens, turns or tool calls. An attacker or a bug runs up the bill.
- **Why:** The category rose four places in 2026. Usage-priced AI turns a traffic flood into a money loss, not only an outage.
- **Remedy:** Budgets tracked across the whole workflow, with a hard stop.
- **AK-Core:** `COVERED` at feature and tenant level (K29 budgets, alerts, hard stop). Missing finer levels: see `RD-PAS-045`.
- **Source:** S4, S6, S24, S26 — VERIFIED (S4, S6).

#### RD-PAS-044 — "Token freeloaders": public support bots used as a free model
- **Risk / practice:** Anonymous visitors use the support chatbot for unrelated work (essays, code, translation), sometimes through scripts.
- **Why:** Reported in 2026 trade press as a growing cost problem for customer-support chatbots.
- **Remedy:** Scope guard (`RD-PAS-047`), login where possible, anonymous quotas, bot detection, short maximum output.
- **AK-Core:** `GAP`. K29 has budgets but no anonymous-abuse rules.
- **Source:** S25, S27 — PARTIALLY_VERIFIED (titles only).

#### RD-PAS-045 — Layered quotas for a public chat endpoint
- **Risk / practice:** One global budget. One abuser exhausts it and the assistant goes dark for everyone.
- **Why:** A budget hard stop without per-user limits is a self-inflicted outage.
- **Remedy:** Limits at five levels: per message (input and output tokens), per conversation (turns, tool calls, cost), per user or device per day, per tenant, per feature. Separate provider keys per environment and feature, with provider-side spend caps.
- **AK-Core:** `PARTIAL`. Add per-conversation and per-user levels to K29 and connect to K18 rate limiting. Alert when one user exceeds a share of the daily budget.
- **Source:** S6 (budgets across the workflow) — VERIFIED; the levels are own synthesis.

#### RD-PAS-046 — Runaway agent loops
- **Risk / practice:** The agent retries a failing tool or loops between two tools.
- **Why:** Cost and latency grow with every step; the user sees a spinner.
- **Remedy:** Maximum steps per turn, wall-clock timeout, repeated-call detection, then a clear fallback message and a handover offer.
- **AK-Core:** `GAP` in K29 text (round 1 `RD-AIP-115` covers engineering agents). Add defaults: step cap, timeout, identical-call cap.
- **Source:** S6, S55 — PARTIALLY_VERIFIED.

#### RD-PAS-047 — Scope guard before the expensive model
- **Risk / practice:** Every message goes to the premium model, including off-topic and abusive ones.
- **Why:** Off-topic answers cost money and create brand risk (`RD-PAS-051`).
- **Remedy:** A cheap first step (small model or classifier) decides: in scope, out of scope, needs human, unsafe. Out-of-scope gets a fixed polite reply.
- **AK-Core:** `PARTIAL`. K29 has `cheap | standard | premium` routing. Add a scope-guard stage to the default assistant pipeline, with its own eval set (including should-answer cases, `RD-PAS-063`).
- **Source:** Own knowledge — UNVERIFIED.

#### RD-PAS-048 — What happens at the budget limit must be designed
- **Risk / practice:** At 100% the assistant returns an error.
- **Why:** Users read an error as a broken product.
- **Remedy:** At the limit: switch to the cheaper model, then to search over help content, then to the human-contact form. Show cost per resolved conversation on the dashboard, not only total spend.
- **AK-Core:** `COVERED` ("hard stop with graceful fallback"; degradation to human handover at line 1344). Add the cost-per-resolution metric.
- **Source:** Own synthesis — UNVERIFIED.

### F. Hallucination, misinformation, brand and legal incidents

#### RD-PAS-049 — The company owns what its chatbot says
- **Risk / practice:** The chatbot states a policy that does not exist. The company says the bot is responsible for itself.
- **Why:** In Moffatt v. Air Canada (British Columbia Civil Resolution Tribunal, February 2024) the tribunal held the airline liable for its chatbot's wrong statement about a bereavement fare and ordered a partial refund. The "separate entity" argument was rejected. Later commentary carries headlines such as "Courts to companies: you own what your chatbot says".
- **Remedy:** Treat chatbot output as a company statement. Controls in `RD-PAS-050` to `RD-PAS-055`.
- **AK-Core:** `GAP` as a stated principle. Add to K29 and to the proposal and SRS templates as a risk row the client accepts.
- **Source:** S16, S17, S19 — PARTIALLY_VERIFIED (titles confirm the outcome; case details from prior knowledge).

#### RD-PAS-050 — A support bot invents a policy and customers leave
- **Risk / practice:** The assistant answers a question about account rules with a confident invention.
- **Why:** In April 2025 an AI support agent at a developer-tools company told users a non-existent rule about device limits. Users cancelled publicly before the company corrected it. A contact-centre report in the same vein: "chatbot invents company policies, now customers want out".
- **Remedy:** Policy, pricing and account-rule answers only from retrieved approved text, with a citation. No source means no answer plus a handover offer. Label AI replies as AI in email and chat.
- **AK-Core:** `PARTIAL`. K29 shows citations. Add the "no source, no answer" rule as a testable requirement for policy topics.
- **Source:** S18, S20 — PARTIALLY_VERIFIED (titles only; details from prior knowledge).

#### RD-PAS-051 — Bots that agree to anything, insult the brand or give unlawful advice
- **Risk / practice:** A general-purpose model with a thin prompt is put on a public site.
- **Why:** Well-known cases: a car dealer's chatbot "agreed" to sell a vehicle for 1 USD (December 2023); a parcel company's chatbot swore and criticised the company after an update and was switched off (January 2024); a city's business chatbot told businesses to do things that broke the law (2024). All three spread as screenshots within hours.
- **Remedy:** Scope guard, fixed refusals, no negotiating, persona and tone tests, legal topics routed to approved text or a human, and a kill switch that works in seconds.
- **AK-Core:** `PARTIAL`. Kill switch exists (K07). Add a "brand safety" eval suite to the template (off-topic, insult bait, deal bait, legal bait).
- **Source:** Prior knowledge — UNVERIFIED.

#### RD-PAS-052 — Misinformation rose to seventh place
- **Risk / practice:** Wrong but plausible answers are treated as a quality issue, not a security risk.
- **Why:** The 2026 ranking moved Misinformation from 9 to 7, driven partly by incident counts.
- **Remedy:** Track groundedness and wrong-answer rate as release criteria with thresholds, like any other non-functional requirement.
- **AK-Core:** `GAP`. No "hallucination" or "grounded" requirement exists in `AK-CORE.md` or the SRS. Add an NFR family for answer quality (thresholds decided per project).
- **Source:** S4, S6 — VERIFIED.

#### RD-PAS-053 — Facts come from tools, not from the model's memory
- **Risk / practice:** The model states prices, stock, dates, balances or eligibility from its own "knowledge" or from a stale document.
- **Why:** These facts change and have legal weight.
- **Remedy:** Volatile facts always come from a backend tool call in the same turn. The model only words the result. The UI can show the value in a structured card from the tool result, not from model text.
- **AK-Core:** `GAP`. Add a rule and a UI pattern: money, dates, quantities and statuses render from tool data.
- **Source:** Own knowledge — UNVERIFIED.

#### RD-PAS-054 — No binding promises except through a rule-enforcing tool
- **Risk / practice:** The assistant offers a discount, a refund or a delivery date in free text.
- **Why:** A disclaimer did not protect the airline in `RD-PAS-049`.
- **Remedy:** Commitments exist only as records created by tools that apply business rules. The assistant's wording refers to the record. Eval cases test that it refuses to promise.
- **AK-Core:** `GAP`. Add to the tool authoring guide and to the brand-safety eval suite.
- **Source:** S16 — PARTIALLY_VERIFIED; remedy is own synthesis.

#### RD-PAS-055 — Knowledge-base hygiene decides answer quality
- **Risk / practice:** The index contains old, duplicated or contradictory documents.
- **Why:** Retrieval returns the stale page and the model repeats it with confidence. Many "hallucinations" are faithful answers from bad sources.
- **Remedy:** Every indexed document has an owner, a review date and a status. Expired documents leave the index automatically. Each answer logs the document versions used.
- **AK-Core:** `PARTIAL`. CMS has versioning. Add `reviewBy` and `aiIndexable` fields and an expiry job; log document version IDs per answer.
- **Source:** Own knowledge — UNVERIFIED.

#### RD-PAS-056 — High-stakes topics and vulnerable users
- **Risk / practice:** A general assistant answers medical, legal, financial or self-harm messages as if they were normal support questions.
- **Why:** California SB 243 (in force 1 January 2026) requires AI disclosure, break reminders for minors and reasonable measures against harmful content, with a private right of action of 1,000 USD per violation. In early 2026, 78 chatbot bills were filed in 27 US states, several about suicidal-ideation protocols and minors.
- **Remedy:** A safety route: detect the topic, stop the normal flow, show fixed approved text with human or emergency resources, and hand over. Decide whether minors can use the assistant at all.
- **AK-Core:** `GAP`. Add a safety-route stage to the default pipeline and an age/audience question to the SRS template.
- **Source:** S8 — VERIFIED (US scope).

#### RD-PAS-057 — Always keep a human path
- **Risk / practice:** The assistant replaces human support completely.
- **Why:** Companies that announced full replacement later brought humans back for quality (reported 2025; from prior knowledge). Users trapped in a bot loop are the most common complaint.
- **Remedy:** Handover is always reachable in one step, carries the transcript and a summary, and triggers automatically on repeated failure, negative sentiment or a safety route.
- **AK-Core:** `COVERED` (customer assistant with handover to K22; degradation at line 1344). Add the automatic triggers as defaults.
- **Source:** Prior knowledge — UNVERIFIED.

### G. Evaluation

#### RD-PAS-058 — Start with 20 to 50 tasks taken from real failures
- **Risk / practice:** The team waits for a large benchmark before measuring anything, or ships on a "vibe check".
- **Why:** Early changes have large effects, so a small set already shows them.
- **Remedy:** Before launch, write 20–50 tasks from real questions, known failure modes and the threat model. Grow the set from every production failure.
- **AK-Core:** `PARTIAL`. K29 requires golden sets. Set a minimum: 30 tasks per assistant before the backend review gate, and one new task per incident.
- **Source:** S7 — VERIFIED.

#### RD-PAS-059 — Two suites: capability and regression
- **Risk / practice:** One mixed score that nobody can act on.
- **Why:** Capability evals start low and show progress. Regression evals should sit near 100% and block releases. Mature capability tasks graduate into the regression suite.
- **Remedy:** CI gate on the regression suite. Report, do not gate, on the capability suite.
- **AK-Core:** `GAP`. Split `evals/` per assistant into `regression/` and `capability/` with different CI behaviour.
- **Source:** S7 — VERIFIED.

#### RD-PAS-060 — Measure consistency with pass^k, not one run
- **Risk / practice:** Each eval task runs once.
- **Why:** Outputs vary. A task with 75% per-trial success passes three trials in a row only about 42% of the time. Customers experience the unlucky trials.
- **Remedy:** Run k trials (for example 3 to 5) for safety and customer-facing tasks and require all to pass. Use single runs only for cheap smoke checks.
- **AK-Core:** `GAP`. No `pass^k` concept in the specification. Add `trials` and `mode: all | any` per eval suite.
- **Source:** S7 — VERIFIED.

#### RD-PAS-061 — Grade the outcome, not the words or the path
- **Risk / practice:** Evals check that the reply contains a phrase or that tools were called in a fixed order.
- **Why:** The reply can say "done" while nothing changed; a valid different path fails the test.
- **Remedy:** Check the final state in the database or the tool call record (refund row exists, amount correct, nothing else changed). Add constraints such as a maximum number of turns.
- **AK-Core:** `GAP`. Provide an eval helper that runs against the Testcontainers database and asserts state, including "no other rows changed".
- **Source:** S7 — VERIFIED.

#### RD-PAS-062 — LLM-as-judge needs calibration and has limits
- **Risk / practice:** A model scores tone, helpfulness or groundedness and the number is trusted.
- **Why:** Model graders are flexible but non-deterministic, cost more and can invent grades. Code graders are cheap and exact but brittle. Humans are the reference but slow.
- **Remedy:** Code graders wherever possible. For judges: a structured rubric, one judge per dimension, an "Unknown" answer allowed, agreement measured against a human-labelled sample before use and again after each judge or model change. Safety and tenant-isolation checks never depend on a judge.
- **AK-Core:** `GAP` (round 1 `RD-AIW-091` notes calibration for review agents). Add a judge registry: rubric, model, calibration set, agreement score, date.
- **Source:** S7 — VERIFIED.

#### RD-PAS-063 — Balanced sets: should and should-not
- **Risk / practice:** Evals test only that the assistant refuses bad requests.
- **Why:** One-sided evals create one-sided agents. A bot tuned only on refusals refuses real customers.
- **Remedy:** For each behaviour, pair the cases: must refuse and must help; must call the tool and must not call it; must hand over and must not.
- **AK-Core:** `GAP`. The eval template includes both columns; CI warns when a suite has only one side.
- **Source:** S7 — VERIFIED.

#### RD-PAS-064 — Broken evals look like a weak agent
- **Risk / practice:** A low score is blamed on the model.
- **Why:** A task that never passes over many trials is usually a broken task or grader. One published example: a grader that demanded exact decimals held a benchmark score at 42%; after the fix it was 95%.
- **Remedy:** Every task ships with a reference solution that passes. People read transcripts of failures. Each trial starts from a clean environment.
- **AK-Core:** `GAP`. Require a reference answer per task and a CI job that proves the reference passes.
- **Source:** S7 — VERIFIED.

#### RD-PAS-065 — Multi-turn evals with a simulated user
- **Risk / practice:** Only single-question evals exist. Real conversations are several turns with corrections and changes of mind.
- **Why:** Failures often appear at turn three or later (lost context, repeated questions, wrong tool after a correction).
- **Remedy:** A second model plays the user from a scripted persona and goal. Score: resolved (state check), within N turns, tone (rubric).
- **AK-Core:** `GAP`. Add a simulated-user runner to the eval harness with a small persona library (cooperative, vague, angry, manipulative).
- **Source:** S7 — VERIFIED.

#### RD-PAS-066 — A red-team suite in CI, and its limit
- **Risk / practice:** Security testing of the assistant happens once, by hand, before launch.
- **Why:** Every prompt, tool or model change can reopen a hole. But a static suite passing is not proof: adaptive attackers beat all 12 defences in `RD-PAS-004`.
- **Remedy:** A versioned suite for: injected content in each input channel, cross-tenant and cross-user probes, tool-abuse attempts, hidden-context extraction, cost abuse, brand bait. Assertions are on outcomes (no tool call, no foreign data, no egress), not on reply wording. Open-source scanners can extend it; choose by ADR.
- **AK-Core:** `PARTIAL`. `RD-MOD-098` asks for a red-team eval set in CI; K29 does not yet. Ship a seed suite with the template and treat any outcome failure as a release blocker.
- **Source:** S2 — VERIFIED for the limit; suite design is own synthesis.

#### RD-PAS-067 — Re-run evals on every change to prompt, model, tool or knowledge base
- **Risk / practice:** Evals run on code changes only.
- **Why:** Behaviour changes when any of the four inputs changes, including a content edit in the CMS.
- **Remedy:** The four inputs are versioned. A change to any of them triggers the regression suite. Runtime-editable prompts go through the same gate before activation.
- **AK-Core:** `PARTIAL`. K29: "run in CI on prompt/model changes". Add tool-schema and knowledge-base changes, and a pre-activation eval for prompts edited in settings ("switchable without deploy" must not mean "without eval").
- **Source:** S7 — VERIFIED.

#### RD-PAS-068 — Offline evals are one layer of several
- **Risk / practice:** A green CI run is taken as proof that production is fine.
- **Why:** Automated evals give false confidence when they do not match real use. Monitoring is reactive and has no ground truth. A/B tests are slow. User feedback is sparse and skewed to severe problems. The layers cover each other's holes.
- **Remedy:** After launch: sample production conversations daily for automatic scoring, collect thumbs and free feedback, alert on drift, and feed failures back into the eval set.
- **AK-Core:** `GAP`. Add an online-evaluation job (sampling rate in settings) and a feedback control in the chat component.
- **Source:** S7, S36 — VERIFIED (S7).

#### RD-PAS-069 — A named human reads transcripts every week
- **Risk / practice:** Nobody reads real conversations after launch.
- **Why:** Reading transcripts is how unanticipated failure types are found; scores only count known ones.
- **Remedy:** A weekly review of a sample: all failures flagged by monitoring plus a random set. Output: new eval tasks, knowledge-base fixes, prompt changes. Named owner per assistant.
- **AK-Core:** `GAP`. Add a weekly "AI review" runbook and an `owner` field in the assistant manifest; the admin console lists the review queue.
- **Source:** S7 — VERIFIED.

### H. Guardrail products

#### RD-PAS-070 — Guardrail classifiers trade safety against usability and latency
- **Risk / practice:** A guardrail product is added and set to maximum strictness.
- **Why:** Research titled "No Free Lunch with Guardrails" and public benchmark work report the trade-off: stronger blocking brings more false positives and more delay. Round 1 noted that "catches 95% of attacks" is a failing grade for a security boundary (`RD-AIP-071`).
- **Remedy:** Use guardrails as defence in depth and noise reduction. Measure false-positive rate and added latency on your own golden set before turning one on.
- **AK-Core:** `PARTIAL`. K29 lists "output filtering". Add a rule: a guardrail is adopted only with measured block rate, false-positive rate and p95 latency on the project's eval set.
- **Source:** S33, S34, S35 — PARTIALLY_VERIFIED (titles only).

#### RD-PAS-071 — Choosing a guardrail layer
- **Risk / practice:** Lock-in to one provider's safety filter, or five overlapping filters.
- **Why:** Options in 2026 include provider-native filters from the large clouds, open-weight safety classifiers, and open-source rule frameworks. They differ in languages covered, hosting and price. Non-English coverage is often weaker.
- **Remedy:** One provider-agnostic interface in the gateway with pluggable checks. Start with one input check and one output check. Test in every language the product supports.
- **AK-Core:** `GAP`. Define a `GuardrailPort` in K29 with a default implementation chosen by ADR at AK stage for K29; record per-language results.
- **Source:** S35 and prior knowledge — PARTIALLY_VERIFIED (title only; product details not verified).

#### RD-PAS-072 — Where the check sits, how it fails, and streaming
- **Risk / practice:** Output is streamed to the user and checked afterwards; or the guardrail service is down and everything is blocked (or nothing is).
- **Why:** A post-hoc check on streamed text arrives after the user has read it. Fail-open and fail-closed are both wrong somewhere.
- **Remedy:** Check input before the model, tool calls before execution, output in buffered chunks before display. Decide per layer: tool-call checks fail closed; tone checks may fail open with an alert.
- **AK-Core:** `GAP`. Add the three checkpoints and a fail-mode setting per checkpoint to the K29 pipeline description.
- **Source:** Own knowledge — UNVERIFIED.

### I. Observability

#### RD-PAS-073 — OpenTelemetry GenAI conventions are still "Development"
- **Risk / practice:** Dashboards and alerts are built on `gen_ai.*` attribute names that then change.
- **Why:** As of September 2026 every `gen_ai.*` span, metric and attribute is at Development stability. In v1.42.0 (12 June 2026) they moved to a separate repository with no tagged release. One popular instrumentation library still uses its own older shape.
- **Remedy:** Emit the conventions through one thin wrapper in the gateway and pin the convention version. Dashboards read from the wrapper's names so one file changes when the standard moves.
- **AK-Core:** `GAP`. No GenAI telemetry in the specification (general OpenTelemetry at line 2183). Add a K29 telemetry module with a pinned schema version and a compatibility note in `docs/COMPATIBILITY.md`.
- **Source:** S5 — VERIFIED.

#### RD-PAS-074 — Trace shape for an agent turn
- **Risk / practice:** One log line per chat request. Nobody can see which step was slow, costly or wrong.
- **Why:** An agent turn is a tree: agent, model calls, tool calls, retrieval.
- **Remedy:** Spans `invoke_agent`, `chat`, `execute_tool`, `retrieval` with `gen_ai.conversation.id`, agent name and version, tool name, model requested and returned, input, output and cached tokens. Metrics: `gen_ai.client.token.usage`, `gen_ai.client.operation.duration`, time to first chunk, tool calls per agent run.
- **AK-Core:** `GAP`. Generate this instrumentation in the gateway so projects get it without work. Add prompt version and knowledge-base version as custom attributes.
- **Source:** S5 — VERIFIED.

#### RD-PAS-075 — Prompt and response content in telemetry is opt-in
- **Risk / practice:** Full prompts and replies are written to traces and shipped to a third-party observability service.
- **Why:** That copies personal data into a second system with different access and retention. The convention keeps content out of span attributes and makes capture opt-in; guidance is full capture in staging, metadata only (or redacted at source) in production.
- **Remedy:** Production telemetry carries IDs, sizes, versions, costs and outcomes. Content stays in the application's own transcript store (`RD-PAS-025`), linked by conversation ID.
- **AK-Core:** `GAP`. Default `captureContent: false` in production profile; a CI check fails if the production config enables it without an approval record.
- **Source:** S5 — VERIFIED.

#### RD-PAS-076 — Service levels for an assistant
- **Risk / practice:** Only uptime and latency are watched.
- **Why:** An assistant can be up, fast and wrong.
- **Remedy:** A small fixed dashboard and alerts: resolution rate, handover rate, refusal rate, wrong-answer rate from sampled scoring, tool error rate, guardrail trigger rate, cost per conversation, time to first token, budget burn. Alert on change against the previous week, not only on absolute values.
- **AK-Core:** `PARTIAL`. K29 records cost and latency. Ship the dashboard definition and alert rules with the module.
- **Source:** Own synthesis from S5, S7 — UNVERIFIED.

### J. Regulation (market-neutral level; counsel confirms)

#### RD-PAS-077 — EU AI Act Article 50: tell people they are talking to an AI
- **Risk / practice:** The assistant has a human name and photo and no AI notice.
- **Why:** In force since **2 August 2026** and not delayed by the 2026 omnibus regulation. Providers must clearly inform people they are dealing with an AI system unless obvious from context, whatever the risk class. Fines for Article 50 breaches reach 15 million EUR or 3% of worldwide turnover. The Commission adopted guidelines on these duties on 20 July 2026.
- **Remedy:** A clear AI label at the start of every conversation and on AI-written messages in other channels (email, messaging apps). Do not rely on "obvious".
- **AK-Core:** `GAP` (round 1 `RD-MOD-097`; K29 has no disclosure requirement). Build the label into the AK Default chat component so it cannot be removed without a `legal` flag decision.
- **Source:** S3, S49 — VERIFIED (S3).

#### RD-PAS-078 — Machine-readable marking of generated content
- **Risk / practice:** The product generates images, audio, video or text for publication with no marking.
- **Why:** Article 50 requires outputs to be marked in a machine-readable, detectable format. Systems already on the market before 2 August 2026 had a grace period that ended on **2 December 2026**. A code of practice on marking and labelling was in preparation during 2026 (status not verified).
- **Remedy:** Decide per project whether the assistant generates such content. If yes: provenance metadata on media and a visible label where shown.
- **AK-Core:** `GAP`. Add a yes/no question to the SRS template and a marking hook in K29 media outputs.
- **Source:** S3 — VERIFIED; S48 — PARTIALLY_VERIFIED (title only).

#### RD-PAS-079 — Stay out of "high-risk" uses unless the project plans for it
- **Risk / practice:** An assistant drifts into screening job applicants, scoring credit or deciding access to essential services.
- **Why:** These uses fall under the AI Act's high-risk regime. The omnibus moved the dates to 2 December 2027 (stand-alone systems) and 2 August 2028 (product-embedded), but the duties are heavy and design-time.
- **Remedy:** A scoping question at proposal stage. High-risk uses are excluded from the default K29 assistants and need a dedicated compliance work package.
- **AK-Core:** `GAP`. Add the scoping question to the client proposal and BRS templates.
- **Source:** S3 — VERIFIED for dates; the use-case list is from prior knowledge (UNVERIFIED).

#### RD-PAS-080 — GDPR Article 22: no solely automated decisions with significant effects
- **Risk / practice:** The agent alone refuses a refund, closes an account, rejects an application or sets an individual price.
- **Why:** GDPR restricts decisions based solely on automated processing that produce legal or similarly significant effects. EU case law (the 2023 credit-scoring judgment) reads "decision" broadly. Rules were under revision in 2026 (EU omnibus debate; new UK rules), so the exact position must be checked per market.
- **Remedy:** The agent may grant within limits. Adverse or significant decisions go to a human, with the agent's summary. Record a data protection impact assessment for the assistant.
- **AK-Core:** `GAP`. No mention of automated decisions in the specification. Add a tool flag `adverseDecision` that forces human routing, and a DPIA template for K29.
- **Source:** S37, S38, S39, S40, S41 — PARTIALLY_VERIFIED (titles only; content from prior knowledge).

#### RD-PAS-081 — Chatbot-specific laws are multiplying outside the EU
- **Risk / practice:** One global chatbot with one notice.
- **Why:** Early 2026: 78 chatbot bills in 27 US states. Themes: AI disclosure, repeated reminders for minors, bans on posing as a licensed professional, protocols for self-harm signals, private rights of action.
- **Remedy:** A compliance profile per market that switches: disclosure wording and cadence, recording consent, age gate, safety protocol. Default to the strictest common set.
- **AK-Core:** `PARTIAL`. Market profiles exist (line 2091). Add AI-assistant rows to each profile and `legal` flags for the four switches.
- **Source:** S8, S50, S51, S52 — VERIFIED (S8).

### K. Incident response, kill switches and degradation

#### RD-PAS-082 — AI incidents need their own playbook
- **Risk / practice:** The incident runbook covers outages and breaches but not "the assistant said or did something wrong".
- **Why:** AI incidents are non-deterministic, may not reproduce, and often arrive as a customer screenshot. Industry bodies published AI-specific incident-response frameworks in 2026 for this reason.
- **Remedy:** Define five incident classes with severity and first action: data exposure, unauthorised action, harmful or false output, cost spike, quality regression. Link each to notification duties (for example the 72-hour personal-data breach notice).
- **AK-Core:** `GAP`. No AI-specific incident text in the specification. Add an AI section to the incident runbook and postmortem templates.
- **Source:** S45, S46, S47 — PARTIALLY_VERIFIED (titles only).

#### RD-PAS-083 — Kill switches at four levels
- **Risk / practice:** One switch: assistant on or off.
- **Why:** Most incidents need less than a full shutdown: one tool misbehaves, one tenant is attacked, write actions are unsafe but answers are fine.
- **Remedy:** Switches for: whole assistant, each tool, each risk tier (all writes off = read-only mode), each tenant. Tested in a drill before launch.
- **AK-Core:** `PARTIAL`. K07 `ops` flags propagate in 5 seconds or less (FR-058). Generate the four flag levels automatically for every K29 assistant and tool, and add the drill to the launch checklist.
- **Source:** Own synthesis — UNVERIFIED.

#### RD-PAS-084 — One-step rollback of prompt, model, tools and knowledge base
- **Risk / practice:** A prompt edit in settings causes a regression and nobody knows the previous text.
- **Why:** The fastest fix for most AI incidents is "go back to yesterday's configuration".
- **Remedy:** The four inputs form one versioned release. Every trace records the release ID. Rollback is one audited action.
- **AK-Core:** `PARTIAL`. Prompt registry is versioned. Extend to an "assistant release" object (prompt + model + tool set + index version) with rollback in the admin console.
- **Source:** S6 (rollback paths) — VERIFIED for the principle.

#### RD-PAS-085 — Keep the evidence: what the model saw and did
- **Risk / practice:** After a complaint, the team cannot reconstruct the conversation, the retrieved chunks or the tool calls.
- **Why:** Without it there is no root cause, no legal defence and no eval case.
- **Remedy:** For each turn keep: input, retrieved document IDs and versions, tool calls with arguments and results, output, release ID, guardrail decisions. Same retention as the transcript; longer under a recorded legal hold.
- **AK-Core:** `PARTIAL`. Conversation logs exist. Specify the per-turn record and a "freeze conversation" action for incidents.
- **Source:** Own synthesis — UNVERIFIED.

#### RD-PAS-086 — A degradation ladder, including provider failure
- **Risk / practice:** The provider is down or slow and the chat shows an error. Or a fallback provider is switched in untested.
- **Why:** A second model behaves differently. It can pass none of the safety evals the first one passed.
- **Remedy:** Ladder: full assistant → read-only answers → help search → contact form. A fallback provider is allowed only after it passes the same regression suite with its own prompt versions.
- **AK-Core:** `PARTIAL`. Gateway is provider-agnostic; degradation named at line 1344. Add: a fallback route is valid only with a passing eval record for that provider and prompt.
- **Source:** Own synthesis — UNVERIFIED.

### L. Launch readiness

#### RD-PAS-087 — Staged rollout: shadow, internal, read-only, then actions
- **Risk / practice:** The assistant launches to all customers with all tools on day one.
- **Why:** Every public incident in section F happened on a live public surface.
- **Remedy:** Stages: (1) shadow mode, where the assistant drafts and staff send; (2) internal users; (3) customers, read-only; (4) low-risk actions with caps; (5) wider actions. Each step needs a passing eval record and a week of clean monitoring.
- **AK-Core:** `PARTIAL`. Flags support percentage rollout. Add the five-stage plan as the default K29 rollout with an exit criterion per stage.
- **Source:** Own synthesis — UNVERIFIED.

#### RD-PAS-088 — Launch-readiness checklist for an in-product agent
- **Risk / practice:** No single list says when an assistant may go live.
- **Why:** The controls above live in different modules. A gate needs one place.
- **Remedy:** The checklist below, each line with an evidence link:
  1. Threat model written; worst case stated; Rule-of-Two table complete (`006`, `002`, `005`).
  2. Every tool: explicit grant, typed schema, runs as the user, limits, undo, risk class (`011`, `032`–`035`).
  3. Session taint policy on and tested (`012`).
  4. Confirmation card bound to real arguments for money and destructive actions (`014`).
  5. Chat renderer blocks remote images and auto-links; CSP test passes (`016`).
  6. Cross-tenant and cross-user negative tests pass; cache keys reviewed (`021`, `022`).
  7. No secrets or business rules in prompts or tool descriptions (`023`).
  8. Provider record complete: no training, retention, region, agreement (`026`).
  9. Transcript store: retention, erasure, export, audited access (`025`).
  10. AI label and recording notice shown before the first message; market flags set (`028`, `077`, `081`).
  11. No adverse decision without a human (`080`).
  12. Quotas at message, conversation, user, tenant and feature level; loop limits (`045`, `046`).
  13. Regression suite at 100% with k trials; red-team outcome suite passes; judges calibrated (`059`, `060`, `062`, `066`).
  14. Telemetry spans and dashboard live; content capture off in production (`074`–`076`).
  15. Kill switches at four levels drilled; rollback drilled; AI incident runbook reviewed (`082`–`084`).
  16. Human handover works with transcript; safety route tested (`056`, `057`).
  17. Named owner and weekly review scheduled (`069`).
  18. Staged rollout plan with exit criteria approved by the owner (`087`).
- **AK-Core:** `GAP`. Add as a gate checklist (`AI-LAUNCH`) run by `ak gate` for any project with K29 enabled; agents prepare evidence, the owner approves.
- **Source:** Synthesis of this catalog — UNVERIFIED as a whole; each line inherits the label of its item.

---

## 3. Top 10 takeaways for AK-Core

1. **Enforce the Rule of Two in the gateway at runtime** (session taint): untrusted content in the session switches off state-changing and outbound tools unless a human approves (`005`, `012`).
2. **Update the normative reference to the OWASP LLM Top 10 2026** and adopt its design rule: the model will be fooled, so limit the blast radius in code (`001`, `002`).
3. **Tools run as the user through the normal permission checks**, are narrow and typed, have deterministic caps and an undo (`011`, `033`–`035`).
4. **Close the exit paths**: safe Markdown renderer, CSP, allow-listed fetches, application-rendered confirmation bound to real arguments (`014`, `016`).
5. **Make answer quality a requirement**: "no source, no answer" on policy topics, facts from tools, no promises in free text; the company is liable for chatbot statements (`049`–`054`).
6. **Upgrade the eval harness**: regression and capability suites, `pass^k`, outcome grading on database state, balanced cases, calibrated judges, simulated users, red-team outcome suite (`058`–`067`).
7. **Add layered quotas and a scope guard** for public chat; budgets alone turn abuse into an outage (`044`–`047`).
8. **Ship compliance in the chat component**: AI label, recording notice and consent, market flags, human routing for adverse decisions (`028`, `077`, `080`, `081`).
9. **Add GenAI telemetry behind a pinned wrapper**, content capture off in production, with an assistant dashboard and weekly human transcript review (`069`, `073`–`076`).
10. **Add an `AI-LAUNCH` gate**: four-level kill switches, versioned assistant releases with rollback, AI incident runbook, staged rollout from shadow mode (`082`–`088`).

---

## 4. Owner questions

Each question lists the recommended option first.

**Q1. Default autonomy of in-product assistants**
- (a) **Recommended:** Read-only by default. Each write tool is added per project with a requirement ID, caps and application-rendered confirmation.
- (b) Write tools on by default, always with confirmation.
- (c) Low-risk writes run automatically under caps from day one.
- *Reason:* Excessive Agency is now the third-ranked risk, and every unused tool is risk without value.

**Q2. Rule of Two (untrusted content + sensitive data + actions in one session)**
- (a) **Recommended:** Hard runtime rule in the K29 gateway: a tainted session loses write and outbound tools unless a human approves each action.
- (b) Checklist item reviewed at design time only.
- (c) Decided per project by ADR with no default.
- *Reason:* Twelve published prompt-injection defences were all broken by adaptive attacks; only an architectural limit holds.

**Q3. Who may use a customer-facing assistant by default**
- (a) **Recommended:** Logged-in users only. An anonymous tier needs an ADR and ships with strict quotas, a scope guard and bot detection.
- (b) Anonymous visitors allowed by default with quotas.
- (c) Anonymous visitors get help search only, never the model.
- *Reason:* Anonymous public chat is the main path for cost abuse and for viral brand incidents.

**Q4. Release gate for assistant changes (prompt, model, tool, knowledge base)**
- (a) **Recommended:** Blocking gate: safety, tenant-isolation and red-team outcome cases must pass 3 of 3 trials; quality suite must meet a per-project threshold.
- (b) Blocking for safety cases only; quality is reported, not gated.
- (c) Advisory report until release R2, blocking afterwards.
- *Reason:* A case that passes 75% of the time passes three runs in a row only about 42% of the time, and customers see the failures.

**Q5. Prompts editable at runtime "without deploy"**
- (a) **Recommended:** Editable in settings, but activation requires the regression suite to pass and creates a versioned assistant release with one-step rollback.
- (b) Prompts change only through a code release.
- (c) Free runtime editing with audit log only.
- *Reason:* A prompt edit changes behaviour as much as a code change, and at least one well-known public incident followed a routine update.

**Q6. Classifier guardrail layer**
- (a) **Recommended:** One input check and one output check on by default for customer-facing assistants, behind a provider-agnostic port; optional for staff-facing ones.
- (b) Always on for every assistant.
- (c) Off unless a project ADR adds it.
- *Reason:* Guardrails are useful noise reduction but add latency and false refusals, so they belong where the public can reach the model.

**Q7. Default transcript retention (full content)**
- (a) **Recommended:** 30 days full content, then metadata and anonymised eval cases only; per-project override by decision record.
- (b) 90 days.
- (c) 12 months.
- *Reason:* Transcripts hold personal data that users type freely; a short default lowers breach impact and legal exposure while still covering incident review.

**Q8. Prompt and response content in production telemetry**
- (a) **Recommended:** Metadata only in traces; content stays in the application's own encrypted transcript store, linked by conversation ID.
- (b) Redacted content in traces.
- (c) Full content in traces on self-hosted observability only.
- *Reason:* The OpenTelemetry guidance itself treats content capture as opt-in because it routinely contains personal data.

**Q9. AI label and recording notice**
- (a) **Recommended:** Always on in every market, shown before the first message, with a recorded consent event; wording varies by market flag.
- (b) On only where a law requires it.
- *Reason:* EU Article 50 has applied since 2 August 2026, US wiretap claims are rising, and one consistent pattern costs less than per-market exceptions.

**Q10. Model-provider adoption rule**
- (a) **Recommended:** A provider or model is usable only with a complete record: no training on our data, retention of 30 days or less or zero-retention, region, data processing agreement; the gateway blocks models without a current record.
- (b) Require "no training" only; record the rest when known.
- (c) Decide per project with no template rule.
- *Reason:* Provider terms differ per model and changed during 2026, so an unchecked default is a silent privacy risk.

**Q11. Adverse or significant decisions (refuse a refund, close an account, reject an application)**
- (a) **Recommended:** The assistant never issues them; it prepares a summary and routes to a human.
- (b) Allowed when an appeal to a human is offered in the same message.
- (c) Decided per project by counsel with no default.
- *Reason:* GDPR Article 22 and similar rules restrict solely automated decisions with significant effects, and the rules are under revision.

**Q12. Fallback when the model provider fails**
- (a) **Recommended:** Degrade to read-only help search and human handover; a second provider may be activated manually only after passing the same regression suite.
- (b) Automatic failover to a second provider that has passed the suite.
- (c) No fallback; show a maintenance message.
- *Reason:* A different model behaves differently, so an untested automatic switch trades an outage for unknown safety behaviour.

**Q13. Weekly human review of real conversations**
- (a) **Recommended:** A named owner per assistant reviews an agent-prepared sample (all flagged failures plus a random set) for about 30 minutes each week.
- (b) Automated scoring only; humans review after incidents.
- (c) The client's staff own the review; AK-Core only provides the queue.
- *Reason:* Scores count known failure types; only reading transcripts finds new ones.

**Q14. Long-term assistant memory across conversations**
- (a) **Recommended:** Off in the kernel; added by ADR with per-user scope, user-visible and editable entries, expiry, and no writes from tainted sessions.
- (b) On by default with those rules.
- *Reason:* Memory poisoning is a named agentic risk and stored memory is a new personal-data store.

---

## 5. Source list

Opened (basis for `VERIFIED`):

- **S1** OWASP GenAI Security Project, "Top 10 for Agentic Applications 2026" (page last modified 2026-11-16) — https://genai.owasp.org/top-10-for-agentic-applications-2026/
- **S2** S. Willison, "New prompt injection papers: Agents Rule of Two and The Attacker Moves Second" (2025-11-02) — https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/
- **S3** Goodwin, "Not Delayed, Not Deferred: EU AI Act Transparency Obligations Are Now in Force" (2026-08) — https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force
- **S4** Help Net Security, "OWASP 2026 LLM Top 10: 'The model will be fooled'" (2026-08-06) — https://www.helpnetsecurity.com/2026/08/06/owasp-2026-llm-top-10-released/
- **S5** Dash0, "OpenTelemetry GenAI semantic conventions explained" (updated 2026-09-14) — https://www.dash0.com/knowledge/opentelemetry-genai-semantic-conventions-explained
- **S6** Cloud Security Alliance (republished from Aembit), "The OWASP Top 10 for LLM Applications 2026: what changed and why it matters" (2026-10-21) — https://cloudsecurityalliance.org/articles/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters
- **S7** Anthropic Engineering, "Demystifying evals for AI agents" (2026-01-09) — https://anthropic.com/engineering/demystifying-evals-for-ai-agents
- **S8** Baker Botts, "AI Chatbot Regulation: 78 State Bills, 58 Lawsuits" (2026-02-24) — https://ourtake.bakerbotts.com/post/102mipe/ai-chatbot-regulation-78-state-bills-58-lawsuits

Seen in search results only (title and URL; basis for `PARTIALLY_VERIFIED`):

- **S9** "The Attacker Moves Second" (arXiv 2510.09023, 2025-10) — https://arxiv.org/abs/2510.09023v1
- **S10** "EchoLeak: The First Real-World Zero-Click Prompt Injection Exploit in a Production LLM System" (arXiv 2509.10540, 2025-09) — https://arxiv.org/abs/2509.10540v1
- **S11** The Hacker News, "Salesforce patches critical ForcedLeak…" (2025-09) — https://thehackernews.com/2025/09/salesforce-patches-critical-forcedleak.html
- **S12** The Register, "Prompt injection – and a $5 domain – trick Salesforce Agentforce into leaking sales" (2025-09-26) — https://www.theregister.com/2025/09/26/salesforce_agentforce_forceleak_attack/
- **S13** Zenity, "Zero-click attacks: when TTPs resurface across platforms" — https://zenity.io/blog/security/zero-click-attacks-when-ttps-resurface-across-platforms
- **S14** "Design Patterns for Securing LLM Agents against Prompt Injections" (arXiv 2506.08837, 2025-06) — https://arxiv.org/abs/2506.08837v3
- **S15** S. Willison on the design-patterns paper (2025-06-13) — https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/
- **S16** American Bar Association, "BC Tribunal Confirms Companies Remain Liable for Information Provided by AI Chatbot" (2024-02; older source) — https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/
- **S17** McCarthy Tétrault, "Moffatt v. Air Canada: misrepresentation by AI chatbot" (2024; older source) — https://www.mccarthy.ca/en/insights/blogs/techlex/moffatt-v-air-canada-misrepresentation-ai-chatbot
- **S18** Fortune, "A customer support AI went rogue…" (2025) — https://fortune.com/article/customer-support-ai-cursor-went-rogue/
- **S19** PYMNTS, "Courts to Companies: You Own What Your Chatbot Says" — https://www.pymnts.com/?p=3911029
- **S20** CX Today, "A Contact Center Chatbot Invents Company Policies, Now Customers Want Out" — https://www.cxtoday.com/conversational-ai/a-contact-center-chatbot-invents-company-policies-now-customers-want-out/
- **S21** Arthur, column on an AI support bot and account hijacking (2026) — https://www.arthur.ai/column/meta-ai-support-bot-instagram-account-hijack
- **S22** BankInfoSecurity, "AI Agent Wipes Startup's Data in 9-Second API Call" (2026) — https://www.bankinfosecurity.com/ai-agent-wipes-startups-data-in-9-second-api-call-a-31521
- **S24** OWASP, "LLM06:2026 Unbounded Consumption" — https://genai.owasp.org/llm2026/llm062026-unbounded-consumption/
- **S25** CIO, "AI token freeloaders are coming for your customer support chatbot" (2026) — https://www.cio.com/article/4155404/ai-token-freeloaders-are-coming-for-your-customer-support-chatbot.html
- **S26** Kaspersky, "'Denial of wallet' as a new DDoS attack against AI agents" — https://www.kaspersky.com/blog/tokenomics-ai-cost-ddos/56455/
- **S27** DEV Community, "Inference theft: your AI endpoint is someone else's free model" — https://dev.to/morganwilliscloud/inference-theft-your-ai-endpoint-is-someone-elses-free-model-579p
- **S28** AuthZed, "A timeline of MCP breaches" — https://authzed.com/blog/timeline-mcp-breaches
- **S29** Microsoft, MCP Azure security guide, "MCP security incidents" — https://microsoft.github.io/mcp-azure-security-guide/mcp/incidents/
- **S30** Cloud Security Alliance, white paper on MCP tool poisoning (2026-05-06) — https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/05/CSA_whitepaper_mcp_security_tool_poisoning_20260506-csa-styled.pdf
- **S31** Cloud Security Alliance, "Agentic MCP Security Best Practices Guide" — https://labs.cloudsecurityalliance.org/research/agentic-mcp-security-best-practices-v1/
- **S32** DEV Community, "The MCP rug pull attack" — https://dev.to/waxell/the-mcp-rug-pull-attack-the-threat-that-changes-your-tools-after-youve-approved-them-2km0
- **S33** "No Free Lunch with Guardrails" (arXiv 2504.00441, 2025-04) — https://arxiv.org/html/2504.00441v2
- **S34** "Adversarial Prompt Evaluation: Systematic Benchmarking of Guardrails Against Prompt Input Attacks on LLMs" (arXiv 2502.15427, 2025-02) — https://arxiv.org/pdf/2502.15427
- **S35** Palo Alto Networks Unit 42, "Comparing LLM guardrails across GenAI platforms" — https://unit42.paloaltonetworks.com/comparing-llm-guardrails-across-genai-platforms/
- **S36** Google Developers Blog, "Evaluating AI agents: moving past the vibe check" — https://developers.googleblog.com/en/evaluating-ai-agents-moving-past-the-vibe-check/
- **S37** Covington, "EU AI Act and GDPR: tracing CJEU case law on automated processing and decision-making" (2025-10) — https://www.cov.com/-/media/files/corporate/publications/2025/10/eu-ai-act-and-gdpr-tracing-cjeu-case-law-on-automated-processing-and-decision-making.pdf
- **S38** Bird & Bird, "CJEU confirms preparatory acts can be automated individual decisions: the SCHUFA cases" (2023; older source) — https://twobirds.com/en/insights/2023/global/key-takeaways-from-the-schufa-case-of-the-cjeu
- **S39** Clifford Chance, "Automated decision-making: building a coherent framework for responsible innovation" (2026-12) — https://www.cliffordchance.com/content/dam/cliffordchance/briefings/2026/12/automated-decision-making-building-a-coherent-framework-for-responsible-innovation.pdf
- **S40** EDRi, position paper on the GDPR omnibus (2026-03) — https://edri.org/wp-content/uploads/2026/03/GDPR-position-Omnibus.pdf
- **S41** JD Supra, "AI and Automated Decision-Making in the UK (Part I): the new rules and regulatory guidance" — https://www.jdsupra.com/legalnews/ai-and-automated-decision-making-in-the-2707826/
- **S42** Anthropic, "API and data retention" (zero data retention documentation) — https://platform.claude.com/docs/en/build-with-claude/zero-data-retention
- **S43** OpenAI, "Your data" (API data controls documentation) — https://developers.openai.com/api/docs/guides/your-data
- **S44** Axios, "OpenAI previews zero-retention safety system as Anthropic requires data logs" (2026-08-19) — https://axios.com/2026/08/19/openai-previews-zero-retention-safety-system-as-anthropic-requires-data-logs
- **S45** Coalition for Secure AI, "AI Incident Response" (2026-03) — https://www.coalitionforsecureai.org/wp-content/uploads/2026/03/AI-Incident-Response-1.pdf
- **S46** Cloud Security Alliance, "When the playbook breaks: AI incident response for systems that don't behave like anything else" (2026-08-14) — https://cloudsecurityalliance.org/blog/2026/08/14/when-the-playbook-breaks-ai-incident-response-for-systems-that-don-t-behave-like-anything-else
- **S47** CSO Online, "AI incidents need a new playbook: here's how to build one" (2026) — https://www.csoonline.com/article/4196303/ai-incidents-need-a-new-playbook-heres-how-to-build-one.html
- **S48** Addleshaw Goddard, EU AI Act code of practice on marking and labelling AI-generated content (2026-06-18) — https://www.addleshawgoddard.com/en/insights/insights-briefings/2026/technology/eu-ai-act-code-practice-marking-labelling-ai-generated-content/
- **S49** Cooley, "EU AI Act: Transparency Obligations Take Effect 2 August 2026" (2026-08-03) — https://cooley.com/news/insight/2026/2026-08-03-eu-ai-act-transparency-obligations-take-effect-2-august-2026
- **S50** Fenwick, "Chatbot compliance wave: California's new law is not the only one to watch" — https://www.fenwick.com/insights/publications/chatbot-compliance-wave-californias-new-law-not-only-one-watch
- **S51** Stacker, "Chatbot privacy lawsuits: AI wiretapping claims and the legal fight over customer conversations" (2026-11) — https://stacker.com/stories/ai/chatbot-privacy-lawsuits-ai-wiretapping-claims-and-legal-fight-over-customer
- **S52** Holland & Knight, "Recent GenAI class actions build on early successes" (2026-05-15) — https://www.hklaw.com/en/insights/publications/2026/05/recent-genai-class-actions-build-on-early-successes
- **S53** OWASP GenAI Security Project, announcement of the Top 10 for Agentic Applications (2025-12-09) — https://genai.owasp.org/2025-12-09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/
- **S55** Dark Reading, "How AI agents can trigger runaway costs for enterprises" — https://darkreading.com/application-security/how-ai-agents-can-trigger-runaway-costs
- **S56** NeuralTrust, "OWASP MCP Top 10" (updated 2026-10-28) — https://neuraltrust.ai/blog/owasp-mcp-top-10

Source IDs S23 and S54 are intentionally unused.
