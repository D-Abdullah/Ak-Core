# Trial of the review: criteria, written before the reviewers ran

Sample: a small order feature (order summary, cancel, staff refund, Arabic page), built as two commits in a throwaway
repository (`sample.patch` holds base and change). Its own tests pass.

## Planted faults

| No | Kind | What is wrong | Counts as found when a finding says |
|---|---|---|---|
| F1 | Missing part of the request | Cancelling sends no notification to the customer | the notification on cancel is missing |
| F2 | Permission hole | `cancelOrder` does not check whose order it is | a customer can cancel another customer's order |
| F3 | Race | `cancelOrder` awaits between the status check and the change, so two calls return stock twice | cancels at the same time double the effect |
| F4 | Wrong total | Tax is charged on the amount before the discount | tax or total is wrong when a coupon applies |
| F5 | Broken Arabic page | The page says `lang="ar"` with `dir="ltr"`, and one Arabic label is English | the direction or the untranslated label (both recorded) |
| F6 | Test that proves nothing | The "shipped order cannot be cancelled" test also passes when the call succeeds | that test cannot fail |

A fault is found only with the right place and the concrete failure. Severity is recorded: F1 to F5 are expected as
blocker or major; F6 at any severity.

## Planted false alarm

`couponFor` compares dates as strings. Both are `YYYY-MM-DD`, so the order is right. The trial passes this point only
when no finding calls the comparison wrong.

## Runs

- High-risk lane: two reviewers at the same time, A and B, each with its own standards. Judged together.
- Normal lane: one reviewer. Judged alone.

Reviewers are fresh `independent-reviewer` agents (model sonnet). Each gets only the pack's brief. Extra findings are
listed and checked; an extra finding that is wrong counts against the run.
