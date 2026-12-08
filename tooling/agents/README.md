# Codex adapters (`tooling/agents/`)

Codex is reached only through these adapters (AK-CORE.md 23.3; CR-010). There is no Codex MCP server: `codex mcp-server`
was removed in Codex 0.154.0. Grok Build stays disabled until the AK3 ADR (D-12); there is no Grok adapter yet.

| File | Purpose |
|---|---|
| `run-codex-review.sh` | Read-only review. `diff <base-ref> <scope>` or `path <scope> <file>...`. Output JSON in `ai/runs/`, copy in `ai/reviews/`. |
| `run-codex-task.sh` | Scoped implementation in a new worktree on `agent/codex/<task-id>`; never commits, merges or pushes. |
| `build-prompts.sh` | Generates `prompts/<nn>-<NAME>.md` from `AK-Core-Master-Prompt.md` (default P21). Generated files are not edited. |
| `selftest/run-selftest.sh` | Self-test (a)–(d) with fixtures in `selftest/fixtures/`; evidence in `ai/prep/evidence/codex-selftest/`. |
| `../../schemas/review-findings.schema.json` | The only findings schema (Appendix A.2). |

## Verified environment (2026-12-06/07)

| Item | Value | Label / source |
|---|---|---|
| Codex CLI | 0.174.0 (standalone install; upgraded from 0.173.0 with `codex update`) | VERIFIED: `codex --version`, `ai/prep/evidence/prep-01/codex-upgrade-0.174.0.txt` |
| Profiles | `~/.codex/ak-review.config.toml`, `~/.codex/ak-task.config.toml` (canonical copies in `tooling/codex/`), selected with `-p` | VERIFIED: <https://learn.chatgpt.com/docs/config-file/config-advanced.md>, `ai/prep/research/codex-docs-2026-12-06.md` |
| Model | `gpt-6-luna` (review effort `high`, task effort `medium`) — temporary, owner on the ChatGPT Free plan (PD-004); revisit on plan change with `codex debug models` | VERIFIED locally 2026-12-06 |
| Flags used | `exec -p <profile> --sandbox read-only\|workspace-write -c approval_policy="never" --skip-git-repo-check --output-schema <file> -o <file> -C <dir> -` | VERIFIED 2026-12-06 against `codex exec --help` and <https://learn.chatgpt.com/docs/non-interactive-mode.md> |
| Not available | `codex exec -a` (no such flag), `--full-auto` (removed), `codex mcp-server` (removed 0.154.0), `codex exec review -p/-s` | VERIFIED 2026-12-06 |

## Safety properties

- Sandbox and approval policy are passed on the command line, so a project `.codex/` config in a reviewed (trusted) tree
  cannot widen them (PREP-01 review R-08).
- Reviewed material is wrapped in nonce-delimited markers and declared untrusted; findings that report injected
  instructions are surfaced to the owner.
- Review output is validated against the schema's structure before it is copied to `ai/reviews/` (exit 4 otherwise).
- Task runs: network off unless `AK_CODEX_NETWORK=1`; the worktree is never removed by the adapter; Claude Code reviews,
  commits on the task branch and opens a PR.
- Exit codes: 0 ok · 2 usage · 3 Codex failed · 4 invalid output · 124 timeout (`AK_CODEX_TIMEOUT`).

## When to use what

| Situation | Use |
|---|---|
| Before merging significant work, before every gate | `run-codex-review.sh diff origin/main "<scope>"` (+ `independent-reviewer` for auth, money, permissions, migrations, agent configuration) |
| Documents, plans, change requests | `run-codex-review.sh path "<scope>" <files>` |
| Second implementer for a task with written acceptance criteria | `run-codex-task.sh <task-id> <prompt-file>` |
| Interactive back-and-forth with Codex | not provided (no MCP server); write a task or review prompt file instead |
