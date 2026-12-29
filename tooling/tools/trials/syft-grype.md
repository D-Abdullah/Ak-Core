# syft 1.58.0 and grype 0.124.0 (and why not trivy), trial of 2026-12-28

Sources: the release pages `anchore/syft` v1.58.0 and `anchore/grype` v0.124.0; `sha256sum -c` of both: OK.
Update checks were off (`SYFT_CHECK_FOR_APP_UPDATE=false`, `GRYPE_CHECK_FOR_APP_UPDATE=false`); the database of grype
(built 2026-12-28) was kept in `.scratch`. Its first download took several minutes.

## The lock file of the skeleton: no gain

```
syft scan file:pnpm-lock.yaml -o cyclonedx-json=sbom.cdx.json
grype sbom:sbom.cdx.json
pnpm sbom --sbom-format cyclonedx --lockfile-only --out pnpm-sbom.cdx.json
pnpm audit
```

| | syft and grype | pnpm 11.29.1, the pin of the skeleton |
|---|---|---|
| Components | 859 | 858 |
| Findings, lock file as shipped | 0 | 0 |
| Findings, the same without the `overrides` of `pnpm-workspace.yaml` | 2: `GHSA-rfgr-cjwv-66j6`, `GHSA-3924-r96c-gp9w` | the same 2 |

Refused for this use. Note: `pnpm verify` of the skeleton runs no audit.

## The base images of the skeleton: a gain

`grype registry:<image@digest>`, the digests of `infra/docker/Dockerfile`; no container was started.

| Image | Matches | Critical | High | With a fix | Marked as exploited |
|---|---|---|---|---|---|
| `node:24.23.0-trixie-slim` | 305 (260 deb, 29 npm, 16 binary) | 2 | 114 | 91 | 0 |
| `caddy:2.11.9-alpine` | 84 (65 apk, 19 Go modules) | 1 | 56 | 58 | 0 |

`syft scan registry:node:...` lists 2823 components of the first image.

Nothing else here reads the system packages of an image. The counts are matches of a database, not proven risks of the
application, and nobody has read them one by one. **Proposed:** a task that looks for newer digests of both images.

## trivy

Not downloaded. It does the work of the pair, and the catalog asks for one of the two.
