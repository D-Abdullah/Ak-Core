# platform-governance-review

For a project that was copied from AK-Core: what it took, what it changed, whether the guards still stand. It reports; it changes no guard. Taking a newer AK-Core is `ak-sync`, which only the owner starts.

## 1. What was taken

`ai/CHANGES-FROM-AK-CORE.md` names the AK-Core commit, version and date. The copy tool keeps no list of its files (only the hashes of the skills, `tooling/skills/sync-state.json`), so the record of what came is the commit that brought the copy in: the application (`apps/`, `libs/`, `infra/`), the configuration at the root, the tools, the guards, the standards and the design system.

## 2. What was changed

Find that commit through the file that the copy brought, and check that it holds the whole copy:

```bash
git log --diff-filter=A --reverse --format='%h %s' -- ai/CHANGES-FROM-AK-CORE.md    # the first line
git show --name-only --diff-filter=A --format= <that commit> -- AGENTS.md package.json .claude/settings.json design/ak-default/README.md apps/README.md libs/domain/README.md infra/docker/compose.local.yml
```

The second command must name all seven. **No such commit** (history rewritten or started later): the comparison is not possible. **Fewer than seven** (the copy came in several commits): it is not complete. Say which of the two, and do not report "no change". Then ask the owner for a fresh copy of the named AK-Core commit, made by someone who has AK-Core, into an empty folder, and compare it with the project: `git diff --no-index --stat <fresh copy>/<folder> <folder>`, folder by folder (never the whole project: `node_modules/` and private files).

With a commit that holds the whole copy, list every file of it that was changed, removed or renamed since, wherever it is:

```bash
git diff --name-status --diff-filter=MDRT <that commit> HEAD
git status --short          # changes that are not committed yet
```

Pages that the project fills are its own work, not changes of copied parts: `README.md`, `STATUS.md`, `LICENSE`, `ai/HANDOFF.md`, the indexes and documents under `docs/` apart from `docs/standards/`, and `private/`. Each other changed part has one line in the list, with why. A change without a line is a finding; so is a line whose change is gone. If that commit already holds changes, say that the comparison starts too late: nothing here proves what was changed before it.

## 3. Do the guards stand

| Check | Command | Good |
|---|---|---|
| Guard tests | `bash .claude/hooks/tests/test-hooks.sh` | 0 failed (needs `jq`) |
| Push hook on in this clone | `git config --get core.hooksPath` | `.githooks` |
| Guards, settings, tests | `git diff <that commit> HEAD -- .claude/settings.json .claude/hooks .githooks` | each change known to the owner |
| Validators | `node tooling/validators/scan-secrets.mjs`, `check-references.mjs`, `check-language.mjs` | exit 0 |

A deny rule removed, a test deleted or weakened, a longer allow list of the language or secret check: report each with who and when (`git log -p` on that file). Passing tests after a deleted test prove nothing: read the diff. The guards check patterns and are no sandbox, and a hook can be skipped; say so rather than "protected".
