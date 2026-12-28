# A first workflow

A copy has none. This one runs the checks that already exist. A person puts it in `.github/workflows/ci.yml`: the guards keep agents out of that folder. Prepare it elsewhere, for example `ci.yml.proposed` in your working folder.

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  verify:
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    steps:
      # v7.0.1. A full commit SHA, because a tag can be moved.
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          persist-credentials: false
      - run: docker compose run --rm --build tools
      - run: docker compose up --build --wait
      - run: node .claude/skills/ak-devops/check-images.mjs
      - run: bash scripts/app/flow-test.sh
      - if: failure()
        run: docker compose logs --no-color --tail 200
```

- It builds everything on each run; the first thing to measure is how long that takes. Add a cache only after that.
- The logs of the local stack hold no secret of a real system. A job that gets one does not print logs without a look at what they hold.
- Every new action gets the full SHA of a release, read from its repository (`gh api repos/<owner>/<action>/git/ref/tags/<tag>`; an annotated tag needs one more step to its commit), and the fewest `permissions` it needs.
- The minutes of a private repository are limited by the plan of the account: read the current figure at GitHub, and date it.
- The run blocks no merge until the owner makes it a required check.

Sources, read on 2026-12-28: <https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax> (`permissions`), <https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions> (full commit SHA). Not confirmed: this workflow has not run on GitHub. Its `run` commands were run once on a developer machine.
