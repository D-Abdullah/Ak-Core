# gitleaks 8.30.1, trial of 2026-12-28

Source: <https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1>; `sha256sum -c` of the published checksum file: OK.

Commands, at the root of the repository (branch `agent/claude/ak-core-2.1-T22` at `105ac22b`):

```
gitleaks git . --log-opts=--all --redact=100 --no-banner --report-format json --report-path <file>
node tooling/validators/scan-secrets.mjs
```

| Tool | Read | Result |
|---|---|---|
| gitleaks | 1366 commits of all refs, 49.69 MB, 1.8 s | exit 1, 3 findings |
| `scan-secrets.mjs` | 3530 files of the working tree | exit 0, 0 findings, 3 known fakes |

The 3 findings: rule `generic-api-key`, `ai/prep/evidence/ds-1.0.1/negative-tests/lint-cases.ts` line 169, in 3 commits.
The redacted match is the second argument of a lint test helper (`tsKeyProblem`), so it is read as a false positive: a
test value, not a credential. No allow list was added.

What we did not have: a scan of every commit of every branch. Our script reads the working tree, and history only for a
range that is named (`--commits <base>`).

Guide read: <https://github.com/gitleaks/gitleaks/blob/master/README.md> (2026-12-28).
