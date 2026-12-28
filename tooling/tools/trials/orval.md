# orval 8.56.0, trial of 2026-12-28

`npm install --ignore-scripts --save-exact orval@8.56.0`: 90 packages, `npm audit` 0 vulnerabilities, 90 registry
signatures verified. 8.56.0 was two days old: it is the first release that fixes a notice of 2026-12-26, so an older one
was not taken. 8.57.0 (one day old) was left out.

**The repository published 39 security notices between July and December 2026 (44 in all)**, many of them critical: text of an OpenAPI
file became code in the generated client or ran at import.

```
orval --config <file: input v-base.json, client 'angular', mode 'split'>
```

The input is the file of the [oasdiff](oasdiff.md) trial. It wrote an Angular `HttpClient` service and one type for each
body. Set against what the skeleton shares today (`@app/contracts-ping`):

| | Contract of the skeleton | Generated |
|---|---|---|
| Answer of a new ping | `Ping`, with a branded ID, inferred from a Zod schema | `PingControllerCreate201`, a second type with `id: string` |
| Fields | from the one schema | only what the OpenAPI file holds; nothing for answers in the file the API would produce today |
| Check of the answer at run time | `api.ts` parses it with the schema | none in this client |

Verdict: refused. A second source of truth for types, from a file that is itself generated from the Zod contracts. The
contracts are already imported by the page. Revisit for a client that cannot import them (another language or another
repository). Not tried: the Zod and MSW outputs; a type check of the generated service. No telemetry was found in its code.
