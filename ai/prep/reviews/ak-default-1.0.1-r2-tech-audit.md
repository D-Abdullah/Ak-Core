# AK Default 1.0.1, review round 2: technical audit (condensed)

Date: 2026-12-20. Auditor: `ds-tech-auditor`, on commit `2439862`. Condensed by the source agent from the message of the orchestrator.
Findings TA-1 to TA-8 of round 1 are closed. Five findings are open: four minor, one nit. Answers: `triage-ak-default-1.0.1-r2-source.md`.

| ID | Severity | Place (in `design/ak-default/`) | Finding |
|---|---|---|---|
| TA2-1 | minor | `governance/migration.md:174` | "A product can upgrade without a code change" contradicts rows below it: Expo startup code (205), `ak-tabs` (203), default texts and ids (201, 202) |
| TA2-2 | minor | `source/components.css:1220` | The phone rule of the frozen grid still uses `[dir="rtl"]` on an ancestor. The shadow of the first cell is on the wrong edge when `dir` is set on the table or on an LTR island. Measured in Chromium at 640 px. Same as R2-P2-CSS-09. No lint prevents such a selector |
| TA2-3 | minor | `governance/migration.md:194` | The row does not say that `useAkTheme().borderWidth.control` is 2 in `hc` and `hc-dark` |
| TA2-4 | nit | `source/components.css:376`, `:805` | Two comments name a `[dir="rtl"]` rule that no longer exists |
| TA2-5 | minor | `governance/migration.md:189` | `:dir()` appears 12 times, once in 1.0.0. A browser without it drops the whole rule. The minimum browser versions are not stated |

## Not checked by the auditor

Firefox, WebKit, devices, screen readers, hydration, the platform kits at run time, Node 24.23.0. The gate script was only read, not run.
