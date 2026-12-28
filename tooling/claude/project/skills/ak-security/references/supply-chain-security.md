# supply-chain-security

Packages of the program and of the build. Images, their digests, their software list and the history scan for secrets: `ak-devops`, container-supply-chain. Tools, connected servers and skills of agents: `ak-agent-safety`.

## What already stands

- Exact versions in every `package.json` and a lock file; the images install with `--frozen-lockfile`. pnpm itself is pinned with its checksum in `packageManager`.
- pnpm 11 by default takes no version younger than one day, no dependency of a dependency from a Git or archive address, and stops at an install script that `allowBuilds` in `pnpm-workspace.yaml` does not list. All listed ones are refused there.
- `overrides` in the same file raise two packages above a known advisory, each with its reason.

It does not catch a bad version that nobody reported within a day, and there is no pipeline: nothing runs by itself.

## Check on this machine

This is the review. It reads and sends nothing:

- `pnpm-lock.yaml`: which packages and versions are installed, and through which other each comes. `package.json` and `pnpm-workspace.yaml`: exact versions, overrides, which install scripts may run.
- A stored result of an earlier audit, with its date and the lock file it ran on. It says nothing about a package or version that came later.
- A list of parts from the lock file alone, on an image that is already built:

```bash
mkdir -p .scratch/_tmp && docker compose run --rm --no-deps -T tools pnpm sbom --lockfile-only --sbom-format cyclonedx > .scratch/_tmp/sbom.cdx.json
```

Image missing, or older than the lock file: do not run it, the list is "not checked". An older image lists its old lock file as if it were current, and a missing one makes Compose build and download. Building it is a step of its own.

## Asking outside about known holes

A step of its own, not part of the review. What leaves the machine: the name and version of every package that the lock file installs, also one that only this company has published, to the default package registry of the project. It needs a yes of the owner once for the project, written in `docs/15-plan/DECISIONS.md`. Without that yes it does not run, and the report says "not checked", never "no known holes".

```bash
docker compose run --rm --build --no-deps tools pnpm audit
docker compose run --rm --build --no-deps tools pnpm audit signatures
```

Both were read in pnpm's source and not run here: if the output is not a clear result, the report says "not checked".

Keep `--build`: the image holds the files as they were when it was built, so without it an old lock file is checked and reads as clean. A command that could not run is "not checked" too. Keep the output with its date: it is the stored result of the next review.

## An advisory

1. Which package and version, direct or through which other (`pnpm why <name>`)?
2. Is the weak part reached: which file imports it, with input from whom? Only in a build or test tool: say so, it still counts for the machine that builds.
3. Fix: raise our own version; where it comes through another package, an `overrides` line with the advisory and when to remove it. A major step is read first.
4. Not fixable now: write the risk, what limits it and a date, and ask the owner. Never remove a finding by ignoring it without that line.

## A new package

A new dependency needs a yes of the owner. Before asking, check: the exact name (a near name of a known package is a trap), who publishes it and since when, the licence (`ak-docs`), whether it runs an install script, what it brings with it. Add it with an exact version, and read in the lock file which new packages came along. A script in `allowBuilds` is switched on only after somebody read it.

## In a pipeline

An action is pinned by the full commit SHA of a release, with the fewest permissions (`ak-devops`, ci-cd-pipeline-engineering). A signed list of parts and signed images are not set up; adding them is a decision.

Sources, read on 2026-12-28: pnpm 11.29.1, settings `minimumReleaseAge`, `blockExoticSubdeps`, `strictDepBuilds`, `allowBuilds` and the commands `audit`, `audit signatures`, `sbom` and what `audit` sends, read in its source at <https://github.com/pnpm/pnpm/tree/v11.29.1>.
