# Inspection of the tools of the catalog, December 2026

## 1. Head

| Field | Value |
|---|---|
| Status | `PROPOSED` |
| Date | 2026-12-28 |
| Covers | Parts 6 to 10 of `AK-CORE-CATALOG.md` (the setup skills of 7.1 are our own and are left out) |
| What was read | Official pages, repositories, licence files and package registries, and parts of the code and install scripts |
| What was done with the tools | Nothing was installed. Nothing was run. No tool was tried |
| Readers of this file | The owner and task T22 |

This file does not change the catalog. A status here is a proposal. Only the owner approves.

`TRIAL` means "worth a trial", not "tried". Catalog 1.6 asks for all ten checks before `TRIAL`. No entry has all ten.

## 2. In short

The table has 136 entries. 104 of them are free. "Free" means usable without payment and without an account. A few rows say "free" in their text and are not counted, because they need a paid key, an account or a Figma account (cosign, Tokens Studio, screenshot-to-code). One entry can hold a group of skills, and one tool can have more than one entry.

| Status | All entries | Free entries |
|---|---|---|
| PROPOSED | 23 | 15 |
| TRIAL | 58 | 55 |
| APPROVED | 0 | 0 |
| RESTRICTED | 19 | 13 |
| REJECTED | 15 | 12 |
| DEPRECATED | 2 | 1 |
| DEFERRED | 19 | 8 |
| Total | 136 | 104 |

Free tools worth a trial first, for an Angular and NestJS project (none is tried yet):

| # | Tool | Reason |
|---|---|---|
| 1 | gitleaks | Secret scan that adds a history scan to our own script |
| 2 | typescript-lsp with typescript-language-server | Diagnostics and navigation for TypeScript; pin both |
| 3 | playwright | Browser tests; browsers are a separate download |
| 4 | axe-core | Accessibility checks; the design-system QA already uses axe |
| 5 | context7 (MCP) | Current library documents without a key; put no project detail in a query |
| 6 | Chrome DevTools MCP | Performance traces and console; turn off usage statistics and CrUX |
| 7 | spectral | Lint of the OpenAPI file that the API produces |
| 8 | oasdiff | Finds breaking changes of the API |
| 9 | syft with grype | SBOM and vulnerability scan, one pair instead of also trivy |
| 10 | ponytail review | Short report on over-engineering; review, audit and debt only, ledger off |
| 11 | Graphify, code only | Code is parsed locally; do not run its installer step |
| 12 | frontend-design | Markdown only; ideas for art direction, AK Default wins |

Left out of this list: UI UX Pro Max (overlaps the design system) and serena (usage report on by default, GPL application, partly the same work as typescript-lsp). Both stay `TRIAL`.

## 3. All entries

The order is the order of the catalog. The words in "Reason" come from three readers. Where a row says "Same tool as", both rows have the same status.

| ID or name | Part | Kind | Free, paid or account | Version | Licence | Status | Reason | Source | Read on |
|---|---|---|---|---|---|---|---|---|---|
| ext-ui-ux-pro-max | 6.1 | Source: skill + data + CLI | Free | 2.15.0 (release 2026-08-13); head 336a501 (2026-12-27) | MIT (LICENSE) | TRIAL | Proposal, not tried. Check 4: data is embedded CSV and the README says the search scripts make no network calls (scripts only partly checked). The plugin installs 7 skills, and the `design` skill's generators send prompts to Gemini with a key; the CLI downloads from GitHub and its `update` runs `npm install -g`. Take the `ui-ux-pro-max` folder only. Advisor, not the design authority (overlap with AK Default). | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | 2026-12-28 |
| ext-ui-skills | 6.1 | Source: dynamic catalog + CLI | Free (site has an optional sign-in) | npm `ui-skills` 0.2.4; head 01f346c (2026-12-26) | MIT for the repo (LICENSE); licences of listed third-party skills not found | RESTRICTED | Check 4 and 9: the CLI fetches the registry and skill text live from ui-skills.com, so content is not pinned. Reference reading only; record each chosen skill. The page showed 1,027 skills. | https://www.ui-skills.com/skills ; https://github.com/ibelick/ui-skills | 2026-12-28 |
| ext-anthropic-skills | 6.1 | Source: skill repo | Free for the four skills the catalog names (other folders not assessed) | No release read; head 719bc4d (2026-12-22) | No root licence; each of the 4 named skills has Apache-2.0 LICENSE.txt. The README also calls the document skills Apache 2.0, but their licence files were not read | RESTRICTED | Stricter status, see section 5. Proposal, not tried. Take single pinned skill folders (catalog: ADAPT per skill). | https://github.com/anthropics/skills | 2026-12-28 |
| ext-vercel-agent-skills | 6.1 | Source: skill repo | Free | head 18e8440 (2026-12-11) | No licence file found; README and some SKILL.md say MIT | REJECTED | Stricter status, see section 5. Check 5: React, Next.js and Vercel material; no use for Angular and NestJS now. Some skills deploy to Vercel (code leaves the laptop). | https://github.com/vercel-labs/agent-skills | 2026-12-28 |
| ext-vercel-skills-cli | 6.1 | CLI (installer) | Free | 1.12.2 (2026-12-22) | MIT (LICENSE) | RESTRICTED | Check 4: telemetry to skills.sh is on by default, and there is a security-audit request; `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` turns both off. Use pinned, with that set, only for reviewed sources. Not tried. | https://github.com/vercel-labs/skills ; npm `skills` | 2026-12-28 |
| ext-agentskills-spec | 6.1 | Standard (+ `skills-ref` reference library 0.1.0) | Free | No spec version found; repo head 83021e2 (2026-11-04) | Code Apache-2.0 (LICENSE); docs CC-BY-4.0 (README) | TRIAL | Proposal; catalog says ADOPT (format). Nothing to install for the format. The agentskills.io page carries an instruction addressed to agents (use its search endpoint); not followed. The donation to a foundation named in the catalog was not seen on the overview page. | https://agentskills.io/ ; https://github.com/agentskills/agentskills | 2026-12-28 |
| ext-juliusbrussee-skills | 6.1 | Source: skill repo | Free | head eb6acab (2026-11-17) | MIT (LICENSE) | TRIAL | Proposal, per skill (see 6.2). 8 skill folders, Markdown only; repo scripts are list and verify. Some references name unpinned `npx` and `curl \| bash` commands. | https://github.com/JuliusBrussee/skills | 2026-12-28 |
| ext-caveman | 6.1 | Plugin + skills + CLI + proxy | Free | v5.1.0 (2026-11-30); head 95227c7 (2026-12-22) | Apache-2.0 (LICENSE) | RESTRICTED | Check 4: CLI telemetry is on by default and stores the IP address (SECURITY.md). Check 3: installer and README use `curl \| bash` and unpinned `npx`; package depends on `@caveman-ai/cli ^5.0.0`. Plugin skills only, no CLI or proxy. CONFLICT with catalog: it says zero telemetry and `caveman telemetry off` unverified; SECURITY.md documents both telemetry and that command. | https://github.com/JuliusBrussee/caveman | 2026-12-28 |
| ext-ponytail | 6.1 | Plugin + skills + hooks | Free | v5.4.0 (2026-12-12); head c018488 (2026-12-14) | MIT (LICENSE) | TRIAL | Proposal, not tried. Check 4: an optional webhook is empty by default (then nothing is sent, per plugin.json); a task ledger is written under `~/.config/ponytail` by default; hooks start local node and git. Set `ledger` off. A `ponytail-task-to-pr` skill is new against the catalog list. | https://github.com/DietrichGebert/ponytail | 2026-12-28 |
| ext-graphify-skill | 6.1 | Skill + CLI + hooks | Free (semantic pass may use a paid model) | 0.9.137 (2026-12-28) | Apache-2.0 (LICENSE; older parts MIT) | TRIAL | Proposal, not tried. Provenance resolved: `safishamsi/graphify` now answers as `Graphify-Labs/graphify`, and PyPI points there. Check 4: code is parsed locally; docs, PDFs and images go to a model; README says no telemetry (not checked in code). Its installer writes `CLAUDE.md` and PreToolUse hooks in settings. | https://github.com/Graphify-Labs/graphify ; https://pypi.org/project/graphifyy/ | 2026-12-28 |
| ext-jev-skills | 6.1 | Skills + MCP gateway | Account (access key for the MCP connection) | Not found | Skill files: not found; gateway repo MIT per GitHub | DEFERRED | Needs a key (BR-11). The install page asks the user to have a coding agent run the download loop and read the skill; not followed. | https://autojev.ai/jev-skills | 2026-12-28 |
| `frontend-design` | 6.2 | Skill | Free | head 719bc4d (2026-12-22) | Apache-2.0 (LICENSE.txt) | TRIAL | Proposal, not tried. One SKILL.md, no scripts. Overlap with `ak-art-direction` and `ak-luxury-finish`: take principles, AK Default wins. | https://github.com/anthropics/skills/tree/main/skills/frontend-design | 2026-12-28 |
| `brand-guidelines` | 6.2 | Skill | Free | head 719bc4d (2026-12-22) | Apache-2.0 (LICENSE.txt) | REJECTED | Check 6: overlaps AK Default; no need seen. Catalog says REFERENCE_ONLY; SKILL.md not read in full. | https://github.com/anthropics/skills/tree/main/skills/brand-guidelines | 2026-12-28 |
| `theme-factory` | 6.2 | Skill | Free | head 719bc4d (2026-12-22) | Apache-2.0 (LICENSE.txt) | REJECTED | Check 6: its own themes compete with AK Default tokens. | https://github.com/anthropics/skills/tree/main/skills/theme-factory | 2026-12-28 |
| `canvas-design` | 6.2 | Skill (+ fonts) | Free | head 719bc4d (2026-12-22) | Apache-2.0 (LICENSE.txt); font licences not read | DEFERRED | Check 5: poster art, not in the lifecycle. | https://github.com/anthropics/skills/tree/main/skills/canvas-design | 2026-12-28 |
| `caveman` | 6.2 (see ext-caveman) | Skill | Free | v5.1.0 | Apache-2.0 | RESTRICTED | Same tool as ext-caveman. As ext-caveman: internal chatter only; can hide detail. An older copy also sits in JuliusBrussee/skills. | https://github.com/JuliusBrussee/caveman | 2026-12-28 |
| `caveman-commit`, `caveman-review`, `caveman-help`, `caveman-stats`, `cavecrew` | 6.2 (see ext-caveman) | Skills | Free | v5.1.0 | Apache-2.0 | RESTRICTED | Same tool as ext-caveman. Check 6: overlap with `ak-review` and our commit rules. `caveman-stats` only for measurement. | https://github.com/JuliusBrussee/caveman/tree/main/skills | 2026-12-28 |
| `interface-kit` | 6.2 (see ext-juliusbrussee-skills) | Skill | Free | head eb6acab | MIT | DEFERRED | Check 6 and 5: overlaps `ak-default-design-system`; references use `npx shadcn@latest` (React). | https://github.com/JuliusBrussee/skills/tree/main/skills/interface-kit | 2026-12-28 |
| `grill-me` | 6.2 (see ext-juliusbrussee-skills) | Skill | Free | head eb6acab | MIT | TRIAL | Proposal, not tried. One SKILL.md, read; no scripts. Partial overlap with `ak-plan` questions. | https://github.com/JuliusBrussee/skills/tree/main/skills/grill-me | 2026-12-28 |
| `loop-factory` | 6.2 (see ext-juliusbrussee-skills) | Skill (+ external CLI) | Free | head eb6acab | MIT (skills repo; the CLI repo's licence not read) | REJECTED | Check 6: overlaps `ak-plan` and `ak-run-waves`. Check 3: installs a CLI from an unpinned clone with `pip -e`; its install notes use `curl \| bash`. | https://github.com/JuliusBrussee/skills/tree/main/skills/loop-factory | 2026-12-28 |
| `junior-to-senior` | 6.2 (see ext-juliusbrussee-skills) | Skill | Free | head eb6acab | MIT | TRIAL | Proposal, not tried. Markdown only, read. Check 4: tells the agent to search the web, so queries leave the laptop. Plan review with evidence per finding; partial overlap with `ak-review`. | https://github.com/JuliusBrussee/skills/tree/main/skills/junior-to-senior | 2026-12-28 |
| `deslopify` | 6.2 (see ext-juliusbrussee-skills) | Skill | Free | head eb6acab | MIT | TRIAL | Proposal, not tried. Never on legal or requirement text (meaning drift). SKILL.md not read in full. | https://github.com/JuliusBrussee/skills/tree/main/skills/deslopify | 2026-12-28 |
| `context-canary` | 6.2 (see ext-juliusbrussee-skills) | Skill | Free | head eb6acab | MIT | DEFERRED | Check 6: overlaps `ak-context`; puts the user's name in every reply. | https://github.com/JuliusBrussee/skills/tree/main/skills/context-canary | 2026-12-28 |
| `last-20-percent` | 6.2 (see ext-juliusbrussee-skills) | Skill | Free | head eb6acab | MIT | DEFERRED | Check 6: overlaps `ak-slice` hardening pass and `ak-luxury-finish`. SKILL.md not read in full. | https://github.com/JuliusBrussee/skills/tree/main/skills/last-20-percent | 2026-12-28 |
| `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help` | 6.2 (see ext-ponytail) | Skills | Free | v5.4.0 | MIT | TRIAL | Same tool as ext-ponytail. Proposal, not tried: `review`, `audit`, `debt` only; mode not always on. The three were read; they only report. `ponytail-review` now also judges correctness and security (catalog says complexity only), so it overlaps `ak-review`. | https://github.com/DietrichGebert/ponytail/tree/main/skills | 2026-12-28 |
| `graphify` | 6.2 (see ext-graphify-skill) | Skill | Free | 0.9.137 | Apache-2.0 | TRIAL | Same tool as ext-graphify-skill. As ext-graphify-skill: proposal, code-only, without its `claude install` step. | https://github.com/Graphify-Labs/graphify | 2026-12-28 |
| `autojev`, `autojev-task-router`, `autojev-model-router`, `autojev-tool-guard`, `autojev-research-guard`, `autojev-completion-review` | 6.2 (see ext-jev-skills) | Skills | Account (access key) | Not found | Not found for the skill files | DEFERRED | Needs a key and sends decisions to a gateway (BR-11, egress). | https://autojev.ai/jev-skills | 2026-12-28 |
| UI UX Pro Max skill | 6.2 (see ext-ui-ux-pro-max) | Skill | Free | 2.15.0 | MIT | TRIAL | Same tool as ext-ui-ux-pro-max. As ext-ui-ux-pro-max: proposal, this one skill folder only. | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max | 2026-12-28 |
| Selected UI Skills entries (accessibility, motion, performance, typography, 3D) | 6.2 (see ext-ui-skills) | Skills (various authors) | Free | Not found (no entry selected) | Not found (per entry) | RESTRICTED | Same tool as ext-ui-skills. Reference reading only until each entry has its own record. | https://www.ui-skills.com/skills | 2026-12-28 |
| Vercel `react-*` / `next-*` skills | 6.2 (see ext-vercel-agent-skills) | Skills | Free | head 18e8440 | SKILL.md says MIT for the React ones read; no licence file | REJECTED | Same tool as ext-vercel-agent-skills. Stricter status, see section 5. Check 5: alternative stack only. No `next-*` folder seen in the repo today. | https://github.com/vercel-labs/agent-skills/tree/main/skills | 2026-12-28 |
| plg-typescript-lsp (`typescript-lsp`) | 7 | Plugin (LSP config) | Free | plugin 1.0.0 (repo c9308d8); needs `typescript-language-server` 6.1.0 | Apache-2.0 (server too) | TRIAL | Proposal, not tried. No scripts or hooks; check 5 helps TypeScript. Conditions: the README says `npm install -g` without versions, so pin both; the server needs Node >=22.22.2 and `tsserver`; `typescript` latest is 7.1.2 and ships only `tsc` in `bin`, so pin a 6.x or 5.x (server with TS 7 not tested) | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/typescript-lsp | 2026-12-28 |
| plg-security-guidance (`security-guidance`) | 7 | Plugin (hooks) | Free (model reviews use the Claude sign-in or an API key) | 2.0.27 | Apache-2.0 | RESTRICTED | Install scripts decided (check 3): a SessionStart hook runs `pip install claude-agent-sdk` with no version. Diffs go to the model endpoint (Anthropic by default). Overlaps our guard hooks and reviews. Catalog says TRIAL; proposal is a trial only on a throwaway repository until the SDK version can be pinned | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance | 2026-12-28 |
| plg-code-review (`code-review`) | 7 | Plugin (command) | Free | 1.0.1 | Apache-2.0 | DEFERRED | Overlap (check 6) with `ak-review`, the Codex adapter and the built-in `/code-review`. The command can post comments on a pull request with `gh` | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review | 2026-12-28 |
| plg-frontend-design (`frontend-design`) | 7 | Plugin (one skill) | Free | 1.1.1 | Apache-2.0 | TRIAL | Same tool as frontend-design. Proposal, not tried. Markdown only: no scripts, hooks or network. It asks for a new palette and typefaces for each brief, which conflicts with AK Default tokens; use only for art direction. Overlaps `ak-art-direction` | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design | 2026-12-28 |
| plg-feature-dev (`feature-dev`, `commit-commands`) | 7 | Plugins (commands, agents) | Free | 1.0.1, 1.0.1 | Apache-2.0 (`feature-dev` file read) | PROPOSED | Overlap (check 6) with `ak-plan`, `ak-slice` and `ak-run-waves`; `commit-commands` has commit, push and PR commands that our git rules already cover | https://github.com/anthropics/claude-plugins-official/tree/main/plugins | 2026-12-28 |
| plg-superpowers (`superpowers`) | 7 | Plugin (skills, hook) | Free | 7.1.0 (marketplace pins sha 22f0b46) | MIT | RESTRICTED | Overlap (check 6): planning, TDD, debugging and review skills double `ak-*`, and a SessionStart hook injects its own "use skills" text. The optional visual companion loads a logo from the vendor with the version (opt-out `SUPERPOWERS_DISABLE_TELEMETRY`). Compare on a throwaway repository only | https://github.com/obra/superpowers | 2026-12-28 |
| plg-context7 (`context7`) | 7 | Plugin (remote MCP) | Free (key optional) | marketplace entry at repo c9308d8 | not found (no licence file in the plugin folder); upstream `upstash/context7` is MIT | DEPRECATED | The catalog says "REMOVED (replaced by mcp-context7)"; REMOVED is not a status word of 1.2, DEPRECATED proposed. Same tool as mcp-context7 | https://github.com/anthropics/claude-plugins-official/tree/main/external_plugins/context7 | 2026-12-28 |
| plg-caveman (`caveman@caveman`) | 7 | Plugin (skills, hooks) | Free (hosted cloud is separate and commercial) | 5.1.0 | Apache-2.0 (older parts MIT) | RESTRICTED | Same tool as ext-caveman. Data leaving (check 4): skill and hooks send nothing, but `/caveman-compress` sends the file to the model provider and the separate CLI has usage telemetry on by default. README install is `curl \| bash`: do not use it. Plugin only, pinned, without CLI or proxy | https://github.com/JuliusBrussee/caveman | 2026-12-28 |
| plg-ponytail (`ponytail@ponytail`) | 7 | Plugin (skills, hooks) | Free | 5.4.0 | MIT | TRIAL | Same tool as ext-ponytail. Proposal, not tried. Node hooks; a task ledger under `~/.config/ponytail` is on by default; an optional webhook is empty by default (nothing leaves). Partial overlap with `/simplify` | https://github.com/DietrichGebert/ponytail | 2026-12-28 |
| plg-21st (21st.dev plugin) | 7 | Plugin (MCP, skills) | Account (sign-in or API key) | 0.7.1 | not read | DEFERRED | Needs an account; React, shadcn and Tailwind components: no direct use for Angular. Inspiration only. See mcp-21st (same service) | https://github.com/21st-dev/claude-code-plugin | 2026-12-28 |
| plg-graphify (Graphify) | 7 | Skill and hooks written by `graphify install` | Free (hosted service optional) | 0.9.137 (PyPI `graphifyy`) | Apache-2.0 (older parts MIT) | TRIAL | Same tool as ext-graphify-skill. Proposal, not tried. Code is parsed locally; docs and media go to a model; README states no telemetry. `install` writes a hook and a CLAUDE.md block, which needs the owner here. Releases are very frequent (latest today): pin | https://github.com/Graphify-Labs/graphify | 2026-12-28 |
| plg-dash0 (`dash0`) | 7 | Plugin (hooks, OTel exporter) | Free plugin; needs an OTLP backend (Dash0 account or own) | 0.1.35 | Apache-2.0 | DEFERRED | Catalog keeps it deferred. Data leaving (check 4): session telemetry goes to the backend; prompt and response text omitted by default (`OMIT_IO` true), user info not omitted by default. The hook downloads a binary from GitHub releases with a checksum (check 3) | https://github.com/dash0hq/dash0-agent-plugin | 2026-12-28 |
| mcp-github (GitHub MCP) | 8 | MCP server | Account (token) | v2.4.2 | MIT | DEFERRED | Needs a token; agents use `gh` (catalog) | https://github.com/github/github-mcp-server | 2026-12-28 |
| mcp-playwright (Playwright MCP) | 8 | MCP server | Free | 0.0.88 (`@playwright/mcp`) | Apache-2.0 | TRIAL | Proposal to keep TRIAL; not tried by this reading. No install script; no telemetry statement found. It depends on an alpha build of Playwright; origin lists are not a security boundary (its README) | https://github.com/microsoft/playwright-mcp | 2026-12-28 |
| mcp-chrome-devtools (Chrome DevTools MCP) | 8 | MCP server | Free | 1.17.0 | BSD-3-Clause | TRIAL | Proposal, not tried. Data leaving (check 4): usage statistics to Google on by default, and traces may send URLs to the CrUX API; require `--no-usage-statistics --no-performance-crux`. README and its plugin use `npx`: pin | https://github.com/ChromeDevTools/chrome-devtools-mcp | 2026-12-28 |
| mcp-context7 (Context7) | 8 | MCP server | Free (keyless; key optional) | 4.9.20 (catalog pins 4.9.14) | MIT | TRIAL | Proposal to keep TRIAL. Library names and queries go to Upstash (check 4): no project details in queries. No install script | https://github.com/upstash/context7 | 2026-12-28 |
| mcp-serena (Serena) | 8 | MCP server | Free (a paid JetBrains plugin is optional) | 2.1.0 (`serena-agent`) | GPL-3.0-or-later (application); MIT (SolidLSP) | TRIAL | Proposal, not tried. Data leaving (check 4): usage report to the vendor on by default, set `SERENA_USAGE_REPORTING=false`; the dashboard also loads vendor banners and news. It downloads language servers on demand. The catalog says MIT: CONFLICT, the licence file says GPL for the application | https://github.com/oraios/serena | 2026-12-28 |
| mcp-postgres-archived (`@modelcontextprotocol/server-postgres`) | 8 | MCP server | Free | 0.6.2 | MIT | REJECTED | Not maintained (check: repository archived, last push 2025-05-28; npm marks it deprecated). The SQL injection claim of the catalog was not re-checked | https://github.com/modelcontextprotocol/servers-archived | 2026-12-28 |
| mcp-postgres-ro (read-only PostgreSQL MCP) | 8 | MCP server, not chosen | not found | not found | not found | PROPOSED | No product is named; nothing to check until a candidate is chosen (AK3) | not found | 2026-12-28 |
| mcp-sentry (Sentry MCP) | 8 | Remote MCP | Account (OAuth) | not read | not read | PROPOSED | Needs a Sentry account; only when a project uses Sentry. The repository now answers as `getsentry/toolkit` | https://github.com/getsentry/sentry-mcp | 2026-12-28 |
| mcp-cloudflare (Cloudflare MCP servers) | 8 | Remote MCP | Account | not read | not read | PROPOSED | Needs a Cloudflare account and token; read scope only | https://github.com/cloudflare/mcp-server-cloudflare | 2026-12-28 |
| mcp-graphify (Graphify MCP) | 8 | MCP server | Free | 0.9.137 (`graphifyy[mcp]`) | Apache-2.0 | DEFERRED | Same tool as plg-graphify; after the skill trial passes. Local stdio server needs no account (README) | https://github.com/Graphify-Labs/graphify | 2026-12-28 |
| mcp-21st (21st.dev MCP) | 8 | Remote MCP | Account (sign-in or API key) | not read | not read | DEFERRED | Same tool as plg-21st (21st.dev plugin). See plg-21st. Component queries go to 21st.dev; the old package `@21st-dev/magic` is now only a proxy | https://github.com/21st-dev/magic-mcp | 2026-12-28 |
| mcp-jev (Jev MCP) | 8 | MCP server | Account or API key (catalog) | not found | not found | DEFERRED | Catalog: task text to a third party. CONFLICT: autojev.ai now describes a free local model gateway (MIT, own provider keys), and the page names no MCP server | https://autojev.ai/ | 2026-12-28 |
| mcp-filesystem (Filesystem MCP) | 8 | MCP server | Free | 2.6.0 | Apache-2.0 and MIT (project in transition) | REJECTED | Overlap (check 6) with the native file tools and `guard-paths`; the repository calls its servers reference implementations, not production-ready | https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem | 2026-12-28 |
| mcp-claude-design (Claude Design MCP, `/design-sync`) | 8 | Vendor feature | Account (Claude plan) | `/design-sync` needs Claude Code >=2.1.329 | not found | DEPRECATED | The old standalone MCP and projects no longer work (site closed 2026-12-14). CONFLICT: the help page says `/design-sync` now publishes a design system to Claude artifacts, so the catalog's "UNVERIFIED after that date" can be revisited by the owner | https://support.claude.com/en/articles/17440474 | 2026-12-28 |
| mcp-caveman-shrink (`caveman-shrink`) | 8 | MCP proxy / catalog compressor | Free | 2.0.0 in the repository; npm `caveman-shrink` is 0.1.1 (MIT) | Apache-2.0 (repository) | REJECTED | Catalog reason: compression risks hiding information; its README calls description reduction lossy. The launcher downloads a binary. CONFLICT: repository and npm versions and licences differ | https://github.com/JuliusBrussee/caveman/tree/main/shrink | 2026-12-28 |
| git | 9 | CLI | free | 2.98.0 | GPL-2.0 (COPYING) | TRIAL | A baseline: on the machine before the catalog, which called it APPROVED-baseline. No decision of the owner approves it, so the status here was corrected from APPROVED to TRIAL on 2026-12-29. Distro package version on the machine may differ | github.com/git/git | 2026-12-28 |
| gh | 9 | CLI | account (GitHub) | 2.108.0 | MIT | TRIAL | Account entry. Has telemetry; `GH_TELEMETRY` or `DO_NOT_TRACK` turns it off (source) | github.com/cli/cli | 2026-12-28 |
| node | 9 | runtime | free | 24.24.0 LTS (2026-12-07) | MIT, with bundled third-party terms | TRIAL | Proposal, checks 3, 4 not fully read; check 8: not tried. Newest GitHub release is a 27 alpha: pin the 24 line | nodejs.org/dist, github.com/nodejs/node | 2026-12-28 |
| pnpm | 9 | package manager | free | 12.31.0 | MIT | TRIAL | Proposal, not tried. npm package has preinstall and postinstall (`node install.js`, swaps in the native binary); Corepack runs no lifecycle scripts (comment in install.js) | github.com/pnpm/pnpm | 2026-12-28 |
| nx | 9 | build tool | free | 24.2.1 | MIT | TRIAL | Proposal, not tried. postinstall builds nothing remote unless Nx Cloud is set up, then checks the Cloud client. Catalog says 23.2+ | github.com/nrwl/nx | 2026-12-28 |
| docker | 9 | container engine | free | 29.10.2 | Apache-2.0 (engine and CLI) | TRIAL | Proposal, not tried. docker group gives root-equivalent access. Docker Desktop terms differ, not read | github.com/moby/moby, github.com/docker/cli | 2026-12-28 |
| docker-compose | 9 | CLI plugin | free | 5.8.1 (2026-11-27) | Apache-2.0 | TRIAL | Proposal, not tried. CONFLICT: catalog says "Compose v2", current line is 5.x | github.com/docker/compose | 2026-12-28 |
| python-uv | 9 | runtime and package tool | free | uv 0.14.0; Python not read | uv: MIT or Apache-2.0 (both files present, texts not opened); Python not read | PROPOSED | Needed only if Serena or Graphify stay | github.com/astral-sh/uv | 2026-12-28 |
| claude-code | 9 | agent CLI | account (subscription) | 2.1.358 | proprietary (Anthropic Commercial Terms) | TRIAL | Account entry, already the orchestrator. Sends prompts, code and usage data to Anthropic; package has a postinstall | github.com/anthropics/claude-code | 2026-12-28 |
| codex-cli | 9 | agent CLI | account (ChatGPT) | 0.180.0 | Apache-2.0 | TRIAL | Account entry, already the reviewer through the adapters. Sends prompts and code to OpenAI | github.com/openai/codex | 2026-12-28 |
| grok-cli (cursor-cli) | 9 | agent CLI | account | not read | not read | DEFERRED | Catalog: disabled until verified (decision D6). Not verified in this pass | catalog | 2026-12-28 |
| typescript-language-server | 9 | LSP server | free | 6.1.0 | licence file holds MIT text for copied VS Code parts and the project terms; npm: Apache-2.0 | TRIAL | Proposal, not tried. No install scripts. Backs the `typescript-lsp` plugin | github.com/typescript-language-server/typescript-language-server | 2026-12-28 |
| typescript | 9 | language | free | 6.0.3 (latest is 7.1.2) | Apache-2.0 | TRIAL | Proposal, not tried. No install scripts. Keep 6.0.x for Angular 22 as the catalog says | github.com/microsoft/TypeScript | 2026-12-28 |
| vitest | 9 | test runner | free | 5.1.2 | MIT | TRIAL | Proposal, not tried. No install scripts | github.com/vitest-dev/vitest | 2026-12-28 |
| testcontainers | 9 | test library | free | 12.2.4 | MIT | TRIAL | Proposal, not tried. No install scripts in the package itself. Pulls images | github.com/testcontainers/testcontainers-node | 2026-12-28 |
| playwright | 9 | browser testing | free | 1.66.1 | Apache-2.0 | TRIAL | Proposal. No package install scripts; browsers are a separate download | github.com/microsoft/playwright | 2026-12-28 |
| storybook | 9 | component workshop | free | 11.1.0 | MIT | TRIAL | Proposal, not tried. Telemetry on unless `STORYBOOK_DISABLE_TELEMETRY` is set (source) | github.com/storybookjs/storybook | 2026-12-28 |
| spectral | 9 | OpenAPI lint | free | 6.17.1 (2026-11-06) | Apache-2.0 | TRIAL | Proposal, not tried. No install scripts | github.com/stoplightio/spectral | 2026-12-28 |
| oasdiff | 9 | OpenAPI diff | free | 1.46.0 | Apache-2.0 | TRIAL | Proposal, not tried. Release binary, no overlap | github.com/oasdiff/oasdiff | 2026-12-28 |
| openapi-to-postman | 9 | converter | free | 6.5.0 | Apache-2.0 | PROPOSED | Useful only if Postman collections are a deliverable | github.com/postmanlabs/openapi-to-postman | 2026-12-28 |
| newman | 9 | collection runner | free | 6.2.3 (tag; last push 2026-10-09) | Apache-2.0 | PROPOSED | Overlaps API tests in Vitest and Playwright; slow release pace. Release date of 6.2.3 not read | github.com/postmanlabs/newman | 2026-12-28 |
| orval | 9 | client generator | free | 8.57.0 | MIT | TRIAL | Proposal, not tried. No install scripts. Has an Angular client (seen in source) | github.com/orval-labs/orval | 2026-12-28 |
| msw | 9 | API mock | free | 3.0.13 | MIT | TRIAL | Proposal, not tried. No install scripts | github.com/mswjs/msw | 2026-12-28 |
| k6 | 9 | load test | free | 2.4.0 (2026-11-12) | AGPL-3.0 | PROPOSED | Needed late (load stage). Sends a usage report unless `--no-usage-report` (flag seen in source, default not read). AGPL is fine for use as a tool, owner to note | github.com/grafana/k6 | 2026-12-28 |
| lighthouse-ci | 9 | performance budgets | free | 0.18.0 | Apache-2.0 | TRIAL | Proposal, not tried. No install scripts. Do not use the public temporary upload target: reports would leave the laptop | github.com/GoogleChrome/lighthouse-ci | 2026-12-28 |
| axe-core | 9 | accessibility | free | 4.14.1 | MPL-2.0 | TRIAL | Proposal. No install scripts. The design-system QA already uses axe | github.com/dequelabs/axe-core | 2026-12-28 |
| stryker | 9 | mutation testing | free | 10.3.0 | Apache-2.0 | PROPOSED | Helps later for critical modules; not needed for the first slices | github.com/stryker-mutator/stryker-js | 2026-12-28 |
| dependency-cruiser | 9 | architecture rules | free | 18.9.1 | MIT | TRIAL | Proposal, not tried. No install scripts. Partly overlaps Nx module boundaries | github.com/sverweij/dependency-cruiser | 2026-12-28 |
| semgrep | 9 | SAST | free (engine) | 1.190.0 | engine LGPL-2.1; rule packs carry their own licence, not read | TRIAL | Proposal, not tried. Run with `--metrics=off`; read the rules licence first | github.com/semgrep/semgrep, pypi.org | 2026-12-28 |
| gitleaks | 9 | secret scan | free | 8.30.1 (2026-03-21) | MIT | TRIAL | Proposal, not tried. Adds history scan beside our `scan-secrets.mjs`. No release for 9 months, last push 2026-12-09 | github.com/gitleaks/gitleaks | 2026-12-28 |
| trivy | 9 | vulnerability scan | free | 0.77.0 | Apache-2.0 | PROPOSED | Overlaps grype plus syft: pick one pair. Downloads a database; telemetry and release integrity not checked | github.com/aquasecurity/trivy | 2026-12-28 |
| grype | 9 | SBOM scan | free | 0.124.0 | Apache-2.0 | TRIAL | Proposal, not tried. Downloads a database; update check not read | github.com/anchore/grype | 2026-12-28 |
| syft | 9 | SBOM | free | 1.58.0 | Apache-2.0 | TRIAL | Proposal, not tried. Local; no overlap | github.com/anchore/syft | 2026-12-28 |
| cosign | 9 | signing | free (needs an OIDC identity) | 3.1.7 | Apache-2.0 | PROPOSED | Keyless signing writes to a public transparency log (identity and artifact digest); needed at release stage only | github.com/sigstore/cosign | 2026-12-28 |
| sops-age | 9 | encryption | free | sops 3.13.3 (2026-07-23); age 1.4.0 | sops MPL-2.0; age BSD-3-Clause | TRIAL | Proposal, not tried. Local; keys stay outside the repository | github.com/getsops/sops, github.com/FiloSottile/age | 2026-12-28 |
| renovate | 9 | dependency updates | account (GitHub app install); self-hosted is free | 45.56.4 | AGPL-3.0 | PROPOSED | The hosted app gets repository access; owner decides | github.com/renovatebot/renovate | 2026-12-28 |
| markdownlint | 9 | docs lint | free | markdownlint-cli 0.50.1; library tag 0.42.2 | MIT | TRIAL | Proposal, not tried. No install scripts | github.com/igorshubovych/markdownlint-cli, github.com/DavidAnson/markdownlint | 2026-12-28 |
| ajv-cli | 9 | schema validation | free | 5.0.0 (2021-03-28) | MIT | REJECTED | Not maintained (last commit 2021-08-01). Proposal: call the `ajv` library 8.21.0 from a small script (ajv licence not read) | github.com/ajv-validator/ajv-cli | 2026-12-28 |
| pgbackrest-or-walg | 9 | database backup | free | pgBackRest 2.60.2; WAL-G 3.0.10 | pgBackRest MIT; WAL-G Apache-2.0 (LICENSE.md head) | PROPOSED | ADR at R2 chooses one. Data goes to the chosen object storage | github.com/pgbackrest/pgbackrest, github.com/wal-g/wal-g | 2026-12-28 |
| valkey | 9 | server | free | 9.2.2 | BSD-3-Clause | TRIAL | Proposal (decision T5), not tried | github.com/valkey-io/valkey | 2026-12-28 |
| caddy | 9 | reverse proxy | free | 2.11.9 (2026-11-05) | Apache-2.0 | TRIAL | Proposal, not tried. Talks to the certificate authority for TLS | github.com/caddyserver/caddy | 2026-12-28 |
| nginx | 9 | reverse proxy | free | 1.31.11 (mainline) | BSD-2-Clause | PROPOSED | Only for existing Nginx or CloudPanel servers (D9); overlaps Caddy. Stable line not read | github.com/nginx/nginx | 2026-12-28 |
| otel-collector | 9 | telemetry pipeline | free | 0.167.0 | Apache-2.0 | PROPOSED | Sends data to the backend we configure; needed when there is a backend | github.com/open-telemetry/opentelemetry-collector | 2026-12-28 |
| sentry-cli | 9 | upload CLI | account (Sentry) | npm @sentry/cli 4.9.0; GitHub getsentry/sentry-cli 3.8.4 | FSL-1.1 (source-available, not open source) | PROPOSED | Account entry; source maps go to Sentry. CONFLICT: npm 4.9.0 points to getsentry/toolkit, not the sentry-cli repository; check before pinning | npmjs.com/package/@sentry/cli, github.com/getsentry/sentry-cli | 2026-12-28 |
| eas-cli | 9 | Expo builds | account (Expo) | 28.5.0 | MIT | PROPOSED | Account entry; builds go to Expo; mobile stage only | github.com/expo/eas-cli | 2026-12-28 |
| maestro | 9 | mobile E2E | free (cloud is paid) | cli-2.14.0 | Apache-2.0 | PROPOSED | Mobile stage only. Sends analytics unless `MAESTRO_CLI_NO_ANALYTICS` is set (source). Installer script not read | github.com/mobile-dev-inc/Maestro | 2026-12-28 |
| serena | 9 | code tools (MCP) | free | 2.1.0 (2026-10-19) | application GPL-3.0-or-later; SolidLSP MIT | TRIAL | Same tool as mcp-serena (Serena). Status as in catalog. Data check: by default sends OS, version and context to oraios-software.de (off with `SERENA_USAGE_REPORTING=false`); dashboard fetches news from there. GPL: owner to note | github.com/oraios/serena | 2026-12-28 |
| graphify | 9 | knowledge graph | free | 0.9.137 (2026-12-28; PyPI `graphifyy`) | Apache-2.0 (a LICENSE-MIT file is also there, not read) | TRIAL | Same tool as ext-graphify-skill. Status as in catalog. README: code stays local, no telemetry; docs and images go to a model. Its installer writes to CLAUDE.md (also the global one) and adds PreToolUse hooks. Very fast releases. npm `graphifyy`/`graphify` namesakes are not this tool | github.com/Graphify-Labs/graphify | 2026-12-28 |
| rtk | 9 | output compressor | free | 1.4.0 (2026-12-16) | Apache-2.0 | RESTRICTED | Rewrites Bash commands, which our guard hooks must see. README: telemetry off by default. Newer code also fetches a pipeline catalog at `rtk init` and can download a proxy daemon after a yes. Its install.sh is curl-to-sh: never use; `cargo install` by tag only | github.com/rtk-ai/rtk | 2026-12-28 |
| autojev | 9 | model gateway app | not found | not read | not found | DEFERRED | As in catalog; no official source given | catalog | 2026-12-28 |
| Claude Design | 10 | design service | account | not read | not read | PROPOSED | The catalog says ADOPTED, not APPROVED, see section 5. Catalog: ADOPTED path (D-CON-08) | catalog | 2026-12-28 |
| UI UX Pro Max | 10 | agent skill and CLI | free | 2.15.0 (2026-08-13) | MIT | TRIAL | Same tool as ext-ui-ux-pro-max. Status as in catalog. No install scripts; search scripts run locally, previews link Google Fonts. SKILL.md (245 lines) and CLI code not read in full. Overlaps our ak-default-design-system | github.com/nextlevelbuilder/ui-ux-pro-max-skill | 2026-12-28 |
| UI Skills | 10 | skill catalog | free | 0.2.4 (npm, 2026-07-20) | MIT | RESTRICTED | Same tool as ext-ui-skills. Catalog says REFERENCE_ONLY (not a word of this registry): read, do not install. CLI starts a TypeScript runtime; its network use not read | github.com/ibelick/ui-skills | 2026-12-28 |
| Anthropic design skills | 10 | agent skills | free | commit 719bc4d7 (no releases) | Apache-2.0 per skill (LICENSE.txt); no licence file at repository root | RESTRICTED | Same tool as ext-anthropic-skills. Adapt ideas only (catalog ADAPT / REFERENCE_ONLY); overlaps our design system. Only frontend-design SKILL.md was read; canvas-design ships fonts under OFL | github.com/anthropics/skills | 2026-12-28 |
| Vercel Agent Skills | 10 | agent skills | free | commit 18e8440f | not found (no licence file at root; per-skill files not checked) | REJECTED | Same tool as ext-vercel-agent-skills. Licence check fails and it targets React/Next.js | github.com/vercel-labs/agent-skills | 2026-12-28 |
| 21st.dev | 10 | MCP, CLI, plugin | account (API key) | magic MCP 0.2.3 | ISC (magic-mcp) | DEFERRED | Same tool as plg-21st (21st.dev plugin). Stricter status, see section 5. Account entry; requests go to 21st.dev; React-centric. Its source comments show an install line with `@latest`: not to be used | github.com/21st-dev/magic-mcp | 2026-12-28 |
| Storybook | 10 | component workshop | free | see Part 9 | see Part 9 | TRIAL | Same tool as storybook. See the storybook row in Part 9 | github.com/storybookjs/storybook | 2026-12-28 |
| Angular CDK | 10 | library | free | 22.3.5 | MIT | TRIAL | Proposal, not tried. No install scripts; native | github.com/angular/components | 2026-12-28 |
| Angular Aria | 10 | library | free | 22.3.4 | MIT | REJECTED | Tried after this reading and refused for listbox and menu: the CDK does the same (`tooling/tools/README.md`). Its tabs, toolbar, grid and combobox were not tried | github.com/angular/components | 2026-12-28 |
| GSAP + ScrollTrigger | 10 | motion library | free | 3.15.1 | own "no charge" licence (gsap.com/standard-license), not open source; no licence file in repository | PROPOSED | Licence check not passed: the terms page was not read, owner accepts it first | github.com/greensock/GSAP, npm gsap | 2026-12-28 |
| Lenis | 10 | scroll library | free | 1.3.32 | MIT | PROPOSED | Public marketing pages only; adds motion that needs reduced-motion handling | github.com/darkroomengineering/lenis | 2026-12-28 |
| Three.js | 10 | 3D library | free | r188 (npm 0.188.0) | MIT | PROPOSED | Only where a page needs 3D | github.com/mrdoob/three.js | 2026-12-28 |
| Three.js WebGPU renderer | 10 | part of Three.js | free | see Three.js | see Three.js | DEFERRED | See Three.js. Catalog marks P3; browser support not checked | github.com/mrdoob/three.js | 2026-12-28 |
| Lottie / Rive | 10 | animation players | free players (Rive editor needs an account) | lottie-web 5.13.0; @rive-app/canvas 2.61.0 | MIT (both) | PROPOSED | lottie-web last commit 2024-11-19; prefer Rive or a maintained Lottie player | github.com/airbnb/lottie-web, github.com/rive-app/rive-wasm | 2026-12-28 |
| View Transitions API | 10 | browser feature (Angular router) | free | Angular router 22.3.4 | MIT (Angular) | TRIAL | Proposal, not tried. Nothing new to install; needs a reduced-motion fallback | github.com/angular/angular | 2026-12-28 |
| Lucide | 10 | icons | free | @lucide/angular 1.96.0 | ISC | TRIAL | Proposal, not tried. No install scripts. `lucide-angular` is deprecated on npm: use `@lucide/angular` | github.com/lucide-icons/lucide | 2026-12-28 |
| Style Dictionary | 10 | token build | free | 5.8.1 | Apache-2.0 | TRIAL | Proposal, not tried. No install scripts. Check overlap with the token build of AK Default | github.com/style-dictionary/style-dictionary | 2026-12-28 |
| Tokens Studio | 10 | Figma plugin | free and paid tiers (not read); needs Figma | 2.14.0 | MIT (GitHub metadata; file not opened) | RESTRICTED | Reference only; we use no Figma | github.com/tokens-studio/figma-plugin | 2026-12-28 |
| Google Stitch | 10 | design service | account | not read | not read | RESTRICTED | Catalog: reference only; not the Angular source of truth | catalog | 2026-12-28 |
| Builder.io Generate Code | 10 | service | account or paid | not read | not read | DEFERRED | Catalog: needs a proof of concept and full review | catalog | 2026-12-28 |
| Anima | 10 | service | account or paid | not read | not read | DEFERRED | Catalog: export to our framework not verified | catalog | 2026-12-28 |
| screenshot-to-code | 10 | prototype tool | free (needs paid model keys to work, not re-read) | commit f2e5bbdd (no releases) | MIT | RESTRICTED | Reference only; screenshots go to a model provider; output needs conversion. Scripts not read | github.com/abi/screenshot-to-code | 2026-12-28 |
| v0 | 10 | service | account or paid | not read | not read | RESTRICTED | Catalog: inspiration only; React-oriented | catalog | 2026-12-28 |
| Onlook | 10 | visual editor | free (hosted offer not read) | 2.0.2 (2026-11-19) | Apache-2.0 | REJECTED | No use for Angular: React-focused (catalog; README stack is React) | github.com/onlook-dev/onlook | 2026-12-28 |
| Bolt | 10 | service | account or paid | not read | not read | RESTRICTED | Catalog: reference only; output needs review | catalog | 2026-12-28 |
| Lovable | 10 | service | account or paid | not read | not read | RESTRICTED | Catalog: reference only; output needs review | catalog | 2026-12-28 |
| Framer | 10 | service | account or paid | not read | not read | REJECTED | Catalog: no Angular handoff | catalog | 2026-12-28 |
| Locofy | 10 | service | account or paid | not read | not read | REJECTED | Catalog: depends on Figma | catalog | 2026-12-28 |
| Figma | 10 | design tool | account or paid | not read | not read | REJECTED | Catalog: not required (CON-08). Proposal to record it as REJECTED | catalog | 2026-12-28 |

## 4. The ten checks of the free entries

**Check 8 (a test on a throwaway repository) was run for no entry. Check 1 (read the whole skill and every script) was done only in part: only the entries marked `ok` had it.** So no entry has passed all ten checks.

The checks of catalog 1.6: 1 read all scripts, 2 licence, 3 install scripts, 4 data that leaves the laptop, 5 fit with the Golden Path, 6 overlap, 7 triggers, 8 throwaway test, 9 version and date, 10 removal.

`ok` means done and passed. `no` means not done or not passed. `not known` means not read. For a package, check 3 covers the package itself, not its dependencies. Where rows of the same tool had different values, the stricter value is used (`no`, then `not known`, then `ok`). A tool that sends data by default has `no` at check 4, also when a setting turns it off.

- ext-ui-ux-pro-max (6.1): 1 no, 2 ok, 3 ok, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- ext-ui-skills (6.1): 1 no, 2 not known, 3 not known, 4 no, 5 not known, 6 no, 7 not known, 8 no, 9 no, 10 not known
- ext-anthropic-skills (6.1): 1 no, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- ext-vercel-agent-skills (6.1): 1 no, 2 no, 3 not known, 4 no, 5 no, 6 not known, 7 not known, 8 no, 9 ok, 10 ok
- ext-vercel-skills-cli (6.1): 1 no, 2 ok, 3 ok, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 not known
- ext-agentskills-spec (6.1): 1 no, 2 ok, 3 ok, 4 ok, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- ext-juliusbrussee-skills (6.1): 1 no, 2 ok, 3 ok, 4 not known, 5 not known, 6 not known, 7 not known, 8 no, 9 ok, 10 ok
- ext-caveman (6.1): 1 no, 2 ok, 3 no, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- ext-ponytail (6.1): 1 no, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- ext-graphify-skill (6.1): 1 no, 2 ok, 3 not known, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- `frontend-design` (6.2): 1 ok, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `brand-guidelines` (6.2): 1 no, 2 ok, 3 ok, 4 not known, 5 not known, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `theme-factory` (6.2): 1 no, 2 ok, 3 ok, 4 not known, 5 not known, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `canvas-design` (6.2): 1 no, 2 ok, 3 ok, 4 not known, 5 no, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- `caveman` (6.2 (see ext-caveman)): 1 no, 2 ok, 3 no, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `caveman-commit`, `caveman-review`, `caveman-help`, `caveman-stats`, `cavecrew` (6.2 (see ext-caveman)): 1 no, 2 ok, 3 no, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `interface-kit` (6.2 (see ext-juliusbrussee-skills)): 1 no, 2 ok, 3 ok, 4 not known, 5 no, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `grill-me` (6.2 (see ext-juliusbrussee-skills)): 1 ok, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `loop-factory` (6.2 (see ext-juliusbrussee-skills)): 1 no, 2 not known, 3 no, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 no, 10 not known
- `junior-to-senior` (6.2 (see ext-juliusbrussee-skills)): 1 ok, 2 ok, 3 ok, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `deslopify` (6.2 (see ext-juliusbrussee-skills)): 1 no, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- `context-canary` (6.2 (see ext-juliusbrussee-skills)): 1 no, 2 ok, 3 ok, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `last-20-percent` (6.2 (see ext-juliusbrussee-skills)): 1 no, 2 ok, 3 ok, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help` (6.2 (see ext-ponytail)): 1 no, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- `graphify` (6.2 (see ext-graphify-skill)): 1 no, 2 ok, 3 not known, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- UI UX Pro Max skill (6.2 (see ext-ui-ux-pro-max)): 1 no, 2 ok, 3 ok, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- Selected UI Skills entries (accessibility, motion, performance, typography, 3D) (6.2 (see ext-ui-skills)): 1 no, 2 not known, 3 not known, 4 no, 5 not known, 6 no, 7 not known, 8 no, 9 no, 10 not known
- Vercel `react-*` / `next-*` skills (6.2 (see ext-vercel-agent-skills)): 1 no, 2 no, 3 not known, 4 no, 5 no, 6 not known, 7 not known, 8 no, 9 ok, 10 ok
- plg-typescript-lsp (`typescript-lsp`) (7): 1 ok, 2 ok, 3 ok, 4 ok, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- plg-security-guidance (`security-guidance`) (7): 1 not known, 2 ok, 3 no, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-code-review (`code-review`) (7): 1 not known, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-frontend-design (`frontend-design`) (7): 1 ok, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-feature-dev (`feature-dev`, `commit-commands`) (7): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-superpowers (`superpowers`) (7): 1 not known, 2 ok, 3 ok, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-context7 (`context7`) (7): 1 ok, 2 not known, 3 ok, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-caveman (`caveman@caveman`) (7): 1 no, 2 ok, 3 no, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- plg-ponytail (`ponytail@ponytail`) (7): 1 no, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- plg-graphify (Graphify) (7): 1 no, 2 ok, 3 not known, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- plg-dash0 (`dash0`) (7): 1 not known, 2 ok, 3 no, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 not known
- mcp-playwright (Playwright MCP) (8): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- mcp-chrome-devtools (Chrome DevTools MCP) (8): 1 not known, 2 ok, 3 ok, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- mcp-context7 (Context7) (8): 1 not known, 2 ok, 3 ok, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- mcp-serena (Serena) (8): 1 not known, 2 ok, 3 not known, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- mcp-postgres-archived (`@modelcontextprotocol/server-postgres`) (8): 1 not known, 2 ok, 3 not known, 4 not known, 5 not known, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- mcp-graphify (Graphify MCP) (8): 1 not known, 2 ok, 3 not known, 4 ok, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- mcp-filesystem (Filesystem MCP) (8): 1 not known, 2 ok, 3 ok, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- mcp-caveman-shrink (`caveman-shrink`) (8): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- git (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 not known
- node (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- pnpm (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- nx (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- docker (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- docker-compose (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- python-uv (9): 1 not known, 2 not known, 3 not known, 4 not known, 5 not known, 6 ok, 7 not known, 8 no, 9 not known, 10 ok
- typescript-language-server (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- typescript (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- vitest (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- testcontainers (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- playwright (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- storybook (9): 1 not known, 2 ok, 3 ok, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- spectral (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- oasdiff (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- openapi-to-postman (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- newman (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- orval (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- msw (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- k6 (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- lighthouse-ci (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- axe-core (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- stryker (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- dependency-cruiser (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- semgrep (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- gitleaks (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- trivy (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- grype (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- syft (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- sops-age (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- markdownlint (9): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- ajv-cli (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- pgbackrest-or-walg (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- valkey (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- caddy (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- nginx (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- otel-collector (9): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- maestro (9): 1 not known, 2 ok, 3 not known, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 not known
- serena (9): 1 not known, 2 ok, 3 not known, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- graphify (9): 1 no, 2 ok, 3 not known, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- rtk (9): 1 not known, 2 ok, 3 not known, 4 ok, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 not known
- UI UX Pro Max (10): 1 no, 2 ok, 3 ok, 4 no, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- UI Skills (10): 1 no, 2 not known, 3 not known, 4 no, 5 not known, 6 no, 7 not known, 8 no, 9 no, 10 not known
- Anthropic design skills (10): 1 no, 2 ok, 3 not known, 4 not known, 5 ok, 6 no, 7 not known, 8 no, 9 ok, 10 ok
- Vercel Agent Skills (10): 1 no, 2 no, 3 not known, 4 no, 5 no, 6 not known, 7 not known, 8 no, 9 ok, 10 ok
- Storybook (10): 1 not known, 2 ok, 3 ok, 4 no, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Angular CDK (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Angular Aria (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- GSAP + ScrollTrigger (10): 1 not known, 2 no, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Lenis (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Three.js (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Three.js WebGPU renderer (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Lottie / Rive (10): 1 not known, 2 ok, 3 not known, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- View Transitions API (10): 1 not known, 2 ok, 3 ok, 4 ok, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Lucide (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Style Dictionary (10): 1 not known, 2 ok, 3 ok, 4 not known, 5 ok, 6 ok, 7 not known, 8 no, 9 ok, 10 ok
- Onlook (10): 1 not known, 2 ok, 3 not known, 4 not known, 5 no, 6 not known, 7 not known, 8 no, 9 ok, 10 not known

## 5. Where the catalog and today's facts differ

### 5.1 Catalog and facts

Where only the status of an entry differs from the catalog, the table in section 3 holds it. Those are not all repeated here.

| # | Place in the catalog | What it says | What was found | Source | Proposed wording |
|---|---|---|---|---|---|
| 1 | 6.1 ext-caveman | Project states zero telemetry; `caveman telemetry off` is unverified | CLI telemetry is on by default and stores the IP address; `SECURITY.md` documents it and the command. The skills and hooks send nothing; `/caveman-compress` sends the file to the model provider | github.com/JuliusBrussee/caveman | "The CLI sends telemetry by default (`SECURITY.md`); use the skills only, without CLI and proxy" |
| 2 | 6.1 ext-graphify-skill | `CONTRADICTORY`: two repository owners | `safishamsi/graphify` now answers as `Graphify-Labs/graphify`, and PyPI points there | github.com/Graphify-Labs/graphify; pypi.org/project/graphifyy/ | "Repository: `Graphify-Labs/graphify` (PyPI `graphifyy`)" |
| 3 | 6.2 and 6.1 ext-ponytail | Its review covers complexity only | `ponytail-review` now also judges correctness and security; a `ponytail-task-to-pr` skill is new | github.com/DietrichGebert/ponytail | "Its review also covers correctness and security; `ak-review` stays the review of record" |
| 4 | 7 plg-security-guidance | `TRIAL`, secure-coding reminders | A SessionStart hook runs `pip install claude-agent-sdk` with no version; diffs go to the model endpoint | github.com/anthropics/claude-plugins-official | "`RESTRICTED`: trial only on a throwaway repository until the version can be pinned" |
| 5 | 7 plg-context7 | `REMOVED` (replaced by mcp-context7) | `REMOVED` is not a status word of 1.2 | catalog 1.2 | "`DEPRECATED` (replaced by mcp-context7)" |
| 6 | 8 mcp-context7 | Package version 4.9.14 | 4.9.20 is current | github.com/upstash/context7 | "Pin the version that the trial checks" |
| 7 | 8 mcp-serena, 9 serena | Licence MIT; data stays local | The application is GPL-3.0-or-later, SolidLSP is MIT. It reports usage to the vendor by default, and its dashboard loads vendor news | github.com/oraios/serena | "GPL-3.0-or-later (application), MIT (SolidLSP); set `SERENA_USAGE_REPORTING=false`" |
| 8 | 8 mcp-chrome-devtools | Data egress: local | Usage statistics go to Google by default; traces may send URLs to the CrUX API | github.com/ChromeDevTools/chrome-devtools-mcp | "Run with `--no-usage-statistics --no-performance-crux`" |
| 9 | 8 mcp-playwright | Allowlist of `localhost` and staging | Its README says origin lists are not a security boundary; it depends on an alpha build of Playwright | github.com/microsoft/playwright-mcp | "The allowlist is not a security boundary" |
| 10 | 8 mcp-caveman-shrink | Data egress: local | Repository version 2.0.0 is Apache-2.0, npm `caveman-shrink` is 0.1.1 and MIT; the launcher downloads a binary | github.com/JuliusBrussee/caveman | Keep `REJECTED`; record both versions |
| 11 | 8 mcp-claude-design | Integration behaviour unverified after the site closed | The help page says `/design-sync` now publishes a design system to Claude artifacts | support.claude.com/en/articles/17440474 | "The owner may look at `/design-sync` again" |
| 12 | 8 mcp-jev, 9 autojev | A TypeSafe or gateway key; task text goes to a third party | autojev.ai now describes a free local model gateway with your own provider keys, and names no MCP server. The skills page still asks for an access key | autojev.ai | Keep `DEFERRED`; check again at AK3 |
| 13 | 8 mcp-sentry | Repository of the Sentry MCP | It now answers as `getsentry/toolkit` | github.com/getsentry/sentry-mcp | Name the new repository after a check |
| 14 | 9 docker-compose | "Compose v2" | The current line is 5.x (5.8.1) | github.com/docker/compose | "Docker Compose plugin (5.x)" |
| 15 | 9 sentry-cli | `sentry-cli`, devDependency | npm `@sentry/cli` 4.9.0 points to `getsentry/toolkit`, not to `getsentry/sentry-cli` (3.8.4); licence FSL-1.1 | npmjs.com/package/@sentry/cli | "Check the source of the package before a pin" |
| 16 | 9 gh, k6, maestro | No telemetry note | `gh` has telemetry (`GH_TELEMETRY` or `DO_NOT_TRACK` turns it off); k6 sends a usage report unless `--no-usage-report` (default not read); maestro sends analytics unless `MAESTRO_CLI_NO_ANALYTICS` is set | the three repositories | Add the setting to each row |
| 17 | 9 rtk | `TRIAL`; no telemetry expected (verify) | The README says telemetry is off by default; newer code fetches a catalog at `rtk init` and can download a proxy daemon after a yes | github.com/rtk-ai/rtk | "`RESTRICTED`: it rewrites commands that guard hooks must see" |
| 18 | 9 ajv-cli | `PROPOSED` | Not maintained: last commit 2021-08-01 | github.com/ajv-validator/ajv-cli | "`REJECTED`; call the `ajv` library from a script" |
| 19 | 10 Claude Design | "ADOPTED path" | `ADOPTED` is not a status word, and the catalog does not say `APPROVED`. The table says `PROPOSED` | catalog 1.2 and Part 10 | The owner decides: write `APPROVED` or `TRIAL` |
| 20 | 10 several rows | `REFERENCE_ONLY`, `ADAPT` | These are words for external skill decisions, not for tools | catalog 1.2 | Use `RESTRICTED` with the limit in the text |
| 21 | 10 Three.js WebGPU renderer | `PROPOSED` (P3) | Browser support was not checked; the table says `DEFERRED` | github.com/mrdoob/three.js | "`DEFERRED` (P3)" |
| 22 | 10 Lucide | Angular package | `lucide-angular` is deprecated on npm; the package is `@lucide/angular` | github.com/lucide-icons/lucide | "`@lucide/angular`" |
| 23 | Plan task T21 (not the catalog) | 47 free entries | This count is 104, with group entries and repeated tools counted as rows | the table above | Use the count of this file |

### 5.2 Readers who differed

The table uses the stricter status. The proposal is for the owner. The numbers in brackets are Parts of the catalog.

| Tool | Value of one reader | Value of another | In the table | Proposal |
|---|---|---|---|---|
| Vercel Agent Skills | `DEFERRED` (6.1, 6.2): no use for Angular now | `REJECTED` (10): no licence file, React | `REJECTED` | `DEFERRED` if the owner wants to keep the reference of the catalog |
| Anthropic skills | `TRIAL` (6.1): pinned single folders | `RESTRICTED` (10): adapt ideas only | `RESTRICTED` | Keep `RESTRICTED` for the source; `frontend-design` alone stays `TRIAL` |
| 21st.dev | `DEFERRED` (7, 8) | `PROPOSED` (10) | `DEFERRED` | Keep `DEFERRED` |
| serena, licence and data | Usage report to the vendor on by default (8) | Sends OS, version and context (9) | Same status `TRIAL` | No conflict in substance; record both |
| serena, checks | Check 6 `not known`, check 10 `ok` (8) | Check 6 `no`, check 10 `not known` (9) | The stricter values | Settle in the trial |
| graphify, data | Check 4 `ok` (7, 8): code is local, no telemetry | Check 4 `no` (6): documents and images go to a model | `no` | Code-only use; then check 4 passes for that use |
| graphify, checks | Checks 6 and 10 `ok` (7, 8) | `no` or `not known` (6, 9) | The stricter values | Settle in the trial |
| caveman, checks | Check 3 `ok`, check 4 `not known` (7, plugin) | Check 3 `no`, check 4 `no` (6, source) | `no` | Use the plugin only, never the `curl` pipe of the README |
| UI Skills, version | npm `ui-skills` 0.2.4 (6) | 0.2.3, dated 2026-06-22 (10) | 0.2.4 | Settled with `npm view` on 2026-12-28: latest is 0.2.4 |
| autojev | Needs an access key (6) | Free local gateway (8); no official source (9) | `DEFERRED` everywhere | Check again at AK3 |

context7 has two entries with two statuses, and this is not a difference of readers: the plugin is `DEPRECATED` (replaced) and the MCP server is `TRIAL`. The same is true for the Graphify MCP server (`DEFERRED` until the skill trial passes) and for `caveman-shrink` (`REJECTED`): they are other parts of a product (catalog 1.1).

## 6. Not known

- No entry: a run of any tool, and check 8.
- Most entries: the whole code (check 1) and the triggers (check 7). Install scripts of dependencies.
- Versions or licences not read or not found: the Jev and AutoJev skills, `grok-cli`, the read-only PostgreSQL MCP (no product is named), the Sentry, Cloudflare and 21st MCP servers, the licence of the 21st plugin, Python, the `ajv` library, the semgrep rule packs, the licences of third-party skills listed by UI Skills, the font licences of `canvas-design` (one reader saw OFL, one did not read them), the services of Part 10 that have only an account or paid offer.
- Not found: a version of the Agent Skills specification, and the donation to a foundation that the catalog names (not seen on the overview page). A `next-*` folder in the Vercel repository. A licence file in the context7 plugin folder.
- Not checked: the SQL injection claim for the archived PostgreSQL MCP, the default of the k6 usage report, telemetry and release integrity of trivy, the update check of grype, the maestro installer, the screenshot-to-code scripts, the network use of the UI Skills CLI, the UI UX Pro Max scripts in full, the licence terms page of GSAP, the Docker Desktop terms, the stable line of nginx, the date of the newman release, typescript-language-server with TypeScript 7, the claim "no telemetry" of Graphify in its code.

Two pages that were read hold a request to an agent (the Agent Skills site and the Jev skills page). It was not followed.
