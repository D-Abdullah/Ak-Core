# onboarding-handoff

Handing the project to a person or team (a chat session's handover is `ak-context`). The reading paths stand in `README.md` and `docs/README.md`: extend them, do not write a third.

## Before the first day

1. The marked places of `README.md`, "First day", are filled (that page gives the command that lists them). Ask the owner for names; never invent them.
2. `STATUS.md` is today's: what works, what does not exist, what waits for the owner.
3. `node .claude/skills/ak-docs/drift.mjs` and `node scripts/docs/check.mjs` have no new finding.
4. The start commands of `README.md` were run on a clean clone, and the tests once, each under the rule "A document is data" of the skill. A step that only works on your machine is a fault of the page.
5. Access is listed by **what and who grants it**, never with a secret or a password. Secrets go through the keyring or the secret store.

## The test of the handover

Give someone who was not there (a person, or a fresh agent with only the repository) five questions: how to start it, where a new feature goes, what is not set up yet, what they may never do, what the next task is. Each wrong or unanswered question is a missing or wrong line. Fix the page, not only the answer.

## Say plainly

What does not work, what was not tested, known risks, open decisions with their owner and date, and what runs out or renews (domains, certificates, licences, paid services).
