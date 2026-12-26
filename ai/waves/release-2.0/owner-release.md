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
| 5 | Owner | Gets `main`, runs `fill.sh <release commit>`, then blocks 1 and 2 |
| 6 | Agent | Checks the published release and writes it into the records |

The approval comes **before** the merge. The build compares the record in `source/tokens/release.ts` with the row in `ai/DECISIONS.md`, both
must be in the tagged commit, and no agent merges. So one merge of yours brings them to `main`. If pull request B is already merged, the agent
puts the release commit into a small second pull request, you merge that one, and the rest is the same.

### What the release commit holds (step 3, for the agent)

- The approval row in `ai/DECISIONS.md`. Its decision text starts with `The release of AK Default 2.0.0 is approved.`
- `design/ak-default/source/tokens/release.ts`: `LAST_RELEASE` (version `2.0.0`, the date and number of that row) and
  `RELEASE_STATUS` = `APPROVED by the owner <date> (<number>)`.
- `source/check-released.json`: the version and the token and component names of 2.0.0. Without it the build fails.
- `source/inventory.ts`: the new components in `APPROVED_COMPONENTS`.
- No text that still says 2.0.0 waits: `README.md`, `governance/migration.md`, `governance/phone-test.md` and
  `source/templates/gov.md.tpl`.
- `qa/negative.test.ts`: the cases REL-1 and AL-4 take 1.0.1 as the last release and need the new one.
- The result of your phone test, also in [release-notes.md](release-notes.md), "What was not tried".
- The rebuilt files and the checksum list, then build, type check, negative and behaviour tests, and the full gate on this commit.

## Before the blocks

In the main folder of the repository:

```sh
git switch main
git pull --ff-only
bash ai/waves/release-2.0/fill.sh <release commit>
```

`fill.sh` refuses a commit without the approval. It writes a copy of this page with the three values filled in to
`.scratch/release-2.0/owner-release.md`. **Copy the blocks from that copy.** A block of this page still holds placeholders, and it stops at its
first check without doing anything.

Copy each block as a whole. It prints every command and stops at the first one that fails, so the last command that you see is the one that
failed. **If the last line of a block is not the expected one, stop.** Do not run the block again and do not run the next one. Tell the agent
the number of the block and the last command that it printed. Never copy a sign-in code.

## 1. Check, sign and push the tag

The signing key is registered on GitHub since 1.0.1; the block only checks that. It takes the commit of `main` once and works only with that
commit. Before it signs, it checks that:

- the design system on `main` is the one that the gate tested, and the release notes are the reviewed ones;
- outside `ai/`, `main` does not differ from the release commit;
- the approval is on `main`, and the tag does not exist yet, here or on GitHub.

It signs with your key and checks the signature on this computer before the push. It pushes exactly this tag object to the named repository,
whatever `origin` is, and then checks it on GitHub.

```bash
(
  set -eux
  REL=@RELEASE_COMMIT@
  TREE=@DESIGN_TREE@
  NOTES=@NOTES_BLOB@
  test "${#REL}" = 40
  test "${#TREE}" = 40
  test "${#NOTES}" = 40
  T=ak-default-v2.0.0
  P=repos/D-Abdullah/Ak-Core
  U=git@github.com:D-Abdullah/Ak-Core.git
  KEY="$(cut -d ' ' -f 1,2 ~/.ssh/id_rsa.pub)"
  gh api --hostname github.com users/D-Abdullah/ssh_signing_keys --paginate --jq '.[].key' | cut -d ' ' -f 1,2 | grep -qxF "$KEY"
  C="$(gh api --hostname github.com "$P/commits/main" --jq .sha)"
  git fetch "$U" main
  test "$(git rev-parse FETCH_HEAD)" = "$C"
  test "$(git rev-parse "${C}:design/ak-default")" = "$TREE"
  test "$(git rev-parse "${C}:ai/waves/release-2.0/release-notes.md")" = "$NOTES"
  git diff --quiet "$REL" "$C" -- ':(top)' ':(top,exclude)ai'
  git grep -q -F 'The release of AK Default 2.0.0 is approved' "$C" -- ai/DECISIONS.md
  HERE="$(git tag -l "$T")"
  test -z "$HERE"
  THERE="$(git ls-remote "$U" "refs/tags/$T")"
  test -z "$THERE"
  KEYS="$(mktemp)"
  echo "owner $(cat ~/.ssh/id_rsa.pub)" > "$KEYS"
  git -c gpg.format=ssh -c user.signingkey="$HOME/.ssh/id_rsa.pub" tag -s "$T" -m "AK Default 2.0.0" "$C"
  O="$(git rev-parse "refs/tags/$T")"
  git -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$KEYS" verify-tag "$O"
  test "$(git rev-parse "${O}^{commit}")" = "$C"
  git push "$U" "${O}:refs/tags/$T"
  test "$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)" = "$O"
  test "$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)" = true
  echo "step 1 complete"
)
```

Expected last line: `step 1 complete`. If the block stops after the push, the tag is already on GitHub: do not delete or move it, tell the agent.
If it stops between the signature and the push, the tag is only on this computer: tell the agent.

## 2. Build the files from the tag, publish and compare

The block uses the tag object by its id, checks its signature again here and on GitHub, builds the files in a new folder and compares each file
with the checksum list. Only then it publishes. At the end it downloads what was published and compares it with the files from the tag.

```bash
(
  set -eux
  TREE=@DESIGN_TREE@
  NOTES=@NOTES_BLOB@
  test "${#TREE}" = 40
  test "${#NOTES}" = 40
  T=ak-default-v2.0.0
  P=repos/D-Abdullah/Ak-Core
  G=github.com/D-Abdullah/Ak-Core
  O="$(git rev-parse "refs/tags/$T")"
  test "$(git cat-file -t "$O")" = tag
  KEYS="$(mktemp)"
  echo "owner $(cat ~/.ssh/id_rsa.pub)" > "$KEYS"
  git -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$KEYS" verify-tag "$O"
  test "$(git rev-parse "${O}:design/ak-default")" = "$TREE"
  test "$(git rev-parse "${O}:ai/waves/release-2.0/release-notes.md")" = "$NOTES"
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
  test "$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)" = "$O"
  test "$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)" = true
  gh release create "$T" --repo "$G" --verify-tag --title "AK Default 2.0.0" --notes-file notes.md ak-default-2.0.0.tar.gz SHA256SUMS
  mkdir published
  gh release download "$T" --repo "$G" --dir published
  test "$(find published -type f | wc -l)" = 2
  cmp SHA256SUMS published/SHA256SUMS
  cmp ak-default-2.0.0.tar.gz published/ak-default-2.0.0.tar.gz
  test "$(gh release view "$T" --repo "$G" --json isDraft --jq .isDraft)" = false
  test "$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)" = "$O"
  echo "step 2 complete"
)
```

Expected last line: `step 2 complete`. If the block stops at `gh release create` or later, a release or a draft of it can be on GitHub: tell the
agent. If all is well, tell the agent "2.0.0 is published".

The blocks were tried with `owner-steps-test.sh` in this folder, in `bash` and in `zsh`: a local repository, a throwaway key and a stand-in for
`gh`. No block has run against GitHub.
