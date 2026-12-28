# Plan: AK Default 2.0, first skills, light rules, final file order, copy guide (revision 2, approved)

> Approved by the owner on 2026-12-25 with five edits, which are already in the text below: protected files (F18, T0.3), copy rehearsal (T4.7), project words (F6, T4.6), two home pages (T1.8, section 3), order until the usage reset (section 4). Decisions: `docs/change-requests/CR-046-ak-default-2-and-light-rules.md`. Live state: `ai/HANDOFF.md`.
>
> **Changed by the owner on 2026-12-25 (PD-158 to PD-163).** These win over the text below: no pause and no 80% rule; reviews by a fresh `independent-reviewer` whenever Codex does not answer (T0.10, T1.9, T5.3), and the bar of every review is "no blocker, major or high finding open"; new task T0.11; ten more components in wave 2; T1.5 also takes the open major rows of the problem register; T5.6, the owner blocks for the release and the copy.

## Context

AK-Core must be ready to be copied once into a private repository for the first project, then parked. Today the design system is accurate but its pages look like wireframes, the process is slower than the work, and a newcomer cannot find the way in. This plan finishes AK Default 2.0, writes nine skills, puts the light rules into force, fixes the real problems found on the new `main`, orders the files, and ends with a tested one-page copy guide.

**Short names**

| Name | Means |
|---|---|
| `DS/` | `design/ak-default/` |
| `SRC/` | `design/ak-default/source/` |
| 2.0 branch | `agent/claude/ak-default-2.0`, created from `origin/main` at `f37f0e4` |
| Integrator | the main conversation; the only one that joins branches and commits generated files |
| Related checks | build, type check, and the browser gate for the changed cards only |
| Gate | the automatic checks of the design system |

---

## 1. State, checked on the new `main` (`f37f0e4`)

| Fact | Result |
|---|---|
| Pull requests | 3 to 31 merged, none open |
| `design/ak-default` | Same tree (`a398561`) that the 1.0.1 gate tested. 1.0.1 can be signed now |
| Signing key | GitHub shows the 1.0.0 tag as Verified. BLK-002 closes; the step leaves your list |
| Tags | Only `ak-default-v1.0.0`. So pull request A keeps its hold for now |
| Security alerts | Two open, both medium, one package (`minimatch`), only in the private Expo reference kit |
| Links, secrets | 0 broken links, 0 secrets |
| Project folder | Still on `agent/claude/phase-a-state`, all of it in `main`. The only untracked item is `.playwright-mcp/`, screenshots I made |
| Local branches | 13 hold commits that exist only on this laptop |
| Other sessions | None is writing. One idle Claude session was open in this folder last night; please close it |

**Differences from your first message that still matter**

- `components.css` is ordered by build batch, not by family. It is cut into small ordered files, so the built CSS stays identical and each file still belongs to one family. `docs.ts`, `inventory.ts` and `model.ts` cause the same collisions and are split too.
- A token that no card uses fails the build. Wave 0 fixes the new names in a contract file; wave 1 adds each token with its use.
- The word gate refuses "booking". Pages in AK-Core say "choose a time" and "appointment".
- CR-031 says "removes no card name" and also "joins four state cards". The four stay, and `TemplateStates` is added.
- The guard that refuses safe commands is your **global** one in `~/.claude/hooks`, not the one in this repository. I may fix its source here, but only you can install it.
- Dynamic workflows are off. They stay off.

**Not run today:** the build, negative tests and behaviour tests on this exact commit. They need a writable copy, which plan mode does not allow. They are the first step of T0.5. The render check of the weak cards is also open: I saw two pages myself, and the others were judged from their code. T0.7 closes that.

---

## 2. Problems found, and what happens to them

One pass, three readers.

### Fix (mine, after your approval)

| # | Problem | Evidence | Fix, and the check that fails without it | Task |
|---|---|---|---|---|
| F1 | The gate never tests the real fonts | `DS/qa/run.ts:70-71` | Load the shipped files; removing one font fails | T0.6, T1.1 |
| F2 | A broken local image would pass | `run.ts:490-493` | Serve the folder; a wrong image path fails | T0.6 |
| F3 | Split runs would hide old exceptions and look like full runs | `run.ts:664-666` | Each part lists its cards; a missing part or stale exception fails | T0.6 |
| F4 | One Arabic letter satisfies the Arabic check; content off the start edge is often missed; hit areas are not checked for overlap | `run.ts:551`, `:556`, `:242` | Fix with a must-fail card for each | T0.6 |
| F5 | Dark-mode exports are not compared; text with a "-disabled" name or a fallback skips the contrast check | `SRC/build.ts:730`, `SRC/checks.ts:129-131` | Compare all modes; a wrong dark value and a low-contrast fallback fail | T0.9 |
| F6 | The copy rule refuses "Create account" and "Reset password" | `SRC/templates/content.md.tpl:28-29`, `checks.ts:476-485` | Limit the words to their wrong use; both labels pass, a lone "Create" still fails. "Pending", "Approved", "Log in", "Retry" and "Add request" are refused by the glossary of `content.md.tpl`: they stay refused here, and in the copy the glossary of the project replaces ours (T4.6) | T0.9 |
| F7 | Only one theme is checked; colour, mode and font lists are typed by hand in several files | `build.ts:256-288`, `:679`; `checks.ts:154-156` | Derive them from the tokens; a second theme with bad contrast fails | T0.9 |
| F8 | Height queries are refused, but the small-screen fix needs them | `SRC/media-grammar.ts:6-7` | Allow them, with a pass and a fail case | T0.9 |
| F9 | The other checks that can miss a fault (PRB-DS-215, 220, 223, 224, 227, 231, 237, 245, 255) | `ai/PROBLEM-REGISTER.md:208-249` | Reproduce first, then fix. What cannot be reproduced goes to the backlog | T0.6, T0.9 |
| F10 | Menus, calendars and sheets are partly out of reach at 400% zoom (PRB-DS-266) | `ai/PROBLEM-REGISTER.md:260` | Fix the overlays; test at 320 × 256 px | T2.2 |
| F11 | Grey boxes and empty places: home, gallery, detail, video, map, logos, avatar; no navigation or footer in three templates; chart labels near 7 px on a phone. Seen on the look sheets of 2026-12-25: on a phone the empty hero picture pushes the headline of the home page below the first screen; the second picture of the detail page and the third number of the admin list stand alone at half width; empty bands around the charts | `SRC/components.css:955,1085,1093`; `TemplateDetail.html.tpl:5,16` | Real scenes and illustrations; chart text stays readable at 390 px | T1.8, T2.2–T2.4, wave 3 |
| F12 | State files list closed work as open and send you to old blocks | `STATUS.md:3,18,27,42-51,85,119-125,150-160`; `ai/prep/HANDOFF.md:7-15`; `BLOCKERS.md:6` | One true page; old records closed; every text points to the new block | T0.8 |
| F13 | Indexes and requests disagree with reality | `docs/README.md:12`; `CHANGELOG.md:48-54`; `CONFLICTS.md:36,72-74,95`; CR-029, 030, 039 line 9 | Correct them; close the conflicts that are already resolved | T0.8 |
| F14 | Old names in the agent instructions; the hook tests can damage the repository when started from a Git hook (PRB-SD-210) | `AGENTS.md:15`; `.claude/agents/codex-dispatcher.md:21` | In the one combined patch | T0.2 |
| F15 | The Stop hook stops work because of temporary files (three times today) | `.claude/hooks/stop-progress.sh:16-21` | Ignore temporary folders; ask once per batch | T0.1, T0.2 |
| F16 | The link check reads ignored folders and reports their faults | `tooling/validators/check-references.mjs:17` | Skip what Git ignores; an ignored broken link must not count | T0.4 |
| F17 | Safe quoted searches are refused | `tooling/claude/global/hooks/guard-bash.sh:44,111,129,232` | Narrow exception for read-only search tools; seven must-allow cases; all refusals retested | T0.3 |
| F18 | Protected files can be edited in other worktrees | `.claude/hooks/protected-paths.conf` | Match them at the root of a checkout or a worktree only, never in any folder: `design/ak-default/governance/` is generated and stays editable. Worktree cases in the hook tests | T0.3 |
| F19 | Review codes and history sit in shipped CSS and in `governance/`; 66 lines point to `ai/prep`; `DS-nn` codes are explained nowhere | `DS/exports/ak-components.css`; `DS/governance/qa-report.md` | Exports carry no review codes; the copy starts with a short origin note; one table explains the codes | T1.5, T4.4, T4.7 |
| F20 | More than words would block a real project: currency, language list, brand words, product name, release status | `build.ts:330,334,400,760`; `checks.ts:484,545` | One project settings file (section 5) | T4.6 |
| F21 | The design system README hides the start | `DS/README.md` | Start first, history last | T4.4 |

### Backlog (true, harmless now)

| Item | Reason |
|---|---|
| `minimatch` alerts (PRB-DS-267) | No fix without an untested major version; the kit is private and only type-checked. The row is corrected to two alerts |
| The remaining rows of the 41 old findings | Each gets one line with its reason in T0.9 |
| Daily-report faults (PRB-SD-002, 205, 206) | Real, but not part of this goal |
| Codex sandbox rows (PRB-SD-029, 190, TG-004) | Depend on the setup work that waits |
| Missing planned paths in the specification | Names of things not built yet |
| 20 setup and general rows; conflicts 001, 006, 015, 019, 024, 026, 034, 035 | No effect on 2.0 or the copy |

### Yours

| Item | My recommendation |
|---|---|
| Combined owner patch | Run the one block |
| Guard patch, and its installation in `~/.claude` | Accept; it is separate, so you can refuse it alone |
| CR-034 patches | **Still valid, not replaced, not needed now.** Leave them until after the copy. They are not in the block |
| Home page: calm or bold | At the look check |
| Deletions in wave 4 | From the table I give you |

---

## 3. Design direction: "Editorial calm, real content"

**The product itself is the picture.** Grey boxes are replaced by small live scenes built from our own components (a request card, a timeline, a chart). They work in Arabic, dark mode and any theme, and need no photos or generated images. I chose it over a photo-led style, which needs images we do not have, and over a bold gradient style, which our own rules reject as generic.

| Lever | What makes a page look finished |
|---|---|
| Type | Real shipped fonts, a clear jump between headline and text, Arabic sized on its own |
| Space | Main message and action fit in the first screen; dense and open sections alternate |
| Colour | Warm paper, petrol for action, brass on at most 3% of the page; dark mode with visible layers |
| Motion | Short and purposeful, three levels, exactly three signature moments: landing hero, end of onboarding, checkout success |
| Illustration | Eight line-and-plane SVGs in code, coloured by tokens, mirrored for Arabic when they have a direction |

**Look check:** two home pages on the same tokens and components. They differ in layout and composition, not only in headline size, contrast and motion. Before drawing: look at five current, highly regarded product sites and write five lines on what makes each feel new; copy nothing. The bold page is the most modern one that our tokens allow. Today's home page is shown beside both.

| | Calm | Bold |
|---|---|---|
| Composition | Editorial column, scenes beside the text | A live product scene is the hero; the page is built around it |
| Type | Balanced headline | Very large headline, stronger weight contrast |
| Contrast | Paper background throughout | Dark full-width sections against paper, depth in dark mode |
| Motion | Standard level | Expressive level, one scroll sequence |
| Arabic headline | IBM Plex Sans Arabic | The same, with Amiri shown beside it once |

You pick one. The other is not joined and not built further. My recommendation for the Arabic headline is Plex; Amiri reads like a book.

---

## 4. Task graph

After T0.4 it lives in `ai/waves/ak-default-2.0.json`, where a script checks it. "C" is a Claude subagent, "X" is Codex, "I" is the integrator. Risk: S small, N normal, H high. Effort: L, M, H.

**Shared files.** Generated files, `SHA256SUMS`, `qa/aria/`, `qa/cards.json`, `icons.ts`, `copy-exceptions.json`, lockfiles and the catalog belong to the integrator. The engine files are `SRC/build.ts`, `SRC/checks.ts`, `SRC/media-grammar.ts`, `DS/qa/run.ts`, `DS/qa/negative.test.ts` and `DS/qa/package.json`; the table names one owner at a time. Everyone else sends that owner a request.

### Wave 0: base

| id | Task | Needs | Owns | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T0.1 | CR-046: your decisions, replacing parts of CR-031, 038, 039 and PD-084, 139, 144. Catalog: proposed skills and load limit. Correct the plan's limits. `.scratch/` in `.gitignore`, its rule in `docs/STRUCTURE.md`, browser output sent there | – | `CR-046*.md`, `docs/spec/`, `.gitignore`, `.mcp.json`, `docs/STRUCTURE.md`, `ai/waves/ak-default-2.0-plan.md` | I | N/M | Links, secrets, `git check-ignore .scratch/notes` | No line in unprotected files disagrees with the new rules |
| T0.2 | **One combined owner patch:** CR-029, CR-038, the hook-test patch, the new rules in `AGENTS.md` and `CLAUDE.md`, project effort, `worktree.baseRef`, Stop and session-start hooks, and their source copies. One copy-ready block | T0.1 | `docs/change-requests/CR-046-owner.patch` | I | H/H | Applied on `f37f0e4` in a test clone; `test-hooks.sh`; the block itself against a stand-in for GitHub | All hook tests pass; two reviewers; the block stops at the first error, deletes and merges nothing |
| T0.3 | Guard patch, separate: safe quoted searches (global guard source), protected files at the root of every checkout and worktree (project hook); must-allow cases: `design/ak-default/governance/` and the source copies under `tooling/claude/project/`. Its own block, with a backup of the old guard before you install the new one | T0.2 | `CR-046-guard.patch` | I | H/H | `test-guard.sh` (272 cases today) and `test-hooks.sh`, with new allow and refuse cases | Every old refusal still refuses; two reviewers |
| T0.4 | Wave scripts: check the graph, refuse files outside `owns`, refuse zero tests. Link check skips ignored folders | – | `tooling/waves/`, `check-references.mjs` and its test | X | N/M | `node --test` on both | One must-fail test per script |
| T0.5 | First the baseline: build, negative and behaviour tests on the untouched commit. Then split CSS, card docs, inventory and tokens into ordered files, and write the contract of new token names | T0.1 | `SRC/components.css`, `SRC/css/`, `SRC/docs.ts`, `SRC/docs/`, `SRC/inventory.ts`, `SRC/model.ts`, `SRC/tokens/`, `SRC/build.ts` | C | N/M | SHA-256 of every generated product file before and after | Hashes identical |
| T0.6 | Browser gate in parallel parts with a strict merge; F1 to F4 and the runner part of F9. **Owns `DS/qa/package.json`, including the lines for `show` and `look`** | T0.5, T0.7 | `DS/qa/run.ts`, `qa.ts`, `package.json`, `negative.test.ts`, `ds-qa-round.sh` | C | N/H | One serial run against six parts on the same tree, before the new checks are added | Same counts and findings; each new check has a must-fail case |
| T0.7 | Viewer (all cards, also from a phone on the same Wi-Fi) and look sheets (Arabic/English, phone/desktop, light/dark). Hands its script lines to T0.6 | – | `DS/qa/show.ts`, `DS/qa/look.ts` | X | N/M | Runs on 2 cards; an unknown card fails | A sheet of the 11 templates and 20 page components; I look at it and add what the code reading missed |
| T0.8 | True state: `STATUS.md` as one page, live state in `ai/HANDOFF.md`, a pointer at the top of the old handoff, F12 and F13, BLK-002 closed, your decisions recorded | T0.1 | `STATUS.md`, `ai/HANDOFF.md`, `ai/prep/*.md`, `docs/README.md`, change-request index and status lines, `CHANGELOG.md`, `README.md:35` | I | S/M | Links; search for "pull request 28", "#28", "BLK-002" as open | No active text sends you to an old block |
| T0.9 | Truth of the build checks: F5 to F8, the rest of F9 | T0.5, T0.6 | `SRC/build.ts`, `SRC/checks.ts`, `SRC/media-grammar.ts`, `content.md.tpl`, `negative.test.ts` | C | N/H | `negative.test.ts`, related checks | Each finding fixed with a failing case, or in the backlog with its reason |
| T0.11 | Language check: Arabic letters in changed lines outside an allow list, in file names and in commit messages fail; also for the text of a pull request | – | `tooling/validators/check-language.mjs`, its allow list and test | C | N/M | `node --test` | A sentence in a document, a comment and a commit message each fail |
| T0.10 | Independent review of wave 0, one fix pass, pull request A | T0.1–T0.9, T0.11 | – | X, I | N/H | Related checks after the fixes | Pull request A is open; on hold only if the 1.0.1 tag does not exist yet |

**Order until Saturday 26 December 2026, 05:00 Cairo:** T0.1, T0.2, T0.8, T0.5, T0.6. Codex works on T0.4 and T0.7 beside them. T0.3, T0.9 and T0.10 follow only if usage allows, otherwise first thing after the reset. T0.9 is finished before wave 1. If the review of wave 0 did not cover T0.3 and T0.9, T1.9 does.

### Wave 1: foundations and look check

All tasks also need T0.9.

| id | Task | Needs | Owns | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T1.1 | Fonts and type: ship the pinned files with licences; tune Arabic and Latin sizes | T0.10 | `DS/exports/fonts/`, `SRC/tokens/type.ts`, `SRC/css/type*`, `type.md.tpl` | C | N/H | File hashes; the browser reports the shipped face; no outside request | A run without the Arabic font fails |
| T1.2 | Motion: tokens, three levels, reduced motion | T0.10 | `SRC/tokens/motion.ts`, `SRC/css/motion*`, `motion.md.tpl` | C | N/M | Build, reduced-motion check | Each level is used by at least one card |
| T1.3 | Chart tokens; `ChartKit` moved to them | T0.10 | `SRC/tokens/chart.ts`, `SRC/css/chart*`, `data.md.tpl`, ChartKit preview | C | N/M | Contrast and colour-blindness gates, four modes | No new exception |
| T1.4 | Themes: spacing and motion slots, second demo theme, theme check | T1.1, T1.2 | `SRC/tokens/theme.ts`, `SRC/theme-check.ts`, `brand.md.tpl`, ReskinDemo preview | C | N/M | Both themes pass in four modes | An unknown property fails |
| T1.5 | Engine: contrast report (APCA), page speed (LCP, CLS), alias check, no review codes in exports; the open major rows of the problem register (PD-163) | T0.10 | the engine files | C | N/H | `negative.test.ts`; exports equal apart from comments | Values written for every template |
| T1.6 | Visitor preferences (text size, motion, contrast), skip link, container-query base | T1.1, T1.2 | `SRC/css/preferences*`, `SRC/css/layout*`, `DS/exports/web/`, Preferences card | C | N/M | A choice survives reload and never lowers the system setting | Works by keyboard in both languages |
| T1.7 | Illustration rules, two samples | T0.10 | `DS/exports/illustrations/`, `SRC/illustrations.ts` | C | N/H | Four modes, both directions, licence record | They look like one family |
| T1.8 | Two home pages, calm and bold, different in layout and composition (section 3). Five lines on each of five current product sites first. Bold: live product scene as the hero, one scroll sequence, depth in dark mode. Each writer has its own branch; **only the one you pick is ever joined** | T1.1, T1.2, T1.4, T1.7 | TemplateWebHome and Hero previews, `SRC/css/page-home.css`, `SRC/docs/page-home.ts` | C, C | N/H | Related checks, page speed and the look sheet, for both, beside today's page | **Look check:** you pick |
| T1.9 | Codex review of wave 1: engine, tokens, fonts, themes, and T0.3 and T0.9 if the wave 0 review did not cover them. Blockers only are fixed | T1.1–T1.7 | the files with a blocker, while no other task owns them | X, I | N/H | Reproduced findings; related checks | No blocker open **before wave 3 starts** |

### Wave 2: component families

Every family gets new tokens, all states, container queries where needed, and motion with a reduced version. "Owns" means the previews, CSS files and docs file of that family.

| id | Task | Needs | Owns | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T2.1 | Forms: fields, pickers, upload, buttons. New: `ChoiceCard`, `ChoiceChips`, `MoneyField` | T1.1, T1.2, T1.6 | forms | C | N/M | Related checks | No open finding |
| T2.2 | Overlays first (F10), then navigation and footer after your pick; phone components on the web. New: `StickyActionBar`, `NotificationCentre` | T1.2, T1.6; its second half also T1.8 | navigation, overlays, app shell | C | N/H | Related checks; 320 × 256 px | Every menu is reachable at 400% zoom |
| T2.3 | Tables, numbers, ECharts adapter for five chart types. New: `PriceBreakdown`, `MonthCalendar` | T1.3, T1.5 | data, `DS/exports/charts/` | C | N/H | At most 200 KB compressed; title, summary and table for each chart | Colours come from tokens in four modes |
| T2.4 | Long text, byline, table of contents, post card, media scenes, avatar photo, map, video; six illustrations. New: `CardRail`, `MediaViewer`, `ChatThread` | T1.7, T1.8 | content, illustrations | C | N/H | Related checks; licence record | No grey placeholder left |

### Wave 3: pages

All tasks need T1.9. Each page ships in both languages, with loading, empty and error states where they apply, in simple language.

| id | Task | Needs | Owns | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T3.1 | Public: pricing, about, contact, article, blog, legal, search | T2.1, T2.2, T2.4 | public pages | C | N/H | Related checks, look sheet | All seven on the wave page |
| T3.2 | Account: sign-in, onboarding, profile, settings, notifications | T2.1, T2.2, T2.4 | account pages | C | N/H | Same | All five on the wave page |
| T3.3 | Work: dashboard, admin list, admin detail, detail, form flow, assistant; refresh document, app home and the four old state cards | T2.1–T2.4 | work pages | C | N/H | Same, usable at 390 px | All on the wave page |
| T3.4 | Checkout; choose a time, review, confirmation; 404, 500, maintenance, session expired; states page | T2.1, T2.2, T2.4 | transaction and system pages | C | N/H | Same | All on the wave page |
| T3.5 | Four neutral recipes; both themes on every pattern | T3.1–T3.4 | `SRC/templates/recipes.md.tpl` | C | S/M | Contrast, both themes, four modes | No component CSS inside a theme |
| T3.6 | Angular and Expo kits follow the new tokens (navigation and phone parts of T2.2 come with T3.7) | T1.9, T2.1 | `DS/platforms/` | C | N/M | `npm run platforms` | Both kits pass |
| T3.7 | *Preferred, only if it delays nothing:* product, cart, email, invoice, more kit components | T3.4, T3.6 | commerce pages; `DS/platforms/` after T3.6 | C | N/M | Related checks | Shipped, or on your list |

### Skills: beside waves 1 to 3

They take a writer slot only when one is free. Under 100 lines each, one runnable check, three real prompts with and without the skill. Files: `.claude/skills/<name>/` and the source copy in `tooling/claude/project/skills/<name>/`.

| id | Skills | Needs | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|
| S1 | `ak`, `ak-review` (from drafts that passed), `ak-debug` | T0.10 | C | N/M | Six runs per skill | Better with than without, or rewritten once |
| S2 | `ak-run-waves`, `ak-prototype` | T1.8 | C | N/M | Same | Same |
| S3 | `ak-art-direction`, `ak-copy-ar-en` | T1.8 | C | N/H | Same | Same |
| S4 | `ak-page-map`, `ak-slice` | first joined page of wave 3 | C | N/M | Same | Same; at most 12 project skills visible |

### Wave 4: final order of files (half a day at most)

| id | Task | Needs | Owns | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T4.1 | One table of real problems; half-page rule for names and places | wave 3, S1–S4 | `docs/STRUCTURE.md` | I | S/M | Links | You have the table. Moves in scope go on; deletions wait for you |
| T4.2 | Script that keeps documents out of the root | – | `tooling/validators/check-root.mjs`, its test | X | S/L | Must-fail test | A BRS in the root fails |
| T4.3 | Moves with `git mv`, small groups, references in the same commit, old-to-new table | T4.1 | the moved paths | I | N/M | Links; search for each old path; CSS hash | No old path in active files |
| T4.24 | Second owner patch, split from T4.3 (PD-171): time rule of 6, rules for plans and short requests, skill rows, hook lines of T4.9 and S5, two refusals in `guard-bash.sh` with test cases | T4.3 | `docs/change-requests/CR-046-owner-2.patch` | I | H/H | Hook tests in a clone with the patch; two reviewers | The owner has applied it and the hook tests pass |
| T4.25 | CR-047, approved on 2026-12-26 (PD-173): the new text of P21, and one form of Codex review, the pack; the modes `diff` and `path` go | T4.13, T4.24 | `tooling/agents/`, `tooling/review/`, P21 and A.2 in the specification, `agent-kit/` | C | H/H | Tests of the adapter and of the pack, hook tests, links; two reviewers | The adapter knows only the pack, and no active file names the old modes |
| T4.26 | The audit script of the design system builds review packs, each limited to the files of its part (it used the mode `path`, which CR-047 removed) | T4.25 | `tooling/review/`, `tooling/validators/ds-codex-audit.sh` with its test, `tooling/validators/README.md`, `agent-kit/prompts/` | C | H/M | Tests of the pack, the adapter and the script; three real packs, nothing sent; two reviewers | The audit gives the adapter one valid pack for each part, and one refused part fails the audit |
| T4.27 | The copy goes into a repository that already holds files | T4.26 | `tooling/copy/make-copy.mjs`, `tooling/copy/check-copy.mjs`, `tooling/copy/copy.test.mjs`, `docs/copy-guide/` | C | H/M | `copy.test.mjs` with a target that has its own history, documents and ignore file; two reviewers | Every clash is listed first and nothing is written; without a clash the copy is made and no file of the target changes |
| T4.28 | The missing parts of the debug kit: error adapter with source maps, spans, metrics, alerts with runbooks | T4.26 | `tooling/copy/debug-kit/`, `tooling/copy/skeleton/`, `docs/standards/11-logs-and-traces.md` | C | N/M | Tests of the kit and the skeleton; the pinned local stack really started; fault cases 1 and 3 found again with the commands | A planted browser error shows its source line, and one alert fires and names its runbook |
| T4.29 | Lessons travel to agents and sessions, one clean-up pass per batch, open owner items on the progress page | T4.26 | `.claude/skills/ak-run-waves/`, `.claude/skills/ak-review/`, `tooling/claude/project/skills/ak-run-waves/`, `tooling/claude/project/skills/ak-review/`, `tooling/session/`, `tooling/copy/manifest.json`, `tooling/copy/scripts/report/` | C | N/M | Tests of the session tools, the report and the copy; the skill check | A lesson logged in one session stands in the next brief and in the report of a project |
| T4.30 | The missing rehearsals: the whole way once, a mistake that does not repeat, one feature switched off | T4.27, T4.28, T4.29 | `tooling/evals/` | C | N/M | One stored result per step, run by fresh agents in a copy | Unclear request to client report runs through; the second session does not repeat the logged mistake; the switched-off feature refuses and the critical flow works |
| T4.4 | README per main folder (40 lines at most), decision index, table of `DS-nn` codes, `DS/README.md` rewritten | T4.3 | folder READMEs | C | S/M | Every command in them is run | All pass |
| T4.5 | Root `README.md` (150 lines at most), `STATUS.md` (one page) | T4.4 | those two files | I | S/H | Every command is run | All pass |
| T4.6 | **Project settings file** (section 5) | T4.3 | `SRC/project-settings.json`, `SRC/build.ts`, `SRC/checks.ts`, `negative.test.ts` | C | N/H | AK-Core output identical; a missing, broken or emptied file fails | A page with "Pending", "Approved" and one refused domain word is refused here and builds with the settings and the glossary of the copy |
| T4.7a | Copy tool, manifest, copy check, guide, split from T4.7 (PD-172) | T4.4, T4.6 | `docs/copy-guide/`, `tooling/copy/` | C | N/H | Tests of the tool; rehearsal in a clone that has the second owner patch | The copy is made, built and checked with one command each |
| T4.7 | Final rehearsal with a page and two documents by fresh agents | T4.7a, T4.24, T4.25 | `docs/copy-guide/`, `tooling/copy/` | C | N/H | Rehearsal in a new temporary folder **outside** the repository, with its own `git init` and first commit: `ds-qa-round.sh` and `ds-checksums.sh` ask Git for the root, so inside `.scratch/` they would check AK-Core. Copy, build, checks, and a page with "Pending", "Approved" and one refused domain word | The copy builds, its links work, its own words pass. A fault placed only in the copy fails the rehearsal |
| T4.8 | Fresh-reader test: ten questions, three files at most each | T4.5, T4.7 | – | new C | S/M | Ten answers | Each miss fixed once and asked again |

### Wave 4, second part: the 28 points of the owner (PD-164)

Approved on 2026-12-25. Each task starts as soon as its needs are done, beside waves 1 to 3, on its own files. All of them are finished before the private copy is made. Where this table and the one above differ, this one and the graph win. Writers are Sonnet.

| id | Task | Points | Needs | Owns | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T4.9 | Context meter with handover, run log, quick stop check | 2, 8, 15 | T0.10 | `tooling/session/` | N/M | Unit tests with a real transcript sample; a small session filled past the limit | A session past 80% gets the handover text without stopping; the hook lines are ready for the owner patch (T4.24) |
| T4.10 | Project edition of the agent files and the first-day list | 11, 12 | T0.10 | `tooling/copy/edition/` | H/M | A script finds no AK-Core-only rule, no link out of the copy and no reliance on protected branches | `AGENTS.md` of the copy has about 100 lines, one short file per area, a marked place for the licence text |
| T4.11 | Document tree of the copy: folders with README, templates, index, new-item commands, document checks | 13 | T0.10 | `tooling/copy/tree/`, `tooling/copy/scripts/docs/`, `docs/standards/07-system-design.md`, `docs/standards/08-architecture.md`, `docs/standards/09-implementation-plan.md` | N/M | One of each kind made by command passes all checks; must-fail tests for a wrong place, a missing index entry, a dead link, a clash with an existing file | Any answer is three files away; own IDs of a project are accepted |
| T4.12 | Master plan: layout, templates, built pages, checks | 27 | T4.11 | `tooling/copy/plan/`, `tooling/copy/scripts/plan/` | N/M | Must-fail tests: circle, missing part, double ID, feature without task, built page changed by hand | A sample plan with two rounds builds its pages from the task heads only |
| T4.23 | Master plan, second part: working plans per person, one plan only, open gaps named (mock data, requirements without a feature), how to test one part alone | 27 | T4.12 | `tooling/copy/plan/`, `tooling/copy/scripts/plan/` | N/M | Must-fail tests: page on mock data, requirement without a feature, second plan file, part page without its test command | Nothing of point 27 is left; the names of open gaps stand in the built pages |
| S5 | Skill ak-plan with the plan standard, its check and the start prompt | 22, 24 | T4.12, S1 | `.claude/skills/ak-plan/`, `tooling/claude/project/skills/ak-plan/`, `docs/standards/10-plan.md` | N/M | Six runs; the check refuses an open question; a fresh reader names the first step from the prompt alone | Better with than without; the way to end plan mode without a start is tested and written in one line |
| T4.13 | One review done properly: review pack, findings schema with coverage, prompt P21 | 25 | S1, T4.12 | `tooling/review/` | N/M | The pack command refuses results of another commit; six planted faults and one false alarm | The three kinds of reviewer (Codex, Claude, person) use one core list |
| T4.14 | Progress page, feature states, client report, client notes | 24, 26 | T4.12, T4.13 | `tooling/copy/scripts/report/` | N/M | Preview writes nothing; text written by a person survives; only reviewed work is ready | One script runs after a passed review; sending stays with the owner |
| T4.15 | Reply style ak-report in the new shape | 20 | T0.10 | `.claude/output-styles/ak-report.md`, `tooling/claude/project/output-styles/ak-report.md`, `tooling/claude/global/output-styles/ak-report.md` | S/M | Copies equal; three sample replies | English only, result first, NEEDS YOU block last |
| T4.16 | Walking skeleton: api, worker, web, PostgreSQL, queue | 17 | T4.10 | `tooling/copy/skeleton/` | N/H | One command on a clean folder; one test of the flow page, database, queue job | Runs with `tenant_id`, one trace and the module borders; no business feature |
| T4.17 | Debug kit: log format, error catalogue, trace and errors commands, local stack, device simulator | 14 | T4.16 | `tooling/copy/debug-kit/`, `docs/standards/11-logs-and-traces.md` | N/H | Four planted faults, one only in the browser; a fresh agent finds each from the traces | Standard of two pages at most, pinned stack, runbook template |
| T4.18 | Patterns of a large and sensitive system: one standard, the marked ones shown in the skeleton | 23 | T4.17 | `docs/standards/12-system-patterns.md`, `tooling/copy/skeleton-patterns/` | H/H | A switch, a refused migration, the race test, the load limits | Only what the specification does not say yet is written |
| T4.19 | How we write code here: one page, lint borders, file size and duplicate check, comments | 16 | T4.18 | `docs/standards/13-code.md`, `tooling/copy/code-rules/` | N/M | Must-fail tests for a crossed border and a file that is too long | The skeleton passes its own rules |
| T4.20 | One finished page of 2.0 in the web app of the skeleton, both languages; list of missing Angular and Expo components | 18 | T4.19, T3.1, S4 | `tooling/copy/page-example/` | N/M | Look at the page in both languages on phone and desktop | Steps and time are in ak-slice; mock data in one typed place |
| T4.21 | Owner block for the global settings, prepared only | 19 | S1, S2, S3, S4, S5, T4.9, T4.13, T4.15 | `tooling/global-settings/` | H/H | Run against a stand-in home folder, with undo | One table: what, why, what it changes, undo; two reviewers; the owner runs it |
| T4.22 | Evaluation set of 14 real tasks | 7 | S1, S2, S3, S4, S5, T4.10, T4.13 | `tooling/evals/` | N/M | Fresh sessions with a clean copy; pass or fail by script where possible | Failed cases fixed once and run again; time, commands and tokens recorded |

- Points 1, 3, 4, 5, 6 and 8 are ways of working. They are in force now; the brief of every agent holds what concerns it. The time rule of point 6 enters `AGENTS.md` with the owner patch (T4.24).
- Points 9 and 21 are part of S1. `ak-review` gets point 25 from T4.13, `ak-debug` gets the trace part from T4.17, and `ak-slice` gets the steps of T4.20; the integrator joins these edits.
- The owner patch (T4.24) also carries the lines of S5: in `.claude/settings.json` a `PreToolUse` hook, matcher `ExitPlanMode`, command `node .claude/skills/ak-plan/plan.mjs hook` (from then on every plan of plan mode needs the format of standard 10); in `CLAUDE.md` the row "A plan, a change of a plan, the start prompt: `ak-plan` skill"; in `AGENTS.md`: "Before any plan, read what exists, then ask the owner everything only the owner can answer. No plan is written while an important question is open. Subagents return their questions; the lead asks once. Running approved plans go on."
- The owner patch (T4.24) also carries the rows of S1 to S4 for the tool table of `CLAUDE.md`, one row each: `ak` (where the work stands, what waits for the owner, continue, or a short request), `ak-review` (review of a finished batch, or what to do with findings), `ak-debug` (something broken and the cause unknown), `ak-run-waves` (run a task graph with parallel writers, join tasks, handle a failed task), `ak-prototype` (a clickable first slice to try on a phone the same day), `ak-art-direction` (a look before pages are built: two compositions, the owner picks), `ak-copy-ar-en` (interface text in Arabic and English), `ak-page-map` (which pages the requirements need, what each needs, in which order), `ak-slice` (one page built to the data and back, then one hardening pass). In `AGENTS.md`: "A short or vague request: build the context first (state, code, tests, decisions), say in two lines what you understood, write your defaults as assumptions, and ask only when two readings lead to really different work, or the step costs money, touches real data or cannot be undone."
- With S2 to S4 the project has 13 skills, one over the limit of 12. `codex-review` is then hidden from the list, because `ak-review` covers it.
- Point 10 is part of the rehearsal of T4.7. T4.8 follows in the same rehearsal copy.
- Point 28 is T4.5. It is the last task of the wave, about 250 lines, and the reader of T4.8 proves it with the README alone.

### Wave 5: final gate

| id | Task | Needs | Owns | By | Risk/Effort | Check | Done when |
|---|---|---|---|---|---|---|---|
| T5.1 | Version 2.0.0, changelog, phone-test script | wave 4 | version strings, `CHANGELOG.md` | I | S/L | Build | Text says "not released yet" |
| T5.7 | Close PRB-DS-266 and the six minor findings that 1.0.1 promised to close before 2.0 (added 2026-12-26) | T5.1 | overlay styles, build gates, their checks | C | N/H | Behaviour and negative suites | Each finding has a check that failed before, or evidence that it was closed already |
| T5.2 | Full gate on the final tree | T5.1, T5.7 | – | I | N/M | `ds-qa-round.sh`, `negative.test.ts` | All pass on Node 24.23.0 |
| T5.3 | One Codex round in four parallel parts: components, pages, skills and docs, changes to wave 1 files since T1.9. One independent design audit | T5.2, T4.26 | – | X, auditor | N/H | Reproduced findings | What T1.9 reviewed and nobody changed is not reviewed again |
| T5.4 | One fix pass; re-check blockers; rerun the gate if product files changed | T5.3 | the affected files | I | N/H | Same gate | No blocker open. For the release the stricter bar holds (PD-080, PD-156): no major or high finding open either, and each open minor has a task and a target release |
| T5.5 | Pull request B and your phone test | T5.4 | – | I, you | N/M | Your record: iOS and Android, one form, one dialog, one grid | You decide |
| T5.6 | Owner block that signs and publishes 2.0.0, built like the one of 1.0.1; owner block or exact steps for the private copy with its own Git history; one closing page | T4.7, T5.4, T4.30 | `ai/waves/release-2.0/` | I | H/H | Both blocks run against a stand-in for GitHub, with fault cases | Two reviewers; the owner has both and the closing page |
| T5.8 | The release commit of 2.0.0 on the release pull request (pull request B was merged before it, on 2026-12-28 Cairo time): records, released names, texts, tests; before it the six minor points of the re-check of T5.6 (added 2026-12-27) | T5.6; the approval of the owner after T5.5 | the list in `ai/waves/release-2.0/owner-release.md` | C, I | H/H | `fill.sh` on the commit, full gate, negative and behaviour tests | Reviewed and pushed; the owner knows its id |

---

## 5. Two pieces explained

### The one owner block (T0.2)

- It replaces the block of PR 28. Every text that names the old one is corrected in T0.8.
- It makes a new branch from the current `main` in its own folder, takes the patch from the pushed 2.0 branch, and checks the patch's fingerprint.
- It applies the patch, runs the hook tests, commits, pushes and opens the pull request.
- It stops at the first error. It deletes nothing and merges nothing.
- It does not touch `design/ak-default`, so it cannot disturb the signing of 1.0.1.
- You get it in the message at the end of T0.2, ready to paste. The guard patch has its own block.

### Project settings file (T4.6)

| | AK-Core | The copy |
|---|---|---|
| Domain words | Full list, always on | Off or replaced, with a written reason |
| Glossary | Ours (`content.md.tpl`), always on | The glossary of the project replaces ours |
| Brand and payment words, currency, languages, product name, release status | AK-Core values | The project's values |
| File missing, broken or emptied | Build fails | Build fails |

A check here fails if AK-Core's own list is ever switched off or shortened. The copy guide holds the exact change for the copy.

---

## 6. Waves

| Wave | Runs together | Waits | Owner of the engine files | What you see at the end |
|---|---|---|---|---|
| 0 | Claude: T0.1 → T0.2 → T0.5 → T0.6 → T0.9, with T0.8 and T0.3 between the long test runs. Codex: T0.4 and T0.7, in files nobody else owns | T0.10 | T0.5, then T0.6 and T0.9 | The owner block, the guard block, pull request A, gate time before and after |
| 1a | T1.1, T1.2 | – | Integrator | – |
| 1b | T1.3, T1.4, T1.5, T1.7, **only if every guard held in 1a** | – | T1.5 | – |
| 1c | T1.6 and the two versions of T1.8 | T1.4, T1.7 | Integrator | **Look check:** two home pages, Arabic and English, phone and desktop |
| 2 | T2.1, T2.3 and the overlay half of T2.2 during the look check; T1.9 beside them; T2.4 and the rest of T2.2 after your pick | – | Integrator | Page of changed components |
| 3 | T3.1 to T3.4, each as soon as its families are joined; then T3.5 to T3.7 | T1.9 | Integrator | All pages, before and after |
| Skills | S1 to S4 when a slot is free | – | – | One results table |
| 4 | T4.1 with T4.2; T4.4 with T4.6; the rest in order | – | T4.6 | Problem table, new tree, copy rehearsal |
| 5 | The four review parts and the audit | – | Integrator | Pull request B, phone script |

The limit is 4 writers and 10 agents, Codex included. After wave 1, I compare time, review rounds, conflicts and later defects per task. If 4 writers are not clearly faster than one, I go back to 2.

---

## 7. Target tree, moves and coverage

```text
/                     entry and tool files only (checked by a script)
├── .claude/          live agent setup: agents, hooks, skills, settings
├── .codex/           project rules for Codex
├── .github/          code owners
├── .scratch/         temporary AI work: plans/, notes/, output/; ignored by Git, not copied
├── agent-kit/        prompts and schemas that scripts read
├── ai/               working state of the agents
│   ├── HANDOFF.md    the one live state file, ten lines per batch
│   ├── waves/        this plan and the task graph
│   ├── reviews/      live review output
│   └── prep/         HISTORY, marked, in no reading path, not copied
├── design/ak-default/
│   ├── source/       edit here: tokens, css, docs, previews, templates, settings
│   ├── components/   generated cards
│   ├── exports/      generated files that products use; fonts, charts, illustrations
│   ├── foundations/, governance/   rules, mostly generated
│   ├── platforms/    Angular and Expo kits
│   └── qa/           checks, show, look
├── docs/
│   ├── STRUCTURE.md  where each kind of file goes
│   ├── copy-guide/   guide and manifest
│   ├── spec/         BRS, PRD, SRS, TRD, catalog, plan, prompts
│   ├── adr/          decisions, with an index
│   ├── standards/    how to write documents and page maps
│   ├── change-requests/            history of scope changes, not copied
│   └── research/, handoffs/        HISTORY, not copied
└── tooling/          scripts: agents, claude, codex, validators, waves, copy
```

**Rule for `.scratch/`** (in `docs/STRUCTURE.md` from the first pull request)

- All temporary AI work goes there, in the main checkout. Agents in other worktrees use the same folder by its full path.
- Nothing in it is a source of truth. An approved plan, a decision or evidence that must last moves to `docs/` or `ai/` through a pull request.
- No secrets in it. Nothing in it is deleted without your yes.
- The branch backup is not temporary work. It goes to `~/ak-core-backups/`.

**Expected moves:** few.

| Path | Action | Reason |
|---|---|---|
| `docs/change-requests/CR-029-*` side files | Move to `docs/change-requests/CR-029/`, after the owner block is merged | They hide the requests |
| `restructure-prep04.sh`, `apply-crs.sh` | Move to `tooling/archive/` | One-use, beside live checks |
| Live state in `ai/prep/` | Continues in `ai/HANDOFF.md` from wave 0 | Lost among 1,383 evidence files |
| `ai/prep/` | Mark as history, do not move | 240 references and three hooks |
| `.claude` and `tooling/claude`, `.codex` and `tooling/codex` | Keep, explain | Source and installed copy |
| Long specification files | Keep | A split would repeat CR-029 for no gain now |

**Coverage**

| Scope item | Task |
|---|---|
| CR-031 fonts, type | T1.1 |
| CR-031 motion levels, component motion, three signature moments | T1.2; wave 2; T1.8, T3.2, T3.4 |
| CR-031 chart tokens; chart library | T1.3; T2.3 |
| CR-031 themes, second demo theme, themes on all patterns | T0.9, T1.4, T3.5 |
| CR-031 alias rule, contrast report, page speed | T1.5 |
| CR-031 old findings | T0.6, T0.9, T2.2 |
| CR-031 eight illustrations | T1.7 (2), T2.4 (6) |
| CR-031 components on new tokens; spacing, type and states | T2.1–T2.4 |
| CR-031 twelve patterns: landing; pricing; sign-in, onboarding, settings; dashboard, table, detail, form, assistant; states, checkout | T1.8; T3.1; T3.2; T3.3; T3.4 |
| CR-031 recipes; kits; device pass | T3.5; T3.6; T5.5 |
| 404, 500, maintenance, session expired; booking pages | T3.4 |
| Article, blog, about, contact, legal, search | T3.1 |
| Profile, notifications | T3.2 |
| Phone components on the web | T2.2 |
| Container queries | T1.6 (base), T2.1–T2.4 (use) |
| Visitor preferences, skip link | T1.6 |
| Simple language | T3.1–T3.4, with S3 |
| Preferred: product, cart, email, invoice, more kit components | T3.7 |
| Design audit; accessibility, Arabic, English, phone and visual checks | T5.3; T0.6, T0.7, T5.2 |
| Change request, catalog, load limit, `.scratch/` | T0.1 |
| Combined owner patch and block; guard patch | T0.2; T0.3 |
| True state files | T0.8 |
| Wave guards, viewing tools, faster gate, split files, token names | T0.4, T0.7, T0.6, T0.5 |
| Findings F1 to F21 | Section 2 names the task of each |
| Early review of the base | T1.9 |
| Two home pages | T1.8 |
| Nine skills | S1–S4 |
| File order, root check, READMEs, status, settings file, copy guide, reader test | T4.1–T4.8 |
| Pull requests, release preparation, phone test | T0.10, T5.1–T5.5 |

**Dropped by your decision:** blind comparison, three-judge score, migration tools.

---

## 8. Checks per wave, and what is released when

| When | Checks |
|---|---|
| Every task | `owns` check; type check; build; browser gate on its cards; look sheet opened; number of tests above zero |
| Every join | Same checks on the joined result, one task at a time |
| Wave 0 | Identical hashes; serial and parallel gate equal; hook and guard tests; Codex review; a second reviewer for both patches |
| Wave 1 | Related checks; negative tests once; Codex review beside wave 2 |
| Waves 2 and 3 | Related checks in parallel parts; negative tests once per wave |
| Wave 4 | Links, old paths, README commands, unchanged CSS hash, copy rehearsal, reader test |
| Wave 5 | Full gate, negative tests, Codex review, design audit, your phones |

| Release step | When | By |
|---|---|---|
| 1.0.1 | Any moment from now | You |
| Owner patch pull request | When the block is ready; independent of 1.0.1 | You run and merge |
| Pull request A (wave 0) | After the 1.0.1 tag. If the tag already exists, no hold | You merge |
| Pull request B (waves 1 to 5, skills) | After your phone test | You merge |
| 2.0.0 | After the release pull request, which follows pull request B | You sign and publish |
| Private copy | After 2.0.0, with the guide | You |

Until the tag exists, nothing that touches `design/ak-default` enters `main`: your signing block accepts only the tested tree. After each of your merges I merge `origin/main` into the 2.0 branch, without rebase, and rerun the related checks.

---

## 9. Run time and usage

This is my own run time; your review time is extra. It is built from the expected amount of writing plus the gate, about 71 minutes serial, which should fall to 12 to 18 minutes in six parts.

| Part | Hours | Confidence |
|---|---|---|
| Wave 0 | 3 – 5 (includes one serial gate run and the added fixes) | Medium |
| Wave 1 and look check | 2.5 – 3.5 | Medium |
| Wave 2, with the early review beside it | 2 – 3.5 | Medium |
| Wave 3 | 2.5 – 4 | Low: depends on your corrections |
| Skills | 1 – 2, mostly beside the waves | Low |
| Wave 4 | 2 – 3.5, stops at half a day | Medium |
| Wave 5 | 1.5 – 2.5 | Medium |
| **Total** | **about 14 – 23** | Medium to low |

**Usage:** I cannot see the weekly meter. Wave 0 grew with the fixes, so I expect it may not all fit before 80%. The order protects you: the owner block, the true state and the file split come first; the guard patch and T0.9 can move to after the reset. From your two `/usage` numbers, at approval and after wave 0, I calculate the price of waves 1 to 5 before they start.

Before Saturday 26 December, 05:00 Cairo, only wave 0 runs. At its end I save the state and give you the complete start message for the new conversation that runs waves 1 to 3.

---

## 10. Risks, and what only you can do

| Risk | Guard |
|---|---|
| Parallel writers break each other | Files split first; `owns` script; 2 writers first; one join at a time |
| A faster gate hides a failure | Equal-results proof; a missing or empty part fails |
| The stricter checks find new faults in old cards | Wanted. They are fixed with their family in wave 2 and do not hold wave 0; until then they are listed openly, never silenced |
| The look goes wrong late | You pick from two finished pages before the others are built |
| New fonts shift every page | Fonts come first, and the gate tests the real ones |
| The guard patch opens a hole | Two reviewers, all refusals retested, separate block, backup of the old guard |
| The last review is very large | Waves 0 and 1 are reviewed earlier; the rest is split into four parts in one round |
| Client information leaks | "The first project" only; a private word search on the laptop before each push, with the words kept outside the repository |

**Only you, in this order**

1. Sign and publish 1.0.1, whenever you like: `ai/prep/evidence/ds-1.0.1/release/owner-steps.md`, **start at block 2**. Block 1 is done.
2. Run the one owner block when I give it to you, and merge its pull request.
3. Run the guard block, if you accept it.
4. Merge pull request A after the 1.0.1 tag.
5. Pick the home page, then answer one page per wave.
6. Decide on the deletions in the wave 4 table.
7. Test on your phones, merge pull request B and the release pull request, sign and publish 2.0.0.
8. Create the private repository with the copy guide.

Items 1 to 4 do not stop my work. Item 2 must be merged before wave 4.

---

## 11. First three actions after approval

1. **Keep the work safe, then switch.** Save all local branches in one verified backup, `~/ak-core-backups/ak-core-branches-20261225.bundle`. They are not pushed, and no branch or worktree is deleted. Then switch the project folder to `agent/claude/ak-default-2.0` from `origin/main`, and move my screenshots into `.scratch/output/`.
2. **Start wave 0 on two tracks.** I write CR-046 (T0.1). Codex starts the wave scripts and the viewer (T0.4, T0.7), each in its own worktree based on the 2.0 branch.
3. **Prepare the one owner patch and its block** (T0.2), test both, and hand them to you.

---

## How the whole result is verified

1. `tooling/validators/ds-qa-round.sh <folder>` and `negative.test.ts` pass on the final tree.
2. `npm run show` opens every card and page; the look sheets cover both languages, phone and desktop, light and dark.
3. `check-references.mjs`, `scan-secrets.mjs`, `check-root.mjs` and the wave scripts pass, each new one with its must-fail test.
4. The copy rehearsal builds in its own Git repository outside this one, accepts a page with the project's words, and has no link to what stayed behind.
5. A fresh agent answers ten questions, opening at most three files each.
6. You test on real iOS and Android phones.

**Self-check of this revision**

- Facts come from `f37f0e4`; nothing was read from the old branch.
- Files with several users were checked one by one: `DS/qa/package.json` belongs to T0.6; the engine files pass from T0.5 to T0.6, T0.9, T1.5 and T4.6, never two at once; `SRC/build.ts` leaves T0.5 before T0.9 starts; `STATUS.md`, `CHANGELOG.md` and `docs/STRUCTURE.md` change owner only between waves; `DS/platforms/` goes to T3.7 only after T3.6. The two home pages share file names on purpose, and only one is joined.
- Every check is a command, a look sheet or a named review.
- No step merges, tags, publishes, deletes anything, or touches your global settings.
