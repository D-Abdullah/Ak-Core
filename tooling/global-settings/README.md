# Global settings block

Seven small changes to the settings that Claude Code and Codex use in every project on this computer. Nothing is installed by having this folder: you choose the parts, and you run the commands. Which parts are already installed on a computer is not recorded here; a command without `--yes` shows what it would still change. Each part can be taken or left alone, in any order.

## The parts

"Undo" is the same for all: `node tooling/global-settings/undo.mjs --part <name> --yes`. The tests named in the last column are in [global-settings.test.mjs](global-settings.test.mjs); every part is also in the full run: apply all, apply again, undo all in three orders, compare every byte and file mode.

| Part | What | Why | Changes exactly | Undo | Tested how |
|---|---|---|---|---|---|
| `reply-style` | The current text of the `ak-report` reply style | The installed copy is from 2026-12-17, the one in this repository from 2026-12-25. So replies look different from folder to folder | `~/.claude/output-styles/ak-report.md` | `--part reply-style` | On the real older copy from Git, and on an empty home |
| `language` | Replies are always in English | The installed lines ask for the language of the user, and for Egyptian Arabic in Codex | One line each in `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md` | `--part language` | On the real older texts; a missing or doubled line is refused; later edits of yours stay |
| `working-rules` | Three lanes, one review per batch, when to run checks, time limits, a clean start after two failed corrections | They proved themselves here and are known only in this repository | New file `~/.claude/rules/working-rules.md` ([text](files/working-rules.md)) | `--part working-rules` | New file; refused when a file of that name is already there |
| `agent-models` | Sonnet at medium effort for writers; the model of your session at high effort for the leader, high-risk work and final reviews | Saves usage where a check catches mistakes, and spends it where none does | New file `~/.claude/rules/agent-models.md` ([text](files/agent-models.md)) | `--part agent-models` | Same as `working-rules` |
| `updated-copies` | The current reviewer agent and two script files of the daily report | The installed ones are older, see [below](#which-side-is-newer) | `~/.claude/agents/independent-reviewer.md`, and `ledger.mjs` and `lock.mjs` in `~/.claude/skills/daily-report/scripts/lib/` | `--part updated-copies` | On the real older copies; an edited copy is refused; a run cut off in the middle |
| `context-meter` | Tells a session at 70% of its context to start nothing large, and at 80% to hand over with a prompt for a new conversation | Without it a long session is compacted before it hands over | Two new files in `~/.claude/hooks/ak-session/`; one entry each below `hooks.SessionStart`, `hooks.UserPromptSubmit` and `hooks.PostToolUse` in `~/.claude/settings.json` | `--part context-meter` | The installed command itself is run with made-up conversations: both limits, compaction, subagents, window sizes, broken input |
| `owner-notice` | A desktop message with a sound when Claude Code waits for you | You can leave the screen while work runs | One new file in `~/.claude/hooks/ak-session/`; one entry below `hooks.Notification` in `~/.claude/settings.json` | `--part owner-notice` | The installed command itself is run with the sample input of the official documentation and stand-ins for the desktop tools. Not yet seen on a real desktop |

## The commands

They work only in a checkout that has this folder: on `main`, since pull request 35 was merged on 2026-12-28. Run them in a terminal, in the top folder of that checkout. Leave `--yes` out to see first what would change.

```sh
node tooling/global-settings/apply.mjs --part reply-style --yes
```

```sh
node tooling/global-settings/apply.mjs --part language --yes
```

```sh
node tooling/global-settings/apply.mjs --part working-rules --yes
```

```sh
node tooling/global-settings/apply.mjs --part agent-models --yes
```

```sh
node tooling/global-settings/apply.mjs --part updated-copies --yes
```

```sh
node tooling/global-settings/apply.mjs --part context-meter --yes
```

```sh
node tooling/global-settings/apply.mjs --part owner-notice --yes
```

To try a part on an empty folder instead of your home, add `--home <folder>`. The tests: `node --test tooling/global-settings/global-settings.test.mjs`.

## What the scripts promise

- They stop and change nothing when a file is not what they expect: edited by you, broken, or a link. The reason is printed.
- They never print a value from your settings file, only the names of the entries they add.
- The bytes from before are kept in `~/.config/ak-global-settings/`, readable only by you. This includes a copy of your settings file, with everything in it. The folder goes away when the last part is undone.
- A second run changes nothing. Undo gives back the exact bytes. If you changed the settings file in the meantime, undo removes only its own entries and your changes stay.
- A file of yours that is missing when you undo comes back with its old bytes. If you deleted the settings file and a new one exists by then, undo keeps the new one and removes the old copy.
- `settings.json` can get another layout (spaces, line breaks, the way a letter is escaped) when an entry is added; its content stays the same. A file whose content could not be kept, with the same key twice or with a number such as 1.0 or a very large one, is refused.

## Good to know before you choose

- **Run `tooling/update-agent-setup.sh` soon after `reply-style`, `language` or `updated-copies`.** The updater accepts a file only when it is the version it recorded last, or the version in the repository now. With any other version it refuses the whole update and names the file as "edited since install". There are two ways to get there:
  - The file in the repository changes after you applied the part and before you ran the updater. Way out: undo the part, then run the updater.
  - You undo the part after the updater ran. Way out: apply the part again before the next update. If the file in the repository has changed by then, `reply-style` and `updated-copies` refuse to apply; run the same command from a checkout of the older commit.
- **The check of the installed setup will complain until then.** After these three parts, `tooling/validators/check-agent-setup.sh` reports files that differ from its list. The updater also brings the new texts of these parts by itself; if you plan to run it anyway, skip all three.
- **`reply-style`** has an effect only when `ak-report` is the chosen output style, and after a restart.
- **`working-rules` and `agent-models`** reach Claude Code only; Codex does not read that folder. They are text that the model follows, not a lock.
- **`context-meter`** runs a short script after every tool call. It cannot see a window size given with `--autocompact` or by managed settings, a conversation that was resumed above 400,000 tokens, or a window that was raised for a large prompt; there it can speak too early. It stays silent in a project that has its own meter, as this one does. Its small notes in `~/.local/state/ak-context-meter/` stay after undo and can be deleted.
- **A run that is killed** (power cut, closed terminal) can leave two things. A lock: the next run names the file to delete. A half-written copy next to the target, named like the target with twelve letters and digits and `.tmp` at the end, such as `~/.claude/settings.json.0a1b2c3d4e5f.tmp`: nothing reads it, but it can hold your settings, so delete it. Then run undo for that part, or apply again.
- **`owner-notice`** works on Linux with `notify-send`; without it, it does nothing. Some terminals already show a message of their own, so you may see two. A simpler choice without this part is a terminal bell: the setting `preferredNotifChannel` with the value `terminal_bell`.

## Which side is newer

The repository, for all four files. Each installed file is byte for byte an older version from the history of this repository, so it holds no edits of yours.

| Installed file | Is the version of | Newest version here | What the newer one adds |
|---|---|---|---|
| `output-styles/ak-report.md` | `e73400d`, 2026-12-17 | `14d0844`, 2026-12-25 | The current reply style |
| `agents/independent-reviewer.md` | `e73400d`, 2026-12-17 | `99e15c1`, 2026-12-25 | Two lines about the review pack |
| `daily-report/scripts/lib/ledger.mjs` | `33ff695`, 2026-12-18 | `30bacd5`, 2026-12-23 | Stricter detection of gates |
| `daily-report/scripts/lib/lock.mjs` | `732ff56`, 2026-12-18 | `47d2be6`, 2026-12-23 | Recovers from a lock that a crash left behind |

## Left out, and why

| Left out | Why |
|---|---|
| Skills `ak-debug`, `ak-plan`, `ak-review`, `ak-copy-ar-en` | The `check.mjs` of each one fails in an empty folder: they need files of this repository, such as the debug kit, the plan scripts, the review scripts and the content glossary |
| `guard-bash.sh` | Already installed, and the same as its source |
| `guard-paths.sh` and its list of protected files | The list is about this project. Its general half, the secret files, is already in your global deny rules |
| The quick check at the end of a turn | Knows only this repository, and has called valid files broken |
| Rules for gates, roles, the design system and the English-only repository | They belong to this project |

## Official sources

All read on 2026-12-26, with Claude Code 2.1.358 installed.

| Fact used | Source |
|---|---|
| Hook names `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `Notification`; `matcher`, `timeout`, `additionalContext`; types of notification and the sample input | [hooks](https://code.claude.com/docs/en/hooks) |
| `notify-send` for a desktop message on Linux | [hooks guide](https://code.claude.com/docs/en/hooks-guide) |
| Built-in messages of terminals, `preferredNotifChannel` | [terminal](https://code.claude.com/docs/en/terminal-config) |
| `~/.claude/settings.json` counts for all projects; the key `hooks`; edits of hooks are picked up while running | [settings](https://code.claude.com/docs/en/settings), [reference](https://code.claude.com/docs/en/settings-reference) |
| Output styles need a restart | [output styles](https://code.claude.com/docs/en/output-styles) |
| `~/.claude/rules/` is read in every project | [memory](https://code.claude.com/docs/en/memory) |
| Model and effort of an agent | [subagents](https://code.claude.com/docs/en/sub-agents) |
| Window sizes, `autoCompactWindow`, `CLAUDE_CODE_AUTO_COMPACT_WINDOW` | [models](https://code.claude.com/docs/en/model-config) |
| Codex reads `~/.codex/AGENTS.md` in every project | [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) |
