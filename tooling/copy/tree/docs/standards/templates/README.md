# Templates

One template for each kind. The commands (`node scripts/docs/new.mjs`) fill them in; do not copy them by hand and leave no empty document behind. Each document follows its standard in `docs/standards/`.

- **Template and standard:** the template decides the headings, the standard decides what stands under them. Where a template has fewer headings than its standard, the line "From the standard" names the sections that belong there. The samples keep the numbers of the standard.
- **An open question** (`OQ-NN`) has an owner and a due point: a date, or the approval that waits for it when no date is known. Never invent a date.
- **A sample or a trial document** goes to the same folder as the real one, has "(sample)" in its title, stays `draft` and is never approved. The real document replaces it.

| Kind | Template | Sample |
|---|---|---|
| client file | [client-file.md](client-file.md) | with the standard |
| BRS | [brs.md](brs.md) | with the standard |
| PRD | [prd.md](prd.md) | with the standard |
| SRS | [srs.md](srs.md) | with the standard |
| TRD | [trd.md](trd.md) | with the standard |
| system design | [system-design.md](system-design.md) | with the standard |
| architecture | [architecture.md](architecture.md) | with the standard |
| data model | [data-model.md](data-model.md) | [sample](samples/data-model.sample.md) |
| API guide | [api.md](api.md) | [sample](samples/api.sample.md) |
| page map | [page-map.md](page-map.md) | with the standard |
| implementation plan | [plan.md](plan.md) | with the standard |
| ADR | [adr.md](adr.md) | with the standard |
| runbook | [runbook.md](runbook.md) | [sample](samples/runbook.sample.md) |
| problem | [problem.md](problem.md) | [sample](samples/problem.sample.md) |
| lessons | [lessons.md](lessons.md) | [sample](samples/lessons.sample.md) |
| round, phase, task | [task.md](task.md) | [sample](samples/plan-items.sample.md) |
| feature | [feature.md](feature.md) | [sample](samples/plan-items.sample.md) |
| module | [module.md](module.md) | none |
| page | [page.md](page.md) | none |

Also: [round.md](round.md), [phase.md](phase.md) and the test stub `page-test.ts`. The command `module` makes the module's `README.md` from `module.md` and adds its line to the index, nothing more: no command writes the layer pages [domain](layer-domain.md), [application](layer-application.md), [infrastructure](layer-infrastructure.md) and [interface](layer-interface.md), or `module-test.ts`.
