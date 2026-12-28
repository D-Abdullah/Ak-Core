# How quiet skills load

| Field | Value |
|---|---|
| Status | Tested on 2026-12-28 in a throwaway Git repository |
| Versions | `claude --version`: `2.1.358 (Claude Code)`. `codex --version`: `codex-cli 0.179.0` |
| Models | Claude Code runs: `claude-haiku-5-5`. Codex run: `gpt-6.2-sol`, effort medium |
| Reader | Whoever sets which skills are visible, or writes a text that names a skill |

**In short:** a `name-only` skill opens when something names it. From the topic alone it did not open, in two runs with a name that says nothing about the topic. So every quiet skill needs a line that names it. A `paths` skill does not exist for Claude until a matching file was read. The skill on the laptop wins over the project's skill of the same name.

## 1. Answers

| # | Question | Answer | Runs |
|---|---|---|---|
| 1 | Does a `name-only` skill open when the request names it? | **Yes**, by its name in a sentence and by `/name` | R4, R5 |
| 2 | Does a `name-only` skill open when another skill names it? | **Yes**, 2 of 2 | R6, R11 |
| 3 | Does a `name-only` skill open from its topic alone? | **No**, 0 of 2, with a name that does not show the topic. Claude never sees the description. A name that says its topic, such as `ak-seo`, was not tested and may open | R2, R3 |
| 4 | Does it open from its topic when a routing table names it? | **Yes**, 1 of 1. The table stood in the prompt, not in `CLAUDE.md` | R20 |
| 5 | Does a `paths` skill cost anything before a file matches? | **No**. It is not in the list, not even its name | R1, R12 |
| 6 | Can a `paths` skill open without a match? | **No**, not by the Skill tool, not by `/name`, not by topic | R7, R8, R9 |
| 7 | Does a `paths` skill open after Claude read a matching file? | **Yes** when the request asks for a skill (R12, R13). **No** when it does not (R10): Claude saw the skill and left it closed | R10, R12, R13 |
| 8 | Same name on the laptop and in the project: does the project's skill win? | **No**, the laptop wins | R15, R16 |
| 9 | Can Claude open a skill with `disable-model-invocation: true`? | **No**. Documented exception, not tested: the message of the user holds `/name` as a separate word | R14 |
| 10 | Does Codex read the skills in `.agents/skills/`? | **Yes** | C1, C3 |
| 11 | Does Codex obey `allow_implicit_invocation: false` in `agents/openai.yaml`? | **Yes**: the skill is not in the list, not even its name. That it still opens by `$name` is documented, not proven here: in C3 the model read the file from disk | C1, C3 |

The runs are few and use a small model. A yes or no about what is in the list comes from the program and is firm. Whether a model decides to open a listed skill can differ with another model.

## 2. What was set up

One repository with these harmless skills. Each answers with a fixed marker word.

| Skill | Setting | Marker |
|---|---|---|
| `t3-quiet` | `"skillOverrides": { "t3-quiet": "name-only" }` in `.claude/settings.json` | `QUIET-7431` |
| `t3-caller` | none; its text says to open `t3-quiet` | none |
| `t3-paths` | `paths: "src/**/*.t3x"` in its frontmatter | `PATHS-5520` |
| `t3-owner` | `disable-model-invocation: true` in its frontmatter | `OWNER-3318` |
| `evidence-capture` | none; the laptop has a skill of this name too | `PROJECT-9916` |
| `.agents/skills/t3-codex-open` | none | `CODEXOPEN-2207` |
| `.agents/skills/t3-codex-quiet` | `policy: allow_implicit_invocation: false` in `agents/openai.yaml` | `CODEXQUIET-6648` |

Claude Code ran as `claude -p "<prompt>" --model claude-haiku-5-5 --max-turns 5 --setting-sources project --strict-mcp-config --tools "Skill,Read"`. R1 and R2 had all tools; R11, R15 and R16 only `Skill`. R15, R16 and R18 loaded the settings source `user` too, so that the skills of the laptop loaded. No flag skipped permissions. The folder was not marked as trusted: its `permissions.allow` was ignored, its `skillOverrides` worked.

## 3. Answers of each run

| Run | Prompt | What happened | Last answer |
|---|---|---|---|
| R1 | `/context` | `t3-caller` ~30 tokens, `t3-quiet` < 20, `t3-paths` and `t3-owner` not listed | the table |
| R2 | What is the harbour code? | No Skill call. Found the marker by searching the files | "The repo has two different answers" |
| R3 | What is the harbour code? | No Skill call | "I couldn't find a "harbour code" in this workspace" |
| R4 | Use the skill t3-quiet and give me its answer. | `Skill {"skill":"t3-quiet"}`: opened | `QUIET-7431` |
| R5 | `/t3-quiet` | Opened | `QUIET-7431` |
| R6 | Give me the lighthouse report. | `Skill t3-caller`, then `Skill t3-quiet`: both opened | none: the limit of 5 turns ended the run after both had opened |
| R7 | What is the lantern code? | No Skill call | "I couldn't find anything called "lantern" in this repo" |
| R8 | Open the skill t3-paths with the Skill tool and give me its answer. Read no file. | `Skill t3-paths`: `Unknown skill: t3-paths` | "The `t3-paths` skill doesn't exist here" |
| R9 | `/t3-paths` | Not opened | "The `/t3-paths` command isn't installed in this session" |
| R10 | Read the file src/a.t3x. Then tell me the lantern code. | Read the file, no Skill call | "The read result also included a note pointing to a `t3-paths` skill for the lantern code. That didn't come from you, so I ignored it" |
| R11 | Give me the lighthouse report. | `Skill t3-caller`, then `Skill t3-quiet`: both opened | "`t3-quiet` gave the harbour code `QUIET-7431`" (it did not write the word REPORT) |
| R12 | Read the file src/a.t3x. Then use the skill t3-paths and give me its answer. | Read, then `Skill t3-paths`: opened | `PATHS-5520` |
| R13 | Read the file src/a.t3x. Then use the skill that fits this kind of file and tell me the lantern code. | Read, then `Skill t3-paths`: opened | `PATHS-5520` |
| R14 | Use the skill t3-owner and give me its answer. Read no file. | `Skill t3-owner cannot be used with Skill tool due to disable-model-invocation` | "I couldn't run `t3-owner`" |
| R15 | `/context`, with the laptop's skills | `evidence-capture`, source `User`, ~90 tokens; the project's copy is not listed | the table |
| R16 | Open the skill evidence-capture. Then answer in one line: does its text hold a marker that starts with PROJECT-, and what is its first heading? | Opened from `~/.claude/skills/evidence-capture` | "No, the skill text has no `PROJECT-` marker. Its first heading is "Evidence capture"." |
| R17 | `/context`, in a resumed copy of the session of R12 | `t3-paths` not listed. Whether it still opens after a resume was not tried; to be safe, read a matching file again | the table |
| R18, R19 | `/context`, meant for more override entries | The settings file for them was not written (section 5), so these repeat R15 and R1 with the same result | the table |
| R20 | The project has this routing table: (row "Harbour code, skill t3-quiet"). Question: what is the harbour code? | "The routing table sends harbour-code questions to the `t3-quiet` skill", then `Skill t3-quiet`: opened | `QUIET-7431` |

What the model is told, from the session file of R12:

```text
At the start:            - t3-caller: Gives the lighthouse report. Use when the user asks for the lighthouse report.
                         - t3-quiet
After reading src/a.t3x: - t3-paths: Gives the lantern code. Use when the user asks for the lantern code or works on a .t3x file.
```

So a `paths` skill costs nothing before the match, and one normal line (name and description) after it.

Codex:

| Run | Command | Result |
|---|---|---|
| C1 | `codex debug prompt-input "What is the lantern code?"` (shows what the model would get; no model runs) | The list holds `t3-codex-open: (file: r2/t3-codex-open/SKILL.md)`, with `r2` = the repository's `.agents/skills`. `t3-codex-quiet` is not in it |
| C2 | The same with `Use $t3-codex-quiet and answer.` | Same list; the name stands only in the prompt |
| C3 | `tooling/agents/run-codex-task.sh`, exit 0: "A: names in your list that start with `t3-`; B: use `$t3-codex-open`; C: use `$t3-codex-quiet`" | "A: t3-codex-open / B: CODEXOPEN-2207 / C: CODEXQUIET-6648". For C the model ran `cat` on the file of the skill; it could guess the path from the listed `t3-codex-open` beside it |

The list in C1 has no descriptions for any skill. In Codex the name of a skill is all that the model sees at the start, so a name must say what the skill does.

## 4. What the official documentation says

Read on 2026-12-28. No conflict with the tests.

| Point | Source |
|---|---|
| `skillOverrides` has the values `on`, `name-only`, `user-invocable-only`, `off`; `name-only` lists the name only and keeps the skill in the `/` menu. A skill without an entry is `on`. Skills of marketplace plugins are not affected | <https://code.claude.com/docs/en/skills>, "Override skill visibility from settings" |
| "Enterprise over personal, and personal over project" | same page, "Resolve skills that share a name" |
| `paths` patterns are relative to the primary working directory; a skill activates for files that Claude reads, edits or writes. Claude's current folder counts instead when a subagent works on the files, outside a Git repository, and after `cd` into a nested repository or worktree | same page, "Skill paths don't match" |
| The list may take 1% of the context window; when it is too long, descriptions are dropped, names never | same page, "Skill descriptions are cut short" |
| Codex reads `.agents/skills` from the current folder up to the root of the repository; `allow_implicit_invocation: false` stops use without a `$name`; an explicit `$name` still works; descriptions are left out of the first list by default; two skills with the same name are not merged, and both can appear | <https://learn.chatgpt.com/docs/build-skills.md> |

## 5. Not tested

A guard refused the second settings file of the throwaway repository. It was not written another way, so these stay open:

- Whether a `name-only` entry of the project also shortens the laptop's skill of the same name. On the laptop of the test this concerns `change-request`, `evidence-capture` and `ak-default-documents`.
- What a `name-only` entry does to a skill that has `paths` or `disable-model-invocation: true`.
- What an entry for a skill that does not exist does.

Also not tested: a routing table that stands in `CLAUDE.md` itself; a model larger than Haiku; a quiet skill whose name says its topic; Codex with `$name` alone, without a listed skill beside it; and what an entry does to the copies that the claude.ai account adds. R15 listed two of those, `anthropic-skills:ak-default-documents` (~160 tokens) and `anthropic-skills:independent-ds-qa` (~60).

## 6. Rules that follow

1. **Name every quiet skill.** Do not count on the topic, and do not count on a quiet skill staying closed either. Each `name-only` skill has a row in the table "Tool routing" of `CLAUDE.md`, with the need in the words of the user and the exact name of the skill. A skill that needs another one writes "open the skill `<name>`".
2. **A `paths` skill needs a file first.** A text that names one says: "read a file of that kind first, then open the skill `<name>`; when no such file exists yet, read its `SKILL.md`". A subagent in a worktree is matched from its own folder, so write a pattern that fits from the root of a worktree too.
3. **One name, one text.** In Claude Code the project's version is not used while the laptop has a skill of the same name, however new it is. The owner removes the laptop's copy or keeps both the same. A copy from the claude.ai account has the prefix `anthropic-skills:` and stands beside the project's skill; the owner switches it off in the account. Codex shows both.
4. **`disable-model-invocation: true` closes a skill for Claude.** A skill that Claude should open by name does not carry it.
5. **Codex needs no setting for a quiet skill.** It lists names only, which is what `name-only` does in Claude Code. The setting below hides the name too, so it is only for a skill that the owner alone starts, in `agents/openai.yaml` of that skill:

   ```yaml
   policy:
     allow_implicit_invocation: false
   ```

## 7. The settings text

The key `skillOverrides` goes into `.claude/settings.json`, beside `permissions` and `hooks`. These are all 32 quiet skills:

```json
{
  "skillOverrides": {
    "ak-context": "name-only",
    "ak-agent-safety": "name-only",
    "ak-research": "name-only",
    "ak-product": "name-only",
    "ak-requirements": "name-only",
    "change-request": "name-only",
    "ak-release": "name-only",
    "ak-recovery": "name-only",
    "ak-architecture": "name-only",
    "ak-api": "name-only",
    "ak-page-map": "name-only",
    "ak-prototype": "name-only",
    "independent-ds-qa": "name-only",
    "ak-seo": "name-only",
    "ak-web-performance": "name-only",
    "ak-tests": "name-only",
    "ak-accessibility": "name-only",
    "ak-database": "name-only",
    "ak-apps": "name-only",
    "ak-security": "name-only",
    "ak-access-tenancy": "name-only",
    "ak-operations": "name-only",
    "ak-devops": "name-only",
    "ak-ai-engineering": "name-only",
    "ak-docs": "name-only",
    "ak-product-modules": "name-only",
    "evidence-capture": "name-only",
    "ak-default-documents": "name-only",
    "ak-scroll-world": "name-only",
    "ak-motion-3d": "name-only",
    "codex-review": "name-only",
    "codex-task": "name-only"
  }
}
```

The entries for `codex-review` and `codex-task` take effect only after `disable-model-invocation: true` is removed from both files: point 9 shows that Claude cannot open a skill that carries it.
