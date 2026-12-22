# RD-R10 — Page Map and Design Prompts for AI-Generated Premium UI

| Field | Value |
|---|---|
| Date | 2026-12-18 |
| Status | `RESEARCH (non-normative)` |
| ID prefix | `RD-PMP-001` … `RD-PMP-080` |
| Round | R&D round 2 |

## Scope

How to build one HTML page map that lists every page of every platform (public website, web app, admin dashboard,
mobile app, desktop app) with a design prompt per page, a master prompt per platform and the design-system guide, so
that AI design tools return consistent, premium, accessible HTML. Covered: the tool landscape in 2025–2026, the known
failure modes of AI-generated UI, what a strong design prompt contains, how to ground generation in a design system,
how to keep many pages consistent, sitemap and inventory methods, platform differences, and the client preview bundle.

Out of scope (covered by round 1 or other agents): frontend build, backend contracts, generic AI-coding problems.

## Method

1. Read the existing rules first so this file builds on them: `AK-CORE.md` Part 14 (14.1, 14.11, anti-generic policy),
   Part 15 (15.1–15.9), 16.2, and `docs/research/AK-CORE-RD.md` 11.2 and decisions D-RD-024 to D-RD-029, D-RD-046. Read by
   targeted `grep`/line ranges, not in full.
2. Web research inside the shared budget: **18 of 18 WebSearch calls and 8 of 8 WebFetch calls used.**
3. Each item compares a finding with what the specification already says, and states only the delta.

## Limitations (read before using any item)

- **Search results returned titles and URLs only, no snippets.** `PARTIALLY_VERIFIED` therefore means: the page exists
  and its title is consistent with the claim; the body was not opened.
- **Seven pages were opened** (one of the eight fetches was consumed by a redirect): S1 to S7 in the source list.
  WebFetch answers come from a summarizing model. Numbers are quoted as returned and were not re-checked against the
  original PDF or page.
- **Not verified:** the actual capabilities of v0, Lovable, Bolt, Subframe and Magic Patterns (names confirmed only);
  the internal structure and tooling of the DESIGN.md specification; the content of the Nielsen Norman Group articles;
  Apple and Google platform guideline details; all desktop and email conventions. These are labelled accordingly.
- **Confidence labels apply to the factual claim** in the first two columns. The remedy and the AK-Core implication are
  this report's recommendations, not claims found in the source.
- AI design tools change fast. Three sources about the same tool, eight months apart, disagree on usage limits and
  export targets (RD-PMP-003). Treat every tool fact as dated.

Source keys `S1`…`S42` resolve to the source list at the end. `AK` means the local specification.

---

## 1. Catalog

### A. Tool landscape 2025–2026

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-001 | Claude Design launched as a research preview in April 2026. A June 2026 overhaul added design-system imports (from a GitHub repository, design files or raw uploads), output checks against the imported system, an admin lock on one approved system, a direct drag/resize editor, and the Claude Code commands `/design-sync` and `/design`. | The tool can now be grounded in a code design system, which is what AK Default is. The same report calls the robustness of the import "an open question". | Use the import as a convenience, keep an independent check. Re-verify behaviour at each project start. | `AK-CORE.md` 14.1 already records that the standalone site closed on 14 Dec 2026 and that AK-Core does not depend on `/design-sync`. Keep that stance; add the June feature list to the tool-fact register (RD-PMP-003). | S1 (2026-06-17); AK 14.1 · VERIFIED |
| RD-PMP-002 | Design generation consumes usage quickly. A reviewer used about 80% of a weekly Pro allowance in about 25 minutes for three variations of one web page; another user reported 58% after two sessions. | A project with 100+ pages and several variations can exhaust a plan in days and stall the design track. | Generate from code where possible; limit variations to key pages; use non-model controls (sliders, direct editing) for small changes; record attempts per page. | D-RD-026 (Claude Code builds HTML from AK Default) is the cheaper path. Add `attempts` and `variationCount` per page to `PAGE-CATALOG.yaml` and a per-project design-generation budget in the agreed limits for unattended runs. | S1; S7 (2026-04-27) · VERIFIED |
| RD-PMP-003 | Tool facts expire within months. April 2026: design usage was a separate weekly meter. June 2026: usage shared with chat and Claude Code; exports listed for nine partner tools plus PDF and PowerPoint. December 2026: standalone site closed. | A page map written for one tool version silently stops matching the tool. Prompts that name tool features break. | Keep the page prompt tool-neutral (purpose, content, states, rules). Put tool-specific steps in a thin adapter with a "verified on" date. | Add `tooling/page-map-builder/adapters/<tool>.md` with `verifiedOn` and a 90-day staleness warning in the `PAGE-MAP` gate. | S1; S7; AK 14.1 · VERIFIED |
| RD-PMP-004 | Google open-sourced a draft specification called DESIGN.md (April 2026). Stitch can import and export design rules between projects with it, and agents can validate choices against WCAG rules. | A portable, tool-neutral design-rules file is becoming a shared convention. A design system that cannot emit one is harder to use in new tools. | Emit a DESIGN.md from the design-system source as a downstream copy. Never edit it by hand. | Add a `design.md` exporter to the AK Default release pipeline (14.10) next to the generated `00_Guide` files. Status: candidate, behind RD-PMP-005. | S2 (2026-04-21) · VERIFIED |
| RD-PMP-005 | The DESIGN.md specification is a draft. Its section list, token front matter, lint tooling and licence were not confirmed in this research. | Building on a draft format without pinning creates silent breakage when the format changes. | Pin the specification to a commit; validate the generated file with the specification's own tooling if it exists; treat the file as one output among several. | Tool adoption process: read the repository, record commit and licence, then decide (owner question Q3). | S8, S9 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-006 | Practitioner reports on Google Stitch include a forum thread titled "Stitch is becoming almost unusable for real design work" and a review titled "senior-level UI in seconds, but editing still breaks". | First drafts impress; iterative editing and multi-screen work are where users report failure. That is exactly the page-map use case. | Do not make any single generator a dependency. Accept its output only through export intake. | No change to CON-08-style independence. If Stitch is used for exploration, results enter through 15.7 like any other export. | S18, S19, S20 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-007 | Most prompt-to-app generators (v0, Lovable, Bolt) are tied to a React, Tailwind and shadcn-style output. AK-Core targets Angular and Expo. | Generated code from these tools cannot be merged; only the visual result is reusable. Treating their code as a head start causes rework. | Use static HTML plus design tokens as the framework-neutral design contract. Never import generator code into the product. | Keep 14.7 (standalone HTML, one `:root` token block). State in the master prompt that the deliverable is a static design, not application code. | S10, S11, S12 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-008 | v0 has a "Design systems" documentation page and a separate "Design systems (legacy)" page, plus a registry starter template. | The vendor replaced its own design-system mechanism at least once. Setup guides older than a year are likely wrong. | Follow the current vendor documentation through Context7 or the live page, never a blog post. | Catalog entry for v0 stays "exploration only"; no AK-Core workflow may depend on the registry mechanism. | S10, S11, S13 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-009 | Figma Make grounds generation in a "Make kit": a design-system package plus a `guidelines/` folder (`Guidelines.md`, `setup.md`, `styles.md`, `tokens.md`, `components/`). | It is the most detailed vendor description of how to write design-system instructions for a model. The pattern is reusable without Figma. | Reuse the structure: one entry file that routes to small focused files. See RD-PMP-040 to RD-PMP-042 and RD-PMP-052 to RD-PMP-054. | AK-Core does not depend on Figma (CON-08). Adopt the writing rules for the generated guides and the `ak-default-design-system` skill. | S4 (undated) · VERIFIED |
| RD-PMP-010 | Figma forum threads report "Make kit: no components were extracted from this library" and ask for a "better connection with my company's design system". | Design-system import is the weakest link in every tool; when it fails silently the tool falls back to its own defaults. | After any import, generate one test page that uses ten named components and check that all ten are the system's own. | Add an "import smoke page" to P34 (Claude Design Setup): fails if any `data-ak-component` marker is missing. | S14, S15 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-011 | Lovable documents a project "Knowledge" feature and prompting guides: persistent project context that every prompt inherits. | The same idea as a platform master prompt: stable rules live once, page prompts stay short. | Put stable rules in the tool's persistent context when it has one; otherwise re-send the master prompt at the start of each session. | The adapter (RD-PMP-003) states where the master prompt lives per tool: project instructions, knowledge file, or first message. | S16, S17 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-012 | An open-source competitor, Open Design, was reported with 57,400 GitHub stars, 310 contributors, 259 skills and 142 design systems within eight weeks. | A large public pool of design skills and design-system files now exists. Importing them is a supply-chain and quality risk. | Treat third-party design skills as code: pin, read, admit through the tool adoption process. | No unpinned design skill or design-system file enters the repository. Reference the admission checklist in `AK-CORE.md` Part 24. | S1 (figures as reported there) · VERIFIED |
| RD-PMP-013 | Nielsen Norman Group published a series whose titles read "AI design tools not ready", a second status update, and "Good from afar, but far from good: AI prototyping in real design contexts". | An independent usability research group keeps finding a gap between first impression and real design quality. | Keep a human design-approval gate and a measurable QA score; never accept on first impression. | `DESIGN-QA` thresholds (D-RD-046) and owner approval stay mandatory. | S21, S22, S23 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-014 | Subframe and Magic Patterns exist as design-system-aware UI generators, and Bolt published a "Design in Stitch, build in Bolt" integration. Their capabilities were not verified here. | The owner asked for verified names. Names are confirmed; features are not. | Evaluate only when a project needs them, with the import smoke page (RD-PMP-010). | Catalog status for these tools: `UNVERIFIED — evaluate on demand`. | S24, S25, S26 (titles only) · PARTIALLY_VERIFIED |

### B. Failure modes of AI-generated UI ("AI slop")

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-015 | "Distributional convergence": without direction a model samples from the high-probability centre of its training data. | This is the root cause of generic UI. It is a property of the model, not a bug that a newer tool removes. | Give direction on every generation: design system, brand concept, anchors. Never send a bare "design a page" prompt. | Every prompt in `PAGE-MAP.html` must inherit the master prompt; the builder refuses to emit a page prompt without one. | S3 (2025-11-12) · VERIFIED |
| RD-PMP-016 | Named defaults: Inter, Roboto, Arial and system fonts; purple gradients on white; evenly spaced cards; minimal animation. One practitioner article blames Tailwind's default indigo for the sameness. | Clients recognise these patterns as "made by AI" and read the product as cheap. | Brand tokens replace every default: typeface pair, primary hue, spacing rhythm. Reject a page that renders in a default palette. | Design QA rule: computed primary colour and font family must come from the project token set. Already implied by "tokens only"; make it a named check. | S3; S7; S27 (title only) · VERIFIED |
| RD-PMP-017 | Second-order convergence: after the first defaults are banned, models converge on new ones. Reported: Space Grotesk; warm oatmeal backgrounds with serif headings and terracotta or sage accents; one model's house style of cream background and terracotta accent. | A fixed ban list ages. A design that avoids last year's clichés lands on this year's. | Pair every ban with a positive, project-specific anchor. Review the ban list at each AK Default release. | Extend the anti-generic policy (14.x) with a dated "current defaults" list and a rule that the brand concept must name what the design *is*, not only what it avoids. | S3; S6 (2026-12-12); S7 · VERIFIED |
| RD-PMP-018 | Structural "smells": every block wrapped in a rounded bordered card; uppercase monospace numbered labels above headings; emojis in front of navigation items. | These are visible at a glance and survive a brand recolour, so recolouring does not hide them. | Layout rules in the guide: when a card is allowed, eyebrow-label policy, icon set only from the system. | Add three lintable checks to design QA: card nesting depth, emoji characters in navigation, icon elements without a system icon marker. | S6 · VERIFIED |
| RD-PMP-019 | Filler marketing copy: verbs such as "elevate", "unleash", "supercharge". Tool-written placeholder copy is "serviceable but generic and needs rewriting". | Generic copy makes a premium layout read as a template and misleads the client about final content. | Supply real copy or a copy brief per page before generation. Keep a banned-phrase list per language. | Add `copyStatus` (real / drafted / placeholder) per page and a banned-phrase lint to design QA; `design:ux-copy` style review for key pages. | S6; S7 · VERIFIED |
| RD-PMP-020 | Context leakage: instructions written for the model appear as visible user-interface text. | A 14-section page prompt (15.6) contains many internal words: IDs, "signature element", "state switcher". Leaked words reach the client preview. | After generation, scan visible text for prompt vocabulary, requirement IDs and template placeholders. | Design QA check: no `FR-`, `JRN-`, `<…>` placeholders or master-prompt phrases in rendered text outside the preview toolbar. | S6 · VERIFIED |
| RD-PMP-021 | Fake telemetry: a permanently pulsing green dot, a "VERIFIED" pill, status badges with no data behind them. | A status indicator with no source is a false statement to the user, and a trust problem once real data shows something else. | Every status, badge, counter and chart must name the data field or event that drives it. | Page prompt section 4 lists indicators with their `dataRefs`/`apiRefs`; design intake (16.2) flags any indicator without one. | S6 · VERIFIED |
| RD-PMP-022 | Fabricated content: invented testimonials, customer logos, metrics and awards on marketing pages. | Invented social proof shown to a client can be copied into production. In many markets fake endorsements are unlawful. | Rule in the master prompt: no invented testimonials, logos, awards or numbers. Use clearly marked sample slots. | Add a "sample data" marker in the preview toolbar and a release check that no slot is still marked sample. | Own knowledge · UNVERIFIED |
| RD-PMP-023 | In a study of 90 websites built by coding agents, every one violated the colour-contrast criterion (WCAG 1.4.3). | Contrast is the single most certain accessibility defect of generated UI. | Prevent it at token level (RD-PMP-056) and test every theme mode. | Automated contrast check on all four modes (light, dark, hc, hc-dark) for every export, zero failures. | S5 (arXiv 2611.29822) · VERIFIED |
| RD-PMP-024 | The same study found name/role/value failures in 58 of 90 sites, structure (1.3.1) in 37, label-in-name in 36, missing page language in 29, keyboard access in 22, and missing text alternatives in 21. | These defects block screen-reader and keyboard users and create legal exposure. | Prefer native semantic HTML; avoid unnecessary ARIA; set `lang`; label every control. | Add these six criteria as named blocking checks in design QA, not only a total score. | S5 · VERIFIED |
| RD-PMP-025 | 80 of the 90 sites scored 100 on functional correctness, yet none was fully accessible (about 80 violating elements per site). | "It works" tells nothing about accessibility. An agent that stops at working output ships inaccessible UI. | Make accessibility part of the agent's completion criteria and run executable audits by default. | The page-level acceptance line (15.6) must list the accessibility audit as a pass condition; evidence record required. | S5 · VERIFIED |
| RD-PMP-026 | Accessibility skills helped but did not solve it. A general skill raised the mean score from 88.06 to 92.13 while functional correctness fell 19.01 points; a contrast skill cut contrast failures from 12.53% to 3.98% with a 3.17-point functional drop. | A broad "make it accessible" instruction can break working features. Narrow tools do less damage. | Use narrow, executable checks. Re-run functional and accessibility tests after every fix. | Corrective prompts (FR-125) fix one named defect at a time and are followed by the full QA run, not a spot check. | S5 · VERIFIED |
| RD-PMP-027 | Rule-based checkers cannot judge the experience; blind testers in the study reported issues that needed interpretation. | A clean automated report is not proof of a usable interface. | Manual keyboard and screen-reader pass on the key journeys. | Add a manual assistive-technology pass on key journeys to `DESIGN_APPROVED` evidence (owner question Q13). | S5 · VERIFIED |
| RD-PMP-028 | Generated designs are "fluent": polished at first sight, which hides missing thinking. | Reviewers approve on gloss. Problems appear later in build, when they cost more. | Review against a checklist of purpose, states, data and rules before looking at aesthetics. | Design QA order: completeness and correctness first; visual score only for pages that pass. | S28, S23 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-029 | Happy-path only: generated pages show the ideal state and omit loading, empty, error and partial states. | Missing states are discovered during frontend build and are then designed by the developer, inconsistently. | Declare states per page and require each one in the output with its exact copy. | 15.9 already defines 16 states. Add a check that every declared state exists as a `data-ak-state` block and is reachable from the state switcher. | S29, S30 (state literature, titles only); the AI-specific claim is own knowledge · PARTIALLY_VERIFIED |
| RD-PMP-030 | Fixed-width output: pages overflow or collapse at small widths, or simply shrink the desktop layout. | The client opens the preview on a phone first. | State how the layout recomposes per viewport, not "make it responsive". Screenshot sweep at every declared width. | Playwright sweep at the master prompt's viewports with an overflow assertion; attach screenshots as evidence. | Own knowledge · UNVERIFIED |
| RD-PMP-031 | Raw values: hex colours, pixel sizes and one-off spacing appear outside the token block. | Spacing drifts between pages and the frontend cannot map values back to tokens. | Zero colour or spacing literals outside `:root`; all values through `var(--…)`. | Make "tokens only" (15.6) measurable: count of literals outside the token block must be 0. | Own knowledge · UNVERIFIED |
| RD-PMP-032 | Component drift: the same button, table header or input is redrawn slightly differently on each page. | The frontend inventory (16.2) finds five variants of one component and must merge them. | Pages reuse guide components by copy, not by description. Compare shared components across exports. | See RD-PMP-062 for the drift check. | Own knowledge · UNVERIFIED |
| RD-PMP-033 | Generated imagery is weak. Practitioner advice: use placeholder SVG first, then swap in real images. | Fake photos and inconsistent illustration styles lower the perceived quality of the whole design. | Define image slots with aspect ratio, subject and art direction. No generated stock imagery in design exports. | Add `imageSlots` to the page prompt (ratio, subject, source). The anti-generic policy already rejects unrelated stock imagery. | S7 · VERIFIED |
| RD-PMP-034 | Feedback given inside the design tool can be lost: inline comments sometimes vanish before the model reads them, and save can fail in some layouts. | Review notes that live only in a tool are not a record. | Keep review findings and corrective prompts in the repository. | FR-125 already writes corrective prompts into the refreshed page map. State that tool comments are never the record. | S7 · VERIFIED |
| RD-PMP-035 | Direction and language: generators default to left-to-right layouts and short English labels. Mirrored icons, logical properties and long strings are missed. | Right-to-left and long-string defects are expensive to fix after layout approval. | Generate both directions; add a long-text state (pseudo-localization) to the state switcher. | Direction switch exists in 15.4. Add a `long-text` preview mode and a screenshot diff per direction. | Own knowledge; AK 15.4 · UNVERIFIED |

### C. What a strong design prompt contains

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-036 | A first prompt works best as one dense paragraph that names the audience, the content and the visual feel. One practitioner reports usable first drafts "roughly two-thirds of the time" (figure given without a source). | Sparse prompts produce generic pages; the model fills gaps with defaults. | Start every page prompt with purpose, user and primary action in plain sentences. | Section 1 of 15.6 already does this. Keep it as prose, not a field list. | S7 · VERIFIED |
| RD-PMP-037 | Bans alone do not work. Pair them with positive anchors: the team's component specification, one or two screenshots of pages the team likes, or a real-world domain reference. Name concrete alternatives; reference cultural aesthetics, not other websites. | A blacklist moves the model to the next cliché (RD-PMP-017). | Each master prompt carries a brand concept, two or three reference images and one domain reference. | Add `anchors` to the brand brief (concept sentence, reference image paths, domain reference) and require them in the master prompt. | S6; S7 · VERIFIED |
| RD-PMP-038 | Keep the generation prompt about structure; run the anti-slop checklist in a separate, fresh audit pass. | A model that generates and judges in one pass defends its own output. | Generation and audit are separate sessions with separate instructions. | Matches "writer ≠ reviewer". Design QA must run in a context that has not seen the generation prompt. | S6 · VERIFIED |
| RD-PMP-039 | Explaining why each rule matters makes the audit more effective, according to the checklist's author. | Rules without reasons are applied literally or ignored. | One short reason next to each rule. | Guide and anti-generic rules carry a one-line reason field. | S6 · VERIFIED |
| RD-PMP-040 | Write rules as clear imperatives with explicit valid and forbidden values. Example from Figma: "Do not use small text for anything except captions" beats "Use small text sparingly". Mark critical rules strongly. | Soft wording ("prefer", "sparingly") is treated as optional. | State the allowed set (for example the only valid button variants) and name what is forbidden. | Generated guides list allowed variants per component from `design-system.json`; prompts quote that list. | S4 · VERIFIED |
| RD-PMP-041 | Include CORRECT and WRONG examples and decision trees for choosing tokens and components. | Examples resolve ambiguity that prose cannot. | Two short examples per high-risk rule. | Add do/don't pairs to each `00_Guide` component card (15.5 already asks for usage do/don't examples). | S4 · VERIFIED |
| RD-PMP-042 | Progressive disclosure: many short files, an overview that routes to them, nothing that floods the context. Anthropic's frontend guidance fits in a prompt of about 400 tokens. | Long master prompts push page-specific content out of attention and raise leakage risk (RD-PMP-020). | Keep the master prompt short and stable; link guides instead of pasting them. | Set a size budget for the master prompt and page prompts in the builder (owner decides the number). | S4; S3 · VERIFIED |
| RD-PMP-043 | Prompt altitude: avoid both hard-coded detail (exact hex codes as aesthetic instruction) and vague guidance that assumes shared context. | Too low makes brittle, lifeless pages; too high returns to defaults. | Tokens are passed as system constraints. Aesthetic direction is given as concept, hierarchy and emphasis. | In 15.4 keep the token paste under "DESIGN SYSTEM" and keep the "QUALITY BAR" as direction, not pixel values. | S3 · VERIFIED |
| RD-PMP-044 | Content inventory with data shapes: field names, types, realistic values, limits and edge cases (longest name, zero, very large number, missing image). | Designs built on short perfect data break with real data. | Generate sample fixtures from the API contract and embed them in the prompt. | Builder derives section 4 of the page prompt from the Zod contracts named in `apiRefs`, including edge-case rows. | Own knowledge · UNVERIFIED |
| RD-PMP-045 | Ask for several variations of a screen instead of refining one in a straight line. | Linear refinement locks in the first idea. Variations cost usage (RD-PMP-002). | Three directions for key pages only; one for the rest. | Add `variations` to the catalog, defaulting by `priority` (owner question Q4). | S7 · VERIFIED |
| RD-PMP-046 | When a result is wrong, edit the earlier message or restart ("scrap this and try the elegant version") rather than stacking corrections. | Stacked corrections accumulate contradictions and drift. | Limit corrective rounds, then regenerate from the original page prompt. | Policy in FR-125: a fixed number of corrective prompts, then regeneration, then owner escalation (owner question Q10). | S7 · VERIFIED |
| RD-PMP-047 | Aesthetic direction covers four areas: distinctive typography; a cohesive theme with dominant colours and sharp accents; motion focused on a few high-impact moments (for example one staggered page load), CSS-first; backgrounds with atmosphere instead of flat fills. An audit should flag unmotivated animation. | These four areas are where generic output is most visible. | State each of the four per platform in the master prompt; state per page what animates and why. | Consistent with D-RD-025 (signature motion on key pages, micro-interactions elsewhere). Add "reason" to each motion entry in section 8. | S3; S6 · VERIFIED |
| RD-PMP-048 | State copy belongs in the prompt: the exact text for each empty, error and success state, with the recovery action. | Generators invent vague error text ("Something went wrong"). | Provide copy per state from the i18n catalog or a copy brief. | Section 7 of 15.6 already asks for "exact copy". Add a check that state text is not generic. | Own knowledge; AK 15.6 · UNVERIFIED |
| RD-PMP-049 | Acceptance criteria in the prompt should be machine-checkable. The accessibility study recommends making accessibility part of the completion criteria. | "Looks premium" cannot be tested; "zero contrast failures in four modes" can. | End each prompt with checks a script can run. | Rewrite the 15.6 acceptance line as a list that maps one-to-one to design QA checks. | S5 (principle); own derivation · PARTIALLY_VERIFIED |

### D. Grounding generation in the design system

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-050 | Point the tool at the user-interface package, not the repository root. Large codebases cause lag and noise. | The model extracts "brand signatures" from whatever it reads. A whole monorepo dilutes them. | Ship the design system as a small standalone bundle. | The signed AK Default release bundle (14.10) is the only thing any design tool reads. | S7 · VERIFIED |
| RD-PMP-051 | The tool's own check of output against the imported system is new and unproven. | Trusting the generator's self-check repeats the writer-equals-reviewer mistake. | Independent verification outside the tool. | Design QA (14.9) stays outside the generator, whatever the tool claims. | S1 · VERIFIED |
| RD-PMP-052 | Give the model a component catalog with alternate names, purpose and which guideline file to read, and one file per token type that explains philosophy, naming, usage and combined examples. | Models pick the wrong component when names are ambiguous ("modal" versus "dialog" versus "sheet"). | Catalog with synonyms and a selection decision tree. | Generate the catalog from `design/ak-default/design-system.json`; add an `aliases` field per component. | S4 · VERIFIED |
| RD-PMP-053 | A setup rule must tell the model to use the system's components and not the tool's defaults. | Every tool ships default components and falls back to them silently. | First rule of the master prompt; verified by the import smoke page (RD-PMP-010). | Add the sentence to 15.4 "DESIGN SYSTEM (non-negotiable)". | S4 · VERIFIED |
| RD-PMP-054 | Guidelines can be generated from the design-system package and existing documentation instead of being written by hand. | Hand-written guides drift from the system. | Generate, never hand-edit. | Already the rule in 14.6.1. No change. | S4; AK 14.6.1 · VERIFIED |
| RD-PMP-055 | The Design Tokens Community Group published its first stable specification (2025.10, 28 October 2025) and a Resolver Module. | A stable token format means tools can read the same file. | Keep tokens in the stable format; generate every other format from it. | FR-120 already reads the DTCG resolver. Confirm the resolver file validates against the 2025.10 module. | S31, S32 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-056 | Because contrast fails in every generated site (RD-PMP-023), the design system should make failing combinations impossible to choose. | Fixing contrast after generation costs function (RD-PMP-026). | Publish approved foreground/background token pairs; prompts allow only those pairs. | Add a pairs table to AK Default (per mode) and reference it in the master prompt and in design QA. | S5 (problem); remedy is own derivation · VERIFIED |
| RD-PMP-057 | Screenshots of approved pages are effective anchors for later pages. | Text describes rules; an image shows the result. | After the guides and the first pages are approved, attach them as references for the rest. | Production order (14.8): approved anchor pages become mandatory references for their family. | S6 · VERIFIED |
| RD-PMP-058 | One source, several grounding formats: HTML guides for people, a DESIGN.md-style file and a guidelines folder for tools, a skill for agents. | Each tool reads a different format. Maintaining them by hand guarantees drift. | Generate all formats from the token and component source in one release step. | Extend the AK Default release with a `grounding/` export set, each file stamped with the release tag. | Own derivation from S2, S4 · UNVERIFIED |

### E. Keeping many pages consistent

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-059 | Shells first: public layout, authentication layout, application shell, admin shell, mobile tab structure and desktop window chrome are designed and approved before any page. | A page generated before its shell invents its own header and navigation. | Shells are catalog entries with their own prompts; pages declare `dependsOn` a shell. | 16.2 lists shells at intake. Add `kind: shell` to the catalog and block page prompts until the shell is approved. | Own knowledge; AK 15.2, 16.2 · UNVERIFIED |
| RD-PMP-060 | Batch order: guides, shells, one anchor page per page family, critical journeys, remaining pages, system pages. Start a fresh session per batch. | Long sessions drift; parallel pages generated before anchors exist diverge. | Freeze anchors, then generate the family in parallel with the anchors attached. | Refine 14.8 with "anchor page per family" and "new session per section; master prompt re-sent". | Own knowledge; AK 14.8 · UNVERIFIED |
| RD-PMP-061 | Master prompt plus page delta: the page prompt contains only what differs from the platform rules. | Repeating platform rules in each page prompt creates contradictions when one copy changes. | Stable rules live once (persistent context where the tool has it). | The builder rejects page prompts that restate master-prompt rules; the last line "Follow all output rules from the Master Prompt" stays. | S16 (title only); AK 15.6 · PARTIALLY_VERIFIED |
| RD-PMP-062 | Cross-page drift check: compare the markup and computed styles of each shared component across all exports. | Human reviewers cannot see a 2-pixel radius difference across 100 pages. | Script: for each `data-ak-component` value, the set of computed style signatures must have one member per declared variant. | Add the check to `ak design:ingest`; list drifting pages in the refreshed page map. | Own derivation · UNVERIFIED |
| RD-PMP-063 | Navigation labels, routes and breadcrumbs should be injected from the catalog, not written by the model. | Generated pages rename menu items and invent links to pages that do not exist. | Pass the exact navigation tree as data in the shell prompt; check every link target against the catalog. | Link check in design QA: every `href` resolves to a catalog `file` or is marked external. | Own knowledge · UNVERIFIED |
| RD-PMP-064 | Provenance: store the prompt hash, design-system release tag, tool name and tool version with every export. | When the tool changes (RD-PMP-003) nobody can tell why two pages differ. | Record provenance in the manifest at intake. | Extend `manifest.json` (14.1.1) with `promptSha256`, `dsRelease`, `generator`, `generatorVersion`. | Own derivation from RD-PMP-003 · UNVERIFIED |

### F. Sitemap, information architecture and inventory completeness

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-065 | A sitemap is an information-architecture artifact; the structure of content is decided before navigation design. | A page list copied from menus misses pages that have no menu entry. | Build the structure from content and tasks, then derive navigation. | 15.8 already states "inventory is not limited to navigation links". Keep. | S33 (title only) · PARTIALLY_VERIFIED |
| RD-PMP-066 | Labels and grouping can be validated cheaply with card sorting and tree testing before any page is designed. | A wrong label hierarchy is the most expensive design defect to fix after build. | A short tree test (a handful of tasks against a text-only tree) for products with deep navigation. | Optional step before `PAGE-MAP` for projects that meet a depth trigger (owner question Q12). | S33, S34 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-067 | Object-first inventory: for each domain entity list the surfaces it needs: list, detail, create, edit, delete confirmation, bulk action, import/export, history. | Pages derived only from journeys miss maintenance surfaces. | Generate a candidate matrix (entity × action) from the data model and mark each cell page, overlay, or not needed with a reason. | The builder creates candidates from `dataRefs` after `DATA_FROZEN`; the catalog validator requires a decision per cell. | Own knowledge (object-oriented UX method) · UNVERIFIED |
| RD-PMP-068 | Two coverage matrices beyond journeys: role × page (every role has an entry point and a forbidden state where gated) and API operation × page (every operation is used by a page or marked headless). | Unused operations and unreachable pages are found late. | Automated coverage report in the gate. | Extend the `PAGE-MAP` gate from "100% of PRD journeys/FR UI requirements" to include role and API coverage. | Own derivation; AK gate table · UNVERIFIED |
| RD-PMP-069 | Authentication family is larger than login and register: verify, forgot, reset, multi-factor setup and challenge, recovery codes, invitation accept, session expired, account locked, single-sign-on error, active sessions, account deletion. | These are the pages most often missing at launch and the ones users see when something goes wrong. | A fixed checklist per enabled authentication feature. | 15.8 lists the basics. Generate the full list from the enabled kernel auth features. | Own knowledge; AK 15.8 · UNVERIFIED |
| RD-PMP-070 | Legal and preference surfaces: privacy, terms, cookie consent banner and preferences, accessibility statement, data export and deletion request, unsubscribe and notification preferences. | Missing legal pages block launch and store review. | Derive the list from the enabled market profiles. | D-RD-029a already puts legal pages per market profile in go-to-market scope; make them catalog entries with owners for the text. | Own knowledge; AK D-RD-029a · UNVERIFIED |
| RD-PMP-071 | Emails and notifications are designed surfaces: welcome, verify, reset, invite, receipt, failed payment, security alert, digest; push, SMS and in-app templates. Email HTML has its own constraints. | Emails are the first branded thing many users see and are usually designed last, by nobody. | Treat messages as a platform with its own master prompt and an event × channel × role matrix; each template names its deep-link target. | 14.8 mentions "Email/notification templates (if in catalog)". Add a `messages` platform to the catalog schema and a tab in the page map (owner question Q9). | S35, S36 (titles only); AK 14.8 · PARTIALLY_VERIFIED |
| RD-PMP-072 | Non-page surfaces: dialogs, drawers, command palette, toasts, onboarding tours; social share images, favicon and app icons, splash screen, store screenshots; invoice and report documents; print views. | None appears in a sitemap, and all are visible to users or clients. | Add a surface type to each catalog entry. | Add `kind` to the catalog: page, shell, overlay, message, document, asset. | Own knowledge · UNVERIFIED |
| RD-PMP-073 | Empty states differ: first use, cleared by the user, no search results, error, no permission. Each needs different copy and a different action. | One generic "No data" state wastes the best onboarding moment. | Declare which empty type applies and its call to action. | 15.9 separates `empty` and `no-results`. Add `first-use` as a declared state for list pages. | S29, S30 (titles only); AK 15.9 · PARTIALLY_VERIFIED |

### G. Platform differences

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-074 | The owner names five platforms: public website, web app, admin dashboard, mobile app, desktop app. The specification has three tabs (Web, APP, Admin); an authenticated customer web app lives inside Web, and desktop has a page family (15.8) but no tab or master prompt. | A public marketing site and an authenticated app have opposite goals (persuasion and search versus task speed). One master prompt for both produces compromises. | Platform profiles enabled per project, each with its own master prompt and shell. | Decide whether to split Web into Site and App and add Desktop and Messages as optional profiles (owner question Q1). D-RD-024 would need a change request. | AK 15.3, 15.8, D-RD-024 · VERIFIED (local) |
| RD-PMP-075 | Mobile conventions moved in 2025: Apple introduced a new software design ("Liquid Glass") in June 2025 with adoption guidance; Google's current Material direction was not verified here. Touch-target minimums differ by platform. | Generators produce "a web page in a phone frame": wrong navigation model, no safe areas, small targets. | Master prompt states the navigation model, safe areas, system gestures, sheet behaviour and minimum target size per operating system. | Extend the APP rules in 15.4 with operating-system-specific navigation and a target-size rule; verify current guideline values at project start. | S37, S38 (titles only) · PARTIALLY_VERIFIED |
| RD-PMP-076 | An HTML mock-up is only a proxy for a native app. Heavy blur, complex CSS layout and hover effects do not transfer to React Native. | A design approved by the client cannot be built as shown, which reopens approval. | Restrict mobile mock-ups to a subset that the native stack can reproduce; annotate gestures and haptics as notes. | Add a "native-reproducible subset" rule to the APP master prompt and a design-intake check (owner question Q8). | Own knowledge · UNVERIFIED |
| RD-PMP-077 | Desktop apps must feel native: menu bar, keyboard shortcuts, window chrome, context menus, drag and drop, multi-window, tray, system fonts. Practitioner guides exist for Electron and Tauri. Desktop inventory adds first run, updater states, licence, preferences, crash recovery and file associations. | A web layout in a window reads as a wrapped website and loses the reason for a desktop app. | Desktop master prompt with per-operating-system chrome, a shortcut table and menu structure as data. | The Desktop pack is `PLANNED`. When built, add a Desktop platform profile and extend the 15.8 desktop family with the inventory above. | S39, S40, S41, S42 (titles only); AK 15.8 · PARTIALLY_VERIFIED |
| RD-PMP-078 | Admin dashboards from generators default to a row of metric cards and decorative charts with invented numbers. Real admin work is tables: sort, filter, bulk actions, column settings, density, keyboard. | The dashboard looks impressive in review and is useless in operation. | Every chart and metric names its query; table pages declare their operations; no decorative charts. | Admin master prompt: "no chart without a `dataRef`"; table pages list the operations to design. Use the existing chart and table review skills in QA. | Own knowledge · UNVERIFIED |
| RD-PMP-079 | Theme modes: generators create dark mode by inverting colours, which breaks contrast and elevation. | Every mode multiplies the contrast problem (RD-PMP-023). | Modes come from tokens only; test each mode separately. | Four modes already exist in AK Default; run the full accessibility audit per mode, not once. | S5 (problem); own derivation · PARTIALLY_VERIFIED |

### H. Page-map artifact and client preview

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · confidence |
|---|---|---|---|---|---|
| RD-PMP-080 | The owner wants a plain static folder that can be uploaded anywhere for client approval. That requires: relative paths only, no external requests (fonts, scripts, analytics), a journey-ordered index without prompts or internal IDs, a `noindex` rule, and password protection. Owner review load must also be tiered, because nobody can review every page of a large catalog with equal care. | Generated HTML often loads fonts and scripts from third-party hosts, which leaks client previews and breaks offline. Prompts are internal know-how and should not reach the client. | Two outputs from one catalog: the internal prompt map and a client index. Scan exports for external URLs. Owner approves guides, shells, anchors and key pages; the rest pass on automated QA plus sampling. | Add `ak design:bundle` producing `preview/` (static, self-contained) and a check for zero external requests. D-RD-028 (password-protected preview plus PDF) stays. See owner questions Q5 and Q11. | Own derivation; AK D-RD-028 · UNVERIFIED |

**Item count: 80.**

---

## 2. Top 10 takeaways for AK-Core

1. Part 15 already covers most of what a strong page prompt needs. The gaps are verification and coverage, not the template.
2. Contrast failed in 90 of 90 agent-built sites: prevent it with approved token pairs and test all four modes on every page.
3. Add the "smell" checks that survive a recolour: context leakage, fake status badges, card nesting, emoji navigation, filler copy.
4. Bans age within months; every master prompt needs positive anchors (concept, reference images, domain reference).
5. Generation and audit must be separate passes in separate contexts; the generator's self-check is not evidence.
6. The catalog is missing surface kinds: shells, overlays, messages (email, push), documents and assets, plus a desktop and a web-app profile.
7. Derive inventory from three matrices, not only journeys: entity × action, role × page, API operation × page.
8. Keep prompts tool-neutral with a dated adapter per tool; tool facts changed three times in 2026.
9. Fix one defect per corrective prompt and re-run the whole QA; broad "make it accessible" fixes cost up to 19 points of function.
10. Ship two outputs from one catalog: the internal prompt map and a self-contained client preview folder with zero external requests.

---

## 3. Owner questions

Recommended option first in every question.

**Q1. Which platforms does the page map carry?**
- A (recommended): Six optional profiles enabled per project: Public Site, Web App, Admin, Mobile, Desktop, Messages. Reason: a marketing site and an authenticated app need different master prompts, and messages and desktop are otherwise never designed.
- B: Keep three (Web, APP, Admin) as decided in D-RD-024; web app stays inside Web, desktop waits for the Desktop pack.
- C: Four: add Desktop only.

**Q2. How tool-specific are the prompts?**
- A (recommended): One tool-neutral prompt core plus dated adapters for Claude Code and Claude artifacts only. Reason: least maintenance while protecting against tool changes.
- B: Adapters also for Stitch, v0 and Figma Make.
- C: Prompts written for one tool only.

**Q3. Does AK Default export a DESIGN.md and a guidelines folder?**
- A (recommended): Yes, generated at every release, pinned to a specification commit, marked as downstream copies. Reason: cheap to generate and opens every DESIGN.md-aware tool for exploration.
- B: Wait until the specification leaves draft.
- C: No; HTML guides only.

**Q4. How many design directions per page?**
- A (recommended): Three for key pages (home, landing, onboarding), one for all others. Reason: variation where the client decides the look, low usage elsewhere.
- B: Two for every page.
- C: One everywhere.

**Q5. What does the owner personally approve?**
- A (recommended): Guides, shells, one anchor page per family and all key pages; other pages pass on automated QA plus independent review, with a 20% owner sample. Reason: keeps the owner on the decisions that set the look.
- B: Every page.
- C: Key pages only, no sampling.

**Q6. What data appears in designs shown to a client?**
- A (recommended): Realistic sample data generated from the API contracts, marked as sample in the preview toolbar; never invented testimonials, logos, awards or metrics. Reason: honest previews without waiting for client content.
- B: Invented social proof allowed when marked as placeholder.
- C: Real client content only (design waits for content).

**Q7. Mobile design stance?**
- A (recommended): One brand-led design with navigation and system components adapted per operating system. Reason: one design effort while respecting the conventions users notice most.
- B: Separate designs for iOS and Android.
- C: Identical design on both.

**Q8. How are mobile screens designed?**
- A (recommended): HTML mock-ups restricted to a native-reproducible subset, with device screenshots as final fidelity evidence. Reason: keeps one page-map workflow and avoids approving what cannot be built.
- B: Free HTML mock-ups, differences reconciled at build.
- C: No HTML; design directly in the Expo component gallery.

**Q9. Emails and notifications?**
- A (recommended): A Messages profile in the catalog, designed in the design track with its own master prompt. Reason: they are client-visible and brand-critical.
- B: Designed later during frontend build.
- C: Kernel default templates with brand tokens only, no per-project design.

**Q10. Limit on corrective rounds per page?**
- A (recommended): Two corrective prompts, then regenerate from the page prompt, then escalate to the owner. Reason: stacked corrections drift and burn usage.
- B: One, then escalate.
- C: No limit until the score passes.

**Q11. What does the client see?**
- A (recommended): A journey-ordered static preview without prompts or internal IDs, password-protected, plus a PDF snapshot. Reason: protects internal know-how and matches D-RD-028.
- B: The full page map including prompts.
- C: PDF only.

**Q12. Navigation validation before design?**
- A (recommended): A short tree test only when navigation has more than two levels or more than one audience. Reason: cheap insurance where the risk is real.
- B: Always.
- C: Never; owner judgement.

**Q13. Accessibility bar for design exports?**
- A (recommended): Zero automated failures in all four modes on every page, plus a manual keyboard and screen-reader pass on key journeys. Reason: automation catches the frequent defects, the manual pass catches what tools cannot judge.
- B: Automated checks only.
- C: Manual pass on every page.

**Q14. Desktop design stance (when the Desktop pack is used)?**
- A (recommended): One layout with window chrome, menus and shortcuts specific to each operating system. Reason: native feel at the points users notice, one design effort.
- B: Separate macOS and Windows designs.
- C: Web-style interface in a window.

---

## 4. Source list

Opened and read (VERIFIED basis):

- S1 — VentureBeat, "Anthropic ships major Claude Design overhaul…", 2026-06-17: <https://venturebeat.com/ai/anthropic-ships-major-claude-design-overhaul-with-design-system-imports-code-round-trips-and-a-fix-for-its-token-burning-problem/>
- S2 — Google blog, Stitch and DESIGN.md, 2026-04-21: <https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/>
- S3 — Anthropic, "Improving frontend design through Skills", 2025-11-12: <https://claude.com/blog/improving-frontend-design-through-skills>
- S4 — Figma Help, "Write design system guidelines for Make kits", undated: <https://help.figma.com/hc/en-us/articles/43602393097239-Write-design-system-guidelines-for-Make-kits>
- S5 — arXiv 2611.29822, "Can Vibe Coding Produce Accessible Websites: An Empirical Study on LLM Coding Agents and Skills", 2026: <https://arxiv.org/pdf/2611.29822>
- S6 — "LLM UI smells" two-step audit article, 2026-12-12: <https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html>
- S7 — Muzli, "Claude Design, One Week In: Hacks, Best Practices & Tips From Real-World Use", 2026-04-27: <https://muz.li/blog/claude-design-one-week-in-hacks-best-practices-tips-from-real-world-use/>
- AK — local specification: `AK-CORE.md` Parts 14–16; `AK-CORE-SRS.md` FR-120 to FR-125; `docs/research/AK-CORE-RD.md` 11.2 and decision table.

Found by search, title and URL only (PARTIALLY_VERIFIED basis):

- S8 — DESIGN.md repository (linked from S2, not opened): <https://github.com/google-labs-code/design.md>
- S9 — The Decoder on DESIGN.md: <https://the-decoder.com/googles-open-source-design-md-gives-ai-agents-a-prompt-ready-blueprint-for-brand-consistent-design/>
- S10 — v0 docs, Design systems: <https://v0.app/docs/design-systems>
- S11 — v0 docs, Design systems (legacy): <https://v0.app/docs/design-systems-legacy>
- S12 — Vercel blog, AI-powered prototyping with design systems: <https://vercel.com/blog/ai-powered-prototyping-with-design-systems>
- S13 — Vercel template, shadcn/ui registry starter: <https://vercel.com/templates/next.js/shadcn-ui-registry-starter>
- S14 — Figma forum, "Make kit: no components were extracted from this library": <https://forum.figma.com/report-a-problem-6/make-kit-no-components-were-extracted-from-this-library-54140/index2.html>
- S15 — Figma forum, "Figma Make: better connection with my company's design system": <https://forum.figma.com/suggest-a-feature-11/figma-make-better-connection-with-my-company-s-design-system-51451>
- S16 — Lovable docs, Knowledge: <https://docs.lovable.dev/features/knowledge>
- S17 — Lovable docs, Prompting: <https://docs.lovable.dev/prompting/prompting-one>
- S18 — Google AI developer forum, "Stitch is becoming almost unusable for real design work": <https://discuss.ai.google.dev/t/stitch-is-becoming-almost-unusable-for-real-design-work/170296>
- S19 — DEV Community, "Google Stitch 2.0: senior-level UI in seconds, but editing still breaks": <https://dev.to/vikas_sahani_3a7e2706846c/google-stitch-20-senior-level-ui-in-seconds-but-editing-still-breaks-41j>
- S20 — LogRocket, Google Stitch hands-on review: <https://blog.logrocket.com/ux-design/google-stitch-hands-on-review/>
- S21 — Nielsen Norman Group, AI design tools not ready: <https://www.nngroup.com/articles/ai-design-tools-not-ready/>
- S22 — Nielsen Norman Group, AI design tools update 2: <https://www.nngroup.com/articles/ai-design-tools-update-2/>
- S23 — Nielsen Norman Group, AI prototyping: <https://nngroup.com/articles/ai-prototyping/>
- S24 — Magic Patterns blog, Claude Design vs Magic Patterns: <https://magicpatterns.com/blog/claude-design-vs-magic-patterns>
- S25 — Subframe, AI tools for product designers: <https://www.subframe.com/tips/ai-tools-for-product-designers>
- S26 — Bolt blog, Design in Stitch, build in Bolt: <https://bolt.new/blog/design-in-stitch-build-in-bolt>
- S27 — DEV Community, "Why every AI-built website looks the same: blame Tailwind's indigo-500": <https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p>
- S28 — UX Collective, "AI design isn't ugly, it's fluent, and that's the problem": <https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c>
- S29 — UX Collective, "Designing for different states in the UI" (older source): <https://uxdesign.cc/designing-for-different-ui-states-87d60130f85f>
- S30 — O'Reilly, "Mechanics of interface design" (older source): <https://www.oreilly.com/learning/mechanics-interface-design>
- S31 — W3C Design Tokens Community Group, first stable version, 2025-10-28: <https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/>
- S32 — Design Tokens Resolver Module 2025.10: <https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/>
- S33 — Nielsen Norman Group, Information architecture sitemaps: <https://www.nngroup.com/articles/information-architecture-sitemaps/>
- S34 — Nielsen Norman Group, IA study guide: <https://www.nngroup.com/articles/ia-study-guide/>
- S35 — Buttondown, "All the emails you need to send": <https://buttondown.com/blog/all-the-emails-you-need-to-send>
- S36 — Loops, Transactional email best practices: <https://loops.so/resources/transactional-email-best-practices>
- S37 — Apple Newsroom, new software design, June 2025: <https://apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design>
- S38 — Apple Developer, Adopting Liquid Glass: <https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass.md>
- S39 — DEV Community, "Making Electron apps feel native on Mac": <https://dev.to/vadimdemedes/making-electron-apps-feel-native-on-mac-52e8>
- S40 — Evil Martians, "How to make absolutely any app look like a macOS app": <https://evilmartians.com/chronicles/how-to-make-absolutely-any-app-look-like-a-macos-app>
- S41 — ToDesktop, Designing desktop apps: cross-platform UX: <https://www.todesktop.com/blog/posts/designing-desktop-apps-cross-platform-ux>
- S42 — DEV Community, "8 tips for creating a native look and feel in Tauri applications": <https://dev.to/akr/8-tips-for-creating-a-native-look-and-feel-in-tauri-applications-3loe>

Seen in results, not used for any claim (for follow-up): Claude Design help article <https://support.claude.com/en/articles/14604416-get-started-with-claude-design>; Anthropic cookbook on frontend aesthetics <https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics>; arXiv 2503.15885 "Human or LLM? A Comparative Study on Accessible Code Generation Capability" <https://arxiv.org/pdf/2503.15885>.
