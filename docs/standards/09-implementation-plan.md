# Implementation plan standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md).

## 1. What it is

The implementation plan says in which order the product is built and when each part is finished. A project has one master plan. It lives in its own folder, `docs/15-plan/`. A personal working plan of one session is not part of it.

- **Reader:** the owner for the first page, builders and agents for their task.
- **Written from:** the approved SRS, TRD and page map.
- **After reading, a person can:** name what comes next, what it waits for and how its end is checked.

## 2. Structure

| Item | File | Must contain | Finished when |
|---|---|---|---|
| Master plan | `MASTER-PLAN.md` | Goal, scope, rounds and phases in order, dependencies, risks | The owner can approve it from the first page |
| Round | `R1-name/README.md` | What the client gets in this release, its features and phases | Says what can be used at its end |
| Phase | `P01-name/README.md` | Goal, what can be seen at the end, waves, "done when" | Each wave has one line |
| Feature | `features/F001-name/README.md` | Plain words and one example; every part to finish, with its task or "not needed" and why | No part is left out in silence |
| Task | `T001-name.md` | Head: status, wave, role, owner, feature, requirements, needs. Then purpose, files, steps, check, done when, result | A builder who knows nothing of the talk can do it from the file |

## 3. Required IDs

| ID | Rule |
|---|---|
| `R1`, `P01`, `F001`, `T001` | Unique in the project, never changed and never used again |
| `FR`, `NFR`, `SEC` | A task and a feature cite them; they are not copied |

A project that arrives with its own IDs keeps them.

## 4. Rules

1. **Status is written in one place only:** the head of the task file.
2. **Cut by feature, not by layer.** A feature goes the whole way before it counts.
3. **A wave is a line in the task head,** not a folder. Two tasks of one wave do not share a file.
4. **Detail grows with the phase.** Task files are written for the next phase only.
5. **As few files as possible.** A file is made when somebody needs it.

The layout of the plan, its built pages and its checks are a separate piece of work; this page fixes what the parts must hold.

## 5. Quality checklist

| Check | Question | Who |
|---|---|---|
| IP1 | Does every requirement of the round have a feature and a task? | Reviewer |
| IP2 | Does every task have a check with its command and expected result? | Reviewer |
| IP3 | Is there no circle of tasks that wait for each other? | Reviewer |
| IP4 | Is there no open question in a task of the next phase? | Reviewer |
| IP5 | Can a second builder start the first task without asking? | Reviewer who did not write it |

## 6. Short sample

Invented product Toolshelf, as in the other samples.

```markdown example
# T003 Refuse an overlapping reservation
- status: planned
- wave: W01
- role: backend
- owner: developer A
- feature: F001
- requirements: FR-003
- needs: T001
Check: two requests at once, 100 rounds; one item each time.
Done when: the check passes and the refusal shows the next free day.
```
