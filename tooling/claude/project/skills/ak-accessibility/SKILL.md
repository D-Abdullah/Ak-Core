---
name: ak-accessibility
description: Makes a page of this project work by keyboard, screen reader, at 200 and 400 percent zoom, with reduced motion and in forced colours, in Arabic and English, and checks it. Use for "is this page accessible", "a11y check", "WCAG", "screen reader", "it cannot be used with the keyboard", "the focus gets lost", "add a skip link", "it breaks when zoomed", "high contrast mode". The same requests in Arabic count. Not for an audit of the design system itself (independent-ds-qa), not for the words of a text (ak-copy-ar-en), not for loading speed (ak-web-performance), and not for a native mobile application (ak-apps).
---
# ak-accessibility: a page that works without a mouse, a sharp eye or a good screen

The aim is WCAG 2.2, level AA. A green tool is a part of the proof only. **Never say a page "is accessible" or "conforms":** say what was checked, how, and what was not.

## accessibility-testing

### 1. What the design system gives, and what it does not

`design/ak-default/` brings the focus ring, forced colours, reduced motion, target sizes, both directions, `ak-sr-only` and `ak-skip-link`. Its runner in `design/ak-default/qa/` checks **its own cards**. Nothing there opens your application. Before you use a component, read the "Accessibility" lines in its `design/ak-default/components/<Name>/README.md`; they are a promise your markup has to keep.

Yours to do on each page: names and labels in both languages, headings and landmarks, the order of focus, where the focus goes, what is said aloud, `lang`, and your own CSS.

### 2. The check that runs

The first run of a project: copy [assets/access.test.mjs](assets/access.test.mjs) to `scripts/app/access.test.mjs`. It adds no package: axe 4.10.3 is the one that the design system pins. Fetch it once, without Node on the machine:

```bash
docker compose run --rm --user "$(id -u):$(id -g)" -w /repo/design/ak-default/qa lock npm ci --ignore-scripts
```

Then, after each change of a page:

```bash
docker compose up --build --wait
docker compose run --rm --build -v "$PWD/design/ak-default/qa/node_modules/axe-core/axe.min.js:/opt/axe.min.js:ro" page-test node --test scripts/app/access.test.mjs
```

It takes under a minute once the images are built. In Arabic and English it runs axe on the empty, filled, failed and refused states (also dark and high contrast), tabs through the page (also in forced colours), looks for sideways scrolling at 320 px, with 200 percent text and with wide spacing, for movement under reduced motion and for text in the other language without `lang`.

**It is written for the one page of the starter.** For your page change `STATES` (the answers of your API and what shows that each state is there), the address and the way the language is chosen in `visit`, the refused field and its test, the reduced motion test, and the limit of 40 Tab stops. Without a `ready` that only your filled page shows, it tests an empty page and passes. The language test also fails on a product name or term that stands alone in Latin letters on the Arabic page: that is allowed, give it `lang="en"`. `flow-test.sh` does not start this file: add it to the `CMD` of the `page-test` stage in `infra/docker/Dockerfile` only when the owner wants it in every run.

**See it fail once** on your page: remove one `for` of a label, or one focus ring, and put it back.

### 3. What only a person finds

The test passes a page with each of these. Go through them and write the answer down.

| Look at | Passes when |
|---|---|
| Keyboard, the whole task | It can be finished; the order follows the reading order, right to left in Arabic; Escape closes; nothing is a `div` with a click |
| Where the focus goes | After a route change, an error, a removed row and a closed dialog it stands on something that makes sense, never on the page as a whole |
| What is said | With a screen reader: every control says what it is for; a result, a count and a failure are heard once |
| Names and words | A label says the thing; an error says which field and what to do (`ak-copy-ar-en`) |
| Pictures and icons | A picture that tells something has `alt` in both languages, a decoration has `alt=""` or `aria-hidden="true"` |
| Zoom | Browser at 200 and 400 percent: nothing cut off, covered or unreachable; a sticky bar does not hide the focused control |
| Forced colours | On Windows with a contrast theme: states, borders and icons are still there. The emulation of the test is not the same |

Screen reader: NVDA with Firefox or Chrome on Windows, VoiceOver on a Mac or iPhone, TalkBack on Android, once in Arabic and once in English. **A model cannot do this.** Give the owner the list of steps and what they should hear, and report it as not done until they answer.

### 4. Open the one file that fits

| Question | Read |
|---|---|
| Which points of WCAG, and how to check each here | [wcag-points](references/wcag-points.md) |
| Focus after a route change, a skip link, a message that is read aloud, mixed languages | [focus-and-messages](references/focus-and-messages.md) |

Forms and their errors: `angular-forms-validation.md` of `ak-angular`. Dialog, menu, list: `angular-cdk-accessibility.md` there. Movement and 3D: `ak-motion-3d`.

### 5. Report

```
Checked: <pages, languages>, access.test.mjs <passed>/<run>
By hand: <rows of section 3 with their answer>
Not checked: <screen reader, real Windows contrast, a real phone, ...>
Found: <WCAG number, page, what a person meets, fix or backlog>
```

## Neighbours

The design system itself: `independent-ds-qa`. The words: `ak-copy-ar-en`. Other tests: `ak-tests`. The fix in the page: `ak-angular` or `ak-slice`. A batch ends in `ak-review`. A claim about a law or a contract: the owner and a professional confirm it, not this skill.

The order of the checks and several of the rules are adapted from the skill `accessibility` of `web-quality-skills` (MIT, Copyright (c) 2026 Addy Osmani, commit `afa8da9`); licence text: `LICENSE-web-quality-skills.txt` beside this file. Changed: rewritten for this project, checked against WCAG 2.2, React and unpinned tools left out.
