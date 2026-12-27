# The review pack

**Purpose:** prepare one independent review and read its result. `review.mjs` does not review, call a model, change code or approve anything. **Does not belong here:** who reviews and what happens with the findings (skill [ak-review](../../.claude/skills/ak-review/SKILL.md)) and how Codex is started ([agents](../agents/README.md)).

| File | Holds |
|---|---|
| `review.mjs` | The tool. Its options and exit codes stand at the top of the file |
| `p21.md` | The orders of the reviewer |
| `standards.md` | The standards that a change is judged against |
| `findings.schema.json` | The form of the answer |

The orders, the standards and the form are read from the base commit, so that a change cannot rewrite the orders of its own reviewer.

## Commands

| Command | What it does |
|---|---|
| `node tooling/review/review.mjs check --name <name> -- <command>` | Runs a check on a clean tree and records its result for this commit |
| `node tooling/review/review.mjs pack --base <ref> --request <file>` | Builds the pack in `.scratch/_tmp/review/`. `--lane high` for high-risk work; `--paths` limits it to a part, which never counts as a pass of the whole change |
| `node tooling/review/review.mjs page <pack folder> <findings.json> [<second>]` | Checks the findings and prints the short page for the owner |
| `node tooling/review/review.mjs verify <pack folder> <findings.json>` | Checks one findings file on its own, for an adapter |
| `node tooling/review/review.mjs outgoing ...` | Used by an adapter before it sends a pack: the orders are the ones of this repository and no key is in the file |

A pack is refused when the tree is not clean, when no check is recorded, when a check failed or belongs to another commit, or when the pack would hold a secret. Then the review does not start.

## The request file

It has these `##` sections and no others, so that the reasoning of the writer cannot travel with the change: **Request**, **Done when**, **Applies**, **How to run**, **Test users and sample data**, **Known gaps**, and optionally **Pictures** (`not needed: <why>`). Each section says something: a single word is refused.

## Tests

```bash
node --test tooling/review/review.test.mjs tooling/review/adapter.test.mjs
```
