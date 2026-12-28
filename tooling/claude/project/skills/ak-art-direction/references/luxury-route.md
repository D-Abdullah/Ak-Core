# The order of work for a luxury or cinematic page

One step leads to the next. Open the skill of the step; its rules are not repeated here. A skill the project does not have: say so, and do not fill the step from memory.

| # | Decided or made | Who leads | True before the next step |
|---|---|---|---|
| 1 | The direction: the look, the one idea, the signature moment | `ak-art-direction` | The owner picked one of two drawn pages |
| 2 | The theme of the project: colour, type, radius, spacing, motion level, motif | `design/ak-default/foundations/01-brand-layer.md` (only the slots it names), with `ak-default-design-system` | The checks of its swap procedure pass |
| 3 | The pictures: which are proof, the shot list, one look | `.claude/skills/ak-art-direction/references/picture-direction.md` | Each picture of the list is chosen and has no rejecting fault, or its place is left out |
| 4 | The still page, complete in Arabic and English | `ak-slice`, with `ak-copy-ar-en` for the words | Every word and picture is there on a phone and a laptop, with nothing moving, and the owner saw it |
| 5 | **One** of these as the main thing, or none: a scrolled film, or code of motion and 3D | `ak-scroll-world`, or `ak-motion-3d` | The still page still works without it. A film has the owner's yes to its price; a new library has the owner's approval |
| 6 | The finish | `ak-luxury-finish` | Its second look passes |
| 7 | The checks: the ones the skills already have | See below | All pass, or each open one is named to the owner |

Never the film and the 3D or GSAP scene both as the main thing: two shows on one page fight, and the visitor pays for both.

Step 7 runs no new list. Run what applies: the check of your own pictures (`ak-art-direction`, step 6); the happy path test and the hardening pass (`ak-slice`, steps 5 and 7); "Prove it" (`ak-scroll-world`, step 7) or "Check it" (`ak-motion-3d`, step 5); the second look (`ak-luxury-finish`, step 8); the texts read back in the page (`ak-copy-ar-en`, step 7). The review of the batch is `ak-review`.

## One idea and one signature moment on each page

Say both in one sentence before building:

```text
This page says <one idea>, and shows it when <one moment>.
```

Example: "Fernway says one task at a time, and shows it when the week's cards settle into one."

The moment need not move: one picture or one large line can be it. A moving signature moment of the product is one of the three in `design/ak-default/foundations/05-motion.md`; on a home page that is `landing-hero`.

Test it, with someone who has not seen the plan:

1. Show the page on a phone for a few seconds, then hide it. They say the idea in their own words, and point to the moment they remember.
2. Take the moment out. Is the idea now harder to understand? If not, it is decoration: cut it.
3. Put a competitor's name on the page. Is the sentence still true? Then the idea is not this company's yet.

## When plain motion is better

Plain motion means the gentle reveals of the design system. Choose it when:

- The visitor came to do something: book, buy, find a price. A show stands in the way.
- Visitors come back often: they would sit through it again and get nothing new.
- Many are on a normal phone or a weak network: the page must appear at once.
- The story needs no journey and no object to turn. A good photograph says it.
- There is no real picture of the thing yet, and a made one would mislead.
- Money or time is short: a film must be made again when the place or product changes.

It also works for people who turn movement off. The questions that decide a film are in step 1 of `ak-scroll-world`; whether a library is needed is step 1 of `ak-motion-3d`.

## When a step fails

| Fails | Go back to |
|---|---|
| The owner likes neither direction | 1: ask what is wrong, then two new compositions |
| The theme fails a check | 2: change the theme values, never a component |
| No real photograph for a proof picture | 3: leave the place out; a gap that breaks the page goes back to 1 |
| Every picture fails | 3: change one thing in the request; after two tries, another source (a photographer, a free picture) |
| The still page is weak | 1 or 3, never more motion |
| The film or scene is over its budget or adds nothing | 5: ship the still page, or plain motion |
| The second look says anyone could use it | 1: the idea, not the finish |
| A check of step 7 | The step that made that thing, then run its check again |
