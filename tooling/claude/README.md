# `tooling/claude/` — canonical Claude Code configuration

| | |
|---|---|
| Purpose | The reviewed source of every Claude file that is installed somewhere else |
| Owner | The owner installs and applies; agents change these sources through a pull request |

| Path | Goes to | How |
|---|---|---|
| [global/](global/) | `~/.claude/` and related files of the owner's home | `tooling/install-agent-setup.sh`, `tooling/update-agent-setup.sh` |
| [project/](project/README.md) | `.claude/` of this repository; its settings and hooks are protected paths. The skills in `project/skills/` also go to `.agents/skills/` (Codex) | `node tooling/skills/sync.mjs` writes the skills to both places. The owner copies the rest in after an approved change request |
| [claudeai/](claudeai/README.md) | Skills in the claude.ai account | The owner uploads them |

Edit the source here, never the installed copy. `tooling/validators/check-agent-setup.sh` compares the two.

**Does not belong here:** rules of one client project, personal data, secrets, machine-local settings.
