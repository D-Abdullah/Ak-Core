---
name: ak-luxury-finish
description: Lifts a page that already works and has an agreed look to a premium finish, by taking away first, then type, space, colour, motion and the Arabic page, each with a check in a picture or a number. Use for "make it luxurious", "make it feel expensive", "it looks cheap", "premium", "polish this page", "add the finishing touches". The same requests in Arabic count. Not for choosing the look (ak-art-direction), not for building the page (ak-slice), and not for an audit of the design system (independent-ds-qa).
---
# ak-luxury-finish: fewer things, each one right

Luxury on a screen is few decisions, held without a slip in both languages. The result is the same page with the same facts, pictures before and after, and an answer from someone who did not make it.

**Border:** this skill leads the finish of a page. Where the project has them, `ak-scroll-world` leads a page with a scrolled film, and `ak-motion-3d` leads code for motion and 3D.

Values are tokens and classes of `design/ak-default/`; the rules stand in its folder `design/ak-default/foundations/`. A value that is missing there goes into the hand over as a gap, never into the page as a local colour or size. A number marked "house rule" here is a choice of this skill, not of the design system.

## 1. Look before you touch anything (design-critique)

Needed: a page that runs with real content, and a look that the owner picked. No look: open the skill `ak-art-direction`. No page: open the skill `ak-slice`. Then stop here.

The browser comes from `design/ak-default/qa`: once, in that folder, `npm ci` and `npx --no-install playwright install chromium`. Then, from the project root, with the page running:

```bash
node .claude/skills/ak-luxury-finish/look.mjs <Arabic address> <English address> .scratch/_tmp/finish/<page>/before
```

It takes the pictures (Arabic and English, 390 and 1280 px, light and dark) and prints what can be counted; on the phone it also presses the buttons of the header. An application that keeps its language under the key `language` gets the same address twice. Exit code 1: something to repair, listed. 2: it could not look, which is never a pass.

Open the pictures, Arabic first, and write down:
- what the eye meets first, second and third (all equally loud: that is the first fault), and the **one idea** of the page in about five words, such as "the estimate, in writing". What does not serve it goes
- one thing on the first screen that belongs to this product alone. None: see the end of step 2

## 2. Take away before you add (luxury-visual-quality)

Remove or join whatever has no answer to "what would the visitor miss?":
- a box around what space already separates; a row of equal cards with an icon each
- a section that says again what another one said; a call to action that repeats the first
- a second primary button on one screen; a status tag used as decoration; a promise that every competitor makes ("careful work", "on time")

The only addition: if no real thing is left to look at, put **one real object of the product** in the first screen, such as the document, the screen or the photograph that the customer gets. Invented data in it is marked as a sample. No such object: ask the owner, never invent proof.

Check: a new picture. The one idea is the first thing seen, and the phone page is not longer than before.

## 3. Type and space (typography-direction)

| Rule | Check |
|---|---|
| The title is `heading-xl` or a display style, and nothing beside it competes | The script prints the title, the next largest text and their ratio. Near 1: name the reason (a price may be as large), or repair it |
| Lines break where the sense breaks, and stress in the title covers a whole phrase | Read the title aloud line by line, in both languages, at both widths. A break that is right at 1280 px can cost a line at 390 px |
| What belongs together stands together: a note under its heading, a total at its rows | House rule: the gap around a group is at least twice the gap inside it, because equal gaps show no groups |
| One start edge, and text to read no wider than `--container-prose` | Headline, text and button of a section begin on one vertical line, at 1280 px too |
| Numbers in rows use `.ak-num`, amounts have the format of the language, the total is at least as strong as its rows | Units stand under units, looked at in both languages |

## 4. Colour, light and pictures (color-system-design)

- One accent, and it means "act here". The brand's signature colour covers at most 3 % of a screen. Red and green belong to status.
- Cards lie flat: surface tone and a thin border. `--elevation-raised` is for the one thing that lies on top, for hover and for sticky headers. No gradient or glow as decoration.
- Dark is its own picture: a surface that rises gets lighter. Look at the dark pictures; a card that melts into the page is a fault.
- Photographs share light, distance and crop. Put them side by side: one that looks like another photographer's is changed or goes.
- Hover, focus, error, empty and loading get the same care. Force hover and focus with `data-ak-state="hover"` and `data-ak-state="focus"`, bring up the others and the open menu for real, and picture each one that the page has.

## 5. Motion (motion-design-system)

Names, times and distances come from `design/ak-default/foundations/05-motion.md`, at the level of the page (`data-ak-motion`). The script lists what moves.
- Take out each movement in turn. Nobody would miss it: it stays out. What a person sees a hundred times a day does not move.
- The title and the largest picture of the first screen are there at once; they never fade in. Below it, `.ak-stagger` for a list or `.ak-reveal` for a section, and not for every section.
- A thing comes from where it belongs: a menu from its button, a drawer from its own side, which is the other side in Arabic.

## 6. The still page says the same (accessible-motion)

With reduced motion nothing travels and nothing is missing; short fades of colour may stay. Nothing repeats without end except a sign of loading. The script checks both, and its pictures are taken with reduced motion: content missing there is content lost.

## 7. The Arabic page is an original

Look at it as if there were no English page. The title is written for Arabic (skill `ak-copy-ar-en`), and its stress is weight or colour, never slant, letter spacing or capitals. No dot or mark is cut, also with the text at 200 %. Arrows, progress and drawers turn; logos, photographs, phone numbers and clocks do not.

## 8. Measure again, then let someone else look

Run the script of step 1 with the folder `after`, until it exits with 0, and open every picture. Exit code 0 says only that nothing countable is wrong.

Then give a fresh agent (`ds-design-auditor`, or a person) the pictures in two folders named `A` and `B`, not saying which is newer, with the one idea and this list, to be answered yes or no with the place:

1. The one idea is what you see first.
2. With the logo covered, the first screen could not belong to a competitor.
3. Nothing on the page says the same thing twice.
4. Nothing is cut, crowded or alone on a line, at 390 px too.
5. The Arabic page does not read or look like a translation.
6. The dark page has depth of its own, and all forced states are finished.

**Blockers:** anything the script lists; a missing focus ring; a page made for one action whose button is not on the first phone screen; an invented fact or proof. Pass (house rule): no blocker, at most one "no", and `after` is the one picked. One round of repair for what failed, then show the owner and stop.

## Hand over

```
Idea: <five words>
Removed: <one line>. Added: <the one real object, or nothing>
Script: before <n> to repair, after <n>
Second look: <n> of 6, blockers <none or which>, picked <before or after>, by <who>
Pictures: <folders>. Not real or not checked: <..>
Gaps in the design system: <list or none>
```

Common mistakes: gold, black and a thin serif taken for luxury; an effect because the page feels empty, when the content is weak.
