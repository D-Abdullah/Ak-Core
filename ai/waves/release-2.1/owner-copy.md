# Make a private project copy from AK-Core 2.1.0 (owner steps)

Do this after both releases are public ([owner-release.md](owner-release.md)). The copy is made from the published tag `ak-core-v2.1.0`, not from
your working folder. AK-Core is public: **the name of a client never goes into it**, also not into a message to an agent that works here.

You need Node 24, Git and `gh`, signed in. Run everything in the main folder of AK-Core, on an up-to-date `main`, in one terminal. The two steps
below keep the numbers 3 and 4 of the page of 2.0.

## Your two values (type them here, once)

Replace both values, then run the two lines. The folder must be outside AK-Core, and new or empty. The repository must not exist yet.

```bash
AK_COPY_DIR="$HOME/projects/FILL-FOLDER"
AK_COPY_REPO="FILL-ACCOUNT/FILL-NAME"
```

The printed lines hold your two values: replace them before you paste anything into a session of AK-Core. Never copy a sign-in code.

## 3. Make the copy, check it, give it its own history

The script clones the published tag into a new temporary folder, checks that your key signed it, runs the copy tool and its check from there,
and makes the first two commits of the new project. Then it compares every committed file with the file that was checked, byte for byte: if a
Git filter, a line-ending setting or an ignore rule of your computer changed or left out a file, it refuses. It refuses to start while
`core.hooksPath` is set, so that no hook of yours runs on these commits.

```bash
(
  set -eu
  bash ai/waves/release-2.1/copy.sh "${AK_COPY_DIR}"
)
```

Expected last line: `copy complete`. The check must have printed `"findings":0`. If the script stops after the copy was written, delete nothing:
tell the agent.

## 4. Create the private repository on GitHub and push

Run block 4 of [the page of 2.0](../release-2.0/owner-copy.md), unchanged, right after block 3 and with the same two values. It pushes exactly the
commit that block 3 kept as `refs/ak-copy/checked`. Its table says what to do when it stops.
