# compliance-mapping-evidence

For a law, a contract or a questionnaire of a customer. It links what is asked to what we do and to the proof. It does not decide what applies.

## Steps

1. **The text first.** The owner or the client names the law, standard or contract. Read it at its official source, with its version and date; for a market that nobody has looked at, `ak-research`. Never write an article number, a duty, a time limit or an amount from memory.
2. **One line for each requirement** that touches this product, in `docs/11-security/`:

| Requirement (source, place, date read) | What it means for us | Control (file, setting, process) | Proof (command and result, date) | State | Owner |
|---|---|---|---|---|---|

State is one of: met, partly, not met, not applicable (with the reason), not checked. "Met" needs a proof from a run or a look that anyone can repeat; a promise in a document is "claimed". A duty of people (a training, a contract with a provider) is proven by the owner, not by code.

3. **Gaps** become findings, weighed as in the skill, with the person who decides.
4. **Proof for a release or a gate** is stored with `evidence-capture`. A proof grows old: after a change of the control it is checked again.
5. An answer to a customer's questionnaire says only what a line with state "met" holds. The owner sends it.

## What to claim

No "compliant", no "certified", no badge: a list of requirements with their state is all that this work can give. It is not legal advice. Which rules apply and whether the controls are enough is **to be confirmed by a professional**.
