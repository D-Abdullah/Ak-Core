---
name: ak-context
description: Cares for the conversation itself - a light start, the choice to go on, rewind, compact or start new, recovery after a compaction or a lost session, a handover that another agent can take up, and long command output. Use for "the context is full", "should I compact or start a new chat", "the session was lost", "what did we lose after the compaction", "write a handoff", "this log floods the chat". The same requests in Arabic count. Not for where the work stands, "continue", "resume the work" or "what is next" (ak), and not for the proof of a finished result (evidence-capture).
---
# ak-context: no work is lost when a conversation ends

The chat is a work bench, not a store. What must survive stands in Git or in a file. `ak` says where the work stands and goes on; this skill keeps the conversation that does it healthy. Commands, limits and their sources: `.claude/skills/ak-context/references/tools.md`.

## ak-core-context-bootstrap

Start with little reading, in this order, and stop when you can name the next step:

1. The instruction files that loaded by themselves. Do not read them again.
2. `git status --short --branch` and `git log --oneline -8`.
3. The state file (`ai/HANDOFF.md`, or the one `AGENTS.md` names): the newest block only. If it names a leader or a single writer, follow that before the first write.
4. Of the plan it names: the section of your task, not the whole file.
5. Then only the files that the next step changes or calls. A question over many files goes to a read-only subagent that returns a short answer with `file:line`.

Check: you can say the task, its check and the branch, and each comes from a read of this session. Look at free disk space here too, when `AGENTS.md` asks for it.

## ak-core-context-budget

Choose by what the next step still needs. The user types the slash commands: name the one you recommend and why.

| Situation | Do | Before it |
|---|---|---|
| Same task, room left | Go on | nothing |
| The last turns went wrong: a bad approach, a huge read | Rewind to before them (`/rewind`) | Write down what was learned; look at Git, a rewind does not undo everything |
| Same task, long history whose conclusions matter | `/compact <what to keep>`, at a pause | The handover test below |
| Another task, a finished batch, or two failed corrections of one problem | New conversation (`/clear`) | State file brought up to date, a start prompt |
| A side try that may be thrown away | Branch (`/branch`, Codex `/fork`) | Say which branch owns the files: both write to the same folder |

- Where the project has `tooling/session/`, its meter says when: from 70% no new large task, from 80% or after a compaction the handover. `/context` (Codex `/status`) shows the number; never guess it.
- Save context at the source: search before reading, read the lines you need. Never drop a failure, a warning, an order of the user or evidence to save room.

## ak-core-context-recovery

After a compaction, a crash, a lost session or a change of agent. A summary is a pointer, not proof.

| Source | Trust | So |
|---|---|---|
| Git commits, files on disk, a check you run now | Facts | Read them |
| State file, plan, run log | True when written | Compare with Git |
| Summary, memory, old chat | A claim | Verify before acting on it |

1. If the old conversation still exists, resume it (`claude --resume`, `codex resume --all`) and have it write the handover. If not, go on.
2. `git status --short --branch`, `git worktree list`, `git stash list`, `git branch --all --sort=-committerdate -v`. Newer work is often on another branch or not committed.
3. For each worktree: `git -C <path> status --short --ignored`. Open each file that the state file names, and report a missing one: ignored files (briefs, reviews, run log) exist only where they were made, so a fresh clone lacks them.
4. What the state file may not know yet: `git log -1 --format=%h -- ai/HANDOFF.md`, then `git log --oneline <that>..HEAD`; the subjects show what was joined. For each task branch, `git log --oneline HEAD..<branch>` lists what is not joined. Empty means joined, or nothing committed: its worktree decides.
5. Each "done", "running", "waits" of the state file: done needs a commit or a result file, so find it, and run its check again if you build on it. A branch it names that Git lacks was deleted or never pushed: `git branch --all --list "*<id>*"`, `git log --oneline --all --grep "<id>"`. A running agent of an old session is not running until you see it. Read its worktree before you start it again.
6. Open pull requests (`gh pr list`), when there is a GitHub remote and a sign-in; else write "not checked".
7. An order of the user that only a summary holds: ask again before anything that costs money, deletes or publishes.

Report three lines: confirmed, not found, not checked. Where the state file and Git differ, say both.

## ak-core-handoff

Write the state file first, the message second. Another agent must be able to start from the files alone.

It holds: the goal; what is finished, with commit and check result; what runs, with branch, worktree and brief; what failed and why, so it is not tried again; decisions and orders of the user; open questions with a recommendation; the exact next step; what waits for the user. Link, do not copy. No secret.

**Test that nothing lives only in the chat.** Suppose the conversation is deleted now. Go through it and give each order, decision, finding, failed try and promise a place: a file and line, or a commit. No place: write it. Then `git status --short` in every worktree: commit, or name what stays uncommitted and why. A file in a temporary folder, the session scratchpad or an ignored folder is named as "this machine only".

The message has, in order: what the user has to do (or "nothing"); finished and next, two lines; a short start prompt that points to the state file and does not repeat it.

## ak-core-token-output-review

Long output stays out of the chat, and the failure stays visible.

```bash
mkdir -p .scratch
<command> > .scratch/<name>.log 2>&1; echo "exit $?"
grep -n -i -E 'fail|error|warn|skip' .scratch/<name>.log | head -40
tail -15 .scratch/<name>.log
```

- The exit code comes from the command itself: a pipe into `tail` or `head` hides it. Read the count of tests: zero is a failure.
- No match is not a pass: the exit code and the total line decide. When the matches are cut at 40, count them (`grep -c`) and read the rest.
- A tool that cuts long output on its own may keep no file of a failed command. A missing middle means: run again into a file.
- Never shortened: evidence for a release or a review, a diff under review, the text of an error that you act on or report, a security finding. Store it whole (`evidence-capture`) and quote the decisive lines with the path.
- A terse or compressing tool never decides what was a warning. Say when what you show is an excerpt.

## Hand over

```
Kept in: <state file, commits>
Only on this machine: <paths, or none>
Not committed: <what and why, or none>
Recommend: <go on, rewind, compact with "...", or new conversation>
```

## Common mistakes

- Continuing from the summary without one look at Git.
- A compaction in the middle of an edit, or a new conversation before the state file is written.
- "Tests passed" from the old chat, repeated as a fact of this session.
- A log read whole into the chat, or cut until the failure is gone.
