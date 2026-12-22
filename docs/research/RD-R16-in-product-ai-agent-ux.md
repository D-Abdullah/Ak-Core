---
title: "RD-R16 — In-product AI agent: user experience and product design"
date: 2026-12-18
status: "RESEARCH (non-normative)"
author: rd-pau
scope: "UX of AI assistants and agents embedded in websites and products: placement, onboarding, streaming, agent progress, confirmation and undo, citations, errors, handoff, feedback, memory and privacy controls, accessibility, RTL, mobile, voice, generative UI, trust, disclosure, abandonment, metrics"
item_count: 84
target_count: "about 80"
id_prefix: RD-PAU
---

# RD-R16 — In-product AI agent: user experience and product design

## 1. Header

- **Date:** 2026-12-18. **Status:** `RESEARCH (non-normative)`. Nothing here changes the specification. Changes go through a change request (P20).
- **Scope.** The user-facing side of an AI assistant or agent that lives inside a product built on AK-Core: kernel module K29 "AI Gateway & Assistants" (`AK-CORE.md` lines 1132–1142) and the AK Default component `AssistantChat` (`design/ak-default/components/AssistantChat/README.md`, DS-38).
- **Out of scope (already covered, not repeated).** Architecture, tools, budgets, streaming protocol and latency budgets: `RD-R14` (`RD-PAA-*`). Prompt injection, safety, evals, legal duties, incident response: `RD-R15` (`RD-PAS-*`). Where an item touches those, it gives only the UX side and points to the wave-1 ID.
- **Method.** Web search and fetch on 2026-12-18. Each item is compared with the K29 text and the `AssistantChat` component document, then tagged `COVERED`, `PARTIAL` or `GAP` (one item, RD-PAU-063, is tagged `CONFLICT` because a source disagrees with the current component). The comparison used `grep` and the one component file; the specification was not read in full.
- **Budget used (honest count).** WebSearch: 18 of 18. WebFetch: 8 of 8. No subagents. No other web tool.
- **Limitations.**
  - The search tool returned titles and URLs only, with no snippets. An item labelled `PARTIALLY_VERIFIED` rests on a URL and title that exist plus my own knowledge. The page was not opened.
  - The fetch tool returns an answer written by a small model that read the page. Seven of the eight fetched pages reached me as such an extraction; only the Apple page (S6) arrived as full text. Several were stored copies. A `VERIFIED` label means "the fetched extraction supports the claim", not "I read every line".
  - Opened: S1–S8 only. Not opened: Microsoft HAX guidelines, Google People + AI Guidebook, Baymard, every arXiv paper, every forum thread, every vendor metric page, every source on voice, memory, mobile keyboards and RTL. Items that lean on them say so.
  - Google PAIR and Baymard were named in the task. I had no budget left to search or open either, so nothing in this file is attributed to them.
  - WCAG success-criterion numbers and browser behaviour are quoted from memory and were not checked against w3.org or browser documentation in this run.
  - S8 is a vendor blog from 2023 that promotes the vendor's own metric. S3 states that its metric thresholds are "representative benchmarks", not measured norms.
  - Numeric targets marked "proposal" are my suggestions, not sourced facts.
  - The study in S1 is qualitative with 9 participants. Treat its findings as direction, not as rates.
- **Untrusted content.** No fetched page contained instructions aimed at this agent.
- **Confidence labels.** `VERIFIED` = source opened and it supports the claim. `PARTIALLY_VERIFIED` = title and URL only, or the source supports part of the claim. `UNVERIFIED` = from my own knowledge; no source opened.
- **Counts.** 84 items: 44 `VERIFIED`, 20 `PARTIALLY_VERIFIED`, 20 `UNVERIFIED`. Where a `VERIFIED` item also contains a proposal, the source line says so.

Sources are cited by key (`S1`…`S52`, `L1`, `L2`); the list is in section 5.

### AK-Core baseline (what already exists)

- **K29** (L2): streaming; tools with a risk level and mandatory confirmation for write, money and destructive tools; retrieval with "citations shown to users"; a customer support assistant "with human handover to K22"; an admin assistant; an eval harness. It says nothing about placement, onboarding, progress display, undo, feedback, memory controls, accessibility or UX metrics.
- **`AssistantChat`** (L1): variants `conversation` and `writing`; `role="log" aria-live="polite"` on the message list; assistant messages announced when complete, not token by token; Enter sends, Shift+Enter adds a line, Escape stops generating; sources on every factual answer; feedback buttons with `aria-pressed`; states `writing`, `error` (inline, Retry, draft kept) and `action proposal` (explicit confirm button); "Don't: human names or faces for the AI"; token `--size-chat` (720px).
- Related components that exist: `CommandPalette`, `Drawer`, `BottomSheet`, `FAB`, `InlineMessage`, `Toast`, `EmptyState`, `ErrorState`, `PermissionPriming`, `ConsentBanner`, `OfflineBanner`, `Skeleton`.

### Category summary

| # | Category | IDs | Items |
|---|---|---|---|
| A | Whether and where the assistant lives | 001–010 | 10 |
| B | Onboarding, discoverability, capability disclosure | 011–017 | 7 |
| C | Composer and input | 018–020 | 3 |
| D | Streaming, latency and response rendering | 021–029 | 9 |
| E | Agent progress, plans and actions | 030–038 | 9 |
| F | Citations, trust and AI disclosure | 039–046 | 8 |
| G | Errors, refusals and fallback | 047–049 | 3 |
| H | Human handoff | 050–054 | 5 |
| I | Feedback collection | 055–056 | 2 |
| J | History, memory and privacy controls | 057–060 | 4 |
| K | Accessibility of chat interfaces | 061–070 | 10 |
| L | RTL, multilingual input and mobile | 071–074 | 4 |
| M | Voice | 075–076 | 2 |
| N | Generative UI | 077–080 | 4 |
| O | Abandonment and metrics | 081–084 | 4 |

## 2. Catalog

### A. Whether and where the assistant lives

#### RD-PAU-001 — A chatbot with no job that the product does not already do
- **Problem:** A chat assistant is added because it is new, not because users have a problem that search, filters and navigation leave unsolved.
- **Why it matters:** In a 2026 moderated study of eight live site assistants, users rarely used them, often had not noticed them, and could not see what they offered beyond existing features or a general AI tool.
- **Remedy:** Before building, name the unsolved problem. Good fits found in the study: quick product-specific questions on a dense page, expert-style clarifying questions, and questions that depend on personal context.
- **AK-Core:** `GAP`. Add an "assistant job statement" field to the PRD template: the user problem, why search/filters/navigation do not solve it, and the pages where it applies. K29 enablement (`justifiedBy`) must reference it.
- **Source:** S1 (2026-03-20, opened). **VERIFIED**

#### RD-PAU-002 — Chat that re-implements search, filters or navigation
- **Problem:** The assistant answers "find me X" by showing a few items in a conversation.
- **Why it matters:** The study found chat slower and more effortful than the existing path. One assistant needed two prompts with waits of several seconds for information a participant found in about five seconds through navigation. One assistant told the user how to use search, asked for dates, then sent him back to search; he said he was "wasting my time".
- **Remedy:** Do not duplicate browse and filter in chat. When intent is "find", apply the filters and open the real results page. Measure time-to-answer against the non-AI path for the same task; ship only if the assistant is not slower.
- **AK-Core:** `GAP`. Add a `navigate` result type to the K29 event contract (deep link with filters applied) and an acceptance check: "top 10 assistant tasks timed against the baseline path".
- **Source:** S1 (opened). **VERIFIED**

#### RD-PAU-003 — The launcher is invisible: small icon, no label, low contrast
- **Problem:** The entry point is a small unlabelled icon in a corner, sometimes next to a second chat icon.
- **Why it matters:** Regular customers in the study had never noticed the feature. One thought the icon was "just a graphic". Participants liked that it stayed out of the way but said it was too easy to ignore.
- **Remedy:** A visible size, a text label that says what it does, and contrast against the page. One assistant entry point per page. Use the same position across the product.
- **AK-Core:** `GAP`. Ship an `AssistantLauncher` component: label required (no icon-only variant on desktop), minimum hit area `--ak-hit`, contrast check, lint rule "one launcher per page".
- **Source:** S1 (opened). **VERIFIED**

#### RD-PAU-004 — Only a floating corner bubble, never offered in context
- **Problem:** The assistant is available everywhere in the same generic way and nowhere at the moment it would help.
- **Why it matters:** Users do not experiment to discover value. If the benefit is not obvious at once, they leave.
- **Remedy:** Surface the assistant where it is relevant: on dense pages (policies, specifications, plans) and after prolonged browsing without action. Use a context-specific invitation such as "Not sure which plan covers you? I can help you compare" instead of "How can I help you?".
- **AK-Core:** `GAP`. Add a `ContextualAssistantPrompt` slot to page templates, declared per page in the page map with its trigger and its opening sentence in each locale.
- **Source:** S1 (opened). **VERIFIED**

#### RD-PAU-005 — The surface is chosen by habit, not by task
- **Problem:** Teams default to a floating widget without comparing surfaces.
- **Why it matters:** Each surface fails in a known way. Floating window: covers content, cramped, weak on mobile. Side panel: needs width, squeezes the page. Full page: loses page context. Inline action: no place for follow-up. Command palette: hidden from non-expert users and unclear whether input is a command or a question.
- **Remedy:** A decision table. Help and questions about the current page → side panel (desktop) or bottom sheet (mobile). Transforming selected content → inline action. Long research or agent tasks → full page with history. Expert shortcuts in admin → command palette with a clearly separate "Ask" mode. Avoid a small floating window as the main surface.
- **AK-Core:** `PARTIAL`. `AssistantChat`, `CommandPalette`, `Drawer` and `BottomSheet` exist; no rule connects them. Add the decision table to the DS and four layout variants: `panel`, `sheet`, `page`, `inline`.
- **Source:** Own synthesis; S27–S29 found by title only (design-system and vendor placement guides). **PARTIALLY_VERIFIED**

#### RD-PAU-006 — Inline AI actions without review, retry or revert
- **Problem:** "Rewrite", "summarise" or "fill" replaces the user's content in place with no way back.
- **Why it matters:** Users lose their own text and stop trusting the feature. Platform guidance says to put controls such as Edit, Undo, Retry or Adjust near generated content and to confirm when a correction took effect.
- **Remedy:** Show the proposal next to or over the original with Accept, Retry and Discard. Keep the original until Accept. After Accept, keep Undo. Offer alternatives when one result may not match intent.
- **AK-Core:** `GAP`. Ship `InlineAiAction` (states: idle, generating, proposal, accepted, discarded, error) and an `AiDiff` view. Rule: no inline action writes to a saved record without an explicit Accept.
- **Source:** S6 (updated 2026-06-08, opened). **VERIFIED**

#### RD-PAU-007 — The launcher collides with other fixed elements
- **Problem:** The launcher or panel overlaps the cookie banner, a floating action button, the bottom tab bar, toasts or the device safe area.
- **Why it matters:** Primary actions get covered (for example a checkout button on a small screen), and stacked overlays trap focus.
- **Remedy:** One owner for the bottom corner and edge. Define the stacking order and offsets as tokens. The launcher moves or hides while a consent banner, dialog or keyboard is open. Load the assistant code only on first open, so it does not slow the page.
- **AK-Core:** `PARTIAL`. Z-index tokens exist (`--z-overlay`, `--z-modal`, `--z-toast`). Add a "fixed-edge occupancy" rule to the DS and a Playwright check at each catalog viewport that the launcher overlaps no interactive element. Lazy-load is consistent with the third-party-script item in `RD-R2`.
- **Source:** Own experience; no source opened. **UNVERIFIED**

#### RD-PAU-008 — Help mechanism moves between pages (WCAG 2.2 SC 3.2.6)
- **Problem:** The chat launcher appears in different places, or only on some pages, relative to other help links.
- **Why it matters:** WCAG 2.2 Consistent Help (Level A) requires help mechanisms repeated across pages, including automated contact mechanisms, to appear in the same relative order. AK-Core's default is WCAG 2.2 AA.
- **Remedy:** Put launcher, help-centre link and contact link in one fixed order in the layout shell, not per page.
- **AK-Core:** `GAP`. Add to the DS accessibility QA: "help mechanisms (K21 help, K22 contact, K29 assistant) keep the same relative order on every page" with an automated DOM-order check.
- **Source:** WCAG 2.2 SC 3.2.6, quoted from memory, not opened. **UNVERIFIED**

#### RD-PAU-009 — The assistant does not know the page, or forgets when the page changes
- **Problem:** The conversation resets on navigation, or the assistant asks which product the user means while the user is looking at it.
- **Why it matters:** In the study users were surprised and impressed when the assistant knew the current product and followed them from page to page. Without that, it adds effort instead of removing it.
- **Remedy:** Keep the conversation across route changes. Send a typed page context (route, entity type, entity ID) with each turn. Show it as a removable chip ("About: this order") so the user can see and clear what the assistant is using.
- **AK-Core:** `GAP`. Add a `pageContext` field to the K29 turn contract, resolved on the server under the user's permissions, and a `ContextChip` component. The panel lives in the app shell, outside the router outlet.
- **Source:** S1 (opened) for the finding; chip is a proposal. **VERIFIED**

#### RD-PAU-010 — AI features that cannot be avoided or switched off
- **Problem:** The product depends on the assistant for a core task, or pushes AI buttons into every screen with no way to hide them.
- **Why it matters:** Platform guidance says to "ensure a great experience even when generative features aren't available or people opt not to use them" and to offer a non-AI fallback where possible. Public write-ups and feature-request threads in 2026 show users asking for a full off switch.
- **Remedy:** Every task reachable through the assistant is also reachable without it. A per-user preference hides AI entry points. A tenant-level switch disables them. When the provider is down or the budget is spent, the UI falls back to the non-AI path.
- **AK-Core:** `PARTIAL`. K29 has a hard stop "with graceful fallback" for budgets. Add: user preference `ai.visible` in K25, tenant switch in K06, and a release check that each assistant task has a non-AI route.
- **Source:** S6 (opened) for the fallback rule; S31–S34 by title only for the backlash. **PARTIALLY_VERIFIED** (fallback rule verified; backlash by title only)

### B. Onboarding, discoverability and capability disclosure

#### RD-PAU-011 — A vague welcome: "How can I help you?"
- **Problem:** The empty state promises everything ("find any info you need") and explains nothing.
- **Why it matters:** The study found that vague welcomes set no expectations, and that users carry scepticism from earlier rigid support bots; some assumed the assistant would not be smart enough to help.
- **Remedy:** The empty state states three things: what the assistant can do here, what it cannot do, and that it is an AI. Keep it to a few lines.
- **AK-Core:** `GAP`. Add an `empty` state to `AssistantChat` with required slots `capabilities` (max 3), `limits` (max 2) and `disclosure`. Content keys live in K09 localization.
- **Source:** S1 (opened). **VERIFIED**

#### RD-PAU-012 — Suggested prompts that are generic or missing
- **Problem:** Starter prompts are absent or say things like "Ask me anything".
- **Why it matters:** Users do not know what to type. Platform guidance recommends "diverse, predefined example inputs that hint at what's possible". The study calls generic prompts not useful.
- **Remedy:** Three or four suggestions built from the current page and the user's state (for example the open order), written as the user would ask them. A tap sends the prompt or fills the composer for editing. Refresh them when the page changes.
- **AK-Core:** `PARTIAL`. `AssistantChat` lists "suggestions". Add: suggestions come from a per-page registry in the page map, are real buttons in a labelled group, and each has an eval case so a suggested prompt never fails.
- **Source:** S1, S6 (opened); S9 by title. **VERIFIED**

#### RD-PAU-013 — Limits are not stated before the user hits them
- **Problem:** The user learns what the assistant cannot do only after a failed attempt.
- **Why it matters:** Platform guidance: if a feature has known limitations, say so up front, show how to get good results, and explain why weaker results occur. The first two of Microsoft's human-AI guidelines say the same: make clear what the system can do and how well.
- **Remedy:** A short "What I can and can't do" disclosure reachable from the header at any time, generated from the tool registry and the knowledge sources actually enabled for this user.
- **AK-Core:** `GAP`. Generate the capability list from the K29 tool registry (per role and tenant) so it cannot drift from reality. Add a header action `About this assistant`.
- **Source:** S6 (opened); S10 by title, content recalled. **VERIFIED**

#### RD-PAU-014 — Declared capabilities do not match what users came to do
- **Problem:** The assistant advertises abilities that are beside the user's main goal on that page.
- **Why it matters:** In the study, one retail assistant was upfront about party planning and recipes while shoppers wanted to buy cookware. Another tried to recommend items when it would have been more useful explaining plans and protection options.
- **Remedy:** Scope the assistant to the one area where existing features fall short. Check the scope against the top tasks for each page type before launch.
- **AK-Core:** `GAP`. The assistant job statement (RD-PAU-001) lists in-scope and out-of-scope intents per page type; out-of-scope intents get a designed redirect (RD-PAU-016).
- **Source:** S1 (opened). **VERIFIED**

#### RD-PAU-015 — Everything must be typed
- **Problem:** The only input is free text, including choices that have a small fixed set of answers.
- **Why it matters:** Typing is slow on mobile and error-prone. The study notes that chat often fails to prompt for all the filters a results page shows at once.
- **Remedy:** Offer controls inside the conversation: reply chips, pickers, short forms, follow-up suggestions after an answer. A chip press is sent as a normal user turn and shown in the transcript.
- **AK-Core:** `GAP`. Add message parts `choices` (single or multi), `form` (rendered with DS form fields) and `follow-ups` to the K29 event contract and the DS.
- **Source:** S1 (opened) for the gap; S11 by title for prompt controls. **PARTIALLY_VERIFIED**

#### RD-PAU-016 — A blocked or out-of-scope request ends in a flat refusal
- **Problem:** The assistant says it cannot help and stops.
- **Why it matters:** The user learns nothing and leaves. Platform guidance: coach people toward a request that works, and offer example requests where possible.
- **Remedy:** A refusal names the category in plain words, without lecturing, and offers the nearest thing it can do plus one or two example requests or a link to the right place.
- **AK-Core:** `GAP`. Add a `declined` message variant with slots `reason-category`, `alternatives` and `handoff`. Copy lives in content keys, not in the prompt, so it is reviewed and translated.
- **Source:** S6 (opened). **VERIFIED**

#### RD-PAU-017 — Promotion inside answers
- **Problem:** The assistant opens an answer with an advertisement or an upsell.
- **Why it matters:** In the study a how-to answer that began with a paid-service advertisement made users distrust the assistant. The authors advise against letting business goals lead.
- **Remedy:** No promotion in the answer body. If commercial suggestions are allowed at all, they come after the answer, are labelled, and are capped.
- **AK-Core:** `GAP`. Add a policy flag `promotions: none | labelled-after-answer` to the assistant definition, default `none`, with an eval case that fails when an answer leads with an offer.
- **Source:** S1 (opened). **VERIFIED**

### C. Composer and input

#### RD-PAU-018 — Enter sends a half-composed message
- **Problem:** Enter sends while an input method editor is still composing, or sends on a phone where the user wanted a new line.
- **Why it matters:** Users of composition-based input methods send broken fragments. It is a recurring bug class in chat inputs.
- **Remedy:** Ignore Enter while composition is active (`event.isComposing`). On touch devices Enter inserts a line and a visible Send button sends; set `enterkeyhint`. Keep Shift+Enter for a new line on desktop and show the hint near the composer.
- **AK-Core:** `PARTIAL`. L1 defines "Enter sends, Shift+Enter new line". Add the composition guard, the touch rule and a unit test with composition events.
- **Source:** Own knowledge; no source opened. **UNVERIFIED**

#### RD-PAU-019 — The draft is lost
- **Problem:** The typed message disappears when the panel closes, the page changes, the session expires or sending fails.
- **Why it matters:** Losing a long question is the fastest way to end a session.
- **Remedy:** Keep the draft per conversation in memory and session storage. On failure the message stays in the transcript as "not sent" with Retry and Edit. Never clear the composer before the server accepts the turn.
- **AK-Core:** `PARTIAL`. The `error` state says "draft kept". Extend it to close, navigation and re-login, and add an end-to-end test for each.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-PAU-020 — The assistant guesses instead of asking
- **Problem:** With ambiguous intent ("next Tuesday", "the blue one") the assistant picks an interpretation silently.
- **Why it matters:** A confident wrong action is worse than a question. In the study the most valued behaviour was the assistant acting as an expert that asks clarifying questions the user had not considered.
- **Remedy:** An "escalation pathway": ask one clarifying question with options, or present the valid paths, or offer a person. One question at a time, with tappable answers. Suggested healthy range for agent requests for help: 5–15% of tasks; target more than 90% of tasks completed after such a request.
- **AK-Core:** `GAP`. Add a `clarify` message part (question plus options) to the event contract and count clarifications per conversation as a metric. The thresholds are the article's representative benchmarks.
- **Source:** S3 (2026-02-11, opened); S1 (opened). **VERIFIED**

### D. Streaming, latency and response rendering

#### RD-PAU-021 — A vague waiting state
- **Problem:** The user sees dots or "Processing…" for many seconds.
- **Why it matters:** The wait feels like a stall. Platform guidance added in June 2026: say what is actually happening, for example "Summarizing key themes from your notes", because specific feedback makes waiting feel purposeful.
- **Remedy:** Drive the status line from real events (searching the help centre, reading the order, drafting the answer). Never invent steps. Keep one line, replace it as the step changes.
- **AK-Core:** `PARTIAL`. `AssistantChat` has a `writing` variant with typing dots. Add an `activity` line fed by the typed tool events of `RD-PAA-057`, with a localized label per tool in the tool registry.
- **Source:** S6 (opened). **VERIFIED**

#### RD-PAU-022 — No instant acknowledgement after Send
- **Problem:** Nothing changes on screen until the first token arrives.
- **Why it matters:** Classic response-time limits still apply: about 0.1 s feels instant, about 1 s keeps the flow of thought, about 10 s is the limit of attention. Time to first token is often over a second.
- **Remedy:** Within 100 ms: show the user's message in the transcript, clear the composer, show the pending state and the Stop button. Then meet the first-output budget from `RD-PAA-074`. Measure the gap the user feels (send → first visible output), not only the provider's figure.
- **AK-Core:** `PARTIAL`. Latency budget exists as a proposal in `RD-PAA-074`. Add an optimistic-echo requirement and a client-side mark for "first visible output".
- **Source:** Response-time limits from memory (older, 1993); S23 by title for time to first token. **UNVERIFIED**

#### RD-PAU-023 — Stop is missing, hidden or destructive
- **Problem:** Generation cannot be stopped, or stopping throws away what was already written, or Escape both stops generation and closes the panel.
- **Why it matters:** Users pay for a wrong answer with their time and the tenant pays in tokens. Ambiguous Escape closes the panel by accident.
- **Remedy:** The Send button becomes Stop while generating. Stop keeps the partial text and marks it "stopped". Escape order: first stop generation, a second press closes the panel. Stopping also cancels the server run.
- **AK-Core:** `PARTIAL`. L1 has "stop generating" and "Escape stops generating". Add the two-step Escape rule, the `stopped` message state and a test that Stop cancels the server run.
- **Source:** L1 (opened); the rest own knowledge. **UNVERIFIED**

#### RD-PAU-024 — No retry, edit or alternative
- **Problem:** A poor answer can only be fixed by typing the question again.
- **Why it matters:** Platform guidance: make it easy to refine or revert results (Edit, Undo, Retry, Adjust) and consider offering alternate versions.
- **Remedy:** Per assistant message: Copy, Retry. Per user message: Edit and resend. Keep earlier versions reachable (version pager) instead of deleting them. Disable Retry for turns that executed a write tool; offer Undo there instead.
- **AK-Core:** `PARTIAL`. L1 has copy, feedback and Retry on error. Add `retry`, `edit-and-resend` and a version pager, plus the rule for turns with side effects.
- **Source:** S6 (opened). **VERIFIED**

#### RD-PAU-025 — Auto-scroll fights the reader
- **Problem:** While text streams, the view keeps jumping to the bottom, or it stops following and new text arrives off screen.
- **Why it matters:** Users reading the start of a long answer are pulled away from their place.
- **Remedy:** Follow the stream only while the user is at the bottom. Once they scroll up, stop following and show a "Jump to latest" button. On Send, scroll the new user message to the top of the view so the answer has room.
- **AK-Core:** `GAP`. Add scroll-anchoring behaviour and a `JumpToLatest` control to `AssistantChat`, with a Playwright test for both modes.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-PAU-026 — Streaming causes flicker and layout shift
- **Problem:** Half-received Markdown renders as raw symbols, then snaps into a table, list or code block. A blinking cursor or per-token animation runs throughout.
- **Why it matters:** Content jumps while being read, and constant motion is a problem for users with attention or vestibular conditions.
- **Remedy:** Render by completed block: hold an unfinished table or code fence until it closes or show a stable placeholder. Reserve space for cards and images. No per-token animation; under `prefers-reduced-motion` show text in block steps without a cursor. Never slow output artificially to look like typing.
- **AK-Core:** `PARTIAL`. L1 makes typing dots static under reduced motion. Add a streaming-safe Markdown renderer rule and a visual-regression test on a recorded stream.
- **Source:** Own knowledge; S2 mentions animation as a distraction (opened). **UNVERIFIED**

#### RD-PAU-027 — Answers are too long
- **Problem:** The assistant returns long replies with instructions nobody asked for.
- **Why it matters:** The study observed exactly this. Chat also forces users to hold earlier information in memory or scroll back.
- **Remedy:** Answer first, in one or two sentences; details after, under headings or a "Show more" control. A length budget per assistant, tested in evals.
- **AK-Core:** `GAP`. Add an answer-shape rule to the prompt registry template (answer, then detail, then next step) and an eval metric for length per intent.
- **Source:** S1 (opened); S12 by title. **VERIFIED**

#### RD-PAU-028 — Low information density for comparison tasks
- **Problem:** Results appear as a carousel of a few items inside the conversation.
- **Why it matters:** In the study a carousel showed only a few items and required clicking arrows; an AI search view took the full screen and showed a few results where the normal page showed many with a map and filters. Showing few options pushed users toward "good enough" choices, and users were rarely satisfied with AI recommendations for big decisions because they could not see the reasoning.
- **Remedy:** For comparison, hand over to the product's real list, grid or map with filters applied. If results stay in chat, give the count, a "See all N" link, and the reason each item was picked.
- **AK-Core:** `GAP`. Add `result-set` message part: up to N compact cards, total count, the criteria used, and a deep link to the full page.
- **Source:** S1 (opened). **VERIFIED**

#### RD-PAU-029 — Tables, code and wide content break the layout
- **Problem:** A wide table or code block causes horizontal page scroll or is clipped; chat text is small.
- **Why it matters:** Enlarged text gets clipped or overflows; chat designs often use small text. WCAG 2.2 Reflow applies.
- **Remedy:** Wide content scrolls inside its own focusable container. Each block has Copy; tables also have "Open full size". Body text uses the product's normal body size. Test at 320 CSS px and at 400% zoom.
- **AK-Core:** `PARTIAL`. The DS already forbids horizontal scroll at 320 px. Add message block components (`table`, `code`) built on `Table` and `CodeBlock` and include the chat panel in the reflow check.
- **Source:** S2 (2026-11-05, opened). **VERIFIED**

### E. Agent progress, plans and actions

#### RD-PAU-030 — The agent acts without showing its plan
- **Problem:** The user asks for something with several steps and the agent starts doing it.
- **Why it matters:** Users feel ambushed and switch the feature off.
- **Remedy:** An "intent preview": a numbered plain-language plan with three choices: proceed, edit the plan, or do it myself. Use it for irreversible actions, any money, sharing data, and changes that are hard to undo. Suggested signals: plans accepted without edit above 85%; "do it myself" above 10% triggers a review.
- **AK-Core:** `GAP`. Ship `PlanPreviewCard` (steps, affected records, three actions) and a `plan` event in the K29 contract. Thresholds are the article's representative benchmarks; set real ones per project.
- **Source:** S3 (opened). **VERIFIED**

#### RD-PAU-031 — Progress shown as raw logs, or not shown
- **Problem:** A multi-step run shows either nothing or tool names and JSON.
- **Why it matters:** Hidden steps make the agent feel random; raw API calls are jargon. `RD-PAA-057` records a team that lost user trust by hiding steps and failed tool calls.
- **Remedy:** A step timeline in plain language with a state per step (queued, running, done, failed, skipped), collapsed by default once done, with details on demand. Failed steps stay visible with what happens next.
- **AK-Core:** `GAP`. Ship `ActivityTimeline` driven by the typed events; each tool in the registry carries a localized human label and a past-tense summary template.
- **Source:** S3 (opened) for plain language; own synthesis for the states. **PARTIALLY_VERIFIED**

#### RD-PAU-032 — The confirmation card does not say what will happen
- **Problem:** The confirm step shows "Proceed?" or the model's own paraphrase.
- **Why it matters:** Consent without the facts is not consent. Platform guidance: ask for confirmation before a significant action on someone's behalf, and avoid automating destructive or hard-to-undo actions. `RD-PAS-014` already requires the application, not the model, to render the confirmation.
- **Remedy:** The card is rendered from the tool arguments: action verb, object, amount and currency, recipient, when, whether it can be undone and for how long. The button label is the verb ("Cancel order"), never "OK". Values are editable where the tool allows. Decline is as easy as confirm.
- **AK-Core:** `PARTIAL`. K29 requires confirmation; L1 has an `action proposal` state. Add a `ConfirmationCard` generated from the tool's Zod schema, with required `reversibility` metadata per tool.
- **Source:** S6 (opened) for the principle; card content is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAU-033 — One autonomy level for everything
- **Problem:** Every action asks for confirmation (fatigue) or none does (fear).
- **Why it matters:** Forced full autonomy makes users drop the agent after one failure; constant prompts train users to click through (the risk side is `RD-PAS-015`).
- **Remedy:** An "autonomy dial" per task type with four levels: observe and suggest; plan and propose; act with confirmation; act autonomously for pre-approved tasks within limits. Start low and raise over time. Roll out in phases: suggest first with audit and undo in place, then confirmation, then autonomy for low-risk tasks only when proceed rates are high and undo rates low.
- **AK-Core:** `PARTIAL`. K29 fixes confirmation for write, money and destructive tools. Add a per-task-type autonomy setting in K25 bounded by a tenant ceiling in K06; money and destructive tools never go above "act with confirmation" in the kernel.
- **Source:** S3 (opened); S13 by title. **VERIFIED**

#### RD-PAU-034 — No record of what the agent did, and no undo
- **Problem:** After the run the user cannot see what changed or reverse it.
- **Why it matters:** The article calls missing undo something that "permanently destroys trust" and treats the log as non-negotiable once autonomy is added.
- **Remedy:** A persistent, time-ordered list of agent actions for the user, each with a state (done, in progress, undone) and an undo control with a stated window ("Undo available for 15 minutes"). Suggested rule: if more than 5% of a task type's actions are undone, switch automation off for that task type.
- **AK-Core:** `GAP`. Ship `AgentActivityLog` (user view over the audit trail of `RD-PAA-079`) and an `UndoToast`. Each write tool declares `undo: none | window(seconds) | compensating-tool`. Tools with `none` always need the full confirmation card.
- **Source:** S3 (opened). **VERIFIED**

#### RD-PAU-035 — Background actions arrive without a reason
- **Problem:** The agent did something while the user was away and reports only the result.
- **Why it matters:** Unexplained behaviour reads as a bug. The article suggests tracking tickets tagged as unclear agent behaviour per 1,000 active users.
- **Remedy:** A short "Why I did this" note with each autonomous action, grounded in the user's own settings or earlier instructions, with a link to the changed record and Undo. Not a technical log.
- **AK-Core:** `GAP`. Add a `rationale` field to the action event and to notification templates (K11) for agent-initiated actions.
- **Source:** S3 (opened). **VERIFIED**

#### RD-PAU-036 — Long tasks hold the user hostage
- **Problem:** The user must keep the panel open and watch until a long task ends; closing it loses the run or its result.
- **Why it matters:** Platform guidance: generative work takes time, so design a loading experience or generate in the background while the person uses another part of the app.
- **Remedy:** Tasks expected to exceed about 10 seconds continue on the server. The user can leave; a task indicator shows running tasks; completion raises an in-app notification that opens the result. Pause and Cancel are available, and Cancel reports what was already done.
- **AK-Core:** `PARTIAL`. `RD-PAA-058/059` cover server-side runs. Add the UX: `TaskIndicator` in the shell, completion notification via K11/K12, and a `cancelled` summary state.
- **Source:** S6 (opened) for the principle; the 10-second cut is a proposal. **PARTIALLY_VERIFIED**

#### RD-PAU-037 — "Do it for me" that submits forms silently
- **Problem:** The agent fills and submits a form or changes settings without the user seeing the values.
- **Why it matters:** Errors land in saved records and the user finds out later. L1 already states the assistant "never submits or pays without confirmation".
- **Remedy:** Prefer "prefill, then the user submits": the agent navigates to the real form, fills it, marks each filled field as AI-filled, and leaves the final submit to the user. Edited fields lose the AI mark and can be reverted to the AI value.
- **AK-Core:** `PARTIAL`. Add a `prefill` result type (route plus field values, validated by the form's Zod schema) and AI-filled field states in `FormField`.
- **Source:** L1 (opened); S5 (opened) for the edited-field behaviour; the prefill pattern is a proposal. **PARTIALLY_VERIFIED**

#### RD-PAU-038 — No repair script when the agent was wrong
- **Problem:** After a wrong action the agent apologises vaguely or says nothing.
- **Why it matters:** The article recommends a three-part repair: acknowledge the error, state the correction, offer a route to human support. Handled well, recovery can increase trust.
- **Remedy:** A designed `correction` message: what went wrong, what was reversed or still needs doing, and a direct handoff button.
- **AK-Core:** `GAP`. Add the `correction` message variant and link it to the incident playbook of `RD-PAS-082`.
- **Source:** S3 (opened). **VERIFIED**

### F. Citations, trust and AI disclosure

#### RD-PAU-039 — Sources are shown, but not usefully
- **Problem:** Citations are a list of bare links at the end, with no indication of which sentence each supports or how old the source is.
- **Why it matters:** Users cannot check a specific claim quickly, so they do not check at all.
- **Remedy:** Numbered inline markers at the claim; a source list with title, section and last-updated date; opening a source lands on the cited passage. Show the time of live data ("Order status as of 14:05"). When no source supports an answer, say so visibly.
- **AK-Core:** `PARTIAL`. K29: "citations shown to users". L1: sources on every factual answer and "show sources and time of data". Add `CitationMarker`, `SourceList` with required `title`, `updatedAt`, `anchor`, and an `unsourced` state.
- **Source:** L1, L2 (opened); S20–S22 by title. **PARTIALLY_VERIFIED**

#### RD-PAU-040 — A citation looks like proof
- **Problem:** The presence of a source marker raises trust whether or not the source supports the sentence.
- **Why it matters:** Research on source-cited AI answers (found by title: "The False Promise of Factual and Verifiable Source-Cited Responses") questions how verifiable such answers are in practice.
- **Remedy:** Pair display with the server-side citation check of `RD-PAA-045`. Do not render a marker for a source that failed the check. Do not use visual styles that imply certainty, such as green ticks on cited sentences.
- **AK-Core:** `PARTIAL`. Add the display rule: "render only server-verified citations".
- **Source:** S20 by title only; content not opened. **PARTIALLY_VERIFIED**

#### RD-PAU-041 — Confidence shown as a number nobody calibrated
- **Problem:** The UI shows "95% confident" taken from the model.
- **Why it matters:** A confidence signal helps only if it matches reality; the article proposes checking that confidence correlates with user acceptance (target above 0.8) and that low-confidence output gets more review time. A wrong signal produces automation bias.
- **Remedy:** Default to non-numeric signals: a scope line ("Covers: orders and returns only"), a "could not verify" state, and sources. Show a percentage only if the project measures calibration.
- **AK-Core:** `GAP`. Add a `certainty: verified | unverified | out-of-scope` field set by the server (never by the model alone) and matching message variants. No percentage component in the kernel.
- **Source:** S3 (opened) for the pattern and metrics; the caution is my judgement, S18 by title. **PARTIALLY_VERIFIED**

#### RD-PAU-042 — Over-reliance on fluent answers
- **Problem:** Users accept wrong output because it reads well, most of all where they cannot judge it.
- **Why it matters:** Platform guidance: communicate clearly that generated content may contain errors, and avoid using it where a hallucination could harm someone. Research on appropriate reliance exists but was not opened in this run.
- **Remedy:** Put the caution at the point of risk, not in a footer nobody reads: before the user acts on an amount, a date, a policy or a legal or health statement, show the source and ask for an explicit check. For high-stakes categories the answer is a pointer to the authoritative page or a person.
- **AK-Core:** `GAP`. Add a `high-stakes` intent class in the assistant definition with required behaviours: source mandatory, verify step before action, handoff offered.
- **Source:** S6 (opened) for the platform rule; S16–S19 by title; the remedy is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAU-043 — The user is not told it is an AI, or is told once and forgets
- **Problem:** Disclosure sits in a first message that scrolls away, or the assistant has a human name and photo.
- **Why it matters:** Platform guidance: "Never trick someone into thinking they're interacting with or viewing content authored by a human". The legal duty is `RD-PAS-077`.
- **Remedy:** A persistent AI label in the assistant header, an AI mark on each assistant message for assistive technology ("Assistant said"), and a clear switch of label when a person joins. No human names, portraits or first-person claims of feelings.
- **AK-Core:** `PARTIAL`. L1: "labelled as AI" and "Don't: human names or faces". Add the persistent header label as a non-removable slot and a lint rule on assistant avatar assets.
- **Source:** S6, L1 (opened). **VERIFIED**

#### RD-PAU-044 — No shared AI label, and AI styling used as decoration
- **Problem:** Each feature marks AI content differently, and sparkle icons and gradients spread to things that are not AI.
- **Why it matters:** A mature design system treats this as a system concern: one AI label component is the primary marker, each AI component embeds it with an explainability popover, and the AI style "is strictly intended to identify any instances of AI being used"; it must not be decoration.
- **Remedy:** One `AiLabel` with a popover that answers: what was generated, from which data, how to correct it. One restrained AI treatment. A rule that forbids the AI treatment on non-AI content.
- **AK-Core:** `GAP`. Ship `AiLabel` + `AiExplainPopover` and a small token set (`--color-ai-surface`, `--color-ai-border`, `--color-ai-text`) in all four modes. Add the misuse rule to the anti-generic policy. This also guards against the "generated look" the owner wants blocked.
- **Source:** S5 (opened); S14 by title. **VERIFIED**

#### RD-PAU-045 — AI-filled content is indistinguishable from user content
- **Problem:** After the AI fills fields or text, nobody can tell which values came from it or get them back after editing.
- **Why it matters:** Review needs to know where to look. The same design system specifies that when a user edits AI-suggested content the component changes from the AI variant to the default one, and a "revert to AI" control restores the suggestion.
- **Remedy:** Field-level states: `ai-suggested`, `user-edited`, with revert. Keep the origin in the saved record's audit data where the project needs it.
- **AK-Core:** `GAP`. Add AI variants to `FormField`, `TextField`, `Textarea`, `Select` and a revert control; add `origin` to the form state contract.
- **Source:** S5 (opened). **VERIFIED**

#### RD-PAU-046 — The assistant pretends to be a person in small ways
- **Problem:** Fake typing delays, "let me check with my team", invented names for a queue of one model.
- **Why it matters:** It breaks the disclosure rule in spirit and sets wrong expectations about what happens next.
- **Remedy:** Status text describes real system activity only. No simulated delay. Persona copy is reviewed like any other product copy.
- **AK-Core:** `PARTIAL`. Covered in principle by L1. Add a prompt-registry lint for banned phrases per locale and a rule that activity labels come from real events.
- **Source:** S6 (opened) for the principle; examples are own. **PARTIALLY_VERIFIED**

### G. Errors, refusals and fallback

#### RD-PAU-047 — One error message for every failure
- **Problem:** "Something went wrong" covers network loss, provider outage, rate limit, spent budget, a guardrail block, a failed tool and missing permission.
- **Why it matters:** Each needs a different next step. Platform guidance: describe what happened in plain language and offer a clear next step.
- **Remedy:** A fixed error taxonomy with designed copy and action for each: offline (retry when back), provider unavailable (retry or non-AI path), limit reached (when it resets, or contact), blocked (RD-PAU-016), tool failed (what was and was not done), no permission (who can grant it). Show a degraded-mode banner when a fallback model or reduced tool set is in use.
- **AK-Core:** `PARTIAL`. L1 has one `error` state; `RD-PAS-048` and `RD-PAS-086` define the back-end behaviour. Add the error-code enum to the event contract and one message variant per code, with content keys in both default locales.
- **Source:** S6 (opened) for the principle; taxonomy is own synthesis. **PARTIALLY_VERIFIED**

#### RD-PAU-048 — Dead ends and loops
- **Problem:** When it cannot help, the assistant tells the user to call a number, or keeps asking the same thing.
- **Why it matters:** A study participant described feeling like a hamster in a wheel. Customers forced through several failed AI turns before reaching a person are less likely to use the tool again.
- **Remedy:** No reply may end without a next step inside the product. Detect a repeated or rephrased question, or two failed attempts, and offer the human path and the best non-AI link at once.
- **AK-Core:** `PARTIAL`. `RD-PAA-078` lists handoff triggers. Add the UX rule "every terminal reply carries at least one actionable next step" and an eval that fails on replies without one.
- **Source:** S1, S4 (opened). **VERIFIED**

#### RD-PAU-049 — "I don't know" is not a designed state
- **Problem:** With no grounded answer the assistant either invents one or gives an empty apology.
- **Why it matters:** The first is the misinformation risk of `RD-PAS-052`; the second wastes the turn.
- **Remedy:** A `no-answer` variant: say plainly that nothing was found, show the closest help-centre results and offer a ticket or a person. Log the question as a content gap.
- **AK-Core:** `GAP`. Add the `no-answer` variant and a "content gaps" report in admin that feeds K21 help-centre authors.
- **Source:** Own synthesis. **UNVERIFIED**

### H. Human handoff

#### RD-PAU-050 — The way to a person is hidden
- **Problem:** A human can be reached only by typing the right word, or after the bot gives up.
- **Why it matters:** In a 2026 survey of 3,566 customers, 87% said it is essential that companies using generative AI offer an option to reach a human agent. The ability to switch to a human was the most common thing that would change the mind of customers unwilling to use AI.
- **Remedy:** A visible "Talk to a person" control in the assistant header at all times when support is enabled, not buried in a menu.
- **AK-Core:** `PARTIAL`. K29 has "human handover to K22". Add a required header slot for the handoff control whenever K22 is enabled, and a check that it is present on every assistant surface.
- **Source:** S4 (2026-08-04, opened). **VERIFIED**

#### RD-PAU-051 — AI as a mandatory first step
- **Problem:** Every contact route leads through the assistant.
- **Why it matters:** The analyst's advice: do not use generative AI as a mandatory first step for every issue; use it to collect information, understand intent and attempt resolution only when confidence is high. Customers "will push back when AI acts as a barrier to reaching a human". Only 50% in the same survey said AI makes their interactions easier.
- **Remedy:** Keep direct contact routes (ticket form, phone, email) reachable without the assistant. The assistant may offer to speed things up; it may not block.
- **AK-Core:** `GAP`. Add a rule to K22/K29: the contact page always offers a direct ticket form; the assistant is an option on it, not a gate.
- **Source:** S4 (opened). **VERIFIED**

#### RD-PAU-052 — Handoff without visible state
- **Problem:** After "connecting you to an agent" nothing tells the user whether anyone is there, how long it will take or who is now speaking.
- **Why it matters:** Users wait at an empty chat or leave. After the switch they cannot tell AI text from human text.
- **Remedy:** States: requested, queued (position or expected wait), connected, ended. Outside working hours or with nobody online, switch to an asynchronous ticket and say when and where the reply will arrive. A system line announces "You are now chatting with a person"; messages from people carry a different label and style from AI messages.
- **AK-Core:** `GAP`. Add a `HandoffBanner` with these states, a `human-agent` message variant, and working-hours settings read from K22.
- **Source:** Own synthesis; no source opened. **UNVERIFIED**

#### RD-PAU-053 — The user has to repeat everything
- **Problem:** The human agent asks again for the order number and the problem.
- **Why it matters:** It is the most resented part of handoff, and WCAG 2.2 Redundant Entry (Level A) discourages asking again for information already given in the same process.
- **Remedy:** Pass a summary, the transcript, the page context and what was already tried (the payload of `RD-PAA-078`). Show the user what is being passed and let them add a note before sending.
- **AK-Core:** `PARTIAL`. Add a "handoff summary" preview step in the UI and prefill the K22 ticket from it.
- **Source:** WCAG 3.3.7 from memory; own synthesis. **UNVERIFIED**

#### RD-PAU-054 — Users bring their own AI instead of using yours
- **Problem:** Customers ask a general AI tool about your product rather than your assistant.
- **Why it matters:** In the 2026 survey, customers were about three times more likely to have used third-party generative AI than a company-provided chatbot in their latest service interaction. Of customers who use generative AI, 58% had used it to complete a task for them (74% in business-to-business).
- **Remedy:** The in-product assistant must do what an outside tool cannot: use the account's data and take actions in it. Keep public help content clean and structured so outside assistants answer correctly (K28 already plans this).
- **AK-Core:** `PARTIAL`. K28 covers answer-engine visibility; the optional Product MCP Server pack covers outside agents. Add to the job statement: "what can this assistant do that a general AI tool cannot?".
- **Source:** S4 (opened); S15 by title. **VERIFIED**

### I. Feedback collection

#### RD-PAU-055 — Feedback is a thumb with no reason and no effect
- **Problem:** Thumbs up/down are collected, nobody learns why, and the user sees no response.
- **Why it matters:** Platform guidance: always make feedback voluntary, place it where it does not interrupt, offer quick positive and negative feedback, and add a way to give detail for complicated issues.
- **Remedy:** Thumbs on each answer; thumbs-down opens optional reason chips (wrong, outdated, not what I asked, too long, unsafe, other) and a text field. Acknowledge it. Ask consent before attaching the conversation to a report. Route thumbs-down items into the eval backlog of `RD-PAS-058`.
- **AK-Core:** `PARTIAL`. L1 has feedback buttons with `aria-pressed`. Add `FeedbackReasons`, a reason enum in the contract and the link to the eval backlog and K21 triage queue.
- **Source:** S6 (opened); reason list is a proposal. **VERIFIED**

#### RD-PAU-056 — Explicit feedback is too rare to steer by
- **Problem:** Only a small share of answers get a rating, and satisfaction surveys have response bias.
- **Why it matters:** A vendor source notes that satisfaction scores suffer from survey-response and rigour problems; platform guidance points to implicit feedback as a second channel.
- **Remedy:** Record behaviour signals per answer: copied, retried, rephrased within one turn, stopped, undone, abandoned, handed off, suggestion accepted. Review them next to explicit ratings. Do not interrupt a conversation with a survey; ask once at a natural end.
- **AK-Core:** `GAP`. Add these events to the K30 typed event catalog under an `assistant.*` namespace, consent-aware.
- **Source:** S6 (opened, links to implicit feedback); S8 (2023, vendor, opened). **PARTIALLY_VERIFIED**

### J. History, memory and privacy controls

#### RD-PAU-057 — No control over conversation history
- **Problem:** Users cannot find, delete or export past conversations, or history appears on a shared device for the next person.
- **Why it matters:** Conversations hold personal data (`RD-PAS-025`), and people use shared and public devices.
- **Remedy:** Signed-in users: list, search, rename, delete one, delete all, export. Guests: history lives for the session only, with a notice. A temporary mode that is not saved or used for memory. Sign-out clears local traces.
- **AK-Core:** `GAP`. Add `ConversationList` and a "temporary conversation" toggle; connect delete and export to K17 data-subject requests and retention.
- **Source:** Own synthesis; S37 by title. **UNVERIFIED**

#### RD-PAU-058 — Memory the user cannot see
- **Problem:** The assistant remembers facts across conversations with no indication and no way to inspect them.
- **Why it matters:** Research on users' perceptions of assistant memory exists (found by title: "AI Never Forgets", and studies on privacy perceptions of memory); unexpected recall feels like surveillance. The engineering side is `RD-PAA-048`.
- **Remedy:** Memory is off until the user opts in. A "What I remember" page lists each item with its source conversation and allows edit and delete. A small indicator shows when a reply used memory, and when something new was saved.
- **AK-Core:** `GAP`. Ship `MemoryManager` and a `memory-used` / `memory-saved` message annotation; memory items are personal data under K17.
- **Source:** S35–S38 by title only. **PARTIALLY_VERIFIED**

#### RD-PAU-059 — Users do not know where their words go
- **Problem:** Nothing near the composer says that text is sent to a server-side model, stored, or possibly used for improvement.
- **Why it matters:** Platform guidance: make sure people know their information may be sent to a server, show what is shared, explain what may be stored or used for training, ask permission before using personal and usage data, and always offer a clear opt-out.
- **Remedy:** A short notice at first use with a link to detail: what is sent, to which kind of provider, how long it is kept, whether it trains anything, how to opt out. Warn in the composer when the text looks like a card number, password or national ID and offer to remove it.
- **AK-Core:** `GAP`. Add a first-use `AssistantPrivacyNotice` tied to K17 consent records (purpose and text version), and a client-side sensitive-pattern hint that complements the server-side redaction of K29.
- **Source:** S6 (opened); the composer warning is a proposal. **VERIFIED**

#### RD-PAU-060 — The assistant uses data the user did not expect
- **Problem:** The assistant quotes profile data, past orders or files without the user knowing it had access.
- **Why it matters:** Even permitted access feels like a breach when it is a surprise.
- **Remedy:** The capability disclosure (RD-PAU-013) lists the data categories the assistant can read. Replies that used personal records say so through the context chip or a source entry.
- **AK-Core:** `GAP`. Each tool in the registry declares the data categories it reads; the disclosure and the per-reply "used" list are generated from that.
- **Source:** Own synthesis, in line with S6. **UNVERIFIED**

### K. Accessibility of chat interfaces

#### RD-PAU-061 — A screen-reader user does not know the reply arrived
- **Problem:** Focus stays in the input and no non-visual signal fires when the answer appears.
- **Why it matters:** The product is unusable without sight. A public issue in a large vendor's tracker carries the title "Dynamically updating content not announced for screen reader users" for its AI assistant.
- **Remedy:** Announce each completed reply once through a live region. Do not move focus away from the input.
- **AK-Core:** `COVERED` in intent. L1: `role="log" aria-live="polite"`, "new messages announced once complete". See RD-PAU-063 for the mechanism question.
- **Source:** S2 (opened); S39 by title. **VERIFIED**

#### RD-PAU-062 — Streaming text is announced token by token
- **Problem:** The live region contains the streaming text, so assistive technology reads fragments.
- **Why it matters:** The result is "juddering" speech that is hard to parse.
- **Remedy:** Announce only the completed reply, in full, when streaming ends. Keep the streaming node out of any live region.
- **AK-Core:** `COVERED`. L1 states this. Add an automated test that the streaming node has no live-region ancestor until completion.
- **Source:** S2, L1 (opened). **VERIFIED**

#### RD-PAU-063 — Where the live region sits: conflict with the current component
- **Problem:** The 2026 guidance recommends one dedicated live region at the end of the DOM for all announcements and calls `aria-live` on each message a common pitfall; its example shows `aria-live="assertive"` on that region. `AssistantChat` puts `role="log" aria-live="polite"` on the message list.
- **Why it matters:** A live message list re-announces or mis-announces when messages are edited, retried, virtualised or contain tables and code. The article also advises holding off on the newer notification API and using the established live-region technique.
- **Remedy:** One dedicated, visually hidden announcer region used for replies, status and errors; the message list itself is not live. Decide politeness by test: the article's caption uses assertive; polite is the usual default for non-urgent updates.
- **AK-Core:** `CONFLICT` (candidate). Location: L1 "Attributes" row `role="log" aria-live="polite"` versus S2. Proposed resolution: change request to move announcements to a shared announcer (Angular CDK `LiveAnnouncer` is already named in L1), after a screen-reader test of both variants.
- **Source:** S2, L1 (opened). **VERIFIED**

#### RD-PAU-064 — Silence while the agent works
- **Problem:** Loading indicators are visual only.
- **Why it matters:** To a screen-reader user a long run feels stalled or crashed.
- **Remedy:** Announce "Loading" 5 seconds after submission and repeat every 5 seconds until the reply completes; the spoken text matches the visible status text. Let users choose which activity types are announced (reasoning, searching, reading files, creating files, editing files, running commands, compacting).
- **AK-Core:** `PARTIAL`. L1 sets `aria-busy` on the writing message, which does not speak. Add the timed announcements and an announcement-preferences panel.
- **Source:** S2 (opened; the 5-second figure comes from unnamed user research cited there). **VERIFIED**

#### RD-PAU-065 — Messages have no navigable structure
- **Problem:** Messages are plain blocks, or each one is a landmark.
- **Why it matters:** Per-message landmarks clutter navigation: the article shows 23 landmarks in a long session against 3 in a short one. Flattened tables and code are read as gibberish.
- **Remedy:** Each message is an `article` with a visually hidden `h2` ("You said:" / "{assistant name} said:"); the session title is the `h1`. Landmarks only for the session list (`nav`), the conversation (`main`), the composer (`form`) and generated side content (`aside`), each named. Announce special content by description: "Table with 4 columns and 36 rows", "settings.json, 738 lines".
- **AK-Core:** `GAP`. L1 gives only "log + form". Add the message markup contract and the description rule for `table` and `code` parts.
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAU-066 — Keyboard travel is long
- **Problem:** Reaching a past conversation or the latest reply takes many Tab presses.
- **Why it matters:** The article counts 50 Tab presses against 1 for a list of 50 sessions; repeated keystrokes are painful for people with motor conditions.
- **Remedy:** The conversation list is one tab stop with arrow keys, Home/End and type-ahead. Skip links to the conversation and to the composer. Region cycling with Ctrl+F6 on the web. A direct way to focus the last reply's heading.
- **AK-Core:** `GAP`. Add roving-focus behaviour to `ConversationList`, skip links to the `page` variant and a documented key map.
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAU-067 — Shortcuts clash with assistive technology and keyboard layouts
- **Problem:** Single-key or fixed shortcuts collide with screen-reader commands, other applications or non-US layouts.
- **Why it matters:** Users trigger actions by accident or cannot trigger them at all. WCAG 2.1.4 covers character-key shortcuts.
- **Remedy:** No single-character shortcuts while focus is outside the composer unless they can be turned off or remapped. Provide a shortcut list and rebinding.
- **AK-Core:** `GAP`. Add a shortcut registry to the DS (`Kbd` exists) with conflict checks, and a user setting to disable or remap.
- **Source:** S2 (opened); SC number from memory. **VERIFIED**

#### RD-PAU-068 — Focus is lost or hidden
- **Problem:** Opening or closing the panel drops focus to the top of the page; after Send focus jumps into the transcript; the sticky composer covers the focused element.
- **Why it matters:** Keyboard and screen-reader users lose their place. WCAG 2.2 Focus Not Obscured (2.4.11) applies to sticky composers.
- **Remedy:** Open: focus the composer. Close: return focus to the launcher. Send: focus stays in the composer. Confirmation card: focus moves to the card and returns after the decision. A non-modal side panel does not trap focus; a full-screen mobile sheet does. Scroll padding keeps focused items clear of the composer.
- **AK-Core:** `PARTIAL`. The spec requires focus management on dialogs and route changes. Add a focus table for the four assistant variants and a Playwright focus walk for each.
- **Source:** Own knowledge; SC number from memory. **UNVERIFIED**

#### RD-PAU-069 — Motion and sound cannot be turned off
- **Problem:** Loading and panel animations and message sounds run for everyone.
- **Why it matters:** They distract people with attention or cognitive conditions and disrupt focus.
- **Remedy:** An animation toggle that defaults to off when `prefers-reduced-motion` is set; a sound toggle, default off; non-sound alternatives for completion (badge, in-app banner, native notification).
- **AK-Core:** `PARTIAL`. L1 handles reduced motion for typing dots; K25 has accessibility preferences. Add assistant-specific toggles to K25 and no-sound defaults.
- **Source:** S2 (opened). **VERIFIED**

#### RD-PAU-070 — Automated checks pass and the chat is still unusable
- **Problem:** Rule-based scanners do not detect wrong announcement timing, focus order during streaming or duplicate speech.
- **Why it matters:** The team ships a green report and a broken experience.
- **Remedy:** A manual protocol per release of the assistant: send, wait, stop, retry, confirm an action, hand off, read a table; run on at least one desktop and one mobile screen reader, keyboard only, 400% zoom, forced colours, reduced motion, in both directions.
- **AK-Core:** `GAP`. Add an "assistant accessibility script" to `design/ak-default/qa/` and require its evidence record before an assistant goes to production. Use the `ds-tech-auditor` route for the review.
- **Source:** Own synthesis; S40–S42 by title. **UNVERIFIED**

### L. RTL, multilingual input and mobile

#### RD-PAU-071 — Mixed-direction text is scrambled
- **Problem:** Arabic or Persian text with English terms, numbers, code or URLs renders in the wrong order, or the whole message sits in a left-to-right container. During streaming the direction flips when the first strong character arrives.
- **Why it matters:** Several 2025–2026 threads in the forums and trackers of well-known AI coding tools carry titles such as "Chat UI breaks with mixed Persian/Arabic (RTL) + English (LTR) text" and "Arabic RTL chat text renders with broken BiDi layout". AK-Core's default locales are Arabic and English.
- **Remedy:** Set direction per block, not per conversation: `dir="auto"` on each paragraph, list item and table cell. Isolate inline code, URLs, identifiers and numbers with `<bdi>` or `unicode-bidi: isolate`. Code blocks are always left-to-right. The composer uses `dir="auto"`. Use logical CSS properties. Test with recorded streams that begin with a Latin word inside an Arabic sentence.
- **AK-Core:** `GAP`. L1 says nothing on direction inside messages. Add bidi rules to the message renderer, fixture conversations (Arabic with Latin terms, Latin with Arabic names, numbers, code, tables) and RTL/LTR screenshots of each.
- **Source:** S43–S46 by title only (forum threads not opened). **PARTIALLY_VERIFIED**

#### RD-PAU-072 — The reply language follows the interface, not the user
- **Problem:** A user writes in Arabic in an English-language interface and receives English, or the reverse; screen readers pronounce the reply with the wrong voice.
- **Why it matters:** The answer is unreadable or mispronounced. WCAG 3.1.2 Language of Parts applies.
- **Remedy:** Reply in the language of the user's message unless they ask otherwise. Set `lang` on each message. Suggested prompts, status lines, errors and confirmation cards come from localized content keys, never from the model. Use locale number, date and currency formats from K09 in cards.
- **AK-Core:** `PARTIAL`. K09 covers locale negotiation. Add a `lang` field per message in the contract and an eval set per locale, including mixed-language input.
- **Source:** Own knowledge; SC number from memory. **UNVERIFIED**

#### RD-PAU-073 — The on-screen keyboard hides the composer or the last message
- **Problem:** On phones the keyboard covers the input, pushes messages out of view, or leaves a gap; behaviour differs between iOS Safari and Android Chrome.
- **Why it matters:** Typing blind ends the session. Browser trackers and vendor posts on viewport resize behaviour show this is a long-running platform difference.
- **Remedy:** Size the chat with dynamic viewport units and the Visual Viewport API; consider the `interactive-widget` viewport setting where supported. Composer font size at least 16 px to stop iOS zooming on focus. Respect safe-area insets. Keep the last message visible when the keyboard opens. Test on real iOS and Android devices in both orientations.
- **AK-Core:** `GAP`. Add a `sheet` variant spec for small screens with these rules and include "keyboard open" as a required state in the page map for assistant screens.
- **Source:** S47–S49 by title only; details from memory. **PARTIALLY_VERIFIED**

#### RD-PAU-074 — A desktop widget squeezed onto a phone, or a web pattern copied into the app
- **Problem:** A small floating window is used on a 360 px screen; in the mobile app the chat list has broken scroll, keyboard and reading order.
- **Why it matters:** Touch targets shrink, content is clipped, and the back gesture closes the wrong thing.
- **Remedy:** On small screens the assistant is a full-height sheet or its own screen; back closes it; targets at least 44×44 px. In the Expo app use a native list with correct accessibility order, a keyboard-aware layout and native haptics for send and completion, behind the same K29 event contract.
- **AK-Core:** `PARTIAL`. L1 names "FlatList (inverted)" for React Native. Add the mobile screen template, a check that an inverted list keeps correct screen-reader order, and parity tests between web and app for every message part.
- **Source:** Own knowledge. **UNVERIFIED**

### M. Voice

#### RD-PAU-075 — Voice input without review
- **Problem:** Speech is transcribed and sent at once.
- **Why it matters:** Recognition errors in names, numbers and mixed-language speech become instructions. For an agent that acts, that is a safety problem as well as a usability one.
- **Remedy:** Default voice to dictation: the transcript appears in the composer and the user sends it. Prime the microphone permission with a reason before the system prompt. Show a clear recording state and a way to cancel. Confirm critical entities (amounts, dates, recipients) visually.
- **AK-Core:** `GAP`. Add a `VoiceInputButton` with states idle, priming, listening, transcribing, error, and reuse `PermissionPriming`. Voice output always has a visible transcript and Stop, and never plays automatically.
- **Source:** Own synthesis. **UNVERIFIED**

#### RD-PAU-076 — Full voice conversation is a separate product
- **Problem:** A team adds a "voice mode" to the chat widget and expects the same quality.
- **Why it matters:** Practitioner guides (found by title: "Voice UX: Latency, Turn-Taking, and Barge-In", "Where voice agents fail in production: latency, turns and interruptions") treat response delay, interruption handling and turn detection as the main failure points. The 2026 analyst note in S4 also lists voice as an investment area.
- **Remedy:** Treat real-time voice as its own surface with its own budget and tests: end-to-end delay, interruption, silence handling, noisy rooms, accents and dialects. Keep confirmations for actions on screen where there is one.
- **AK-Core:** `GAP`. Keep real-time voice out of the K29 core; define it as an optional pack with its own acceptance tests. Decide through the owner question below.
- **Source:** S50–S52 by title only; S4 (opened) for the investment note. **PARTIALLY_VERIFIED**

### N. Generative UI

#### RD-PAU-077 — Model-written HTML rendered in the product
- **Problem:** The assistant returns markup or code that the client renders.
- **Why it matters:** It breaks the design system, accessibility and security at once. The two public approaches in 2026 differ here: one sends a declarative description and the host renders only trusted components from a predefined catalog (no raw HTML); the other runs custom web apps in an isolated iframe with a bridged channel, at the cost of design inconsistency and performance.
- **Remedy:** Default to the catalog model: the model selects from a closed list of AK Default components through a typed schema, and the server validates the payload. Use sandboxed iframes only for state-heavy custom modules, by ADR.
- **AK-Core:** `GAP`. Define a K29 "UI part" catalog as Zod schemas that map one-to-one to DS components (`result-set`, `choices`, `form`, `table`, `chart`, `confirmation`, `plan`). Unknown or invalid parts fall back to text. No path renders model-produced HTML. The declarative format in S7 showed version v0.9 in its sample; treat it as pre-1.0.
- **Source:** S7 (2026-06-17, opened); S30 by title. **VERIFIED**

#### RD-PAU-078 — The same question produces a different interface each time
- **Problem:** The model chooses layout freely, so controls move between turns.
- **Why it matters:** Users cannot build habits, support cannot describe the screen, and visual tests have nothing stable to compare.
- **Remedy:** Bind intents to templates: the model fills data and picks among a few approved templates per intent; it does not compose layout. Snapshot-test each template with fixtures.
- **AK-Core:** `GAP`. Add an intent-to-template map to the assistant definition and include every template in DS visual regression in all four modes and both directions.
- **Source:** Own judgement. **UNVERIFIED**

#### RD-PAU-079 — Generated UI skips accessibility, localization and tokens
- **Problem:** Dynamic components arrive without labels, in one language, with hard-coded styles.
- **Why it matters:** Each generated card is a new place to fail WCAG and RTL. With the catalog approach the host converts the description into its own native components, so quality comes from the design system once.
- **Remedy:** Catalog components take data only: labels come from content keys or validated model text placed in labelled slots; no style properties in the schema. A limitation to accept: the catalog restricts what can be shown and handles complex client-side logic poorly.
- **AK-Core:** `GAP`. Rule: UI-part schemas have no styling fields; every part passes the DS accessibility checks with fixture data in `ar` and `en`.
- **Source:** S7 (opened). **VERIFIED**

#### RD-PAU-080 — Model content that looks like the application
- **Problem:** Generated text or cards imitate system messages, confirmation dialogs or login prompts.
- **Why it matters:** Users cannot tell a trusted control from model output; this is the visible side of `RD-PAS-014`.
- **Remedy:** A consistent visual boundary: model-produced content sits inside the message surface with the AI label; confirmation, payment and sign-in controls are rendered only by the application, outside the model's content area, in a style the model's parts cannot reproduce. Strip or neutralise Markdown that imitates buttons or alerts.
- **AK-Core:** `GAP`. Reserve a "trusted action" surface style for `ConfirmationCard` and forbid UI parts that resemble it; add a red-team fixture with spoofed confirmation text.
- **Source:** Own synthesis; builds on `RD-PAS-014`. **UNVERIFIED**

### O. Abandonment and metrics

#### RD-PAU-081 — Containment or deflection used as the success metric
- **Problem:** The team reports the share of conversations that ended without a human.
- **Why it matters:** Containment counts a user who gave up as a success. A vendor source defines it as users who leave without speaking to a human and cites another vendor's claim that up to 20% of "contained" tickets are users who dropped off because the bot was unhelpful. The source is from 2023 and promotes its own metric.
- **Remedy:** Lead with verified resolution: the conversation was relevant, accurate, safe and needed no human, judged by sampling or a calibrated grader (`RD-PAS-062`). Report containment only next to it. Add "contact again within N days on the same topic" as the check on false resolution.
- **AK-Core:** `PARTIAL`. `RD-PAS-076` lists a dashboard. Fix the metric definitions in the kernel so projects cannot report containment as resolution.
- **Source:** S8 (2023-09-29, vendor, opened); S24–S26 by title. **VERIFIED**

#### RD-PAU-082 — No UX metric set for agent actions
- **Problem:** Action-taking assistants are measured like question-answering ones.
- **Why it matters:** Trust in actions shows in different signals.
- **Remedy:** Track per task type, using the article's representative thresholds as starting points: plan acceptance without edit (above 85%), "do it myself" rate (above 10% triggers review), undo rate (above 5% switches automation off), clarification rate (5–15%), completion after clarification (above 90%), share of users at each autonomy level, and tickets about unclear agent behaviour per 1,000 active users.
- **AK-Core:** `GAP`. Add these as named events and a default dashboard in K30; wire the undo-rate rule to the per-tool kill switch of `RD-PAS-083` as an alert, not an automatic action, until the owner decides.
- **Source:** S3 (opened). **VERIFIED**

#### RD-PAU-083 — Discoverability and perceived speed are not measured
- **Problem:** Nobody knows how many users see the launcher, open it, send a first message or wait how long.
- **Why it matters:** The study's core finding is non-use. A product cannot fix what it does not count. Analyst data adds that users pushed through failed AI turns are less likely to return, so repeat use is a key signal.
- **Remedy:** A funnel: launcher viewed → opened → first message → suggestion used → task resolved → returned within 30 days. Client-side timing: send to first visible output, send to complete, stop rate. Report at the 75th percentile like other field metrics.
- **AK-Core:** `GAP`. Add assistant timing marks to the kernel's real-user monitoring collector (if the kernel adopts one) and the funnel to K30. Targets are per project; the kernel ships the definitions.
- **Source:** S1, S4 (opened) for the reasons; metric list is a proposal. **PARTIALLY_VERIFIED**

#### RD-PAU-084 — The assistant ships without a usability test
- **Problem:** Evals pass and no person outside the team has tried the assistant.
- **Why it matters:** The findings in this file about invisibility, vague welcomes, dead ends and slowness came from a moderated test with 9 people in 60-minute sessions, not from offline evaluation. Evals measure answers; they do not measure whether anyone opens the panel.
- **Remedy:** Before production: a moderated test with at least five target users on the real build, including first-use without prompting, the top tasks against the non-AI path, one failure case and one handoff. Include one screen-reader user and one Arabic session. Repeat after major changes.
- **AK-Core:** `GAP`. Add "assistant usability evidence" to the launch-readiness checklist of `RD-PAS-088` and a test-script template under `docs/`.
- **Source:** S1 (opened) for the method; participant count of five is a common practice figure, not sourced here. **PARTIALLY_VERIFIED**

### Consolidated ship list (derived from the items above; proposal)

| Kind | What K29 and AK Default should ship |
|---|---|
| Surfaces | `AssistantLauncher` (labelled), `AssistantChat` variants `panel`, `sheet`, `page`, `inline`; `ContextualAssistantPrompt`; `TaskIndicator` |
| Message parts | `text`, `citation`, `result-set`, `choices`, `form`, `clarify`, `table`, `code`, `plan`, `confirmation`, `activity`, `follow-ups`, `prefill`, `navigate` (one Zod schema each, shared by web and app) |
| Message variants | `user`, `assistant`, `human-agent`, `system`, `declined`, `no-answer`, `correction`, `stopped`, `not-sent`, one per error code |
| Trust | `AiLabel`, `AiExplainPopover`, `CitationMarker`, `SourceList`, `ContextChip`, AI field states with revert |
| Control | `PlanPreviewCard`, `ConfirmationCard`, `UndoToast`, `AgentActivityLog`, autonomy setting, Stop, Retry, Edit-and-resend, `JumpToLatest` |
| People | `HandoffBanner`, handoff summary preview, `FeedbackReasons` |
| Privacy | `AssistantPrivacyNotice`, `ConversationList`, temporary mode, `MemoryManager`, per-user AI visibility switch |
| States (page map) | empty, first use, writing, activity, stopped, error (each code), declined, no answer, confirmation pending, undo available, handoff queued/connected/async, offline, keyboard open, budget reached, AI disabled |
| Tokens | `--size-assistant-panel`, `--size-assistant-sheet`, `--color-ai-surface`, `--color-ai-border`, `--color-ai-text`, trusted-action surface, fixed-edge offsets |
| Checks | one launcher per page; consistent help order; launcher overlaps nothing; streaming node not live; timed loading announcements; focus walk per variant; reflow at 320 px and 400%; bidi fixtures in both directions; keyboard-open state on devices; no model HTML rendered; only verified citations rendered; each task has a non-AI route; every terminal reply has a next step |

## 3. Top 10 takeaways for AK-Core

1. Do not ship a chat by default: require a written assistant job statement, because on-site assistants that duplicate search and navigation go unused (001, 002, 014).
2. Make the entry point visible and contextual: labelled launcher, one per page, plus page-specific invitations and suggestions (003, 004, 012).
3. Keep a person reachable at all times and never make AI a mandatory first step; 87% of surveyed customers call the human option essential (050, 051).
4. For actions, ship plan preview, application-rendered confirmation, a user-visible activity log and time-limited undo before any autonomy (030, 032, 034).
5. Resolve the live-region conflict in `AssistantChat` and add timed loading announcements, message headings and a manual screen-reader script (063, 064, 065, 070).
6. Generative UI means a closed catalog of AK Default components behind typed schemas; never render model-written HTML (077, 079, 080).
7. Treat bidirectional text as a first-class test case for the message renderer; mixed Arabic and Latin text is a known failure in current AI products (071, 072).
8. Add one `AiLabel` with an explainability popover and forbid AI styling as decoration (044, 045).
9. Measure verified resolution, repeat use, undo rate and the open-to-first-message funnel; report containment only as a secondary figure (081, 082, 083).
10. Give users visible control of history, memory and data use, with memory off until opted in (057, 058, 059).

## 4. Owner questions

Each question lists the recommended option first.

**Q1. When K29 is enabled for a project, what does the project get by default?**
- A. **(Recommended)** No chat until the PRD contains an assistant job statement; inline AI actions and the admin assistant may be enabled separately. *Reason: the 2026 study found site assistants without a distinct job go unnoticed and unused.*
- B. A customer-facing chat on every project that enables K29.
- C. Inline AI actions only; chat always needs a change request.

**Q2. What is the default surface for the customer-facing assistant?**
- A. **(Recommended)** Side panel on desktop and full-height sheet on mobile, opened from a labelled launcher and from contextual invitations. *Reason: keeps page context, has room for cards and confirmation, and works on small screens.*
- B. Small floating window in the corner on all screens.
- C. A dedicated full page only.
- D. Command palette entry only.

**Q3. How should replies be announced to screen readers?**
- A. **(Recommended)** One shared announcer region, completed replies only, "Loading" spoken every 5 seconds while working; change `AssistantChat` by change request after a screen-reader test. *Reason: it follows the most recent detailed guidance and avoids the per-message live-region pitfall.*
- B. Keep the current `role="log" aria-live="polite"` on the message list.
- C. Ship both and choose per project.

**Q4. What is the highest autonomy level the kernel allows for action tools at first release?**
- A. **(Recommended)** "Act with confirmation" for all write tools; autonomous execution only per task type by ADR after undo-rate data exists; never for money or destructive tools. *Reason: matches the phased rollout in the pattern literature and K29's existing rule.*
- B. A user-facing autonomy dial with all four levels from the first release.
- C. Read-only assistants only in 1.0; actions come later.

**Q5. How visible is the path to a human?**
- A. **(Recommended)** "Talk to a person" always visible in the assistant header whenever K22 is enabled, with an asynchronous ticket when nobody is online. *Reason: 87% of surveyed customers say the human option is essential.*
- B. Offered only after a failure or when the user asks.
- C. No in-chat handoff; a link to the contact page.

**Q6. What may the model render besides text?**
- A. **(Recommended)** Only components from a closed AK Default catalog, through typed and server-validated schemas. *Reason: keeps design, accessibility, RTL and security under the design system.*
- B. The catalog plus sandboxed iframe modules, each approved by ADR.
- C. Text and links only in 1.0.

**Q7. What is the default for long-term memory across conversations?**
- A. **(Recommended)** Off; the user opts in and gets a "What I remember" page with edit and delete. *Reason: unseen memory is a privacy surprise and adds personal data to manage.*
- B. On by default with the same controls.
- C. No long-term memory in the kernel; conversation history only.

**Q8. What happens to a guest's conversation?**
- A. **(Recommended)** Kept for the browser session only, with a notice; cleared when the session ends. *Reason: safest on shared devices and smallest personal-data footprint.*
- B. Kept on the device for 30 days.
- C. Guests cannot use the assistant; sign-in required.

**Q9. How much voice does kernel 1.0 include?**
- A. **(Recommended)** Dictation only: speech becomes editable text in the composer. *Reason: gives most of the convenience without the latency, interruption and recognition risks of live voice.*
- B. Full real-time voice conversation as part of K29.
- C. No voice in 1.0.

**Q10. Which number leads the assistant dashboard?**
- A. **(Recommended)** Verified resolution rate together with repeat use; containment shown only as a secondary figure. *Reason: containment counts users who gave up as successes.*
- B. Containment or deflection rate.
- C. Satisfaction score only.

**Q11. How is user feedback collected?**
- A. **(Recommended)** Thumbs on every answer, optional reason chips on thumbs-down, plus behaviour signals; no survey during the conversation. *Reason: platform guidance says feedback must be voluntary and must not interrupt.*
- B. A satisfaction survey at the end of every conversation.
- C. Both thumbs and an end survey.

**Q12. Who can switch AI features off?**
- A. **(Recommended)** Each user (hide AI entry points) and each tenant (disable); every AI task keeps a non-AI route. *Reason: platform guidance requires a good experience for people who opt out, and users ask for a real off switch.*
- B. Tenant administrators only.
- C. Nobody; AI features are part of the product.

**Q13. What must be shown before an assistant goes to production?**
- A. **(Recommended)** Passing evals plus a moderated usability test with at least five target users, including one screen-reader session and one Arabic session. *Reason: the main failures found in 2026 research were invisible to offline evaluation.*
- B. Passing evals and automated accessibility checks only.
- C. Internal team trial only.

**Q14. Should answers show a confidence percentage?**
- A. **(Recommended)** No number; show scope, sources and a "could not verify" state set by the server. *Reason: an uncalibrated percentage creates false trust.*
- B. Show a percentage on every answer.
- C. Show a percentage only in projects that measure calibration.

## 5. Source list

Opened in this run (the fetch tool returned an extraction of the page; see limitations):

- S1 — Nielsen Norman Group, "What Is Your Site's AI Chatbot for? Users Can't Tell", 2026-03-20. <https://www.nngroup.com/articles/site-ai-chatbot/>
- S2 — Smashing Magazine (E. Bailey), "Making Immersive LLM Chat Experiences More Accessible", 2026-11-05. <https://smashingmagazine.com/2026/11/making-immersive-llm-chat-experiences-more-accessible/>
- S3 — Smashing Magazine (V. Yocco), "Designing For Agentic AI: Practical UX Patterns For Control, Consent, And Accountability", 2026-02-11. <https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/>
- S4 — Gartner press release, "87% of customers say companies using GenAI for customer service must provide access to a human agent", 2026-08-04. <https://www.gartner.com/en/newsroom/press-releases/2026-08-04-gartner-survey-finds-87-percent-of-customers-say-companies-using-genai-for-customer-service-must-provide-access-to-a-human-agent0>
- S5 — IBM Carbon Design System, "Carbon for AI" guidelines (date not shown). <https://carbondesignsystem.com/guidelines/carbon-for-ai/>
- S6 — Apple Human Interface Guidelines, "Generative AI" (new 2025-06-09, updated 2026-06-08). <https://developer.apple.com/design/human-interface-guidelines/generative-ai.md>
- S7 — Google Developers Blog, "A2UI + MCP Apps: Combining the best of declarative and custom agentic UIs", 2026-06-17. <https://developers.googleblog.com/en/a2ui-and-mcp-apps/>
- S8 — Ada (vendor blog), "Why customer service leaders are sounding the alarm on containment rate", 2023-09-29 (older). <https://www.ada.cx/blog/why-customer-service-leaders-are-sounding-the-alarm-on-containment-rate/>
- L1 — `design/ak-default/components/AssistantChat/README.md` (local).
- L2 — `AK-CORE.md` lines 1132–1142 (K29), 1088–1095 (K21, K22), 1065–1071 (K17) (local).

Found by search, title and URL only, not opened (dates not verified unless in the URL):

- S9 — NN/g, "Prompt suggestions". <https://www.nngroup.com/articles/prompt-suggestions/>
- S10 — Microsoft HAX Toolkit, "Guidelines for Human-AI Interaction". <https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/>
- S11 — NN/g, "Adding UI Controls to Prompting". <https://www.nngroup.com/articles/prompt-controls-genai/>
- S12 — NN/g, article with slug "less-chat-more-answer". <https://nngroup.com/articles/less-chat-more-answer>
- S13 — UX Collective, "The autonomy dial: a pattern toolkit for designing human control over AI". <https://uxdesign.cc/the-autonomy-dial-a-pattern-toolkit-for-designing-human-control-over-ai-12bfbe23ca70>
- S14 — Carbon Design System, AI label usage. <https://carbondesignsystem.com/components/ai-label/usage/>
- S15 — Gartner press release, customers three times more likely to use third-party GenAI than company chatbots, 2026-07-08. <https://www.gartner.com/en/newsroom/press-releases/2026-07-08-gartner-survey-finds-customers-are-three-times-more-likely-to-use-third-party-genai-than-company-provided-chatbots-for-customer-service>
- S16 — Microsoft Learn, "Overreliance on AI". <https://learn.microsoft.com/en-us/ai/playbook/technology-guidance/overreliance-on-ai/overreliance-on-ai>
- S17 — Microsoft Research, appropriate reliance on generative AI (PDF, 2024). <https://microsoft.com/en-us/research/uploads/prodnew/2024/03/GenAI_AppropriateReliance_Published2024-3-21.pdf>
- S18 — arXiv 2402.07632, "Understanding the Effects of Miscalibrated AI Confidence on User Trust, Reliance, and Decision Efficacy". <https://arxiv.org/html/2402.07632v4>
- S19 — arXiv 2412.15584, "To Rely or Not to Rely? Evaluating Interventions for…". <https://arxiv.org/html/2412.15584v3>
- S20 — arXiv 2410.22349, "Search Engines in an AI Era: The False Promise of Factual and Verifiable Source-Cited Responses". <https://arxiv.org/pdf/2410.22349>
- S21 — arXiv 2604.15326, "Analyzing the Presentation, Content, and Utilization of References in LLM-powered Conversational AI Systems". <https://arxiv.org/pdf/2604.15326>
- S22 — arXiv 2610.32883, "When Should I Trust This? Designing and Evaluating Factuality Indicators for LLM-based Chatbots". <https://arxiv.org/pdf/2610.32883>
- S23 — AWS Well-Architected, Agentic AI Lens, performance best practice page. <https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentperf02-bp04.html>
- S24 — Zendesk, "AI resolution rate". <https://www.zendesk.com/blog/ai/productivity/ai-resolution-rate/>
- S25 — Fin, "Chatbot Containment Rate Defined". <https://fin.ai/glossary/containment-rate>
- S26 — TechTarget, "Why call deflection is no longer the contact center's north star". <https://www.techtarget.com/enterprise-software/feature/Why-call-deflection-is-no-longer-the-contact-centers-north-star>
- S27 — LogRocket, "Where should AI go in your UI? A UX guide to AI feature placement". <https://blog.logrocket.com/ux-design/ai-ui-placement/>
- S28 — SAP design system, generative AI placement pattern. <https://www.sap.com/design-system/btp/patterns/generative-ai/ai-placement/usage>
- S29 — GitLab handbook, "AI panel" design document. <https://handbook.gitlab.com/handbook/engineering/architecture/design-documents/ai_panel>
- S30 — Microsoft Learn, MCP Apps UI guidelines for Copilot extensibility. <https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/plugin-mcp-apps-ui-guidelines>
- S31 — ZURB Radar, "Your Users Are Voting No on Your AI Features". <https://radar.zurb.com/article/your-users-are-voting-no-on-your-ai-features>
- S32 — UX Collective, "Nobody asked for the sparkle button". <https://uxdesign.cc/nobody-asked-for-the-sparkle-button-ae54ab5065c6>
- S33 — Figma forum, "Allow users to completely toggle off AI features". <https://forum.figma.com/suggest-a-feature-11/allow-users-to-completely-toggle-off-ai-features-55499>
- S34 — Decrypt, "AI Backlash Is Here: Even Sophisticated Users Are Getting Sick of Tech's Latest Obsession". <https://decrypt.co/346170/ai-backlash-sophisticated-users-getting-sick-techs-latest-obsession>
- S35 — University of Georgia (Grady), "AI Never Forgets: Exploring Users' Perceptions of AI Memory and ChatGPT's Memory Feature". <https://grady.uga.edu/research/ai-never-forgets-exploring-users-perceptions-of-ai-memory-and-chatgpts-memory-feature/>
- S36 — arXiv 2508.07664, "Understanding Users' Privacy Perceptions Towards LLM's RAG-based Memory". <https://arxiv.org/html/2508.07664v1>
- S37 — OpenAI, "Memory and new controls for ChatGPT". <https://openai.com/blog/memory-and-new-controls-for-chatgpt>
- S38 — arXiv 2410.14931, "'Ghost of the past': Identifying and Resolving Privacy Leakage of LLM's Memory Through Proactive User Interaction". <https://arxiv.org/html/2410.14931v1>
- S39 — Atlassian issue ROVO-978, "Ask Rovo: Dynamically updating content not announced for screen reader users". <https://jira.atlassian.com/browse/ROVO-978>
- S40 — T. Pan, "Streaming tokens meet the screen reader", 2026-06-29. <https://tianpan.co/blog/2026-06-29-streaming-tokens-meet-the-screen-reader>
- S41 — azukiazusa.dev, study of ways to convey streamed chat answers to screen readers (Japanese). <https://azukiazusa.dev/blog/accessible-streaming-chat-ui>
- S42 — GOV.UK accessibility blog, "Patterns for accessible webchats", 2016-12-09 (older). <https://accessibility.blog.gov.uk/2016/12/09/patterns-for-accessible-webchats/>
- S43 — Cursor forum, "Chat UI breaks with mixed Persian/Arabic (RTL) + English (LTR) text". <https://forum.cursor.com/t/chat-ui-breaks-with-mixed-persian-arabic-rtl-english-ltr-text/166124>
- S44 — Cursor forum, "Arabic RTL chat text renders with broken BiDi layout on Windows". <https://forum.cursor.com/t/arabic-rtl-chat-text-renders-with-broken-bidi-layout-on-windows/162815>
- S45 — Google AI developers forum, "RTL (Right-to-Left) text direction support". <https://discuss.ai.google.dev/t/rtl-right-to-left-text-direction-support/171762>
- S46 — Evil Martians, "600+ million people write right-to-left: 2 fixes your app needs". <https://evilmartians.com/chronicles/600-million-people-write-right-to-left-2-fixes-your-app-needs.md>
- S47 — Chrome for Developers, "Prepare for viewport resize behavior changes coming to Chrome on Android". <https://developer.chrome.com/blog/viewport-resize-behavior>
- S48 — WebKit Bugzilla entries 230225 and 259770 (titles not shown by the search tool). <https://bugs.webkit.org/show_bug.cgi?id=230225> · <https://bugs.webkit.org/show_bug.cgi?id=259770>
- S49 — DEV Community, "Fix mobile keyboard overlap with VisualViewport". <https://dev.to/franciscomoretti/fix-mobile-keyboard-overlap-with-visualviewport-3a4a>
- S50 — Picovoice, "Voice UX: Latency, Turn-Taking, and Barge-In". <https://picovoice.ai/guide/voice-agents/voice-ux-latency-turn-taking/>
- S51 — Agentic AI Foundation blog, "Where voice agents fail in production, part 1: latency, turns and interruptions". <https://aaif.io/blog/where-voice-agents-fail-in-production-part-1-latency-turns-and-interruptions>
- S52 — Salesforce blog, voice design principles. <https://www.salesforce.com/blog/voice-design-principles/>
