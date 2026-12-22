# AK Default 1.0.1

A maintenance release of the AK Default design system. No API is removed or renamed, and no authored design value changes. Some behaviours
change: read `governance/migration.md` before you update.

## What changed

- **Checks:** the QA runner now measures the target size of every supported interactive ARIA role, also when the element cannot take the focus
  (K-01). The copy gate uses reviewed exceptions per file and line instead of one global list (K-02, K-04).
- **Cards and kits:** the 78 findings of two card audits are fixed (K-06). The reference kits gain optional API.
- **Exports:** the exported dark values of `elevation.1` to `elevation.5` in the DTCG file are corrected (a lost layer and an empty spread).
- **Records:** the counts and test references of the 1.0.0 records are corrected.

## How it was checked

The full gate ran on the commit that holds this version, on Node 24.23.0: two identical builds, type checks, the Angular and Expo kits, and 112
cards in four modes and both writing directions. The result is in `ai/prep/evidence/ds-1.0.1/release-gate/SUMMARY.txt`.

## Known limits

- Not done yet: the checks on real devices and with the screen readers VoiceOver and TalkBack, APCA contrast, and
  templates per product type (K-08).
- The samples keep generic invoices and prices on purpose (K-05).

The complete list is in `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md`, the changelog in `governance/governance.md`.

## Files

`ak-default-1.0.1.tar.gz` holds the folder of the design system; `SHA256SUMS` is the checksum list of its files, the same file as inside the
archive. Check an unpacked copy inside its folder with `sha256sum --check --quiet SHA256SUMS`.
