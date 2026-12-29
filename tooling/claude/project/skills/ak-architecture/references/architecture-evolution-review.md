# architecture-evolution-review

At a milestone, or when a change keeps touching many modules. Read-only: findings, then the owner decides.

1. **Fit:** `pnpm exec nx show projects`. Does each project appear in the architecture document, and each box of the document in the code?
2. **Borders:** each project has a `type:` and a `platform:` tag; no source folder under `libs/` stands outside the globs of `pnpm-workspace.yaml`.
3. Who imports whom, against the "may call" column: read the `dependencies` of each `package.json`.
4. Each accepted record: does its guard still run, and has its "look again" event happened?
5. **Complexity:** `git log` of the last weeks. Folders that always change together point at a border in the wrong place; a layer or an event with one caller may be removable.
6. **Debt:** the known shortcuts in the TRD and their end dates.
7. **Limits:** measured time, size and errors against the quality goals of the TRD. No measurement is a finding, not a pass.

For each finding: what was seen (file, command), what it costs if left, the smallest repair. A new shape needs a record; no rewrite without one.
