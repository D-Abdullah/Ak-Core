# Where each kind of file goes

The full layout rules are in `docs/spec/core/part-03-repository-layouts.md`. This page answers one question: where do I put this file?

| File | Place |
|---|---|
| Entry and tool files (`README.md`, `STATUS.md`, `AGENTS.md`, `.gitignore`, …) | Repository root, and nothing else |
| Specification, plan, prompts | `docs/spec/` |
| A change of scope, specification or process | `docs/change-requests/` |
| An architecture decision | `docs/adr/` |
| How to write documents, code and page maps | `docs/standards/` |
| Research, never binding | `docs/research/` |
| Prompts and handovers that started earlier work (history) | `docs/handoffs/` |
| Design system | `design/ak-default/`; edit in `source/`, never in generated files |
| Prompts and schemas that scripts read | `agent-kit/` |
| Live state of the agents | `ai/HANDOFF.md`; open findings in `ai/BACKLOG.md`; task graphs in `ai/waves/`; reviews in `ai/reviews/` |
| History of the pre-stage, nothing new goes there | `ai/prep/` |
| Scripts | `tooling/`, one folder per purpose |
| Everything that only the private project copy gets | `tooling/copy/`; how to make the copy: `docs/copy-guide/README.md` |
| Agent settings, hooks and skills | Source in `tooling/claude/`; `.claude/` is the copy in use. A skill is edited in `tooling/claude/project/skills/`; `node tooling/skills/sync.mjs` then writes `.claude/skills/` (Claude Code) and `.agents/skills/` (Codex) |
| Temporary AI work | `.scratch/` |

## Names and places

1. Look for an existing home first. A new folder needs at least three files or a script that reads it.
2. Names are English, in small letters with hyphens: `price-table.md`. Capital letters only for the entry files of a folder (`README.md`, `HANDOFF.md`) and for numbered records (`CR-047-…`, `ADR-0025-…`).
3. A name says what is in the file, not when or by whom it was made. A date stands in front only for records of one day: `2026-12-25-topic.md`.
4. One fact has one home. Other files link to it.
5. A file that is still changed never lies in a history folder.
6. Generated files say so in their first line and are never edited by hand.
7. A move uses `git mv`, changes every reference in the same commit and adds a line to the table of old and new paths.

## `.scratch/`

- All temporary AI work goes there, in the main checkout: `plans/`, `notes/`, `output/` (screenshots, look sheets, logs). Agents in other worktrees use the same folder by its full path.
- Git ignores it. Nothing in it is a source of truth. An approved plan, a decision or evidence that must last moves to `docs/` or `ai/` through a pull request.
- No secrets in it. Nothing in it is deleted without the owner's yes.
- A backup is not temporary work and does not belong there.
