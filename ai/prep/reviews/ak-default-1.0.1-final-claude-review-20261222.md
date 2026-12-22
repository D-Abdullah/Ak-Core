<!-- Report of the independent-reviewer subagent (fresh context, read-only) on commit dca0a54, stored as received; only local paths are shortened. -->

# Review of AK Default 1.0.1 (`dca0a54`)

**I found no product defect or regression in what I tested that blocks a PATCH release for 1.0.0 users.** There are no blocker or major findings. There are 5 minor findings and 7 nits, mostly wrong or stale text. Correct F1 to F5 before release; F3 closes only after the full gate, which was still running and which I did not judge.

Paths are relative to `<repository>/`; `ds/` means `design/ak-default/`.

## Findings

| ID | Severity | Class | File:line | What is wrong | How proved | Proposed fix | Test to prove the fix | Confidence |
|---|---|---|---|---|---|---|---|---|
| F1 | minor | document / compatibility | `ds/governance/migration.md:206` | The row says every natively disabled `<button>` has the disabled look, and "buttons that you disable natively now look disabled". This is false for `.ak-fab`, `.ak-navitem`, `.ak-presets button` and `.ak-control__action`. They still look enabled, with a pointer cursor. A product that removes its own styles, as the row advises, loses its only disabled cue. The CSS behaviour is unchanged from 1.0.0. | Computed styles in Chromium, light mode, both versions. `.ak-btn`, `.ak-iconbtn` and the number-stepper button do change; the four above do not. `aria-disabled` has no effect on them either. | Name the components that have a disabled look and limit the "remove your own styles" advice to them. Put a disabled look for the rest in a later version. | Compare enabled and `disabled` styles for each class named in the row. | high |
| F2 | minor | document | `ds/governance/qa-report.md:626` | It says "The same second model reviewed the fixes" for the platform kits. I found no evidence of that. The kits' own triage says the review is still open. | `ai/prep/reviews/triage-ak-default-1.0.1-r3-platforms.md:4` says "An independent review of these fixes is still open". The stored `r3-source/review2-*` files cover the product part only, and its triage excludes `platforms/`. | Store the review and update the triage, or remove the sentence. | The row links to a stored review that names the kit files. | medium: the review may exist outside the tree |
| F3 | minor | document (release step) | `ds/governance/qa-report.md:632` | It says `qa/results/latest.json` "is the result of the final gate" in 1.0.1. At HEAD the file is still the 1.0.0 draft run. The same error was already registered for 1.0.0 (PRB-DS-006, PRB-DS-007). | `cmp` with `ai/prep/evidence/ds-1.0.0/round-4-gate-draft/qa-results/latest.json`: identical. | After the gate, copy its result and update `SHA256SUMS`, as the text describes. Do not release before that. | `cmp` with the final-gate result, then `sha256sum -c SHA256SUMS`. | high |
| F4 | minor | document | `ai/prep/PROBLEM-REGISTER.md:178`, `:65-67` | PRB-DS-011 (K-07) is OPEN, tells the reader to run the gate on the old tag, and says "the owner decides". PD-041 decided this. The "Most important open items" text also still lists K-01 and K-02, which are fixed, and K-07 on the tag. | `ai/prep/CONFLICTS.md` CONFLICT-PREP-025 is RESOLVED 2026-12-22; `KNOWN-ISSUES-ak-default-1.0.1.md` marks K-07 superseded. | Update the row and the paragraph. If the status changes, update the counts too. | Compare the row with CONFLICT-PREP-025 and recount. | high |
| F5 | minor | document | `ds/source/docs.ts:336`, `ds/components/Slider/README.md:28` | The guideline quotes the error "The minimum is more than the maximum". The card shows "Enter a minimum that is not above the maximum" and "Enter a maximum that is not below the minimum". | The quoted sentence occurs 0 times in `ds/components/Slider/preview.html`. | Quote the texts of the card and rebuild. | Search the card for each quoted error. | high |
| F6 | nit | document | `ds/platforms/README.md:14`, `ds/platforms/angular/src/lib/ak-button.ts:20-21`, `ds/platforms/angular/src/lib/ak-choice.ts:41` | They say the component CSS needs `aria-disabled="true"` for the disabled colours. Since R3-N2 the native state is enough, also inside a disabled fieldset. | Computed styles of a native `disabled` `.ak-btn`: disabled colours, no ARIA attribute. | Say the attribute is kept for compatibility. | Read against `ds/source/components.css:109-111`. | high |
| F7 | nit | document | `ds/governance/governance.md:108` (also `ds/source/templates/gov.md.tpl`) | "A toast with an action still closes after 10 s, and the action stays" can be read as the action outliving the toast. The kit README says the action leaves with it. | `ds/platforms/README.md:19`, rule 8. | Write "toasts may still carry an action; it leaves with the toast". | Read both texts together. | medium |
| F8 | nit | document | `ds/source/components.css:1436`, `ds/exports/ak-components.css:1438`, `ds/components/bundle.css:1533` | The comment names `foundations/02-layout.md`, which does not exist. The file is `04-space-layout.md`. | Listing of `ds/foundations`. | Correct the source and rebuild. | Every foundation path in the CSS exists. | high |
| F9 | nit | product (sample text) | `ds/source/previews/PricingTable.html.tpl:6` | The second English option is "Up to 400" without a unit. The first option and both Arabic options have one. `ds/governance/governance.md:118` says the switch names its unit. | Read in the template. | "Up to 400 requests". | Read the rebuilt card. | high |
| F10 | nit | document | `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` (K-07) | The recommendation still says to run the gate on the release tag, while the status beside it says superseded. | Read in the file. | Mark the recommendation as historical. | Read the row. | high |
| F11 | nit | document | `ai/prep/reviews/triage-ak-default-1.0.1-r3-product.md:3`, `:55` | The header says the independent review is open, but a later section records it. The owner question P21-18 has no note that PD-040 answered it. | Read in the file. | Update the header and add the answer. | Read the file. | high |
| F12 | nit | document | `ai/prep/evidence/ds-1.0.1/README.md:3-4` | It names only the owner's approval (A3.8) as open. `KNOWN-ISSUES-ak-default-1.0.1.md` also lists the gate and the independent reviews. | Read both files. | List all open steps until they close. | Compare both files. | high |

I found no new check gap and no prompt injection in what I read.

## The four questions

1. **Product defects: PASS.** Only F9, a sample text.
2. **Compatibility: PASS, with F1 to correct.** I found no token value change except the corrected dark shadows in the DTCG export, and no removed file. The style changes I saw are all named in the migration guide.
3. **Statements in documents: FAIL.** F1 to F8 and F10 to F12, none above minor.
4. **Register rows PRB-DS-214 to 252: PASS.** All 39 rows match the triage in ID, severity, text, location and status. The summary counts are correct. F4 is outside this range.

## What supports this

- **Generated files:** a rebuild of a scratch copy gave an identical tree, exit 0, and `SHA256SUMS` verifies.
- **1.0.0 markup under both versions:** compared in light, dark, hc and hc-dark, with 128 distinct differences, all matched to migration rows.
- **Spot checks:** forced colours with RTL, coarse-pointer sizes, the fallback export in four modes, closed dialogs and popovers, and the text counters in Textarea and FormField.
- **Kits:** I read all the Angular library and Expo component source files.

The repository is unchanged. My scratch files are only in `<scratch>/review-agent/`.

## Not checked

- The full QA gate and its result, and the negative tests.
- The kits at run time, and their type checks; I only read the code.
- Firefox, Safari, real devices, screen readers and web fonts. The minimum browser versions are not proved by me.
- Hover and pressed states, and a full keyboard walk. Forced colours, RTL and coarse pointer were sampled, not covered for every component.
- The changes in `ds/source/checks.ts`, `ds/qa/run.ts` and `ds/qa/negative.test.ts` were not reviewed, so "no new check gap" is weak evidence.
- Some very long lines in the guideline and card changes were read only in part.
- PD-034 to PD-042 themselves; I used the decisions as you gave them.
