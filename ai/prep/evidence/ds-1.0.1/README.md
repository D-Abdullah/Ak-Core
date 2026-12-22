# Evidence: AK Default 1.0.1

Plan phase A3, tasks A3.1 to A3.5. Date: 2026-12-20. Status: IMPLEMENTED. The owner approved the release on 2026-12-22 (PD-131); it is not published yet. The final
gate passed on commit `703b9ff` on 2026-12-22 (`final-gate/SUMMARY.txt`). The release commit `72360b6` passed the full gate as well (`release-gate/SUMMARY.txt`). Open steps: the signed tag and the publishing, both by the owner (`release/owner-steps.md`). The owner's decisions of 2026-12-22 (PD-037, PD-039 to PD-041) are in the texts. The stored 1.0.0 evidence
(`../ds-1.0.0/`) is unchanged.

| Path | What it proves |
|---|---|
| `negative-tests/` | Each check fires on a deliberately broken copy. Copy of the 1.0.0 set plus K1 to K3 (custom roles) and C1 to C3 (copy gate, "reserve"). `results/SUMMARY.txt` is the full run on the 1.0.1 tree; the lines with `@ ak-default-v1.0.0` show that the old version missed them |
| `k06-audit/` | The two card audits, unchanged, and `triage.md` with the answer to each of the 78 findings |
| `r1-source/` | Checks of the round-1 fixes in source, CSS and tools; its `README.md` says what did not run. The other folders and files here are from before round 1 |
| `r2-source/` | Checks of the round-2 fixes in source, CSS and documents |
| `r2-platforms/` | Checks of the round-2 fixes in the platform kits |
| `commit-map.md` | The reports name commits from before the branch was moved; this table gives the new ones |
| `r2-merge/` | Checks of the merged round-2 candidate: the runner on the cards with findings, and the negative tests |
| `round-3/` | The last review round on `a5e0757`: gate, Codex reports, negative tests |
| `r3-source/`, `r3-platforms/` | Proofs of the round-3 product fixes |
| `round-3-fixes/` | Full gate and negative tests on the corrected candidate `0d45f0c` |
| `final-review/` | Browser proof of the fixes of the final review (`css-proof.mjs`), with logs from before and after, and the logs of the kit proofs; `records-check.mjs` compares the records with the decision of the owner; `rc101/` has the logs for the 6 findings on those fixes and for PRB-DS-253; `rc101-r2/` those for the 10 findings of the second review, with its own `README.md`; `rc101-r3/` those for the third review and the comparison of the surfaces with `66339d7` and 1.0.0, also with its own; `rc101-r4/` those for the fourth review |
| `final-gate/` | Full gate on Node 24.23.0, the version in `.nvmrc`; `SUMMARY.txt` has the commit and the result |
| `release-gate/` | Full gate on the release commit `72360b6`, Node 24.23.0, clean tree |
| `release/` | The release notes and the steps of the owner; the archive commands were tried on the release commit |
| `after-gate/` | After the final gate: `records.log` (records check, its tests, a new build without a difference, the three design system files that changed), and `negative-tests/`, the full negative tests on commit `4f4f7d1`: `SUMMARY.txt` says overall=PASS |
| `focused-qa/` | QA runner on the 58 changed cards: four modes, three densities, both directions, 320 to 1280 px; Slider plural forms in the browser |
| `build-twice.txt` | Two builds give the same files; the checksum list matches |
| `typecheck.txt` | Strict typecheck of the build and the QA runner |
| `codex-json-copies.txt` | Each local Codex review file that is not empty has an identical tracked copy |

Run the negative tests again (`npm ci` in `qa/` of the tree first; one hour with the three old versions, on 2026-12-22):

`bash ai/prep/evidence/ds-1.0.1/negative-tests/run-negative-tests.sh <design/ak-default> <output folder> ak-default-v1.0.0`

**Differences from the 1.0.0 set.** The mutation `D1-domain-term-in-card` is left out: the 1.0.0 content rewrite removed the line it changes, and D2 covers the same gate.
The stored `N8-wide-coarse-topnav` did not apply to the released 1.0.0 tree, because a later fix changed the lines around it; here it makes the
same change with new context lines. The Slider probes of 1.0.0 are not repeated here.

**Node version.** The owner installed Node 24.23.0, the version in `.nvmrc`. The build with it on 2026-12-22 changed no generated file. The rest of this paragraph
is history. The builds up to round 3 ran on Node 24.16.0. `.nvmrc` pins 24.23.0, which was not installed. `foundations/08-locale.md`
printed the Node and ICU version; since audit round 1 it prints the ICU version only. The final candidate must still be built again with
24.23.0, with a new `SHA256SUMS`: the ICU data of that version may differ. Installing it is a decision of the owner. Until then the gate
marks its result `DRAFT-`.

**Order of the runs.** History; the last full run is in `after-gate/`. The negative tests in `negative-tests/results/` ran on commit 6d201ad. The commit after it adds one type annotation in `source/model.ts`
(the typecheck failed without it); no generated file changed.
