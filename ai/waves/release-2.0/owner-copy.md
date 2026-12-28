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

Both blocks refuse to run while a Git setting rewrites addresses (`url.<base>.insteadOf` or `pushInsteadOf`) or while a Git remote is named like
the address (`remote.<address>.*`). They do not print the setting, because it can hold a password or a token: look at it yourself with
`git config --list --show-origin --name-only`, and do not paste the output into a session.

## 3. Make the copy, check it, give it its own history

The block clones the published tag into a new temporary folder, checks that your key signed it, runs the copy tool and its check from there, and
makes the first two commits of the new project. Nothing of the history of AK-Core goes with it. It prints the id of the checked commit and keeps
it in the copy (`refs/ak-copy/checked`, never pushed): block 4 pushes exactly that commit. The first commits run without your Git hooks and
without your hook template; the copy gets no setting for that.

```bash
(
  set -euxo pipefail
  T=ak-default-v2.0.0
  P=repos/D-Abdullah/Ak-Core
  G=github.com/D-Abdullah/Ak-Core
  U=git@github.com:D-Abdullah/Ak-Core.git
  DIR="$(realpath -m -- "${AK_COPY_DIR}")"
  case "$DIR" in *FILL-*) false ;; esac
  FOUND="$(env -u GIT_CONFIG git config --list --name-only | awk -v name="remote.$U." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
  case "$FOUND" in 1*) echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  case "$FOUND" in *1) echo 'refused: a Git remote is named like the address, remove it first'; false ;; esac
  GITDIR="$(git rev-parse --path-format=absolute --git-common-dir)"
  AK="$(dirname "$GITDIR")"
  case "$DIR/" in "$AK/"*) false ;; esac
  if test -e "$DIR"; then INSIDE="$(ls -A "$DIR")"; test -z "$INSIDE"; fi
  NODE="$(node --version)"
  case "$NODE" in v24.*) ;; *) false ;; esac
  O="$(gh api --hostname github.com "$P/git/ref/tags/$T" --jq .object.sha)"
  VERIFIED="$(gh api --hostname github.com "$P/git/tags/$O" --jq .verification.verified)"
  test "$VERIFIED" = true
  DRAFT="$(gh release view "$T" --repo "$G" --json isDraft --jq .isDraft)"
  test "$DRAFT" = false
  S="$(mktemp -d)"
  git clone -q --branch "$T" "$U" "$S/ak-core"
  PUB="$(cat ~/.ssh/id_rsa.pub)"
  echo "owner $PUB" > "$S/signers"
  git -C "$S/ak-core" -c gpg.format=ssh -c gpg.ssh.allowedSignersFile="$S/signers" verify-tag "$O"
  CLONED="$(git -C "$S/ak-core" rev-parse "refs/tags/$T")"
  test "$CLONED" = "$O"
  AT="$(git -C "$S/ak-core" rev-parse HEAD)"
  TAGGED="$(git -C "$S/ak-core" rev-parse "${O}^{commit}")"
  test "$AT" = "$TAGGED"
  node "$S/ak-core/tooling/copy/make-copy.mjs" "$DIR"
  node "$S/ak-core/tooling/copy/check-copy.mjs" "$DIR"
  git -C "$DIR" -c core.hooksPath=/dev/null init -q -b main --template=
  git -C "$DIR" -c core.hooksPath=/dev/null commit -q --allow-empty -m "chore: start the repository"
  git -C "$DIR" -c core.hooksPath=/dev/null add -A
  git -C "$DIR" -c core.hooksPath=/dev/null commit -q -m "chore: copy the foundation from AK-Core"
  HIDDEN="$(git -C "$DIR" ls-files --others --ignored --exclude-standard)"
  test -z "$HIDDEN"
  LEFT="$(git -C "$DIR" -c core.hooksPath=/dev/null status --porcelain)"
  test -z "$LEFT"
  MADE="$(git -C "$DIR" rev-parse HEAD)"
  git -C "$DIR" -c core.hooksPath=/dev/null update-ref refs/ak-copy/checked "$MADE"
  echo "checked copy: $MADE"
  echo "step 3 complete"
)
```

Expected last line: `step 3 complete`. The check must have printed `"findings":0`. If the block stops after the copy was written, delete
nothing: tell the agent.

## 4. Create the private repository on GitHub and push

Run it right after block 3, before any other commit in the copy: it stops when the copy is no longer the checked commit. It goes on only when
GitHub answers that the repository does not exist; any other answer of `gh` stops it. It creates the repository as private and **reads the
visibility back before the first push**.

```bash
(
  set -euxo pipefail
  DIR="$(realpath -e -- "${AK_COPY_DIR}")"
  R="${AK_COPY_REPO}"
  case "$R" in *FILL-*) false ;; esac
  case "$R" in */*/*) false ;; ?*/?*) ;; *) false ;; esac
  LOWER="$(tr '[:upper:]' '[:lower:]' <<< "$R")"
  test "$LOWER" != d-abdullah/ak-core
  FOUND="$(env -u GIT_CONFIG git -C "$DIR" config --list --name-only | awk -v name="remote.git@github.com:${R}.git." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
  case "$FOUND" in 1*) echo 'refused: a Git rule that rewrites addresses is set, remove it first'; false ;; esac
  case "$FOUND" in *1) echo 'refused: a Git remote is named like the address, remove it first'; false ;; esac
  TOP="$(git -C "$DIR" rev-parse --show-toplevel)"
  test "$TOP" = "$DIR"
  BRANCH="$(git -C "$DIR" symbolic-ref --short HEAD)"
  test "$BRANCH" = main
  FIRST="$(git -C "$DIR" log --no-show-signature --max-parents=0 --format=%s HEAD)"
  test "$FIRST" = "chore: start the repository"
  test -f "$DIR/ai/CHANGES-FROM-AK-CORE.md"
  LEFT="$(git -C "$DIR" status --porcelain)"
  test -z "$LEFT"
  REMOTES="$(git -C "$DIR" remote)"
  test -z "$REMOTES"
  CHECKED="$(git -C "$DIR" rev-parse --verify refs/ak-copy/checked)"
  AT="$(git -C "$DIR" rev-parse HEAD)"
  test "$AT" = "$CHECKED"
  if ANSWER="$(gh api --hostname github.com "repos/$R" 2>&1)"; then echo "refused: $R exists already"; false; fi
  case "$ANSWER" in *'(HTTP 404)'*) ;; *) echo "$ANSWER"; false ;; esac
  gh repo create "github.com/$R" --private
  PRIVATE="$(gh api --hostname github.com "repos/$R" --jq .private)"
  test "$PRIVATE" = true
  SEEN="$(gh api --hostname github.com "repos/$R" --jq .visibility)"
  test "$SEEN" = private
  git -C "$DIR" push --no-follow-tags "git@github.com:${R}.git" "${CHECKED}:refs/heads/main"
  git -C "$DIR" remote add origin "git@github.com:${R}.git"
  THERE="$(gh api --hostname github.com "repos/$R/commits/main" --jq .sha)"
  test "$THERE" = "$CHECKED"
  STILL="$(gh api --hostname github.com "repos/$R" --jq .private)"
  test "$STILL" = true
  echo "step 4 complete"
)
```

Expected last line: `step 4 complete`. When it is not, look for `git -C ... push` in the printed commands:

| Where it stopped | What is on GitHub | What you do |
|---|---|---|
| Before `gh repo create` | Nothing | Tell the agent. Nothing was changed |
| After `gh repo create`, before the push ran | An empty repository | Look at its visibility on the web page; if it is public, make it private or delete it there. Tell the agent |
| The push ran, or anything after it | **The project is there** | **Open the web page at once and check that the repository is private.** If it is not, make it private there, then tell the agent |

Do not run the block again: it stops because the repository exists.

Then open a new session in the copy and follow [closing-page.md](closing-page.md).

The blocks were tried with `owner-steps-test.sh` in this folder, in `bash` and in `zsh`, with stand-ins for `ssh` and `gh`. No block has run
against GitHub.
