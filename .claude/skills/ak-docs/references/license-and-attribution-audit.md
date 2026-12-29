# license-and-attribution-audit

An inventory with proof, not legal advice. The result ends with "to be confirmed by a professional" and claims no conformity.

## 1. Packages

```bash
corepack pnpm install --frozen-lockfile
node .claude/skills/ak-docs/licenses.mjs --prod    # what the product depends on
node .claude/skills/ak-docs/licenses.mjs           # all, tools included
```

Run it on the host: the tools image holds no `.claude/`. Use `corepack pnpm`, so that the version of `package.json` runs. The lock file holds no licences; pnpm reads them from its store (<https://pnpm.io/11.x/cli/licenses>, read 2026-12-28). The script ends 0 (every package has a named licence), 1 (some have none, such as `Unknown`: each one is named, and each is a finding) or 2 (no usable report: nothing was checked). A name such as `Proprietary`, `Commercial` or `LicenseRef-...` counts as named and ends 0: read the list of names yourself. `--all` shows every package of a long group. A report file may be given in place of running pnpm; `--prod` is then refused, since it cannot filter it. Seen on the skeleton: MPL-2.0 (`lightningcss`), CC-BY-4.0 (`caniuse-lite`) and a combined Apache-2.0 and BSD-3-Clause, the first two only outside `--prod`.

## 2. What is not in the lock file

| Part | Where its licence is |
|---|---|
| Fonts (SIL OFL 1.1) | `design/ak-default/exports/fonts/LICENSES.md`, texts in `licenses/` there |
| Illustrations | `design/ak-default/exports/illustrations/LICENSES.md` |
| Icons | drawn for AK Default (`design/ak-default/foundations/07-iconography.md`) |
| Parts copied from AK-Core | MIT notice `docs/00-ak-core/LICENSE-AK-Core.txt`, which stays while those parts do |
| Container images (`infra/docker/`) | each image has its own; not checked by the script |
| Pictures and texts from the client or a stock site | ask for the proof of the right; no proof is a finding |

## 3. What ships: look at the built thing

Two gaps of the skeleton's web image, seen in a build:

- The compiler writes `3rdpartylicenses.txt` to `apps/web/dist/staging/`; only `apps/web/dist/web/browser` is served, so **the served page carries none of those notices**.
- `infra/docker/Dockerfile` copies the `.woff2` fonts and not their licence texts. OFL 1.1, condition 2, asks that each copy holds the copyright notice and the licence (<https://openfontlicense.org/open-font-license-official-text/>, read 2026-12-28).

Both are changes to the build: propose them to the owner, do not slip them into a docs change.

## 4. NOTICE.md

A new copy has none. Add `NOTICE.md` at the root for what must travel with the product: per part its name, version, licence, copyright line, source and where its full text is. MIT, BSD and ISC ask that their notice stays with copies; Apache 2.0, section 4, also asks to pass on the licence and a work's own `NOTICE` file and to mark changed files (<https://www.apache.org/licenses/LICENSE-2.0.txt>, read 2026-12-28). The project's own `LICENSE` is the owner's decision with a lawyer: agents do not write it.

A licence that asks to publish source (GPL, AGPL), or that restricts commercial use, in `--prod` stops the change until the owner decided.
