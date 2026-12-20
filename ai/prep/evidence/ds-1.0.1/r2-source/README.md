# Evidence: fixes of audit round 2, source, CSS and documents

Date: 2026-12-20. Node 24.16.0, not the version in `.nvmrc` (24.23.0). Status: IMPLEMENTED. Triage: `ai/prep/reviews/triage-ak-default-1.0.1-r2-source.md`.

| File | Result |
|---|---|
| `build-twice.txt`, `typecheck.txt` | Two identical builds; typecheck exit 0 |
| `lint-cases.log` | 221 cases as expected |
| `avatar-overlap.mjs`, `avatar-overlap-2439862.log`, `avatar-overlap-new.log` | Initials in avatar groups: 16 of 32 combinations cut before, 0 now (fallback fonts) |
| `avatar-edge.mjs`, `avatar-edge-0219f79.log`, `avatar-edge-new.log` | Edge of each avatar against the surface, from pixels: at least 3:1 in high contrast now; the neutral tone had none before |
| `qa-avatar.log` | QA runner with `--aria` on Avatar and List after the neutral edge, all modes, densities and directions: 0 findings outside `qa/accepted.json` |
| `qa-4-cards.log` | QA runner with `--aria` on Avatar, SwipeActions, TemplateFlowStates and TypeSpecimen, all modes, densities and directions: 0 findings outside `qa/accepted.json` |
| `qa-flow-states.log` | The same on TemplateFlowStates after its last change: 0 findings |

Not run: the full gate, the mutation set, a build on Node 24.23.0. `SHA256SUMS` was not written again.
