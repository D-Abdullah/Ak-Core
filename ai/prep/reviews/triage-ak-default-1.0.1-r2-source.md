# Triage: AK Default 1.0.1, review round 2, source, CSS and documents

Date: 2026-12-20. Triage and fixes by a Claude subagent, starting from commit `2439862`. An independent review of these fixes is still open.
Status of every fix: IMPLEMENTED. Paths are relative to `design/ak-default/` unless they start with `ai/`.

| Source | Findings | Fixed | Rejected | Needs the owner |
|---|---|---|---|---|
| Design audit (DA2-1 to DA2-6, `ak-default-1.0.1-r2-design-audit.md`) | 6 | 6 | 0 | 0 |
| Codex audit, parts 1 and 2 (`ak-default-1.0.1-r2-codex-parts12.txt`), without the ten P2-QA findings of the QA runner agent | 31 | 30 | 0 | 1 (R2-P2-CSS-05) |
| Codex diff review, part A (`ak-default-1.0.1-r2-codex-rest.txt`), without DS102A-12 of the platform agent | 17 | 17 | 0 | 0 |
| Technical audit (TA2-1 to TA2-5, `ak-default-1.0.1-r2-tech-audit.md`) | 5 | 5 | 0 | 0 |

## Design audit

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| DA2-1 | minor | Fixed | The cut was in all four modes, not only in high contrast. The ring of a single avatar stays inside the separator, and the next avatar covers an eighth of the size, separator included (`source/components.css:625-632`). A visible change: changelog and migration row. A neutral avatar has an edge in hc, hc-dark and with the OS contrast setting, alone and in a group (`color-border-strong`); light and dark stay as they are | `avatar-overlap.mjs`: 16 of 32 combinations of mode, direction and size cut before, 0 now. `avatar-edge.mjs`, read from pixels: 13:1 or more for every avatar in high contrast (3:1 needed); before, 1:1 for the neutral tone. QA run on the Avatar card. **Known limit of the fix:** with fallback fonts the widest pair, "MW", is still cut by up to 1 px; the script reports it and does not judge it. IBM Plex Sans was not installed, so the result with the real font is not known |
| DA2-2 | minor | Fixed | In the open state the name is one line with an ellipsis and has a `title` with the full text (`source/components.css:1149`, `source/previews/SwipeActions.html.tpl:8`). The closed row shows a name in full | QA run; screenshot at 320 px |
| DA2-3 | minor | Fixed | Token description, README and layout page name the controls; every platform (`source/model.ts:294`, `source/templates/layout.md.tpl:26`, `README.md:84`) | List compared with the rules in `source/components.css` that use the token |
| DA2-4 | minor | Fixed | "Check requests" uses the Link pattern: new tab, icon and hint, in both languages (`source/previews/TemplateFlowStates.html.tpl:19`). Text and hint share one element, because at 320 px separate ones broke words. The sentence about the idempotency key is marked as behaviour that the card does not show (`source/docs.ts`, TemplateFlowStates) | QA run, ARIA snapshot; screenshot at 320 px |
| DA2-5 | nit | Fixed | The glossary and the locale page name both week starts (`source/templates/content.md.tpl:3`, `source/build.ts:468`) | `Intl.Locale.getWeekInfo()`: ar-EG first day 6 (Saturday), en-GB first day 1 (Monday) |
| DA2-6 | nit | Fixed | Never more than four tiles in a row (`components/TypeSpecimen/preview.html:21`) | 4 + 4 tiles from 900 to 1920 px, 2 per row at 640 px, 1 at 320 and 390 px; page width there 417 px, inside the accepted 420 px |

Open for a native speaker, text unchanged: "مراجعة الطلبات" for "Check requests" can also read as the request type "Review".

## Codex audit, parts 1 and 2

IDs have the prefix R2-. "Case" = a case of `ai/prep/evidence/ds-1.0.1/negative-tests/lint-cases.ts`; "CSS proof" = `css-proof-r2.mjs` in Chromium. Each fails on commit `2439862` and passes now, unless the row says otherwise.

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| P1-01 | blocker | Fixed | The contrast rules repeat `:not([data-theme])`, so they win over the dark rule; same for the demo brand on the root and inside (`source/build.ts:516`, `:270`). The focus ring of a brand in forced colours has the same correction | CSS proof: every token equal to the explicit mode, 18 combinations |
| P1-02 | blocker | Fixed | The release texts say: no authored design value changes, and the dark DTCG `elevation.1` to `.5` are corrected (`README.md:5`, `source/templates/gov.md.tpl`, `governance/migration.md`, `design-system.json`, root `CHANGELOG.md`) | `export-diff.log` against the release tag: those five are the only changed values; 2 brand focus values gain `!important`, 4 Expo values are new |
| P1-03 | blocker | Fixed | `dtcg_extension` = `css` for values in em, ch, % and fluid type; the gate compares the value of each row with its CSS variable (`source/checks.ts:617`) | Cases r2MapLosesUnit, r2MapKeepsUnit, r2MapPlainValue |
| P1-04 | major | Fixed | Every date formatter names its calendar, also the exported `exports/locale/format.ts` (`source/build.ts:284-360`, `:460`) | Case r2GregoryEverywhere |
| P1-05 | major | Fixed | Exactly four modes and three densities, not empty, the same tokens in each; the resolver file is checked (`source/checks.ts:571`, `:598`) | Cases r2DtcgNoContexts to r2ResolverContext |
| P1-06 | major | Fixed | The type of each member of a composite, as alias and as literal; an unknown type fails (`source/checks.ts:571`) | Cases r2CompositeAliasType, r2CompositeLiteral, r2UnknownType |
| P1-07 | major | Fixed | Two permitted texts, from the release record (`source/checks.ts:541`) | Cases r2StatusInvented, r2StatusReleasedPending |
| P1-08 | major | Fixed | Pairs of the component aliases, and every rule of the component CSS that sets text and background, for both brands (`source/checks.ts:119`, `:128`). **No failing pair in the shipped values**; the lowest is 5.14:1 (placeholder on a read-only field, light) | Cases r2ComponentAliasWrong, r2ComponentTokenUnpaired, r2CssPairLow; `colour-numbers.log` |
| P1-09 | major | Fixed | Order in normal vision and three simulations, both brands (`source/checks.ts:142`, `source/color.ts:71`). **The shipped ramps pass**; the smallest step is ΔE 5.2 (protan, light; floor 5) | Case r2RampProtanOrder; `colour-numbers.log` |
| P1-10 | major | Fixed | `!important` and order decide; a later rule that removes the cue fails (`source/checks.ts:234`, `:249`) | Cases r2OutlineImportant*, r2FocusCancelled* |
| P1-11 | major | Fixed | A strict rule: the twin is the same expression times -1, anything else fails (`source/checks.ts:261`) | Case r2TwinOtherExpression |
| P1-12 | major | Fixed | `--palette-*` fails in component and preview CSS (`source/checks.ts:303`) | Cases r2PrimitiveInCss, r2PrimitiveInFallback |
| P1-13 | major | Fixed | Style elements and attributes in every valid spelling; linked sheets, unclosed elements and colours in SVG attributes fail (`source/checks.ts:648`). It found one inline style in the TypeSpecimen card | Cases r2Style* to r2CardClean |
| P1-14 | major | Fixed | The domain terms are read from decoded, joined text; Markdown by paragraph (`source/checks.ts:453`) | Cases r2ReserveMarkup-0 to -4, r2ReserveMarkdown |
| P1-15 | major | Fixed | Runs are joined with and without a space; an unknown entity fails (`source/checks.ts:492`) | Cases r2CopySplitWord, r2CopySplitWordWbr, r2CopyUnknownEntity |
| P1-16 | major | Fixed | Rows for type styles, springs and font roles; every value of `theme.ts` needs a row or a documented source; keys resolve in every mode and density (`source/checks.ts:632`, `:638`, `source/build.ts:638`) | Cases r2ThemeUncovered, r2ThemeStaleSource, r2TsKeyOneMode |
| P1-17 | major | Fixed | A missing file or a missing root package fails (`source/checks.ts:676`) | Cases r2VersionNoRootPackage, r2VersionMissingFile (the old code crashed on it when it got the file name, and the build left missing files out) |
| P1-18 | major | Fixed | 48 px in APP for Slider and SafeAreaScaffold; the same mistake in Checkbox, NumberStepper, Filters and Link (`source/docs.ts`) | Read again; no automatic test |
| P1-19 | major | Fixed | 20 rows of the inventory now name the roles and primitives of their guideline, not only TimePicker and Sidebar (`source/inventory.ts`) | Read again row by row; no automatic test |
| P1-20 | minor | Fixed | 0.11.0 (`governance/qa-report.md:81`) | Mapping table in the same file |
| P1-21 | minor | Fixed | The sprite holds the geometry, the JSON the metadata (`source/build.ts:483`) | Read again |
| P2-CSS-01 | blocker | Fixed | Pressed, hover, focus and disabled colours on Banner, BulkActionsBar and CtaBand (`source/components.css:803`, `:663`, `:1032`) | CSS proof, 312 checks |
| P2-CSS-02 | blocker | Fixed | Disabled marks: 2.34:1 light, 2.49:1 dark, 4.65:1 hc, 4.80:1 hc-dark, 14:1 forced colours (`source/components.css:144`, `:1493`) | CSS proof |
| P2-CSS-03 | blocker | Fixed | Width and height minimum for segments, tabs, link buttons, TopNav links, record and table links (touch-target layer at the end of `source/components.css`) | CSS proof with one-letter labels in six contexts |
| P2-CSS-04 | blocker | Fixed | The thumb box includes the pointer minimum (`source/components.css:529`) | CSS proof by hit test; mutation R4 |
| P2-CSS-05 | blocker | **Needs the owner** | Done: full height (48 px in APP, 44 px on mobile Web); exception documented in `README.md`, `foundations/02-layout.md`, the prompt digest and the two picker cards. Not done: full width, see below | CSS proof at 320, 360 and 390 px |
| P2-CSS-06 | major | Fixed | Disabled wins over pressed; the edge keeps the pressed state (`source/components.css:294`). The same for a disabled selected calendar day | CSS proof |
| P2-CSS-07 | major | Fixed | The inset ring wins (`source/components.css:1252`); in the calendar the dashed range outline gives way to the focus ring | CSS proof |
| P2-CSS-08 | major | Fixed | Only body cells leave the frozen column; header cells stay sticky (`source/components.css:1219`, `:1240`) | CSS proof |
| P2-CSS-09 | minor | Fixed | `:dir(rtl)` on the grid (`source/components.css:1240`); no `[dir="rtl"]` ancestor is left | CSS proof; case r2CssNoDirAncestor |
| P2-LOC-01 | minor | Fixed | `<bdi dir="ltr">` for ids, and what a bare `<bdi>` does (`source/build.ts:472`, `README.md`) | Read again |

### Question for the owner: calendar days on narrow phones (R2-P2-CSS-05)

ASSUMPTION: seven targets of 48 px need 336 px. A 320 px screen leaves 285 px after the margins, so a day is 40.8 px wide there, 46.6 px at 360 px and 48 px from about 370 px. The typed field next to the calendar is a full-size way to enter the date. WCAG 2.2 AA (24 px) is met.

1. **Keep the documented exception in 1.0.1 (recommended).** A new layout is a design change and does not belong in a patch.
2. Decide a narrow layout for 2.0: a sheet without side margins (45.7 px at 320 px, still not 48), or a list of days, or the native date picker in APP.
3. Block 1.0.1 until there is such a layout.

## Codex diff review, part A

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| DS102A-01 | major | Fixed | With R2-P1-07 | Case r2StatusInvented |
| DS102A-02 | major | Fixed | One `x.y.z` version and one of two status forms, else the script stops before the adapter (`tooling/validators/ds-codex-audit.sh:11-14`) | `tools-proof-r2.sh` with an adapter stub: four bad inputs reached the adapter before, none now |
| DS102A-03 | major | Fixed | `tools-proof.sh` stops when the repository or the temporary folder is missing, and guards each removal | Same proof: with a failing `mktemp` 2 file commands before, 0 now |
| DS102A-04 | major | Fixed | `design` and `design/ak-default` are checked before the change of directory, then the physical path (`tooling/validators/ds-checksums.sh:16-18`) | Same proof: the old script wrote the list into the linked folder |
| DS102A-05 | minor | Fixed | `--check` needs the list tracked and staged (`tooling/validators/ds-checksums.sh:22`) | Same proof |
| DS102A-06 | major | Fixed | The finding is right, and **the PASS of P2-05 in round 1 was wrong**: it measured only the height. Checks, radios, switches and all other standalone controls have a minimum width (`source/components.css:1412` and the touch-target layer). The round-1 proof asserts both sides now | CSS proof: every standalone control with a one-letter label in six contexts (149 checks); round-1 proof run again |
| DS102A-07 | major | Fixed | With R2-P1-01 | CSS proof |
| DS102A-08 | major | Fixed | An exception names the complete label; the CommandPalette entry is "Create invoice C I" (`source/checks.ts:517`, `source/copy-exceptions.json`) | Cases r2CopyMarkOther, r2CopyMarkSame |
| DS102A-09 | major | Fixed | With R2-P1-14 and -15; interactive roles count as labels | Cases r2CopySplitEm, r2CopySplitArabic, r2CopyRoleButton, r2CopyTabEntity, r2CopySeparateLabels |
| DS102A-10 | major | Fixed | With R2-P1-10 | Cases r2ShadowImportantNone, r2ShadowImportantReal |
| DS102A-11 | major | Fixed | Offsets per stop and property, and the RTL rule must have the same selector. Two real rules (Drawer, side panel) have an extra `:not()` and a reviewed `ak-lint: rtl-keyframes` comment with the reason (`source/checks.ts:393`) | Cases r2KeyframesOtherConsumer, r2KeyframesOtherStop, r2KeyframesNarrower, r2KeyframesNarrowerNoted |
| DS102A-13 | minor | Fixed | Both cards have the region; one diagnostic, for b.html. Class: every "fail" case must give exactly the messages in `expected-diagnostics.json`, which I read line by line. Four more cases had a message for a second reason (copyExceptionOtherText, copyExceptionSecondPlace, dtcgNull, the region case) and the first three are corrected; in the fourth the stale entry is expected | `lint-cases.ts`: 308 cases |
| DS102A-14 | minor | Fixed | Word boundaries, and May (`source/checks.ts:432`) | Cases r2ReserveMetadata, r2ReserveMay |
| DS102A-15 | minor | Fixed | With R2-P1-06 | Cases r2ShadowAliasType, r2ShadowAliasGood |
| DS102A-16 | minor | Fixed | A guideline without a component fails (`source/checks.ts:667`) | Case r2InventoryOrphan |
| DS102A-17 | minor | Fixed | With R2-P1-02 | `export-diff.log` |
| DS102A-18 | minor | Fixed | The rule no longer tells a reviewer what to leave out: "This paragraph never limits what you report; when in doubt, report it." (`prompts/ds-audit-ak-default.md:13-17`) | Read again |

## Technical audit

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| TA2-1 | minor | Fixed | "No API is removed or renamed; some behaviours change, see the rows with an action", in the migration page, `README.md:3`, the changelog and release row, `design-system.json` and the root `CHANGELOG.md` | Text search for the old claim |
| TA2-2 | minor | Fixed | The rule: R2-P2-CSS-09. New lint: `[dir]` on an ancestor fails in the CSS of the system, unless the rule has an `ak-lint: dir-ancestor` comment with a reason; none is needed today (`source/checks.ts`) | Cases r2DirAncestor, r2DirAncestorInMedia, r2DirAncestorNoted, r2DirOwnAttribute |
| TA2-3 | minor | Fixed | The row follows the final code of the platform branch (`ff7c7f6`): `borderWidth.control` stays 1; the width per mode is `controlBorderWidth(theme)` or `borderWidthControl` | Read against `platforms/expo/src/theme.tsx` of that branch |
| TA2-4 | nit | Fixed | Both comments, and a third one in the same rule, name `:dir(rtl)` | The new lint and a text search |
| TA2-5 | minor | Fixed | Minimum versions in a migration row and in `README.md`. VERIFIED in the MDN compatibility data 8.1.14 (https://github.com/mdn/browser-compat-data, files `css/selectors/dir.json`, `popover-open.json`, `has.json`, `css/types/color.json`), 2026-12-20. With `exports/ak-default.css` only Firefox rises, from 121 to 125, because `light-dark()` already needed Chrome 123 and Safari 17.5. No document of the repository named a browser baseline, so there is no fallback. ASSUMPTION for the owner: these versions are acceptable | Selectors of the exported CSS compared with the release tag: `:popover-open` is the only new one; `:dir()` goes from 2 to 13 |

## Rows of the platform branch

`governance/migration.md` and the changelog describe the platform changes of branch `agent/claude/ak-default-1.0.1-fix2-platforms`, commit `ff7c7f6`.
Each row was read against the diff of that branch. The code is not in this branch, so the texts are only right after both are merged.

## Evidence

Folder `ai/prep/evidence/ds-1.0.1/r2-source/`. `SHA256SUMS` was not written again.
