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
| 2 | Owner | Says in the session: "The release of AK Default 2.0.1 is approved." and "The release of AK-Core 2.1.0 is approved." |
| 3 | Agent | Makes the **release commit**, checks it, runs the full gate on it, gets it reviewed, pushes it, and tells you its id |
| 4 | Owner | Merges the pull request with a **merge commit**. A squash or a rebase leaves the release commit out of the history of `main`, and block 1 then refuses |
| 5 | Owner | Runs block 1 (tags), then block 2 (releases) |
| 6 | Owner | Adds the tag rule (last section) |
| 7 | Agent | Checks the published releases and writes them into the records |

## What the release commit holds (step 3, for the agent)

`release.sh check` refuses the commit while one of these is missing. `DS/` is `design/ak-default/`.

| File | What it holds |
|---|---|
| `VERSION` | `2.1.0` |
| `ai/DECISIONS.md` | One row for each approval of the owner. The decision text starts `The release of AK-Core 2.1.0 is approved.` and `The release of AK Default 2.0.1 is approved.` |
| `DS/source/tokens/release.ts` | `VERSION` and `LAST_RELEASE.version` `2.0.1`, and `RELEASE_STATUS` = `APPROVED by the owner <date> (<PD>)` of the design system row |
| `DS/source/check-released.json` | `version` `2.0.1`, every component and every token that the built files hold |
| `DS/foundations/06-component-inventory.md` | Built. Every row says `APPROVED (2.0.1)` |
| `CHANGELOG.md` | One heading `## [2.1.0] — <date>`, whose section names `AK Default 2.0.1`. **`<date>` is the date of the AK-Core approval row**, not the day of the release commit |
| `ai/waves/release-2.1/notes-ak-core.md`, `notes-ak-default.md` | The release texts: the first line is the title, no `TO-FILL` is left |
| `DS/governance/qa-report.md` | A section that starts `## 22. ` (`DS_QA_SECTION` in `names.sh`), whose heading names `2.0.1`, with a paragraph `**Phone test of the owner.**` and the result. A result in an older section does not count |
| `DS/SHA256SUMS` | Fits every file of `DS/` |
| `README.md`, `STATUS.md`, `design/README.md`, the texts of `DS/` | No line still says that the release waits |

In this order:

1. Bring the newest `main` into the branch if it moved, then commit. This is the release commit; its id goes to the owner.
2. `bash ai/waves/release-2.1/release.sh check <release commit>`. Until the gate has run, the only refusal is the missing gate result.
3. `tooling/validators/ds-qa-round.sh ai/evidence-staging/ds-2.0.1/release/` on the release commit. A result of another commit is refused.
4. `check` again. Its last line is `check complete`.
5. Independent review, push, and tell the owner the id.

The gate result stays where the gate wrote it, or goes into a later commit that changes nothing outside `ai/evidence-staging/`. Block 1 reads it
from your folder or from `main`. After the release commit and until the tags are pushed, nothing outside `ai/` changes, and `ai/DECISIONS.md`
and `ai/waves/release-2.1/` do not change either. A fix before that makes a new release commit: all five steps again.

## How to use the blocks

Run everything in the main folder of the repository, in one terminal. Copy each block as a whole. A line that starts with `REFUSED:` says why
the block stopped. **If the last line of a block is not the expected one, stop**, run block 3 and tell the agent the last lines. Never copy a
sign-in code.

The scripts refuse to run while a Git setting rewrites addresses (`url.<base>.insteadOf` or `pushInsteadOf`) or while a Git remote is named like
the address of the repository. They do not print the setting, because it can hold a password or a token.

The tags are signed with the key `~/.ssh/id_rsa.pub`, which must be registered on GitHub as a signing key. Git must be set to sign with an SSH
key; if block 1 says it is not, run `git config gpg.format ssh` once in this folder.

## 0. The release commit

Type the id that the agent gave you, all 40 characters, in place of `FILL-RELEASE-COMMIT`, and run the line.

```bash
AK_REL=FILL-RELEASE-COMMIT
```

Each block below takes `release.sh` out of that commit, so what runs is what was tested and reviewed. If `git show` answers `fatal:`, the id
was not typed, or your folder does not hold that commit: stop and tell the agent.

## 1. Check, sign and push the two tags

```bash
(
  set -eu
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
signs. The two tags are pushed in one atomic step: GitHub takes both or none. Running the block again is safe: tags that exist keep their commit
and are only checked.

## 2. Build, compare and publish the two releases

```bash
(
  set -eu
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" publish "${AK_REL}"
)
```

Expected last line: `publish complete`.

The block builds the files from the tags and makes both releases as **drafts**, which only people who may push can see. It downloads them and
compares every file with the tags. Only when both fit does it publish them, the design system first and then AK-Core, which GitHub shows as the
latest release. Running the block again goes on where it stopped: a draft gets the files that are missing, a public release is only compared.

## 3. What exists now (changes nothing)

```bash
(
  set -eu
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  S="$(mktemp -d)"
  git show "${AK_REL}:ai/waves/release-2.1/release.sh" > "$S/release.sh"
  bash "$S/release.sh" status "${AK_REL}"
)
```

Expected last line: `status complete`. The line before it says which block is next.

| Where it stopped | What exists | The way forward |
|---|---|---|
| Block 1, `REFUSED:` before the signature | Nothing new | Tell the agent |
| Block 1, after the signature, or the push did not succeed | Signed tags on this computer | Run block 1 again |
| Block 1, after the push | Both tags on GitHub, no release | Run block 1 again, then block 2 |
| Block 2, before `publishing` | Drafts, or nothing | Run block 2 again |
| Block 2, between the two publications | **One version is public, the other is a draft** | Run block 2 again |

If the same refusal comes twice, stop and tell the agent.

## 4. The way back

Only when the release will not be finished. It removes the releases and drafts of the two tags, then the two tags on GitHub and on this
computer. It removes nothing unless every tag that exists is signed with your key and holds the release commit, and it refuses while one of the
releases is public.

```bash
(
  set -eu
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
and stand-ins for `ssh` and `gh`. No block has run against GitHub, and no real key signed anything.
