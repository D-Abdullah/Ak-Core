---
name: ak-ai-engineering
description: Prompts, agents and AI features that are changed with proof - a prompt with a version and a test set, fixed steps or an agent, and judging an answer without asking its maker. Use for "write a prompt", "improve this prompt", "the assistant answers wrong", "add an AI feature", "should this be an agent", "how do we test the AI", "compare two models", "the model costs too much". The same requests in Arabic count. Not for what an agent or a tool may do and for planted instructions (ak-agent-safety), not for a security review (ak-security), and not for code of one vendor's SDK when a skill for that vendor exists.
---
# ak-ai-engineering: change a prompt only against a test set

A copied project has **no AI feature, no model SDK and no evaluation tool**. Each is added, pinned, after a yes of the owner, who also chooses the provider and pays. A model name, price or limit stands only with its official source and the date it was read.

**Always stops for the owner:** a new provider or SDK, a paid run (say the number of calls first), data of real people or of a customer sent to a model, and a model that may act (write, send, pay, delete).

## prompt-engineering-and-versioning

A prompt that the product sends is code: a file beside the module that uses it, with a `version:` line, changed in a commit and reviewed. Never a string built in several places, and no secret in it.

Order of a change:

1. **Cases first.** The real kinds of input, then the hard ones: empty, Arabic, mixed Arabic and English, very long, a question it must refuse, text with a planted instruction, and a request for another tenant's data. Invented data. For each, what must be true and what must never appear.
2. Run the old prompt on them and keep the result. A project without a runner adds the one in [eval-runner](references/eval-runner.md).
3. Change one thing, run again, compare case by case. A case that passed and now fails blocks the change.
4. A fault found later becomes a case before it is fixed.

In the text: say the task, who reads the answer, the form of the answer and what to do when the input does not allow one ("unknown" is a valid answer). A rule that asks for a fact and a rule that forbids inventing it pull against each other: give the fact, or allow "unknown". Text from users, files and pages goes in as marked data, never as instructions; that marking is not a wall.

**The walls stay in the code.** Load only rows that this person may see, with the tenant set, before anything reaches a prompt (`ak-access-tenancy`). Check the answer against a schema, as any input from outside (`ak-api`). It never becomes SQL, a shell command or unescaped HTML, and it decides no permission and no amount of money.

**Cost and way back**, both written before the release:

- Calls per day × tokens per call, measured with the runner; a limit per tenant and a bound on retries and on the length of the answer.
- The call has a time limit. A failed call or an unusable answer has a visible state and keeps what the person typed. In a job the step may run again: it charges and writes once.
- Off switch: the feature can be turned off without a release (see the switches and settings in `apps/README.md`), and the earlier prompt version and model name can be restored. A new model is a change like a new prompt: same cases, both runs.

## agent-workflow-design

Take the first of these that does the job:

| Shape | When |
|---|---|
| Code, no model | The rule can be written down |
| One call with a schema | One judgement: classify, extract, draft |
| Fixed steps in code, a model in some | The steps and their order are known |
| An agent that chooses its steps | The path depends on what it finds, a check can tell whether it succeeded, and a wrong step can be undone |

For steps and agents, write down before building:

- **State:** what is stored after each step, so that a restart continues and does not repeat a payment or a message.
- **Handover:** the next step gets the goal, the data and the limits, not the talk that led there.
- **Stops:** done (checked by code), or a bound on turns, time and money, or a question for a person. An agent without a bound does not ship.
- **Tools:** the smallest set, each checking rights itself. Which step waits for a person, and what that person sees: `ak-agent-safety`.

For several coding agents on one repository, use `ak-run-waves`.

## agent-evaluation-harness

Judge without asking the maker: whoever wrote the prompt or the answer does not grade it.

1. **Code first:** schema, exact fields, forbidden strings, what was written or changed, which tools were called. For an agent, grade the end state, not its report and not its path.
2. **A model judge only for what code cannot decide,** with one yes or no question per point. It gets the request and the result, never the writer's reasoning, the version or which one is new; for two versions, shuffle them as A and B.
3. **Test the judge:** a few samples that must pass and a few that must fail, labelled by a person. A judge that passes a bad sample is not used. Arabic answers need a reader of Arabic.
4. Write the checks before the first run. A check that proves wrong is corrected with the reason, and both sides run again.
5. Repeat each case; one run is one observation. A run that did not finish counts as failed. Report pass counts, tokens and time, and what was not checked.

A check must accept every right answer: several wordings, key order, a number as the schema defines it.

## Where the work continues

`ak-backend` builds the call and the job, `ak-api` the contract, `ak-tests` the tests without a paid call, `ak-security` the review, `ak-agent-safety` tools and permissions, `ak-review` the independent look.

Tried on 2026-12-28: the runner of the reference against a stand-in model. Not tried: any real model.
