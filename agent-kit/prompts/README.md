# `agent-kit/prompts/` — prompt files used by the tools

| | |
|---|---|
| Purpose | Prompts that a script sends to an agent |
| Owner | The Orchestrator. A change of a generated prompt starts in `AK-Core-Master-Prompt.md` |

| File | Source | Used by |
|---|---|---|
| `21-INDEPENDENT-REVIEW.md` | Generated from `AK-Core-Master-Prompt.md` (P21) with `tooling/agents/build-prompts.sh`. Never edited by hand | No script: the review adapter sends the prompt of the pack, `tooling/review/p21.md`, which holds the same words |
| `ds-audit-ak-default.md` | Written by hand | `tooling/validators/ds-codex-audit.sh`, as the scope text in the request of each review pack. The orders of the reviewer are `tooling/review/p21.md` |

The other prompts P00 to P44 are generated when a tool needs them.

**Does not belong here:** the prompt library itself (`AK-Core-Master-Prompt.md`), one-off prompts of the owner
(`docs/handoffs/`), prompts with client data.
