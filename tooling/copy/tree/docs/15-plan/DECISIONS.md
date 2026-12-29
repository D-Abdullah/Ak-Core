# Decisions and approvals

Every question, the answer, and every change of the plan, with its date. This is the only place for approvals. **Only the owner approves**, by pasting the start prompt of that version or by adding the line. When the prompt was the message of the owner, the session that got it writes the line. The session that planned, a subagent and a task branch never do.

An approval is one line in this form:

```text
- approved: MASTER-PLAN · by: owner · date: YYYY-MM-DD
```

A change of something already approved is a change request: its own section `### CR-<nnn> <title>` under "Decisions and changes", with `status: proposed` until the owner answers. The yes stands in that section as `status: approved`, not as an approval line (skill `change-request`).

An open question is one line. It keeps its phase from being ready. Use `all` for the whole plan.

```text
- open: P01 How long is a reservation held?
```

## Approvals

## Open questions

## Decisions and changes
