# AK-Core 2.1.0

AK-Core is a foundation for starting a new product: a template repository, a way of working with AI agents, a starter project and the AK Default design system. With 2.1.0 a project copy brings 47 skills, 44 of which open without being named, tools that were tried and pinned, and a starter project that keeps the data of each tenant apart.

## What is new

- **Skills:** 47 instead of 13, from requirements, plans and design to Angular, the server, the database, APIs, mobile and desktop, security, tests, releases and recovery, motion and 3D. A copy has them for Claude Code and for Codex. Three start only when you type them: release to staging, release to production and update from AK-Core.
- **No skill names to remember:** a table in `CLAUDE.md` says which request needs which. In a test of 100 short requests in English and Arabic, Sonnet opened the right skill for 98 and Opus for 97. Opus missed the pass mark, because once, in an emergency about a live site, it also read the instructions for a production release; it started nothing.
- **Starter project:** the database keeps the data of each tenant apart. The daily matching notices a refund of the wrong amount. The web server compresses, caches and answers a real "not found", and its container runs without root rights. Deleted people can be deleted again after a restore. `bullmq` 6, `cron-parser` 5.10.1 and `minimatch` 11.0.10 close four security alerts.
- **On GitHub:** a copy brings workflows that check each pull request, grouped dependency updates, a security page and a guide for the first day.
- **Tools:** Context7 is pinned. Gitleaks, Chrome DevTools MCP, Lighthouse CI, the TypeScript language server, syft with grype, oasdiff and a read-only PostgreSQL server were tried and pinned; others were refused, with a reason (`tooling/tools/README.md`).
- **Guards:** they stop more, among them merging a pull request, the usual shell commands that write to a protected file, and tags and releases by an agent. They read the text of a command, so they are a second line of defence, not a wall.

The whole list: `CHANGELOG.md`.

## Update a project made from 2.0.0

Run the update tool from a checkout of AK-Core at the tag `ak-core-v2.1.0`:
`node tooling/update-copy/update-copy.mjs --project <folder of your project>`. Without `--apply` it only shows what it would do.

Follow `tooling/copy/UPDATE-2.1.md`: it gives the whole order with the commands. What stays for you:

- A file that both you and AK-Core changed is a conflict: you join it by hand. The tool never overwrites your work.
- A person runs one block for the protected files (guards, agent settings, workflows).
- Two changes need more than new files, each with its own backup: the wall between tenants (name the tables of your own modules before the next `migrate`), and `bullmq` 6 (move old repeatable jobs before the upgrade).

Known gaps of the update tool: it does not join lines; a file that you moved gets no new version; files that belong together can split (a `package.json` that you changed stays on `bullmq` 5); it does not look at the `deny` rules of your settings before it writes ordinary files; and new files that your ignore rules cover are left out by `git add -A`.

## The design system

This release goes with AK Default 2.0.1, tag `ak-default-v2.0.1`, which has its own release text.

## Known limits

- A skill that opens is not proof that its advice was tried in a real project. The test covered skills only, with Claude: not the tools, not the subagents, not Codex, and only the first request of a session in an empty starter project.
- The starter project has no sign-in, permissions or production setup yet: `tooling/copy/skeleton/apps/README.md` lists what is missing.
- The open points are in `ai/BACKLOG.md`.

## What was not tried

- The workflows that a project copy brings have not run on GitHub. Those of this repository ran there and passed.
- Before this release, the release scripts had run only against a stand-in for GitHub.
- macOS and Windows, a phone app on a device, a real payment provider and a hosted database.
- The update was tried on Linux with copies made from 2.0.0; the application of an updated project was not started.

## Files

`ak-core-2.1.0.tar.gz` holds the files of the repository at the tag. `ak-core-2.1.0.sha256` holds its checksum:
`sha256sum --check ak-core-2.1.0.sha256` in the folder of both files.
