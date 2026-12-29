# `tooling/`: scripts and canonical agent configuration

| | |
|---|---|
| Purpose | Set up the agents, reach Codex, keep parallel work safe and check the repository |
| Owner | The Orchestrator maintains; the owner runs everything that changes a home folder |

| Path | Content |
|---|---|
| [agents/](agents/README.md) | The only way to reach Codex: review and task adapters, self-test, unattended launcher (locked) |
| [claude/](claude/README.md), [codex/](codex/README.md) | Canonical configuration of the two agents |
| `copy/` | What only the private project copy gets: application skeleton, document tree, scripts, rules, debug kit. [How to make a copy](../docs/copy-guide/README.md) |
| [evals/](evals/README.md) | Evaluation set for the way of working (a run costs model usage) |
| [global-settings/](global-settings/README.md) | Changes to the owner's global settings, one part at a time, with undo |
| [review/](review/README.md) | `review.mjs`: builds one review pack and checks the findings, with its prompt, standards and schema |
| `skills/` | Scripts over the skills: `sync.mjs` writes the copies in `.claude/skills/` and `.agents/skills/` from [claude/project/skills/](claude/project/skills/), `coverage.mjs` compares them with the catalog, `catalog.mjs` writes the catalog tables, `routing.mjs` checks the table "Tool routing" |
| [tools/](tools/README.md) | The outside tools that were tried: verdict, pinned version, licence and how to start each one |
| `update-copy/` | `update-copy.mjs` brings a project that was copied from AK-Core to a newer version. [Steps for 2.1](copy/UPDATE-2.1.md) |
| [session/](session/README.md) | Hooks for long sessions: context meter, quick stop check, run log, and the rule from a mistake to a guard |
| [waves/](waves/README.md) | Checks of the task graph, of file ownership and of test runs |
| [validators/](validators/README.md) | Checks of the repository, the agent setup and the design system |
| [tests/](tests/README.md) | Tests of the setup scripts |
| [lib/](lib/README.md) | Code shared by the setup scripts |
| `install-`, `update-`, `undo-`, `backup-agent-setup.sh`, `agent-setup.inventory` | Setup of the agents in a home folder, and the list of files it places |

## Run

The checks before a pull request, then the tests of the Node scripts. Each script explains its options in its first lines.

```sh
node tooling/validators/check-references.mjs
node tooling/validators/scan-secrets.mjs
node tooling/validators/check-language.mjs
node tooling/validators/check-root.mjs
node --test 'tooling/validators/tests/*.test.mjs'
node --test 'tooling/{waves,review,session}/*.test.mjs' 'tooling/{evals,global-settings}/*.test.mjs'
```

**Belongs here:** tools for building AK-Core. **Does not belong here:** product code (later under libs/ and apps/), test
output (it goes below `.scratch/`), secrets.
