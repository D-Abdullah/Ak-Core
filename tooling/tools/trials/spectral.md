# spectral 6.17.1, trial of 2026-12-28

`npm install --ignore-scripts --save-exact @stoplight/spectral-cli@6.17.1`: 241 packages, `npm audit` 0 vulnerabilities,
241 registry signatures verified, no published security notice. `@scarf/scarf` in its tree sends install statistics from a
`postinstall` script; `--ignore-scripts` kept it from running (`SCARF_ANALYTICS=false` is its switch).

**The skeleton API produces no OpenAPI file.** For the trial, `@nestjs/swagger` 12.2.0 was added to a throwaway copy, with
a script that writes the document of the running API modules. It shows what the API would produce without any decorator:
paths and request bodies from the Zod contracts, and no response schema at all.

```
spectral lint openapi.json --ruleset <file with: extends: spectral:oas>
```

Result: exit 0, 0 errors, 18 warnings: missing descriptions, tags not listed, no `servers`.

Read by hand, the file has three real faults, and spectral named none of them: no answer has a schema; the required header
`idempotency-key` of the two stock endpoints is missing; the path parameters `id` are plain strings although the API
refuses anything but a UUID.

Verdict: refused for now. It found nothing that would break a client or a user. Revisit when the API writes a committed
OpenAPI file (`AK-CORE.md` Part 13): rules of our own (every operation has a response schema and an example) are then worth
a new trial. Not tried: a rule of our own, the release binary.
