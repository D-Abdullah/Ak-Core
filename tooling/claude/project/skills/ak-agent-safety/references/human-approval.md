# A person in the loop, in a product with an agent

A copied project has no AI feature; this is for the day it gets one (`ak-ai-engineering`).

## Which step waits

| Step | Waits for a person |
|---|---|
| Read, search, sort, prepare a draft that only the user sees | No |
| Pay, refund, change a price | Yes |
| Send a message or a file, publish, speak to a customer in the company's name | Yes |
| Delete or overwrite, change rights or accounts, anything that cannot be undone | Yes |

Ask rarely enough that each question is read. A person who confirms fifty times a day confirms without looking: narrow the agent's tools instead. An agent that reads outside text and also holds private data and a way to send gets the question, or loses one of the three.

## What the person sees

In their language, Arabic or English (`ak-copy-ar-en`):

- the action in plain words, the target by name, amounts with their currency
- the whole content that leaves, as it will be sent, not the model's summary of it
- what changes, whether it can be undone, and what happens on "no"
- what made the agent propose it, shown as outside text
- approve, change and reject, with none chosen in advance

## What the server holds

The model and the page alone hold none of this.

1. The proposal is stored with its exact parameters before it is shown. An approval names that record. One changed parameter is a new proposal.
2. The right and the tenant of the approver are checked on the server at the moment of approval (`ak-access-tenancy`).
3. At execution it is checked again: still allowed, still the same price, stock and recipient? If not, ask again.
4. It runs once. Two presses, two approvers at the same time and a job that runs again lead to one execution: the start is one conditional update in the database that succeeds only from "approved". A stop between the outside call and the note of it is the hard case: give the outside call a key made from the proposal when that service accepts one; when it does not, mark the proposal "unknown" and let a person look. Never call again on a guess.
5. A proposal expires. No answer does nothing.
6. Who, what, when, the decision and the outcome are recorded (`ak-product-modules`).
7. The model has no tool that approves and cannot write the record.
8. A switch turns the agent's actions off without a release.

## Tests

Nothing runs without an approval; a second approval does nothing; a changed parameter needs a new one; a user of another tenant cannot see or approve it; an expired proposal does nothing; a stop in the middle does not send twice.

Goes on in `ak-database` (the record), `ak-backend` (the job) and `ak-tests`.

Source: OWASP Top 10 for LLM Applications, the entry Excessive Agency (LLM03 in the 2026 edition), <https://genai.owasp.org/top-10-for-llm-applications-2026/>. Read on 2026-12-28.
