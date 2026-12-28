# Release AK Default 2.0.0 (owner steps)

Agents do not merge, tag or publish. Run the blocks below yourself. When this release is out, make the private copy with
[owner-copy.md](owner-copy.md).

## The order, and who does what

| # | Who | Step |
|---|---|---|
| 1 | Owner | Phone test: [phone-test.md](../../../design/ak-default/governance/phone-test.md). Tell the agent the result |
| 2 | Owner | Say in the session: "The release of AK Default 2.0.0 is approved." |
| 3 | Agent | Makes the **release commit** on `agent/claude/ds2-release`, the branch of the release pull request, runs `fill.sh` and then the full gate on it, gets it reviewed, pushes it, and tells you its id and where the gate result is |
| 4 | Owner | Merges the release pull request with a **merge commit**: a squash or a rebase would leave the reviewed release commit out of the history of `main` |
| 5 | Owner | Runs blocks 0, 1 and 2 |
| 6 | Agent | Checks the published release, writes it into the records and changes `STATUS.md`, which says "approved, not published yet" until then |

The approval comes **before** the merge. The build compares the record in `source/tokens/release.ts` with the row in `ai/DECISIONS.md`, both
must be in the tagged commit, and no agent merges. So one merge of yours brings them to `main`. Pull request 35 was merged before the release
commit existed. The release pull request takes its place and brings the last fixes, the MIT License, the release texts and the release commit.
The tag goes on the merge commit that GitHub makes, not on the release commit; block 1 checks that both hold the same files outside `ai/`.

### What the release commit holds (step 3, for the agent)

A simulation on 2026-12-27, with an invented approval in a throwaway clone, built with these edits and `fill.sh` accepted the commit. Do them in
this order. `<date>` and `<PD>` are the date and number of the approval row. Below, `DS/` is `design/ak-default/` and `SRC/` is `DS/source/`.

**1. The record and the constants.** The build stops when the approval row, `release.ts` and the version in `check-released.json` do not fit each
other, when `inventory.ts` approves a component that `check-released.json` does not name, and when a token named there is gone. It does **not**
stop when a component is left pending in `inventory.ts`, or when a new token is missing in `check-released.json`. `fill.sh` stops at both: it
compares the lists with the built files and prints `147 components and 673 tokens`. Another number is right only if a component or a token was
added or removed after 2026-12-27.

- `ai/DECISIONS.md`: the approval row. Its decision text starts with `The release of AK Default 2.0.0 is approved.` No other line of the file
  holds that sentence.
- `SRC/tokens/release.ts`: `LAST_RELEASE` (version `2.0.0`, `<date>`, `<PD>`) and `RELEASE_STATUS` = `APPROVED by the owner <date> (<PD>)`.
- `SRC/inventory.ts`: add every component of `INVENTORY` that is not in `APPROVED_COMPONENTS` (39 names) at its end, in the order of
  `INVENTORY`, so that the order of the output stays. The comment above the list names 2.0.0 and `<PD>`.
- `SRC/check-released.json`: `version` `2.0.0`, `from` the tag `ak-default-v2.0.0`, `components` the whole new `APPROVED_COMPONENTS` (147),
  `tokens` every custom property name of `DS/tokens.css`, with its two dashes, each once (673).

**2. The texts that say 2.0.0 waits, and the result of the phone test.** `fill.sh` refuses the commit while one of them still says so, and
while `qa-report.md` has no result of the phone test. Two things only you can check: the filled table in `phone-test.md`, and that every text
tells the same result.

| File | What changes |
|---|---|
| `SRC/templates/gov.md.tpl` | Three places: the row "Release {{VERSION}}" ("Not released yet"), the row of the three Hero classes ("(not released yet)") and the 2.0.0 entry of the changelog ("Not released yet: 1.0.1 is the last release."). `governance.md` is built from it |
| `DS/governance/migration.md` | First paragraph of "1.0.1 → 2.0.0" |
| `DS/governance/phone-test.md` | First paragraph, and the table below "Result" with the phone models, the system versions and the date, as the owner told them. A cell that he did not try says so |
| `DS/governance/qa-report.md` | Section 21: the `Status:` line, and a paragraph `**Phone test of the owner.**` with the result before "Not checked", which then no longer names a real phone. The row "Gate 3" stays: it speaks of its own commit only. The result of the gate on the release commit is never written here, because that would change the tested files |
| `ai/waves/release-2.0/release-notes.md` | "What was not tried": the line about a real phone states the result |
| `DS/README.md` | The `Release:` line |
| `design/README.md` | "The last release of AK Default is ..." and its tag |
| `README.md` | The table row of the design system, the sentence "Version 2.0.0 is not released yet", and the temporary `git switch` line with the sentence about it (`main` holds 2.0 after the merge) |
| `STATUS.md` | The rows "Released" and "Where the work is": approved, **not published yet**; the last published version is 1.0.1. The agent changes it after the owner published (step 6) |
| `CHANGELOG.md` | The heading "[Unreleased] ... AK Default 2.0" becomes "[2.0.0] — `<date>` ...", and the first entry below "Added" says approved |

`foundations/06-component-inventory.md`, `exports/prompt-digest.txt`, `governance/governance.md` and `tokens.json` are built: never edit them.

**3. Build, check, commit, gate, review.** In this order: the full gate refuses to run while `DS/` has uncommitted changes.

1. In `DS/qa`: `npm run build`. It rewrites the four built files. `git add` the changes, run `tooling/validators/ds-checksums.sh`, and add
   `DS/SHA256SUMS`. Then, in `DS/qa`: `npm run typecheck`, `npm run negative`, `npm run behaviour`. The cases REL-1, AL-4, DEV-1, AL-1 and AL-3
   read the last release from `release.ts` and need no edit.
2. Commit. This is the **release commit**; its id goes to the owner.
3. Run `bash ai/waves/release-2.0/fill.sh <release commit>`. A refusal is fixed now, before the long gate and before a reviewer reads.
4. The full gate on that commit: `tooling/validators/ds-qa-round.sh ai/evidence-staging/ds-2.0.0/release/`. Its `SUMMARY.txt` must name the
   release commit and end with `overall=PASS`. `AK_DS_ALLOW_DIRTY=1` is no way around a refusal: such a run is a draft and no evidence.
5. Add the result in a **later commit**, which changes nothing outside `ai/evidence-staging/`. Block 1 allows differences below `ai/`, but not in
   `ai/DECISIONS.md` and not in the release notes.
6. Independent review of the release commit and of the gate result. Then push to the branch of the release pull request, and tell the owner the id
   of the release commit and where the gate result is.
7. A fix that changes anything outside `ai/`, `ai/DECISIONS.md` or the release notes makes a **new release commit**: steps 1 to 3 and 6 again,
   and steps 4 and 5 too if it changes `DS/`. Without a change of `DS/` the gate result stays valid: the tested files are the same.

`AGENTS.md` still says that AK Default 2.0 is being built. It is a protected file: its change is an owner patch, after the release.

## How to use the blocks

Run everything in the main folder of the repository, in one terminal. Copy each block as a whole. It prints every command and stops at the
first one that fails, so the last command that you see is the one that failed. **If the last line of a block is not the expected one, stop.**
Do not run the block again and do not run the next one. Tell the agent the number of the block and the last command that it printed. Never
copy a sign-in code.

Every block refuses to run while a Git setting rewrites addresses (`url.<base>.insteadOf` or `pushInsteadOf`), or while a Git remote is named
like the address of the repository (`remote.<address>.*`): either can send a push to another place. It says only which of the two it found, because a Git setting can hold a password or a token. To find
the setting, run `git config --list --show-origin --name-only` yourself, and do not paste the output into a session: a name can hold a token
too. A `pre-push` hook of your own still runs; if it refuses, nothing is sent.

## 0. Get `main` and fill the values

Type the id of the release commit, all 40 characters, in place of `FILL-RELEASE-COMMIT`, and run the line.

```bash
AK_REL=FILL-RELEASE-COMMIT
```

Copy this block from this page. It updates your `main` from GitHub and runs `fill.sh`, which refuses a commit without the approval. `fill.sh`
writes a copy of this page with the values filled in to `.scratch/release-2.0/owner-release.md`.

```bash
(
  set -euxo pipefail
  REL="${AK_REL}"
  test "${#REL}" = 40
  git switch main
  FOUND="$(env -u GIT_CONFIG git config --list --name-only | awk -v name="remote.git@github.com:D-Abdullah/Ak-Core.git." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
  case "$FOUND" in 1*) echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  case "$FOUND" in *1) echo 'refused: a Git remote is named like the address, remove it first'; false ;; esac
  git pull --ff-only --no-tags git@github.com:D-Abdullah/Ak-Core.git main
  H="$(git rev-parse HEAD)"
  F="$(git rev-parse FETCH_HEAD)"
  test "$H" = "$F"
  CHANGED="$(git status --porcelain -- ':(top)ai/waves/release-2.0')"
  test -z "$CHANGED"
  bash ai/waves/release-2.0/fill.sh "$REL"
  echo "step 0 complete"
)
```

Expected last line: `step 0 complete`. **Copy blocks 1 and 2 from `.scratch/release-2.0/owner-release.md`**, not from this page: here they
still hold placeholders, and they stop at their first check without doing anything.

## 1. Check, sign and push the tag

The signing key is registered on GitHub since 1.0.1; the block only checks that. It takes the commit of `main` once and works only with that
commit. Before it signs, it checks that:

- the design system on `main` is the one that the gate tested, and the release notes are the reviewed ones;
- outside `ai/`, `main` does not differ from the release commit;
- `ai/DECISIONS.md` on `main` is the identical file of the release commit, and the tag does not exist yet, here or on GitHub.

It signs with your key and checks the signature on this computer before the push. It pushes exactly this tag object, and no other tag, to the
named repository, whatever `origin` is, and then checks it on GitHub.

```bash
(
  set -euxo pipefail
  REL=@RELEASE_COMMIT@
  TREE=@DESIGN_TREE@
  NOTES=@NOTES_BLOB@
  test "${#REL}" = 40
  test "${#TREE}" = 40
  test "${#NOTES}" = 40
  T=ak-default-v2.0.0
  P=repos/D-Abdullah/Ak-Core
  U=git@github.com:D-Abdullah/Ak-Core.git
  git update-ref -d refs/ak-release/main
  FOUND="$(env -u GIT_CONFIG git config --list --name-only | awk -v name="remote.$U." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
  case "$FOUND" in 1*) echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  case "$FOUND" in *1) echo 'refused: a Git remote is named like the address, remove it first'; false ;; esac
  KEY="$(cut -d ' ' -f 1,2 ~/.ssh/id_rsa.pub)"
  test -n "$KEY"
  LIST="$(gh api --hostname github.com users/D-Abdullah/ssh_signing_keys --paginate --jq '.[].key')"
  REGISTERED="$(cut -d ' ' -f 1,2 <<< "$LIST")"
  grep -qxF -- "$KEY" <<< "$REGISTERED"
  C="$(gh api --hostname github.com "$P/commits/main" --jq .sha)"
  git fetch --no-tags "$U" main
  F="$(git rev-parse FETCH_HEAD)"
  test "$F" = "$C"
  git update-ref refs/ak-release/main "$C"
  TREE_MAIN="$(git rev-parse "${C}:design/ak-default")"
  test "$TREE_MAIN" = "$TREE"
  NOTES_MAIN="$(git rev-parse "${C}:ai/waves/release-2.0/release-notes.md")"
  test "$NOTES_MAIN" = "$NOTES"
  git diff --quiet "$REL" "$C" -- ':(top)' ':(top,exclude)ai'
  LOG_REL="$(git rev-parse "${REL}:ai/DECISIONS.md")"
  LOG_MAIN="$(git rev-parse "${C}:ai/DECISIONS.md")"
  test "$LOG_MAIN" = "$LOG_REL"
  HERE="$(git tag -l "$T")"
  test -z "$HERE"
  THERE="$(git ls-remote "$U" "refs/tags/$T")"
  test -z "$THERE"
  KEYS="$(mktemp)"
  PUB="$(cat ~/.ssh/id_rsa.pub)"
  echo "owner $PUB" > "$KEYS"
  git -c gpg.format=ssh -c user.signingkey="$HOME/.ssh/id_rsa.pub" tag -s "$T" -m "AK Default 2.0.0" "$C"
  O="$(git rev-parse "refs/tags/$T")"
  git -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$KEYS" verify-tag "$O"
  TAGGED="$(git rev-parse "${O}^{commit}")"
  test "$TAGGED" = "$C"
  git push --no-follow-tags "$U" "${O}:refs/tags/$T"
  THERE_NOW="$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)"
  test "$THERE_NOW" = "$O"
  VERIFIED="$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)"
  test "$VERIFIED" = true
  echo "step 1 complete"
)
```

**If a later decision was added** to `ai/DECISIONS.md` on `main`, the block stops at `test` after `LOG_MAIN=`, with nothing signed. Only then,
run this block from the filled page. It shows what differs between the release commit and the commit of `main` that block 1 read
(`refs/ak-release/main`, kept on this computer only), also when something was fetched since:

```bash
(
  set -euxo pipefail
  REL=@RELEASE_COMMIT@
  test "${#REL}" = 40
  SEEN="$(git rev-parse --verify refs/ak-release/main)"
  if git diff --quiet "$REL" "$SEEN" -- ':(top)ai/DECISIONS.md'; then echo 'refused: ai/DECISIONS.md is the same in both commits'; false; fi
  git --no-pager diff --no-ext-diff "$REL" "$SEEN" -- ':(top)ai/DECISIONS.md'
  echo "commit of main that block 1 read: $SEEN"
  echo "step 1a complete"
)
```

Expected last line: `step 1a complete`. Lines that start with `+` were added, lines that start with `-` were removed. **An empty result does not
mean that all is well:** the block then stops with "refused", block 1 stopped for another reason, and you tell the agent. If a line takes back,
limits or questions the approval, or if a line was removed, stop: nothing is released. If none does, tell the agent the printed id. It confirms
that this commit differs from the release commit only below `ai/`. Run step 0 again with that id, then copy the blocks from the new filled page.

Expected last line: `step 1 complete`. If the block stops after `git push`, the tag is already on GitHub: do not delete or move it, tell the
agent. If it stops between the signature and the push, the tag is only on this computer: tell the agent.

## 2. Build the files from the tag, publish and compare

The block uses the tag object by its id, checks its signature again here and on GitHub, builds the files in a new folder and compares each file
with the checksum list. Only then it publishes. At the end it downloads what was published and compares it with the files from the tag.

```bash
(
  set -euxo pipefail
  TREE=@DESIGN_TREE@
  NOTES=@NOTES_BLOB@
  test "${#TREE}" = 40
  test "${#NOTES}" = 40
  T=ak-default-v2.0.0
  P=repos/D-Abdullah/Ak-Core
  G=github.com/D-Abdullah/Ak-Core
  FOUND="$(env -u GIT_CONFIG git config --list --name-only | awk -v name="remote.git@github.com:D-Abdullah/Ak-Core.git." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
  case "$FOUND" in 1*) echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  case "$FOUND" in *1) echo 'refused: a Git remote is named like the address, remove it first'; false ;; esac
  O="$(git rev-parse "refs/tags/$T")"
  TYPE="$(git cat-file -t "$O")"
  test "$TYPE" = tag
  KEYS="$(mktemp)"
  PUB="$(cat ~/.ssh/id_rsa.pub)"
  echo "owner $PUB" > "$KEYS"
  git -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$KEYS" verify-tag "$O"
  TREE_TAG="$(git rev-parse "${O}:design/ak-default")"
  test "$TREE_TAG" = "$TREE"
  NOTES_TAG="$(git rev-parse "${O}:ai/waves/release-2.0/release-notes.md")"
  test "$NOTES_TAG" = "$NOTES"
  D="$(mktemp -d)"
  git archive --format=tar.gz --prefix=ak-default-2.0.0/ -o "$D/ak-default-2.0.0.tar.gz" "${O}:design/ak-default"
  git show "${O}:design/ak-default/SHA256SUMS" > "$D/SHA256SUMS"
  git show "${O}:ai/waves/release-2.0/release-notes.md" > "$D/notes.md"
  test -s "$D/notes.md"
  tar -xzf "$D/ak-default-2.0.0.tar.gz" -C "$D"
  cmp "$D/SHA256SUMS" "$D/ak-default-2.0.0/SHA256SUMS"
  cd "$D/ak-default-2.0.0"
  sha256sum --check --quiet SHA256SUMS
  cd "$D"
  BEFORE="$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)"
  test "$BEFORE" = "$O"
  VERIFIED="$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)"
  test "$VERIFIED" = true
  gh release create "$T" --repo "$G" --verify-tag --title "AK Default 2.0.0" --notes-file notes.md ak-default-2.0.0.tar.gz SHA256SUMS
  mkdir published
  gh release download "$T" --repo "$G" --dir published
  COUNT="$(find published -type f | wc -l)"
  test "$COUNT" = 2
  cmp SHA256SUMS published/SHA256SUMS
  cmp ak-default-2.0.0.tar.gz published/ak-default-2.0.0.tar.gz
  DRAFT="$(gh release view "$T" --repo "$G" --json isDraft --jq .isDraft)"
  test "$DRAFT" = false
  AFTER="$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)"
  test "$AFTER" = "$O"
  echo "step 2 complete"
)
```

Expected last line: `step 2 complete`. If the block stops at `gh release create` or later, a release or a draft of it can be on GitHub: tell the
agent. If all is well, tell the agent "2.0.0 is published".

The blocks were tried with `owner-steps-test.sh` in this folder, in `bash` and in `zsh`: a local repository, a throwaway key and stand-ins for
`ssh` and `gh`. No block has run against GitHub.
