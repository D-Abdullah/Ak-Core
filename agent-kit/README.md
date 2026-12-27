# `agent-kit/`: files that scripts send to agents

| | |
|---|---|
| Purpose | Prompts and schemas that a script reads and hands to an agent |
| Owner | The Orchestrator. The source of the rules is the specification (`AK-CORE.md` 3.1) |

| Path | Content |
|---|---|
| [prompts/](prompts/README.md) | `21-INDEPENDENT-REVIEW.md` (generated, never edited) and `ds-audit-ak-default.md` (written by hand) |
| [schemas/](schemas/README.md) | `review-findings.schema.json`, the result of a review without a review pack |

Skills, catalogs, templates, markets and evals of `AK-CORE.md` 3.1 are `PLANNED` here (stages AK2 to AK8). The evaluation
set of the way of working already exists in [`tooling/evals/`](../tooling/evals/README.md).

## Run

After a change of `docs/spec/AK-Core-Master-Prompt.md`, generate the review prompt again. It overwrites the file in
`prompts/`:

```sh
tooling/agents/build-prompts.sh
```

**Does not belong here:** gate definitions (later under governance/), scripts (`tooling/`), the design system (`design/`).
