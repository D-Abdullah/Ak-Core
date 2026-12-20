# Evidence: fixes of audit round 1, source, CSS and documents

Date: 2026-12-20. Node 24.16.0, not the version in `.nvmrc` (24.23.0). Status: IMPLEMENTED; the fixes wait for an independent review.
Triage: `ai/prep/reviews/triage-ak-default-1.0.1-r1-source.md`. "Old" is commit `ce60af7`, the candidate that round 1 read.

| File | Result |
|---|---|
| `build-twice.txt` | Two builds give the same files |
| `typecheck.txt` | Strict typecheck of the build, the QA runner and the Expo kit: exit 0 |
| `lint-cases-new.log`, `lint-cases-ce60af7.log` | 221 cases of the build gates: all as expected now; 54 wrong on the old tree |
| `css-proof.mjs`, `css-proof-new.log`, `css-proof-ce60af7.log` | Browser checks of P2-02 to P2-10: all pass now; 19 of 21 fail on the old tree |
| `tools-proof.sh`, `tools-proof.log` | Checksum script (DS101B-02 to 04), approval record (B-06), region of a copy exception (DS101A-01) |
| `qa-1.log` | QA runner, 29 cards, four modes, three densities, with ARIA. 15 findings: 9 expected snapshot changes, 6 real ones in PricingTable at 320 px (the new English label was too long). Fixed, then run again |
| `qa-2-full.log` | The same on 13 cards: the cards changed after the first run, PricingTable and cards whose APP targets changed. 0 findings outside `qa/accepted.json` |
| `qa-3-changed.log` | 21 changed cards, light mode, default density, with the reviewed ARIA snapshots. 0 findings outside `qa/accepted.json` |

**Correction, round 2 (DS102A-06).** The PASS lines of P2-05 and P2-06 in `css-proof-new.log` measured only the height. A check with a short
label was 34.5 px wide in APP, so the claim "at least 48 px" was wrong. The proof now asserts both sides; the new runs are in `../r2-source/`.

## Not run

- The full gate with all 112 cards. It runs after the halves of round 1 are merged.
- The mutation set (`../negative-tests/run-negative-tests.sh`). Only a dry run: all 24 mutations still apply. The stored results in
  `../negative-tests/results/` are from before round 1.
- A build on Node 24.23.0.
- A build of the Expo kit on a device. The Angular kit has no change here and was not built.

`SHA256SUMS` was not written again, so `ds-checksums.sh --check` and the first step of the gate fail on this branch. Write it after the merge.
