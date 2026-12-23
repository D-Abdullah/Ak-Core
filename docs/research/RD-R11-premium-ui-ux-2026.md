# RD-R11 — Premium UI and unmatched UX in 2026, in measurable terms

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-UXD-###`
- **Scope:** What separates premium digital products from average ones, expressed as things that can be measured, scored or checked by a machine. Covers visual craft, motion, perceived performance, UX methods and metrics, patterns (onboarding, forms, tables, navigation, search, states), dark mode, RTL and localisation, accessibility, mobile and dashboard specifics, automation of design quality, durable trends versus fads, and common shipped mistakes. Out of scope: product features (round 1, R2), AI-agent-in-product design (another round-2 agent), backend and architecture.
- **Method:** 18 web searches and 8 page fetches (the full budget), plus 4 Context7 documentation calls (Angular and Playwright official docs). The spec was grepped for keywords to judge existing coverage (`AK-CORE.md` 14.3, 14.9, 15.9, 16.3, 16.4); no spec file was read in full.
- **Size:** 90 items (`RD-UXD-001` to `RD-UXD-090`): 28 VERIFIED, 22 PARTIALLY_VERIFIED, 40 UNVERIFIED; 14 owner questions.
- **Confidence labels:** `VERIFIED` = the source was opened and supports the claim. `PARTIALLY_VERIFIED` = the source was found by search and its title or date supports the topic, but the body was not opened; numbers in such items come from the author's memory and must be re-checked before they are quoted to a client. `UNVERIFIED` = practitioner knowledge, no source opened; references are named without a URL so that no URL is invented.
- **Limitations (honest):**
  - The search tool returned titles and URLs only, with no text snippets. Every `PARTIALLY_VERIFIED` item therefore rests on a title, not on a read page.
  - Not verified: Firefox status for cross-document view transitions and scroll-driven animations; Apple HIG and Material guideline pages (not opened); the exact figures from NN/g, Baymard, MeasuringU and the first-click study; Android 16 behaviour details; the developer-award criteria of Awwwards (the page links to a separate document that was not opened).
  - The Google research page on expressive design shows no publication date.
  - "AK-Core implication" lines are the author's proposals, not findings. Where the spec already covers a point, the item says so and names only the gap.

## How to read the AK-Core baseline

The spec already contains a strong base: a 100-point design scorecard with pass ≥ 85 and blocker override (14.9), an anti-generic policy (14.3), a 16-state page vocabulary (15.9), four theme modes, token-only styling with a CI contrast check, performance budgets (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1), a motion stack (GSAP + ScrollTrigger, Lenis, View Transitions, Three.js, Lottie/Rive) and fidelity QA by visual regression (16.3, 16.4). This catalog therefore concentrates on four gaps the grep found: (1) the scorecard criteria have no observable anchors, (2) there is no user-facing UX measurement (no usability test, heuristic evaluation, SUS/SEQ, first-click or task-success target), (3) the motion stack predates native scroll-driven animations and cross-document view transitions, and (4) INP is treated as a lab budget although it is a field metric.

---

# Catalog

## A. Turning "premium" into a score

### RD-UXD-001 — "Premium" without weights is opinion
- **Problem:** Teams call a design premium without stating which qualities count and how much.
- **Why it matters:** The best-known web award scores four named criteria with fixed weights: Design 40 %, Usability 30 %, Creativity 20 %, Content 10 %. Honorable Mention needs a jury score of 6.5 or more; the Developer Award goes to Site-of-the-Day winners scored above 7 by a developer jury.
- **Remedy:** Keep a weighted rubric and publish it to the client before design starts, so approval is against criteria and not against taste.
- **AK-Core implication:** Keep the 14.9 scorecard; add a one-page client-facing version in the proposal and map each AK criterion to the four award criteria so the owner can say "this would score ≥ 6.5-equivalent".
- **Source:** https://awwwards.com/about-evaluation (undated, opened 2026-12-18) — **VERIFIED**

### RD-UXD-002 — One reviewer is noise; juries trim outliers
- **Problem:** A single reviewer (human or model) gives an unstable design score.
- **Why it matters:** The award jury sends each site to at least 18 jurors and automatically removes the 3 scores furthest from the average. The mechanism exists because individual scores vary widely.
- **Remedy:** Score with several independent reviewers and use a trimmed mean or median; record disagreement larger than a set gap as a finding in itself.
- **AK-Core implication:** Run the scorecard with at least 3 independent scorers in fresh contexts (for example `ds-design-auditor`, Codex, and a second Claude subagent with no generation history); report median and spread; a spread above 10 points triggers owner review.
- **Source:** https://awwwards.com/about-evaluation — **VERIFIED** for the jury mechanism; the 3-scorer proposal is the author's inference.

### RD-UXD-003 — Rubric criteria need observable anchors
- **Problem:** A criterion such as "Composition & hierarchy 12" lets the scorer give 10 or 6 for the same page.
- **Why it matters:** Unanchored rubrics drift upwards when the generator and the scorer share a model family; the page passes at 86 and still looks average.
- **Remedy:** Give each criterion 3 to 5 yes/no or countable checks (for example: one primary action per viewport; at most 4 text sizes visible; all spacing values on the scale; squint test names the same first focal point for 3 reviewers). Score = share of checks passed × weight. Separate machine checks from judgement checks.
- **AK-Core implication:** Add an anchors table to `design/ak-default/qa/` and make `DESIGN-QA` output per-check evidence, not only a number.
- **Source:** none opened — practitioner knowledge (rubric design; evaluator effect in usability studies). — **UNVERIFIED**

### RD-UXD-004 — Apple's six lenses cover what web awards miss
- **Problem:** Web-award criteria underweight inclusivity, platform fit and delight.
- **Why it matters:** The 2026 Apple Design Awards (announced 2 June 2026, 12 winners) use six categories: Delight and Fun, Inclusivity, Innovation, Interaction, Social Impact, Visuals and Graphics. "Interaction" is defined as intuitive interfaces and effortless controls suited to the platform; "Visuals and Graphics" as beautiful imagery, skilfully drawn interfaces and polished animation with a unique, cohesive theme.
- **Remedy:** Use the six categories as a second lens for mobile and desktop apps, especially "suited to their platform" and "unique, cohesive theme".
- **AK-Core implication:** For `APP` and desktop page families add two scorecard checks: platform conventions respected per OS, and one cohesive visual theme carried through every screen including system pages.
- **Source:** https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/ (2026-06-02) — **VERIFIED**

### RD-UXD-005 — Real content is part of the design score
- **Problem:** Prototypes are approved with placeholder text and stock pictures; the real content arrives later and breaks the layout and the tone.
- **Why it matters:** Content is a scored criterion in the award rubric (10 %), and a design approved on fiction is re-opened after approval.
- **Remedy:** Write real or realistic copy before layout; test longest and shortest realistic strings in both languages.
- **AK-Core implication:** The spec already demands realistic Arabic and English seed data (11.3). Add a blocker: any `lorem`, "Title here" or stock-watermark string in an export fails Design QA.
- **Source:** https://awwwards.com/about-evaluation for the criterion — **PARTIALLY_VERIFIED** (the weight is verified; the consequence is practitioner knowledge).

### RD-UXD-006 — Other juries score structure and function, not only looks
- **Problem:** Looking only at visual awards biases a team towards showpiece sites.
- **Why it matters:** The Webby Awards publish judging criteria that, from memory, include content, structure and navigation, visual design, functionality, interactivity and overall experience; only one of six is visual.
- **Remedy:** For products (not campaign sites) weight usability and function at least as high as visual design.
- **AK-Core implication:** Keep two scorecard profiles: `public-brand` (visual and creativity heavier) and `product` (usability, states and data handling heavier). The current single profile gives art direction 14 points on an admin table page, which is too much.
- **Source:** https://www.webbyawards.com/judging-criteria/ (found by search, not opened) — **PARTIALLY_VERIFIED**

## B. Visual craft

### RD-UXD-007 — Type scale discipline
- **Problem:** Average products show 7 to 12 font sizes and 4 weights on one screen.
- **Why it matters:** Hierarchy collapses; the screen looks "busy" even when the layout is sound.
- **Remedy:** One modular scale (6 to 8 steps), at most 2 families and 3 weights per product, body text ≥ 16 px on web, line length 45 to 75 characters for Latin text, heading line-height tighter than body.
- **AK-Core implication:** Lint exports and Angular styles: count distinct computed `font-size` and `font-weight` values per page; fail above the scale; measure line length in `ch` on text blocks.
- **Source:** none opened — typographic practice (Bringhurst line-length rule; common design-system scales). — **UNVERIFIED**

### RD-UXD-008 — Fluid type must still zoom
- **Problem:** `font-size` set in viewport units only (or `clamp()` with a pure `vw` middle value) does not grow when the user zooms.
- **Why it matters:** It fails WCAG 1.4.4 (resize text to 200 %) while looking modern.
- **Remedy:** Combine `rem` and viewport units inside `clamp()`; test at 200 % zoom and at 320 px reflow.
- **AK-Core implication:** Add a Playwright check: zoom to 200 %, assert computed body size grows and no horizontal scroll appears. The 320 px reflow check already exists (14.9).
- **Source:** none opened — WCAG 2.2 SC 1.4.4 and 1.4.10. — **UNVERIFIED**

### RD-UXD-009 — Numbers need tabular figures
- **Problem:** Proportional digits make columns of numbers jitter and misalign in tables, timers and KPI tiles.
- **Why it matters:** Misaligned decimals slow comparison, which is the main task in a data table.
- **Remedy:** `font-variant-numeric: tabular-nums` (and `lining-nums`) on tables, KPIs, prices and counters; right-align numeric columns (start-align in a way that keeps decimals aligned in RTL as well).
- **AK-Core implication:** The grep found no mention of tabular numerals in the spec. Add a `numeric` text style token and apply it by default in the table and stat components.
- **Source:** none opened — CSS Fonts specification feature; data-table practice. — **UNVERIFIED**

### RD-UXD-010 — Arabic type is not Latin type mirrored
- **Problem:** Arabic text is set with Latin rules: tight line-height, letter-spacing, uppercase styles, italics, and a font that looks smaller than its Latin partner at the same size.
- **Why it matters:** Letter-spacing breaks joined letters; tight leading clips diacritics; the page looks cheap to native readers even when the layout is mirrored correctly.
- **Remedy:** Per-script type tokens: larger line-height for Arabic, zero letter-spacing, no uppercase or italic transforms, optical size matching between the Arabic and Latin families, bold used sparingly.
- **AK-Core implication:** Add script-specific typography tokens (`type.ar.*`, `type.latn.*`) and a lint that rejects `letter-spacing` and `text-transform: uppercase` under `:lang(ar)`.
- **Source:** https://design.workday.com/globalization/rtl-and-bidi ; https://doc.wikimedia.org/codex/main/style-guide/bidirectionality.html (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-011 — Spacing rhythm
- **Problem:** Arbitrary margins (13 px, 22 px, 37 px) and equal spacing inside and between groups.
- **Why it matters:** Grouping is read from proximity; equal spacing removes structure. Irregular spacing is the most frequent visible difference between a template and a crafted page.
- **Remedy:** A 4/8-based spacing scale; space inside a group smaller than space between groups; consistent container widths and gutters.
- **AK-Core implication:** Token compliance already bans raw values (14.9). Add a check on the ratio: sibling gap inside a component must be smaller than the gap around it.
- **Source:** none opened — Gestalt proximity principle; common 8-point grid practice. — **UNVERIFIED**

### RD-UXD-012 — Perceptually uniform colour ramps
- **Problem:** Palettes built in HSL have uneven lightness steps; the same step number has different contrast in different hues.
- **Why it matters:** Semantic colours (success, warning, danger) end up with inconsistent contrast, and dark mode needs hand fixes.
- **Remedy:** Build ramps in OKLCH (or another perceptual space), fix lightness per step across hues, export sRGB fallbacks.
- **AK-Core implication:** Generate the brand layer ramps from brand seeds with a perceptual algorithm and store both the OKLCH source and the fallback in the DTCG tokens.
- **Source:** none opened — CSS Color 4 `oklch()`; design-system practice. — **UNVERIFIED**

### RD-UXD-013 — Low contrast is the most common defect on the web
- **Problem:** Light grey text, text on tinted cards, placeholder-as-label, disabled-looking active controls.
- **Why it matters:** In February 2026, 83.9 % of the top one million home pages had low-contrast text, up from 79.1 % in 2025; it is the number-one detected failure.
- **Remedy:** 4.5:1 for body text and 3:1 for large text and UI components in every mode and every state (hover, focus, disabled label where it conveys information, placeholder, error).
- **AK-Core implication:** The token-pair contrast check exists (14.4). Extend it from token pairs to rendered pages (axe per state and mode is already required) and add state pairs (placeholder, helper, link-on-surface) to the token matrix.
- **Source:** https://webaim.org/projects/million/ (updated 2026-03-30) — **VERIFIED**

### RD-UXD-014 — Elevation without mud
- **Problem:** Heavy single shadows, shadows in dark mode, and borders plus shadows plus tints on the same card.
- **Why it matters:** Depth cues become noise; dark mode loses layering because shadows are invisible on dark surfaces.
- **Remedy:** Use one elevation system: hairline border first, then soft layered shadows for floating layers; in dark mode express elevation with lighter surface tones, not darker shadows.
- **AK-Core implication:** Elevation tokens per mode; lint that a component uses at most one elevation token and that dark mode maps elevation to surface tone.
- **Source:** none opened — Material Design dark-theme elevation guidance, from memory. — **UNVERIFIED**

### RD-UXD-015 — Translucent "glass" over live content fails legibility
- **Problem:** Text and controls placed on translucent layers over photos or scrolling text.
- **Why it matters:** The NN/g review of iOS 26 found text over images with too little contrast, text overlapping text until it is illegible, and pale floating search bars that users miss.
- **Remedy:** Allow translucency only on chrome, never under body text; guarantee contrast against the worst-case background with a scrim or solid fallback; honour `prefers-reduced-transparency` and `prefers-contrast`.
- **AK-Core implication:** Add a Design QA test that screenshots every translucent surface over a high-contrast test pattern and a busy photo and runs a contrast check; the anti-generic policy already rejects blur that harms legibility. Use the same pixel-sampling test (text box → background pixels behind it → worst-case ratio, per mode) for any text over images or gradients, which automated accessibility tools usually leave as "needs review"; require a scrim token when the result is below the limit. `contrast-color()` is only an Interop 2026 focus area and cannot be relied on in production yet.
- **Source:** https://nngroup.com/articles/liquid-glass (2025-10-10) — **VERIFIED** for the findings. The `contrast-color()` status is from https://webkit.org/?p=17818 (opened); the pixel-sampling test and the tool limitation are practitioner knowledge.

### RD-UXD-016 — Controls that float, hide and move
- **Problem:** Floating bars cover content; controls appear, collapse or change place depending on context; back buttons lose their labels.
- **Why it matters:** The same review lists obscured content, unpredictable controls that hurt learnability, relocated search that breaks habits, and unlabeled back buttons that make users guess the destination.
- **Remedy:** Keep primary navigation in a fixed, predictable place; label back targets; put only non-essential actions in overflow menus.
- **AK-Core implication:** Scorecard blocker for product pages: navigation position and labels identical across all pages of a platform; any auto-hiding control needs an ADR.
- **Source:** https://nngroup.com/articles/liquid-glass (2025-10-10) — **VERIFIED**

### RD-UXD-017 — One icon family, and every icon button has a name
- **Problem:** Mixed icon sets, inconsistent stroke weights, and icon-only buttons with no accessible name.
- **Why it matters:** 30.6 % of home pages have empty buttons and 46.3 % have empty links. Mixed icon styles are an instant "template" signal.
- **Remedy:** One icon family with fixed grid, stroke and corner rules; `aria-label` plus tooltip on every icon-only control; text labels on primary navigation.
- **AK-Core implication:** Lint: icons only from the AK icon set; component API makes `label` a required input of the icon button.
- **Source:** https://webaim.org/projects/million/ (2026-03-30) — **VERIFIED** for the figures.

### RD-UXD-018 — Emphasis on the key action is measurable
- **Problem:** The primary action looks like every other control.
- **Why it matters:** Google reports 46 studies with more than 18,000 participants: in expressive designs users spotted key UI elements up to four times faster, older users (45+) matched younger users in fixation time, and preference reached 87 % among 18 to 24 year olds. The tactics are colour, shape, size, motion and containment.
- **Remedy:** Make exactly one action per view the visual winner through size, colour, shape and containment; verify with a 5-second or first-click test.
- **AK-Core implication:** Anchor check: one `primary` button per viewport; a first-click test on each key page of the prototype (see RD-UXD-052).
- **Source:** https://design.google/library/expressive-material-design-google-research (undated page) — **VERIFIED**

### RD-UXD-019 — Expressiveness has a ceiling
- **Problem:** Teams copy the bold style everywhere.
- **Why it matters:** The same research reports that removing text labels from actions lowered usability, that a novel playlist layout looked modern but scored worse, that a strong minority preferred calmer versions, and that the style is not one-size-fits-all (a banking interface is named as a poor fit).
- **Remedy:** Decide an expressiveness level per product type at brand intake and never trade labels or familiar patterns for style.
- **AK-Core implication:** Add an `expressiveness: calm | balanced | expressive` field to the brand intake (14.2) that drives radius, colour saturation, motion amplitude and type contrast presets.
- **Source:** https://design.google/library/expressive-material-design-google-research — **VERIFIED**

### RD-UXD-020 — The recognisable look of machine-made UI
- **Problem:** Model-generated interfaces repeat the same tells: indigo-purple gradients with glowing blobs, everything in rounded bordered cards, uppercase monospace labels above headings, emoji in headings and navigation, marketing verbs such as "elevate", "unleash", "supercharge".
- **Why it matters:** Users and clients now recognise the look; for market-facing products it lowers trust.
- **Remedy:** A ban list checked by machine after generation, in a fresh context that did not write the page.
- **AK-Core implication:** Extend the 14.3 anti-generic policy with a machine-checkable ban list (CSS patterns, class names, word list) run as a Design QA blocker.
- **Source:** https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html (2026-12-12) — **VERIFIED**

### RD-UXD-021 — Banning a cliché produces the next cliché
- **Problem:** After purple is banned, models converge on a new default (the article names warm oatmeal backgrounds, serif headings and terracotta or sage accents).
- **Why it matters:** A ban list protects the floor; it does not give direction. The output stays generic.
- **Remedy:** Give positive anchors before generation: an existing component specification, screenshots of liked references, and a real-world domain reference for style.
- **AK-Core implication:** Make three positive anchors mandatory inputs of brand intake (D1) and of the master prompt per platform; a page generated without them cannot enter Design QA.
- **Source:** https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html (2026-12-12) — **VERIFIED**

### RD-UXD-022 — Prompt leakage and fake status in the UI
- **Problem:** Developer instructions appear as end-user copy; pages show permanent "VERIFIED" pills or a pulsing green dot with no data behind it.
- **Why it matters:** These are false statements to the user and embarrassing in a client demo.
- **Remedy:** Scan rendered text for instruction-like phrases and for status elements that have no data binding.
- **AK-Core implication:** Add to Design QA: grep exports for a phrase list ("as requested", "placeholder", "TODO", "this section shows") and require every badge or live indicator to map to a field in `PAGE-CATALOG.yaml`. Lint the message catalogs as well: a product glossary in both languages (one term per object), verb-first action labels that name the object (no bare "OK" or "Submit"), and the banned filler-verb list of RD-UXD-020.
- **Source:** https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html (2026-12-12) — **VERIFIED**

### RD-UXD-023 — Images: art direction and stability
- **Problem:** Unrelated stock images, inconsistent crops and images without declared dimensions.
- **Why it matters:** Imagery sets most of the perceived quality on public pages; missing dimensions cause layout shift.
- **Remedy:** One art-direction rule set (subject, lighting, colour treatment, crop ratios), responsive sources, explicit width and height, focal-point cropping, meaningful alt text (53.1 % of home pages miss alt text).
- **AK-Core implication:** Explicit dimensions and AVIF/WebP are already required (16.3). Add an art-direction block to the brand intake and a lint for `img` without alt or dimensions in exports.
- **Source:** https://webaim.org/projects/million/ for the alt-text figure — **PARTIALLY_VERIFIED** (the figure is verified; the art-direction practice is practitioner knowledge).

## C. Motion

### RD-UXD-024 — Motion must have a job
- **Problem:** Elements animate because they can.
- **Why it matters:** The iOS 26 review reports buttons, tabs and carousel dots animating without purpose and pulling attention from content.
- **Remedy:** Every animation states its purpose in one of four words: feedback, orientation (where did it come from or go), focus, or brand moment. No purpose, no animation.
- **AK-Core implication:** The motion criterion (6 points) gets an anchor: each animation in a page export carries a `data-ak-motion` purpose attribute; undeclared animations fail.
- **Source:** https://nngroup.com/articles/liquid-glass (2025-10-10) — **VERIFIED** for the finding; the four-purpose rule is practitioner knowledge.

### RD-UXD-025 — Duration and easing tokens
- **Problem:** Ad-hoc durations (0.3 s on everything, 1 s fades) and linear easing.
- **Why it matters:** Slow or uniform motion makes an interface feel heavy; the user waits for decoration.
- **Remedy:** Tokens: about 100 to 150 ms for micro feedback, 200 to 300 ms for panels and overlays, up to about 400 ms for large surfaces; exits faster than entrances; ease-out for entering, ease-in for leaving; spring curves only for direct manipulation.
- **AK-Core implication:** Motion tokens in the DTCG set (`duration.*`, `easing.*`); stylelint rejects raw `ms` or `cubic-bezier` values.
- **Source:** none opened — Material motion guidance and common practice, from memory. — **UNVERIFIED**

### RD-UXD-026 — Animate only what the compositor can handle
- **Problem:** Animating `width`, `height`, `top`, `left`, `box-shadow` or `filter` on large areas.
- **Why it matters:** Layout and paint on every frame cause dropped frames on mid-range phones and raise the presentation delay of interactions.
- **Remedy:** Animate `transform` and `opacity`; use `will-change` only for the duration of the animation; verify on a throttled mid-range profile.
- **AK-Core implication:** Stylelint rule restricting `transition-property` and keyframe properties to an allow-list; exceptions by comment with a reason.
- **Source:** https://web.dev/articles/optimize-inp (updated 2025-09-02) for presentation delay and layout thrashing — **PARTIALLY_VERIFIED** (the property allow-list is practitioner knowledge).

### RD-UXD-027 — Same-document view transitions are Baseline
- **Problem:** Route and state changes cut abruptly, or teams add a JavaScript animation library for them.
- **Why it matters:** A web.dev post dated 2025-10-16 announces same-document view transitions as Baseline Newly available, so they are safe as progressive enhancement in all current engines.
- **Remedy:** Use `document.startViewTransition()` for state changes (list to detail, theme switch, reorder) with an instant fallback.
- **AK-Core implication:** Already in 16.3. Add shared-element names (`view-transition-name`) to the component contracts for card-to-detail and image-to-lightbox.
- **Source:** https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available (2025-10-16; title and date seen in search, page not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-028 — Cross-document view transitions make a static prototype feel like an app
- **Problem:** A plain multi-page static folder (the client-approval prototype) feels like a 2010 website when pages hard-reload.
- **Why it matters:** WebKit states that Safari shipped cross-document view transitions in 18.2 and that Interop 2026 extends the View Transitions focus area to cross-document transitions. Chromium support is older. A CSS-only opt-in gives page-to-page animation with no framework.
- **Remedy:** Add `@view-transition { navigation: auto; }` and named shared elements to the static prototype; browsers without support simply navigate.
- **AK-Core implication:** Include the rule and a reduced-motion override in the page-export template (14.7), so the UI-only deliverable feels premium without any JavaScript runtime.
- **Source:** https://webkit.org/?p=17818 (2026-02-12) — **VERIFIED** for Safari and Interop scope; the Chromium statement is from memory and Firefox status was not verified.

### RD-UXD-029 — Angular router transitions do not respect reduced motion by themselves
- **Problem:** `withViewTransitions()` runs for every user.
- **Why it matters:** The Angular documentation states that the Router runs view transitions regardless of `prefers-reduced-motion` and leaves the decision to the application; it also states that view-transition styles must live in the global stylesheet because view encapsulation blocks the pseudo-elements.
- **Remedy:** Use `onViewTransitionCreated` to skip or soften the transition when the user prefers reduced motion; keep transition CSS global.
- **AK-Core implication:** Put this in the Angular app template once (`provideRouter(..., withViewTransitions({ onViewTransitionCreated }))`) with a unit test; lint against view-transition pseudo-elements in component styles.
- **Source:** https://angular.dev/guide/routing/route-transition-animations (via Context7, 2026-12-18) — **VERIFIED**

### RD-UXD-030 — The legacy Angular animations package is deprecated
- **Problem:** Templates and generated code still import `@angular/animations`.
- **Why it matters:** The Angular documentation says the package is deprecated as of v20.2, which introduced `animate.enter` and `animate.leave`; removing the package reduces bundle size and native CSS animations can use hardware acceleration.
- **Remedy:** Use `animate.enter` / `animate.leave` with CSS classes and tokens.
- **AK-Core implication:** Ban `@angular/animations` in the Angular 22 baseline by lint (import restriction); agents trained on older code will add it by habit.
- **Source:** https://angular.dev/guide/animations/migration (via Context7, 2026-12-18) — **VERIFIED**

### RD-UXD-031 — Native scroll-driven animations reduce the need for scroll libraries
- **Problem:** Scroll-linked effects run on JavaScript scroll listeners on the main thread.
- **Why it matters:** WebKit states that Safari 26.0 shipped scroll-driven animations and that the feature is an Interop 2026 focus area to make it consistent across browsers. CSS `animation-timeline: scroll()` / `view()` runs off the main thread where supported.
- **Remedy:** Native scroll-driven CSS first (reveal, progress bar, parallax-light, sticky header shrink), guarded by `@supports`; a JavaScript library only for orchestrated sequences that CSS cannot express.
- **AK-Core implication:** The grep found no mention of scroll-driven animations; 16.3 names GSAP + ScrollTrigger as the scroll stack. Propose a change request: native first, GSAP by per-page exception (owner question 2).
- **Source:** https://webkit.org/?p=17818 (2026-02-12) — **VERIFIED** for Safari 26 and Interop; Firefox status not verified.

### RD-UXD-032 — Smooth-scroll hijacking is a risk, not a default
- **Problem:** A smooth-scroll library replaces native scrolling on public pages.
- **Why it matters:** It can break keyboard and assistive scrolling, in-page search and anchor jumps, change the feel users expect from their device, and add main-thread work on every frame.
- **Remedy:** Native scrolling by default with CSS `scroll-behavior` and scroll snap where needed; hijacked scrolling only for a named showpiece page, after testing on touch, keyboard and with reduced motion.
- **AK-Core implication:** 16.3 enables Lenis on public pages with exceptions. Recommend inverting the default: off unless an ADR enables it for a page (owner question 3).
- **Source:** none opened — practitioner reports; no postmortem located within the budget. — **UNVERIFIED**

### RD-UXD-033 — Reduced motion means less motion, not a broken page
- **Problem:** Either reduced motion is ignored, or all transitions are removed and state changes become invisible.
- **Why it matters:** The Angular documentation notes that a reduced-motion preference does not necessarily mean no motion at all. Large movement, parallax and zoom can cause physical discomfort for some users.
- **Remedy:** Under `prefers-reduced-motion: reduce`, replace movement with short opacity changes, stop parallax and autoplay, keep feedback.
- **AK-Core implication:** Already required (16.3). Add an automated run of the page matrix with `reducedMotion: 'reduce'` emulation that asserts no transform animation longer than a threshold is active.
- **Source:** https://angular.dev/guide/routing/route-transition-animations — **PARTIALLY_VERIFIED** (the principle is verified; the discomfort statement and the test are practitioner knowledge, WCAG 2.2 SC 2.3.3).

### RD-UXD-034 — Every interactive element answers within a tenth of a second
- **Problem:** Buttons with no pressed state, links with no hover or focus style, toggles that wait for the server before moving.
- **Why it matters:** About 0.1 s is the classic limit for a response to feel instantaneous; without immediate feedback users tap twice.
- **Remedy:** Each component defines hover, focus-visible, active, selected, disabled and loading states; visual acknowledgement of a press within 100 ms even when the result takes longer.
- **AK-Core implication:** Storybook state matrix per component (the guide prompt in 15.5 already lists component states); add an interaction test that asserts a style change within one frame budget after `pointerdown`.
- **Source:** https://www.nngroup.com/topic/response-time/ (topic page found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-035 — A frame budget for showpiece motion
- **Problem:** WebGL heroes and long scroll sequences ship without a performance limit.
- **Why it matters:** They are the usual cause of poor LCP and of jank on mid-range phones, and they drain battery.
- **Remedy:** Poster image first, lazy start on visibility, pause off-screen, capability check, and a measured budget: no long task above 50 ms during the sequence on the mid-range profile.
- **AK-Core implication:** 16.3 already requires lazy loading and fallbacks. Add a Playwright trace step that fails when long tasks exceed the budget during a scripted scroll.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

## D. Perceived performance and states

### RD-UXD-036 — Choose the loading indicator by expected wait
- **Problem:** A spinner is used for every wait.
- **Why it matters:** The classic limits are about 0.1 s (instant), 1 s (flow kept), 10 s (attention lost). A spinner on a 150 ms wait causes flicker; a spinner on a 12 s wait gives no information.
- **Remedy:** Under about 100 to 300 ms show nothing; up to about 1 s an inline indicator; 1 to 10 s a skeleton (page) or inline progress; above 10 s a determinate progress bar with the option to leave and be notified.
- **AK-Core implication:** Encode the rule in the `loading` and `skeleton` state definitions (15.9) and give the loader component a `delay` input that defaults to a no-flicker threshold.
- **Source:** https://www.nngroup.com/videos/3-response-time-limits-interaction-design/ ; https://builder.aws.com/content/3M2CqltW6KlyigfOOolCKaohj0D/stop-treating-a-spinner-as-a-default-design-loading-feedback-by-how-long-the-wait-is (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-037 — Skeletons must match the real layout
- **Problem:** Generic grey bars that do not resemble the loaded content, or skeletons shown for sub-second loads.
- **Why it matters:** A mismatched skeleton causes a layout jump at load (CLS) and feels slower than a blank area.
- **Remedy:** Skeleton built from the same component with the same dimensions; subtle or no shimmer under reduced motion; never for waits under about 1 s.
- **AK-Core implication:** Each data component ships a `skeleton` variant generated from its own layout; a layout-shift check compares bounding boxes between `skeleton` and `success` states.
- **Source:** https://nngroup.com/articles/skeleton-screens/ (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-038 — INP is a field metric measured at the 75th percentile
- **Problem:** Teams treat INP ≤ 200 ms as a lab number checked once in CI.
- **Why it matters:** The official guidance defines good INP as 200 ms or less, poor above 500 ms, measured at the 75th percentile of page loads and segmented by mobile and desktop. Lab tools have no real user interactions.
- **Remedy:** Lab: script the top interactions per page and measure them under CPU throttling, plus Total Blocking Time. Field: collect INP with attribution from real users (RUM) and alert on the 75th percentile.
- **AK-Core implication:** 16.3 sets INP ≤ 200 ms "on a mid-range mobile profile" (lab). Add a kernel RUM collector for LCP, INP and CLS with interaction attribution, and scripted-interaction timings in CI (owner question 9).
- **Source:** https://web.dev/articles/optimize-inp (updated 2025-09-02) — **VERIFIED** for thresholds and percentile.

### RD-UXD-039 — Where interaction latency comes from
- **Problem:** Slow interactions are "fixed" by guesswork.
- **Why it matters:** An interaction has three phases: input delay, processing duration and presentation delay. Each has a different cure.
- **Remedy:** Reduce startup script work (input delay); do little in event handlers and yield to the main thread after the UI update (processing); avoid write-then-read layout thrashing, keep the DOM small and use `content-visibility` for off-screen parts (presentation).
- **AK-Core implication:** Add an INP playbook to the frontend skill: for Angular, signals with zoneless change detection, `@defer` for heavy blocks, CDK virtual scroll for long lists (the Angular-specific part is the author's knowledge, not from the source).
- **Source:** https://web.dev/articles/optimize-inp (updated 2025-09-02) — **VERIFIED** for the phases and remedies.

### RD-UXD-040 — Pages keep getting heavier
- **Problem:** DOM size grows release after release.
- **Why it matters:** The average home page had 1,437 elements in February 2026, 14.3 % more than a year earlier, and 56.1 detected accessibility errors per page (up 10.1 %). Larger DOMs raise presentation delay.
- **Remedy:** A DOM-size budget per page type and virtualisation for long collections.
- **AK-Core implication:** Add a DOM node count budget to the CI page matrix (threshold to be set per page family from measured baselines, not from this report).
- **Source:** https://webaim.org/projects/million/ (2026-03-30) — **VERIFIED**

### RD-UXD-041 — Optimistic UI only where failure is rare and reversible
- **Problem:** Either every action waits for the server, or optimistic updates are applied to actions that can fail or cost money.
- **Why it matters:** Waiting makes frequent actions (like, toggle, reorder, rename) feel slow; optimistic payment or delete that later reverts destroys trust.
- **Remedy:** Optimistic update for high-success, low-risk, reversible actions with rollback and a visible notice on failure; pessimistic flow with clear progress for money, irreversible and conflict-prone actions.
- **AK-Core implication:** Mark each mutation in the contract (Zod/endpoint metadata) as `optimistic: allowed | forbidden`; the frontend data layer enforces it.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-042 — Layout stability beyond images
- **Problem:** Late web fonts, injected banners, consent bars, async-loaded components and ads push content.
- **Why it matters:** Users click the wrong target; CLS above 0.1 fails the budget.
- **Remedy:** Reserve space for every late element; font fallbacks with adjusted metrics (`size-adjust`, `ascent-override`); banners overlay or occupy reserved space.
- **AK-Core implication:** CLS ≤ 0.1 is already a budget. Add per-state CLS measurement (loading → success, banner shown, font swap) to the Playwright matrix, not only initial load.
- **Source:** none opened — Core Web Vitals practice. — **UNVERIFIED**

### RD-UXD-043 — Empty states are onboarding
- **Problem:** "No data" with nothing else, or the same empty message for first use, cleared data and no search results.
- **Why it matters:** The first screen a new user sees is usually empty; a dead end here is the most common cause of early abandonment in tools.
- **Remedy:** Three distinct states: first-use (what this is, one primary action, optional sample data), no-results (what was searched, how to widen, clear filters), and cleared/done (confirmation). Illustration optional and restrained.
- **AK-Core implication:** 15.9 already separates `empty` and `no-results`. Add `first-use` content rules to the empty-state component and require a primary action in every `empty` export.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-044 — Error messages that let the user recover
- **Problem:** "Something went wrong", raw codes, red text with no next step, and forms that clear on error.
- **Why it matters:** Recovery is one of the ten classic usability heuristics; unhelpful errors create support tickets and abandoned tasks.
- **Remedy:** Say what happened in plain words, why if known, and what to do next; keep the user's input; offer retry; include a short reference code for support; never blame the user.
- **AK-Core implication:** Map the backend error catalogue (codes) to user-facing message keys in both languages at contract level; lint for generic error strings.
- **Source:** none opened — Nielsen's heuristic 9 (help users recognise, diagnose and recover from errors). — **UNVERIFIED**

### RD-UXD-045 — Toasts are not for errors or decisions
- **Problem:** Important errors and undo options vanish after 3 seconds; several toasts stack.
- **Why it matters:** Users who read slowly, use a screen reader or look away miss the message.
- **Remedy:** Toasts for low-importance confirmations only; errors inline next to the cause and persistent; undo toasts stay long enough and pause on hover and focus; announce through a live region.
- **AK-Core implication:** The notification component enforces: `error` severity cannot auto-dismiss; `aria-live` set by severity.
- **Source:** none opened — practitioner knowledge; WCAG 2.2 SC 2.2.1 and 4.1.3. — **UNVERIFIED**

## E. UX methods and measurement

### RD-UXD-046 — Heuristic evaluation as a standing gate
- **Problem:** Design review is free-form comment.
- **Why it matters:** Without a fixed list reviewers find different things each time and severity is not comparable.
- **Remedy:** Evaluate each key flow against Nielsen's ten heuristics; rate each finding 0 to 4 for severity; use 3 to 5 independent evaluators because one evaluator finds only a minority of the problems.
- **AK-Core implication:** The grep found no "heuristic" in the spec. Add a heuristic-evaluation step to `DESIGN-QA` and `FRONTEND-REVIEWED`, run by independent agents, with severity 3 to 4 findings as blockers.
- **Source:** none opened — Nielsen, "10 Usability Heuristics for User Interface Design" and "How to Conduct a Heuristic Evaluation" (NN/g). — **UNVERIFIED**

### RD-UXD-047 — Cognitive walkthrough for first-time use
- **Problem:** Flows are reviewed by people (or agents) who already know the product.
- **Why it matters:** First-use failures are invisible to experts and decide activation.
- **Remedy:** For each step of a task ask four questions: will the user try to achieve the right result; will they notice the correct action is available; will they connect the action with the result they want; will they see progress after acting.
- **AK-Core implication:** Add a walkthrough prompt that runs on the static prototype with a persona that has seen only the page, not the PRD; output a step table with pass/fail per question.
- **Source:** none opened — Wharton, Rieman, Lewis and Polson, cognitive walkthrough method (1994). — **UNVERIFIED**

### RD-UXD-048 — Task success, time on task and errors are the primary numbers
- **Problem:** "Unmatched UX" is claimed with no task-level measurement.
- **Why it matters:** A product can score high on looks and still fail the main task. Published benchmarks put the average task completion rate across many studies near 78 % (from memory; re-check before quoting).
- **Remedy:** For 5 to 8 critical tasks per product define the success criterion, the expected path, a target completion rate (for example ≥ 90 %) and a target time; measure in the prototype test and after launch.
- **AK-Core implication:** Add a `critical-tasks.yaml` to the PRD outputs (task, success criterion, target rate, target time); design and frontend gates report against it.
- **Source:** none opened — MeasuringU (J. Sauro) task-completion benchmark, from memory. — **UNVERIFIED**

### RD-UXD-049 — SUS gives one comparable usability number
- **Problem:** No standard perceived-usability score, so releases cannot be compared.
- **Why it matters:** The System Usability Scale has 10 items and a 0 to 100 score; the widely cited average is 68, and about 80 marks the top grade band (figures from memory).
- **Remedy:** Run SUS after each usability round and at launch plus periodic intervals; target ≥ 80 for a product sold as premium; do not read single items.
- **AK-Core implication:** Ship a SUS form (Arabic and English) in the kernel feedback module and a calculator in the `ak` CLI; record the score as evidence at release.
- **Source:** https://www.nngroup.com/articles/measuring-perceived-usability/ ; https://www.bentley.edu/centers/user-experience-center/what-every-client-should-know-about-sus-scores (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-050 — One ease question after each task
- **Problem:** A post-study score does not say which task was hard.
- **Why it matters:** Fix effort goes to the wrong flow.
- **Remedy:** The Single Ease Question (7-point "how easy was this task") after each task; flag tasks below about 5.5 (commonly cited average, from memory).
- **AK-Core implication:** Add SEQ to the usability-test script template next to each critical task.
- **Source:** https://www.nngroup.com/articles/measuring-perceived-usability/ (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-051 — HEART with goals, signals and metrics
- **Problem:** Product analytics tracks page views, not experience.
- **Why it matters:** Without experience metrics tied to goals the team cannot tell whether a redesign helped.
- **Remedy:** For each product pick 2 to 3 of Happiness, Engagement, Adoption, Retention, Task success; for each write goal → signal → metric.
- **AK-Core implication:** Add a HEART table to the PRD template and generate the analytics events from it, so tracking exists from the first release.
- **Source:** none opened — Rodden, Hutchinson and Fu (Google), "Measuring the User Experience on a Large Scale" (2010). — **UNVERIFIED**

### RD-UXD-052 — First-click tests on the static prototype
- **Problem:** Navigation and labels are approved by looking at them.
- **Why it matters:** A commonly cited study reports that users whose first click is correct complete the task about 87 % of the time against about 46 % when the first click is wrong (from memory; re-check before quoting).
- **Remedy:** For each critical task show the start screen and record the first click and the time to click; target ≥ 80 % correct first clicks.
- **AK-Core implication:** Because the UI-only prototype is plain static HTML, add an optional tiny recorder page (task prompt, click capture, local JSON export, no third party) to the prototype template.
- **Source:** https://handbook.gitlab.com/handbook/product/ux/ux-research/first-click-testing ; https://lyssna.com/guides/first-click-testing (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-053 — Five users per round, several rounds
- **Problem:** Solo builders skip usability testing because they think it needs a lab and 30 participants.
- **Why it matters:** The classic finding is that about 5 users reveal most (around 85 %) of the usability problems of a design, and that several small rounds beat one large round (figure from memory). For a qualitative test the limit is per distinct user group.
- **Remedy:** 5 participants per user group, 30 to 45 minutes, think-aloud on the critical tasks, fix, repeat. Run round 1 on the static prototype, where changes are cheapest.
- **AK-Core implication:** The grep found no usability-test step in the spec. Add an optional (profile-dependent) `USABILITY-ROUND` step between Design QA and `DESIGN_APPROVED`, with generated script, consent text and findings template (owner question 7).
- **Source:** none opened — Nielsen, "Why You Only Need to Test with 5 Users" (NN/g, 2000). — **UNVERIFIED**

### RD-UXD-054 — Agent reviewers do not replace users
- **Problem:** With agents doing heuristic review and walkthroughs it is tempting to call the UX validated.
- **Why it matters:** Model reviewers share blind spots with model generators and have no real motivation, context or impairment; they are good at rule checks and weak at predicting real confusion.
- **Remedy:** Treat agent evaluation as a filter that removes obvious defects before human time is spent; label results as "expert-style review", never as user evidence.
- **AK-Core implication:** Evidence labels: `UX-AGENT-REVIEWED` and `UX-USER-TESTED` are separate; a client-facing claim of tested usability needs the second.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

## F. Accessibility as a quality multiplier

### RD-UXD-055 — Almost every site fails; passing is a differentiator
- **Problem:** Accessibility is treated as a compliance extra.
- **Why it matters:** 95.9 % of the top one million home pages had detected WCAG 2 failures in February 2026, up from 94.8 %, reversing several years of small improvement; the average page had 56.1 errors. A product with zero detected errors is already in a small minority.
- **Remedy:** Zero automated violations as a floor, then manual checks on critical flows.
- **AK-Core implication:** Already a blocker (14.9: zero critical/serious). Tighten to zero detected violations of any impact on product pages, with listed exceptions.
- **Source:** https://webaim.org/projects/million/ (2026-03-30) — **VERIFIED**

### RD-UXD-056 — More ARIA correlates with more errors
- **Problem:** Developers and code generators add ARIA attributes to fix accessibility.
- **Why it matters:** Pages that use ARIA averaged 59.1 detected errors against 42 for pages without it; ARIA use rose 27 % in a year and `aria-hidden="true"` use rose 30 %.
- **Remedy:** Native HTML elements first; ARIA only through tested primitives; never `aria-hidden` on focusable content.
- **AK-Core implication:** AK already builds on Angular CDK and `@angular/aria`. Add a lint that forbids hand-written `role` and `aria-*` in feature code outside the component library, with an allow-list (`aria-label`, `aria-describedby`, `aria-current`).
- **Source:** https://webaim.org/projects/million/ (2026-03-30) — **VERIFIED** for the figures (correlation, not proven cause).

### RD-UXD-057 — Automated tools find only part of the problems
- **Problem:** A green axe report is read as "accessible".
- **Why it matters:** Automated checks cannot judge meaning: alt text quality, focus order logic, announcement of dynamic changes, keyboard traps in custom widgets. Vendor estimates of automated coverage range roughly from a third to a little over half of issues (from memory).
- **Remedy:** Per critical flow: keyboard-only run, screen-reader run on one desktop and one mobile reader, 200 % zoom, high-contrast mode.
- **AK-Core implication:** 16.4 has axe and keyboard journey tests. Add a scripted screen-reader smoke check where tooling allows and a short manual checklist as owner or tester evidence per release (owner question 11).
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-058 — Visible labels on every field
- **Problem:** Placeholder text used as the label; icon-only fields.
- **Why it matters:** 51 % of home pages have form inputs without labels, up from 48.2 %. Placeholders vanish on typing and usually fail contrast.
- **Remedy:** A persistent visible label above each field, placeholder only as a format hint, programmatic association, helper and error text linked with `aria-describedby`.
- **AK-Core implication:** The form-field component makes `label` required and renders the association; lint rejects raw `input` in feature templates.
- **Source:** https://webaim.org/projects/million/ (2026-03-30) — **VERIFIED** for the figure.

### RD-UXD-059 — Document language and direction
- **Problem:** Missing or wrong `lang` and `dir` attributes, especially on bilingual pages.
- **Why it matters:** 13.5 % of home pages lack a document language. A wrong language makes screen readers mispronounce everything, breaks hyphenation and font selection, and matters most on Arabic-English products.
- **Remedy:** Set `lang` and `dir` on the root per locale and on inline fragments in the other language; test with both locales.
- **AK-Core implication:** The locale service sets both attributes; a test asserts them per locale; a lint flags hard-coded `dir`.
- **Source:** https://webaim.org/projects/million/ (2026-03-30) — **VERIFIED** for the figure.

### RD-UXD-060 — Target size: 24 px is the legal floor, 44 to 48 is the comfort size
- **Problem:** Small, crowded touch targets in toolbars, tables and tab bars.
- **Why it matters:** WCAG 2.2 SC 2.5.8 (AA) asks for 24 by 24 CSS pixels or enough spacing; platform guidance is 44 pt on iOS and 48 dp on Android (from memory). The iOS 26 review reports touch targets packed closer than the guidelines suggest and a cramped tab bar.
- **Remedy:** Primary touch targets ≥ 44 by 44 CSS px on touch layouts; dense admin controls ≥ 24 by 24 with spacing; measure rendered boxes, not design intent.
- **AK-Core implication:** 14.9 already measures touch target sizes. Fix the thresholds in the spec (24 minimum everywhere, 44 on `APP` and touch breakpoints) and report the smallest target per page.
- **Source:** https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (found by search, not opened); https://nngroup.com/articles/liquid-glass (opened) — **PARTIALLY_VERIFIED**

### RD-UXD-061 — Focus that is visible and not covered
- **Problem:** Focus rings removed for looks; sticky headers, floating bars and cookie banners cover the focused element; focus is lost after a dialog closes or a route changes.
- **Why it matters:** Keyboard users cannot see where they are; WCAG 2.2 added "focus not obscured" at AA.
- **Remedy:** A token-based focus ring with 3:1 contrast, `scroll-padding` equal to sticky heights, focus trap and restore for overlays, focus moved to the main heading on route change.
- **AK-Core implication:** Router-level focus management in the Angular template; a Playwright keyboard journey that asserts the focused element's box is fully inside the visible viewport at each step.
- **Source:** none opened — WCAG 2.2 SC 2.4.7, 2.4.11. — **UNVERIFIED**

### RD-UXD-062 — Accessibility law now applies to private products in some markets
- **Problem:** Client products sold into regulated markets ship without an accessibility statement or conformance evidence.
- **Why it matters:** A 2026 article is titled "Web accessibility just got worse, a year into EAA enforcement", consistent with European Accessibility Act obligations applying since mid-2025 (date from memory). Legal exposure is a client risk the builder is expected to foresee.
- **Remedy:** WCAG 2.2 AA as the default target; an optional compliance pack per market (statement template, conformance report from evidence).
- **AK-Core implication:** Keep the kernel market-neutral: generate an accessibility conformance report from existing evidence, and let the project profile switch on market-specific documents.
- **Source:** https://www.agiledrop.com/blog/web-accessibility-just-got-worse-a-year-into-eaa-enforcement (found by search, not opened) — **PARTIALLY_VERIFIED**

## G. Patterns: onboarding, forms, tables, navigation, search

### RD-UXD-063 — Onboarding is time to first value
- **Problem:** Long sign-up, forced multi-step tours, permission prompts on first launch.
- **Why it matters:** Users leave before they see what the product does; denied permissions are hard to ask for again on mobile.
- **Remedy:** Defer registration where possible; ask only what the first task needs; replace tours with useful empty states, sample data and contextual hints; ask for each permission at the moment of need with a pre-prompt that explains the benefit.
- **AK-Core implication:** Add an onboarding checklist to the PRD template (first-value step, fields at sign-up, permission moments) and a "time to first value" metric in the HEART table.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-064 — A field budget for forms
- **Problem:** Forms ask for everything the database can store.
- **Why it matters:** Baymard's checkout research reports that a long or complicated checkout is a leading stated reason for abandonment and that the average checkout shows clearly more fields than needed (about 11 against a possible 8; figures from memory, re-check before quoting).
- **Remedy:** Each field needs a stated reason; optional fields are hidden or deferred; one full-name field, address autocomplete, sensible defaults.
- **AK-Core implication:** In the page catalog each form lists fields with `required-because`; Design QA counts fields per step and warns above a per-form budget.
- **Source:** https://baymard.com/blog/checkout-flow-average-form-fields ; https://baymard.com/blog/cart-abandonment-rate (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-065 — Form mechanics that prevent errors
- **Problem:** Multi-column layouts, validation on every keystroke, errors only at the top or only in colour, wrong keyboard on mobile.
- **Why it matters:** These are the form defects users meet most; each adds seconds and errors per field.
- **Remedy:** Single column; label above; validate on blur and on submit, clear the error as soon as the value is valid; error text next to the field plus a summary that links to fields on long forms; correct `type`, `inputmode` and `autocomplete`; a submit button that stays enabled and explains what is missing.
- **AK-Core implication:** One form engine in the kernel driven by the shared Zod schemas, with these behaviours built in and tested once.
- **Source:** none opened — practitioner knowledge (Wroblewski, "Web Form Design"; Baymard form guidance). — **UNVERIFIED**

### RD-UXD-066 — Never lose what the user typed
- **Problem:** Session expiry, accidental navigation, refresh or a failed submit wipes a long form.
- **Why it matters:** Lost input is among the most resented failures and often ends the session.
- **Remedy:** Draft autosave (local, encrypted where sensitive, or server-side), unsaved-change guard, re-authentication in place that returns to the same state, idempotent submit with retry.
- **AK-Core implication:** Draft persistence and an unsaved-changes guard as kernel services; `unauthenticated` state design must show in-place re-login for forms.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-067 — Tables serve four tasks
- **Problem:** Tables are designed as a grid of data with no task in mind.
- **Why it matters:** NN/g describes four main user tasks for data tables (from memory): find records that match criteria, compare data, view or edit a single row, and take actions on records. A table that supports only display fails three of four.
- **Remedy:** A standard table kit: sticky header, frozen identifier column, sort, filter, column chooser and reorder, row selection with bulk actions, row detail in a side panel, inline edit where safe, density toggle, export.
- **AK-Core implication:** One kernel data-table component with these features as flags; `PAGE-CATALOG.yaml` declares which of the four tasks each table serves and QA checks the matching features exist.
- **Source:** https://nngroup.com/articles/data-tables (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-068 — Tables on small screens
- **Problem:** A desktop table shrunk until text is unreadable, or hidden columns with no way to reach them.
- **Why it matters:** Admin users do approve, look up and triage on phones.
- **Remedy:** Choose per table: priority columns plus row detail, stacked card list, or horizontal scroll with a frozen first column and a visible scroll cue; keep bulk actions reachable.
- **AK-Core implication:** The table component takes a `mobilePattern` input; exports show the chosen pattern at the 360 px viewport.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-069 — Table state belongs in the URL
- **Problem:** Filters, sort, page and selected tab reset on refresh or cannot be shared.
- **Why it matters:** Users rebuild the same view many times a day; support cannot reproduce what the user saw.
- **Remedy:** Server-side pagination, sort and filter; state serialised to the URL; saved views per user; virtual scroll only when pagination is not acceptable.
- **AK-Core implication:** A list-state service that syncs query parameters with the standard list contract (page, sort, filter) defined once for backend and frontend.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-070 — Filters that show what is applied
- **Problem:** Hidden filter panels, no indication that results are filtered, no result count, dead-end "no results".
- **Why it matters:** Users believe data is missing when it is only filtered out.
- **Remedy:** Applied filters as removable chips, "clear all", live result count, and a `no-results` state that names the filters and offers to remove them.
- **AK-Core implication:** Built into the list page pattern; the `no-results` export must show the active filter chips.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-071 — Navigation that is visible and labelled
- **Problem:** Desktop navigation hidden behind a menu icon, icon-only sidebars, labels in internal jargon.
- **Why it matters:** Hidden navigation lowers discoverability and slows tasks (NN/g research, from memory); the iOS 26 review adds current evidence that hidden tabs and unlabeled back buttons hurt.
- **Remedy:** Visible top-level navigation on wide screens; 3 to 5 labelled items in a mobile tab bar; labels tested with first-click tests; current location always marked.
- **AK-Core implication:** Navigation shells per page family (already listed in 14.5) carry these rules as component constraints; label text comes from the glossary in the PRD.
- **Source:** https://nngroup.com/articles/liquid-glass (opened) for the 2025 evidence — **PARTIALLY_VERIFIED**

### RD-UXD-072 — Search that does not dead-end
- **Problem:** Exact-match search, no suggestions, "0 results" with nothing else.
- **Why it matters:** Search is the fallback when navigation fails; a dead end there ends the task.
- **Remedy:** Typo tolerance, suggestions and recent searches, scoped search with visible scope, highlighted matches, and a no-results state with alternatives. For dashboards a command palette (Ctrl/Cmd+K) for navigation and actions.
- **AK-Core implication:** The spec mentions a command palette. Add Arabic-aware matching rules (normalise alef and ya forms, ignore diacritics and tatweel) to the kernel search module.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-073 — Undo beats "Are you sure?"
- **Problem:** Confirmation dialogs on routine actions and none on truly irreversible ones.
- **Why it matters:** Users click through habitual confirmations; real damage then has no brake.
- **Remedy:** Reversible actions execute at once with undo; irreversible or high-impact actions need a confirmation that names the object and consequence (typed name for the worst cases); destructive buttons are not the default focus.
- **AK-Core implication:** Mark each action in the contract as `reversible | soft-delete | irreversible`; the UI kit picks the pattern from the mark.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

## H. Dashboards, dark mode, RTL and localisation, mobile

### RD-UXD-074 — Dashboards start from decisions
- **Problem:** A wall of charts chosen because the data exists.
- **Why it matters:** Users cannot tell what needs attention; the dashboard is opened once and abandoned.
- **Remedy:** List the decisions each role makes; at most about 5 to 7 KPIs above the fold, each with comparison (previous period or target), trend and time range; drill-down from every number; "last updated" time.
- **AK-Core implication:** The dashboard page pattern requires a `decision` field per widget in the page catalog; a KPI tile component with value, delta, trend and freshness.
- **Source:** none opened — practitioner knowledge (S. Few, "Information Dashboard Design"). — **UNVERIFIED**

### RD-UXD-075 — Chart correctness and accessibility
- **Problem:** Pie charts with many slices, dual axes, truncated axes without notice, colour as the only encoding, rainbow palettes.
- **Why it matters:** Charts mislead or exclude users with colour-vision deficiency.
- **Remedy:** Choose form by question (trend: line; comparison: bar; share: stacked bar or few-slice pie); direct labels; a colour-blind-safe categorical palette checked in all four modes; a data-table alternative and text summary per chart.
- **AK-Core implication:** Data-visualisation colour tokens exist in AK Default (`00-02-color`). Add a chart wrapper that enforces the table alternative and palette, and a chart-form rule list in the design skill.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-076 — Density is a user setting
- **Problem:** One density for everyone: either wasteful for power users or cramped for occasional users.
- **Why it matters:** Daily operators want more rows per screen; new users need air.
- **Remedy:** Comfortable and compact density tokens; user-switchable, persisted; compact never goes below the target-size floor.
- **AK-Core implication:** Density presets exist in the brand editor (K08, 8.3). Expose density as a per-user preference in the admin shell and include both densities in the screenshot matrix for table pages.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-077 — Dark mode is a second design, not an inversion
- **Problem:** Pure black with pure white text, saturated brand colours that vibrate, invisible shadows, logos and images with baked white backgrounds.
- **Why it matters:** Halation and glare reduce legibility; the product looks unfinished in the mode many users keep on.
- **Remedy:** Separate semantic tokens per mode, near-black surfaces with tonal elevation, slightly desaturated accents, per-mode image and illustration variants, charts re-tuned, both modes tested for contrast.
- **AK-Core implication:** Four modes exist. Add per-mode asset variants to the export manifest and a check that no image with an opaque light background appears on dark surfaces.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-078 — RTL: mirror the layout, not everything
- **Problem:** Either nothing is mirrored (physical `left`/`right` CSS), or everything is, including things that must not flip.
- **Why it matters:** Wrong direction on progress, back arrows or sliders breaks meaning; flipped media controls, clocks, brand marks and phone numbers look wrong to native users.
- **Remedy:** Logical CSS properties only; flip directional icons (back, next, reply, list bullets); do not flip media playback controls, clocks, checkmarks, logos, numerals or phone numbers; isolate mixed-direction text (`<bdi>`, `unicode-bidi: isolate`); test with real Arabic text, long words and mixed numbers.
- **AK-Core implication:** Logical properties and both-direction screenshots are required (14.9). Add an icon manifest flag `mirrorInRtl: true|false` and a stylelint rule that bans physical direction properties.
- **Source:** https://m2.material.io/go/design-bidirectionality ; https://engineering.atspotify.com/2019/4/right-to-left-the-mirror-world (2019; found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-079 — Localisation readiness is tested with hostile strings
- **Problem:** Layouts fit only the language they were designed in; plurals and dates are concatenated strings.
- **Why it matters:** Translated text is often much longer; Arabic has six plural categories; concatenation produces wrong grammar and broken bidi order.
- **Remedy:** ICU messages with plural and select; `Intl` for dates, numbers, currency and lists; pseudo-localisation with expansion and accented characters in CI screenshots; no text in images; calendar and numeral system as locale options.
- **AK-Core implication:** ICU catalogs and pseudo-localisation "in dev" exist (K09, 8.3). Promote pseudo-localisation to the CI screenshot matrix with overflow detection, and add a lint against string concatenation in templates.
- **Source:** none opened — Unicode CLDR plural rules; practitioner knowledge. — **UNVERIFIED**

### RD-UXD-080 — Thumb reach decides where actions go
- **Problem:** Primary actions and navigation at the top corners of tall phones.
- **Why it matters:** One-handed use is common and the top of a large screen is the hardest area to reach; errors and drops follow.
- **Remedy:** Primary action and navigation in the bottom third; bottom sheets instead of centred modals; destructive actions away from the easiest reach zone; respect safe areas and the home indicator.
- **AK-Core implication:** `APP` is already "thumb-first" (14.5). Make it checkable: on phone viewports the primary action's bounding box must sit in the lower half of the screen unless the page declares an exception.
- **Source:** none opened — S. Hoober's observational research on phone holding (2013), from memory. — **UNVERIFIED**

### RD-UXD-081 — Gestures need a visible alternative and must not fight the system
- **Problem:** Swipe-only actions, custom edge swipes that conflict with system back, content drawn under system bars.
- **Why it matters:** Hidden gestures are not discovered. Android 16 enforces edge-to-edge display for apps that target it and makes predictive back the default (details from memory; the Expo blog and the Android behaviour-change page exist but were not opened).
- **Remedy:** Every gesture has a visible control; handle insets on all four sides; use the platform back handling API, not a custom interception.
- **AK-Core implication:** The Expo SDK 58 app template handles insets and back navigation once; an Android screenshot test with gesture navigation checks that no control sits under system bars.
- **Source:** https://developer.android.com/about/versions/16/behavior-changes-16 ; https://expo.dev/blog/edge-to-edge-display-now-streamlined-for-android (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-082 — Haptics are punctuation
- **Problem:** Vibration on every tap, or none at all.
- **Why it matters:** Overuse is felt as cheap and drains attention; well-placed haptics confirm success, warn and mark selection changes without sound.
- **Remedy:** A small semantic set (selection, success, warning, error, impact-light); only on user-initiated events; follow the system setting; never as the only feedback.
- **AK-Core implication:** A `haptics` service in the mobile kernel with the semantic set; components call semantics, not raw patterns; the spec lists haptics for `APP` without rules, so add them.
- **Source:** none opened — Apple HIG and Android haptics guidance, from memory. — **UNVERIFIED**

### RD-UXD-083 — Platform fit versus one look everywhere
- **Problem:** One identical custom UI on iOS, Android and web, or blind adoption of the newest platform style.
- **Why it matters:** The Apple award definition of Interaction asks for controls "suited to their platform"; Google's research supports bolder emphasis on Android; the iOS 26 review shows that a platform's own new style can carry usability costs.
- **Remedy:** Share brand, tokens and content; adapt navigation, back behaviour, sheets, pickers and typography to each platform; adopt new platform materials only on system chrome and only after the legibility test of RD-UXD-015.
- **AK-Core implication:** Platform notes exist in 14.5. Add a per-platform adaptation table to the master prompt of each platform (owner question 6).
- **Source:** https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/ ; https://design.google/library/expressive-material-design-google-research ; https://nngroup.com/articles/liquid-glass — **VERIFIED** (each source opened; the adaptation rule is the author's synthesis).

## I. Automation of design quality

### RD-UXD-084 — Visual regression needs one pinned rendering environment
- **Problem:** Baselines made on a developer laptop are compared in CI on another OS.
- **Why it matters:** Playwright's documentation states that screenshots differ between browsers and platforms because of rendering and fonts, and that snapshot names include the browser and platform for that reason.
- **Remedy:** Generate and compare all baselines inside one pinned container image; never commit baselines from a local OS.
- **AK-Core implication:** A single pinned Playwright image for baseline creation and CI; the update command exists only as a CI job that opens a pull request with the new images.
- **Source:** https://playwright.dev/docs/test-snapshots (via Context7, 2026-12-18) — **VERIFIED**

### RD-UXD-085 — Use the built-in stabilisers before raising thresholds
- **Problem:** Flaky diffs are silenced by a large tolerance, which then hides real regressions.
- **Why it matters:** `toHaveScreenshot` waits until two consecutive screenshots match, disables CSS animations, transitions and Web Animations by default, hides the caret, and offers `mask`, `stylePath`, `maxDiffPixels`, `maxDiffPixelRatio` and `threshold` (default 0.2).
- **Remedy:** Fix time, data seed and fonts (wait for `document.fonts.ready`); mask truly dynamic regions; hide volatile elements with a screenshot stylesheet; keep pixel tolerances small and explicit.
- **AK-Core implication:** One shared Playwright config and `screenshot.css` in the kernel; any tolerance above the default needs a comment with a reason; seeded demo data is already required.
- **Source:** https://playwright.dev/docs/api/class-pageassertions (via Context7, 2026-12-18) — **VERIFIED** for the options; the stabilisation steps beyond them are practitioner knowledge.

### RD-UXD-086 — Export-versus-implementation comparison has structural limits
- **Problem:** 16.4 compares Angular pages with the approved static export by screenshot.
- **Why it matters:** Two different DOMs rarely match pixel for pixel (font rasterisation, sub-pixel layout, real versus sample data); the result is either constant noise or a tolerance so wide that it proves little.
- **Remedy:** Three layers: strict pixel comparison per component in Storybook against its own baseline; structural comparison per page (bounding boxes of marked `data-ak-component` regions within a few pixels, computed token values equal); and a tolerant full-page diff for human review.
- **AK-Core implication:** Refine 16.4 into these three layers through a change request; the component markers already exist in the conversion pipeline (16.5).
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-087 — Token lint closes the gap between design system and code
- **Problem:** Raw hex colours, pixel values and durations enter the code base and the product drifts from the system.
- **Why it matters:** The Design Tokens specification reached its first stable version on 2025-10-28, so token files are now a stable contract; at least one large open-source project ships a stylelint rule that enforces design-token use.
- **Remedy:** Stylelint rules that require tokens for colour, spacing, radius, shadow, font and motion properties; the same check on inline styles and on Expo style objects through ESLint.
- **AK-Core implication:** 14.9 parses export CSS for token compliance. Apply the same rule set to `apps/` and `libs/` in CI and to mobile style objects, with a ratchet that never lets the count of exceptions grow.
- **Source:** https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/ ; https://firefox-source-docs.mozilla.org/code-quality/lint/linters/stylelint-plugin-mozilla/rules/use-design-tokens/color.html (found by search, not opened) — **PARTIALLY_VERIFIED**

### RD-UXD-088 — Overflow and long-content checks
- **Problem:** Layouts break with a 60-character name, a 9-digit amount, an empty avatar or 200 % zoom.
- **Why it matters:** Demo data hides the defect; the client finds it in the first week of real use.
- **Remedy:** For each page run the matrix with hostile data sets (longest, shortest, missing, mixed-direction, very large numbers) and assert no horizontal scroll, no clipped text and no overlapping boxes.
- **AK-Core implication:** The seed generator already has edge cases. Add automatic detectors: `scrollWidth > clientWidth`, text boxes exceeding their container, and intersecting sibling boxes.
- **Source:** none opened — practitioner knowledge. — **UNVERIFIED**

### RD-UXD-089 — Audit in a fresh context, subtractively
- **Problem:** The agent that generated a page reviews its own page.
- **Why it matters:** The cited method separates generation (addition, with positive anchors) from audit (subtraction, in a new conversation with only the checklist) because the generator does not see its own defaults.
- **Remedy:** A reviewer with no generation history checks only for leakage, fake badges, unmotivated animation and filler copy, then the scorers of RD-UXD-002 run.
- **AK-Core implication:** Matches the writer ≠ reviewer rule; make "fresh context, screenshots plus checklist only" an explicit requirement of `ds-design-auditor` runs.
- **Source:** https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html (2026-12-12) — **VERIFIED**

## J. Durable trends versus fads

### RD-UXD-090 — A durability test for trends
- **Problem:** Each year's visual trend is adopted, then removed at cost.
- **Why it matters:** Trend-driven redesigns date quickly; the 2025 glass wave already has a documented usability cost, and model-driven sameness shortens the life of any popular look.
- **Remedy:** Adopt a trend only when it passes three tests: it is backed by a platform capability (not only a look), it survives the legibility and performance checks, and it serves the brand anchors. Likely durable in 2026: system-following themes and contrast modes, variable fonts, container queries, view transitions, native scroll-driven motion, restrained depth, strong typography. Likely fads when used as default: heavy glass, bento grids everywhere, neon gradients, scroll hijacking, cursor effects, decorative 3D.
- **AK-Core implication:** Encode the three tests in the anti-generic policy; keep the fad list in the ban list as "needs written reason", not as absolute bans. Native overlays are a case of "durable but not ready": Interop 2026 lists Anchor Positioning (carried over to improve reliability), dialog and popover additions (`closedby`, `popover="hint"`, `:open`), Container Style Queries and Scroll Snap as focus areas, so keep the tested overlay primitives now and add a yearly platform review to AK Default governance that decides which custom behaviours can be retired.
- **Source:** https://nngroup.com/articles/liquid-glass ; https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html ; https://webkit.org/?p=17818 (all opened) — **PARTIALLY_VERIFIED** (the Interop list is verified; the durable/fad classification is the author's judgement).

---

# Top 10 takeaways for AK-Core

1. **Anchor the scorecard.** Give each of the 11 criteria observable checks and score with at least 3 independent reviewers using the median; a single unanchored score cannot carry the word "premium" (RD-UXD-001 to 003).
2. **Add user-facing UX measurement.** Critical tasks with target success rates, SUS, SEQ and first-click tests on the static prototype; the spec has none today (RD-UXD-048 to 053).
3. **Positive anchors beat ban lists.** Require brand references and a domain style reference before generation, then audit in a fresh context; bans alone move the model to the next cliché (RD-UXD-020 to 022, 089).
4. **Go native-first on motion.** Cross-document view transitions for the static prototype, same-document transitions and CSS scroll-driven animations in the app, GSAP and smooth-scroll libraries by exception (RD-UXD-027 to 032).
5. **Treat INP as a field metric.** Add RUM with attribution and scripted-interaction timing; a lab budget alone does not show real responsiveness (RD-UXD-038, 039).
6. **Accessibility is the cheapest differentiator.** 95.9 % of sites fail automated checks; zero detected violations plus a short manual pass per critical flow puts a product in a small minority (RD-UXD-055 to 061).
7. **Legibility outranks style.** No text on uncontrolled backgrounds, stable labelled navigation, labels never removed for looks; the 2025 glass wave is the documented counter-example (RD-UXD-015, 016, 019).
8. **Build the heavy patterns once.** One form engine, one data table kit, one list-state service, one loader rule, one notification rule in the kernel, each with its states (RD-UXD-036, 064 to 070).
9. **Arabic and RTL quality is a craft of its own.** Script-specific type tokens, an icon mirroring manifest, bidi isolation and pseudo-localisation in CI (RD-UXD-010, 059, 078, 079).
10. **Make visual regression trustworthy.** One pinned rendering image, built-in stabilisers, and a three-layer comparison instead of one page-level pixel diff against the export (RD-UXD-084 to 086).

---

# Owner questions

Each question is answered by choosing one option. The recommended option is first.

**Q1. How should the design score be produced?**
- **A (recommended):** Anchored checks per criterion, 3 independent scorers, median score, spread above 10 points goes to you. *Reason: it removes single-reviewer noise at a small token cost.*
- B: Keep one scorer and the current unanchored scorecard.
- C: Anchored checks, one scorer.

**Q2. What is the default scroll and motion stack on public pages?**
- **A (recommended):** Native first (CSS scroll-driven animations and View Transitions); GSAP only on pages that declare a reason. *Reason: less main-thread work and less code, with a library still available for showpieces.*
- B: Keep GSAP + ScrollTrigger as the default on every public page.
- C: No scroll-linked motion at all; transitions only.

**Q3. Should smooth-scroll hijacking (Lenis) be on by default for public pages?**
- **A (recommended):** Off by default; a page can enable it through a recorded decision after touch, keyboard and reduced-motion tests. *Reason: it is the motion feature with the highest accessibility and performance risk.*
- B: On by default, as the spec says today.
- C: Banned completely.

**Q4. How expressive should the default look be?**
- **A (recommended):** A three-level setting chosen at brand intake (calm, balanced, expressive), default balanced. *Reason: research shows clear gains from emphasis but also a minority and whole sectors that need calm.*
- B: Always expressive, to stand out.
- C: Always calm and minimal.

**Q5. What is the rule for translucent "glass" surfaces?**
- **A (recommended):** Allowed only on navigation and toolbars, with an automatic contrast test over worst-case content and a solid fallback. *Reason: it keeps a modern material without the documented legibility failures.*
- B: Not allowed anywhere.
- C: Free use, decided per design.

**Q6. How far should mobile apps adapt to each platform?**
- **A (recommended):** Shared brand and tokens, platform-native navigation, sheets, pickers and back behaviour. *Reason: this is what "suited to their platform" means in award criteria and it lowers learning effort.*
- B: One identical custom interface on iOS and Android.
- C: Fully native look per platform with only colours and logo shared.

**Q7. When is a real-user usability round (5 participants on the static prototype) required before client approval?**
- **A (recommended):** Required for Standard and Full projects, optional for Lite. *Reason: it is the cheapest point to find flow problems, but it needs people and a few days.*
- B: Required for every project.
- C: Never required; agent heuristic review and walkthrough only.

**Q8. How strict are the UX metric targets (critical-task success ≥ 90 %, SUS ≥ 80, first-click ≥ 80 %)?**
- **A (recommended):** Reported at every gate, warning only at first release, hard requirement from the second release. *Reason: targets need one baseline before they can block.*
- B: Hard gate from the first release.
- C: Reported only, never blocking.

**Q9. How should real-user performance (INP, LCP, CLS) be collected?**
- **A (recommended):** A small first-party collector in the kernel that stores the data in the product's own backend. *Reason: field data without sending user data to a third party.*
- B: Lab measurement in CI only.
- C: A third-party monitoring service chosen per project.

**Q10. What is the default accessibility target?**
- **A (recommended):** WCAG 2.2 AA plus two stricter rules: 44 px touch targets on touch layouts and zero detected automated violations of any severity. *Reason: AA is the legal norm in most markets and the two extras are cheap and visible.*
- B: WCAG 2.2 AA exactly.
- C: WCAG 2.2 AAA wherever technically possible.

**Q11. How much manual accessibility testing per release?**
- **A (recommended):** Keyboard and screen-reader pass on the critical tasks only (one desktop and one mobile reader). *Reason: automated tools miss a large share of problems, and critical tasks carry most of the risk.*
- B: Automated checks only.
- C: Manual pass on every page.

**Q12. How strict is visual regression between approved design and built frontend?**
- **A (recommended):** Three layers: strict per component, structural per page, tolerant full-page diff reviewed by a person. *Reason: page-level pixel equality between two different code bases is not reachable and causes noise.*
- B: Strict pixel comparison of full pages.
- C: Screenshots stored as evidence only, no automatic comparison.

**Q13. What happens when the "machine-made look" check finds a banned pattern?**
- **A (recommended):** It blocks Design QA unless the page carries a written reason linked to the brand references. *Reason: clients recognise the look, and a reason keeps legitimate uses possible.*
- B: Advisory warning only.
- C: Absolute ban with no exceptions.

**Q14. How is the UI-only client prototype built?**
- **A (recommended):** Plain multi-page HTML and CSS from the design tokens with cross-document view transitions and minimal script. *Reason: it uploads anywhere, feels like an app in current browsers and matches the approved-export flow already in the spec.*
- B: The real Angular application with mock data, exported as static files, to reuse the code later.
- C: Both: plain HTML for approval, then an Angular mock build before integration.

---

# Source list

Opened and used (VERIFIED items):
- https://awwwards.com/about-evaluation
- https://webaim.org/projects/million/
- https://design.google/library/expressive-material-design-google-research
- https://nngroup.com/articles/liquid-glass
- https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/
- https://webkit.org/?p=17818
- https://web.dev/articles/optimize-inp
- https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html
- https://angular.dev/guide/routing/route-transition-animations (via Context7)
- https://angular.dev/guide/animations/migration (via Context7)
- https://playwright.dev/docs/test-snapshots (via Context7)
- https://playwright.dev/docs/api/class-pageassertions (via Context7)

Found by search, not opened (PARTIALLY_VERIFIED items):
- https://www.webbyawards.com/judging-criteria/
- https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- https://www.nngroup.com/topic/response-time/
- https://www.nngroup.com/videos/3-response-time-limits-interaction-design/
- https://nngroup.com/articles/skeleton-screens/
- https://builder.aws.com/content/3M2CqltW6KlyigfOOolCKaohj0D/stop-treating-a-spinner-as-a-default-design-loading-feedback-by-how-long-the-wait-is
- https://www.nngroup.com/articles/measuring-perceived-usability/
- https://www.bentley.edu/centers/user-experience-center/what-every-client-should-know-about-sus-scores
- https://handbook.gitlab.com/handbook/product/ux/ux-research/first-click-testing
- https://lyssna.com/guides/first-click-testing
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- https://www.agiledrop.com/blog/web-accessibility-just-got-worse-a-year-into-eaa-enforcement
- https://baymard.com/blog/checkout-flow-average-form-fields
- https://baymard.com/blog/cart-abandonment-rate
- https://nngroup.com/articles/data-tables
- https://design.workday.com/globalization/rtl-and-bidi
- https://doc.wikimedia.org/codex/main/style-guide/bidirectionality.html
- https://m2.material.io/go/design-bidirectionality
- https://engineering.atspotify.com/2019/4/right-to-left-the-mirror-world
- https://developer.android.com/about/versions/16/behavior-changes-16
- https://expo.dev/blog/edge-to-edge-display-now-streamlined-for-android
- https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/
- https://firefox-source-docs.mozilla.org/code-quality/lint/linters/stylelint-plugin-mozilla/rules/use-design-tokens/color.html

Named without URL (UNVERIFIED items; no page opened, no URL asserted): Nielsen's usability heuristics and five-user article (NN/g); the cognitive walkthrough method (Wharton et al., 1994); the HEART framework paper (Rodden, Hutchinson, Fu, 2010); MeasuringU benchmarks (Sauro); WCAG 2.2 success criteria 1.4.4, 1.4.10, 2.2.1, 2.3.3, 2.4.7, 2.4.11, 4.1.3; Material Design motion and dark-theme guidance; Apple Human Interface Guidelines; Unicode CLDR plural rules; Hoober's phone-holding study (2013); Few, "Information Dashboard Design"; Wroblewski, "Web Form Design".
