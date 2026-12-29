# adr-authoring

The standard is `docs/standards/06-adr.md`, the template `docs/standards/templates/adr.md`. Only what gets forgotten:

- File and number come from `node scripts/docs/new.mjs adr "<title>"`; it also adds the index line. Do not number by hand.
- The title is the decision ("Notes stay one module"), not the subject ("Notes").
- The record says what was chosen, against which alternatives, and what follows, the bad part included.
- More than two serious options: a matrix, scores 1 to 5 with a reason each. Then move the highest weight up and down by 10, rescale the others so that the sum stays 100, and say whether the winner changes. Compute it; do not claim it. A changed winner goes to the owner.
- More than two serious options or several teams affected: an RFC comes first, as section 2 of the standard says.
- A fact about a product carries its source and date. What could not be confirmed is marked so.
- Before handing over, ask: would a supporter of the losing option call its description fair?
- A reviewer who did not write it walks the checklist in section 6 of the standard (`ak-review`).
