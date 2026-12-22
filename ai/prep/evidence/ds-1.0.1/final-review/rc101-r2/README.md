# Second review of the fixes of AK Default 1.0.1: evidence

Ten findings, fixed on 2026-12-22 with Node 24.23.0. "Red" is the new test against the state of commit `66339d7`, "green" is the same test against the fixed tree. The full gate (`ds-qa-round.sh`)
and the negative harness have not run on this state; F3 stays pending until the final gate has passed.

| Item | Finding | Register | Red | Green |
|---|---|---|---|---|
| 1 | RC101-R2-01, F-03: `--check` and the staged checksum list | PRB-DS-253 | `item01-checksums-red.log` (2 of 9 fail) | `item01-04-checksums-green.log` |
| 2 | RC101-R2-02, F-01: keyboard scrolling of dialog bodies | PRB-DS-256 | `item02-03-05-10-behaviour-red.log`, lines RC101-R2-02 | `item02-03-05-10-behaviour-green.log`; `item02-angular-kit.log`, `item02-scrolling-bodies.log` |
| 3 | F-02: focus ring of these bodies | PRB-DS-257 | the same log, lines F-02 | the same log |
| 4 | RC101-R2-03: git environment of the checksum tests | PRB-DS-258 | `item04-git-env-red.log` | `item01-04-checksums-green.log` |
| 5 | RC101-R2-04, F-05: swipe row without visible actions | PRB-DS-259 | the behaviour log, lines RC101-R2-04 | the behaviour log |
| 6 | RC101-R2-05: links clicked before hydration | PRB-DS-260 | `item06-ssr-red.log` | `item06-ssr-green.log` (2 limits of the platform, see below) |
| 7 | RC101-R2-06: a fixed F3 needs the right gate | PRB-DS-261 | `item07-records-gate-red.log` (6 of 9 fail; the last one only by its message, the old script refused that case too) | `item07-records-gate-green.log` |
| 8 | RC101-R2-07: options of `npm run qa` | PRB-DS-262 | `item08-qa-args-red.log` | `item08-qa-args-green.log` |
| 9 | F-04: decisions behind the records | PRB-DS-263 | `item09-records-red.log` | `item09-records-green.log` |
| 10 | F-06: shadows of a light area in a brand element | PRB-DS-264 | the behaviour log, lines F-06 | the behaviour log |

Tests: `../records-check.mjs`, `records-gate.test.mjs`, `qa-args.mjs` and `scrolling-bodies.mjs` here; `design/ak-default/qa/behaviour.test.ts`; `tooling/validators/tests/ds-checksums.test.mjs`; `../../r1-platforms/`.

## Limits of these results

- **Item 6.** A link of the Angular kit that is clicked before hydration does not open afterwards on the same page. Plain Angular 22.3.2 without the kit does the same, so this is not fixed in the kit:
  the proof prints it as `LIMIT`, and the texts name it. Their way out (`pointer-events: none` until hydration) is tested.
- **Item 2, Angular.** The body of `AkDialogs.confirm()` does not scroll, so it needs no tab stop. The same log shows why: the dialog has no height limit. The usual text is 321 px high on a screen of
  320 x 256 px, so a part of it is outside the screen and cannot be scrolled to. This is a new finding, not one of the ten. It is not fixed and not in the register yet.

## Other checks

| Log | Check |
|---|---|
| `build-twice.log` | Two builds, the same bytes |
| `checksums-check.log` | `ds-checksums.sh --check` |
| `typecheck-qa.log`, `typecheck-angular.log`, `typecheck-expo.log` | Types |
| `lint-cases.log`, `validators.log`, `shellcheck.log` | Lint cases of the design-system checks, tests of the validators, shellcheck |
| `runner-changed-cards.log` | `npm run qa` in a copy, only the changed cards, then the behaviour suite. `SidePanel` has no card |
| `css-proof.log` | The browser proof of the round before that, `../css-proof.mjs` |
| `mutations-apply.log` | The 30 patches of the negative harness still apply (dry run) |
| `references.log`, `secrets.log` | Reference check, without the two installed `node_modules` folders under `design/ak-default/` (git ignores them; their own files have broken links); secret scan of the tree and of the commits since `origin/main` |
