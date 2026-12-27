# Backlog at the release of AK Default 2.0.0

This file lists every minor finding and known limit that is still open at the release of AK Default 2.0.0, each once, with a task and a
target release, as PD-080 asks. It is not the live state ([HANDOFF.md](HANDOFF.md)), not a plan and not an approval. It does not decide
when an item is done. A finding leaves this file with the commit that fixes it; that commit removes the row.

**Targets.** `2.0.1`: a fix that changes no API and no token. `2.1.0`: needs a change of an API or a token. `Next stage`: with
AK-Core's next stage (AK0 to AK9 are parked): repository tooling, the project copy, the agent setup and the specification.

**CONFLICT, not resolved here.** Rows marked **[A11Y/RTL]** touch accessibility or Arabic and right-to-left. PD-080 counts such a
finding as major, and PD-156 releases 2.0 with no major finding open. The batches that reported them called them minor, and nobody
judged them again. Proposed resolution: before the release the owner either has each one judged again (fix, or evidence that it is a
limit and not a fault) or accepts it by name. Some rows of other areas are recorded as major or medium in their source; the row says so.

**State.** "Not re-tried" means the item is taken from its source and was not reproduced when this file was written (2026-12-27). "Read
in code" means the code was read and still shows it; nothing was run.

**Sources.** LOG = [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md), with the batch. REG =
[PROBLEM-REGISTER.md](PROBLEM-REGISTER.md). NOTES = [release notes](waves/release-2.0/release-notes.md). HANDOFF =
[HANDOFF.md](HANDOFF.md). `DS/` = `design/ak-default/`, `COPY/` = `tooling/copy/`.

## A. Design system: accessibility, Arabic and right-to-left

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-001 | **[A11Y/RTL]** Sample cart (`DS/source/previews/TemplateCart.html.tpl`): the range error of the quantity field has no live region, so a screen reader does not hear it. Read in code | Give the error text `role="alert"`, or say it in a live region | A behaviour test types a value out of range and finds the message in a live region; it fails today | 2.0.1 | HANDOFF |
| BL-002 | Sample cart: typing `25` key by key leaves the total at the price for 2 while the field shows 25 and the range error. A user sees a total that does not fit the field. Read in code (only a valid number changes the total) | Make the total and the field agree while the value is invalid (for example keep the last committed number until the field is left) | A behaviour test types `25` into a field with a maximum of 10 and compares total and field | 2.0.1 | HANDOFF |
| BL-003 | **[A11Y/RTL]** TopNav brand name is cut with an ellipsis at 200% text size: in the English top bar, and at 320 to 360 px (`DS/source/css/base-fixes.css`, `.ak-topnav__brand`). Read in code | Let the name wrap or shrink so that it can be read in full | Behaviour test at 320 and 360 px, 200% text, both languages: the whole name shows | 2.0.1 | LOG waves 1 to 4 (wave 3 review, T2.2) |
| BL-004 | **[A11Y/RTL]** Arabic emphasis is invisible in a heading of weight 600 or lighter inside text of weight 700 (`DS/source/css/type.css`). Not re-tried | Give Arabic emphasis a mark that shows at every weight | A rendered sample shows the difference; a test compares the computed styles | 2.0.1 | LOG waves 1 to 4 (R-03) |
| BL-005 | **[A11Y/RTL]** The Arabic stand-in font, shown until IBM Plex Sans Arabic arrives, is sized only against Noto Sans Arabic on Linux (`DS/exports/fonts/README.md`) | Measure on Android, iOS, macOS and Windows and adjust the fallback | Recorded line widths per system | 2.0.1 | LOG waves 1 to 4 |
| BL-006 | **[A11Y/RTL]** A notification list that starts empty and then loads may announce every unread row as new (NotificationCentre). Found by reading, not re-tried | Treat the first load as existing rows, not as new ones | A behaviour test loads rows into an empty list and reads the live region | 2.0.1 | LOG wave 2 review |
| BL-007 | **[A11Y/RTL]** On a phone the message box and the Stop button of the assistant page are below the first screen. Not re-tried | Keep the composer in view on a phone | Behaviour test at 390 px: both inside the first viewport, both languages | 2.0.1 | LOG waves 1 to 4 (T3.3) |
| BL-008 | **[A11Y/RTL]** In a browser without invoker commands the page behind the open phone menu (MobileDrawer) stays reachable | Make the page inert while the fallback drawer is open | Behaviour test with invoker commands off: focus cannot leave the drawer | 2.0.1 | LOG waves 1 to 4 (T2.2) |
| BL-009 | **[A11Y/RTL]** Under CSS `zoom` above 1 a menu or popover can run off the screen (`DS/source/css/overlays-menu.css`, `overlays-popover.css`), so the matching sentence of `DS/governance/migration.md` is not true there. No page of the system uses CSS `zoom`. Not re-tried | Fix the limit under zoom, or name the limit in the guide | Behaviour test at `zoom: 1.5`, or the sentence in the guide | 2.0.1 | LOG wave 2 (fix of T2.1) |
| BL-010 | **[A11Y/RTL]** Arabic phone bar charts name only every second month (`DS/exports/charts/option.js`). Not re-tried | Use short category names or turn the labels so that all show | A chart test at 390 px in Arabic counts the axis labels | 2.0.1 | LOG wave 2 (T2.3) |
| BL-011 | **[A11Y/RTL]** The last row of the Arabic command palette looked cut at the bottom on a desktop screen. Not re-tried | Look at it, and fix if it is cut | A behaviour test compares the last row with the list box | 2.0.1 | LOG wave 2 (overlays) |
| BL-012 | **[A11Y/RTL]** The Arabic text for "running" in the sample application was not read by a native reader | Have it read and correct it | The reading is recorded | Next stage | LOG (T4.16) |

## B. Design system: components, charts, print, themes

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-013 | A chart table reads a form control without `data-value` as "no value" (`DS/exports/charts/ak-charts.js`, `readCell`). Do this first of the chart items. Read in code | Refuse such a cell | A case in `DS/qa/charts-cases.ts` expects the refusal | 2.0.1 | LOG (fix of T2.3) |
| BL-014 | A chart reads `-<br>40` as -40 and draws a number that is alone inside `<del>` or a hidden element (same file). Read in code | Refuse a torn minus sign and a hidden or deleted number | Cases in `charts-cases.ts` | 2.0.1 | LOG (fix of T2.3) |
| BL-015 | Chart limits: a `format` that rounds can repeat axis labels; `12 requests`, `1.2M` and `(40)` are refused unless `data-value` is set (documented in `DS/exports/charts/README.md`) | Remove repeated axis labels; decide whether units are read | Cases for both | 2.0.1 | LOG (fix of T2.3) |
| BL-016 | The chart adapter has no type file, and no lint rule keeps `echarts` imports inside the adapter. Read in code | Add the type file and the rule | A TypeScript sample compiles; the build refuses an import elsewhere | 2.1.0 | LOG (T2.3) |
| BL-017 | The chart script is close to its limit: 198,175 of 200,000 bytes compressed at T2.3 (size not re-measured) | Measure, and make room before the next chart feature | `DS/qa/behaviour.test.ts` passes with a recorded size | 2.0.1 | LOG (fix of T2.3) |
| BL-018 | MonthCalendar: a long price in a day cell, print, and the demo themes were not handled or looked at | Look at all three and fix what breaks | Cases for the long price; screenshots for print and themes | 2.0.1 | LOG (T2.3, T2.1) |
| BL-019 | Charts keep the default colours under every client theme (`DS/foundations/12-recipes.md`) | Let a theme set the chart colours, with the colour-distance check | A card with a demo theme shows its colours; the build checks them | 2.1.0 | LOG (T3.5) |
| BL-020 | The motion level of a theme is declared but not enforced, and themes exist only as CSS (no DTCG, no Expo) | Enforce the level; export themes in both formats | A build check and the exported files | 2.1.0 | LOG (T1.4, T1.6) |
| BL-021 | The fallback sheet of the visitor preferences and the sync between two tabs have no browser test | Add both tests | Two new behaviour checks | 2.0.1 | LOG (T1.4, T1.6) |
| BL-022 | TemplateDocument: wide tables are cut at the edge in print at 800 px. Not re-tried | Fit or wrap wide tables in print | A print-media test at 800 px: no cell outside the page | 2.0.1 | LOG (T3.3) |
| BL-023 | Print: without background printing, text on dark bands is faint; large headings can split across printed pages. Not re-tried | Add print rules for bands and headings | A print-media test and a look at a PDF | 2.0.1 | LOG (bold home page) |
| BL-024 | At 1280 x 500 the phone sheet ended at 515 px. Not re-tried after the low-screen repairs | Measure; fix if it is still past the screen | Behaviour test at 1280 x 500: the sheet is inside the window | 2.0.1 | LOG (bold home page) |
| BL-025 | SafeAreaScaffold does not use the token `--size-screen`. Not re-tried | Use it where the screen height is meant | The CSS uses it; the card passes | 2.0.1 | LOG (T2.2) |
| BL-026 | No state-by-state audit of the older form cards, of 400% zoom beyond a plain popover, of forced colours and print of CardRail, MediaViewer, ChatThread, overlays and the command palette | Do the audit and file what it finds | A recorded audit with its findings | 2.0.1 | LOG (T2.1, T2.2, T2.4) |
| BL-027 | Missing pieces in the page patterns: the app shell has no variant for the full window, and there is no pattern for a bulk action that fails; the list page template itself has no loading, empty and error state (the copy's page example adds them from TemplateAdminStates). Not re-tried | Decide and add each | Cards for the new states | 2.1.0 | LOG (T4.20) |
| BL-028 | An Angular link with a click handler that is clicked before hydration does not open until the page is loaded again (Angular itself stops it; `DS/platforms/README.md`, rule 3) | Re-check with each Angular update and remove the rule when it is fixed | The hydration proof of the kit on the new version | 2.0.1 | NOTES |

## C. Platform kits

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-029 | The Expo kit has no link and icon buttons, button sizes, field error icon, tabs, dialog or toast (`DS/platforms/expo/`); `platforms/README.md` says so in part | Add the components | Type check and accessibility tests of the kit | 2.1.0 | LOG (T3.6) |
| BL-030 | An app with the brand `demo-aubergine` or an APP theme that names Fraunces gets no display font: `DS/exports/fonts/app/` holds IBM Plex only (documented in `DS/exports/fonts/README.md` with a way out) | Ship app fonts for Fraunces and Amiri with their licences, or remove them from the APP theme | The files exist and the theme loads them | 2.1.0 | LOG (T3.6, T5.4f) |
| BL-031 | Two lock files hold packages with known weaknesses that nothing shipped uses at run time: Expo kit `minimatch` 10.2.6; skeleton `cron-parser` 4.9.0 and `minimatch` 11.0.8 and 11.0.22 (`COPY/skeleton/pnpm-lock.yaml`). In a project, never pass text of a user into a cron pattern | Update the three packages once their parents allow it | The advisory check of all four lock files reports nothing | 2.0.1 | REG PRB-DS-267; LOG (`minimatch`, T4.16); dependency check of 2026-12-27 |

## D. Build and browser checks

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-032 | The check for requests to another server (`DS/source/fonts.ts`, `outsideRequests`) does not see `sendBeacon`, XHR, `WebSocket` or `setAttribute('src')`, and the build does not give it `.svg` files (`DS/source/build.ts`). Read in code | Cover these calls and `.svg` | Negative cases that fail today | 2.0.1 | LOG wave 1 review (R-01, R-02) |
| BL-033 | `DS/qa/run.ts` and `negative.test.ts` accept an unknown flag in silence. Read in code | Refuse unknown flags | A negative case passes a wrong flag and expects exit 2 | 2.0.1 | LOG (wave 3 review) |
| BL-034 | The contrast check of text has blind spots: no text in SVG or in `::before` and `::after`; not a last line under a pinned bar or the ground a pinned text meets further down (`DS/governance/qa-report.md`, section 21) | Judge these texts too | Gate cases with known low contrast are reported | 2.0.1 | NOTES |
| BL-035 | False alarm: a readable text with its own opacity under a veil can be reported as unreadable (`DS/qa/gate-text.ts`; seen up to about 45% above the minimum). No fault is missed by it | Fix the colour sum for this case | A gate case that passes | 2.0.1 | NOTES; LOG (T5.4h) |
| BL-036 | The comment on the limits in `DS/qa/gate-text.ts` does not name the 2.5% band around the minimum, or a veil that only blurs (nit). Read in code | Add both to the comment | The comment names them | 2.0.1 | LOG (T5.4h) |
| BL-037 | **[A11Y/RTL]** The minimum width of a form field does not grow with large text | Tie it to the text size | A test at 200% text | 2.0.1 | LOG (T5.4h) |
| BL-038 | The system-design and architecture document templates are in no template test, and Chromium cannot take one picture (Table, Arabic, 390 px, light) | Add the templates to the test; find the cause of the picture | The test names them; the picture is written | 2.0.1 | LOG (T4.7) |

## E. What was not tried

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-039 | **[A11Y/RTL]** No screen reader, Firefox or Safari was used; forced colours and 200% zoom were not looked at on every page. No condition of the release (PD-183) | Do a pass, screen reader on one form, dialog and data grid first | A recorded result per browser and reader | 2.0.1 | NOTES; LOG; REG PRB-DS-012 |
| BL-040 | The Angular and Expo kits were never run on a device or simulator | Run both on a device | A recorded result | 2.0.1 | NOTES; LOG (T3.6, T5.4f) |
| BL-041 | The email files were never opened in a real mail program; nothing was printed on a real printer | Try both | A recorded result per program | 2.0.1 | LOG (T3.7, bold home page) |
| BL-042 | No single reader read the whole 2.0.0 candidate (who read what: PD-175) | Read the parts that only a generator wrote, at the next release | The record of the next release names a reader per part | 2.0.1 | NOTES |
| BL-043 | Ask the owner: the phone test of 2026-12-27 on an iPhone and an Android phone was acceptable, but there are small points that were not described | Ask the owner what the points are and file each one | Each point is a row here, or the owner says there is none | 2.0.1 | PD-182 |

## F. Project copy: sample application and security

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-044 | The API and the worker of the sample application connect as the owner of the database, which row-level security does not bind (`COPY/skeleton/apps/README.md`). Known limit; do it before any policy | Add a database role for the application | A test reads another tenant's row with that role and gets nothing | Next stage | LOG (T4.16) |
| BL-045 | The tenant lint lets `Pick<DataSource, 'query'>` pass (`COPY/skeleton/tooling/eslint/tenant-rows.mjs` says so) | Close the way around | A border-test case | Next stage | LOG (T4.16) |
| BL-046 | Migration guard (`COPY/skeleton-patterns/migration-guard.mjs`): misses `PRIMARY KEY USING INDEX` on a column with empty values (fails in PostgreSQL), `new DataSource({ ...extra })`, and a key hidden behind a static class field or destructuring; its README does not name the last two. Not re-tried | Cover or document each | Guard tests for each | Next stage | LOG (T4.18, T4.19) |
| BL-047 | The same guard refuses harmless code: `this.calendar.synchronize()` from another class, a class whose `up(id)` runs a query, `hasOwnProperty.apply`. Not re-tried | Let these pass | Guard tests | Next stage | LOG (T4.19) |
| BL-048 | The provider lint misses an adapter that is handed on inside a module decorator. Not re-tried | Catch it | A lint test | Next stage | LOG (T4.18) |
| BL-049 | `reconcile` passes a payment that we owe back and the provider refunded without comparing the amount (`COPY/skeleton/libs/domain/ping/src/stock/reconcile.ts`). Money. Read in code | Compare the refunded amount | A unit test with two amounts | Next stage | LOG (T4.18) |
| BL-050 | Limits of the sample: no sign-in, no address for provider messages, no scheduled job for ended holds or daily matching; the guard sees no table size and no SQL outside `libs/`, `apps/` and migrations; whoever can alter tables can alter the settings history; no error tool or metrics; mobile and desktop error reports come with the first such app (PD-180) | Build each with the first product that needs it; keep the list in the sample's README | Each has a test or a line in the README | Next stage | LOG (T4.16, T4.17, T4.18); PD-180 |
| BL-051 | Code-rules checker (`COPY/code-rules/check.mjs`) missed "generated by" followed by some tool names. Not re-tried against the current pattern | Try the names; extend the pattern | A checker test per name | Next stage | LOG (T4.19) |
| BL-052 | Not run for the sample: k6 against the real application, CI, a real payment provider, `pnpm build` of it, the Docker commands and `pnpm test` of the page example, dark mode and high contrast there | Run each once | Recorded results | Next stage | LOG (T4.18, T4.20) |

## G. Project copy: debug kit and logs

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-053 | Client logs (`COPY/skeleton/libs/contracts/platform/src/client-log.ts`): a path over 80 characters or with a dot drops the whole failure line; a `release` with a slash or space makes the server refuse every batch. Read in code | Cut or encode instead of refusing | Contract tests with both | Next stage | LOG (T4.17, its review) |
| BL-054 | Client log refusals after the first are counted only if another arrives a minute later, so a short flood shows `count: 1` (`client-logs.ts`). Read in code | Report the count when the window ends | A test with a burst | Next stage | LOG (T4.17) |
| BL-055 | Redaction (`redact.ts`): `sess=` passes, and a secret that looks like a stack line can stay visible. Read in code | Extend the rules | Redaction tests for both | Next stage | LOG (T4.17) |
| BL-056 | `/pings%3Ftoken=` was logged in full; `--work` follows a symlink; three or more greedy addresses can use up the common log budget. Not re-tried | Reproduce and fix each | A test for each | Next stage | LOG (T4.17) |
| BL-057 | Alerts (`COPY/debug-kit/alerts.mjs`): slow when thousands of failed jobs share one trace (4,000 take 10 s); a failed request hides an unpublished event written earlier on the same trace; a rolled-back event without a failure line gives a false alert; a wrong `--now` exits 1 like an alert. `head -1` was not checked with a real payment service | Fix the four | `alerts.test.mjs` cases | Next stage | LOG (T4.28, T4.29) |
| BL-058 | Debug commands: `errors` shows no device ID and only the newest trace; the cause of `DEVICE_GAP` does not name "never sent"; a receipt can list before its message; "no line with ID" does not say what was searched; a failed job does not say its allowed attempts. Not re-tried | Improve the five outputs | Command tests | Next stage | LOG (T4.17, second fault hunt) |

## H. Project copy: scripts, plan and report

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-059 | Client report writes (`COPY/scripts/report/`): a `confirm` stopped before the note needs a repair by hand; a `task:` line typed below the title of a note is overwritten; a lost marker in the README index is not detected; a hand-edited "New" part keeps a removed feature; "Open faults: none" when a note's lines were moved. Not re-tried | Detect or refuse each | `report.test.mjs` cases | Next stage | LOG (T4.14) |
| BL-060 | Client report word check refuses harmless words (`Railway` at the start of a sentence, `Stripe`, `packages/offers`, links with `design=` or `footprint=`) and misses some internal ones; `client.mjs check` output does not say so | Narrow the check; say the limit in the output | Tests for both sides | Next stage | LOG (T4.14) |
| BL-061 | Other report and task limits: a task that lists a folder cannot pass while it holds an untouched file (the message should ask for exact files); `ak-review` does not say to build the pack from the original base after a failed first review; pictures outside `report-pictures/` are not copied; removing a language leaves features that still have its block; the report only prints what it left out. Not run: Windows, two commands at once, full disk, Arabic wording, a real copy | Fix or document each; run the five | Tests and recorded results | Next stage | LOG (T4.14, T4.30) |
| BL-062 | Copy tool: when the target folder is replaced by a link during the run, later files are written through it; a file path as rehearsal folder gets the wrong reason; an unreadable one gives a raw error. Linux only. Not re-tried | Stop on a changed target; fix the two messages | `copy.test.mjs` cases | Next stage | LOG (T4.27) |
| BL-063 | A project copy without a remote makes `check-language.mjs` exit 2 (`origin/main` is the default base). Read in code | Fall back or say what to do | A test in a repository with no remote | Next stage | LOG (T4.5) |
| BL-064 | A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed (`COPY/check-copy.mjs`) | Check the date too | A `copy.test.mjs` case | Next stage | HANDOFF |
| BL-065 | Rehearsal and plan scripts: `whole-way-checks.mjs` accepts only some wordings of the taken message and of file names; the walk stops when a session leaves its branch in a linked worktree; a learned lesson may add an unasked check; an approved master plan still says `status: draft`; the picture of a feature is not on the plan branch; the copy's language check reads Arabic reports as faults; `from-draft.mjs --prompt` is silent about a draft outside `.scratch/`; the failure paths of F02 were only read | Fix or document each | Tests per case | Next stage | LOG (T4.30) |

## I. Guards, hooks, session tools and reviews

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-066 | `.claude/hooks/guard-bash.sh` does not read `protected-paths.conf`: a shell write such as `sed -i` or a redirect into a protected path is not refused; only the edit tools are. Older than CR-050 | Add a rule for shell writes with hook tests, as an owner patch | Hook tests: both writes are refused, a read passes | 2.0.1 | Independent review of CR-050, 2026-12-27 |
| BL-067 | `.claude/settings.json` has no `Edit(...)` deny entry for `tooling/session/**` and `.claude/skills/ak-plan/plan.mjs`, so these paths have one layer where the hooks have two | Add both entries and a hook test, in the same owner patch as BL-066 | The hook test fails without the entries | 2.0.1 | Independent review of CR-050, 2026-12-27 |
| BL-068 | The Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds | Make the guard faster, or refuse a command too long to check | A timed hook test with 1,000 lines | Next stage | HANDOFF |
| BL-069 | The Bash guard lets `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass | Refuse both, as an owner patch | Hook tests | Next stage | HANDOFF |
| BL-070 | The hook test does not notice `disableAllHooks`, `async` or a tiny `timeout` on a guard (`.claude/hooks/tests/test-hooks.sh`). Read in code | Extend the test, as an owner patch | The test fails for each of the three | Next stage | LOG (CR-049, F1) |
| BL-071 | Stop check: a file whose tool is missing stays pending. Page map: unusual code fences hide the rest of a document; `none: and FR-001` passes as a reason; the README is silent on `env npx` | Fix or document each | Session and page-map tests | Next stage | LOG (T5.4a) |
| BL-072 | A `--not-secret` exception of the review pack can match two files when a file name holds `:<line>=`, and it covers its whole line. Not re-tried | Match the exact file and place | A test in `tooling/review/review.test.mjs` | Next stage | LOG (T4.13) |
| BL-073 | A pack folder written by hand can name any commit as its base; `pack.json` can change between approval and the adapter's read (**condition before unattended runs are ever unlocked**) | Verify the base and bind the approved bytes | Tests for both | Next stage | LOG (T4.25) |
| BL-074 | The stored Codex self-test no longer matches the adapter, so the unattended launcher refuses until it runs again | Run the self-test again | The launcher accepts it | Next stage | LOG (T4.25) |
| BL-075 | Never tried: real Codex with the pack (old adapter modes keep the old schema), installed copies of `independent-reviewer.md`, `test-agent-setup.sh` (owner only), Vitest and a real Codex task through `ak-run-waves`, `scripts/app/flow-test.sh` through `ak-slice`, plan mode in VS Code, `plansDirectory`, an Nx workspace, Windows, the full updater of the global settings and a desktop notice. No gate runs the `check.mjs` files of the skills; Arabic requests and triggering by description are untested | Try each once and add the gate step | Recorded results; the step in a gate | Next stage | LOG (T4.13, T4.21, T4.23, S1 to S5) |

## J. Agent setup and daily report

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-076 | Recorded as **major**, deferred by the owner as known issue: sending a report can archive worklog entries that the report does not contain (`tooling/claude/global/skills/daily-report/scripts/report.mjs`). Not re-tried | Archive only what the report holds | A test with an entry added between draft and send | Next stage | REG PRB-SD-002, PRB-SD-015 |
| BL-077 | Recorded as **major**, same decision: an unreadable non-empty destination passes the fresh-install check; two repositories can share a worklog and see each other's work; a commit from a subfolder writes a worklog that is never found. Not re-tried | Fix the three | A test each | Next stage | REG PRB-SD-012 to 014 |
| BL-078 | Recorded as **major**: the deny rules for the backup tree bind Claude Code only; Codex can read plaintext originals there | Owner keeps the originals out of agent-readable storage, or accepts the risk | An owner record | Next stage | REG PRB-SD-190 |
| BL-079 | Recorded as **medium** (security review): redaction of inline credentials does not parse shell words; the pre-gate command check is a denylist; a gate's success is inferred from the shape of the answer | Tokenise, use an allowlist, treat unknown results as unknown | Tests each | Next stage | REG PRB-SD-197 to 199 |
| BL-080 | Daily report: two drafts in one instant can overwrite; the lock wait has no end for a dangling link or FIFO; a FIFO at the draft path blocks; an error text repeats 20 characters of the value; temporary lock files stay. Partly read in code | Fix the five | A test each | Next stage | REG PRB-SD-202, 205, 206, 208, 211 |
| BL-081 | The lock's start-time check needs Linux `/proc`; no test suspends a process in the middle of a write; a concurrent writer before the final rename is not detected (unverified) | Document the limits or add the tests | Text in the skill or tests | Next stage | REG PRB-SD-020, 025, 191 |
| BL-082 | No live test with injected instructions against the agent files and the Codex adapter; project Codex rules never observed in a live session; Codex permission profile untested; project plugin record key is an assumption | Run the four checks | Stored results | Next stage | REG PRB-SD-001, 019, 023, 029, PRB-TG-004 |
| BL-083 | Owner steps still open: read the security log after the replaced token; check the model routing with `/status`; decide on claude.ai connectors; check AC-09 (Desktop) by hand; apply the approved patches of CR-034 (AC-05); upload the documents skill; keep or delete old cards in the design artifact; look at the legacy Codex profiles and the three memory systems; decide on the other old worktree; confirm or reject the risks that only the writer accepted (one of them recorded as major, PRB-TG-060) | Owner does or declines each | An owner record per point | Next stage | REG PRB-SD-028, 030, 031, 033, 036, 037, PRB-DS-014, 015, PRB-PG-024, section 7 entry 18 |
| BL-084 | Not installed by choice until verified: Codex skills; plugin pins (all plugins disabled); a pinned Context7 binary for a keyring entry; spec deviations of the hooks wait for the Nx workspace | Do each when its condition holds | Entry in the catalog or lock file | Next stage | REG PRB-SD-021, 022, 024, PRB-TG-001 |
| BL-085 | No independent review of the round 6 change set of the setup is recorded | Owner orders a review or accepts | A stored review or an owner record | Next stage | REG PRB-SD-016 |
| BL-086 | The second reviewer of high-risk changes has two names in the specification and the agent file (CONFLICT-PREP-026) | Pick one name | The spec and agent file agree | Next stage | REG PRB-SD-209 |

## K. Specification, plan and records

| ID | What is wrong, and where | Task | Check that proves it is done | Target | Source |
|---|---|---|---|---|---|
| BL-087 | The module prompt (Master Prompt, P-prompt near line 493) lets an agent merge with a major finding open. `AGENTS.md` (rule 5 and the merge ban) wins | Write a change request for the text | The prompt agrees with `AGENTS.md` | Next stage | LOG (CR-049, R-03) |
| BL-088 | Rows B6 and MP-C-05 of the Implementation Plan name `README.md` for the 24 weeks, which now stand in `docs/spec/README.md` | Change request | The rows name the right file | Next stage | LOG (T4.5) |
| BL-089 | Deferred follow-ups of the change requests: catalog tool IDs without prefix; hand-written guide prompts assumed by 15.3; per-project `tokens.json` in P31 and the catalog, against PD-067; plan estimates to re-baseline; CR-025 D1 to D5; an acceptance case for FR-123; a requirement for BR-10 and the metric mapping | One change request per group | Each row of `docs/change-requests/INDEX.md` section 5 is closed | Next stage | REG PRB-PG-004 to 006, 026 to 029 |
| BL-090 | Document rules of the specification disagree (ID sets, priority scheme, status and label words, change-request ID form, requirement columns) | Change request | `AK-CORE.md` states one rule each | Next stage | REG PRB-PG-019 |
| BL-091 | `00_Guide` files (Web, app, admin) are not built; `DS/guides/` does not exist (deferred by PD-014) | Build when the owner reopens it | The files are generated by the build | Next stage | REG PRB-DS-018 |
| BL-092 | `ai/PROGRESS.json`, which the master prompt resumes from, does not exist | Write it when AK0 to AK9 start | The file validates | Next stage | REG PRB-PG-020 |
| BL-093 | Identity paths remain in older evidence under `ai/prep/` (history is never rewritten) | Owner approves a redaction commit | No home path under `ai/prep/` | Next stage | REG PRB-PG-001 |
| BL-094 | Errors in history records: stale handoff text, a severity count, source paths to an ignored folder, two reviews called "round 1" (nits) | Owner decides to correct or leave | A commit or an owner record | Next stage | REG PRB-SD-052 to 055 |
| BL-095 | Four round-1 design decisions "can be revisited" (wrap instead of ellipsis, accent wording, batch 8 status, ID service) | Owner confirms or revisits | An owner record | 2.1.0 | REG PRB-DS-019 |
