# Triage: AK Default 1.0.1, review round 2, platform kits

Date: 2026-12-20. Reviewer: Codex. Triage and fixes by a Claude subagent, starting from commit `2439862`. An independent review of these
fixes is still open. 13 findings: 12 fixed, 0 rejected, 1 needs the owner (R2-P3-06; its documentation part is done). One more defect,
R2-N1, was found and fixed by the implementer.

Paths are relative to `design/ak-default/platforms/`; `lib/` is `angular/src/lib/`. Library facts are read from the installed sources:
Angular and CDK 22.3.2, React Native 0.88.1.

| ID | Severity | Verdict | Fix or reason | Proof |
|---|---|---|---|---|
| R2-P3-01 | blocker | Fixed | A server render uses its own id range, `ak-s-field-1` (`lib/ids.ts:16`). Every id of the kit is a binding, so hydration writes the client id to the control, its label and its descriptions together. Ids without a server render do not change | Hydration proof: server block waiting beside new client controls, then hydrated. Before: the same ids twice and labels of the wrong control. After: unique ids, own labels, focus kept |
| R2-P3-02 | blocker | Fixed, with a stated limit | The directive has an Angular click listener, which replay can call (`lib/ak-button.ts:28`, `:57`); a native click is not counted twice. A busy button removes the attributes by which Angular finds the target of a replayed click (`:52`), so a template `(click)` does not run either. This depends on Angular 22.3.2 and must be checked at an Angular upgrade. Limits: two clicks made before hydration are both replayed without a render between them, and a replayed click on a busy button can still reach a listener of a parent. Documented: keep the request idempotent | Hydration proof, whole page and deferred block: each early click counts once, busy counts none, a later click counts once. Before: `(pressed)` lost, busy not respected |
| R2-P3-03 | blocker | Fixed | Confirmed: React Native changes `left` to `start` in an RTL surface (`YogaLayoutableShadowNode.cpp:966-1016`) and resolves it with the direction of the view (`BaseViewProps.cpp:524-537`). The mark now has `direction: 'ltr'` (`expo/src/AkChoice.tsx:30`). Neighbour checked: `textAlign: 'right'` in `AkTextField` is not swapped for an input on either platform, so it stays | Yoga proof: old styles put the stroke on the right in RTL, new styles on the left. Painting on a device not run |
| R2-P3-04 | major | Fixed | The sequence reloads only when the native direction differs, and only once per language (`expo/src/theme.tsx`, comment of `AkThemeProvider`; README rule 11) | The proof runs the lines of that comment: 0, 1, and 1 reload when the build cannot apply the direction |
| R2-P3-05 | major | Fixed | `selected` is corrected and emitted when no tab has the index (`lib/ak-tabs.ts:56`). While there are no tabs the index waits | Browser, with a signal and with a plain field: remove, add, empty and refill, late tabs |
| R2-P3-06 | major | Needs owner | See "Question for the owner". Done now, without a change of behaviour: the code and README rule 8 require a second, lasting place for the action, or `timeoutMs` 2147483647, which keeps the toast until it is closed | Browser: with that value the action still works after a day |
| R2-P3-07 | major | Fixed | The label can shrink and wraps, the row is limited to the button (`expo/src/AkButton.tsx:22`, `:24`) | Yoga proof with eight words, LTR and RTL, up to font scale 2: inside the padding, centred, 8 apart. The old styles fail at 160. Real fonts not run |
| R2-P3-08 | minor | Fixed | Rule chosen: after a pause the countdown goes on with the time that was left, but at least 3 s. A dismissed toast gets no timer (`lib/ak-toast.ts:33-41`, `:85`). The test of the finding asks for 1 s after a pause at 9 s; 3 s is on purpose, so that a person can finish reading | Browser: 8 s left after a pause at 12 of 20 s; 3 s after a pause at 9.5 of 10 s; late `focusout` and `resume` start no timer |
| R2-P3-09 | minor | Fixed | The direction is read from the tab list that has the key listener (`lib/ak-tabs.ts:53`) | Browser: host and list with opposite directions, both ways |
| R2-P3-10 | minor | Fixed | Keys with Alt, Ctrl, Meta or Shift are left to the browser (`lib/ak-tabs.ts:62`). The new key handling of the anchor does the same | Browser: 4 modifiers with 5 keys; plain ArrowLeft still moves |
| R2-DS102A-12 | major | Fixed | `AkTheme.borderWidth` has its literal type and its 1.0.0 values again. The width per mode is the added function `controlBorderWidth(theme)` (`expo/src/theme.tsx:17`), used by the button and the text field | Type fixture: before 4 errors, after 0. Controls still draw 2 in high contrast |
| R2-DS102B-01 | blocker | Fixed | The server listens on 127.0.0.1 and serves a fixed list of modules, checked with `realpath` before the start. No request text becomes a path (`r1-platforms/ng-server.mjs`) | Self-test: traversal, malformed, unlisted and link cases with a file outside the folders |
| R2-DS102B-12 | major | Fixed | Closes the limit of P3-03 of round 1. An anchor without `href` works as a button for as long as it has none: role, tab stop, Enter and Space, through the busy guard (`lib/ak-button.ts:64`). It follows later changes of `href`. An own role or tabindex is kept; with an own tabindex the consumer also handles the keys, because a second handler would activate twice. `aria-disabled="true"` switches the anchor off for keyboard and pointer (`:46`) | Browser: 9 checks. RouterLink itself is not installed; a changing `[attr.href]` stands in for it |
| R2-N1 | minor | Fixed | Found by the implementer: the Toast card promises that Escape dismisses a focused toast, and the Angular region did not do it (`lib/ak-toast.ts:92`) | Browser: only the focused toast closes; the key does not reach a dialog behind it |

## Question for the owner (R2-P3-06)

An Undo in a success, info or warning toast disappears after 10 s. The Toast card promises this on purpose: "Success with undo" and
"auto-dismiss ≥ 10 s, pauses on hover/focus". No document of the system promises that an action stays. Options:

1. Recommended: keep the behaviour in 1.0.1 with the documented rule, and decide the default together with the Toast card for the next minor version.
2. A toast with an action stays until it is closed, from 1.0.1 on. Safer for keyboard and screen-reader users, but a visible change in a patch release; the Toast card must change too.
3. Keep the behaviour for good and only document the rule.

## Evidence

The proof programs are in `ai/prep/evidence/ds-1.0.1/r1-platforms/`, the logs of this round in `r2-platforms/`. "before" is commit
`2439862`, "after" is this branch. The logs in `r1-platforms/` are those of round 1 and were made with the older programs.

| Check | After | Before |
|---|---|---|
| Strict typecheck of both kits | exit code 0 | exit code 0 |
| Type compatibility of `AkTheme` | exit code 0 | 4 errors |
| Angular in Chromium 153, 75 checks | 0 failed | 21 failed |
| Hydration, 14 checks | 0 failed | 7 failed |
| Expo component logic with a React Native stub, 19 checks | 0 failed | 4 failed |
| Layout with the Yoga sources of React Native, 12 checks | 0 failed | 3 failed (`after/yoga-old-styles.log`: the old styles in the same program) |

Run again: `run-all.sh <design/ak-default> <output folder> <package.json of a folder with playwright installed>`.

**Hydration is an emulation.** `@angular/platform-server` is not installed. The "server" is a Chromium page with `ngServerMode` and
`PLATFORM_ID` set to `server`; Angular's own function marks the result, and a second page hydrates it with incremental hydration and event
replay. The real server renderer was not run.

Not run: Firefox, Safari, a device or simulator, a screen reader, `@angular/router`, the full QA gate. `SHA256SUMS` was not regenerated.
