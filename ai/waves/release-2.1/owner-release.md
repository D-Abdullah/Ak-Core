# Release AK-Core 2.1.0 and AK Default 2.0.1 (owner steps)

Two version lines, released together on one commit of `main` (PD-200):

| Line | Version | Tag | Files of the release |
|---|---|---|---|
| AK-Core | 2.1.0 | `ak-core-v2.1.0` | `ak-core-2.1.0.tar.gz`, `ak-core-2.1.0.sha256` |
| Design system | 2.0.1 | `ak-default-v2.0.1` | `ak-default-2.0.1.tar.gz`, `SHA256SUMS` |

The names stand in [names.sh](names.sh). Agents do not merge, tag or publish: you run the blocks below.

## The order, and who does what

| # | Who | Step |
|---|---|---|
| 1 | Owner | Looks at the pages on the phone and tells the agent the result |
| 2 | Owner | Says in the session: "The release of AK Default 2.0.1 is approved." and "The release of AK-Core 2.1.0 is approved." With the first sentence, also: "I accept BL-005, BL-099 and BL-102 for 2.0.1." (below the table) |
| 3 | Agent | Makes the **release commit**, checks it, runs the full gate on it, gets it reviewed, pushes it, and tells you its id |
| 4 | Owner | Merges the pull request with a **merge commit**. A squash or a rebase leaves the release commit out of the history of `main`, and block 1 then refuses |
| 5 | Owner | Runs block 0 (types the id), then block 1 (tags), then block 2 (releases) |
| 6 | Owner | Adds the tag rule (last section) |
| 7 | Agent | Checks the published releases and writes them into the records |

**Why three limits are accepted by name.** They count as major (PD-080), so the approval of the design system says that you accept them,
and the decision row of step 3 records it:

- **BL-005:** the Arabic stand-in font, shown until IBM Plex Sans Arabic arrives, is sized only against one font on Linux.
- **BL-099:** under the CSS property `zoom` above 1, a popup that the browser centres can run off the screen.
- **BL-102:** Arabic `strong` inside text of weight 700 does not stand out by weight; the type guide says what to use instead.

## What the release commit holds (step 3, for the agent)

`release.sh check` refuses the commit while one of these is missing. `DS/` is `design/ak-default/`.

| File | What it holds |
|---|---|
| `VERSION` | `2.1.0` |
| `ai/DECISIONS.md` | A row for each approval of the owner. The decision text starts `The release of AK-Core 2.1.0 is approved.` and `The release of AK Default 2.0.1 is approved.` A new approval is a new row with a higher PD number; the old row stays. The newest row of each line counts, and no row after it withdraws it |
| `DS/source/tokens/release.ts` | `VERSION` and `LAST_RELEASE.version` `2.0.1`, and `RELEASE_STATUS` = `APPROVED by the owner <date> (<PD>)`. `LAST_RELEASE` and the status name the **newest** design system row |
| `DS/source/check-released.json` | `version` `2.0.1`, every component and every token that the built files hold |
| `DS/foundations/06-component-inventory.md` | Built. Every row says `APPROVED (2.0.1)` |
| `CHANGELOG.md` | One heading `## [2.1.0] — <date>`, whose section names `AK Default 2.0.1`. **`<date>` is the date of the AK-Core approval row** (the newest one), not the day of the release commit |
| `ai/waves/release-2.1/notes-ak-core.md`, `notes-ak-default.md` | The release texts: the first line is the title, no marked place is left (`TO-FILL`, `TODO`, `FILL`, `<NUMBER>`) |
| `DS/governance/qa-report.md` | Exactly one section that starts `## 22. ` (`DS_QA_SECTION` in `names.sh`), whose heading names `2.0.1`, with one paragraph `**Phone test of the owner.**` whose result opens with `Passed`. A result in another section does not count |
| `DS/SHA256SUMS` | Names every file of `DS/` once, and fits each |
| `README.md`, `STATUS.md`, `SECURITY.md`, `design/README.md`, the texts of `DS/` | No line still says that the release waits, or that there is none |

In this order:

1. Bring the newest `main` into the branch if it moved, then commit. This is the release commit; its id goes to the owner.
2. `bash ai/waves/release-2.1/release.sh check <release commit>`. Until the gate has run, the only refusal is the missing gate result.
3. `tooling/validators/ds-qa-round.sh ai/evidence-staging/ds-2.0.1/release/` on the release commit. A result of another commit is refused.
4. `check` again. Its last line is `check complete`. Read the rows and the phone result that it prints under "read this" and "read these rows".
5. The real check of a copy, on a checkout of the release commit: `node tooling/copy/make-copy.mjs <new folder outside the repository>`, then
   `node tooling/copy/check-copy.mjs <that folder>`. It must report 0 findings.
6. Independent review, push, and tell the owner the id, with the words of "When your approval is needed again".

**Which check counts when.** `check` counts before the merge: it reads the release commit and the gate result, and does not look at `main` or at
GitHub. After the merge block 1 counts: it looks at both, again, before it signs and before it pushes.

The gate result stays where the gate wrote it, or goes into a later commit that changes nothing outside `ai/evidence-staging/`. Block 1 reads it
from your folder or from `main`. After the release commit and until the tags are pushed, nothing outside `ai/` changes, and `ai/DECISIONS.md`
and `ai/waves/release-2.1/` do not change either. A fix before that makes a new release commit: all six steps again.

**When your approval is needed again.** The two sentences of step 2 are for the content that you saw. With each new release commit id the agent
tells you one of two things: "the content is unchanged", or, in plain words, what changed. Unchanged means that only the entries of the table
above differ (a date, a status line, a waiting line, a release text, the lists and checksums that follow from them). If something else changed,
say the two sentences again: the agent writes new approval rows below the old ones. The script cannot see this difference: it checks that the
rows are there, not what you saw when you said the sentences.

## How to use the blocks

Run everything in the main folder of the repository, in one terminal, one block at a time, on one computer. Copy each block as a whole. A line
that starts with `REFUSED:` says why the block stopped. **If the last line of a block is not the expected one, stop.**
Then run block 3 and do what the table says (below block 3). Tell the agent the last lines. Never copy a sign-in code.

No block reaches GitHub while a Git setting rewrites addresses (`url.<base>.insteadOf` or `pushInsteadOf`) or while a Git remote is named like
the address of the repository. The setting is not printed, because it can hold a password or a token.

The scripts look again before each push, publication and removal that what they verified is still there. Between that look and the step a moment
passes, in which another person who may push could change GitHub: nothing locks it out.

**From block 1 until `publish complete`, merge nothing into `main` that changes `ai/DECISIONS.md`.** While a release is still to be published,
block 2 compares the file on `main` with the one of the release commit, byte for byte, before it publishes, and shows the lines that differ. If
that happened: either a new pull request takes the change out of `main` again and you run block 2 again, or you take the way back (block 4). Once
both releases are public the record is not compared any more, and the agent writes into it.

You need a `gh` login that may push to the repository: only that one sees drafts. The tags are signed with the key `~/.ssh/id_rsa.pub`, which
must be registered on GitHub as a signing key. Git must be set to sign with an SSH key; if block 1 says it is not, run
`git config gpg.format ssh` once in this folder.

## 0. The release commit

Type the id that the agent gave you, all 40 characters, in place of `FILL-RELEASE-COMMIT`, and run the line.

```bash
AK_REL=FILL-RELEASE-COMMIT
```

Each block below takes `release.sh` out of that commit, so what runs is what was tested and reviewed. If `git show` answers `fatal:`, the id
was not typed, or your folder does not hold that commit: stop and tell the agent.

**Before blocks 1 and 2:** once a tag is pushed, or a release is public, it cannot be called back from those who have it. The way back removes it
from GitHub, not from their computers.

## 1. Check, sign and push the two tags

```bash
(
  set -eu
  names="$(git config --list --name-only)"
  if printf '%s\n' "$names" | grep -qiE '\.(push)?insteadof$'; then echo 'REFUSED: a Git rule that rewrites addresses is set, remove it first' >&2; exit 1; fi
  if printf '%s\n' "$names" | grep -qF 'remote.git@github.com:D-Abdullah/Ak-Core.git.'; then echo 'REFUSED: a Git remote is named like the address, remove it first' >&2; exit 1; fi
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" tag "${AK_REL}"
)
```

Expected last line: `tag complete`.

**Where the tags go:** on the newest commit of `main` at the moment the block runs, both on the same one. That is the merge commit of the pull
request, or a later commit that only added records below `ai/`. The block refuses a commit that does not hold the release commit in its history,
whose files outside `ai/` differ from it, or in which `ai/DECISIONS.md` or `ai/waves/release-2.1/` changed. It checks all of this before it
signs. Right before the push it reads `main` again: an approval, a change list, a report or a version that is not the one of the release commit
stops it, also when the tags were signed in an earlier run. The two tags are pushed in one atomic step: GitHub takes both or none. Each tag names
its release commit in its signed message. Running the block again is safe: tags that exist keep their commit and are only checked.

## 2. Build, compare and publish the two releases

```bash
(
  set -eu
  names="$(git config --list --name-only)"
  if printf '%s\n' "$names" | grep -qiE '\.(push)?insteadof$'; then echo 'REFUSED: a Git rule that rewrites addresses is set, remove it first' >&2; exit 1; fi
  if printf '%s\n' "$names" | grep -qF 'remote.git@github.com:D-Abdullah/Ak-Core.git.'; then echo 'REFUSED: a Git remote is named like the address, remove it first' >&2; exit 1; fi
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" publish "${AK_REL}"
)
```

Expected last line: `publish complete`.

The block builds the files from the tags and makes both releases as **drafts**, which only people who may push can see. It downloads them and
compares every file with the tags. Only when both fit does it publish them, the design system first and then AK-Core. Before each publication it
looks again at `ai/DECISIONS.md` on `main`, the two tags and the two releases; a difference after the first publication stops the second. At the end
both are ordinary releases, neither a pre-release, and AK-Core is the latest one, or the block says what is not so. Running it again goes on where
it stopped: a draft gets the files that are missing, a public release is only compared.

## 3. What exists now (changes nothing)

```bash
(
  set -eu
  names="$(git config --list --name-only)"
  if printf '%s\n' "$names" | grep -qiE '\.(push)?insteadof$'; then echo 'REFUSED: a Git rule that rewrites addresses is set, remove it first' >&2; exit 1; fi
  if printf '%s\n' "$names" | grep -qF 'remote.git@github.com:D-Abdullah/Ak-Core.git.'; then echo 'REFUSED: a Git remote is named like the address, remove it first' >&2; exit 1; fi
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" status "${AK_REL}"
)
```

Expected last line: `status complete`. The line before it starts with `next:`. It compares the tags here with those on GitHub, their signature and
the release commit; it compares no files.

| What block 3 says | What to do |
|---|---|
| `next: run tag` | Run block 1 again |
| `next: run publish` | Run block 2 again. One release may be public and the other a draft: block 2 finishes it |
| `next: both releases are public` | Done only if block 2 has printed `publish complete`; if not, run block 2 again |
| `next: the way back was started` | Run block 4 again, the one that you ran |
| `next:` names a release or draft without its tag, one that this release does not make, or two of one name | Look at it on the Releases page of the repository. Remove it there if it is not wanted, and run block 3 again. Tell the agent |
| `next: a release is public and a tag is missing` | Tell the agent |
| Block 2 stopped because `ai/DECISIONS.md` on `main` is not the one of the release commit | Block 3 does not look at this. Take the change out of `main` again and run block 2, or run block 4. Tell the agent |
| `REFUSED:` | Tags differ, or are not of this release commit. Do not go on; tell the agent |

If a block refuses twice for the same reason, stop and tell the agent.

## 4. The way back

Only when the release will not be finished. It removes the releases and drafts of the two tags, then the two tags on GitHub and on this
computer. It removes only what it can prove to be of this release: each tag signed with your key and made for this release commit (the id of an
older one does not remove the tags of a newer one), and each release or draft with its tag on GitHub, the title of this release and no other file
name. Anything else, and a release that is public, it names and leaves. It looks again before each removal.

```bash
(
  set -eu
  names="$(git config --list --name-only)"
  if printf '%s\n' "$names" | grep -qiE '\.(push)?insteadof$'; then echo 'REFUSED: a Git rule that rewrites addresses is set, remove it first' >&2; exit 1; fi
  if printf '%s\n' "$names" | grep -qF 'remote.git@github.com:D-Abdullah/Ak-Core.git.'; then echo 'REFUSED: a Git remote is named like the address, remove it first' >&2; exit 1; fi
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" back "${AK_REL}"
)
```

Expected last line: `back complete`.

**To take back a release that is already public**, run this instead. People may have downloaded the files; a new version is usually the better
repair. If "immutable releases" are on for the repository, the tag name of a removed public release cannot be used again
([GitHub documentation](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases), read 2026-12-28).

```bash
(
  set -eu
  names="$(git config --list --name-only)"
  if printf '%s\n' "$names" | grep -qiE '\.(push)?insteadof$'; then echo 'REFUSED: a Git rule that rewrites addresses is set, remove it first' >&2; exit 1; fi
  if printf '%s\n' "$names" | grep -qF 'remote.git@github.com:D-Abdullah/Ak-Core.git.'; then echo 'REFUSED: a Git remote is named like the address, remove it first' >&2; exit 1; fi
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" back "${AK_REL}" withdraw
)
```

Expected last line: `back complete`.

If a release commit was replaced by a newer one after the tags were made, run the way back with the **old** id: the tags belong to it.

## The tag rule (after block 2)

It stops anybody from moving or deleting a release tag. Add it only when `publish complete` was printed: while it is active, the way back cannot
remove the tags.

1. On GitHub, in the repository: **Settings**, in the left sidebar under "Code, planning, and automation" **Rulesets**, then **Rulesets** again,
   **New ruleset**, **New tag ruleset**.
2. **Ruleset name:** `release tags`. **Enforcement status:** Active. **Bypass list:** empty.
3. **Target tags**, **Add a target**, include by pattern: `ak-core-v*`. Add a second one: `ak-default-v*`.
4. **Tag protections:** **Restrict updates** and **Restrict deletions**.
5. **Create**.

If you made a rule for `ak-default-v*` after 2.0.0, add `ak-core-v*` to it instead. Such a rule also covers `ak-default-v2.0.1`: set it to
**Disabled** before the way back. Sources, read 2026-12-28:
[creating rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository),
[available rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets).

## What was tried

The blocks of this page run in [owner-steps-test.sh](owner-steps-test.sh) in `bash` and in `zsh`, against a local repository with a throwaway key
and stand-ins for `ssh` and `gh`. No block has run against GitHub, and no real key signed anything. The check of a copy (`check-copy.mjs`) is a
stand-in in that test: the real one has to pass on the release commit before you release.

Asked of the real GitHub on 2026-12-28 with `gh` 2.92.0, reading only: `gh release view` of a release that is not there prints `release not found`
and exits 1; of one that is there it gives a number under `databaseId`; a missing tag reference gives 404; the login that releases has the right to
push.
