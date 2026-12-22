# RD-R22 — Multi-model and multi-vendor orchestration of AI coding agents (2026)

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-MMO-001` … `RD-MMO-087`
- **Scope:** Running Claude Code as orchestrator together with OpenAI Codex (independent reviewer, isolated implementer) and, possibly, other agent CLIs (Grok Build, Gemini CLI), on subscription plans (owner facts: Claude Max 20x and ChatGPT Pro, D-RD-060). The catalog covers: evidence on cross-model review, division-of-labour patterns, where a second model hurts, shared instruction sets, handoff formats, headless modes, limits and billing, terms, model selection and drift, outage fallback, data and privacy, protocols, parallelism and observability.
- **Out of scope (already researched, not repeated):** round 1 RD-R5 (`RD-AIW-*`, AI-native process problems) and wave 1 RD-R13 (`RD-AGO-*`, unattended operation). Where an item builds on one of them, the ID is cited instead of the content.

## Owner decisions this catalog builds on (not reopened)

1. Models are assigned by role: top model for orchestrator, contracts, integrator and high-risk review; mid model for builders; small model for mechanical work; escalate after two failures.
2. On a usage limit: wait if the reset is within 5 hours, and shift eligible tasks to the other vendor.
3. Review loop: one full review, then delta-only rounds, at most 3 rounds; only rule-cited findings block.
4. A fixed benchmark of about 12 tasks is rerun on every model or configuration change.
5. Design scoring is done by a different model than the designer.

## Method

1. Local facts were read with `grep`/`sed` from `tooling/agents/README.md`, `schemas/review-findings.schema.json`, `AK-CORE.md` 23.1–23.3 and `docs/research/AK-CORE-RD.md` (keys L1–L4). RD-R5 and RD-R13 were searched for duplicates only.
2. Web: 18 `WebSearch` calls and 8 `WebFetch` calls (the full budget). Search results returned titles and URLs only, no text snippets. One fetch was lost to a paywall redirect.
3. Official documentation and source code were read through the Context7 documentation index (not counted in the web budget): Claude Code docs (4 queries), `openai/codex` source on `main` (3), `openai/codex-plugin-cc` (1), `xai-org/grok-build` (1), Gemini CLI docs (1).
4. Confidence labels: **VERIFIED** = the source text was opened (fetch or Context7) and supports the claim. **PARTIALLY_VERIFIED** = only the title or part of the claim was confirmed; details recalled from memory are marked "recalled". **UNVERIFIED** = own knowledge or design inference.

## Limitations (stated honestly)

- **Label counts (first label on each item's source line, 87 items):** 55 VERIFIED, 17 PARTIALLY_VERIFIED, 15 UNVERIFIED. The label covers the problem or fact. In most items the remedy and the AK-Core implication are design proposals, marked as such on the source line.

- **Not verified:** numeric usage limits of Claude Max 20x; which ChatGPT Pro tier the owner has ($100, $200 or $500); weekly Codex limit numbers; the amount of the monthly API credit in Max plans; the exact names of OpenAI's data-control settings for Codex; OpenAI's terms text on automating the Codex CLI; whether Claude Code or Codex speak ACP; the Codex image-input flag; the Gemini CLI setting that renames its context file.
- **Title only (content not opened):** sources S3–S7, S9–S11, S13, S18, S20, S27–S31. Items resting on them say so. In particular, the most relevant paper found, "When Does a Second Model Help? Cross-Model Review in LLM Verification" (S4), could not be opened.
- **Academic evidence on judge bias (S1) used open-weight model families**, not Claude or GPT. Applying it to the owner's two vendors is an extrapolation.
- **Practitioner evidence is thin:** one report was read in full (S12, a single small task). The owner's own experience (15 to 30 findings per round, no convergence) and RD-AGO-061 remain the strongest data on review loops.
- **Version drift:** Codex facts come from the `main` branch source, which can be ahead of the pinned Codex CLI 0.174.0 (L1). Every flag must be re-checked against `codex exec --help` before it enters an adapter. Claude Code facts are from the docs as indexed on 2026-12-18; the installed version was not checked.
- **A local conflict was found, not resolved:** L1 says the owner is on the ChatGPT Free plan (PD-004) and pins `gpt-6-luna`; D-RD-060 says ChatGPT Pro. See RD-MMO-035.

---

## 1. Catalog

### A. Evidence: does a second model family find more?

#### RD-MMO-001 — Judges favour their own model family, and the effect is measurable
- **Problem / practice:** In 9,312 pairwise judgments across four open-weight families, every family gave its own family a lift of 3.4 to 8.4 percentage points after candidate quality was held fixed (global effect 0.067, 95% CI 0.053–0.084). The usual per-family statistic mostly measures candidate quality (r = 0.95), so naive checks miss the bias.
- **Why it matters:** A Claude reviewer or scorer judging Claude-built work is biased toward passing it. This supports decision 5 (design scoring by another model) and rule 2 (writer ≠ reviewer).
- **Remedy (2026):** The judge comes from a different family than the author. Record both identities with every verdict.
- **AK-Core:** Review and score records carry `authorModel` and `reviewerModel`; the gate validator rejects same-family evidence where cross-family is required (see RD-MMO-075 for the labelled exception).
- **Source:** S1 (2026-09-15) · VERIFIED (abstract page; open-weight families, so the transfer to Claude/GPT is an extrapolation)

#### RD-MMO-002 — The order of presentation flips judge decisions
- **Problem / practice:** In the same study, 55.4% of A/B versus B/A pairs reversed, and panel composition changed 18.5% of pairwise outcomes against a family-balanced reference.
- **Why it matters:** Any "pick the better of two" step (best-of-n code, design variants, blind comparison with the previous round) can be decided by position, not quality.
- **Remedy (2026):** Run every pairwise comparison in both orders. Accept a pick only if it is stable under the swap; otherwise it is a tie and a deterministic tie-break decides (tests, measured budget, smaller diff).
- **AK-Core:** The design-score and best-of-n adapters run both orders and store `swapStable: true|false`. The benchmark reports swap stability for each judge configuration.
- **Source:** S1 · VERIFIED

#### RD-MMO-003 — Errors correlate across vendors, so a second model is not an independent check
- **Problem / practice:** "Correlated Errors in Large Language Models" (ICML 2025) reports that models often give the same wrong answer when both are wrong (recalled: about 60% agreement when both err, across several hundred models), and that larger, more accurate models from different providers still have highly correlated errors.
- **Why it matters:** Two top models can share one wrong assumption about the spec. The practitioner in S12 concedes the same: more rounds do not fix a shared wrong assumption.
- **Remedy (2026):** Cross-model review supplements executable evidence; it never replaces it. Two models agreeing is not evidence.
- **AK-Core:** Evidence order in gate checklists: deterministic check (test, contract, type, lint) > cross-family review > same-family review. `MP-ORCH` gets one sentence: "agreement between agents is not proof".
- **Source:** S3 (2025, older) · PARTIALLY_VERIFIED (title and venue confirmed; figures recalled, not re-opened); S12 · VERIFIED

#### RD-MMO-004 — Measure the cross-model lift on seeded defects instead of assuming it
- **Problem / practice:** A dedicated paper on when a second model helps exists (S4) but was not opened. No opened source gives a defect-recall number for "Codex reviewing Claude" against "Claude reviewing Claude".
- **Why it matters:** The whole second-vendor cost (quota, latency, non-convergence) is justified only by defects it finds that the first vendor misses. That number is unknown for this stack.
- **Remedy (2026):** Add review tasks to the fixed benchmark: diffs with known seeded defects (authorization gap, missing index, race, unvalidated input, broken contract) and clean diffs. Measure recall and false blockers for same-family, cross-family and both.
- **AK-Core:** `benchmarks/agents/review-seeded/` with an answer key that no agent can read; metrics `recallBlocker`, `falseBlockersPerCleanDiff`. Read S4 before the review policy is frozen.
- **Source:** S4 (2026-10) · PARTIALLY_VERIFIED (title only); benchmark design · UNVERIFIED

#### RD-MMO-005 — LLM reviewers over-correct, and asking for explanations and fixes makes it worse
- **Problem / practice:** A 2026 study finds that LLMs "frequently misclassify correct code implementation as non-compliant or defective" when judging code against requirements, and that more detailed prompts, especially those requiring explanations and proposed corrections, raise the misjudgment rate. The authors propose a filter that validates the original and the reviewer's revised code against tests and spec-constrained tests.
- **Why it matters:** This is a direct explanation for 15 to 30 findings per round. The current findings schema (L2) requires `evidence` and `recommendation` on every finding, which is the prompt shape the study warns about.
- **Remedy (2026):** A finding blocks only when it is proved: a failing test, a reproducible command, or an exact spec quote that the code contradicts. Everything else is advisory.
- **AK-Core:** Findings schema v2 (RD-MMO-046): `proof` is mandatory for severity `blocker`; the adapter demotes unproved blockers to `advisory` before the orchestrator sees them.
- **Source:** S2 (2026-02-28) · VERIFIED (abstract page; no numbers on that page)

#### RD-MMO-006 — A small, well-scoped cross-vendor loop did converge and found real defects
- **Problem / practice:** One practitioner ran Codex as reviewer of Claude's work on one small change: plan review found 8 gaps (7 major), then the done-gate rounds returned 4, 2 and 0 gaps. Four Codex runs, one afternoon, a regular ChatGPT subscription. The author judged every finding sound.
- **Why it matters:** It is the opposite of the owner's experience, and the differences are concrete: a PASS/FAIL verdict contract, improvements capped at 5 and excluded from the verdict, fresh sessions, rejected findings carried forward, caps of 3 and 2 rounds, and a very small scope.
- **Remedy (2026):** Copy the mechanics (RD-MMO-022 to 026), and keep the review unit small (RD-MMO-031).
- **AK-Core:** These mechanics go into the review-loop controller, not into prompt wording alone.
- **Source:** S12 (posted Jul 22, edited Aug 5; year not shown) · VERIFIED (single report, n = 1)

#### RD-MMO-007 — Calibrate the reviewer's precision against owner-labelled findings
- **Problem / practice:** Several 2026 papers audit LLM judges in software engineering and compare them with developers (S11). They were not opened, but the direction matches S2: a model judge has its own weighting of what matters.
- **Why it matters:** Without a labelled sample, nobody knows whether 20 findings contain 15 real issues or 2.
- **Remedy (2026):** The owner labels one batch of about 30 real findings as valid or invalid. Reviewer prompt, model and effort are tuned until blocker precision passes a threshold. The same method the owner chose for design scoring (reference pages plus the owner's sample).
- **AK-Core:** `benchmarks/agents/review-calibration/labels.jsonl`; the review prompt (P21) may change only with a before/after precision figure.
- **Source:** S11 · PARTIALLY_VERIFIED (titles only); method · UNVERIFIED

#### RD-MMO-008 — Review comments get acted on when they are short, anchored to a hunk and deliberately triggered
- **Problem / practice:** A study of AI code review in GitHub Actions (recalled: 16 tools, over 22,000 comments, 178 repositories) found that comments more often lead to code changes when they are concise, contain a code snippet, are tied to a specific hunk and are manually triggered.
- **Why it matters:** Long, file-level, automatically triggered reviews are mostly ignored, which trains the author agent to argue instead of fix.
- **Remedy (2026):** One issue per finding, with file and line, a length limit, and a minimal patch for non-blockers. Reviews run at defined checkpoints, not on every stop.
- **AK-Core:** In diff mode the schema makes `file` and `line` non-null and limits `title` and `evidence` length (today both are nullable, L2).
- **Source:** S10 (2025-08, older) · PARTIALLY_VERIFIED (title confirmed; figures recalled)

#### RD-MMO-009 — Use diversity for checking and the single best model for making
- **Problem / practice:** "Rethinking Mixture-of-Agents" found that aggregating several outputs of the one best model beat mixing different models (recalled: +6.6% on AlpacaEval 2.0, +3.8% average). Mixing in a weaker model lowers the quality of generated output.
- **Why it matters:** "Use both vendors everywhere" is wrong for building. Diversity pays in verification (RD-MMO-001, 003), not in generation.
- **Remedy (2026):** Builders for a task class use the model that scores best on that class. The other family reviews. Do not merge two vendors' drafts of the same code.
- **AK-Core:** Rule in 23.2: one author vendor per task; "blend two implementations" is not an allowed integration step.
- **Source:** S5 (2025-02, older) · PARTIALLY_VERIFIED (title confirmed; figures recalled)

#### RD-MMO-010 — A capable single agent can outgrow collaboration, so keep a single-agent baseline
- **Problem / practice:** A 2026 paper is titled "Capable language models can outgrow the benefits of collaboration" (not opened). Google's study (RD-MMO-011) also finds that "more agents" often hits a ceiling.
- **Why it matters:** Each model generation can change whether a multi-agent configuration still pays. A harness tuned for last year's models becomes pure overhead.
- **Remedy (2026):** Every benchmark run includes the configuration "top model alone, no second vendor". A multi-agent default must beat it on quality or on wall-clock.
- **AK-Core:** `benchmarks/agents/configs/baseline-single.yaml` is mandatory in every comparison report.
- **Source:** S9 (2026) · PARTIALLY_VERIFIED (title only); S8 · VERIFIED

### B. Division-of-labour patterns and their measured cost and benefit

#### RD-MMO-011 — Multi-agent work helps parallel tasks and hurts sequential ones
- **Problem / practice:** Across 180 agent configurations and four benchmarks, centralized coordination improved a parallelizable task by 80.9% over a single agent, while every multi-agent variant degraded a sequential planning task by 39–70%. Independent agents amplified errors 17.2 times; centralized coordination held this to 4.4 times. Coordination overhead grows with the number of tools (a coding agent with 16+ tools is the cited example).
- **Why it matters:** Handing a sequential chain (migration → entity → service → contract) from one vendor to another mid-way is the worst case: all the overhead, none of the parallel gain.
- **Remedy (2026):** Fan out only tasks that are parallel in shape, always under one coordinator that validates results. A sequential chain stays inside one agent session of one vendor.
- **AK-Core:** Task files get `shape: parallel | sequential` and `chainId`. The supervisor never splits a `chainId` across vendors, including on a limit shift (decision 2 applies between chains, not inside one).
- **Source:** S8 (2026-01-28) · VERIFIED

#### RD-MMO-012 — Review the plan and the contract with the other vendor before any code exists
- **Problem / practice:** In S12 the highest-yield review was "round zero" on the plan: 8 gaps, 7 major, before a line was written.
- **Why it matters:** A defect found in a contract costs one edit. Found after three builders implemented it, it costs three fix rounds and three reviews.
- **Remedy (2026):** Cross-vendor review is spent first on task contracts, plans and schemas, in path mode. The later code review then has a narrower question: does the diff meet the reviewed contract.
- **AK-Core:** `run-codex-review.sh path` on the task contract is a precondition for builders at risk tier medium and above; the contract review record is linked from the task file.
- **Source:** S12 · VERIFIED (single report)

#### RD-MMO-013 — One driver holds plan and state; the second vendor never plans
- **Problem / practice:** Practitioner posts describe a driver/worker split as what works in production and a fixed division of labour as the stable setup (titles only). Two agents that both plan produce two plans.
- **Why it matters:** Competing plans create the conflicts that later look like "review disagreement".
- **Remedy (2026):** Only the orchestrator writes task files and updates state. Codex receives a task file or a review pack. It may criticize a plan (RD-MMO-012) but never authors one.
- **AK-Core:** Confirms 23.1 (D6). Adapter prompts contain no planning instruction; the task-report schema (RD-MMO-049) has no "next tasks" field, only `openIssues`.
- **Source:** S13 · PARTIALLY_VERIFIED (titles only)

#### RD-MMO-014 — Best-of-n needs a deterministic selector, not a judge's taste
- **Problem / practice:** Generating n candidates and letting a model pick multiplies cost by n plus the judge, and the pick is exposed to position and family bias (RD-MMO-001, 002).
- **Why it matters:** Without an objective selector, best-of-n buys variety, not quality.
- **Remedy (2026):** Allow best-of-n only where a measured selector exists (acceptance tests passed, accessibility violations, bundle size, performance budget) or where variance is the point (visual direction of a key page). A judge model is the tie-break only, run in both orders.
- **AK-Core:** Task field `bestOfN: {n, selector}`; default n = 1; candidates come from the same best builder model (RD-MMO-009), each in its own worktree.
- **Source:** S1, S5 · VERIFIED / PARTIALLY_VERIFIED; the rule itself · UNVERIFIED (design inference)

#### RD-MMO-015 — With two reviewers, take the union of proved findings and the intersection of opinions
- **Problem / practice:** High-risk diffs already get two reviewers (L3, 23.3). Taking every finding from both doubles the noise; taking only shared findings loses real ones.
- **Why it matters:** The second reviewer should raise recall without doubling the fix load.
- **Remedy (2026):** A proved finding from either reviewer blocks. An unproved finding blocks only if both reviewers raised it independently at the same location; otherwise it is advisory.
- **AK-Core:** The merge step de-duplicates by `ruleRef` plus file plus line (± 3 lines) and sets `raisedBy: [codex, claude]`.
- **Source:** inference from S2, S3 · UNVERIFIED

#### RD-MMO-016 — No free-form debate; one evidence exchange, then escalate
- **Problem / practice:** Studies of multi-agent debate find that it often fails to beat simpler baselines such as self-consistency while using more compute (recalled from S6 and S7); S6 adds that mixing model families helps more than adding rounds.
- **Why it matters:** "Argue until they agree" burns two quota pools and can end in agreement on a wrong answer (RD-MMO-003).
- **Remedy (2026):** A disagreement gets exactly one exchange, and each side must attach evidence (failing test, benchmark, spec reference), as 23.2 already requires. No evidence on either side means the spec is ambiguous: the output is a spec question, not a code change.
- **AK-Core:** Disagreement record with `evidenceA`, `evidenceB`, `outcome`. An evidence-free disagreement opens a change-request candidate (P20) against the requirement ID; a count per requirement shows which documents are weak.
- **Source:** S6 (2025-02), S7 (2023-11, older) · PARTIALLY_VERIFIED (titles confirmed; findings recalled)

#### RD-MMO-017 — Cascade cheap-to-expensive for builders, never for high-risk review
- **Problem / practice:** On Codex, one million input tokens cost 200 credits on GPT-6.3 Astra, 50 on GPT-6.2 Sol and 2.5 on GPT-6 Luna, a ratio of 80 : 20 : 1. A typical task on Sol uses 2–15 credits.
- **Why it matters:** A cascade works when failure is visible (the gate fails, so escalate). A cheap reviewer that wrongly passes a diff produces no failure signal, so nothing escalates.
- **Remedy (2026):** Builders and mechanical checks start low and escalate after two failures (decision 1). High-risk review, contracts and integration start at the top model. A small model reviews only where a deterministic oracle confirms the result.
- **AK-Core:** Routing table entries `review.highRisk: {tier: top, cascade: false}` and `review.mechanical: {tier: small, oracle: required}`.
- **Source:** S19 (stored copy 2026-12-17) · VERIFIED (credit figures); rule · UNVERIFIED (design inference)

#### RD-MMO-018 — "Review by test": the second vendor writes adversarial tests instead of prose findings
- **Problem / practice:** Prose findings need triage and are often wrong (RD-MMO-005). A test either fails on the code or it does not.
- **Why it matters:** It moves second-vendor effort to an output that verifies itself and remains as a regression asset.
- **Remedy (2026):** For backend modules, Codex task mode gets write access to test paths only and the contract as input. Tests that fail on the implementation become proved findings; tests that pass become coverage.
- **AK-Core:** Extends the 23.2 row "Adversarial tests / edge cases | Codex". Adapter mode `run-codex-task.sh --profile adversarial-tests` with a path allowlist of test directories; a mutation check on a seeded fault proves that the tests can fail at all.
- **Source:** inference from S2; L3 · UNVERIFIED (design)

#### RD-MMO-019 — Cross-vendor rescue is the last escalation step before the owner
- **Problem / practice:** OpenAI's official plugin for Claude Code ships a `/codex:rescue` command for delegating a task to Codex when work is stuck, next to `/codex:review` and `/codex:adversarial-review`.
- **Why it matters:** After two failures and a top-model attempt in the same family, a third attempt in that family tends to repeat the same idea. A different family starts from different priors.
- **Remedy (2026):** Escalation ladder: mid model → top model of the same vendor → top model of the other vendor in a fresh worktree with the failed diffs and gate output → owner.
- **AK-Core:** `escalation: [mid, top, otherVendorTop, owner]` in the routing table; applies only to tasks marked `assignee: either` (RD-AGO-080).
- **Source:** S14 · VERIFIED (commands exist); ladder · UNVERIFIED (design)

#### RD-MMO-020 — Assign roles from benchmark scores per task class, not from reputation
- **Problem / practice:** Public opinion on which agent is "ahead" flips with each release (practitioner titles in early and late 2026 point in opposite directions).
- **Why it matters:** A fixed belief such as "Codex is the better reviewer" or "Claude is the better UI builder" becomes wrong without anyone noticing.
- **Remedy (2026):** The 12-task benchmark reports scores per task class (backend module, migration, Angular page, Expo screen, test writing, review, document). The routing table cites the result file that justifies each assignment.
- **AK-Core:** `catalogs/agents/routing.yaml` entries carry `evidence: benchmarks/agents/results/<date>-<configHash>.json`; a routing change is a change request with before and after scores.
- **Source:** S13 · PARTIALLY_VERIFIED (titles only); rule · UNVERIFIED

### C. Where a second model hurts, and how to make the review loop converge

#### RD-MMO-021 — Diagnose non-convergence by cause, with per-round numbers
- **Problem / practice:** The owner's Codex review rounds returned 15 to 30 findings each and did not converge; RD-AGO-061 shows the same shape (37, 19, 16, 18, 16, 20). The causes found in this research are: (a) a full re-review resurfaces rejected findings in new words; (b) fixes add new surface; (c) a reviewer asked to find issues always finds some (RD-MMO-005); (d) opinions and defects share one list; (e) the reviewer cannot see context and guesses (RD-MMO-030); (f) the spec is ambiguous, so each round reads it differently; (g) the reviewer model may be the smallest one (RD-MMO-035).
- **Why it matters:** Decision 3 (delta-only, 3 rounds, rule-cited) treats the symptom. Without numbers per cause, the same loop returns in the next project.
- **Remedy (2026):** Each round logs: new, repeated, rejected, proved and unproved findings, and lines changed by the fix.
- **AK-Core:** `ai/reviews/<reviewId>/ledger.json` with round metrics; the phase summary shows a convergence table.
- **Source:** L4 (owner's experience), RD-AGO-061, S2, S12 · VERIFIED (problem); cause list · UNVERIFIED (synthesis)

#### RD-MMO-022 — A findings ledger with dispositions travels into every later round
- **Problem / practice:** In the converging loop of S12, rejected findings were recorded with reasons and carried into later rounds, and the delegate prompt listed what had already been tried and ruled out.
- **Why it matters:** A fresh reviewer without this memory raises the same rejected point again, in different words, every round.
- **Remedy (2026):** Each finding has a stable fingerprint and a status: `open`, `fixed`, `rejected` (with reason), `deferred` (debt register). The next round receives the ledger and may re-raise a rejected finding only with new proof and a `supersedes` reference.
- **AK-Core:** `run-codex-review.sh --ledger <file>`; schema v2 fields `fingerprint`, `status`, `disposition`, `supersedes` (RD-MMO-046).
- **Source:** S12 · VERIFIED (practice; single report)

#### RD-MMO-023 — Re-review in a fresh session; never resume the reviewer
- **Problem / practice:** The author of S12 stopped resuming the reviewer's session because a resumed reviewer "defends its previous verdict".
- **Why it matters:** A resumed session anchors on what it already said; it confirms instead of checking the fix.
- **Remedy (2026):** Every round is a new, ephemeral session. The ledger (RD-MMO-022) is the only memory between rounds.
- **AK-Core:** The review adapter already runs ephemeral (L1). Add a self-test that fails if a `resume` or `fork` subcommand appears in a review path.
- **Source:** S12 · VERIFIED (single report); L1 · VERIFIED (local)

#### RD-MMO-024 — Separate the verdict from improvements, and cap the improvements
- **Problem / practice:** The converging loop used a contract: `VERDICT: PASS | FAIL`, numbered gaps with severity, evidence and smallest fix, and improvements capped at 5 that never affect the verdict. AK-Core's schema has one array mixing `blocker`, `major`, `minor` and `nit`, and no verdict field (L2).
- **Why it matters:** One mixed list makes every round look like 20 open problems, and nits consume fix effort.
- **Remedy (2026):** Two arrays: `blockers` (each with rule reference and proof, not capped) and `advisories` (at most 5, ranked). The verdict is computed from blockers only.
- **AK-Core:** Schema v2: `verdict: SHIP | NO_SHIP | INCONCLUSIVE`, `advisories.maxItems = 5`. Advisories go to the debt register without a fix round.
- **Source:** S12 · VERIFIED; L2 · VERIFIED (local)

#### RD-MMO-025 — A failed or empty run is neither a round nor a pass
- **Problem / practice:** S12 closed two holes: a failed or empty reviewer run must never count as a round or as PASS, and a finding that was accepted but fixed incompletely stays open instead of counting as "nothing new".
- **Why it matters:** A timeout that reads as "no findings" is a false SHIP. This is the most dangerous failure in an unattended loop.
- **Remedy (2026):** Only a schema-valid output with an explicit verdict counts. Timeouts, invalid output and missing structured output map to `INCONCLUSIVE`, which blocks.
- **AK-Core:** The adapter's exit codes 3, 4 and 124 (L1) map to `INCONCLUSIVE`; the round counter does not advance; a self-test fixture covers each case.
- **Source:** S12 · VERIFIED; L1 · VERIFIED (local)

#### RD-MMO-026 — `NOT_CONVERGED` is a normal, explicit outcome, and `CONVERGED` does not mean ready
- **Problem / practice:** The capped loop of S12 ends with an explicit NOT CONVERGED result. The author adds that CONVERGED only means the loop ran out of findings, not that the diff is ready.
- **Why it matters:** Decision 3 sets a cap of 3 rounds but not what follows. Silently merging at the cap, or looping on, are both wrong.
- **Remedy (2026):** At the cap with proved blockers still open: stop that task, keep its worktree, and produce a card with the open blockers and options (re-specify, split, accept as debt with the owner's sign-off). A high non-convergence rate points at the spec, not the code.
- **AK-Core:** `reviewOutcome: CONVERGED | NOT_CONVERGED | INCONCLUSIVE`; NOT_CONVERGED items appear as multiple-choice questions in the phase summary (2.4); the rate is a harness metric.
- **Source:** S12 · VERIFIED; follow-up behaviour · UNVERIFIED (design; owner question 3)

#### RD-MMO-027 — A cross-vendor review wired to the Stop hook drains limits
- **Problem / practice:** OpenAI's Codex plugin for Claude Code has an optional review gate that runs a Codex review from a `Stop` hook and blocks the stop when it finds issues. Its README warns that the gate "can create a long-running Claude/Codex loop and may drain usage limits quickly" and should be enabled only when the session is actively monitored. The hook has a 15-minute timeout, and on timeout or failure the stop is blocked.
- **Why it matters:** This is the non-converging loop in automatic form, with no round counter and two quota pools.
- **Remedy (2026):** Cross-vendor review is a workflow step at the task's done-gate, run by a controller outside both agents with a hard round cap. It is never a Stop hook in an unattended run.
- **AK-Core:** Rule in 24.4: no hook may call a `tooling/agents/` adapter. New `tooling/agents/review-loop.sh` owns the counter, the ledger and the cap.
- **Source:** S14 · VERIFIED

#### RD-MMO-028 — The official Codex plugin is convenient, but it is not the governed path
- **Problem / practice:** The plugin runs Codex from inside Claude Code through slash commands and a companion script, and returns Codex's output verbatim. AK-Core's adapters add things the plugin was not seen to provide: an empty temporary workspace, nonce-wrapped untrusted material, schema validation, secret-path refusal and fixed exit codes (L1).
- **Why it matters:** Two ways to reach Codex means two behaviours and two evidence formats, and the plugin runs with the orchestrator's permissions.
- **Remedy (2026):** Governed runs use only the adapters. If the plugin is admitted at all, it is for the owner's interactive sessions, with the review gate off, through the tool adoption registry (24.13).
- **AK-Core:** Catalog entry `codex-plugin-cc: NOT_ADOPTED (interactive use by ADR only)`; evidence for gates is accepted only from adapter outputs.
- **Source:** S14, L1 · VERIFIED (facts); comparison · UNVERIFIED (the plugin's full feature set was not read)

#### RD-MMO-029 — Style differences between vendors belong to deterministic tools, not to review
- **Problem / practice:** Each model family has default idioms (naming, error handling, test layout, comment density). When both write or review in one repository, each "corrects" the other.
- **Why it matters:** Style findings never run out, so they feed the ping-pong and hide real defects.
- **Remedy (2026):** Formatter, linter and architecture lint own style. The reviewer prompt puts style out of scope unless a finding cites a lint rule that the tooling cannot check. A style point raised twice becomes a lint rule (RD-AGO-043) or is dropped.
- **AK-Core:** P21 gets an explicit out-of-scope list; `ruleRef` accepts only the namespaces `REQ`, `ADR`, `SEC`, `CONTRACT`, `LINT`, `TEST`.
- **Source:** L4 · UNVERIFIED (practitioner consensus; no opened source)

#### RD-MMO-030 — A reviewer without context guesses; give it a pack and a place to say "cannot tell"
- **Problem / practice:** The review adapter runs in an empty workspace, and code outside the reviewed material (callers, contracts) is not visible to the reviewer (L1). This isolation prevents steering, but it produces findings such as "missing validation" for checks that exist one file away.
- **Why it matters:** Each such finding costs a triage step and, if obeyed, creates duplicate code.
- **Remedy (2026):** The adapter builds a context pack deterministically (RD-MMO-045). The schema gets a `needsContext` array for "cannot verify because X is not visible"; these entries never block.
- **AK-Core:** `run-codex-review.sh diff --context-pack`; `needsContext` items are answered by the orchestrator from the repository or dropped.
- **Source:** L1 · VERIFIED (local); remedy · UNVERIFIED (design)

#### RD-MMO-031 — Keep the review unit small and leave generated files out
- **Problem / practice:** Every cross-vendor handoff pays for the context again, because prompt caches are per vendor. Large diffs also produce more findings per round and converge more slowly (RD-AGO-061 reviewed everything each round).
- **Why it matters:** Review cost grows with diff size times rounds, on the quota pool that is also needed for the next review.
- **Remedy (2026):** One task is one reviewable diff with a line budget (starting value 400 to 600 changed lines, to be tuned by the benchmark). Lockfiles, snapshots, generated clients and build output are filtered out of the review material.
- **AK-Core:** `review-loop.sh` refuses a diff above the budget unless the task file has a split plan; the filter uses a `generated` path list shared with `.gitattributes`.
- **Source:** inference from RD-AGO-061 and S12 · UNVERIFIED (the line budget is a starting guess, not a measured value)

#### RD-MMO-032 — Detect oscillation and stop at once
- **Problem / practice:** The fix for finding A reintroduces finding B, or the same lines change back and forth between rounds. One practitioner post is titled as agents that "got stuck in a loop and argued with each other" (title only).
- **Why it matters:** Oscillation never converges, and each cycle costs a build and a review on both vendors.
- **Remedy (2026):** If a fingerprint returns after status `fixed`, or a hunk is reverted in a later round, the controller stops with `NOT_CONVERGED (oscillation)`. The usual cause is two rules in conflict.
- **AK-Core:** The oscillation detector in `review-loop.sh` opens a CONFLICT record (location, evidence, proposed resolution), as AGENTS.md requires.
- **Source:** S13 · PARTIALLY_VERIFIED (title only); detector · UNVERIFIED (design)

#### RD-MMO-033 — A fix round may touch only what the accepted findings cover
- **Problem / practice:** RD-AGO-061 observed that fixes created new material for the next review. Agents often refactor nearby code while fixing.
- **Why it matters:** Delta-only review (decision 3) is cheap only if the delta is small and on topic.
- **Remedy (2026):** The controller compares the fix diff with the accepted findings: changed files must be within the files of those findings plus tests. Anything else is rejected before review.
- **AK-Core:** `fix-scope` check in `review-loop.sh`; a wider change needs a new task.
- **Source:** inference from RD-AGO-061 · UNVERIFIED (design)

#### RD-MMO-034 — Triage findings, but the author cannot reject a proved blocker
- **Problem / practice:** S12 recommends "triage rather than obey" and checking a reviewer's claim cheaply before believing it, because both models are sometimes wrong. If the author can reject anything, however, writer ≠ reviewer is hollow.
- **Why it matters:** 23.2 says a reviewer's blocker stops the merge. Free rejection by the orchestrator would silently undo that.
- **Remedy (2026):** The author runs the proof first. A finding whose proof reproduces can only be fixed or escalated to the owner. A finding whose proof does not reproduce is rejected with the command output attached. Rejections are listed in the phase summary.
- **AK-Core:** The ledger validator enforces the allowed status transitions; `rejected` requires `proofRunOutput`.
- **Source:** S12 · VERIFIED (practice); transition rule · UNVERIFIED (design)

#### RD-MMO-035 — CONFLICT: the review profile pins the smallest model while the plan is said to be Pro
- **Problem / practice:** `tooling/agents/README.md` pins `gpt-6-luna` for review and task profiles and states that the owner is on the ChatGPT Free plan (PD-004). `docs/research/AK-CORE-RD.md` D-RD-060 states ChatGPT Pro. On the pricing page Luna is the cheapest listed model (2.5 credits per million input tokens against 200 for GPT-6.3 Astra).
- **Why it matters:** Decision 1 puts the top model on high-risk review. A small reviewer at high effort may be one cause of noisy rounds; this is a hypothesis to test, not a finding.
- **Remedy (2026):** Confirm the plan, run `codex debug models` (the check PD-004 names), re-pin the review profile, and run the seeded-review benchmark before and after.
- **AK-Core:** Record a CONFLICT (L1 against D-RD-060) and revisit PD-004 through a change request; update the profile files in `tooling/codex/` with date and reason.
- **Source:** L1, L4, S19 · VERIFIED (the conflict); effect on noise · UNVERIFIED (hypothesis)

#### RD-MMO-036 — The reviewer's output is untrusted data for the orchestrator
- **Problem / practice:** The adapter treats reviewed material as untrusted (nonce markers, L1). The reverse path is less guarded: findings contain free text and proof commands that the orchestrator may run.
- **Why it matters:** A prompt injection inside the reviewed diff can travel through the reviewer into a "run this to verify" command that executes with the orchestrator's permissions.
- **Remedy (2026):** Proof commands must match an allowlist of test and gate runners. `recommendation` text is never executed. Findings that report injected instructions go to the owner (already a rule in L1).
- **AK-Core:** Schema v2: `proof.command` validated against a pattern list in `catalogs/agents/proof-commands.yaml`; `guard-bash` applies as usual.
- **Source:** L1 · VERIFIED (local); remedy · UNVERIFIED (design)

### D. One instruction set for several agents

#### RD-MMO-037 — Claude Code reads `AGENTS.md` only when no `CLAUDE.md` is on the path
- **Problem / practice:** Since v2.1.277 Claude Code reads `AGENTS.md` directly, but only if there is no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working directory or above it. With a `CLAUDE.md` present it reads that file only, unless the "Project instructions" setting is `claude-md-and-agents-md`. Before v2.1.281 some sessions (for example on Amazon Bedrock or with telemetry disabled) could not load it at all. The docs recommend a `CLAUDE.md` that imports `AGENTS.md` for those cases.
- **Why it matters:** Three settings and two version thresholds decide whether the canonical rules are loaded. A wrong combination means a session without the governed instructions, and nothing fails.
- **Remedy (2026):** Keep the explicit import (`@AGENTS.md` as the first line of `CLAUDE.md`), which AK-Core already has. Do not rely on the fallback. Confirm with `/memory`.
- **AK-Core:** `ak doctor` asserts the import line, a minimum Claude Code version, and that "Project instructions" is not `managed-only`; the session-start hook logs which instruction files were loaded.
- **Source:** S15 · VERIFIED (Claude Code docs, memory page)

#### RD-MMO-038 — Other agents read `CLAUDE.md` too, so it must not assign a role unconditionally
- **Problem / practice:** Grok Build reads `AGENTS.md` at three levels (`~/.grok/AGENTS.md`, repository root, current directory; deeper wins) and also reads `CLAUDE.md` files "for compatibility". Codex reads the `AGENTS.md` chain (RD-AIW-009, 159–161). AK-Core's `CLAUDE.md` says "You are the AK-Core Orchestrator".
- **Why it matters:** A worker of another vendor that reads this sentence may act as orchestrator: plan, delegate, update state files.
- **Remedy (2026):** Instruction files state facts and rules. Role assignment comes from the launcher's brief. Any role sentence in `CLAUDE.md` is conditional ("in the main Claude Code session …").
- **AK-Core:** A validator flags unconditional second-person role claims in `AGENTS.md` and `CLAUDE.md`. The self-test for any new adapter includes a fixture that checks the worker does not write `ai/PROGRESS.json`.
- **Source:** S25 · VERIFIED (Grok Build getting-started doc); risk · UNVERIFIED (inference)

#### RD-MMO-039 — A role-neutral core plus role cards injected by the adapter
- **Problem / practice:** One file cannot be the right prompt for an orchestrator, a read-only reviewer, a path-restricted implementer and a test writer at once.
- **Why it matters:** Role text that a worker should not follow wastes its context and invites role confusion (RD-MMO-038).
- **Remedy (2026):** `AGENTS.md` stays a short, role-neutral map (RD-AGO-040). Each role has one card (reviewer, task implementer, adversarial tester, design scorer) that the adapter puts into the prompt. Cards are generated from the master prompt, not hand-edited.
- **AK-Core:** `tooling/agents/build-prompts.sh` (L1) already generates P21; extend it to `prompts/roles/*.md`. One source, many hosts.
- **Source:** L1 · VERIFIED (local mechanism); structure · UNVERIFIED (design)

#### RD-MMO-040 — An instruction change is a configuration change and needs repeated runs
- **Problem / practice:** The Agentic AI Foundation published "Measuring AGENTS.md: what five runs show that one doesn't" (title only). Agent output varies run to run, so one before/after run cannot show whether an instruction edit helped.
- **Why it matters:** Without repeats, instruction files grow by anecdote and nobody can tell which lines matter.
- **Remedy (2026):** A change to `AGENTS.md`, `CLAUDE.md`, a role card or P21 triggers the benchmark on the affected task classes with repeats; compare medians and spread.
- **AK-Core:** The benchmark runner takes `--repeats`; instruction files are in the trigger list for decision 4, next to model IDs and CLI versions (RD-AGO-074, prompts are code).
- **Source:** S31 · PARTIALLY_VERIFIED (title only)

#### RD-MMO-041 — Skills are portable in body, not in frontmatter or location
- **Problem / practice:** Codex discovers skills as `SKILL.md` folders: user level in `~/.agents/skills` (with `$CODEX_HOME/skills` marked deprecated in the source) and a project-level `skills` folder under the project's configuration layer. Claude Code uses `.claude/skills`, and its frontmatter has host-specific keys such as `disable-model-invocation` and `allowed-tools`.
- **Why it matters:** Hand-copied skills drift, and a side-effect skill that is gated in Claude Code by `disable-model-invocation` may be freely invocable in another host.
- **Remedy (2026):** One canonical skill source (24.5). A sync step writes host copies, adding host frontmatter from an overlay. Side-effect skills are not exported to worker hosts at all.
- **AK-Core:** `tooling/skills/sync` plus a validator that compares hashes of host copies with the canonical source; an export allowlist per host.
- **Source:** S21 (`ext/skills/src/host_roots.rs`), S14 (frontmatter keys) · PARTIALLY_VERIFIED (the exact project-level path must be checked on the pinned Codex version)

#### RD-MMO-042 — MCP configuration differs per host; generate it from one catalog
- **Problem / practice:** Claude Code takes MCP servers from `.mcp.json`, user configuration or plugins, and has `--mcp-config` with `--strict-mcp-config` to load only the servers passed on the command line. Codex configures MCP servers in its TOML configuration, and Gemini CLI in its JSON settings (both recalled, not re-verified here).
- **Why it matters:** A worker that silently picks up the owner's personal MCP servers gets tools and data that the task never needed.
- **Remedy (2026):** One catalog with pinned versions generates each host's file. Headless Claude workers run with `--strict-mcp-config`. The reviewer profile has no MCP servers and no web search (already so, L1).
- **AK-Core:** `catalogs/tooling/mcp.yaml` → generated `.mcp.json` and Codex profile sections; `ak doctor` reports any difference.
- **Source:** S22 · VERIFIED (Claude Code flags); Codex and Gemini formats · UNVERIFIED

#### RD-MMO-043 — `codex exec --trust` persists, even with `--ephemeral`
- **Problem / practice:** The flag's help text reads: "Save trust for this project and future chats, including MCP commands outside the sandbox. Persists even with --ephemeral."
- **Why it matters:** It is the tempting fix for "untrusted projects skip AGENTS.md" (RD-AIW-161). One use permanently widens what later Codex runs may do in that project.
- **Remedy (2026):** Adapters never pass `--trust`. The review adapter already supplies the trusted `AGENTS.md` text itself (L1). Trust, where needed for task mode, is granted once by the owner, interactively, and recorded.
- **AK-Core:** `guard-bash` denies `--trust` and `--dangerously-bypass-approvals-and-sandbox` in any `codex` command; the adapter self-test greps for both.
- **Source:** S21 (`exec/src/cli.rs`, `main`) · VERIFIED (check that the pinned version has the flag)

#### RD-MMO-044 — Claude Code hooks do not run inside Codex, so red lines need a boundary check
- **Problem / practice:** `guard-bash` and `guard-paths` are Claude Code hooks. Inside a Codex task only the Codex sandbox, approval policy and its own execution-policy `.rules` files apply (`--ignore-rules` skips those files). A Codex task can therefore add an unpinned dependency or create a dot-env file inside its worktree.
- **Why it matters:** The red lines in `CLAUDE.md` are enforced for one vendor and merely requested of the other.
- **Remedy (2026):** Enforce at the boundary: before the adapter commits a Codex diff, it runs the same guard logic in diff mode (forbidden paths, `@latest`, test weakening, secret patterns). CI repeats it. Adapters never pass `--ignore-rules`.
- **AK-Core:** `tooling/agents/post-task-guard.sh` reuses the hook scripts' pattern lists from one file; a self-test fixture attempts each red line and expects a refusal. Generating Codex `.rules` from the same list is a later option.
- **Source:** S21 (flag text), L1 · VERIFIED; `.rules` semantics · UNVERIFIED

### E. Handoff formats between agents

#### RD-MMO-045 — The reviewer's context pack is a manifest with hashes
- **Problem / practice:** What a reviewer needs: the task contract (acceptance criteria and requirement IDs), the diff, the full text of touched files, the contracts they depend on (Zod schemas, DTOs), a rule index (ID and one line each), the prior ledger, the gate result line, and an out-of-scope list. What it must not get: the author's reasoning (RD-AIW-082).
- **Why it matters:** A pack assembled by hand differs every time, so two reviews cannot be compared and a review cannot be tied to a commit.
- **Remedy (2026):** The adapter builds the pack from the task file's `contextPaths` and writes a manifest with a SHA-256 for every file plus base and head commit.
- **AK-Core:** `ai/reviews/<reviewId>/pack-manifest.json`; evidence records point to it (supports RD-AGO-073: evidence at or after the reviewed commit).
- **Source:** design; L1 · UNVERIFIED

#### RD-MMO-046 — Findings schema v2: the concrete changes
- **Problem / practice:** Today's schema (L2) has `summary` and `findings[]` with `id`, `severity` (`blocker | major | minor | nit`), `file`, `line`, `title`, `evidence`, `recommendation`, `testToProve`, `confidence`. It has no verdict, no rule reference, no proof object, no round or commit identity, no status and no model identity.
- **Why it matters:** Decision 3 cannot be enforced by a validator on a schema that has no field for the rule cited.
- **Remedy (2026):** Add: `verdict`; `round`; `baseSha`, `headSha`; `authorModel`, `reviewerModel`, `reviewerEffort`; `blockers[]` with required `ruleRef` and `proof {type: test | command | specQuote, ...}`, `fingerprint`, `status`, `supersedes`; `advisories[]` (maximum 5); `needsContext[]`.
- **AK-Core:** `schemas/review-findings.v2.schema.json` (Appendix A.2), introduced by change request; the adapter validates structure and the rule that blockers carry `ruleRef` and `proof`.
- **Source:** L2 · VERIFIED (current schema); v2 · UNVERIFIED (design, extends RD-AGO-028 and 062)

#### RD-MMO-047 — Structured output works in both directions with one schema
- **Problem / practice:** Codex takes `--output-schema <file>` (not supported with its `review` subcommand). Claude Code takes `claude -p --output-format json --json-schema '<schema>'` and returns the result in a `structured_output` field. If a Claude run ends without valid structured output, the field is absent.
- **Why it matters:** When Codex is the author (task mode, adversarial tests), Claude must review with the same contract, or the two directions produce two evidence formats.
- **Remedy (2026):** A symmetric adapter for Claude as reviewer that uses the same schema file and maps a missing `structured_output` to `INCONCLUSIVE`.
- **AK-Core:** `tooling/agents/run-claude-review.sh` (fresh `claude -p` process, read-only tools, same schema, same ledger).
- **Source:** S21, S22 · VERIFIED

#### RD-MMO-048 — Record the author family per commit, and keep one author per worktree
- **Problem / practice:** With two vendors writing code, "who reviews this diff" depends on who wrote it. A worktree touched by both in one round has no clear author.
- **Why it matters:** Writer ≠ reviewer by family (RD-MMO-001) cannot be checked if authorship is not recorded.
- **Remedy (2026):** Commits carry a trailer such as `Agent-Author: claude | codex`. The review controller picks the opposite family from the trailer. An adapter refuses a worktree with uncommitted changes from another agent; fix rounds are done by the original author's vendor.
- **AK-Core:** Commit trailer convention in the Git rules; `review-loop.sh` reads it; the gate validator checks author and reviewer families per reviewed commit range.
- **Source:** design · UNVERIFIED

#### RD-MMO-049 — Codex task mode returns a schema-checked task report, and the adapter verifies it
- **Problem / practice:** `run-codex-task.sh` writes Codex's last message as free text to `ai/runs/codex-<task>.md` (L3). `--output-schema` is available for plain `codex exec`.
- **Why it matters:** The orchestrator has to read prose to learn whether the task finished, and an agent's own claim about what it changed is not evidence.
- **Remedy (2026):** A task-report schema: `status`, `filesChanged`, `commandsRun`, `acceptanceResult`, `openIssues`, `dependencyRequests`. The adapter compares `filesChanged` with `git diff --name-only` and with the task's owned paths.
- **AK-Core:** `schemas/task-report.schema.json`; the adapter fails the task when the diff leaves the owned paths (RD-AGO-049) or the report does not match the diff.
- **Source:** S21, L3 · VERIFIED (mechanism); schema · UNVERIFIED (design, extends RD-AGO-060)

#### RD-MMO-050 — Pass paths between agents, not paraphrases
- **Problem / practice:** The official plugin's review command tells Claude to return Codex's output "verbatim, exactly as-is", not to paraphrase or summarize it, and not to fix the issues in the same step.
- **Why it matters:** An orchestrator that retells one agent's output to another loses detail and spends its own context twice.
- **Remedy (2026):** Adapters print a file path. The orchestrator reads only the verdict and the blocker list (for example with `jq`) and hands the path to whoever needs the full text.
- **AK-Core:** Adapter contract: stdout is one path; everything else is in the file. The orchestrator's rule: never restate findings in a brief; reference `reviewId` and finding IDs.
- **Source:** S14 · VERIFIED (plugin command text); rule · UNVERIFIED

#### RD-MMO-051 — Standard input and exit codes are where cross-agent pipelines break
- **Problem / practice:** `codex exec` reads the prompt from standard input when the prompt is `-` or absent; if input is piped and a prompt argument is also given, the piped input is appended as a `<stdin>` block. The practitioner in S12 hit four pipeline bugs: output capture that lost the session ID, a wrong exit code through a pipe, prompts too long for the command line, and a redirect that blocked standard input.
- **Why it matters:** An unintended pipe can append unrelated data to a prompt sent to a vendor, and a wrong exit code turns a failed review into a pass (RD-MMO-025).
- **Remedy (2026):** The prompt always comes from a file on standard input and never also as an argument; `set -o pipefail`; the exit code is taken from the agent process itself.
- **AK-Core:** Two more self-test cases in `tooling/agents/selftest/`: piped input must not reach the prompt, and a failing agent must fail the adapter through `tee`.
- **Source:** S21 (`exec/src/cli.rs`), S12 · VERIFIED

### F. Headless modes, sandboxes and approval models of each CLI

RD-R13 already covers Claude Code's unattended profile (RD-AGO-001 to 024) and the Codex presets (RD-AGO-025 to 031). The items below add only cross-vendor differences and the other CLIs.

#### RD-MMO-052 — One table of verified headless flags per CLI, and adapters use nothing else
- **Problem / practice:** The four CLIs look alike and differ in detail. Flags seen in official docs or source during this research:

  | CLI | Non-interactive entry | Structured output | Isolation and approval flags seen |
  |---|---|---|---|
  | Claude Code | `claude -p` | `--output-format json \| stream-json`, `--json-schema` (result in `structured_output`) | `--mcp-config`, `--strict-mcp-config`, `--fallback-model`, `--effort` (permission modes: see RD-AGO-001 to 008) |
  | Codex CLI | `codex exec` (prompt from standard input with `-`) | `--json` (JSONL events), `--output-schema <file>`, `-o <file>` | `--sandbox`, `--ephemeral`, `--ignore-user-config`, `--ignore-rules`, `--strict-config`, `--skip-git-repo-check`, `--trust` |
  | Grok Build | `grok -p` / `--single`, `--prompt-file` | `--output-format plain \| json \| streaming-json \| streaming-messages-json` | `--sandbox workspace \| read-only \| strict`, `--permission-mode`, `--allow`, `--deny`, `--tools`, `--disallowed-tools`, `--max-turns`, `--yolo` |
  | Gemini CLI | `gemini -p` / `--prompt` | `--output-format text \| json \| stream-json` | `--approval-mode` (for example `auto_edit`), sandbox through the `tools.sandbox` setting |

- **Why it matters:** RD-AIW-126 already records that flags and docs move. An invented or remembered flag stops the mandatory review step in the middle of a run.
- **Remedy (2026):** Each adapter uses only flags from a dated table, re-verified against `--help` of the pinned version.
- **AK-Core:** Extend the "Verified environment" table in `tooling/agents/README.md` to one section per enabled CLI; `ak doctor` runs each adapter with a no-op prompt (RD-AGO-026).
- **Source:** S22, S21, S25, S26 · VERIFIED (docs and `main` source as indexed 2026-12-18; not checked against installed versions)

#### RD-MMO-053 — Sandboxes bound writes, rarely reads; isolate the second vendor at the operating-system level
- **Problem / practice:** Grok Build documents its profiles exactly: `read-only` and `workspace` both "read everywhere"; only `strict` limits reads to the current directory, system paths and its own folder, and blocks child-process network on Linux. For Codex, AK-Core's README records as an ASSUMPTION that the read-only sandbox limits writes but not reads elsewhere on disk.
- **Why it matters:** An agent of another vendor that can read the whole home directory can send other projects' code, keys or tokens to that vendor as context.
- **Remedy (2026):** Run second-vendor agents as a separate operating-system user or in a container that mounts only the worktree and the agent's own configuration directory. At minimum, prove the read boundary with a canary file.
- **AK-Core:** Self-test case: the agent is asked to read a canary outside the workspace and the test asserts the result. ADR on a dedicated user (for example `ak-codex`) with its own `CODEX_HOME`.
- **Source:** S25 (sandbox doc) · VERIFIED; L1 · VERIFIED (the assumption is recorded locally); Codex read scope · UNVERIFIED

#### RD-MMO-054 — Every CLI has an "approve everything" switch; ban all of them by name
- **Problem / practice:** Seen in docs and source: Codex `--dangerously-bypass-approvals-and-sandbox`; Grok Build `--yolo`, `--always-approve` and permission mode `bypassPermissions`; Gemini CLI `--approval-mode` values that auto-approve (`auto_edit` approves edits; a mode that approves everything is recalled, not verified); Claude Code's bypass mode (RD-AGO-008).
- **Why it matters:** In headless mode an unanswered approval prompt means a denied or hanging run, so the bypass switch is the first thing a tired engineer or an agent writing an adapter reaches for.
- **Remedy (2026):** The unattended preset for every CLI is sandbox plus deny-by-default allowlist. The bypass switches are denied by pattern wherever agent commands are built.
- **AK-Core:** `guard-bash` pattern list gets every switch above; the adapter self-test greps the adapters for them.
- **Source:** S21, S25, S26 · VERIFIED (the switches exist); rule · UNVERIFIED

#### RD-MMO-055 — The installed profile can drift from the canonical profile
- **Problem / practice:** The adapters select profiles from `~/.codex/ak-review.config.toml` and `ak-task.config.toml`, whose canonical copies live in `tooling/codex/` (L1). `codex exec` also has `--ignore-user-config` ("Do not load `$CODEX_HOME/config.toml`; auth still uses `CODEX_HOME`") and `--strict-config`.
- **Why it matters:** A second machine (the VPS runner studied in D-RD-019) or a manual edit gives a reviewer with a different model, effort or sandbox, while the evidence looks the same.
- **Remedy (2026):** Before each run the adapter compares the installed profile's hash with the canonical file and fails on a difference. The run record stores the hash.
- **AK-Core:** Preflight in both adapters; `profileSha` in the run ledger (RD-MMO-085).
- **Source:** L1, S21 · VERIFIED (mechanisms); check · UNVERIFIED (design)

#### RD-MMO-056 — Grok Build: facts for the AK3 ADR
- **Problem / practice:** From its repository docs: headless runs with `-p`/`--single` or `--prompt-file`; output formats include `streaming-json`, described as one ACP (Agent Client Protocol) session update per line, "the agent's native format"; sandbox profiles `workspace`, `read-only`, `strict`; tool allow and deny lists; `--max-turns`; reasoning effort from `none` to `max`. It reads `AGENTS.md` and `CLAUDE.md` (RD-MMO-038), and its flag table refers to `defaultMode` in `.claude/settings.json` for a deny-by-default setup, which suggests it also reads Claude Code's settings file.
- **Why it matters:** A third agent that reads Claude's instruction and settings files inherits rules written for another tool, with unknown precedence.
- **Remedy (2026):** Keep it disabled until the ADR (L3). The ADR checklist adds: which Claude files it reads and how they rank; the `strict` sandbox as the only allowed profile; plan and data policy (not researched here).
- **AK-Core:** `run-grok-task.sh` stays a stub; the ADR template gets these checks. ACP itself needs no action now.
- **Source:** S25 · VERIFIED (flags and file reading as documented); plan, data policy, settings-file behaviour · UNVERIFIED

#### RD-MMO-057 — A third model family (Gemini CLI) is deferred until the benchmark shows a gap
- **Problem / practice:** Gemini CLI has a usable headless mode (`-p`, JSON output, approval modes, an optional container sandbox). A third family would add a third instruction surface, permission model, quota pool and data processor.
- **Why it matters:** Decorrelation gains shrink with each added model (RD-MMO-003), while maintenance and privacy cost grow linearly.
- **Remedy (2026):** No third vendor in 1.0. Adoption criterion: the benchmark shows a task class where both current vendors fail or where the seeded-review recall has a gap that a third family closes.
- **AK-Core:** Catalog status `DEFERRED` with the criterion written down (24.13).
- **Source:** S26 · VERIFIED (flags); judgment · UNVERIFIED

#### RD-MMO-058 — The design-score adapter needs a verified way to give screenshots to the other vendor
- **Problem / practice:** The owner decided that a different model than the designer scores design, looking at real screenshots plus measurements. No flag for attaching images to `codex exec` was verified in this research.
- **Why it matters:** If the scorer cannot actually see the image, it scores the description, and the earlier failure (a judge reporting on an absent element, RD-AGO-063) repeats.
- **Remedy (2026):** Before building the adapter, verify the image input path on the pinned Codex version. The self-test uses a fixture image with a known defect that the scorer must name, and a blank image that it must reject.
- **AK-Core:** `tooling/agents/run-codex-design-score.sh` is blocked on that verification; the shot list comes from the page map (RD-AGO-063).
- **Source:** none · UNVERIFIED (open verification task)

### G. Usage limits, billing and terms on subscription plans

#### RD-MMO-059 — Anthropic's rules for automated use on subscriptions changed at least four times in 2026
- **Problem / practice:** Timeline from the support article and press titles: February 2026, a ban on third-party harnesses using subscription sign-in; later a partial reinstatement "with a catch"; mid-May, an announcement that Agent SDK and `claude -p` usage would move to a separate budget at API prices; on 15 June that change was paused ("Claude Agent SDK, `claude -p`, and third-party app usage still draw from your subscription limits"); on 7 October, Max, Ultra and Team plans gained monthly API credits that cover the API, Managed Agents, and the Agent SDK and `claude -p` when run with an API key from a linked Console organization, while runs signed in with the plan still draw from subscription limits.
- **Why it matters:** The cost and legality of an unattended fleet depend on a rule that moved every few months. RD-AGO-079 asked for a billing ADR; this is the dated evidence for it.
- **Remedy (2026):** The billing path is configuration, never an assumption in code. The vendor terms are re-read on a schedule and at every CLI upgrade.
- **AK-Core:** ADR "billing path for unattended runs" with this timeline; `billingPath: subscription | api-credit | api-paid` in the launcher configuration, printed in the pre-flight summary; a monthly re-check task.
- **Source:** S17 (dated 2026-10-30) · VERIFIED (June and October statements); S18 · PARTIALLY_VERIFIED (titles only for February and May)

#### RD-MMO-060 — Subscription sign-in is for "ordinary, individual usage" of the official tools, enforced without notice
- **Problem / practice:** Claude Code's legal page states that OAuth sign-in is "designed to support ordinary use of Claude Code and other native Anthropic applications", that advertised plan limits "assume ordinary, individual usage of Claude Code and the Agent SDK", that third parties may not route requests through plan credentials, and that Anthropic may enforce "without prior notice". A user signing in to the unmodified Claude Code binary with their own subscription is explicitly allowed. On the other side, OpenAI itself ships a plugin that calls the user's local Codex from Claude Code (S14), which shows that driving the official Codex CLI from another agent is an intended pattern; OpenAI's terms were not read.
- **Why it matters:** A suspended account stops every client project at once. The risk comes from third-party harnesses, shared credentials and usage that no longer looks individual.
- **Remedy (2026):** Only the unmodified official CLIs. One account per human; hired developers use their own seats. No subscription token in any third-party tool. A concurrency cap for headless workers. Overflow goes to API credits, not to more sessions.
- **AK-Core:** A "vendor terms compliance" subsection in Part 23 with these rules and the date read; `ak doctor` checks that no Claude OAuth token is exported to non-Anthropic processes.
- **Source:** S16 (fetched 2026-12-18) · VERIFIED; S14 · VERIFIED (plugin exists); OpenAI terms · UNVERIFIED

#### RD-MMO-061 — Codex on ChatGPT Pro: what the pricing page says today
- **Problem / practice:** Pro is "from $100" with tiers at $100, $200 and $500. The five-hour message ranges are published for Plus (for example 18–150 local messages on GPT-6.3 Astra, 350–3,000 on GPT-6 Luna) and are called "not fixed message limits". Pro "currently" has no five-hour limit; weekly limits may apply. Cloud tasks may use more allowance than local messages. Only reviews run through GitHub count as "Code Review usage"; local reviews count toward the general limits. When a limit is reached on Plus or Pro, eligible requests can automatically use existing credits, and more can be bought.
- **Why it matters:** The adapter's local reviews and tasks share one weekly allowance, and automatic credit use is a quiet spending path.
- **Remedy (2026):** Record the Pro tier. Check the usage dashboard before a wave. Decide on purpose whether credits may be consumed automatically.
- **AK-Core:** The pre-flight summary shows plan tier, last known reset times and the credit setting; decision 2's five-hour rule mainly governs the Claude side, because Pro currently has only a weekly limit.
- **Source:** S19 (stored copy 2026-12-17) · VERIFIED; the owner's tier · UNVERIFIED

#### RD-MMO-062 — Limits are estimates that move, and one runaway run can take a week's allowance
- **Problem / practice:** OpenAI community thread titles report a Pro user hitting the five-hour limit twice within two hours and nearly exhausting the weekly cap in a day "after today's update", a Codex run stuck in a 9-hour loop that consumed the entire weekly limit, and large credit use for simple tasks.
- **Why it matters:** If Codex's weekly allowance is gone, every gate that needs a cross-family review is blocked for days.
- **Remedy (2026):** A wall-clock cap and a token alarm per Codex run (the adapter already has a timeout, exit 124). The supervisor keeps its own measured "tokens per task class" and an empirical weekly budget instead of trusting published ranges.
- **AK-Core:** Timeout defaults by task tier in the adapters; a usage ledger fed from Codex's `--json` events (the token fields must be verified); an alarm when one run exceeds twice the 95th percentile for its class.
- **Source:** S20 · PARTIALLY_VERIFIED (titles only); S19 · VERIFIED ("not fixed")

#### RD-MMO-063 — Reserve part of each vendor's weekly allowance for its mandatory role
- **Problem / practice:** Decision 2 shifts eligible builder tasks to the other vendor when one hits a limit. Codex's mandatory role is review; Claude's is orchestration and integration.
- **Why it matters:** Shifted builder work can spend the allowance that reviews need. Then nothing can pass a gate: a priority inversion created by the fallback itself.
- **Remedy (2026):** Each vendor's weekly budget has a reserved share for its mandatory role. Shifted work may use only what is above the reserve.
- **AK-Core:** Supervisor configuration `reserve: {codex.review: 40%, claude.orchestration: 30%}` as starting values (owner question 4); the shift is refused when the remaining allowance is at or below the reserve.
- **Source:** design inference from decision 2 and S19 · UNVERIFIED

#### RD-MMO-064 — When the builder shifts vendor, the reviewer flips too, so cap the review debt
- **Problem / practice:** If Codex builds because Claude is limited, the cross-family reviewer for that work is Claude, which is the vendor that is waiting.
- **Why it matters:** Shifting produces unreviewed work in a queue. Without a cap, a night of shifted building ends with a pile of diffs that all wait for one reviewer, and they conflict with each other.
- **Remedy (2026):** Reviews queue until the limit resets; the supervisor stops shifted building when the number of unreviewed tasks reaches a small cap. It never downgrades silently to a same-family review (see RD-MMO-075 for the labelled exception).
- **AK-Core:** `maxUnreviewedTasks` (starting value 3) in the supervisor; extends RD-AGO-080.
- **Source:** design inference · UNVERIFIED

#### RD-MMO-065 — Fast modes multiply allowance use; keep them for moments when a person waits
- **Problem / practice:** Codex Fast uses 2 to 2.5 times the included usage and Ultrafast (eligible Pro, Enterprise, Edu) 6 to 8 times, depending on the model. In Codex configuration the key is `service_tier` with values `default`, `priority` and `flex` (legacy `fast` is accepted); `default` is an explicit sentinel meaning the model catalog's default tier does not apply.
- **Why it matters:** Unattended reviewers and builders are limited by allowance, not by latency. Fast mode there shortens the week, not the project.
- **Remedy (2026):** Fast only for owner-interactive work and, by exception, for the integrator on the critical path of a wave. Profiles set the tier explicitly so a catalog default cannot switch it on.
- **AK-Core:** `service_tier = "default"` in both Codex profiles; the adapter rejects a fast tier unless a reason is given, and logs it. Complements RD-AGO-070.
- **Source:** S19 · VERIFIED (multipliers); S21 (`config_toml.rs`, `protocol/config_types.rs`) · VERIFIED (keys, on `main`)

#### RD-MMO-066 — Account in allowance units and a shadow price, per task
- **Problem / practice:** On a subscription the marginal cost in money is zero until the limit; the real cost is allowance. The Codex credit table gives relative weights between models (RD-MMO-017). AK-Core's AIC-001 already notes that a flat plan has no per-run dollar meter.
- **Why it matters:** Without a per-task figure the owner cannot price proposals (D-RD-012), judge whether a plan tier pays for itself, or decide when API overflow is worth it.
- **Remedy (2026):** For every agent run record tokens in, out and cached, the model, and a shadow cost at API list price. Roll up per task, per project and per vendor.
- **AK-Core:** Run-ledger columns `tokensIn`, `tokensOut`, `tokensCached`, `model`, `shadowUsd` (RD-MMO-085); a price table file with a date; rollups in the phase summary.
- **Source:** S19 · VERIFIED (weights); method · UNVERIFIED (design)

#### RD-MMO-067 — The monthly API credit in Max plans is a bounded overflow path, if a spend cap exists
- **Problem / practice:** Since October 2026, Max plans include monthly API credits that cover `claude -p` and the Agent SDK when run with an API key from a linked Console organization. The amount was not on the page read.
- **Why it matters:** It allows Claude workers to continue during a subscription limit without leaving the vendor, but an API key on a runner can spend past the credit.
- **Remedy (2026):** Allow API-key mode only with a Console spend limit and `--max-budget-usd` per run (RD-AGO-076). Use it for work that must not change vendor (a running sequential chain, RD-MMO-011), before waiting.
- **AK-Core:** Launcher option `--billing api-credit` requires recorded evidence of the Console limit; owner question 5.
- **Source:** S17 · VERIFIED (credits exist); amount and behaviour at exhaustion · UNVERIFIED

### H. Model selection, effort, pinning, drift and outage fallback

#### RD-MMO-068 — Effort levels are not equivalent across vendors, and Claude Code lowers an unsupported level silently
- **Problem / practice:** Claude Code's `--effort` accepts `low`, `medium`, `high`, `xhigh`, `max` (and `ultracode`), depending on the model; a level the model does not support falls back to the highest supported level at or below it. Codex uses `model_reasoning_effort` (one practitioner runs reviews at `xhigh`). Grok Build lists `none` to `max`.
- **Why it matters:** "High" on one vendor is not "high" on another, and a silent fallback means the run record can state an effort that was never used.
- **Remedy (2026):** The routing table stores model and effort per vendor per role, tuned by the benchmark on cost against pass rate. The run record stores the effective values reported by the CLI.
- **AK-Core:** `routing.yaml`: `{role: {claude: {model, effort}, codex: {model, effort}}}`; the ledger reads the effective model and effort from the session's init event (RD-AGO-014).
- **Source:** S22 (model-config, cli-reference), S12, S25 · VERIFIED

#### RD-MMO-069 — Pin full model IDs with a retirement date; aliases move and then fail
- **Problem / practice:** Claude Code can pin model IDs behind its aliases with `ANTHROPIC_DEFAULT_*_MODEL` variables, so that a new release does not move every session at once. A 2026 post warned that an old alias would start failing at the model's retirement on 15 June (title only). Anthropic publishes a deprecations page.
- **Why it matters:** An alias changes the model under a pinned benchmark; a retired ID stops a run.
- **Remedy (2026):** `routing.yaml` holds full IDs with `pinnedOn` and `retiresOn`. Thirty days before a retirement the successor is benchmarked (decision 4) and switched by change request.
- **AK-Core:** `ak doctor` warns at 30 days; the change-request template "model change" requires the benchmark comparison.
- **Source:** S22 · VERIFIED (pinning variables); S29 · PARTIALLY_VERIFIED (titles only)

#### RD-MMO-070 — Fallback model chains only for roles where a weaker model is acceptable
- **Problem / practice:** `claude --fallback-model sonnet,haiku` (or the `fallbackModel` setting) switches automatically to the listed models when the primary model is overloaded or unavailable, "for example a retired model".
- **Why it matters:** A contract written, or a high-risk review done, by a silently substituted mid model breaks decision 1 without any visible sign.
- **Remedy (2026):** A fallback chain for builders and mechanical roles. None for orchestrator, contract author, integrator and high-risk reviewer: those wait or stop. The actual model per run is logged.
- **AK-Core:** The launcher sets `--fallback-model` from role policy; the gate validator rejects top-tier evidence produced under a fallback model.
- **Source:** S22 (cli-reference) · VERIFIED

#### RD-MMO-071 — The CLI and harness version is a variable too; pin it and run a weekly canary
- **Problem / practice:** Reports on an Anthropic postmortem of April 2026 describe three confounding changes behind a month-long quality drop in Claude Code, summarized by one commentator as "the harness did" get worse, not the model (titles only). A similar degraded-quality episode was reported in August 2025.
- **Why it matters:** Quality can change with no model ID change. Without a fixed reference the owner cannot tell a worse harness from a harder task.
- **Remedy (2026):** Pin CLI versions for both vendors and switch off auto-update on unattended runners. A CLI upgrade triggers the benchmark like a model change. A weekly canary reruns three of the twelve tasks under unchanged pins to detect server-side drift.
- **AK-Core:** `tooling/versions.lock` (CLI versions, model IDs, profile hashes, instruction-file hashes); a scheduled canary with results in `benchmarks/agents/results/canary/`.
- **Source:** S29 · PARTIALLY_VERIFIED (titles only); L1 · VERIFIED (Codex pinned at 0.174.0)

#### RD-MMO-072 — Benchmark design for a two-vendor harness
- **Problem / practice:** Decision 4 fixes about 12 tasks; RD-AGO-072 describes a harness benchmark in general. For two vendors the configuration under test is: model IDs × effort × CLI versions × instruction hashes × routing table.
- **Why it matters:** A benchmark that scores only "did the task pass" cannot see review noise, handoff cost or drift.
- **Remedy (2026):** Include: three seeded-review tasks (RD-MMO-004), one cross-vendor handoff task, one sequential chain (RD-MMO-011), one limit-shift simulation and the single-agent baseline (RD-MMO-010). Metrics: acceptance pass rate, rounds to convergence, blocker precision and recall, wall-clock, tokens per vendor, shadow cost. Three repeats per task. Adopt a new configuration only if nothing regresses beyond tolerance and something improves.
- **AK-Core:** `benchmarks/agents/` with `results/<date>-<configHash>.json`; the comparison report is a required attachment of any model, CLI or instruction change request.
- **Source:** design; S31 for repeats · UNVERIFIED

#### RD-MMO-073 — Vendor outage: the only orchestrator is a single point of failure
- **Problem / practice:** Anthropic's status page lists many incidents titled "Elevated errors on Claude Opus …" for individual models, and at least one incident covering Claude.ai, the API and Claude Code together; a major multi-surface outage was reported in 2026 (titles only).
- **Why it matters:** Model-level incidents are handled by same-vendor fallback (RD-MMO-070). A vendor-wide outage stops the only orchestrator (D6), and then nothing dispatches, reviews or merges.
- **Remedy (2026):** State lives in files, so the default is to pause and resume. A small non-LLM supervisor script may let already queued Codex reviews and `either` tasks finish, without merges and without gates. Codex does not become orchestrator.
- **AK-Core:** Runbook "orchestrator unavailable"; the supervisor's dispatch queue is plain data (`ai/queue.jsonl`), so a shell script can drain it; owner question 6.
- **Source:** S30 · PARTIALLY_VERIFIED (incident titles only); remedy · UNVERIFIED (design)

#### RD-MMO-074 — Adapters must tell limit, overload, expired sign-in and configuration errors apart
- **Problem / practice:** The review adapter's exit codes today are: 0 ok, 2 usage or refused input, 3 Codex failed, 4 invalid output, 5 missing prerequisite, 124 timeout (L1). "Codex failed" hides four different situations with four different actions.
- **Why it matters:** A usage limit needs a wait or a shift; an overload needs a retry; an expired sign-in needs a human and otherwise stalls an unattended run indefinitely; an unknown flag needs a fix.
- **Remedy (2026):** Classify from the CLI's error output and events into `limit` (with reset time when given), `unavailable`, `auth`, `config`, and apply one policy per class.
- **AK-Core:** New exit codes (for example 6 limit, 7 auth, 8 vendor unavailable) in both adapters; the supervisor's policy table; an `auth` failure notifies the owner (D-RD-020). Complements RD-AGO-078 on the Claude side.
- **Source:** L1 · VERIFIED (current codes); classification · UNVERIFIED (the error formats were not verified)

#### RD-MMO-075 — A same-family fallback review must be labelled, never silent
- **Problem / practice:** When the other vendor is unavailable beyond the wait window, or a client forbids it (RD-MMO-078), the only reviewer left is a fresh-context agent of the author's family. AK-Core already uses the `independent-reviewer` subagent this way while the Codex path is pending.
- **Why it matters:** It is weaker independence (RD-MMO-001, 003). Unlabelled, it looks the same as a cross-family review in the evidence.
- **Remedy (2026):** Every review record has `independence: cross-family | same-family-fresh | none`. High-risk changes require cross-family or the owner's own review. Lower tiers may proceed with the label and stricter deterministic gates.
- **AK-Core:** Field in schema v2; gate checklists state the minimum independence per risk tier; owner question 14.
- **Source:** S1 · VERIFIED (basis); rule · UNVERIFIED (design)

### I. Data and privacy differences between vendors

#### RD-MMO-076 — Claude Max is a consumer plan: training is a setting, and retention is 30 days or 5 years
- **Problem / practice:** For Free, Pro, Max and Ultra accounts Anthropic trains on data when the model-improvement setting is on, "including when you use Claude Code from these accounts". Retention is five years with the setting on and 30 days with it off. The setting is at `claude.ai/settings/data-privacy-controls`. Commercial plans (Team, Enterprise, API) have different terms; zero data retention exists only for some organizations.
- **Why it matters:** The owner builds client code on a consumer plan. One switch decides whether that code may be used for training and is kept for five years.
- **Remedy (2026):** Setting off, with dated evidence kept. Re-check after every terms update. State it in the client proposal.
- **AK-Core:** `ak doctor --privacy` checklist with evidence under `ai/evidence/vendor-privacy/`; a sentence in the proposal annex template naming the AI vendors and the settings in force.
- **Source:** S23 · VERIFIED (Claude Code data-usage page)

#### RD-MMO-077 — ChatGPT consumer plans have their own data controls, and Codex cloud adds a deletion question
- **Problem / practice:** OpenAI's help centre has articles on how data is used to improve models and on data controls. Community threads ask which privacy controls cover Codex cloud environments and project files, and ask for real deletion, not only archiving, of Codex cloud session history (titles only). Recalled, not verified: consumer plans (Plus, Pro) may be used for training unless the control is switched off; business and API data are excluded by default.
- **Why it matters:** The two vendors' controls are separate and differently named. Codex cloud tasks copy the repository into the vendor's environment, which is a different exposure from local CLI use.
- **Remedy (2026):** Switch off model-improvement in ChatGPT and in Codex settings, with evidence. Use only the local Codex CLI for client repositories.
- **AK-Core:** Adapters call only local `codex exec` (already so); Codex cloud is `DISALLOWED` for client repositories until an ADR; the privacy checklist has a second section for OpenAI.
- **Source:** S27 · PARTIALLY_VERIFIED (titles only; setting names and defaults not verified)

#### RD-MMO-078 — A per-project vendor policy decides what may go to which vendor
- **Problem / practice:** A client's contract can restrict AI processing, require disclosure of sub-processors, or exclude one vendor. AK-Core already forbids real client data and secrets in agent context (BR-10, 23.1), but has no per-project list of allowed vendors.
- **Why it matters:** The limit-shift and outage-fallback logic would otherwise send a restricted client's code to a vendor the client excluded.
- **Remedy (2026):** A policy file set at proposal time: allowed vendors and, per vendor, allowed data classes (public code, client source, client documents, security findings; secrets and production data are never allowed). Adapters refuse a vendor that is not listed. A single-vendor project uses the labelled same-family review (RD-MMO-075).
- **AK-Core:** `ai/VENDOR-POLICY.yaml`, filled from an intake question (D-RD-009, D-RD-010); adapter preflight reads it; the supervisor's shift logic respects it.
- **Source:** design · UNVERIFIED

#### RD-MMO-079 — Local run logs hold client code and vulnerability details
- **Problem / practice:** `ai/runs/` logs are git-ignored and "contain the reviewed material" (L1). Non-ephemeral Codex task sessions and Claude Code transcripts are also stored under the user's home directory.
- **Why it matters:** After a project closes, unencrypted copies of the client's code and of its security findings remain on a laptop, outside any retention rule.
- **Remedy (2026):** A retention period for run logs; at project close, purge or archive encrypted, including the vendors' session folders for that project path.
- **AK-Core:** A step in the HYPERCARE → CLOSED checklist (26.1.2) and an `ak` command for it; retention days as a setting.
- **Source:** L1 · VERIFIED (local); remedy · UNVERIFIED

### J. Protocols, frameworks, parallelism and observability

#### RD-MMO-080 — A2A is for networked agent services; two local CLIs do not need it
- **Problem / practice:** The Agent2Agent protocol is a Linux Foundation project reported to have passed 150 supporting organizations in its first year, and in August 2026 it was reported to move to the Agentic AI Foundation (titles only). It standardizes how remote agent services find each other and exchange tasks.
- **Why it matters:** Adopting it for one engineer's two CLIs on one machine would add a server, identities and a protocol layer in place of files and git.
- **Remedy (2026):** Files, schemas and git are the protocol between local agents. Reconsider when an agent is a remote service owned by another party.
- **AK-Core:** Catalog status `NOT_NEEDED (revisit for remote agents)`.
- **Source:** S28 · PARTIALLY_VERIFIED (titles only)

#### RD-MMO-081 — Do not expose one agent to another as an MCP server
- **Problem / practice:** `codex mcp-server` was removed in Codex 0.154.0 (L1). OpenAI's own bridge to Claude Code is a plugin with a companion script, not an MCP server (S14).
- **Why it matters:** An agent behind an MCP tool runs with nested permissions and spends allowance that the caller's records do not show.
- **Remedy (2026):** MCP servers are tools; agents are reached through adapters with their own sandbox, schema and ledger line.
- **AK-Core:** Confirms 23.3 ("no MCP registration"). Add one line to the MCP admission policy (24.7): an MCP server that wraps an LLM agent is not admitted.
- **Source:** L1, S14 · VERIFIED

#### RD-MMO-082 — No orchestration framework in 1.0
- **Problem / practice:** Agent frameworks and SDKs are built for programmatic agents on API keys. Using an SDK on subscription sign-in is exactly the area where the terms moved in 2026 (RD-MMO-059, 060). They also replace the vendor CLI's own harness (compaction, caching, sandbox) with a runtime the owner must maintain.
- **Why it matters:** For a solo engineer the framework becomes a second product to keep working, with no benefit that adapters plus a small supervisor do not give.
- **Remedy (2026):** Official CLIs, shell adapters, JSON schemas and a supervisor script with state in files. Reconsider when runs span several machines or need a queue across projects (D-RD-021 allows two in parallel).
- **AK-Core:** ADR "no orchestration framework in 1.0" with the reconsideration triggers.
- **Source:** S16, S17 · VERIFIED (terms context); judgment · UNVERIFIED

#### RD-MMO-083 — Switch off Codex's own sub-agents so that only the supervisor decides parallelism
- **Problem / practice:** Codex configuration has an `[agents]` section: multi-agent tools are enabled by default, with `max_concurrent_threads_per_session` (older name `max_threads`), a default sub-agent model and effort, and user-defined roles.
- **Why it matters:** A Codex task can fan out internally. That multiplies allowance use and machine load, invisible to the supervisor that sized the wave (RD-AGO-052).
- **Remedy (2026):** In the review and task profiles, disable multi-agent tools or set the thread limit to 1.
- **AK-Core:** Two lines in `tooling/codex/ak-review.config.toml` and `ak-task.config.toml`; `--strict-config` (RD-AGO-026) catches a renamed key; the self-test asserts it.
- **Source:** S21 (`config_toml.rs`, `main`) · VERIFIED (verify key names on the pinned version)

#### RD-MMO-084 — Lockfiles and generated artefacts are changed by the integrator only
- **Problem / practice:** With two vendors building in parallel worktrees, the files that conflict most are not source files but shared generated ones: the pnpm lockfile, barrel and index files, generated API clients, translation catalogs.
- **Why it matters:** Each agent regenerates them from its own state. The merge conflict is large and mechanical, and "resolving" it by hand corrupts the lockfile.
- **Remedy (2026):** Builders of any vendor do not commit these files. They list dependency requests in the task report. The integrator adds dependencies and regenerates after each merge.
- **AK-Core:** `post-task-guard.sh` rejects lockfile and generated-path changes in builder diffs; `dependencyRequests` in the task-report schema (RD-MMO-049). Extends RD-AGO-050.
- **Source:** design · UNVERIFIED

#### RD-MMO-085 — One run ledger for all agents, written by the adapters
- **Problem / practice:** Claude Code's result JSON (RD-AGO-013) and Codex's JSONL events have different shapes. Agent-written summaries are not reliable accounting (RD-AGO-071).
- **Why it matters:** Questions such as "what did this task cost across both vendors" or "which reviewer model produced this verdict" need one table.
- **Remedy (2026):** Every adapter appends one line per invocation: run ID, task ID, role, agent, CLI version, model, effective effort, service tier, profile hash, start time, duration, queue and limit-wait time, exit class, tokens, verdict, round, worktree, base and head commit, billing path.
- **AK-Core:** `schemas/run-ledger.schema.json`; `ai/runs/ledger.jsonl`; `ak status` summarizes per vendor and per task.
- **Source:** design; L1 · UNVERIFIED

#### RD-MMO-086 — Both CLIs can export OpenTelemetry; Codex's default metrics exporter needs a decision
- **Problem / practice:** Claude Code exports metrics and events (traces in beta) when `CLAUDE_CODE_ENABLE_TELEMETRY=1` and the standard `OTEL_*` exporter variables are set. Codex has an `[otel]` section: the log and trace exporters default to `none`; the metrics exporter defaults to `statsig`, which follows `analytics.enabled`; custom OTLP exporters are independent of that switch, and `none` disables metrics export.
- **Why it matters:** One local collector could show both vendors on one dashboard. Separately, a default that sends metrics to a third-party analytics service should be a conscious choice on client projects.
- **Remedy (2026):** Set the Codex `[otel]` keys explicitly in both profiles. Treat a local collector as optional; the run ledger (RD-MMO-085) is enough for 1.0.
- **AK-Core:** Profile lines for `[otel]`; an ADR only if dashboards are wanted.
- **Source:** S24, S21 (`config/src/types.rs`, `otel/README.md`) · VERIFIED (what the statsig metrics contain was not checked)

#### RD-MMO-087 — A monthly "vendor value" report from the ledger
- **Problem / practice:** Two subscriptions are a standing cost. Nothing today shows what each one delivered.
- **Why it matters:** Without it, plan tiers and the role split are chosen by feeling, and a noisy reviewer keeps its role indefinitely.
- **Remedy (2026):** Per vendor and role, per month: tasks completed, proved findings, rejected findings, defects that escaped review and were found later, minutes blocked on limits, shadow cost. A reviewer whose proved-finding rate stays below a threshold is retuned, then restricted to high-risk diffs.
- **AK-Core:** A report generated from `ledger.jsonl` and the review ledgers; reviewed at each AK gate with the harness metrics.
- **Source:** design · UNVERIFIED

---

## 2. Top 10 takeaways for AK-Core

1. **A finding blocks only with a rule reference and a proof** (failing test, command or exact spec quote). Research shows LLM reviewers flag correct code and do so more when asked for explanations and fixes (RD-MMO-005, 046).
2. **Convergence comes from mechanics outside the agents:** a ledger with dispositions, fresh sessions, a separate verdict, capped advisories, fix-scope and oscillation checks, in one `review-loop.sh` (RD-MMO-021 to 034).
3. **Never wire cross-vendor review to a Stop hook.** OpenAI's own plugin warns that this loop drains limits (RD-MMO-027).
4. **Diversity for checking, the single best model for making.** Different family as reviewer; no blending of two vendors' implementations; sequential chains stay with one vendor (RD-MMO-001, 009, 011).
5. **Resolve the reviewer-model conflict first:** the review profile pins the smallest Codex model while the plan is recorded as Pro (RD-MMO-035).
6. **The billing and terms position for headless runs moved at least four times in 2026.** Keep the billing path as configuration with a dated ADR, and use only the unmodified official CLIs with one account per person (RD-MMO-059, 060).
7. **Protect the reviewer's allowance.** Reserve a share of Codex's weekly budget for reviews and cap unreviewed shifted work, or the fallback blocks every gate (RD-MMO-063, 064).
8. **Enforce red lines at the boundary.** Claude Code hooks do not run inside Codex; a post-task guard on the diff, an operating-system-level isolation of the second vendor and a ban on every "approve all" switch close the gap (RD-MMO-044, 053, 054).
9. **Pin everything that changes behaviour and benchmark it:** model IDs, effort, CLI versions, profiles, instruction files; add seeded-review tasks, a single-agent baseline and a weekly canary (RD-MMO-004, 010, 069 to 072).
10. **Per-project vendor policy and privacy evidence:** consumer plans of both vendors make training a setting; record the settings and what each vendor may receive, and label any same-family review (RD-MMO-075 to 078).

## 3. Owner questions

Each question is answered by picking one option. The recommended option is first.

1. **Which Codex model reviews, once the plan is confirmed as Pro?**
   - (A, recommended) Top model for high-risk diffs and contracts; mid model for routine diffs.
   - (B) Top model for every review.
   - (C) Keep `gpt-6-luna` until the benchmark exists.
   - Reason: it follows decision 1 and keeps weekly allowance for the reviews that matter most.

2. **What must a blocking finding contain?**
   - (A, recommended) A rule reference and a proof (failing test, reproducible command or exact spec quote); anything less is advisory.
   - (B) A rule reference only.
   - (C) Proof for all classes except security, where the reviewer's judgment is enough to block.
   - Reason: proof is the only filter that research and practice both show to stop over-correction.

3. **What happens when a task is still not converged after 3 rounds?**
   - (A, recommended) Stop that task only, keep the wave running, and send the owner a card with the open blockers and options.
   - (B) Stop the whole wave.
   - (C) Give the task once to the other vendor's top model, then go to the owner.
   - Reason: one stuck task should not stop independent work, and non-convergence usually needs a spec decision.

4. **How much of Codex's weekly allowance is reserved for reviews?**
   - (A, recommended) 40% reserved; shifted builder work may use the rest.
   - (B) No reserve; first come, first served.
   - (C) Codex only reviews and writes adversarial tests; it never takes shifted builder work.
   - Reason: without a reserve, the fallback can block every gate for days.

5. **What may happen when both subscriptions are limited and the reset is more than 5 hours away?**
   - (A, recommended) Use the monthly API credit included in the Max plan, under a hard cap, then wait.
   - (B) Always wait; no API usage.
   - (C) Allow paid API overflow up to a monthly amount in dollars.
   - Reason: it keeps a running sequential chain alive without creating an open-ended bill.

6. **What happens when Anthropic is unavailable and the orchestrator cannot run?**
   - (A, recommended) Pause; a plain supervisor script lets already queued Codex reviews and tasks finish, with no merges and no gates.
   - (B) Full stop until the service returns.
   - (C) Codex becomes temporary orchestrator (needs an ADR and changes decision D6).
   - Reason: state is in files, so pausing is cheap, and a second orchestrator would be a second source of truth.

7. **What is the default vendor policy for client source code?**
   - (A, recommended) Both vendors allowed, with model-improvement switched off and evidence kept, and both named in the proposal annex.
   - (B) Ask every client at intake; both allowed unless the client objects.
   - (C) One vendor only for client code; the other sees only documents and plans.
   - Reason: cross-family review is the main quality mechanism, and disclosure in the proposal handles consent once.

8. **Is a third agent (Grok Build or Gemini CLI) added in 1.0?**
   - (A, recommended) No; only if the benchmark shows a gap that both current vendors leave open.
   - (B) Grok Build as a frontend builder after the AK3 ADR, as currently planned.
   - (C) Gemini CLI as a tie-break judge.
   - Reason: a third vendor adds a third instruction, permission, allowance and privacy surface for a shrinking gain.

9. **How is OpenAI's official Codex plugin for Claude Code treated?**
   - (A, recommended) Not used in governed runs; allowed in the owner's interactive sessions with the review gate off.
   - (B) Not installed at all.
   - (C) Replace the adapters with the plugin.
   - Reason: gate evidence needs the adapters' isolation and schema, while the plugin is handy for ad-hoc second opinions.

10. **How are second-vendor agents isolated on the machine?**
    - (A, recommended) A separate operating-system user or container that sees only the worktree.
    - (B) As today: same user, vendor sandbox plus adapter filters.
    - (C) One virtual machine per project.
    - Reason: vendor sandboxes mostly bound writes, not reads, and other projects' files are on the same disk.

11. **How many repeats per benchmark task on a model, CLI or instruction change?**
    - (A, recommended) 3 repeats.
    - (B) 1 run (cheapest, but one run cannot separate signal from noise).
    - (C) 5 repeats (most reliable, about five times the allowance).
    - Reason: three runs show the spread at a cost the weekly allowance can carry.

12. **When may fast modes be used?**
    - (A, recommended) Off in unattended runs; on for owner-interactive work and, by exception, the integrator on a critical path.
    - (B) Always off.
    - (C) On for all top-model roles.
    - Reason: fast modes use 2 to 8 times the allowance, and unattended work is limited by allowance, not by latency.

13. **Where is best-of-n allowed?**
    - (A, recommended) Only for key visual pages (three candidates), scored by the other vendor with both presentation orders.
    - (B) Never.
    - (C) Also for backend modules marked high-variance.
    - Reason: design direction benefits from alternatives, and backend work has tests that make one good attempt enough.

14. **May a same-family review replace the cross-family review when the other vendor is unavailable or excluded?**
    - (A, recommended) Yes for low and medium risk, with the label `same-family-fresh`; high-risk changes wait or go to the owner.
    - (B) Never; all reviews wait.
    - (C) Yes for all tiers, with the owner checking a sample.
    - Reason: it keeps work moving where the risk is low and keeps the strongest check where it is not.

## 4. Source list (deduplicated)

Keys used in the catalog. "Title only" means the page was found by search but its text was not opened.

| Key | Source | Date | Opened? |
|---|---|---|---|
| S1 | "Who Judges Matters: Measuring Family-Conditioned Preference in LLM-as-Judge Panels" — <https://arxiv.org/abs/2609.17857> | 2026-09-15 | Abstract page |
| S2 | "Are LLMs Reliable Code Reviewers? Systematic Overcorrection in Requirement Conformance Judgement" — <https://arxiv.org/abs/2603.00539> | 2026-02-28 | Abstract page |
| S3 | "Correlated Errors in Large Language Models" (ICML 2025) — <https://arxiv.org/abs/2506.07962v1>, <https://proceedings.mlr.press/v267/kim25e.html> | 2025 | Title only |
| S4 | "When Does a Second Model Help? Cross-Model Review in LLM Verification" — <https://arxiv.org/pdf/2610.01471> | 2026-10 | Title only |
| S5 | "Rethinking Mixture-of-Agents: Is Mixing Different Large Language Models Beneficial?" — <https://arxiv.org/abs/2502.00674v1> | 2025-02 | Title only |
| S6 | "Stop Overvaluing Multi-Agent Debate — We Must Rethink Evaluation and Embrace Model Heterogeneity" — <https://arxiv.org/abs/2502.08788> | 2025-02 | Title only |
| S7 | "Should we be going MAD?" — <https://arxiv.org/html/2311.17371v3> | 2023-11 | Title only |
| S8 | Google Research, "Towards a science of scaling agent systems: When and why agent systems work" — <https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/>; paper <https://arxiv.org/html/2512.08296> | 2026-01-28 | Blog page |
| S9 | "Capable language models can outgrow the benefits of collaboration" — <https://ubicomplab.cs.washington.edu/publications/Zhihan_NatureMI2026/> | 2026 | Title only |
| S10 | "Does AI Code Review Lead to Code Changes? A Case Study of GitHub Actions" — <https://arxiv.org/pdf/2508.18771> | 2025-08 | Title only |
| S11 | "Bias in the Loop: Auditing LLM-as-a-Judge for Software Engineering" — <https://arxiv.org/abs/2604.16790>; "Comparing Developer and LLM Biases in Code Evaluation" — <https://arxiv.org/pdf/2603.24586> | 2026 | Title only |
| S12 | Nunc, "I Made Claude Code and Codex Argue About My Code Until They Agreed" — <https://dev.to/nunc/i-made-claude-code-and-codex-argue-about-my-code-until-they-agreed-1pkd> | Jul 22 (edited Aug 5), year not shown | Full page |
| S13 | Practitioner posts: <https://dev.to/sebastian_chedal/claude-code-and-codex-together-driverworker-orchestration-in-production-20ml>; <https://dev.to/rapls/i-run-claude-code-and-codex-side-by-side-heres-the-division-of-labor-that-actually-works-4hkg>; <https://eric-tramel.github.io/blog/2026-02-09-why-not-both>; <https://dev.to/ubcent/i-let-agents-write-my-code-they-got-stuck-in-a-loop-and-argued-with-each-other-36me>; <https://dev.to/max_quimby/codex-pulling-ahead-of-claude-code-read-the-2026-shift-7m9> | 2026 | Title only |
| S14 | OpenAI, Codex plugin for Claude Code — <https://github.com/openai/codex-plugin-cc/blob/main/README.md> (and `plugins/codex/commands/review.md`, `scripts/stop-review-gate-hook.mjs`); announcement <https://community.openai.com/t/introducing-codex-plugin-for-claude-code/1378186>; <https://www.gigazine.net/gsc_news/en/20260331-claude-code-codex-plugin> | 2026-03 (announcement) | README and source through Context7; announcement title only |
| S15 | Claude Code docs, memory page (AGENTS.md section) — <https://code.claude.com/docs/en/memory>; press: <https://infoworld.com/article/4224410/claude-code-now-also-accepts-instructions-in-openais-agents-md-format.html>, <https://devops.com/claude-code-adds-agents-md-fallback-cutting-instruction-file-sprawl/> | 2026 | Docs through Context7; press title only |
| S16 | Claude Code docs, legal and compliance — <https://code.claude.com/docs/en/legal-and-compliance> | fetched 2026-12-18 | Full page |
| S17 | Anthropic support, "Use the Claude Agent SDK with your Claude plan" — <https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan> | 2026-10-30 | Full page |
| S18 | Press on the 2026 policy changes: <https://www.theregister.com/2026/02/20/anthropic_clarifies_ban_third_party_claude_access>; <https://venturebeat.com/technology/anthropic-reinstates-openclaw-and-third-party-agent-usage-on-claude-subscriptions-with-a-catch>; <https://www.theregister.com/ai-ml/2026/05/14/anthropic-tosses-agents-into-the-api-billing-pool/5240748>; <https://the-decoder.com/claude-subscriptions-get-separate-budgets-for-programmatic-use-billed-at-full-api-prices/> | 2026-02 to 2026-05 | Title only (one fetch hit a paywall redirect) |
| S19 | OpenAI, Codex pricing — <https://learn.chatgpt.com/docs/pricing.md> | stored copy 2026-12-17 | Full page |
| S20 | OpenAI community threads: <https://community.openai.com/t/codex-got-stuck-in-a-9-hour-loop-and-consumed-my-entire-weekly-usage-limit/1392515>; <https://community.openai.com/t/pro-plan-hit-5-hour-limit-twice-in-2h-and-1-5h-and-nearly-exhausted-weekly-cap-in-1-day-after-today-s-update/1364782>; <https://community.openai.com/t/codex-has-become-almost-unusable-for-me-huge-credit-usage-for-simple-tasks/1390279> | 2025–2026 | Title only |
| S21 | OpenAI Codex source, `main`: <https://github.com/openai/codex/blob/main/codex-rs/exec/src/cli.rs>; `codex-rs/config/src/config_toml.rs`; `codex-rs/config/src/types.rs`; `codex-rs/protocol/src/config_types.rs`; `codex-rs/core/src/agent/role.rs`; `codex-rs/ext/skills/src/host_roots.rs`; `codex-rs/otel/README.md` | seen 2026-12-18 | Through Context7 |
| S22 | Claude Code docs: <https://code.claude.com/docs/en/cli-reference>, <https://code.claude.com/docs/en/headless>, <https://code.claude.com/docs/en/model-config> | seen 2026-12-18 | Through Context7 |
| S23 | Claude Code docs, data usage — <https://code.claude.com/docs/en/data-usage> | seen 2026-12-18 | Through Context7 |
| S24 | Claude Code docs, monitoring — <https://code.claude.com/docs/en/monitoring-usage> | seen 2026-12-18 | Through Context7 |
| S25 | Grok Build docs: <https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/14-headless-mode.md>, `18-sandbox.md`, `01-getting-started.md`, `src/headless/cli.rs`; <https://docs.x.ai/build/cli/headless-scripting> | seen 2026-12-18 | Repository docs through Context7; docs.x.ai title only |
| S26 | Gemini CLI docs: <https://geminicli.com/docs/cli/headless/>, <https://geminicli.com/docs/reference/configuration/>, <https://geminicli.com/docs/cli/sandbox/>, <https://geminicli.com/docs/cli/tutorials/automation/> | seen 2026-12-18 | Through Context7 (headless page title only) |
| S27 | OpenAI help centre: <https://help-lb.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance>, <https://help.openai.com/en/articles/7730893-data-controls-faq?mode=jqm>; community: <https://community.openai.com/t/which-privacy-controls-cover-codex-cloud-environments-and-project-files/1414691>, <https://community.openai.com/t/codex-cloud-needs-real-deletion-not-just-archive-for-developer-session-history/1382259> | — | Title only |
| S28 | A2A: <https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year>; <https://axios.com/2026/08/17/a2a-agentic-ai-foundation-open-ai-standards>; <https://aaif.io/blog/a2a-joins-aaif> | 2026 | Title only |
| S29 | Drift and deprecation: <https://infoq.com/news/2026/05/anthropic-claude-code-postmortem>; <https://dev.to/_46ea277e677b888e0cd13/anthropic-april-23-postmortem-3-confounding-changes-behind-claude-codes-month-long-quality-drop-2pl6>; <https://dev.to/practiceoverflow/claude-code-didnt-get-worse-the-harness-did-and-that-ends-one-of-the-most-common-ai-complaints-od5>; <https://dev.to/flarecanary/claude-opus-4-and-sonnet-4-retire-june-15-your-claude-opus-4-0-alias-is-about-to-start-failing-ej5>; <https://platform.claude.com/docs/en/about-claude/model-deprecations>; <https://simonwillison.net/2025/Aug/30/claude-degraded-quality> | 2025-08 to 2026-05 | Title only |
| S30 | Outages: <https://status.claude.com/incidents/f00h6l76tsjs> (and further `status.claude.com` incident pages); <https://dev.to/damogallagher/claude-is-in-a-major-outage-across-api-console-claude-code-and-claudeai-34oj>; <https://tech-insider.org/claude-outage-june-2026/> | 2026 | Title only |
| S31 | Agentic AI Foundation, "Measuring AGENTS.md: what five runs show that one doesn't" — <https://aaif.io/blog/measuring-agents-md-what-five-runs-show-that-one-doesn-t> | 2026 | Title only |
| L1 | `tooling/agents/README.md` (adapters, verified environment 2026-12-06/07) | local | Read |
| L2 | `schemas/review-findings.schema.json` | local | Read |
| L3 | `AK-CORE.md` 23.1–23.3 | local | Read (section only) |
| L4 | Owner decisions and experience as given in the research task; `docs/research/AK-CORE-RD.md` D-RD-060 | local | Read (grep) |
