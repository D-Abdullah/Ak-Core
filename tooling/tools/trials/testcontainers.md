# testcontainers (Node) 12.2.3, trial of 2026-12-28

`npm install --ignore-scripts --save-exact` of `testcontainers` and `@testcontainers/postgresql` 12.2.3 in a folder of
their own: 101 packages, `npm audit` 0 vulnerabilities, 101 registry signatures verified, no published security notice in
the repository. Three packages of the tree have install scripts (`ssh2`, `cpu-features`, `protobufjs`); they did not run.

The test: `ping.tenant` and `ping.flow` of the skeleton (14 tests, PostgreSQL and Valkey), in a throwaway copy.

| Way | Command | Result |
|---|---|---|
| Today | `docker compose run --rm --build -T tools pnpm exec vitest run ping.tenant ping.flow` | 14 passed; about 24 s with the image layers cached |
| testcontainers | `vitest run ping.tenant ping.flow --config <file with a global setup>` on the host, `TESTCONTAINERS_RYUK_DISABLED=true` | 14 passed; about 8 s, without the build |

The two times do not compare: the first builds the image and the workspace, the second used a copy that was already built.

The global setup is 25 lines: it starts both images by their digest, sets `TEST_DATABASE_URL`, `PGUSER`, `PGPASSWORD`
and `VALKEY_URL`, and stops the containers at the end. It needs Node, the built workspace and the Docker socket on the
host.

What we did not have: a database of its own on a random port for each run. That adds little here: `emptyTestDatabase`
already refuses a name that does not end in `_test`, the tests run one file at a time, and `compose.yaml` is needed for
the local stack anyway.

Verdict: refused. A second way to start the same two services, and no simpler one. Revisit if tests must run in parallel
against separate databases.

Not tried: the helper container Ryuk (`testcontainers/ryuk:0.14.0`, named by tag only in the library, and given the Docker
socket), which removes containers after a killed run. No telemetry was found in the library's code.
