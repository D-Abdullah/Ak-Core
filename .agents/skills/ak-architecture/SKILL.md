---
name: ak-architecture
description: Decides how the system is built and keeps the borders between its parts enforced by lint - a decision record with real options, the TRD, modules, libraries and their Nx tags. Use for "which architecture", "should we split this into services", "record this decision", "write an ADR", "write the TRD", "add a library", "this module must not import that one", "the border test fails", "draw the architecture", "how do we replace the old system". The same requests in Arabic count. Not for keeping documents true after a change (ak-docs), not for tables and migrations (ak-database), not for planning the work (ak-plan), and not for comparing products or vendors (ak-research).
---
# ak-architecture: decide, write it down, let a machine hold the border

**The simple answer is the default:** one repository, one API, one worker, one PostgreSQL database, modules inside (`libs/domain/<name>`). No new service, event, layer or store without a requirement that the simple answer cannot meet. Say so when that is the answer.

Read what exists first: `docs/06-architecture/adr/README.md` (what is already decided), `eslint.config.mjs` (who may use whom), `libs/domain/ping` (the pattern).

## ak-decision

1. **Is it a record at all?** The closed list is section 2 of `docs/standards/06-adr.md`: a new running dependency, store or outside service, sign-in or tenancy, a broken API or event, a new dependency between modules, a broken rule. None of them and the owner did not ask: decide, and say it in the pull request.
2. `node scripts/docs/new.mjs adr "<the decision as a sentence>"`, then fill it:
   - **Context:** the problem and its limits, in five sentences.
   - **What matters most:** drivers with requirement IDs and weights, sum 100. No ID yet: write the reason, never invent an ID.
   - **Options:** at least two that could win, and "do nothing" when possible.
   - **Decision; consequences** (at least one bad, and the cost of undoing it); **guard** (the lint line or test that fails when it is broken, or "none" with the reason); **look again** (a date or an event that somebody will notice).
3. Status stays `proposed`. Only the owner accepts. An accepted record is replaced by a new one; what may then change in the old one: `ak-docs`, [adr-maintenance](../ak-docs/references/adr-maintenance.md).
4. Ask the owner one numbered question, recommendation first. When the choice cannot be undone in a day, do not build on it before the answer.

## ak-docs-trd

`node scripts/docs/new.mjs document trd` writes `docs/05-technical/TRD.md`; structure, IDs and closing checks are `docs/standards/05-trd.md`. What goes wrong here:

- Versions come from the `package.json` files, the Dockerfile and the compose file, exact, with the date read. Never "latest", never from memory.
- A module row names a folder under `libs/domain` that exists, or says `PLANNED`.
- A copy has checks on GitHub that have not run there yet, and no deploy job and no production setup. Write these as open, not as existing.
- A choice without a way back links its ADR. A requirement without a module or a test stays listed as open.

## What a green lint does not prove

The border check is silent in these cases, all tried: a module imports another module; a `type:` or `platform:` tag is missing; a library stands outside the folders of `pnpm-workspace.yaml`; a disable comment in the web page; a dependency that is not declared (the type check fails instead). What to do for each: [dependency-boundary-enforcement](references/dependency-boundary-enforcement.md). After a change of borders, plant one wrong import and see it refused.

## The other subjects: open only the one you need

| Need | File |
|---|---|
| Write or check a record, score the options | [adr-authoring](references/adr-authoring.md) |
| Find real options before choosing | [architecture-options-analysis](references/architecture-options-analysis.md) |
| Choose a tool or product we do not have | [stack-agnostic-technology-selection](references/stack-agnostic-technology-selection.md) |
| The TRD from the requirements | [trd-authoring](references/trd-authoring.md) |
| Diagrams and the architecture document | [c4-architecture-modeling](references/c4-architecture-modeling.md) |
| Where a new piece of work belongs | [modular-monolith-design](references/modular-monolith-design.md) |
| Contexts, words, who owns a table | [domain-driven-design](references/domain-driven-design.md) |
| An outside service behind an interface | [hexagonal-architecture](references/hexagonal-architecture.md) |
| One part tells another what happened | [event-driven-architecture](references/event-driven-architecture.md) |
| Add a library, see what depends on what | [monorepo-architecture](references/monorepo-architecture.md) |
| Forbid an import, a failing border test | [dependency-boundary-enforcement](references/dependency-boundary-enforcement.md) |
| Is the structure still right | [architecture-evolution-review](references/architecture-evolution-review.md) |
| Replace an old system | [legacy-system-modernization](references/legacy-system-modernization.md) |

## Checks and what comes next

- After a change of borders, libraries or tags: `pnpm lint`, `pnpm typecheck`, `node scripts/app/border-test.mjs`. Before the pull request: `docker compose run --rm --build tools`.
- Tables and migrations: `ak-database`. Contracts: `ak-api`. The module itself: `ak-backend`. The work in steps: `ak-plan`. Documents that stay true after the change: `ak-docs`. Review: `ak-review`.
