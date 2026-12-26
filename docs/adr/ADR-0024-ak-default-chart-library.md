# ADR-0024: Chart library pinned by AK Default 2.0

Status: accepted by the owner on 2026-12-22 (PD-079); rule 6 changed by the owner on 2026-12-26 (PD-170) · Date: 2026-12-20
Deciders: owner (decides), Claude (draft) · Related: CR-031 (Q4), D-RD-500, ADR-0023, card `ChartKit`, `AK-CORE.md` 16.3

## Context and problem

D-RD-500 asks for one pinned chart library with checked colours and screen-reader support. `ChartKit` today holds neutral rules and hand-written SVG, and leaves the library open. The library must take its look from tokens, work in four modes and in right-to-left pages, and respect the limit of 170 KB (gzip) of initial script on public pages.

## Decision drivers

| Driver | Weight |
|---|---|
| Accessibility: name, description, not colour alone, keyboard | 25 |
| Look driven by tokens in four modes | 20 |
| Range of chart types and interaction | 15 |
| SVG output and server rendering | 15 |
| Script size | 15 |
| Licence and maturity | 10 |

## Considered options

- **A. Apache ECharts 6.1.0**
- **B. Observable Plot 0.6.19**
- **C. Chart.js 4.6.3**
- **D. No library:** keep hand-written SVG. This does not meet D-RD-500, so only the owner can choose it, as a named exception.

## Weighted decision matrix

Scores from 1 to 5 are the author's judgement from the documentation. Nothing was installed or measured.

| Criterion | Weight | A | B | C |
|---|---|---|---|---|
| Accessibility | 25 | 3 | 4 | 2 |
| Tokens | 20 | 4 | 4 | 3 |
| Range | 15 | 5 | 3 | 3 |
| SVG and server | 15 | 5 | 4 | 1 |
| Size | 15 | 2 | 3 | 4 |
| Licence and maturity | 10 | 5 | 3 | 5 |
| **Total (of 500)** | | **385** | **360** | **280** |

Sensitivity: with accessibility at 35, A has 374 and B has 365; at 15, A has 396 and B has 355. A wins each time, but the lead over B is small.

## Decision

Proposed: **option A, `echarts` pinned at exactly 6.1.0**, with these rules:

1. Import from `echarts/core` and register only the used charts, the SVG renderer and `AriaComponent`.
2. Load charts on demand. They are never part of the initial script of a public page.
3. One adapter in AK Default turns tokens into an ECharts theme. It reads computed values and runs again when the mode or the brand changes.
4. The generated ARIA label is not enough. The wrapper adds the title, the one-sentence summary, the table view and a keyboard path to the values.
5. Patterns (`aria.decal`) are on in `hc` and `hc-dark`.
6. The whole chart follows the page, the plot included. In Arabic it starts at the right and runs to the left: the first category stands at the right and the value axis on the right. In English it starts at the left and runs to the right. This holds for drawings without a script too.
7. APP keeps SVG references through `react-native-svg`. The wrapper `@wuba/react-native-echarts` (3.1.1, MIT) is a candidate, decided with CR-RD-06.

**Acceptance in B2.4.** The pin becomes final only if all of these pass: the chart script is at most 200 KB (gzip), measured as described below; a page with nonces in its content security policy shows no violation; the keyboard path works; all four modes pass the contrast gate. A failure that can be fixed in our own code, with the same pin, limits and scope, is fixed and checked again. If that is not possible, B2.4 stops. The owner then chooses: another pin with the same checks, another limit, or an exception to D-RD-500. The agent does not switch by itself.

**Size measurement.** One test page with bar, line, area, donut and sparkline, the SVG renderer, `AriaComponent`, tooltip, legend and the adapter; production build with `esbuild` 0.28.2 (MIT, npm registry, 2026-12-20, VERIFIED), which B2.4 adds to the development dependencies of `qa/`; gzip size of everything that loads on demand for charts. The limit of 200 KB is this author's proposal (ASSUMPTION): the library was not measured. The limit of 170 KB for the initial script is separate and does not change.

## Sources

All read on 2026-12-20.

| Fact | Source | Label |
|---|---|---|
| `echarts` 6.1.0 (published 2026-05-19), Apache-2.0, depends on `tslib` 2.3.0 and `zrender` 6.1.0 | <https://registry.npmjs.org/echarts>, <https://raw.githubusercontent.com/apache/echarts/6.1.0/package.json> | VERIFIED |
| `zrender` 6.1.0, BSD-3-Clause | <https://registry.npmjs.org/zrender/6.1.0> | VERIFIED |
| ECharts embeds parts of d3 (BSD-3-Clause) | <https://raw.githubusercontent.com/apache/echarts/6.1.0/LICENSE> | VERIFIED |
| Generated `aria-label`, decal patterns, both off by default; `AriaComponent` must be imported | Context7 `/apache/echarts-handbook`, `best-practices/aria.md` | VERIFIED |
| SVG renderer, separate imports, server rendering to an SVG string | Context7 `/apache/echarts-handbook`, `canvas-vs-svg.md`, `server.md` | VERIFIED |
| `@observablehq/plot` 0.6.19 (published 2026-11-05), ISC, depends on `d3` | <https://registry.npmjs.org/@observablehq/plot> | VERIFIED |
| Plot: labels on the chart and on single marks, SVG root | Context7 `/observablehq/plot`, `features/accessibility.md` | VERIFIED |
| `chart.js` 4.6.3 (published 2026-12-06), MIT | <https://registry.npmjs.org/chart.js> | VERIFIED |
| Chart.js: canvas content "will not be accessible to screen readers" without added markup | <https://www.chartjs.org/docs/latest/general/accessibility.html> | VERIFIED |
| `@wuba/react-native-echarts` 3.1.1, MIT, SVG or Skia renderer | <https://registry.npmjs.org/@wuba/react-native-echarts> and its README | VERIFIED |
| Script size after tree shaking; keyboard access inside ECharts; behaviour under a strict content security policy | not measured or not found | ASSUMPTION until B2.4 |

## Consequences

- **Positive:** many chart types and server rendering from one library; a clear licence.
- **Negative:** the wrapper must supply keyboard access and the table view; the library is probably the largest of the three (ASSUMPTION; the size row of the matrix rests on it too).
- **Risk:** a chart theme holds resolved colours, so a missed refresh shows colours of the wrong mode. QA switches the mode on an open page.
- **Reversal cost:** two-way door. Products use the AK Default wrapper, not the ECharts API.

## Fitness functions guarding this decision

- A lint rule allows imports of `echarts` only in the adapter.
- The size limit of 200 KB for the chart script. It can be lowered after the measurement of B2.4; only the owner raises it.
- The licence and notice files of `echarts` and `zrender` ship with every product that bundles them.

## Follow-ups and review date

**Revisit when** B2.4 fails a check, when ECharts 7 is released, when a security advisory has no fix in 6.x, or when CR-RD-06 chooses another chart path for APP.
