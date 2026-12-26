# Release AK Default 2.0.0 (owner steps)

Agents do not merge, tag or publish. Run the blocks below yourself. When this release is out, make the private copy with
[owner-copy.md](owner-copy.md).

## The order, and who does what

| # | Who | Step |
|---|---|---|
| 1 | Owner | Phone test: [phone-test.md](../../../design/ak-default/governance/phone-test.md). Tell the agent the result |
| 2 | Owner | Say in the session: "The release of AK Default 2.0.0 is approved." |
| 3 | Agent | Makes the **release commit** on the branch of pull request B, runs the full gate on it, gets it reviewed, pushes it, and tells you its id and where the gate result is |
| 4 | Owner | Merges pull request B |
| 5 | Owner | Runs blocks 0, 1 and 2 |
| 6 | Agent | Checks the published release and writes it into the records |

The approval comes **before** the merge. The build compares the record in `source/tokens/release.ts` with the row in `ai/DECISIONS.md`, both
must be in the tagged commit, and no agent merges. So one merge of yours brings them to `main`. If pull request B is already merged, the agent
puts the release commit into a small second pull request, you merge that one, and the rest is the same.

### What the release commit holds (step 3, for the agent)

- The approval row in `ai/DECISIONS.md`. Its decision text starts with `The release of AK Default 2.0.0 is approved.` No other line of the
  file holds that sentence.
- `design/ak-default/source/tokens/release.ts`: `LAST_RELEASE` (version `2.0.0`, the date and number of that row) and
  `RELEASE_STATUS` = `APPROVED by the owner <date> (<number>)`.
- `design/ak-default/source/check-released.json`: the version and the token and component names of 2.0.0. Without it the build fails.
- `design/ak-default/source/inventory.ts`: the new components in `APPROVED_COMPONENTS`.
- No text that still says 2.0.0 waits. `fill.sh` reads these and refuses the commit:
  `README.md`, `STATUS.md`, `CHANGELOG.md` (its first section), `design/README.md`, and below `design/ak-default/`: `README.md`,
  `governance/governance.md` (lines about 2.0), `governance/migration.md` (the section 1.0.1 → 2.0.0), `governance/phone-test.md`,
  `governance/qa-report.md` (section 21), `source/templates/gov.md.tpl` (lines about 2.0), `foundations/06-component-inventory.md`,
  `exports/prompt-digest.txt` and `tokens.json`.
- Five cases of `design/ak-default/qa/negative.test.ts` take 1.0.1 as the last release: REL-1, AL-4, DEV-1, AL-1 and AL-3. Let them read
  the last version from `source/tokens/release.ts`, so that the next release does not change them again.
- The result of your phone test, also in [release-notes.md](release-notes.md), "What was not tried".
- The rebuilt files and the checksum list, then build, type check, negative and behaviour tests, and the full gate on this commit.

`AGENTS.md` still says that AK Default 2.0 is being built. It is a protected file: its change is an owner patch, after the release.

## How to use the blocks

Run everything in the main folder of the repository, in one terminal. Copy each block as a whole. It prints every command and stops at the
first one that fails, so the last command that you see is the one that failed. **If the last line of a block is not the expected one, stop.**
Do not run the block again and do not run the next one. Tell the agent the number of the block and the last command that it printed. Never
copy a sign-in code.

Every block refuses to run while a Git setting rewrites addresses (`url.<base>.insteadOf` or `pushInsteadOf`): such a rule can send a push to
another place. It prints the rule. A `pre-push` hook of your own still runs; if it refuses, nothing is sent.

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
  CFG="$(git config --list --show-origin --show-scope)"
  case "$CFG" in *insteadof=*) grep insteadof= <<< "$CFG"; echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  git switch main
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
- the lines of `ai/DECISIONS.md` that hold the approval sentence are those of the release commit (later decisions may be added), and the tag
  does not exist yet, here or on GitHub.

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
  S='The release of AK Default 2.0.0 is approved'
  CFG="$(git config --list --show-origin --show-scope)"
  case "$CFG" in *insteadof=*) grep insteadof= <<< "$CFG"; echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  KEY="$(cut -d ' ' -f 1,2 ~/.ssh/id_rsa.pub)"
  test -n "$KEY"
  LIST="$(gh api --hostname github.com users/D-Abdullah/ssh_signing_keys --paginate --jq '.[].key')"
  REGISTERED="$(cut -d ' ' -f 1,2 <<< "$LIST")"
  grep -qxF -- "$KEY" <<< "$REGISTERED"
  C="$(gh api --hostname github.com "$P/commits/main" --jq .sha)"
  git fetch --no-tags "$U" main
  F="$(git rev-parse FETCH_HEAD)"
  test "$F" = "$C"
  TREE_MAIN="$(git rev-parse "${C}:design/ak-default")"
  test "$TREE_MAIN" = "$TREE"
  NOTES_MAIN="$(git rev-parse "${C}:ai/waves/release-2.0/release-notes.md")"
  test "$NOTES_MAIN" = "$NOTES"
  git diff --quiet "$REL" "$C" -- ':(top)' ':(top,exclude)ai'
  ROW_REL="$(git grep -h -F "$S" "$REL" -- ':(top)ai/DECISIONS.md')"
  ROW_MAIN="$(git grep -h -F "$S" "$C" -- ':(top)ai/DECISIONS.md')"
  test "$ROW_MAIN" = "$ROW_REL"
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
  CFG="$(git config --list --show-origin --show-scope)"
  case "$CFG" in *insteadof=*) grep insteadof= <<< "$CFG"; echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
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
