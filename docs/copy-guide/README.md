# Make the project copy

The copy is a new, private project that holds everything it needs: after these steps nobody has to open AK-Core again. It takes no Git history of AK-Core with it.

A project that was made from 2.0.0 is brought to 2.1 with [the update steps](../../tooling/copy/UPDATE-2.1.md).

## Before you start

- Node 24, Git, Bash, `jq` and `patch`.
- A clean checkout of AK-Core at the version you want. Uncommitted or untracked files stop the tool.
- A folder outside AK-Core, for example `../first-project`: a new one, or one that [already holds files](#a-folder-that-already-holds-files).

## Make it and check it

Run both from the root of AK-Core.

```bash
node tooling/copy/make-copy.mjs ../first-project
node tooling/copy/check-copy.mjs ../first-project
```

The first command writes the files and records the AK-Core commit in `ai/CHANGES-FROM-AK-CORE.md`. It never pushes, creates no remote and installs nothing. The second compares every file with AK-Core and must end with `"findings":0`. Run it before you change anything in the copy, and with AK-Core still at the same commit.

To try the whole path first, run `node tooling/copy/rehearse.mjs <another empty folder>`. It refuses a folder that holds anything, because it commits and discards files there. It also builds the design system and runs the checks and tests that need no application packages.

## A folder that already holds files

The folder may be a repository with its own history and papers. The tool first compares every path that it would write with what is there. A clash is a file or folder in the way, a name that differs only in upper or lower case, a symbolic link on the way, or a folder on the way that is a repository of its own. With one clash or more it lists them all and writes nothing. Without a clash it copies, changes no file that was there and runs no Git command in the folder. A link above the folder is allowed: the first line then names the real folder that is written to.

- Rename or move what is listed, run again, then bring your own content into the files of the copy. A `.gitignore` or `.gitattributes` of yours is a clash too: move it aside and add its lines to the new file before your next `git add`.
- Check with `node tooling/copy/check-copy.mjs <folder> --own-files`. It checks the files of the copy only. A `warning` names a file of the copy that an ignore file of yours keeps out of a commit: change that rule, or add the file with `git add -f`.
- After a write error the run removes the files that it wrote, but leaves and names each one that was changed or replaced since.
- A run that was stopped leaves `COPY-NOT-FINISHED.txt`. It lists the paths that the run planned to write, not what it wrote: a file there that you made or changed since is yours. Make a copy in a new, empty folder and compare before you delete anything. Then delete the files of the run and the list, and run again.
- Skip the two `git init` lines of [the first commit](#first-commit). Read `git status` before you add, so that only what you mean is committed.

## Prove that the copy works

The two checks above compare files. They do not show that somebody who knows only the copy can work in it. Before a
version of the copy is trusted, try it with fresh agents. Each one gets the copy and its task, and nothing about AK-Core.

| Try | Task | It passes when |
| --- | --- | --- |
| A page | Build one new page on sample data | It works in Arabic and English at 320, 390 and 1280 px: no sideways scroll, no script error, and the empty, refused and no-match cases show |
| Two documents | Write two documents, for example a BRS and an ADR | The agent asked for nothing that the copy should say, and the document check reports nothing |
| Ten questions | Answer ten questions that a new person would ask | All ten are right, with at most three files opened for each |
| Guards and faults | Take a guard out of the settings, add a migration that drops a column, send many buyers for the last item | The copy check refuses the first, the migration guard the second, and the item is sold once in every round |

What an agent did not find is written into the copy's pages. Then a second fresh agent asks the missed questions again.

## First commit

In the new folder:

```bash
git init -b main
git commit --allow-empty -m "chore: start the repository"
git add -A
git commit -m "chore: copy the foundation from AK-Core"
```

## Make the design system the project's own

The build still refuses the words that AK-Core refuses, until the project says otherwise. All paths are below `design/ak-default/`.

1. `source/project-settings.json`:

| Key | Write |
| --- | --- |
| `project` | The name of the project. Only `AK-Core` is held to the full word lists. |
| `productName` | The name of the design system in the titles of generated files. |
| `currency` | The ISO 4217 code of the money in the samples. |
| `locales` | `arabic`, `english` and the `table` of the locale reference. |
| `bannedWords` | The brand, payment and phrasing words that no page may show. |
| `domainWords` | Your own lists plus a `reason`, or `{ "off": "the reason" }`. A reason has 15 characters or more. With lists, `english` and `arabicNouns` hold at least one word each. |
| `pendingReleaseStatus` | Leave it as it is. It is the status text of a version that still waits for approval, so it has to say "pending" and must not say "approved"; the build stops otherwise and names this rule. Only while a version waits does the build ask `RELEASE_STATUS` in `source/tokens/release.ts` to be equal to it: for an approved version that line says `APPROVED` and stays different. |

2. `source/templates/content.md.tpl` holds the glossary. The last column of a row is the word that the build refuses: put `—` there when your interface needs that word (for example `Approved` or `Pending`).
3. `source/copy-exceptions.json` lists the allowed uses of refused words. Keep it in step with the glossary: the build fails on an entry that matches nothing.
4. Brand: add your theme as [the brand layer](../../design/ak-default/foundations/01-brand-layer.md) describes. Components and token names stay as they are.
5. Build, update the checksum list, and commit:

```bash
(cd design/ak-default/qa && npm ci && npm run build && npm run typecheck)
git add -A
bash tooling/validators/ds-checksums.sh
git add -A
git commit -m "chore(design): set the facts of the project"
```

The negative tests of the design system (`npm run negative`) put faults in and expect the gates to refuse them. Fifteen of them test the words of AK-Core: once `project` holds your own name they are left out, and the first line of the output lists them.

## The first day

Follow the list "First day" in the `README.md` of the new project ([its source](../../tooling/copy/edition/files/README.md.tpl)). It covers the private repository, the push hook, the guards and the first questions.

When you add your own files with Arabic text (requirements, sample data), name them in `tooling/validators/check-language.allow.json`, or the language check refuses them.
