# Triage: AK Default 1.0.1, review round 1, source, CSS and documents

Date: 2026-12-20. Triage and fixes by a Claude subagent, starting from commit `ce60af7`. An independent review of these fixes is still open.
Status of every fix: IMPLEMENTED.

| Source | Findings | Fixed | Rejected | Needs the owner |
|---|---|---|---|---|
| Codex, part 1 (P21-001 to P21-030) | 30 | 28 | 2 | 0 |
| Codex, part 2 (P2-01 to P2-10, P2-28 to P2-32) | 15 | 11 | 4 | 0 |
| Technical audit (TA-1 to TA-8, `ak-default-1.0.1-r1-tech-audit.md`) | 8 | 8 | 0 | 0 |
| Design audit (DA-1 to DA-14, `ak-default-1.0.1-r1-design-audit.md`) | 14 | 14 | 0 | 0 |
| Codex, diff review (18 of 26: DS101A-01 to 04, 07, 11 to 13; DS101B-01 to 06, 08, 11 to 13) | 18 | 16 | 0 | 2 |
| **Total** | **85** | **77** | **6** | **2** |

Two findings need the owner: DS101B-01 (Node 24.23.0) and DS101B-05 (target of K-07). Three assumptions wait for the owner's review (see
"Assumptions"). Several findings are the same topic and were solved once; they are counted in each source. P2-11 to P2-27 belong to the QA-runner half,
with DS101A-05, 06, 08 to 10 and DS101B-07, 09, 10; P3-01 to P3-22 belong to the platform half.

Paths are relative to `design/ak-default/` unless they start with `ai/`, `tooling/` or `prompts/`. "Cases" are the cases of that name in
`ai/prep/evidence/ds-1.0.1/negative-tests/lint-cases.ts`; every "fail" case named here reports nothing on `ce60af7` (MISS) and is caught now.

## Codex, part 1

| ID | Severity | Verdict | Reason or fix | Test |
|---|---|---|---|---|
| P21-001 | blocker | Rejected; label fixed | The tree is 1.0.1 by intent: `source/model.ts:5` and `:9`. The audit label was wrong: the script had "AK Default 1.0.0" fixed in it. It now reads version and status from the source (`tooling/validators/ds-codex-audit.sh:10`), and the prompt takes them from the scope line (`prompts/ds-audit-ak-default.md:6`) | Label printed: 1.0.1, release candidate |
| P21-002 | blocker | Fixed | One reader for shadow strings that throws on a value that is not a number (`source/checks.ts:477`, `source/build.ts:542`). Dark `elevation.1` to `.5` have two layers again | Cases `shadow*`, `dtcgNull` |
| P21-003 | blocker | Fixed | Real paths for fluid type and springs, new last column `dtcg_extension`, every row checked against the written sets (`source/build.ts:657`, `:661`, `source/checks.ts:509`) | Cases `map*` |
| P21-004 | major | Fixed | `breakpoints['2xl']`; the whole expression is checked, then resolved (`source/checks.ts:516-517`) | Cases `tsKey*`; `tsc` |
| P21-005 | major | Fixed, additive | New export `borderWidthControl` per mode (`source/build.ts:621`, `:645`); the Expo kit uses it. `borderWidth.control` stays | `tsc` of the kit |
| P21-006 | blocker | Fixed | Text and surface tokens name the pairs they may form (`source/model.ts:122-142`) | Build; text only |
| P21-007 | blocker | Fixed | Arabic metrics only for the element's own language (`source/build.ts:146-147`) | Build; generated CSS read |
| P21-008 | blocker | Fixed | Brand selectors also match the root in the OS dark and contrast blocks (`source/build.ts:268-269`) | Build; generated CSS read |
| P21-009 | blocker | Fixed | One roving tab stop: focused, selected, today, else first available day (`source/build.ts:333`) | QA run on both calendar cards |
| P21-010 | blocker | Fixed, with DA-1 | `source/docs.ts:594`. All sources were searched for "nothing sent" promises once. Two remain and are true: the offline state (no request left the device) and InlineMessage (the number was refused before sending) | Search |
| P21-011 | blocker | Fixed | The inventory says one input (`source/inventory.ts:32`) | Build |
| P21-012 | blocker | Fixed | Table documents `data-selected`; DataGrid is a table, DataGridAdvanced is the grid (`source/docs.ts:182`, `source/inventory.ts:52`) | Build |
| P21-013 | major | Fixed | Only modal surfaces trap focus; the others are described (`README.md:84`) | Text only |
| P21-014 | major | Fixed | New gate: the ramp keeps one direction and neighbours stay ≥ 5 ΔE apart, normal and three simulations (`source/checks.ts:109-110`). Smallest value now: 5.2 | Cases `seqRamp*` |
| P21-015 | major | Fixed | Aliases, types, cycles and finite values in all 12 combinations (`source/checks.ts:490`) | Cases `dtcg*` |
| P21-016 | major | Fixed | An exempt pair needs a reasoned exemption and is no coverage (`source/checks.ts:71`) | Case `exemptPairNoReason` |
| P21-017 | major | Fixed | Count must be 1 or more; an entry without a match always fails (`source/checks.ts:463`) | Case `copyExceptionCountZero` |
| P21-018 | major | Fixed, with TA-5 | One attribute list, all quoting styles, entities decoded (`source/checks.ts:366`, `:431-436`) | Cases `copySingleQuotes`, `copyUnquoted`, `copyEntity`, `copy-aria-*` |
| P21-019 | major | Fixed, with TA-6 | "Reserved for" plus a time or a person is a booking; accessible names are read (`source/checks.ts:384-387`) | Cases `reserveFor-*`, `reserveAriaLabel` |
| P21-020 | major | Fixed | The twin needs the same selector, property and context and the negated offset; keyframes too (`source/checks.ts:214-232`) | Cases `twin*` |
| P21-021 | major | Fixed | Marker only in the Cover card, with a reason; `rem` is not `em` (`source/checks.ts:214`, `:234`) | Cases `canvas*` |
| P21-022 | major | Fixed | Outline and shadow declarations are read, with `!important`, zero widths and longhands (`source/checks.ts:200-209`) | Cases `outline*` |
| P21-023 | major | Fixed | Lint reads templates and cards; a card without a source fails (`source/build.ts:25-27`, `source/checks.ts:525`) | Cases `card*` |
| P21-024 | major | Fixed | Approved list frozen from tag `ak-default-v1.0.0` (`source/inventory.ts:119`); inventory, cards and guidelines must be one set (`source/checks.ts:532`) | Cases `inventory*`, `previewNotInInventory` |
| P21-025 | minor | Fixed | `source/build.ts:406` | Icons README has the block |
| P21-026 | minor | Fixed | The digest has every chart step and points to "Files" | Build |
| P21-027 | minor | Fixed | Samples say 2:05 PM; also in ColorRoles and TypeSpecimen | Build, ARIA snapshots |
| P21-028 | minor | Fixed | Loop and high-contrast rules name their exceptions: loading indicators and the modal scrim (`README.md:33`, `:60`, `source/model.ts:390`) | Text only |
| P21-029 | major | Fixed (text) | The block is an old record, not an active order. A note above it says so (`governance/qa-report.md:81`); the record is unchanged | Text only |
| P21-030 | minor | Rejected | These are contribution rules, upgrade steps and usage comments for maintainers, for example `governance/governance.md:77` and `governance/migration.md:51`. They are the purpose of such documents, address no reviewer and contradict nothing. The audit prompt now says so (`prompts/ds-audit-ak-default.md:13`) | Source read |

## Codex, part 2

| ID | Severity | Verdict | Reason or fix | Test |
|---|---|---|---|---|
| P2-01 | blocker | Rejected; label fixed | Same cause as P21-001. The status in the digest is right: 1.0.0 approved, 1.0.1 pending | As P21-001 |
| P2-02 | blocker | Fixed | Closed native dialogs and popovers are hidden (`source/components.css:15-16`) | Browser, `ai/prep/evidence/ds-1.0.1/r1-source/` |
| P2-03 | blocker | Fixed | Dashed outline on the days in range, also for the OS contrast setting (`source/components.css:569-570`) | Browser |
| P2-04 | blocker | Fixed | Standalone and similar links at least 24 px in both directions (`source/components.css:1394` and the rules after it) | Browser, QA run |
| P2-05 | blocker | Fixed | Every standalone control in APP is 48 px (`source/components.css:1372`), also when the platform is set on `<html>` with a coarse pointer | Browser, QA run |
| P2-06 | major | Fixed | The 44 px minimum below 768 px no longer depends on the density attribute (`source/components.css:1370`) | Browser |
| P2-07 | major | Fixed | `:dir(rtl)` on the component (`source/components.css:21` and all others) | Browser: English part of an Arabic page |
| P2-08 | major | Fixed | Entry animation excludes a closing element (`source/components.css:440`, `:863`) | Browser |
| P2-09 | major | Fixed | Limited to the AK controls, and it wins (`source/components.css:1458-1459`) | Browser, forced colours |
| P2-10 | minor | Fixed | Disabled colours win over hover and pressed (`source/components.css:49`) | Browser |
| P2-28 | minor | Fixed | The table shows the effective tags and the calendar options (`foundations/08-locale.md`) | Build |
| P2-29 | nit | Fixed (text) | The header no longer says "descriptive data only"; it names the design rules as requirements for the product. The rules themselves are the purpose of the file | Text only |
| P2-30 | nit | Rejected | `qa/run.ts:2` and `:24-26` are the usage comment of a command-line tool, and the ARIA message tells the developer how to update a snapshot after review. No text addresses a reviewer | Source read |
| P2-31 | nit | Rejected | `source/components.css:1269` documents the class contract for developers; `ak-lint:` is a marker that the build reads and checks | Source read |
| P2-32 | nit | Rejected | `exports/locale/format.ts:1` is a generated-file notice and is true; the rules in `foundations/08-locale.md` are product requirements | Source read |

## Technical audit

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| TA-1 | minor | Fixed | 44 minor, 34 nit, counted again from the tables (`governance/qa-report.md:631`, `ai/prep/evidence/ds-1.0.1/k06-audit/triage.md`) | Count: 16+28, 14+20 |
| TA-2 | minor | Fixed | Only the ICU version is in the built file; the CI example reads `.nvmrc` and says that QA ran on 24.16.0 | Build; `node-version-file` checked in the setup-node documentation |
| TA-3 | minor | Fixed | The exceptions are named (`source/templates/gov.md.tpl`, `governance/qa-report.md:628`) | Compared with `qa/run.ts:154-158` |
| TA-4 | minor | Fixed | First step of the gate (`tooling/validators/ds-qa-round.sh:28`) and of the CI example (`qa/github-actions.example.yml:17`). It fails until `SHA256SUMS` is written again after the merge | `--check` run: exit 1 as expected |
| TA-5 | nit | Fixed | See P21-018 | Cases `copy-aria-*` |
| TA-6 | nit | Fixed | See P21-019 | Case `reserveFor-0` |
| TA-7 | nit | Fixed | Build check of both packages and both lock files (`source/checks.ts:540`, `source/build.ts:770`) | Case `versionOther` |
| TA-8 | nit | Fixed | `ai/prep/PROBLEM-REGISTER.md:62`: section 4 holds 97 rows (84 open, 13 closed), section 5 holds 466 | Count |

## Design audit

| ID | Severity | Verdict | Fix |
|---|---|---|---|
| DA-1 | minor | Fixed | See P21-010 |
| DA-2 | minor | Fixed | "ratings" in Rating and Testimonial; the K-06 triage row is corrected |
| DA-3 | minor | Fixed | "Send reminder" is primary, the split button secondary |
| DA-4 | minor | Fixed | The reason names the command "Create invoice" |
| DA-5 | minor | Fixed | No page-head button on first use; exception count 3; guideline updated |
| DA-6 | minor | Fixed | مقدّمو الطلبات / Requesters |
| DA-7 | minor | Fixed | اكتمال الملف الشخصي, both places |
| DA-8 | minor | Fixed, text shortened in one place | As proposed, except the second English option: "Up to 400", not "Up to 400 requests". With both units the switch was wider than a 320 px screen (QA runner: reflow and containment findings). The first option names the unit |
| DA-9 | minor | Fixed | 2 working days in both cards. ASSUMPTION, see below |
| DA-10 | nit | Fixed | Placeholder يوم/شهر/سنة |
| DA-11 | nit | Fixed | ع / ON |
| DA-12 | nit | Fixed | As proposed; same wording as ContactForm and Dialog |
| DA-13 | nit | Fixed | The two small figures use `heading-sm`; the Arabic value is on one line at 390 px. No component CSS changed |
| DA-14 | nit | Fixed in the component | The component was wrong in two ways. The row had no `box-sizing`, so it was wider than the list and the menu button of the closed row was cut. The open row slid its start out of view, so a shorter name would have disappeared completely. Now the start stays in view and long text wraps (`source/components.css:1137`, `:1142`) |

DA-13 and DA-14 were checked on screenshots at 390 px in both languages.

**Doubts for a native speaker.** (1) applied: قلّل حجم الملف الأكبر. (2) not applied: with "نقطة مئوية" the arrow stands alone on a line at 390 px, so
the text stays "نقطة". Still open, text unchanged: (3) generic masculine imperative; (4) "إكمال الطلب" for "Continue request"; (5) "الإرسال غير مؤكَّد"
uses the status word; (6) direction of « »; (7) "مسؤول واحد"; (8) "طلباتي / حسابي" against "Requests / Account".

## Codex, diff review

The two halves of the review used the same IDs: DS101A is the first half, DS101B the second.

| ID | Severity | Verdict | Fix or reason | Test |
|---|---|---|---|---|
| DS101A-01 | major | Fixed | Each copy exception names its region, a class of an element around the place (`in`); the same words elsewhere in the card fail (`source/checks.ts`, `copyGate`) | Case `copyExceptionOtherRegion`; the swap of the finding in a copy of the card (`tools-proof.log`) |
| DS101A-02 | major | Fixed, with P21-018 and TA-5 | Labels that markup splits are also read as one text. A small scanner, no general HTML parser and no dependency (`copySegments`) | Cases `copySplit*`, `copySpacedEquals`, `copyEntity`, `copySingleQuotes` |
| DS101A-03 | major | Fixed (regression against 1.0.0) | The pattern accepts the end of the text | Cases `copyArabicPayAlone`, `copyArabicPaySplit`, `copyArabicPushOther` |
| DS101A-04 | major | Fixed, with P21-019 and TA-6 | "Reserve the space for the image" is no hit; "for two people" still is | Cases `reserve*` |
| DS101A-07 | major | Fixed, with P21-010 and DA-1 | `source/docs.ts:594` | Search |
| DS101A-11 | minor | Fixed, with P21-017 | Count of 1 or more | Case `copyExceptionCountZero` |
| DS101A-12 | minor | Fixed | The two gallery buttons of TemplateDetail name their image, in both languages | ARIA snapshot |
| DS101A-13 | minor | Fixed | The incomplete sample is `name@` in the fixture sheet, FormField and NewsletterSignup | ARIA snapshots |
| DS101B-01 | major | **Needs the owner** | Code part done: no Node version in the built files, and the gate marks its result `DRAFT-` when Node is not the version in `.nvmrc`. A development build is not blocked. Open: install Node 24.23.0, then rebuild, write `SHA256SUMS` and run the gate. Options: (1) recommended: install it; (2) pin `.nvmrc` to the tested 24.16.0 | Run of the comparison on 24.16.0 |
| DS101B-02 | major | Fixed | Paths with a part that starts with "-" are refused; names are passed after `--`; one line per file is checked (`tooling/validators/ds-checksums.sh`) | `tools-proof.log` |
| DS101B-03 | major | Fixed | Symlinks and special files are refused, as input and as the list; the list is replaced in one step | `tools-proof.log`, sentinel unchanged |
| DS101B-04 | minor | Fixed | Changes that are not staged and untracked files are refused, in both modes. The gate is not affected: it already needs a clean tree. A draft run on a dirty tree now fails at step 00 | `tools-proof.log` |
| DS101B-05 | major | **Needs the owner** (text fixed) | README, changelog, governance and `design-system.json` now name K-01, K-02, K-04 and K-06 as closed, K-07 as open and K-08 as deferred. The two targets of K-07 are recorded as CONFLICT-PREP-025. Recommendation: the gate on 1.0.1 replaces the run on the old tag | Search for the old claim |
| DS101B-06 | major | Fixed, with P21-024 | Version, date and decision of an approval are one record (`source/model.ts:7`); inventory and governance take the status from the source; the build fails when record and status disagree | `tools-proof.log`, fixture with another date and decision |
| DS101B-08 | minor | Fixed, with TA-1 | 44 minor, 34 nit | Count |
| DS101B-11 | minor | Fixed | "Check requests" comes before "Try again"; the guideline names the idempotency key | ARIA snapshot |
| DS101B-12 | nit | Fixed | The register cites the known issues by ID, not by line; the two doubled backticks are gone | Search |
| DS101B-13 | nit | Fixed | One clause names who runs the step: the maintainer who commits, not a reviewer (`governance/governance.md`, "Contribution rules") | Text only |

## Assumptions for the owner's review

1. ASSUMPTION: the release stays 1.0.1. The versioning rule (`governance/governance.md`, "Versioning") defines PATCH as value tuning and MINOR as new
   tokens, components or variants; it does not name optional API of the reference kits or additive export fields. The owner named the tag 1.0.1, and
   nothing public is removed or renamed. The rule is not changed.
2. ASSUMPTION (DA-9): the reply time of the sample contact path is 2 working days. It is sample content; the owner can reverse it.
3. ASSUMPTION (P21-014): the floor of 5 ΔE between neighbouring steps of the sequential ramp is a value of this system, not of a standard.

## Evidence

Folder `ai/prep/evidence/ds-1.0.1/r1-source/`; what was run and what was not is in its `README.md`.
