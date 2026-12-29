# What the release commit changes (step 3 of [owner-release.md](owner-release.md))

For the agent that makes the release commit. The order is that of the table "What the release commit holds". `DS/` is `design/ak-default/`.

Fill in first, from the owner's words in the session:

| Mark | Meaning |
|---|---|
| `{date}` | The day of the approval rows, `YYYY-MM-DD` |
| `{ds}` | The number of the new row for AK Default 2.0.1 (the next free `PD` number) |
| `{core}` | The number of the new row for AK-Core 2.1.0 (the one after it) |

"Old" is the text as it stood on 2026-12-29. A dots mark (…) stands for text that stays.

## 1. `VERSION`

No change: it says `2.1.0` already.

## 2. `ai/DECISIONS.md`, two new rows

The decision cell starts with these exact words; `checks.mjs` reads them.

| Row | Decision cell |
|---|---|
| `PD-{ds}` | `**The release of AK Default 2.0.1 is approved.** The owner accepts BL-005, BL-099 and BL-102 by name for 2.0.1 (PD-080).` Write the second sentence only if the owner said it |
| `PD-{core}` | `**The release of AK-Core 2.1.0 is approved.**` |

## 3. `DS/source/tokens/release.ts` (`VERSION` is `2.0.1` already)

| Old | New |
|---|---|
| `export const LAST_RELEASE = { version: '2.0.0', date: '2026-12-27', decision: 'PD-186' } as const; …` | `export const LAST_RELEASE = { version: '2.0.1', date: '{date}', decision: 'PD-{ds}' } as const; …` |
| `export const RELEASE_STATUS: string = 'IMPLEMENTED, release candidate, pending owner approval (D-07)';` | `export const RELEASE_STATUS: string = 'APPROVED by the owner {date} (PD-{ds})';` |

`DS/source/project-settings.json` stays as it is (`pendingReleaseStatus` has to say "pending").

## 4. `DS/source/check-released.json`

| Key | Old | New |
|---|---|---|
| `version` | `2.0.0` | `2.0.1` |
| `components` | the names of 2.0.0 | every component row of the built inventory |
| `tokens` | the names of 2.0.0 | every `--name` of the built `DS/tokens.css` |

2.0.1 adds and removes no component and no token, so only `version` is expected to differ; compare to be sure.

## 5. The build: `npm run build` in `DS/qa/` writes these, do not edit them by hand

| File | Old | New |
|---|---|---|
| `DS/foundations/06-component-inventory.md`, introduction | `**APPROVED (2.0.0)** = in the release the owner approved on 2026-12-27 (PD-186). Version 2.0.1 is a release candidate: its changes wait for the owner (D-07).` | `**APPROVED (2.0.1)** = in the release the owner approved on {date} (PD-{ds}).` |
| `DS/foundations/06-component-inventory.md`, every row | `APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07)` | `APPROVED (2.0.1)` |
| `DS/exports/prompt-digest.txt`, every component line | `APPROVED (2.0.0; 2.0.1 pending owner approval)` | what the build writes for `APPROVED (2.0.1)` |
| `DS/tokens.json`, `status` | `2.0.1 — IMPLEMENTED, release candidate, pending owner approval (D-07)` | the new `RELEASE_STATUS` |
| `DS/governance/governance.md`, three places | `IMPLEMENTED, release candidate, pending owner approval (D-07)` | the new `RELEASE_STATUS` |

`node source/build.ts` also compares `LAST_RELEASE` with the rows of `ai/DECISIONS.md`: write section 2 first.

## 6. `CHANGELOG.md`

| Old | New |
|---|---|
| `## [Unreleased]` | `## [2.1.0] — {date} — AK-Core 2.1.0, with AK Default 2.0.1` |
| `AK-Core 2.1.0, with the design system patch AK Default 2.0.1. Not released.` | `AK-Core 2.1.0, with the design system patch AK Default 2.0.1. Approved by the owner {date} (PD-{core}, PD-{ds}).` |

## 7. `notes-ak-core.md`, `notes-ak-default.md`

No change: they are filled. Read them against the release commit once; when `CHANGELOG.md` changed since 2026-12-29, they follow it.

## 8. `DS/governance/qa-report.md`, section 22

| Old | New |
|---|---|
| `Status: IMPLEMENTED, release candidate, pending owner approval (D-07).` | `Status: APPROVED by the owner {date} (PD-{ds}).` |
| `**Not checked.** The full gate (`tooling/validators/ds-qa-round.sh`) has not run on this version, and neither have the stored accessibility trees (`--aria`). No Safari, no screen reader. The kits were not run on a device.` | `**Not checked by this report.** The full gate (`tooling/validators/ds-qa-round.sh`) runs on the release commit and its result is kept in `ai/evidence-staging/ds-2.0.1/release/`; it was not run before. No Safari, no screen reader. The kits were not run on a device.` |

The paragraph `**Phone test of the owner.**` stays: it opens with "Passed".

## 9. `DS/SHA256SUMS`

After the last change below `DS/`: `tooling/validators/ds-checksums.sh`, after `git add`.

## 10. The other texts

### `README.md`

| Old | New |
|---|---|
| `The design system AK Default, version 2.0.0 (` then the link to the releases | `The design system AK Default, version 2.0.1 (` then the same link |
| ``download `ak-default-2.0.0.tar.gz` and `SHA256SUMS` `` | ``download `ak-default-2.0.1.tar.gz` and `SHA256SUMS` `` |
| `tar -xzf ak-default-2.0.0.tar.gz` | `tar -xzf ak-default-2.0.1.tar.gz` |
| `cd ak-default-2.0.0` | `cd ak-default-2.0.1` |
| `Version 2.0.0 passed its automatic checks and was tried on an iPhone and an Android phone, acceptable on both. That phone test was before the last look fixes, which were tried in Chromium only. No screen reader was used, neither in the checks nor on the phones. What else was not tried is in the release notes.`, whose link goes to `ai/waves/release-2.0/release-notes.md` | `Version 2.0.1 passed its automatic checks. The owner looked at its pages on a phone on 2026-12-29 and had nothing to fix; the phone and the browser were not named, and the last small changes came after that look. The release before it, 2.0.0, was tried on an iPhone and an Android phone, acceptable on both. No screen reader was used. What else was not tried is in the release notes.`, with the link going to `ai/waves/release-2.1/notes-ak-default.md` |

The first sentence of the new text is true only when the gate of the release commit has passed; it does not leave the branch before that.

### `STATUS.md`

| Row or line | Old | New |
|---|---|---|
| `> **Last updated:**` | `2026-12-29` | the day of the release commit |
| `Goal now` | `AK-Core 2.1.0 with the design system patch 2.0.1: …` | `The release of AK-Core 2.1.0 with the design system patch 2.0.1, approved {date}: …` |
| `Released` | ``AK Default 2.0.0, … tag `ak-default-v2.0.0`) `` | the same, then `. AK-Core 2.1.0 and AK Default 2.0.1: approved by the owner {date} (PD-{core}, PD-{ds}), not published yet` |
| `What works today` | `"Unreleased". 2.1.0 and 2.0.1 are not released`, after the link to `CHANGELOG.md` | `"2.1.0". 2.1.0 and 2.0.1 are approved, not published yet`, after the same link |
| `Where the work is`, last sentence | `Now: the last tasks of 2.1.0 (…)` | `Now: the release of 2.1.0 (…)` |
| `Done for 2.1.0:` | `… (phone and browser not named; the last small changes came after that look). …` | add `You approved both releases on {date}.` before `Left, when the agents ask` |

### `SECURITY.md`

| Old | New |
|---|---|
| ``\| AK-Core \| No version is released yet: use `main` \| `` | ``\| AK-Core 2.1.x \| Yes \| `` |

### `design/README.md`

| Old | New |
|---|---|
| ``The last approved release of AK Default is 2.0.0 (its tag is `ak-default-v2.0.0`).`` | ``The last approved release of AK Default is 2.0.1 (its tag is `ak-default-v2.0.1`).`` |

### `DS/README.md`

| Old | New |
|---|---|
| ``Release: this folder holds `2.0.1`, which waits for the approval of the owner. The last approved release is `2.0.0` (2026-12-27, PD-186).`` | ``Release: this folder holds `2.0.1`, approved by the owner {date} (PD-{ds}). The release before it is `2.0.0` (2026-12-27, PD-186).`` |

### `DS/governance/migration.md`, section 2.0.0 → 2.0.1

| Old | New |
|---|---|
| `2.0.1 is a patch. It waits for the approval of the owner.` | `2.0.1 is a patch.` |

`DS/governance/phone-test.md` needs no change.

## What the release commit of 2026-12-29 does beyond this list

- `check-released.json`: the note `from` names the approved tree, not a tag, because the tag comes later.
- `qa-report.md`, section 22: the sentence on the gate says that it passed on the approved content before (`ac8daad3`), and the last correction names its reader.
- `README.md`, `CHANGELOG.md`, `notes-ak-core.md`: the workflows of this repository ran on GitHub with pull request 38; those of a copy did not.
- `README.md`, `design/README.md`: the download and the tag are there once the owner has published.

## Then

`bash ai/waves/release-2.1/release.sh check <release commit>`: before the gate, the only refusal is the missing gate result. A line that it
prints under "still waits" is a place that this list has missed: change it and add it here, then make a new release commit.

After the tags and not before, the records in `ai/` (`HANDOFF.md`, the rows of BL-005 and BL-099 in `BACKLOG.md`, the two version lines at
its top) say what was released. `ai/DECISIONS.md` and this folder do not change between the release commit and the tags.
