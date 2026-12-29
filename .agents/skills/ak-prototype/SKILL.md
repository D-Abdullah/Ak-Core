---
name: ak-prototype
description: A clickable first slice that the owner tries the same day, one main path with real content in Arabic and English, built from AK Default, with no backend, opened on a phone. Use for "show me how it would look", "make a prototype", "a clickable demo", "mock it up", "I want to try the flow on my phone", or "/ak prototype". The same requests in Arabic count. Not for building the real feature, not for a page of the design system, and not for a picture or slides of an idea.
---
# ak-prototype: something to click today

It answers one question before anything is built: is this the right path, with the right words? It is thrown away afterwards.

A prototype of product screens is design work: it starts after `DATA_FROZEN`, or after an exception the owner recorded (`AGENTS.md`, non-negotiable rule 1). Neither: say so and stop.

## 1. Fix the slice (before any markup)

Write four lines in the chat: who uses it, the one thing they get done, the screens in order (three to six), and the question the owner should answer by trying it.

- One path, start to finish. Errors, settings, sign-in and other roles are left out and listed as left out.
- A choice that changes the path and that only the owner can make: ask it once, numbered, recommendation first. Every other gap gets your sensible default, marked "Assumption:".
- Read what the project already says about this path (requirements, glossary, decisions). Use its words.

## 2. Write the content first

For each screen: heading, labels, options, button words, the message at the end, in Arabic and in English, each written as that language, not translated word for word. Realistic invented data (names, dates, prices that fit together). No "lorem", "Item 1" or "test". No real person or client.

### What each control answers

For each control of the path write one line: what the person sees at once after the press, what shows while it waits, how they know it worked, what they read when it fails, and how they get back. The prototype shows the first and the third. The other answers go to the owner under "Keep after your answer", because the real slice needs them.

- One main action per screen; the way back never loses what was typed.
- A step that costs money or cannot be undone gets its own screen that names what will happen.

Check: no control without a line, and no line that says only "nothing happens".

## 3. Build one file

1. In the project root: `mkdir -p design/ak-default/qa/results/prototype`, then write `*` into a `.gitignore` in that folder, so that nothing there is committed.
2. Copy `page.html` from the folder of this skill to `design/ak-default/qa/results/prototype/<name>.html`. It has the styles, the language switch, screens picked by the address, and the "sample data" line. Keep all four, and replace every `[ar] ...` marker with real Arabic.
3. Take markup for each control from `design/ak-default/components/<Card>/preview.html` (read the card that does the job; keep one language; put both texts into `data-ar` and `data-en` of a `<span>` inside the element, so an icon beside it stays). One `<section id="...">` per screen; the next screen is `data-next` on a form or a link to `#id`.
4. Rules: only `ak-` classes and type classes of the design system; no colour, font or size of your own; no request to another server; nothing sent or stored; what the person chose is shown again on the last screen.

## 4. Open it and try it yourself

```bash
cd design/ak-default/qa
node show.ts --port 4173 --lan
```

Run it in the background. It prints `AK Default viewer: http://127.0.0.1:4173/` and `On the phone (same Wi-Fi): http://<address>:4173/`. Your page is at `/qa/results/prototype/<name>.html` under that address. A port in use: pick another. It is read-only, but `--lan` lets the whole network read the design folder, so stop it (Ctrl+C) when the owner is done, and use it on a trusted network only.

Check, in a browser at 390 px wide (Playwright when it is there):

- The whole path clicks through, in Arabic (right to left) and in English, and back again.
- No `[ar]` marker left, no sideways scroll, no text cut off, no blank control, no console error, no failed or outside request.
- Look at a screenshot of every screen. An address you did not open is not reported as working.

A phone you did not hold is not "tested on a phone": say "checked at phone width".

## 5. Hand over

```
Try it: <phone address> (same Wi-Fi; viewer running until you say stop)
Path: <screen> -> <screen> -> <screen>
Question for you: <the one question>
Not real: <data, saving, sign-in, payment, errors, anything that only looks as if it works>
Assumptions: <list, or none>
Keep after your answer: the path, the words in both languages, the data each screen needs, what each control answers, the cards used
Throw away: the HTML file and its script
```

## 6. After the answer

- Changes: edit the same file, show again. More than two rounds on the same screen: stop and ask what is still unclear.
- Accepted: write the kept things into the plan or the requirements, delete the prototype file, and plan the real slice (skill `ak-plan`, or `ak-slice` where it exists). The prototype is never moved into the product or "cleaned up" into it: it has no validation, permissions, storage or tests.
- Rejected: record why in one line, delete it.

## Common mistakes

- A prototype of the whole product instead of one path.
- Buttons that look alive and do nothing: every visible control works, or it is not there.
- Calling it done without the list of what is not real.
- A new style because the design system "lacks" a part: use the nearest card and say so.
