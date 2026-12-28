# Make a private project copy from AK-Core 2.1.0 (owner steps)

Do this after both releases are public ([owner-release.md](owner-release.md)). The copy is made from the published tag `ak-core-v2.1.0`, not from
your working folder. AK-Core is public: **the name of a client never goes into it**, also not into a message to an agent that works here.

You need Node 24, Git and `gh`, signed in. Run everything in the main folder of AK-Core, in one terminal. The two steps below keep the numbers 3
and 4 of the page of 2.0.

## Your two values (type them here, once)

Replace both values, then run the two lines. The folder must be outside AK-Core, and new or empty. The repository must not exist yet.

```bash
AK_COPY_DIR="$HOME/projects/FILL-FOLDER"
AK_COPY_REPO="FILL-ACCOUNT/FILL-NAME"
```

The printed lines hold your two values: replace them before you paste anything into a session of AK-Core. Never copy a sign-in code.

## 3. Make the copy, check it, give it its own history

The block first checks that the published tag is named `ak-core-v2.1.0` and that your key signed it. Only then does it take the script out of
that tag, so that what runs does not depend on your working folder. The script clones the tag into a new temporary folder, checks the signature
again and that the script is the one of the tag, runs the copy tool and its check from there, and makes the first two commits of the new project. Then it compares every committed file with the file that was checked, byte for byte: if a Git
filter, a line-ending setting or an ignore rule of your computer changed or left out a file, it refuses. It refuses to start while
`core.hooksPath` is set, so that no hook of yours runs on these commits.

The copy is built in a folder of its own beside yours and moved to your folder only when all of this is done. After a stop your folder is as it
was, and the same block can run again.

```bash
(
  set -eu
  export GIT_NO_REPLACE_OBJECTS=1
  names="$(git config --list --name-only)"
  if printf '%s\n' "$names" | grep -qiE '\.(push)?insteadof$'; then echo 'REFUSED: a Git rule that rewrites addresses is set, remove it first' >&2; exit 1; fi
  if printf '%s\n' "$names" | grep -qF 'remote.git@github.com:D-Abdullah/Ak-Core.git.'; then echo 'REFUSED: a Git remote is named like the address, remove it first' >&2; exit 1; fi
  git fetch --quiet --no-tags git@github.com:D-Abdullah/Ak-Core.git refs/tags/ak-core-v2.1.0
  O="$(git rev-parse --verify FETCH_HEAD)"
  S="$(mktemp -d)"
  git cat-file tag "$O" > "$S/tag"
  if [ "$(awk 'NR == 3' "$S/tag")" != 'tag ak-core-v2.1.0' ]; then echo 'REFUSED: what GitHub gave is not the tag ak-core-v2.1.0' >&2; exit 1; fi
  awk '/^-----BEGIN SSH SIGNATURE-----$/ { exit } { print }' "$S/tag" > "$S/payload"
  awk '/^-----BEGIN SSH SIGNATURE-----$/ { on = 1 } on' "$S/tag" > "$S/signature"
  printf 'owner %s\n' "$(cut -d ' ' -f 1,2 "$HOME/.ssh/id_rsa.pub")" > "$S/signers"
  if ! ssh-keygen -Y verify -f "$S/signers" -I owner -n git -s "$S/signature" < "$S/payload" > /dev/null 2>&1; then echo 'REFUSED: the tag ak-core-v2.1.0 is not signed with your key' >&2; exit 1; fi
  git show "${O}:ai/waves/release-2.1/copy.sh" > "$S/copy.sh"
  git show "${O}:ai/waves/release-2.1/names.sh" > "$S/names.sh"
  bash "$S/copy.sh" "${AK_COPY_DIR}"
)
```

Expected last line: `copy complete`. The check must have printed `"findings":0`; a finding stops the script. If it stops, tell the agent the last
lines. The unfinished copy that it names is yours to remove.

## 4. Create the private repository on GitHub and push

Run block 4 of [the page of 2.0](../release-2.0/owner-copy.md), unchanged, right after block 3 and with the same two values. It pushes exactly the
commit that block 3 kept as `refs/ak-copy/checked`. Its table says what to do when it stops.
