# The checks on GitHub

A copy brings two workflows. Read them before you change or explain a check; they are short.

| File in `.github/workflows/` | When | What it runs |
|---|---|---|
| `ci.yml` | A pull request, and each push to `main` | Secrets, links, documents, language, then `docker compose run --rm --build tools` (lint, types, tests, module borders) |
| `pull-request-text.yml` | A pull request is opened, edited or gets commits | The language of its title, its text and its branch name |

`.github/dependabot.yml` asks for updates of packages, images and actions each week. **None of this has run on GitHub yet:** read the first run of the project, step by step, before you call it a check.

Agents do not write in `.github/workflows/`: the guards refuse it. Prepare a change elsewhere, for example `ci.yml.proposed` in your working folder, and let a person put it in place.

## What the project can add

`ci.yml` does not start the application. These steps do, after the step "Verify"; the first thing to measure is how much longer a run takes:

```yaml
      - run: docker compose up --build --wait
      - run: node .claude/skills/ak-devops/check-images.mjs
      - run: bash scripts/app/flow-test.sh
      - if: failure()
        run: docker compose logs --no-color --tail 200
```

## Rules for a change

- A pipeline runs the commands of the project, so that a person can repeat a red step on their own machine.
- Rights stay `contents: read`. A job that needs more gets it alone, and says why.
- Every new action gets the full SHA of a release with the version beside it, because a tag can be moved. Read it from its repository (`gh api repos/<owner>/<action>/git/ref/tags/<tag>`; an annotated tag needs one more step to its commit).
- What a person typed (title, text, branch name) reaches a shell only through `env:`, never as `${{ … }}` inside `run:`.
- Runs of `main` do not share a concurrency group: GitHub replaces a waiting run with a newer one, and the replaced commits would never be checked.
- The logs of the local stack hold no secret of a real system. A job that gets one does not print logs without a look at what they hold.
- The minutes of a private repository are limited by the plan of the account: read the current figure at GitHub, and date it.
- A run blocks no merge until the owner makes it a required check. A deploy job and a repository secret are the owner's too.

Sources, read on 2026-12-28 and 2026-12-29: <https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax> (`permissions`), <https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions> (full commit SHA), <https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency> (waiting runs). Not confirmed: a run on GitHub. The commands were run on a developer machine.
