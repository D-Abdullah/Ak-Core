# Context7 MCP 4.9.20, trial of 2026-12-28

`npm install --ignore-scripts` of the exact version first: `npm audit` 0 vulnerabilities, 117 signatures verified.
Then the server was run as `.mcp.json` runs it, `npx -y @upstash/context7-mcp@4.9.20` with `OTEL_SDK_DISABLED=true`,
without a key, with a cache folder in `.scratch`.

| Call | Result |
|---|---|
| `tools/list` | 2 tools: `resolve-library-id`, `query-docs` |
| `resolve-library-id` "Angular", "listbox with keyboard support" | a list of libraries, first `/angular/components` |
| `query-docs` `/angular/angular`, "Angular Aria listbox selectionMode" | 4556 characters with the source address |

Sends out: the library name and the question, to Upstash. Put no name of a project, client or file into them.
The telemetry in its code is OpenTelemetry of the server; `OTEL_SDK_DISABLED=true` switches it off.

What we did not have: in this repository, documents of a library without a connector of one account.
