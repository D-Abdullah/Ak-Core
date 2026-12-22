# Triage: AK Default 1.0.1, review round 3, platform kits

Date: 2026-12-20. Reviewers: Codex (P3-01 to P3-07, R3-B-01, R3-B-02) and the technical auditor (TA3-1). Triage and fixes by a Claude
subagent, starting from commit `a5e0757`. Status: IMPLEMENTED. The final review of 2026-12-22 read all kit sources (`triage-ak-default-1.0.1-final.md`).
10 findings, 7 different defects: 7 fixed, 0 rejected, 0 need the owner. One more defect, R3-PLAT-N1, was found and fixed by the
implementer.

Paths are relative to `design/ak-default/platforms/`; `lib/` is `angular/src/lib/`. The proof programs name the findings `R3-P3-…`,
because rounds 1 and 2 also have a P3-01.

| ID | Severity | Verdict | Fix | Proof |
|---|---|---|---|---|
| P3-01, R3-B-02 | blocker, major | Fixed | One rule, `blocked()`, for native and replayed clicks (`lib/ak-button.ts:69`, used at `:53`, `:65`, `:72`). A blocked host also loses the attributes by which Angular finds the target of a replay, so a template `(click)` does not run either. This is now decided after the bindings of each check (`ngAfterViewChecked`, `:62`), so an anchor that only the client switches off is covered | Hydration, whole page and deferred block: anchor switched off on the server, and one switched off only in the browser. Before: `(click)` and `(pressed)` ran. After: neither; switched on later, one click counts once |
| P3-02 | blocker | Fixed | The role depends only on the missing `href`, the tab stop also on `aria-disabled` (`lib/ak-button.ts:101`). A server render gets both. It also writes `data-ak-added` with the names of the generated attributes; the client reads and removes it (`:85`), because otherwise it would take them for the author's own, keep them after an `href` comes, and not handle the keys | Hydration: markup of the server, the same after hydration, keys, own attributes kept, `href` later. Browser: switched off and on at run time |
| P3-03, R3-B-01 | blocker, major | Fixed | A server id starts with `aks-<APP_ID>-`, also for the default application; a client id always starts with `ak-` (`lib/ids.ts:17`). Client ids do not change | Hydration: a waiting server block of the default application beside a client application with `APP_ID` `s`. Before: the same ids twice and labels of the wrong control |
| P3-04, TA3-1 | major | Fixed | The largest `timeoutMs` (and any larger number, which is capped to it) starts no countdown, also after a pause or in a new region (`lib/ak-toast.ts:8`, `:48`) | Browser, fake clock: there after twice 24.86 days, after hover and after a new region; the action works; an ordinary toast still expires |
| P3-05 | major | Fixed | The service remembers which toasts a region has shown, until they are dismissed; `present()` restarts a countdown once for each toast (`lib/ak-toast.ts:42-45`) | Browser: three new regions in 9 s, closed at 10 s; paused at 9 s, new region, resumed: closed after 3 s |
| P3-06 | minor | Fixed | Disabled colour roles for box, mark and label, the same as `.ak-check` on the web (`expo/src/AkChoice.tsx:29`) | Component logic in four modes, checked and not |
| P3-07 | minor | Fixed | A focus ring outside the border, as `.ak-control` has on the web (`expo/src/AkTextField.tsx:21`); the danger border stays. The ring is on every focused field, because the same line had the same defect for a valid field in high contrast: there `border.strong` equals `border.focus` and both widths are 2 | Component logic in four modes, valid and invalid |
| R3-PLAT-N1 | minor | Fixed | Found by the implementer, the same gap as P3-06: a disabled state without a visual difference. Expo `AkSwitch`: disabled colour roles for track, thumb and label (`expo/src/AkChoice.tsx:13`). Angular `akButton` and `akIconButton` with a native `disabled`, and `ak-switch`: the component CSS has the disabled colours only for `aria-disabled="true"`, so the kit sets it too (`lib/ak-button.ts:63`, `:130`, `lib/ak-choice.ts:48`). `ak-text-field`: `data-disabled` on the control (`lib/ak-text-field.ts:17`). See the sweep below | Computed colours in Chromium with the shipped CSS, four modes, disabled and enabled again; hydration; Expo component logic in four modes |

One expectation of an older proof changed: in `ng-proof.mjs` the DS102B-12 check for `aria-disabled` asked for no role. That was the defect
of P3-02, so it now checks only the tab order and the activation, and new checks ask for the role.

## Limits

- A key pressed on an anchor without `href` before hydration is lost: Angular replays the click, which such an anchor does not send for a
  key. The comment and README rule 3 say so and recommend a `<button>`.
- The removal of the replay attributes depends on Angular 22.3.2, as in round 2, and must be checked at an Angular upgrade.
- `outline*` styles need the New Architecture of React Native (VERIFIED: https://reactnative.dev/docs/view-style-props, 2026-12-20). The
  installed 0.88.1 sources apply them to every view on Android (`BaseViewManager.java:862-882`) and iOS (`RCTViewComponentView.mm:1179`).

## Sweep for R3-PLAT-N1: every interactive component of both kits

| Component | Result |
|---|---|
| Expo `AkSwitch` | Gap, fixed. Light and dark: the track has another colour for on and off. High contrast: the two roles have the same value, so the thumb position shows the state, with a thumb that stands out from the track |
| Expo `AkCheckbox` | Gap, fixed as P3-06 |
| Expo `AkButton` | No gap: every variant, four modes |
| Expo `AkTextField` | Has no disabled state |
| Angular `akButton` (5 variants), `akIconButton` (3 variants), native `disabled` | Gap, fixed. Not while busy: busy keeps the normal colours, as in Expo. An `aria-disabled` of the author is never removed |
| Angular `<a akButton aria-disabled="true">` | No gap |
| Angular `ak-switch`, `ak-text-field`, disabled by the form | Gap, fixed |
| Angular `ak-checkbox` | No gap |
| Angular `ak-tabs`, dialog, toast region | Have no disabled state; their buttons are `akButton` and `akIconButton` |

Limits: the kit reads `disabled` of the button itself after each Angular check, not of a `fieldset` around it, and not a change made
directly on the element outside Angular. A rule for `:disabled` in `source/` (`.ak-btn`, `.ak-iconbtn`, `.ak-switch`, `.ak-control`)
would cover these cases and plain HTML too; that is outside `platforms/`. Forced colours already have such a rule.

## Evidence

Programs: `ai/prep/evidence/ds-1.0.1/r1-platforms/`. Logs: `r3-platforms/before` (commit `a5e0757`) and `r3-platforms/after`.

| Check | After | Before |
|---|---|---|
| Strict typecheck of both kits, type compatibility of `AkTheme` | exit code 0 | exit code 0 |
| Angular in Chromium 153 | 0 failed | 17 failed |
| Hydration | 0 failed | 10 failed |
| Expo component logic with a React Native stub | 0 failed | 16 failed |
| Layout with the Yoga sources of React Native | 0 failed | 0 failed |
| `node source/build.ts` | OK (`after/build.log`) | not run |

All checks of rounds 1 and 2 are part of these programs. The hydration proof is an emulation: `@angular/platform-server` is not installed.

Not run: Firefox, Safari, a device or simulator (the ring and the disabled colours were not seen on a screen), a screen reader,
`@angular/router`, the full QA gate. `SHA256SUMS` was not regenerated.
