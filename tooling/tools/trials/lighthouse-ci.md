# Lighthouse CI 0.18.0, trial of 2026-12-28

Installed with `npm install --prefix .scratch/tools/lhci-0.18.0 --ignore-scripts @lhci/cli@0.18.0` (254 packages).

The page: the built skeleton home page twice, Arabic as shipped, and English from a throwaway copy whose start language
and `<html lang dir>` were changed before the build. Fonts and icons were copied into the served folder. No API.

```
CHROME_PATH=/usr/bin/google-chrome lhci autorun --config=lighthouserc.json \
  --collect.staticDistDir=<site> --upload.outputDir=<reports>
```

Configuration: 3 runs, `chromeFlags: --headless=new`, `enableErrorReporting: false`, upload target `filesystem`.
Budgets: performance >= 0.9, accessibility = 1, best practices >= 0.9, LCP <= 2500 ms, CLS <= 0.1, TBT <= 200 ms,
scripts <= 200000 bytes, style sheets <= 50000 bytes, third party requests 0.

| Page | Exit | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Total bytes |
|---|---|---|---|---|---|---|---|---|---|
| Arabic | 1 | 100 | 100 | 96 | 90 | 1053 to 1067 ms | 0.021 to 0.025 | 8 to 52 ms | 655197 |
| English | 1 | 100 | 100 | 96 | 90 | 1053 to 1055 ms | 0.019 | 6 to 7 ms | 432026 |

Exit 1 in both: style sheets weigh 50094 bytes, 94 over the budget. The budget was set for the trial and is not an agreed
number. Also found: no meta description (SEO), and a console error (the API did not run).

What we did not have: any measured budget for speed and weight. Our page test checks behaviour, not these.

Guide read: <https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md> (2026-12-28).
