# Serving and measuring

## Compression and caching in Caddy

`infra/caddy/Caddyfile.local` has both already. A deployed web server needs the same. In the site block:

```caddy
	# Kept for a year: only a file that exists and carries the hash of its content in its name.
	@hashed {
		path_regexp ^/(main|chunk|styles|polyfills)-[A-Z0-9]{8}\.(js|css)$
		file {
			root /srv
		}
	}
	header @hashed Cache-Control "public, max-age=31536000, immutable"
```

And in each block that serves files, one line under `root * /srv`:

```caddy
		encode zstd gzip
```

Why this shape:

- `file` is needed. Without it, the 404 for an old script after a new release carries a year of cache, and the browser keeps that answer.
- Pages and 404 answers are sent with `Cache-Control: no-cache` (`header ?Cache-Control no-cache` in the blocks that send pages), so the browser asks again and a new build is seen at once.
- `encode` stands in the block of the static files, so the API answers are not compressed.
- Fonts and pictures carry no hash in their names, so they get no long cache here.
- This file owns compression and the long cache. The changes of `ak-seo` (real 404, `noindex`, addresses that are not prerendered) leave these lines alone. A new `handle` block that serves files takes its own `encode` line.

Check it, after `docker compose up --build --wait web`:

```bash
js=$(curl -s http://127.0.0.1:47810/ | grep -o 'main-[A-Z0-9]*\.js' | head -1)
curl -s -D - -o /dev/null -H 'Accept-Encoding: zstd, gzip' "http://127.0.0.1:47810/$js" | grep -iE 'content-encoding|cache-control'
```

Both lines must appear; `bash infra/caddy/web-test.sh` checks this and the other rules of the web server on the whole running stack. Bytes sent for the skeleton, plain and with zstd: script 652 kB and 174 kB, styles 389 kB and 55 kB, together 1041 kB and 229 kB. The 172 kB that the build prints is its estimate, not what Caddy sends. Then run `bash scripts/app/flow-test.sh`.

## Lighthouse CI 0.18.0

After a yes of the owner. It needs Node and Chrome on the machine, not in the containers. `npm` pins this package only; what it depends on is resolved again on each new install.

```bash
npm install --prefix .scratch/tools/lhci-0.18.0 --ignore-scripts @lhci/cli@0.18.0
.scratch/tools/lhci-0.18.0/node_modules/.bin/lhci autorun --config=lighthouserc.json
```

`lighthouserc.json`, for the running stack. Put the pages of your project in `url`:

```json
{
  "ci": {
    "collect": {
      "url": ["http://127.0.0.1:47810/"],
      "numberOfRuns": 3,
      "settings": { "chromeFlags": "--headless=new" }
    },
    "assert": {
      "assertions": {
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "total-blocking-time": ["warn", { "maxNumericValue": 200 }],
        "resource-summary:script:size": ["error", { "maxNumericValue": 200000 }],
        "resource-summary:font:size": ["warn", { "maxNumericValue": 300000 }]
      }
    },
    "upload": { "target": "filesystem", "outputDir": "./.scratch/lhci-reports" }
  }
}
```

The sizes are bytes sent. The limits are our starting numbers, not a standard. On the skeleton with these rules and its API answering, the three errors passed and the font warning fired at 361 kB. Never use the upload target `temporary-public-storage`: it publishes the report.

Language: the skeleton has one address, which is Arabic. English has its own address only when the project made one (`ak-seo`); until then measure English in a browser by hand.

## Chrome DevTools MCP 1.17.0

After a yes of the owner, as an entry in `.mcp.json` of the project or for one session. Both `--no-` flags belong to it: without them it sends usage statistics, and page addresses to a Google service. It also checks for updates unless `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1` is set.

```bash
CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1 npx -y chrome-devtools-mcp@1.17.0 --headless --isolated --no-usage-statistics --no-performance-crux
```

Only the package was tried: it was started directly, not through `npx`, on a static build without the API. This `npx` line was not run, and no running stack was traced with it. Use `performance_start_trace`, then `performance_analyze_insight` for the insight it names.

## The lab of the numbers in SKILL.md

2026-12-28, Chrome 159 through Playwright: 390 by 844 px at 2x, 150 ms delay, 1.6 Mbit/s down, CPU slowed 4 times, cold cache. The whole stack of the skeleton ran and answered; a run counted only with the heading of its language, the list shown and no error message. Three runs for each condition and language, median. English is the stored choice on the one address. It is one lab, not a field result.

| Condition | LCP Arabic / English | CLS Arabic / English |
|---|---|---|
| Without the two rules | 4.31 s / 4.30 s | 0.000 / 0.119 |
| Compression and cache | 0.99 s / 0.98 s | 0.000 / 0.121 |
| Plus preload of Arabic Regular | 1.36 s / 1.34 s | 0.000 / 0.121 |

---
Sources, read on 2026-12-28:
- Limits: <https://web.dev/articles/lcp>, <https://web.dev/articles/inp>, <https://web.dev/articles/cls> (read through Context7; the site did not open directly).
- Font preload and `crossorigin`: <https://web.dev/articles/preload-critical-assets>, <https://web.dev/articles/font-best-practices>.
- Budgets (Context7 gives the current documentation, not marked as version 22; tried with Angular 22.3): <https://angular.dev/tools/cli/build>.
- Caddy (current documentation; tried with 2.11.9): <https://caddyserver.com/docs/caddyfile/directives/encode>.
- Lighthouse CI: <https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md>.
