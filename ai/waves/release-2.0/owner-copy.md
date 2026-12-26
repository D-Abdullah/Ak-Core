# Make the private project copy (owner steps)

Do this after 2.0.0 is published ([owner-release.md](owner-release.md)). The copy is made from the published tag, not from your working folder.
AK-Core is public: **the name of the client never goes into it**, also not into a message to an agent that works here.

You need Node 24, Git, `jq` and `gh`, signed in. Run everything in the main folder of AK-Core, in one terminal.

## Your two values (type them here, once)

Replace both values, then run the two lines. The folder must be outside AK-Core, and new or empty. The repository must not exist yet.

```bash
AK_COPY_DIR="$HOME/projects/FILL-FOLDER"
AK_COPY_REPO="FILL-ACCOUNT/FILL-NAME"
```

Copy each block as a whole. It prints every command and stops at the first one that fails. **If the last line of a block is not the expected
one, stop** and do not run the next one. The printed commands hold your two values: replace them before you paste anything into a session of
AK-Core. Never copy a sign-in code.

## 3. Make the copy, check it, give it its own history

The block clones the published tag into a new temporary folder, checks that your key signed it, runs the copy tool and its check from there, and makes the first two commits of
the new project. Nothing of the history of AK-Core goes with it.

```bash
(
  set -eux
  T=ak-default-v2.0.0
  P=repos/D-Abdullah/Ak-Core
  G=github.com/D-Abdullah/Ak-Core
  U=git@github.com:D-Abdullah/Ak-Core.git
  DIR="$(realpath -m -- "${AK_COPY_DIR}")"
  test "$DIR" = "${DIR#*FILL-}"
  AK="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
  case "$DIR/" in "$AK/"*) false ;; esac
  test ! -e "$DIR" || test -z "$(ls -A "$DIR")"
  node --version | grep -q '^v24\.'
  O="$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)"
  test "$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)" = true
  test "$(gh release view "$T" --repo "$G" --json isDraft --jq .isDraft)" = false
  S="$(mktemp -d)"
  git clone -q --branch "$T" "$U" "$S/ak-core"
  echo "owner $(cat ~/.ssh/id_rsa.pub)" > "$S/signers"
  git -C "$S/ak-core" -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$S/signers" verify-tag "$O"
  test "$(git -C "$S/ak-core" rev-parse "refs/tags/$T")" = "$O"
  test "$(git -C "$S/ak-core" rev-parse HEAD)" = "$(git -C "$S/ak-core" rev-parse "${O}^{commit}")"
  node "$S/ak-core/tooling/copy/make-copy.mjs" "$DIR"
  node "$S/ak-core/tooling/copy/check-copy.mjs" "$DIR"
  git -C "$DIR" init -q -b main
  git -C "$DIR" commit -q --allow-empty -m "chore: start the repository"
  git -C "$DIR" add -A
  git -C "$DIR" commit -q -m "chore: copy the foundation from AK-Core"
  LEFT="$(git -C "$DIR" ls-files --others --ignored --exclude-standard)"
  test -z "$LEFT"
  test -z "$(git -C "$DIR" status --porcelain)"
  echo "step 3 complete"
)
```

Expected last line: `step 3 complete`. The check must have printed `"findings":0`. If the block stops after the copy was written, delete
nothing: tell the agent.

## 4. Create the private repository on GitHub and push

The block stops if the repository exists, whether public or private. It creates it as private and **reads the visibility back before the first
push**.

```bash
(
  set -eux
  DIR="$(realpath -e -- "${AK_COPY_DIR}")"
  R="${AK_COPY_REPO}"
  test "$R" = "${R#*FILL-}"
  case "$R" in */*/*) false ;; ?*/?*) ;; *) false ;; esac
  test "$(echo "$R" | tr '[:upper:]' '[:lower:]')" != d-abdullah/ak-core
  test "$(git -C "$DIR" rev-parse --show-toplevel)" = "$DIR"
  test "$(git -C "$DIR" symbolic-ref --short HEAD)" = main
  test "$(git -C "$DIR" log --max-parents=0 --format=%s HEAD)" = "chore: start the repository"
  test -f "$DIR/ai/CHANGES-FROM-AK-CORE.md"
  test -z "$(git -C "$DIR" status --porcelain)"
  test -z "$(git -C "$DIR" remote)"
  if gh api --hostname github.com "repos/$R" > /dev/null 2>&1; then false; fi
  gh repo create "github.com/$R" --private
  test "$(gh api --hostname github.com "repos/$R" --jq .private)" = true
  test "$(gh api --hostname github.com "repos/$R" --jq .visibility)" = private
  git -C "$DIR" push "git@github.com:${R}.git" main:refs/heads/main
  git -C "$DIR" remote add origin "git@github.com:${R}.git"
  test "$(gh api --hostname github.com "repos/$R/commits/main" --jq .sha)" = "$(git -C "$DIR" rev-parse HEAD)"
  test "$(gh api --hostname github.com "repos/$R" --jq .private)" = true
  echo "step 4 complete"
)
```

Expected last line: `step 4 complete`. If the block stops after `gh repo create`, an empty repository is on GitHub. Look at its visibility on the
web page first. Do not run the block again (it stops because the repository exists); tell the agent.

Then open a new session in the copy and follow [closing-page.md](closing-page.md).

The blocks were tried with `owner-steps-test.sh` in this folder, in `bash` and in `zsh`, with a stand-in for GitHub. No block has run against
GitHub.
