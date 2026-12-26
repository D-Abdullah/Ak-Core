# Working rules (all projects)

How a piece of work is sized, checked, reviewed and ended. A repository's own rules (`CLAUDE.md`, `AGENTS.md`,
`.claude/`) win where they differ. These rules give no new permission: what needs the user's approval still needs it.

1. **Stay on the goal.** Work on what was asked. Prepare nothing for a later stage unless the user asks.
2. **Pick a lane first.**

   | Lane | When | Time for one slice | Review |
   |---|---|---|---|
   | Small | No behaviour change, or a local fix | 10 minutes, one related check | With the batch it belongs to |
   | Normal | A feature inside the approved scope | 45 minutes | One per batch |
   | High risk | Sign-in, permissions, money, secrets, migrations, deletion, releases, agent settings | As long as safety needs | Two separate reviewers |

   When the time is up, keep what passes its check and report the rest as its own slice. Never cut the scope in silence.
3. **A thin slice first.** Build the main path so that the user can see it, with a test. Then one pass for errors, empty
   and loading states, permissions, accessibility, right-to-left where it applies, and edge cases. Then stop.
4. **Checks.** Run the related tests after the last edit. Run them again only after a related change or a failure. Run the
   full suite once per pull request. "The tests could not run" is a failure. A behaviour change without a check is not done.
5. **One review per batch,** by someone who did not write it: another model when one is available, otherwise a fresh agent
   with its own context. It gets the task, the diff and the checks, not the reasoning of the writer. Do not wait for a
   model that has no usage left. Then one fix pass, and a re-check of those findings only. No third round: split it,
   simplify it, or write it down for later.
6. **What must be fixed now:** a proven defect that loses data, leaks a secret, opens access, reports false success, breaks
   accessibility or misses the request, and any real defect that a user or the next task will meet. The rest is for later.
7. **Clean start.** After two failed corrections of the same problem, stop. Start again in a fresh context with a better
   prompt that says what was tried and why it failed.
8. **Parallel work.** At most 4 writers and 10 agents at a time. One writer per set of files, each in its own worktree. One
   agent joins the results.
