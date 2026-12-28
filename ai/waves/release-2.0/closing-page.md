# AK Default 2.0 and the project copy: the closing page

## What 2.0 is

AK Default 2.0 is a major version of the design system: shipped fonts, three motion levels, client themes, visitor preferences, a chart
adapter, illustrations, email files, new components and many page templates, with stricter checks. With it came the lighter working rules, the
skills (`/ak` and the others), a sample application and the tool that makes a project copy. After the copy, AK-Core is parked: the work goes on
in the copy, and there is no sync back.

## Where to start in the copy

Open the new folder, not AK-Core. Read in this order:

1. `README.md`, "First day": a list to tick off once.
2. `STATUS.md`: your one page.
3. `AGENTS.md`: the rules of the agents and the team.

## The first prompt for the first session there

Start Claude Code in the folder of the copy and paste:

```text
This repository is new: a copy of the foundation. Read AGENTS.md, ai/HANDOFF.md and README.md.
Write yourself into ai/HANDOFF.md as the leading session.
Then go through "First day" in README.md: do what an agent may do, and list what only I can do, in order.
Then start the first round of questions about the product: goal, users, scope, money, legal matters, design.
Ask me everything that only I can answer, numbered, with choices, the recommended one first.
Write no plan and no code before I have answered.
```

## What stays open

| Open | Target |
|---|---|
| The contrast check can report a readable text that has its own opacity under a veil (false alarm, never a missed fault) | 2.0.1 |
| The stand-in font for Arabic was sized only against a font on Linux | 2.0.1 |
| Labels, hints and error messages of fields do not grow when only the root font size is larger, except with `data-ak-platform="web"` (they do with the large-text preference) | 2.0.1 |
| Under CSS `zoom` above 1 (measured from 1.1 to 2) a tall calendar or filter panel that the browser centres runs above and below the screen; `position-area` or a class of your own avoids it | 2.0.1 |
| Arabic `strong` inside text of weight 700 does not stand out by weight: 700 is the heaviest font file | 2.0.1 |
| A notification that is added in the same step that ends the loading state is counted but not announced to a screen reader; add it one step later (BL-106) | 2.0.1 |
| Assistant page on phones: when an answer ends, the page scrolls to it, also when the keyboard focus is on an earlier link (BL-107) | 2.0.1 |
| Sample cart: while a number outside the range is being typed, the total stays at the last valid number (BL-002) | 2.0.1 |
| Charts of the adapter leave out values above bars and names on an axis that do not fit; the table of the chart has all | Intended |
| Firefox and Safari in the automated gate, screen readers (none was used; the VoiceOver and TalkBack pass is no release condition any more, PD-183), a device run of the Angular and Expo kits | No release named: do it in the project, before its first release |
| An Angular link with a click handler does not open when it is clicked before hydration | A limit of Angular; no release named |
| The sample application has no sign-in and no production setup (`apps/README.md`, "Not set up yet") | In the project |

## What only you can do

- Approve: the release, the scope, the design, the database, money.
- Merge pull requests, sign and publish releases, create the repository and set who has access.
- Put secrets into the keyring or the secret store. No agent gets them and no file holds them.
- Run the checks that only a person may run: the phone test, and `tooling/tests/test-agent-setup.sh` (in AK-Core, not in the copy).
- Apply a patch to a protected file.
- In AK-Core, on GitHub: add a rule that protects the release tags `ak-default-v*` against change and deletion. The release does not wait for it.
- Decide the licence of the project with a lawyer.
- Send the report to the client.
