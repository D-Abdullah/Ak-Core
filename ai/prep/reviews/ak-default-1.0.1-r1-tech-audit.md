# Technical audit of AK Default 1.0.1, round 1 (ds-tech-auditor, commit ce60af7)

Condensed from the auditor's report. The auditor's headline says "7 minor and 1 nit"; its own items are 4 minor and 4 nit.
The item list is the source. Paths are relative to `design/ak-default/` unless they start with `ai/`, `tooling/` or `.nvmrc`.

| ID | Severity | Location | Finding | Proposed fix |
|---|---|---|---|---|
| TA-1 | minor | `governance/qa-report.md:629` | K-06 split says 45 minor, 33 nit; the tables count 16+28 = 44 minor, 14+20 = 34 nit (the headline at `k06-m-z.md:54` is off by one) | Write 44 and 34; one-line note in `triage.md` |
| TA-2 | minor | `qa/github-actions.example.yml:4,15`, `.nvmrc`, `foundations/08-locale.md:3`, `source/build.ts:453` | The CI example pins Node 24.16.0, `.nvmrc` pins 24.23.0, and the build writes the Node version into a committed file, so a Node patch update changes the output | Print only the ICU version in `08-locale.md`, or bump the example together with the 24.23.0 rebuild |
| TA-3 | minor | `governance/governance.md:107`, `source/templates/gov.md.tpl:107`, `governance/qa-report.md:626` | "Every WAI-ARIA 1.2 widget role" overstates: `progressbar` and `tabpanel` are left out, and grid cells, rows and separators count only when interactive (`qa/run.ts:154-158`) | Name the exceptions |
| TA-4 | minor | `tooling/validators/ds-qa-round.sh`, `qa/github-actions.example.yml` | No automated step checks `SHA256SUMS` | Run `ds-checksums.sh --check` in the gate and in the CI example |
| TA-5 | nit | `source/checks.ts:362` | The copy gate ignores `aria-description`, `aria-valuetext`, `aria-roledescription`, `aria-placeholder`, `aria-braillelabel` | Add them, with lint cases |
| TA-6 | nit | `source/checks.ts:320` | "Table reserved for 8 PM" is not a hit, because "reserved for" is exempt | Narrow the exemption, with a lint case |
| TA-7 | nit | `platforms/angular/package.json:3`, `platforms/expo/package.json:3` | Nothing ties the platform package versions to `VERSION` | Build check |
| TA-8 | nit | `ai/prep/PROBLEM-REGISTER.md:56` | Says section 4 has 84 rows and 479 are closed; section 4 holds 97 rows and section 5 holds 466 (13 closed rows stay in 4.2) | State "84 open + 13 closed rows kept in 4.2" |

Not checked by the auditor: the full runner on 112 cards, Node 24.23.0, its own id-reference scan, a recomputation of the 125
contrast pairs, screen readers, Arabic wording, the tag signature, the platform kits at runtime.
