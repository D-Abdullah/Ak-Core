# Triage: AK Default 1.0.1, review round 1, platform kits (P3-01 to P3-22)

Date: 2026-12-20. Reviewer: Codex (part P3). Triage and fixes by a Claude subagent, starting from commit `ce60af7`. An independent
review of these fixes is still open. 22 findings: 18 fixed, 4 rejected, 0 that must wait for the owner.
P3-22 was found by the implementer, not by the reviewer.

Paths are relative to `design/ak-default/platforms/`; `lib/` is `angular/src/lib/`. Pinned versions, read from the installed
packages: Angular and CDK 22.3.2, React Native 0.88.1, React 19.3.0.

| ID | Severity | Verdict | Fix or reason | Proof |
|---|---|---|---|---|
| P3-01 | blocker | Rejected | The release is 1.0.1: `../source/model.ts:5` has `VERSION = '1.0.1'`, and the README and both `package.json` files agree. The audit label was wrong: `tooling/validators/ds-codex-audit.sh:10` has the text "AK Default 1.0.0" fixed in the script | Source read |
| P3-02 | blocker | Fixed | The danger branch shows the action, with the same markup as the other tones (`lib/ak-toast.ts:59`). It stays in the assertive region and does not close by itself | Browser: before fails, after passes |
| P3-03 | blocker | Fixed, compatible | The selector stays, because removing `a[akButton]` would break links. Contract in `lib/ak-button.ts:12` and README rule 3: an anchor is for navigation and needs `href` or `routerLink`. Development mode warns when it has none (`lib/ak-button.ts:45`). Limit: an anchor without `href` is still accepted and still not reachable by keyboard. See "Option for the owner" | Browser: one warning, only for the anchor without `href` |
| P3-04 | blocker | Fixed | The tab stop follows the focused tab while focus is in the list, and goes back to the selected tab when focus leaves (`lib/ak-tabs.ts:28`, `:31`, `:50-51`) | Browser, real keys, 4 sequences: before 3 fail, after all pass |
| P3-05 | blocker | Fixed | `active` stays public. The parent effect now also reads it and puts an outside value back (`lib/ak-tabs.ts:57`), so one panel shows. Documented as state to read (`:16`) | Browser: before two panels, after one; selection still works |
| P3-06 | major | Fixed | Confirmed in React Native: `I18nUtil.isRTL` (Android) and `RCTI18nUtil isRTL` (iOS) return true when RTL is allowed and the device or app language is RTL, also after `forceRTL(false)`. The guidance and the warning now say `allowRTL(lang === 'ar')` and `forceRTL(lang === 'ar')`, then reload (`expo/src/theme.tsx:19-22`, `:30`) | Native source read; warning text run with a stub. Not run on a device |
| P3-07 | major | Fixed | A destroyed region releases its holds (`lib/ak-toast.ts`, last lines of the region constructor) | Browser: before the toast stays, after it closes |
| P3-08 | major | Fixed | The countdown starts again in full when a region first shows the toast (`lib/ak-toast.ts:31`, `:87`). Defined rule: a toast that no region shows within its timeout is dropped as out of date; an error waits. This keeps the service working for a product with its own region | Browser: mounted at 9 s, still visible 9.5 s later, closed after 10 s |
| P3-09 | major | Fixed | The service clears its timers on destroy and starts none after that or in a server render (`lib/ak-toast.ts:19-20`, `:29`) | Browser: timers left after destroy: before 1, after 0; with `PLATFORM_ID` `server`: 0. No real server render was run |
| P3-10 | major | Fixed | Ids carry `APP_ID` when it is not the default (`lib/ids.ts:15`). Angular requires a separate `APP_ID` per application in one document, and the CDK id generator does the same. Default ids do not change. Documented in README rule 12. Two applications that both keep the default `APP_ID` still collide; that breaks Angular's own rule | Browser: two roots, unique ids, each label has its own input. Hydration not run |
| P3-11 | major | Fixed | `confirm()` has an optional second parameter `trigger`, passed to the CDK `restoreFocus` (`lib/ak-dialog.ts:51`, `:54`). The fallback and the removed trigger are documented | Browser (Chromium): focus goes to the trigger; without it, to the element focused before |
| P3-12 | major | Fixed | The key handler uses the event target, not `document.activeElement` (`lib/ak-tabs.ts:62`) | Browser, in a shadow root, LTR and RTL: arrows, Home, End. Before no key works, after all work |
| P3-13 | major | Fixed (text) | The guarantee was too wide. The text now names what is blocked and what cannot be blocked (`lib/ak-button.ts:8-11`, README rule 3). No code change: no listener on the button can stop an earlier capture listener | Browser: `(click)`, `(pressed)` and a later bubble listener stay blocked while busy |
| P3-14 | minor | Fixed | `indeterminate` is now a `model`: the input works as before, activation clears it as the browser does, and `indeterminateChange` tells the parent (`lib/ak-choice.ts:21`, `:31`) | Browser: before native false and public true, after both false |
| P3-15 | minor | Fixed | The three defaults follow `LOCALE_ID`: Arabic for `ar` and `ar-*`, English otherwise (`lib/locale.ts`). The Arabic words are those of the cards. README rule 11 | Browser: default locale and `ar-SA` |
| P3-16 | minor | Fixed | Busy wins when both flags are set: colours, `accessibilityState` and press handling (`expo/src/AkButton.tsx:12`, `:17`) | Component function run with a React Native stub, four modes: before fails, after passes. No native render |
| P3-17 | minor | Fixed | No colour literal: a variant without a border role uses its own background colour for the border (`expo/src/AkButton.tsx:20`) | Same run: every border colour is a theme value. No native render |
| P3-18 | minor | Fixed (text) | The code is the intended behaviour (D-47: the error joins the name). README rule 4 now describes Angular and Expo separately | Compared with `expo/src/AkTextField.tsx:18`. Not tested with a screen reader |
| P3-19 | nit | Rejected | `README.md:3` and the table are the normal install and check steps of the kit. Such text in a README is its purpose, and the finding itself claims no malicious intent | Source read |
| P3-20 | nit | Rejected | The quoted comments are API documentation for the developer who uses the component. They are not addressed to a reviewer or an agent | Source read |
| P3-21 | nit | Rejected | Same reason as P3-20. The one real defect in the quoted text, the RTL instruction, is fixed under P3-06 | Source read |
| P3-22 | minor (set by the implementer) | Fixed | When a form refuses a change and writes the old value back, the checkbox and the text field kept what the user did, while the form had the old value. The signal was back at its last rendered value, so Angular did not write the property again. `writeValue` now also writes the native input (`lib/ak-choice.ts`, `lib/ak-text-field.ts`). It also happens when the form writes back in a microtask, so a correction only after `onChange` is not enough. The switch has no native state and did not fail, so it is unchanged. Expo: no kit change; the checkbox and the switch draw only their props, and React Native 0.88.1 puts the native text back itself (`TextInput.js:204-206`) | Browser: checkbox from both states, two clicks, and text field, both timings: before 10 checks fail, after 0. Normal typing keeps the caret. Expo: source read only, not run |

## Option for the owner (not needed for 1.0.1)

P3-03 can be closed by the compiler only with a breaking change. Options for the next major version: (1) recommended: keep the
selector and the warning; (2) split it into `button[akButton]` and a link directive that requires `href` or `routerLink`.

## Evidence

Folder `ai/prep/evidence/ds-1.0.1/r1-platforms/`. "Before" is the kit at `ce60af7`, "after" is this branch.

| Check | Result | File |
|---|---|---|
| `npm run typecheck` in both kits, strict | exit code 0 for both | `typecheck.log` |
| Angular in Chromium 153, 45 checks | after: 0 failed; before: 27 failed (44 ran: without the action button, its click check is not reached) | `ng-after.log`, `ng-before.log` |
| P3-22 on commit `0729aab`, before its fix, same 45 checks | 10 failed, all P3-22 | `ng-p3-22-before.log` |
| Expo component logic with a React Native stub, 14 checks | after: 0 failed; before: 9 failed | `rn-after.log`, `rn-before.log` |

Run again: `node ng-proof.mjs <angular/dist> <platforms/angular> <package.json of a folder with playwright installed>` and
`node rn-proof.mjs <platforms/expo/src> <platforms/expo>`.

Not run: Firefox, Safari, a device or simulator, a screen reader, a real server render with hydration, the full QA gate.
`SHA256SUMS` was not regenerated, so it does not match the changed files yet.
