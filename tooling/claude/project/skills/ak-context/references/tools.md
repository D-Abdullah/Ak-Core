# Claude Code and Codex: sessions, compaction and output

Read on 2026-12-28 from the official documentation. Installed then: Claude Code 2.1.358, `codex-cli` 0.179.0. Commands and limits change: check the page before you rely on one. The slash commands were not typed in a trial for this skill.

## Claude Code

| Topic | Fact | Source |
|---|---|---|
| Rewind | `/rewind` (or Esc twice on an empty prompt) restores code, conversation or both, or summarizes from or up to a point | <https://code.claude.com/docs/en/checkpointing> |
| What a rewind misses | A file that only shell commands changed stays; edits of most subagents stay; restoring code can discard later edits of others. It is no replacement for Git | same page, "Limitations" |
| Compact | `/compact [what to keep]` replaces history with a summary; it also runs by itself near the limit. `/autocompact <tokens>` sets when | <https://code.claude.com/docs/en/context-window> |
| After a compaction | Root `CLAUDE.md`, unscoped rules and auto memory load again. Rules with `paths:` and `CLAUDE.md` of subfolders return only on demand. Skill texts that were used come back cut to a limit, start of the file first. Paths of up to five recently changed files are given (2.1.345 or later) | same page, "What survives compaction" |
| New and old | `/clear` starts empty and keeps the old session. `claude --continue` reopens the newest one of this folder, `claude --resume` shows a list, `/resume` switches inside a session | <https://code.claude.com/docs/en/sessions> |
| What a resume lacks | Background shell commands are not restored. Launch flags such as `--add-dir` and `--mcp-config` are passed again | same page, "What a resumed session restores" |
| Branch | `/branch`, or `claude --continue --fork-session`. The same session in two terminals writes one transcript and can lose messages | same page, "Branch a session" |
| Kept how long | Transcripts and file snapshots are removed after about 30 days by default (`cleanupPeriodDays`) | both pages above |
| Fill level | `/context` | <https://code.claude.com/docs/en/context-window> |
| Long output | A command that succeeds shows about 30,000 characters inline, then a file path and a preview. A command that fails shows about 10,000 as start and end, with no file | <https://code.claude.com/docs/en/tools-reference>, "Output limits" |

## Codex CLI

| Topic | Fact | Source |
|---|---|---|
| Commands | `/compact` summarizes the chat; `/new` and `/clear` start a fresh chat; `/resume` reopens a saved one; `/fork` copies the chat; `/status` shows settings and token use; `/diff` shows the Git diff | <https://learn.chatgpt.com/docs/cli/slash-commands.md> |
| Rewind | That page names no rewind command. Use `/fork`, and Git for files | same page |
| From the shell | `codex resume`, `codex resume --last`, `codex resume --all` (all folders), `codex fork` | `codex resume --help`, installed version |
| Settings | `model_auto_compact_token_limit` sets when history compacts; `tool_output_token_limit` caps what each tool output keeps in history | <https://developers.openai.com/codex/config-reference> (read as search excerpts, not the whole page) |
