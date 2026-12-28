# Chrome DevTools MCP 1.17.0, trial of 2026-12-28

Installed with `npm install --prefix .scratch/tools/chrome-devtools-mcp-1.17.0 --ignore-scripts chrome-devtools-mcp@1.17.0`.

The page: a copy of the skeleton, installed with its frozen lock file, built with `pnpm build`, the folder
`apps/web/dist/web/browser` served on `127.0.0.1`. The API did not run, and fonts and icons were not copied into the
served folder (the Dockerfile of the skeleton does that), so the page showed its error state.

Command of the server, driven over stdio by a small client:

```
CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1 node .../chrome-devtools-mcp/out/Default/gen/src/bin/chrome-devtools-mcp.js \
  --headless --userDataDir=<folder in .scratch> --no-usage-statistics --no-performance-crux
```

| Call (each needs `pageId`) | Result |
|---|---|
| `navigate_page` | loaded, Arabic title |
| `list_console_messages` | 1 error message, 8 times: 404 |
| `list_network_requests` | 11 requests, 8 of them 404 (6 fonts, the icon sprite, `/api/v1/pings`) |
| `performance_start_trace` | LCP 73 ms (TTFB 2 ms, render delay 71 ms), CLS 0.00, no field data, insights listed |
| `take_snapshot` | tree of the page with roles and names |

38 tools are offered. The form `npx -y chrome-devtools-mcp@1.17.0 ... --isolated` of the table was not run.

What we did not have: a performance trace with named insights, and heap snapshots. Console, requests and the page tree
we have with the Playwright MCP. It is not added to `.mcp.json`: 38 more tools in every session for an occasional task.

Guide read: <https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/configuration.md> (2026-12-28).
