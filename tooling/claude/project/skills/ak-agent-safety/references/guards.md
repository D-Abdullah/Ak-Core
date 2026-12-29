# What the guards stop, and what they do not

The guards catch mistakes of an agent. They are no lock and no sandbox: they look at the text of a command and at the path of an edit. **The rules of `AGENTS.md` hold whether a guard exists or not.**

| Guard | Where | Works for |
|---|---|---|
| Deny rules | `.claude/settings.json` | Claude Code |
| Check before a shell command | `.claude/hooks/guard-bash.sh` | Claude Code |
| Check before a file edit | `.claude/hooks/guard-paths.sh` with `.claude/hooks/protected-paths.conf` | Claude Code |
| Check after a file edit | `.claude/hooks/format-and-check.sh`: syntax only, no protection | Claude Code |
| Push hook | `.githooks/pre-push`: refuses a push to `main` or `master` | Git, only in a clone where a person has turned it on (`README.md`, first day) |
| `.codex/rules/` | Forbids approval commands only; loads when Codex trusts the project | Codex |

A repository without `.githooks/` has no push hook.

## They refuse

In a shell command, among others: naming key stores, credential files or `.env*` to read them; piping data into a shell; a recursive delete of the system, the home folder, a parent folder or `.git`; a push in another form than `git push origin <branch>` (`-u` is allowed), and every push to `main` or `master`; configuration given to Git on the command line; a change of the hook folder of Git; printing a GitHub token; merging a pull request through `gh`; making, moving, deleting or pushing a tag; making or changing a release; `find` that deletes or runs programs; dumping the environment; direct `codex exec`; a global install without an exact version; `@latest`; the SQL that drops a database or a schema; approval commands.

Through the edit tools: the paths in `.claude/hooks/protected-paths.conf`, among them the root `AGENTS.md` and `CLAUDE.md`, the settings and hooks in `.claude/`, `.mcp.json`, the workflows in `.github/`, and every `.env*`. The usual shell commands that write, move or remove a file (a redirect, `sed -i`, `cp`, `rm`) are held against the same list.

Some of these are refused also when the owner said yes, such as dropping a database. Then the person does it.

## They do not stop

- **Other tools.** Before a tool runs, a hook of the project looks at shell commands, at file edits and at a plan that is handed over (`ExitPlanMode`). No hook looks at anything else: connected servers (a browser, a database, mail), web fetch and search, the reading tools, starting subagents. There only the deny rules and the permission mode of the session apply.
- **Some files that steer agents:** the skills in `.claude/skills/` (but for the plan script of `ak-plan`) and the `AGENTS.md` files of the areas, such as `apps/api/AGENTS.md`, are not protected. The review of a batch looks at every change of them.
- **Many shell commands that do harm:** deleting folders inside the project, throwing away uncommitted work, a deploy, sending a file or data with a program, a migration or the deletion of rows, removing the volumes of the local stack, adding a package.
- **What a program does after it starts:** a script, a test, an install step or a container is not read by the guards.
- **Other agents.** The hooks and settings in `.claude/` belong to Claude Code. For Codex, `AGENTS.md` and its own sandbox and approval settings apply.
- **People.** The guards stop agents, not the team. A private repository on the free GitHub plan has no protected branches, so no server rule stops a push.

The settings of a person decide how much else is asked: in some permission modes commands run without a question. So "it ran" never means "it was allowed".

The documentation of Claude Code says it in its own terms: a deny or ask rule for a command "isn't a security boundary around the program".

## When a guard refuses, or misses

- Refused: the step is over. Report it (`SKILL.md`, permission guard).
- Refused although the work is correct, or something passed that should not: tell the owner in private, not in a public issue: the step, what happened, what you expected.
- A guard is changed by a person only. When asked, write the proposal as a patch outside the protected paths and apply nothing. The guards have their own test, `.claude/hooks/tests/test-hooks.sh`, for the person who applies a change.

Sources, read on 2026-12-28: <https://code.claude.com/docs/en/permissions>, <https://code.claude.com/docs/en/hooks>.
