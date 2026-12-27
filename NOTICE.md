# Third-party material

AK-Core is under the MIT License ([LICENSE](LICENSE)). That licence covers the work of AK-Core only. Everything on this
page belongs to others and keeps its own licence. Checked on 2026-12-27.

In the column "Release", **archive** means that it is inside `ak-default-X.Y.Z.tar.gz` (the folder `design/ak-default/`),
**repository** that it is in this repository but not in the archive, and **test only** that only checks use it.

## Files of others that are in this repository

| What | Where | Licence | Source | Release |
|---|---|---|---|---|
| IBM Plex Sans, Sans Arabic and Mono. Copyright 2017 IBM Corp., reserved font name "Plex" | `design/ak-default/exports/fonts/` | SIL OFL 1.1, [text](design/ak-default/exports/fonts/licenses/ibm-plex.txt) | [Table of sources](design/ak-default/exports/fonts/LICENSES.md) | archive |
| Fraunces. Copyright 2020 The Fraunces Project Authors | `design/ak-default/exports/fonts/` | SIL OFL 1.1, [text](design/ak-default/exports/fonts/licenses/fraunces.txt) | [github.com/undercasetype/Fraunces](https://github.com/undercasetype/Fraunces) | archive |
| Amiri. Copyright 2010-2022 The Amiri Project Authors | `design/ak-default/exports/fonts/` | SIL OFL 1.1, [text](design/ak-default/exports/fonts/licenses/amiri.txt) | [github.com/aliftype/amiri](https://github.com/aliftype/amiri) | archive |
| Parts of Noto Sans, Noto Sans Arabic, Noto Naskh Arabic and Liberation Serif, embedded in two PDF files | `docs/standards/page-map/client-guide/` | SIL OFL 1.1 | The font packages of Ubuntu (`fonts-noto-core`, `fonts-liberation`) | repository |

A product that ships the fonts ships the licence text of each family with them.

## Code of others copied into a check

| What | Where | Licence | Source | Release |
|---|---|---|---|---|
| The left/right swap of React Native 0.88.1, `YogaLayoutableShadowNode::swapLeftAndRightInYogaStyleProps`: for a border, written again with the C interface of Yoga. Copyright (c) Meta Platforms, Inc. and affiliates | `ai/prep/evidence/ds-1.0.1/r1-platforms/yoga-proof.cpp` | MIT, text below | [github.com/facebook/react-native, v0.88.1](https://github.com/facebook/react-native/blob/v0.88.1/packages/react-native/ReactCommon/react/renderer/components/view/YogaLayoutableShadowNode.cpp) | repository |

The `LICENSE` of React Native at v0.88.1:

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Formulas and tables from publications

All are in `design/ak-default/source/color.ts`, which is in the archive.

| What | Source | Terms |
|---|---|---|
| OKLab and OKLCH conversion matrices | Björn Ottosson, [A perceptual color space for image processing](https://bottosson.github.io/posts/oklab/) | His code is in the public domain, also offered under MIT |
| Colour-vision deficiency matrices (severity 1.0) | Machado, Oliveira and Fernandes, 2009, [authors' page](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) | Numbers from a published paper; the page states no terms for reuse |
| Relative luminance and contrast ratio | WCAG 2, W3C | A published formula, written again here |

## The APCA contrast method: test only, restricted

The quality checks of the design system can report contrast with the APCA method. It informs only and decides nothing.

- `apca-w3` 0.1.9 is not part of this repository. `npm ci` in `design/ak-default/qa` downloads it. Its licence is the
  "Limited W3 License", **not MIT and not an open-source licence**. In the words of its licence file, it is licensed to
  the W3 "on a limited basis for use in WCAG accessibility guidelines for web content only"; uses not related to web
  content are excluded, among them "medical, clinical evaluation, human safety related, aerospace, transportation,
  military applications"; and "Commercial use is prohibited without a written and signed commercial license agreement,
  except as provided by the W3 cooperative agreement for web content only." The name APCA may be used only for a
  correct and current implementation. Read the whole `LICENSE.md` of the package before you use it.
- It installs `colorparsley` 0.1.8, which is under the GNU Affero General Public License v3.
- The script that calls it, `design/ak-default/qa/gate-contrast.ts`, and its report,
  `design/ak-default/qa/results/contrast-apca.md`, are in the repository and in the archive. They hold no code of
  `apca-w3`.

To use AK Default you need none of this. The MIT License of AK-Core gives no right to the APCA method, its code or its
name.

## Packages that are downloaded, not included

No package below is stored in this repository or in the release archive: `package.json` and lock files only name them.
The licences are those written in the lock files; for the sample application, whose lock file has none, those of the
installed packages.

### Checks of the design system (`design/ak-default/qa`, test only)

| Package | Licence |
|---|---|
| `playwright` 1.63.0, `typescript` 5.9.3 | Apache-2.0 |
| `echarts` 6.1.0 | Apache-2.0 |
| `axe-core` 4.10.3 | MPL-2.0 |
| `esbuild` 0.28.2, `@types/node` 22.19.1 | MIT |
| `apca-w3` 0.1.9 and its `colorparsley` 0.1.8 | See above |
| Their dependencies, also | BSD-3-Clause (`zrender`), 0BSD |

The chart files in `design/ak-default/exports/charts/` are our own and do not contain ECharts. A product that bundles
ECharts ships its licence and notice files: see [the chart guide](design/ak-default/exports/charts/README.md).

### Reference code for Angular and Expo (`design/ak-default/platforms/`)

| Kit | Direct packages | Also among their dependencies |
|---|---|---|
| `angular` | Angular 22.3.2 and `zone.js` (MIT), `rxjs` and `typescript` (Apache-2.0) | ISC, BSD-2-Clause, 0BSD, CC-BY-4.0 (`caniuse-lite`) |
| `expo` | `expo`, `react`, `react-native` (MIT), `typescript` (Apache-2.0) | ISC, BSD, Apache-2.0, MPL-2.0 (`lightningcss`), CC-BY-4.0 (`caniuse-lite`), BlueOak-1.0.0, 0BSD, Python-2.0, Unlicense, MIT or CC0-1.0, MIT or Apache-2.0, BSD-3-Clause or GPL-2.0 (`node-forge`) |

### Sample application of the project copy (`tooling/copy/skeleton/`, repository)

| Direct packages | Licence |
|---|---|
| Angular, NestJS, TypeORM, Zod, BullMQ, Express, `pg`, Pino, Nx, ESLint, `typescript-eslint`, Vitest | MIT |
| TypeScript, RxJS, `reflect-metadata`, Playwright | Apache-2.0 |
| `tslib` | 0BSD |

Their dependencies are under MIT, ISC, Apache-2.0, BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0, 0BSD, Python-2.0,
MPL-2.0 (`lightningcss`) and CC-BY-4.0 (`caniuse-lite`). Versions: `tooling/copy/skeleton/pnpm-lock.yaml`.

### Programs and images that are started

| What | Licence |
|---|---|
| Container image `node` | MIT, with the licences of the parts inside it |
| Container image `caddy` | Apache-2.0 |
| Container image `postgres` | PostgreSQL License |
| Container image `valkey/valkey` | BSD-3-Clause |
| Container image `grafana/otel-lgtm` 0.44.0, started by the debug kit of the project copy | The [repository of the image](https://github.com/grafana/docker-otel-lgtm): Apache-2.0. Inside it: Grafana, Loki, Tempo and Pyroscope AGPL-3.0-only (each has some folders under other licences); Prometheus, the OpenTelemetry Collector and OpenTelemetry eBPF Instrumentation Apache-2.0; the base, Red Hat Universal Base Image 9, under the [UBI EULA](https://www.redhat.com/licenses/EULA_Red_Hat_Universal_Base_Image_English_20190422.pdf). At start Grafana also downloads its Drilldown apps (AGPL-3.0) from grafana.com |
| Actions in `design/ak-default/qa/github-actions.example.yml` | MIT |
| MCP servers `@playwright/mcp` (Apache-2.0) and `@upstash/context7-mcp` (MIT) | As named |

A container image also holds system packages with their own licences.

## Quotations

The research notes in `docs/research/` and some decision records quote and summarise other publications and name the
source. The rights in those words stay with their authors.

## Not from others

The icons and illustrations of AK Default are its own drawings; the illustrations have
[a record for each](design/ak-default/exports/illustrations/LICENSES.md). No skill or text of another author was found
copied into the skills and standards of this repository.
