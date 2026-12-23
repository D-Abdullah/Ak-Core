# `tooling/codex/` — canonical Codex configuration

| | |
|---|---|
| Purpose | The reviewed source of the Codex files in `~/.codex/` |
| Owner | The owner installs with `tooling/install-agent-setup.sh --with-codex` |

| Path | Content |
|---|---|
| `config.toml` | Interactive use |
| `ak-review.config.toml` | Profile of the read-only reviewer |
| `ak-task.config.toml` | Profile of scoped tasks in a separate worktree |
| `research.config.toml` | Profile of research sessions |
| `AGENTS.global.md` | Global instructions for Codex, installed as `~/.codex/AGENTS.md`. The name keeps it from being read as an instruction file for this folder |
| [rules/](rules/) | Command rules, with their tests |

Codex is called only through [`tooling/agents/`](../agents/README.md).

**Does not belong here:** login data, session logs, rules of one client project.
