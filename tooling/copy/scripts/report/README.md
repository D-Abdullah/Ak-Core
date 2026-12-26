# Report commands

Run them from the project root with Node 24. Every command that writes takes `--preview`, which writes nothing, and `--help`. None sends anything, and none writes a BRS, PRD, SRS or TRD.

| Command | Reads | Writes | When |
|---|---|---|---|
| `progress.mjs` | task heads, features, the owner table of `STATUS.md`, `docs/13-operations/LESSONS.md` | nothing | to see where the work stands and what waits for you |
| `reviewed.mjs F001 <findings.json> [<second>]` | review pack and findings, code of the feature | `review.json` and `reviewed:` in the feature folder, plan pages, client report | after a review, on the joined branch |
| `state.mjs looked\|sent\|approved F001 [--date]` | feature | a dated line in the head of the feature README, plan pages | only after the owner said so |
| `client.mjs` | feature pages, task heads | `docs/01-client/REPORT-<language>.md` | by hand; a passed review does it too |
| `client.mjs check`, `take-out F001`, `put-back F001` | the same | the report (`check` writes nothing) | before sending |
| `client.mjs sent <date>` | the report | a copy in `docs/14-releases/reports/<date>/`, `sent:` lines | after you sent it |
| `notes.mjs add\|confirm\|list` | client notes, requirements | `CLIENT-NOTES.md`, `NEW-WISHES.md`, a task for a confirmed fault | when the client answers |
| `documents.mjs --base <ref>` | changed files, documents | nothing; exit 1 while a document is old | before the work is called finished |
| `earlier.mjs <file.md\|.csv>` | older lists, with their own IDs | nothing | to take over earlier documents; save `.xlsx` as CSV first |

**Set in `MASTER-PLAN.md`:** `languages: ar, en` for the report, or `client: none` for a project that ends with the owner's look.

**What the client reads** comes from the feature README:

```markdown
## For the client
link: https://test.example.org/shelf
picture: shelf.png

### en
name: Reserve a tool
sentence: A member can now reserve a tool.
need: Send us the list of tools.
1. Open the shelf page.
```

Give one `###` block for each language. The picture lies in the feature folder and holds no real personal data. A feature with a missing part is left out and named to you. Text outside the marked parts of a report is yours; a part you changed is left as it is and gets no later updates.

Only these lines are taken: `link`, `picture`, and one `###` block for each language of the project. Any other line or heading leaves the feature out and is named.

The check for internal words knows common tool names, plan codes and file paths. It does not recognise every tool, cost or internal remark: read the report before you send it.

`client.mjs check` exits 1 when the report on disk is out of date. If a command is stopped on the way, run it again. A passed review counts only for files its reviewer saw, or that an earlier pass saw unchanged, and a later failed review of the same code wins.
