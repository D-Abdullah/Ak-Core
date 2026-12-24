# Where each kind of file goes

The full layout rules are in `docs/spec/core/part-03-repository-layouts.md`. This page answers one question: where do I put this file?

| File | Place |
|---|---|
| Entry and tool files (`README.md`, `STATUS.md`, `AGENTS.md`, `.gitignore`, …) | Repository root, and nothing else |
| Specification, plan, prompts | `docs/spec/` |
| A change of scope, specification or process | `docs/change-requests/` |
| An architecture decision | `docs/adr/` |
| How to write documents and page maps | `docs/standards/` |
| Design system | `design/ak-default/`; edit in `source/`, never in generated files |
| Prompts and schemas that scripts read | `agent-kit/` |
| Live state of the agents | `ai/HANDOFF.md`; task graphs in `ai/waves/`; reviews in `ai/reviews/` |
| Scripts | `tooling/` |
| Temporary AI work | `.scratch/` |

## `.scratch/`

- All temporary AI work goes there, in the main checkout: `plans/`, `notes/`, `output/` (screenshots, look sheets, logs). Agents in other worktrees use the same folder by its full path.
- Git ignores it. Nothing in it is a source of truth. An approved plan, a decision or evidence that must last moves to `docs/` or `ai/` through a pull request.
- No secrets in it. Nothing in it is deleted without the owner's yes.
- A backup is not temporary work and does not belong there.
