# `tooling/` — scripts and canonical agent configuration

| | |
|---|---|
| Purpose | Tools that set up the agents, reach Codex and check the repository |
| Owner | The Orchestrator maintains; the owner runs everything that changes a home folder |

| Path | Content |
|---|---|
| [agents/](agents/README.md) | The only way to reach Codex: review and task adapters, their self-test, the unattended launcher (locked) |
| [claude/](claude/README.md) | Canonical Claude Code configuration |
| [codex/](codex/README.md) | Canonical Codex configuration |
| [evals/](evals/README.md) | Evaluation set for the way of working |
| [global-settings/](global-settings/README.md) | Changes to the global settings of the owner, one part at a time, with undo |
| [lib/](lib/README.md) | Code shared by the setup scripts |
| [tests/](tests/README.md) | Tests of the setup scripts |
| [validators/](validators/README.md) | Checks of the repository, the agent setup and the design system |
| `agent-setup.inventory` | List of every file the installer places, with its mode and source |
| `backup-agent-setup.sh` | Encrypted backup of the agent setup |
| `install-agent-setup.sh` | Installs into an empty destination only |
| `update-agent-setup.sh`, `undo-agent-setup.sh` | Updates an installed setup in place; takes the last update back |

Each script explains its options in its first lines.

**Belongs here:** tools for building AK-Core. **Does not belong here:** product code (later under libs/ and apps/), test output
(`ai/prep/evidence/`), secrets.
