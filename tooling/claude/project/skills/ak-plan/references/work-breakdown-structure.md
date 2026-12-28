# work-breakdown-structure

Round (a release), phase (something that can be seen at its end), wave (a line in the task head), task (one file). A feature crosses them: it says in plain words what a person can do.

- **Cut by feature, not by layer.** "All tables first" shows nothing to anybody.
- Each feature fills the table "What must be finished": every part has a task or "not needed" with the reason. Rules, permissions, both languages, offline and limits, logs, tests and the way back are the rows that get forgotten.
- A task: one owner, its own files, a check with a command and its expected result. Two tasks of one wave share no file.
- Write task files for the next phase only. Later phases stay a goal, a line per wave and the `- later:` lines of findings that were put off (ak-backlog in the skill).

Make them with `node scripts/docs/new.mjs round|phase|feature|task "<title>"`; then `node scripts/plan/check.mjs` names a feature without a task and a requirement without a feature.
