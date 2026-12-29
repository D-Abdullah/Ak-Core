---
name: ak-devops
description: The machinery around the program - the local Docker stack, Dockerfiles and image pins, environment settings, checks on GitHub, the first start of a new clone and what it all costs. Use for "docker compose does not come up", "port is already allocated", "add a service", "update Node or the Postgres image", "harden the Dockerfile", "add an environment variable", "set up CI", "a new developer cannot start the project", "what will hosting cost". The same requests in Arabic count. Not for a running system that is slow or down (ak-operations), not for lost data or a restore (ak-recovery), not for a release (ak-release), and not for a security review (ak-security).
---
# ak-devops: the stack, the images, the settings, the checks

Read `apps/README.md` first: it owns the commands, the table of settings, the common faults and "Not set up yet". What exists is one development stack on one machine: `compose.yaml`, which includes `infra/docker/compose.local.yml`, one `infra/docker/Dockerfile` and `infra/caddy/Caddyfile.local`. There is no production setup, no TLS and no deploy job.

**Always stops for the owner:** `docker compose down --volumes`, any other removal of a volume or of data, anything that touches production, a paid service, and a new tool or dependency.

After every change here: `node .claude/skills/ak-devops/check-images.mjs` (tag and digest, one digest for one tag, health checks), then `docker compose up --build --wait` and `bash scripts/app/flow-test.sh`.

## ak-bootstrap

First start of a clone: Docker with Compose v2, Node as in `.nvmrc`, `jq`; then the commands of `apps/README.md`.

- `git config core.hooksPath .githooks` (the push hook) is run once per clone by a person; an agent asks.
- The open `FILL` marks in `README.md` and the documents belong to the owner. Do not invent them.
- Decisions go to `ak-architecture`, documents to `ak-docs`, agent setup to `ak-agent-safety`.

## docker-compose-environments

- Two stacks on one machine (second clone, worktree) need their own project name and port, in every command of that shell: `export COMPOSE_PROJECT_NAME=myapp-two WEB_PORT=47820`. Without the name, Compose takes the folder name, and two clones with the same folder name share containers and data.
- Only the web port is published, on 127.0.0.1. Do not publish the database or the queue to debug: `bash .claude/skills/ak-recovery/stack.sh psql` opens the database that the API really uses (after a recovery it is not `app`), and `stack.sh names` shows project, database and page.
- A new service gets: an image with tag and digest, `logging: *logging`, a health check, and `depends_on` with `service_healthy`, or `service_completed_successfully` for a job that ends. A tool that runs only on demand gets `profiles: ["tools"]`.
- `docker compose down` keeps the data.

## dockerfile-hardening

- `.dockerignore` is an allow list. A new root folder or file that the build needs gets a `!` line, or the build does not see it. Never widen it to `docs/`, `private/` or environment files.
- These images are for development: `server` keeps sources and development packages. A production image is a new final stage with only the built output and the runtime packages, a plan of its own for the owner.
- `server` runs as `node`, `web` (Caddy) as uid 10001, each service of the application with a read-only file system and no capability (`x-locked` in `compose.local.yml`). `bash infra/caddy/web-test.sh` checks `web`, `api` and `worker`.
- A secret never goes into `ARG`, `ENV` or `COPY`: it stays readable in the image.

## environment-configuration

A new setting of a program takes four places. A missed one gives a value that never arrives:

1. The schema: `commonSettings.extend({...})` in that program's `main.ts` (`readSettings` of `@app/platform`).
2. `environment:` of the service in `compose.local.yml`. Compose passes only what is listed there.
3. The table in `apps/README.md`.
4. A default that is safe for a developer machine. A secret gets none outside the local stack: `${NAME:?NAME is not set}` stops Compose.

A missing or wrong setting stops the process at the start and names it, never its value. Keep it that way: no value in a message or a log, no address with a password. A value that the owner changes while the product runs, per tenant, is not an environment variable: see the switches and settings in `apps/README.md`. A staging or production environment needs its own compose and Caddy files; do not grow the local ones into it.

## ci-cd-pipeline-engineering

A copy brings two small workflows in `.github/workflows/`: the checks of the project, and the language of a pull request. They have not run on GitHub yet, and they start no application. Agents do not write there: prepare a change elsewhere and let a person put it in place. What they run, what can be added and the rules: [ci-workflow](references/ci-workflow.md). A pipeline runs the commands of the project, not a second copy of them. A deploy job, a repository secret and a required check are the owner's.

## container-supply-chain

To raise an image:

1. Read the release notes. Take an exact tag, never `latest`.
2. `docker buildx imagetools inspect <image>:<tag>`: take the `Digest:` line at the top, which covers all platforms, not one below `Manifests:`.
3. Change every place. Node stands three times (`Dockerfile` twice, the `lock` service once), and its version also in `.nvmrc` and in `engines` of `package.json`. PostgreSQL and Valkey are in `compose.local.yml`, Caddy in the `Dockerfile`, the debug view in `tooling/debug-kit/stack.compose.yaml`.
4. Run the three commands above and `docker compose run --rm --build tools`; for PostgreSQL or Valkey also `bash scripts/app/outage-test.sh`.

A new **major** PostgreSQL cannot read the old volume: stop, and plan it with `ak-recovery`. The Playwright browser follows the lock file, not an image tag.

Known weaknesses of packages: `docker compose run --rm --build --no-deps tools pnpm audit` (`--build`, or an old lock file is checked; it sends the names and versions of the packages to the registry). Of images, syft 1.58.0 (software list) and grype 0.124.0 are the tried tools. A copy has neither: the project adds them, after a yes of the owner, with the checksum of the download. Then, for each image with its digest (an image built here: `docker:<name>` instead of `registry:`):

```bash
SYFT_CHECK_FOR_APP_UPDATE=false syft scan 'registry:<image@digest>' -o cyclonedx-json=sbom.cdx.json
GRYPE_CHECK_FOR_APP_UPDATE=false grype 'registry:<image@digest>'
```

Secrets in the Git history: gitleaks 8.30.1, added the same way: `gitleaks git . --log-opts=--all --redact=100 --no-banner`. A finding is reported, never copied; a leaked secret is changed, not only removed.

## developer-experience-golden-paths

One command for each daily act, the same for a person and a pipeline. They stand in `apps/README.md`; a repeated sequence becomes a script in `scripts/app/` and a row there. Before improving the start, measure it on a fresh clone and name the slowest step. No generator or template tool comes with a copy.

## cloud-finops-cost-governance

A copy has no hosting and so no bill. Measure first, on the running stack: `docker stats --no-stream`, `docker image ls`, `docker system df`; then requests, stored bytes and jobs per tenant, and the tokens of the agents and of any AI feature. Logs are bounded (10 MB, 3 files per service); keep a bound on everything that grows. A price stands only with its source and the date it was read, and the choice to pay is the owner's.

Sources for Compose and images, read on 2026-12-28: <https://docs.docker.com/compose/how-tos/project-name/>, <https://docs.docker.com/reference/compose-file/interpolation/>, <https://docs.docker.com/build/building/best-practices/>.
