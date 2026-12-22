# Evidence: fixes of audit round 2, source, CSS and documents

Date: 2026-12-20. Node 24.16.0, not the version in `.nvmrc` (24.23.0). Status: IMPLEMENTED. Triage: `ai/prep/reviews/triage-ak-default-1.0.1-r2-source.md`.

| File | Result |
|---|---|
| `build-twice.txt`, `typecheck.txt` | Two identical builds; typecheck of the build, the QA runner and the Expo kit: exit 0 |
| `lint-cases.log`, `lint-cases-2439862.log` | 308 cases as expected, the "fail" cases with their exact messages; 64 wrong on commit `2439862`. Three new "fail" cases also pass there and are only controls: r2TwinOtherUnit, r2CopyBrStillSpace, and r2VersionMissingFile, where the old code crashes |
| `css-proof-r2.mjs`, `css-proof-r2-new.log`, `css-proof-r2-2439862.log` | Browser checks of R2-P1-01, R2-P2-CSS-01 to -09 and DS102A-06: 0 of 676 fail now, 198 of 676 before |
| `css-proof-r1-rerun.log`, `css-proof-r1-rerun-2439862.log` | The browser checks of round 1 again, with both sides of each target |
| `tools-proof-r2.sh`, `tools-proof-r2.log`, `tools-proof-r2-2439862.log`, `tools-proof-r1-rerun.log` | DS102A-02 to -05 with stubs: 16 of 16 pass now, 10 fail with the old scripts; the proof of round 1 passes |
| `export-diff.mjs`, `export-diff.log` | Exported values against the release tag of 1.0.0: only dark DTCG `elevation.1` to `.5` changed |
| `colour-numbers.ts`, `colour-numbers.log` | Lowest contrast of the component aliases and the chart ramp in three colour-vision simulations, both brands: no problem |
| `mutations-12.txt` | 12 of the 28 stored mutations, the four with new context lines (C2, N6, N8, R4) included: each one is found |
| `qa-28-cards.log` | QA runner with `--aria` on 28 changed cards, all modes, densities and directions: 0 findings outside `qa/accepted.json`, no ARIA snapshot changed. After this run only comments of the component CSS changed |
| `avatar-overlap.mjs`, `avatar-overlap-2439862.log`, `avatar-overlap-new.log` | Initials in avatar groups: 16 of 32 combinations cut before, 0 now (fallback fonts) |
| `avatar-edge.mjs`, `avatar-edge-0219f79.log`, `avatar-edge-new.log` | Edge of each avatar against the surface, from pixels: at least 3:1 in high contrast now; the neutral tone had none before |
| `qa-avatar.log` | QA runner with `--aria` on Avatar and List after the neutral edge, all modes, densities and directions: 0 findings outside `qa/accepted.json` |
| `qa-4-cards.log` | QA runner with `--aria` on Avatar, SwipeActions, TemplateFlowStates and TypeSpecimen, all modes, densities and directions: 0 findings outside `qa/accepted.json` |
| `qa-flow-states.log` | The same on TemplateFlowStates after its last change: 0 findings |

Not run: the full gate, the other 16 mutations, a build on Node 24.23.0, the Angular kit, Firefox, WebKit, a device, a screen reader. `SHA256SUMS` was not written again.
