# wcag-points: what a web application meets often

WCAG 2.2, levels A and AA. This is a choice, not the whole standard: media with sound, timed content, gestures and others have points of their own; read them when your page has such a thing. "Test" is `access.test.mjs` for the pages it was given.

| Number | The rule in short | How to check it here |
|---|---|---|
| 1.1.1 | Pictures and controls have a text alternative | Test (axe) finds a missing one; a person judges whether it says the right thing |
| 1.3.1 | What the eye sees as heading, list, table or group is that in the markup | Headings in order, one `h1`, `th` with `scope`, `fieldset` with `legend`, one `main` |
| 1.3.5 | Fields about the user say what they take | `autocomplete` with `name`, `email`, `tel`, ... on those fields |
| 1.4.1 | Colour is not the only sign | Look: status has a word or an icon, a link in text is underlined |
| 1.4.3 | Text 4.5:1, large text 3:1 | Test, with tokens. Text on a picture: measure by eye and a picker |
| 1.4.4 | Text to 200 percent without loss | Zoom the browser and look for cut off text; the test grows the root size only. The text of the design system's buttons is in `px`: it grows with zoom, not with that setting |
| 1.4.10 | No scrolling both ways at 320 CSS px (a desktop at 400 percent) | Test. A wide table may scroll inside its own box |
| 1.4.11 | Borders, icons and states 3:1 | Tokens give it; your own drawing and chart: measure |
| 1.4.12 | Wider line, letter, word and paragraph spacing loses nothing | Test for sideways scrolling; look for cut off text in fixed heights |
| 1.4.13 | What opens on hover or focus can be closed, reached and stays | By hand on each tooltip and popover |
| 2.1.1, 2.1.2 | All by keyboard, and out again | Test for Tab; arrows, Enter and Escape by hand |
| 2.2.2 | Movement that starts by itself and lasts over 5 seconds can be stopped | Look at every carousel, film and endless animation |
| 2.4.1 | A way past what repeats on every page | Skip link, when there is navigation: see focus-and-messages |
| 2.4.2 | Each page has its own title | Set on every route, in the language of the page |
| 2.4.3 | The focus order keeps the meaning | By keyboard, both languages; no positive `tabindex` |
| 2.4.7 | The focus is visible | Test as a hint (a picture changes); by eye on every control |
| 2.4.11 | The focused control is not entirely hidden | Tab with a small window: sticky header, footer, banner |
| 2.5.3 | The accessible name holds the visible words | An `aria-label` on a button with text is usually the fault |
| 2.5.7 | What is done by dragging can be done without | A button to move up and down beside drag and drop |
| 2.5.8 | A target is 24 by 24 px or has room around it | axe; the design system asks more: 44 px on touch and narrow web |
| 3.1.1, 3.1.2 | The page and each part in another language say it | Test by the letters of each passage; single words and third languages by hand; see focus-and-messages |
| 3.2.2 | Choosing or typing does not move the person elsewhere unannounced | A select or a radio that navigates needs a button |
| 3.2.6 | Help stands in the same order on every page | Look, when there is help |
| 3.3.1, 3.3.3 | An error is in text, names the field and says how to fix it | Send empty and wrong |
| 3.3.2 | Every input has a label | Test; a placeholder is no label |
| 3.3.4 | What binds in law or money, or deletes data, can be undone, checked or confirmed | Walk each such action |
| 3.3.7 | The same thing is not asked twice in one process | Walk the process |
| 3.3.8 | Signing in needs no memory or puzzle test without another way | Paste and password managers work; no `autocomplete="off"` there |
| 4.1.2 | Every control has name, role and state | Test; `aria-expanded`, `aria-pressed`, `aria-current` follow the state |
| 4.1.3 | A message that takes no focus is still announced | See focus-and-messages; then a screen reader |

---
Source: Web Content Accessibility Guidelines (WCAG) 2.2, W3C Recommendation of 12 December 2024, <https://www.w3.org/TR/WCAG22/>, read on 2026-12-28. The rules are shortened here; where it matters, read the text there with its exceptions. The sizes of targets are those of `design/ak-default/README.md`.
