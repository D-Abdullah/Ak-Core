# Context7 MCP 4.9.20, trial of 2026-12-28

`npm install --ignore-scripts` of the exact version first: `npm audit` 0 vulnerabilities, 117 signatures verified.
Then the server was run as `.mcp.json` runs it, `npx -y @upstash/context7-mcp@4.9.20` with `OTEL_SDK_DISABLED=true`,
without a key, with a cache folder in `.scratch`.

| Call | Result |
|---|---|
| `tools/list` | 2 tools: `resolve-library-id`, `query-docs` |
| `resolve-library-id` "Angular", "listbox with keyboard support" | a list of libraries, first `/angular/components` |
| `query-docs` `/angular/angular`, "Angular Aria listbox selectionMode" | 4556 characters with the source address |

Sends out, to Upstash: the library name and the question, and with each call a session ID, the name and version of the
client (the agent), the version of the server and the transport (seen in a capture of its requests). Put no name of a
project, client or file into a question. The telemetry in its code is OpenTelemetry of the server;
`OTEL_SDK_DISABLED=true` switches that off, and **none of the fields above**.

"Without a key" holds only while `~/.config/context7/mcp-key` (or the same under `XDG_CONFIG_HOME`) does not exist: the
server reads a saved key from there. At the limit for anonymous use it offers a sign-in, which saves one.

**CONFLICT, open:** the project pins 4.9.20 in `.mcp.json`; `tooling/claude/global/mcp.user.json` pins 4.9.14 without
`OTEL_SDK_DISABLED`, and `AK-CORE-CATALOG.md` (line 789, `mcp-context7`) calls that user entry the canonical one.
Proposal: one version and one setting in both. The owner decides at the laptop block (plan task T40).

What we did not have: in this repository, documents of a library without a connector of one account.
