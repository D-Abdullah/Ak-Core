# Release steps of AK Default 1.0.1 (owner only)

Approved by the owner on 2026-12-22 (PD-131). Agents do not tag and do not publish. Run the three blocks in order, in the main folder of the
repository, after the release pull request is merged.

Copy each block as a whole. It prints every command and stops at the first one that fails, so the last command that you see is the one that
failed. **If the last line of a block is not the expected one, stop.** Do not run the block again and do not
run the next one. Tell the agent the number of the block and the last command that it printed. Never copy a sign-in code: step 1 can show one.

## 1. Register the signing key on GitHub (once; BLK-002)

```bash
(
  set -eux
  gh auth refresh -h github.com -s admin:ssh_signing_key
  gh ssh-key add ~/.ssh/id_rsa.pub --type signing --title "AK-Core signing"
  test "$(gh api --hostname github.com repos/D-Abdullah/Ak-Core/git/tags/2354edd5bda0b08434c49558670bee1ced7324b3 --jq .verification.reason)" = valid
  echo "step 1 complete"
)
```

Only the public key is sent. Expected last line: `step 1 complete`. The third command asks GitHub about the tag of 1.0.0, which has the same key.

## 2. Check, sign and push the tag

The block takes the commit of `main` once and works only with that commit. Before it signs, it checks that:

- the folder of the design system is the one that the gate tested (commit `72360b6`), and the release notes are the reviewed ones;
- the tag does not exist yet, here and on GitHub.

It signs with the key of step 1 and checks the signature on this computer before the push. It pushes exactly this tag object to the named
repository, whatever `origin` is, and then checks it on GitHub.

```bash
(
  set -eux
  T=ak-default-v1.0.1
  P=repos/D-Abdullah/Ak-Core
  U=git@github.com:D-Abdullah/Ak-Core.git
  C="$(gh api --hostname github.com "$P/commits/main" --jq .sha)"
  git fetch "$U" main
  test "$(git rev-parse FETCH_HEAD)" = "$C"
  test "$(git rev-parse "${C}:design/ak-default")" = a398561f0a0e07e584fd564e989d89402ea93c51
  test "$(git rev-parse "${C}:ai/prep/evidence/ds-1.0.1/release/release-notes.md")" = 5258324353612a3d8978f9827a05bceacf075534
  HERE="$(git tag -l "$T")"
  test -z "$HERE"
  THERE="$(git ls-remote "$U" "refs/tags/$T")"
  test -z "$THERE"
  KEYS="$(mktemp)"
  echo "owner $(cat ~/.ssh/id_rsa.pub)" > "$KEYS"
  git -c gpg.format=ssh -c user.signingkey="$HOME/.ssh/id_rsa.pub" tag -s "$T" -m "AK Default 1.0.1" "$C"
  O="$(git rev-parse "refs/tags/$T")"
  git -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$KEYS" verify-tag "$O"
  test "$(git rev-parse "${O}^{commit}")" = "$C"
  git push "$U" "${O}:refs/tags/$T"
  test "$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)" = "$O"
  test "$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)" = true
  echo "step 2 complete"
)
```

Expected last line: `step 2 complete`. If the block stops after the push, the tag is already on GitHub: do not delete or move it, tell the agent.

## 3. Build the files from the tag and publish

The block uses the tag object by its id, checks again that GitHub has the same object with a valid signature, builds the files in a new folder
and compares each file with the checksum list. Only then it publishes, in the named repository.

```bash
(
  set -eux
  T=ak-default-v1.0.1
  P=repos/D-Abdullah/Ak-Core
  O="$(git rev-parse "refs/tags/$T")"
  test "$(git cat-file -t "$O")" = tag
  test "$(git rev-parse "${O}:design/ak-default")" = a398561f0a0e07e584fd564e989d89402ea93c51
  test "$(git rev-parse "${O}:ai/prep/evidence/ds-1.0.1/release/release-notes.md")" = 5258324353612a3d8978f9827a05bceacf075534
  D="$(mktemp -d)"
  git archive --format=tar.gz --prefix=ak-default-1.0.1/ -o "$D/ak-default-1.0.1.tar.gz" "${O}:design/ak-default"
  git show "${O}:design/ak-default/SHA256SUMS" > "$D/SHA256SUMS"
  git show "${O}:ai/prep/evidence/ds-1.0.1/release/release-notes.md" > "$D/notes.md"
  test -s "$D/notes.md"
  tar -xzf "$D/ak-default-1.0.1.tar.gz" -C "$D"
  cmp "$D/SHA256SUMS" "$D/ak-default-1.0.1/SHA256SUMS"
  cd "$D/ak-default-1.0.1"
  sha256sum --check --quiet SHA256SUMS
  cd "$D"
  test "$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)" = "$O"
  test "$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)" = true
  gh release create "$T" --repo github.com/D-Abdullah/Ak-Core --verify-tag --title "AK Default 1.0.1" --notes-file notes.md ak-default-1.0.1.tar.gz SHA256SUMS
  test "$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)" = "$O"
  echo "step 3 complete"
)
```

Expected last line: `step 3 complete`. If the block stops at `gh release create`, a draft of the release can be left on GitHub: tell the
agent. If all is well, tell the agent "1.0.1 is published". The agent checks the published files against the tag, updates
the copy in Claude (A3.9) and closes phase A3 in the records (A3.10).

Blocks 2 and 3 were tried with `owner-steps-test.sh` in this folder, in `bash` and in `zsh`: a local repository, a throwaway key and a
stand-in for `gh`. Block 1 was not tried, and no block has run against GitHub.
