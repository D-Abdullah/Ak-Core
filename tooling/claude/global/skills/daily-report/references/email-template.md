# The daily-report email

The **values** live in `config.json` (machine SSOT). This file explains them and shows the shape. If the two ever
disagree, `config.json` wins — two documents describing one thing is how the previous version drifted.

The shipped values are generic placeholders; the owner sets subject, greeting, area label and sign-off in the
installed `config.json`.

## Delivery

Text to copy and paste. **There is no mail integration and none is wanted** — `config.json` pins
`autoSend: false`. Never send, never offer to send, never write to an outbox. The draft is also saved to
`~/.claude/reports/YYYY-MM-DD.md` so it survives the terminal scrollback.

## Shape

```
Subject: Daily Report — 2026-08-11

Hi,

Summary of today's work on <area label>. <scope in one line + gate/push status>.

Shipped — <area or project>

- <outcome first, then why it matters. Numbers only where evidence backs them.>
- <…>

Shipped — <second area, when the day spanned more than one>

- <…>

Next:

- <only from open / blocked / unpushed entries>

Best,
<your name>
Senior Full-Stack Engineer
```

Group headings appear only when there is more than one group. When a single project's work fills the day, one flat
`Shipped:` list reads better than a heading over one group.

## Voice

Professional, plain, short sentences. Write for someone who does not read the code:

| Instead of | Write |
|---|---|
| RBAC / capability matrix | permissions |
| routes / screens in `apps/admin` | screens in the admin dashboard |
| 500 on `GET /admin/products` | the moderation queues returned a server error on every request |
| `turbo run lint typecheck` is green | the dashboard passes type checking and linting |
| unpushed on `ak-audits` | the commits are on the branch, unpushed, per our workflow |

Lead with the result, then the cause. State a blocker as a fact plus what it needs, never as an apology. Keep a
softened phrase honest: if the email says "overstated by a factor of fifty", be ready to give the real figure.

## Multi-day rollup

If a day passed without a report, the next one covers **every** unarchived day, newest first, with a date on each
group heading and `Summary of recent work …` in the opening line. Nothing is dropped and nothing needs catching
up by hand.

## What never appears in the email

Internal ids (`AD-014`, `FA-050`), file paths, branch names, shas, command lines, a colleague's name attached to a
defect, and any figure the validator could not source. All of that belongs in the worklog, which is for you.
