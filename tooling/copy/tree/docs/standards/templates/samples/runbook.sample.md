# Sample: runbook

Invented product. It shows how the template is filled in.

```markdown example
# RB-01 Restore the database
When to use it: data is lost or wrong.
Steps: 1. stop the worker. 2. restore the last backup into a new database. 3. compare the newest items. 4. switch over.
Check: a new reservation works.
Go back: switch to the old database, which was not changed.
```
