# Contributing to AK-Core

Thank you for your interest. One person maintains this project, so no response time is promised.

## Propose a change

1. For anything large (a new component, a change of behaviour, of a token name, of a rule or of the specification), open an issue first and wait for an answer. A small fix needs no issue.
2. Fork the repository and make a branch from `main`.
3. Make the smallest change that solves the problem. Add or update a check when behaviour changes. Never weaken or delete a test to make it pass.
4. Run the checks below.
5. Open a pull request that says what changed, why, and how you verified it. Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

The owner reviews and merges. The specification in `docs/spec/` changes only through a [change request](docs/change-requests/README.md) that the owner approves.

## Checks

Use the Node version in `.nvmrc`. From the root of the repository:

```bash
node tooling/validators/check-references.mjs
node tooling/validators/scan-secrets.mjs
node tooling/validators/check-language.mjs
node tooling/validators/check-root.mjs
```

| You changed | Also run |
|---|---|
| A script in `tooling/validators/` | `node --test 'tooling/validators/tests/*.test.mjs'` |
| The project copy, or you added a file anywhere | `node --test tooling/copy/copy.test.mjs` |
| The hooks in `.claude/hooks/` | `.claude/hooks/tests/test-hooks.sh` |
| A skill: edit it in `tooling/claude/project/skills/`, never in `.claude/skills/` or `.agents/skills/` | `node tooling/skills/sync.mjs` (writes both; commit them with `tooling/skills/sync-state.json`), `node tooling/skills/check-all.mjs`, `node tooling/skills/catalog.mjs` and `node --test tooling/skills/skills.test.mjs tooling/skills/catalog.test.mjs` |

A new file needs one rule in `tooling/copy/manifest.json`, which says whether a project copy gets it.

For the design system, edit `design/ak-default/source/`, never a generated file. In `design/ak-default/qa/`:

```bash
npm ci
npx --no-install playwright install chromium
npm run build
npm run typecheck
node run.ts --only <Card>
```

Then, after `git add`, run `tooling/validators/ds-checksums.sh` from the root and add the new checksum list.

If a check cannot run on your machine, say so in the pull request. It does not count as passed.

## Rules

- **Licence:** your contribution is released under the [MIT License](LICENSE) of this project. Send only work that you may release this way. Name the source and licence of anything taken from others.
- **Language:** English only, in files, commits, issues and pull requests. Arabic is allowed only as product content, such as the Arabic texts of the design system and test data.
- **Not accepted:** secrets, keys or tokens; personal data; client names, client data or rules that fit only one client; dependencies without an exact version.
- **Security problems:** do not open a normal issue. Follow [SECURITY.md](SECURITY.md).
- **Conduct:** see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
