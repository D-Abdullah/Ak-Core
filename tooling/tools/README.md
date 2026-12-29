# Tools tried and pinned

A tool is here when it was run on a real task inside AK-Core. `pinned` means: use this exact version for this purpose.
It is a proposal of the plan task T22, not an approval of the owner. Each tool has a trial record in [`trials/`](trials/).

`npx -y <package>@<exact version>`, as used for Context7, Playwright and Chrome DevTools, pins that package only: each new
install resolves its dependencies again, so the tree that was audited here is not promised for later.

No binary is committed. Downloads live in `.scratch/tools/<tool>-<version>/` (ignored by Git), so removing a tool means
deleting that folder. Nothing was installed on the laptop. `<tools>` below is `.scratch/tools`.

| Tool | Version | Checksum of what was downloaded | Licence | What for | Command | Sends out | Remove | Verdict | Date |
|---|---|---|---|---|---|---|---|---|---|
| [gitleaks](trials/gitleaks.md) | 8.30.1 | sha256 `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb` (linux x64 archive) | MIT | Secrets in the whole Git history | `<tools>/gitleaks-8.30.1/gitleaks git . --log-opts=--all --redact=100 --no-banner` | No telemetry is documented; traffic was not captured | Delete the folder | pinned | 2026-12-28 |
| [Chrome DevTools MCP](trials/chrome-devtools-mcp.md) | 1.17.0 | sha512 `ak40ip3Q5hp9U45Dta4nKM1rmG1PhKO66JoQvR1jCdfqK8m/HWPxEhXC9LZT4VVenAUkNjkfnYCjrisX53rHPg==` | BSD-3-Clause | Performance traces, console and network of a running page | `npx -y chrome-devtools-mcp@1.17.0 --headless --isolated --no-usage-statistics --no-performance-crux` | Usage statistics to Google and page URLs to CrUX unless the two `--no-` flags are given; update check unless `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1` | Delete the folder | pinned, not in `.mcp.json` | 2026-12-28 |
| [Lighthouse CI](trials/lighthouse-ci.md) | 0.18.0 (Lighthouse 13.9.0) | sha512 `Y6774RbOx1Dj5sNSt5GDaJAuJySTJOeqM4ec/4kKqpBh79VCXEbv2a+vSg/+A7qIGOd5wJIjXOshw7SH7CezCQ==` | Apache-2.0 | Budgets for speed and weight, scores of a built page | `<tools>/lhci-0.18.0/node_modules/.bin/lhci autorun --config=<file>` | Nothing with upload target `filesystem` and `enableErrorReporting: false`. Never `temporary-public-storage` | Delete the folder | pinned | 2026-12-28 |
| [Angular Aria](trials/angular-aria.md) | 22.3.4 | sha512 `Xi2fhXu5L2ArWCEBWn3rs79zoW0177nJTs64gJU3rJA9DAdz1BsZzxrxmBqXFi1pL2JZz4O5zrnaaJsZAMP1og==` | MIT | Listbox and menu without a look | not added | Library in the page; no telemetry documented | Nothing to remove | **refused** for listbox and menu: the CDK does the same | 2026-12-28 |
| [typescript-language-server](trials/typescript-language-server.md) | 6.1.0 with `typescript` 6.0.3 | sha512 `/O/dr2CbvDS1W9jKJcBQxk4WagUQ97oBb8k/eq9cOslsbtAuC2BDPpkcULxE2SEZiPIJvVNLeNjLZe9hQl1zCQ==` | Apache-2.0 | Who calls this, where is it defined | For the owner: `npm install -g typescript-language-server@6.1.0 typescript@6.0.3` | No telemetry documented; automatic type download off with `disableAutomaticTypingAcquisition` | `npm uninstall -g typescript-language-server typescript` | pinned, listed for the owner | 2026-12-28 |
| [syft](trials/syft-grype.md) | 1.58.0 | sha256 `8bf6b1b9f1cd0b9eaca595f8f4b45f5d2815850a5b0f78d31fac0023772d24e8` (linux amd64 archive) | Apache-2.0 | Software list of a container image | `SYFT_CHECK_FOR_APP_UPDATE=false <tools>/syft-1.58.0/syft scan registry:<image@digest> -o cyclonedx-json=<file>` | Update check unless switched off; reads the image from its registry | Delete the folder | pinned for images; refused for the lock file (`pnpm sbom`) | 2026-12-28 |
| [grype](trials/syft-grype.md) | 0.124.0 | sha256 `eac3d7bfde660dcf286c32da3e470e1dd957fe5fe31bf4b32967587b35fb28fe` (linux amd64 archive) | Apache-2.0 | Known weaknesses of a container image | `GRYPE_CHECK_FOR_APP_UPDATE=false <tools>/grype-0.124.0/grype registry:<image@digest>` | Downloads its database from `grype.anchore.io`; update check unless switched off | Delete the folder | pinned for images; refused for the lock file (`pnpm audit`) | 2026-12-28 |
| [trivy](trials/syft-grype.md) | 0.77.0 (not downloaded) | none | Apache-2.0 | Same as syft with grype | none | not checked | Nothing to remove | **refused**: a second tool for the same work | 2026-12-28 |
| [Context7 MCP](trials/context7.md) | 4.9.20 | sha512 `8+3Nciy1kE/MP+YFNWea2ZFRmAICtg92EpwA5gfO30gjfsRfE+zd2kCP9qZ1qFnS7VZQ+//E3zLFd5YsIrW0bQ==` | MIT | Current documents of libraries, without a key while none is saved | in [`.mcp.json`](../../.mcp.json) | Library names, questions, a session ID, client and server version and transport go to Upstash: **no project detail in a question**. `OTEL_SDK_DISABLED=true` switches its own telemetry off, not these fields | Remove the entry from `.mcp.json` | pinned | 2026-12-28 |
| [testcontainers](trials/testcontainers.md) | 12.2.3 (with `@testcontainers/postgresql` 12.2.3) | sha512 `Ajh9tYyO7NAV8b56YawJp5O8xW9YQ34oPyhe1z5IkR4XbWalwDB6MzjGyDNsGnk2cywDOp4VTES0WLjCZ1RA9w==` | MIT | PostgreSQL and Valkey for tests | not added | No telemetry found in its code | Delete the folder | **refused**: `compose.yaml` already gives the tests both | 2026-12-28 |
| [pgEdge Postgres MCP](trials/postgres-mcp.md) | 1.2.0 | sha256 `19c2c66f9dcd77510ab36c203ea8c0f5d19eb0c99a65e07e9a80a335be76409a` (linux x64 archive) | PostgreSQL | Schema and query plans of a local database, read-only | `<tools>/pgedge-postgres-mcp-1.2.0/pgedge-postgres-mcp` with a role that only reads | No telemetry documented; query results go to the model | Delete the folder and the local entry | pinned, listed for the owner, not in `.mcp.json` | 2026-12-28 |
| [postgres-mcp (crystaldba)](trials/postgres-mcp.md) | 0.4.0 | from PyPI, not recorded | MIT | Same | none | No telemetry found in its code | Delete the folder | **refused**: its database layer could not be seen behind its text check | 2026-12-28 |
| [MCP Toolbox](trials/postgres-mcp.md) | 1.21.0 | sha256 `0bcb17a6ba7090ab4d794668ce6f7d5b8899ccb51b446af8679fea22a8d1e4ca` (linux amd64 binary) | Apache-2.0 | Same | none | not checked | Delete the folder | **refused**: not read-only by itself | 2026-12-28 |
| [spectral](trials/spectral.md) | 6.17.1 | sha512 `/eeJ8z4nh7TbYfO0qwJC+y/Z6fHisMs3obbsUa9YW52skfUcAo0O9gLctIcQ6DBs04Rk94ErPDlI/7vOO0TbRw==` | Apache-2.0 | Lint of an OpenAPI file | not added | Install statistics through `@scarf/scarf` unless scripts are off or `SCARF_ANALYTICS=false` | Delete the folder | **refused** for now: found none of three real faults | 2026-12-28 |
| [oasdiff](trials/oasdiff.md) | 1.46.0 | sha256 `f426537c8798109d096d2b72e63b02bfcc1de03f3b732c215032b872f76b39c9` (linux amd64 archive) | Apache-2.0 | Breaking changes between two OpenAPI files | `<tools>/oasdiff-1.46.0/oasdiff breaking <base> <new> --fail-on ERR`, then `oasdiff changelog <base> <new>` | Nothing seen without `--open`; never use `--open` | Delete the folder | pinned, for a project with a committed OpenAPI file | 2026-12-28 |
| [orval](trials/orval.md) | 8.56.0 | sha512 `yQcCQw6hoTPlY951CMEzXRoKdnS+5Tq72HbPLHiN6husAoFP8Y7Q8tvw7YR2JHwtafooo+y02ZguFz+0HofSZA==` | MIT | Angular client from OpenAPI | not added | No telemetry found in its code | Delete the folder | **refused**: a second source of truth for types | 2026-12-28 |
| [MSW](trials/msw.md) | 3.0.13 | sha512 `rMARzZsQELLtLgNggSVNUsxDoqnjtyU+1pLqPUwSEIzbFhOsNYexXggQIAaT1Syro9RkBW3he9XJSooQAMC3zA==` | MIT | Mock answers of an API in the browser | not added | No telemetry found in its code | Delete the folder | **refused**: `mock.ts` of `ak-slice` is enough | 2026-12-28 |

## What was not checked

- Signatures: `gh attestation verify` found no attestation for the gitleaks, syft and grype archives (HTTP 404). syft and
  grype publish cosign signatures; cosign is not installed. The checksum files come from the same release page as the files.
- Security notices of the gitleaks, syft, grype and trivy repositories were not listed. The npm packages passed
  `npm audit` (0 vulnerabilities) and `npm audit signatures`.
- grype finds known weaknesses inside the three binaries themselves. gitleaks 8.30.1 is built with Go 1.24.11 and one
  module with a finding that is marked as exploited (`andybalholm/brotli`, GO-2026-6888). Whether gitleaks reaches that
  code was not checked. Do not switch on archive scanning (`--max-archive-depth`) before this is settled.
- Network traffic of the tools was not captured. "Sends out" rests on the documents and, for Context7, on its code.
- Of the second group (testcontainers to MSW): no signature or attestation was found for the oasdiff and pgEdge
  archives; the signature of the Toolbox binary was not checked, its checksum matched the release page. The published
  security notices of each repository were read; `postgres-mcp` came from PyPI with wheels only and was not audited.
- No tool of the second group was run on a project with a committed OpenAPI file or on a staging database: the skeleton
  has neither.
