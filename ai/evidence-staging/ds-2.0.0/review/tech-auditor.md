**Result: fix first.** The generated files and tests hold up. The one major finding is that the QA report has no section for 2.0.0.

| Id | Sev | File:line | What | How reproduced | Suggested fix |
|---|---|---|---|---|---|
| T53-01 | major | `design/ak-default/governance/qa-report.md:608` (last section, §20 is 1.0.1) | The release candidate has no QA report: nothing on 2.0.0 method, gate result, open limits or what was not checked. `README.md:80` points readers here for test reports. If it is planned after the final reviews, it must land before the owner gate. | `grep -c "2\.0\.0" governance/qa-report.md` gives 0 (640 lines) | Add a §21 for 2.0.0 with status IMPLEMENTED, gate-2 evidence, and the device, screen-reader and email-client checks not done |
| T53-02 | minor | `design/ak-default/exports/expo/theme.ts:811` | `fontFamilies.display` is "Fraunces", but `exports/fonts/app/` ships no Fraunces file and the fonts README says APP uses none. Latin `display*` styles in Expo name a font the app does not get. The 1.0.1 theme says the same, so this is not new. | `ls exports/fonts/app` shows 6 files, all IBM Plex; compare the `display2xl` entry in `theme.ts` | Point the APP display family at IBM Plex Sans, or say in the fonts README what an app must load |
| T53-03 | nit | `design/ak-default/components/TemplateEmail/README.md:31` | The "Forced colours" text claims the focus ring and a runner check. That can hold only for the preview card, not for the `exports/email/` files the README says to send. | Read the README beside `exports/email/receipt.ar.html`, which has no focus style | Limit the sentence to the preview, or drop it for this card |

For each finding, `testToProve` is the command or comparison in its "How reproduced" cell. Confidence is high for T53-01 and T53-02, medium for T53-03.

**Checked, no finding**
- **Clean build:** exit 0 and `diff -rq` against a second clean extraction shows no difference. `sha256sum -c` on `SHA256SUMS` (894 entries) exits 0.
- **Stale files:** the only generated-folder files the build does not rewrite are hand-written ones (four specimen cards, fonts, illustrations, charts, preferences script) and `design-system.json`.
- **Public names since `ak-default-v1.0.1`:** only `.ak-hero__lead`, `__proof` and `__media` are removed, and the migration text and `governance.md` name all three. I found no removed custom property, token, card or export file, and no removed Expo theme export.
- **Test weakening since `84e1890`:** the changed negative cases I compared (K-13, REL-1 to 3, M-7, M-8, B-219, DEV-1) all still exist. The T1.3 chart checks still exist and now expect 3 charts instead of 2. The diff of `run.ts` only reports the current viewport width. The removed `known-findings.json` entries tighten the gate.

**Sampled**
- Class, `data-*` and token names cited in all component READMEs, foundations and export READMEs, checked by script. The unmatched ones I saw were prefixes, not missing names.
- `exports/charts` (README; source only skimmed), all 6 email files (Arabic and English text compared, receipt total re-added), the illustrations README, licences and one SVG.
- Expo theme, brand type check and `theme.tsx`, font files and `font-face.css`, DTCG resolver references, `ak-preferences.js` with its README.
- **Aria trees:** all scanned by script, with Avatar, Card, Illustrations, MapCard and OfflineBanner read in full.
  - The unnamed `img` entries I opened are nested inside a named chart image.
  - The Arabic line in the English `TemplateWebHome` is intended, documented and marked `lang="ar"`.
  - I found no heading-level jump and no difference in meaning in what I read.

**Tests broken on purpose**

| Rule broken | Case | Result |
|---|---|---|
| Source part of `ee354440` reverted | B-254, B-240a, B-241, B-242 | All 4 FAIL, as they should |
| Same | B-240b (control that expects a clean build) | PASS, as expected |
| Platform version check disabled | REL-3 | FAIL, as it should |
| Drawer brand-name wrap removed | PRB-DS-265, `.ak-drawer`, 200% text | 2 checks FAIL |
| `.ak-filterpanel[popover]` removed | PRB-DS-265, filter panel with its one class | 4 checks FAIL |
| Listbox six-row limit removed | PRB-DS-266, listbox beside its trigger | 8 checks FAIL |
| Listbox and calendar flip rule removed | PRB-DS-266, calendar flipped above | 4 checks FAIL |

K-13, REL-1 to 3 and DEV-1 pass on the unbroken tree. Commit `3502217e` (T5.1) changes no file under `qa/`, so it has no new test of its own to break.

**Not checked**
- The behaviour run on the broken tree was cut by my timeout after 616 PASS and 18 FAIL. All 18 failures belong to the four CSS breaks; the remaining cases did not run.
- I did not break the new test in `tooling/validators/tests/ds-codex-audit.test.mjs`, the "last line of a long text" check or the "product flip rules win" check.
- I did not compare every removed line of `behaviour.test.ts` one by one, or every negative case id against the baseline.
- Rendering, typecheck, the full gate and the Angular kit beyond a search for removed APIs.

**Commands run**
- `npm ci --prefer-offline`
- `node ../source/build.ts` in scratch
- `diff -rq`, `sha256sum -c`
- `git archive` of `37dcd989` and `ak-default-v1.0.1`
- `node negative.test.ts --case …`
- `node behaviour.test.ts --tree <broken scratch tree>`
- `grep`, `comm` and a Python scan of the aria trees

**Mistakes I made**
- The behaviour run needed more than the 595 s timeout I gave it.
- Several commands were refused by the Bash guard (`git -c`, `find -exec`, and patterns inside heredocs or quotes). I rewrote them more simply.
- One chain stopped on a zsh "no matches" error and left the scratch copy half prepared. I restored it and checked it with `diff` before going on.

**State and leftovers**
- The audit copy `<repo>/.claude/worktrees/wt-ds2-t5.3-tech` has a clean `git status` at `37dcd989`. I broke rules in it temporarily and restored them. `design/ak-default/qa/node_modules` from `npm ci` remains there.
- Deleting my scratch folder was denied, so it is still there: `/tmp/claude-1000/-home-abdullah-projects-AK-Core/577076e9-0bed-40c3-b796-db09a691175e/scratchpad/t53.8WV9Hz`
