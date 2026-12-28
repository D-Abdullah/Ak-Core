---
name: ak-page-map
description: From written requirements to the list of pages, each with its reader, purpose, states, data, permissions, both languages, the AK Default template and components that serve it and the order of building, plus one page the owner reads on a phone. Use for "which pages do we need", "page map", "list the screens", "turn the requirements into pages", "what pages come first", or "/ak page-map". The same requests in Arabic count. Not for writing the requirements (ak-requirements), not for the plan of the work (ak-plan), not for a clickable demo (ak-prototype), and not for building a page (ak-slice).
---
# ak-page-map: every requirement has a page

It answers: which pages exist, for whom, what each needs and in which order they are built. It draws no page.

Before it: requirements that are written down. Without them, open the skill `ak-requirements` and stop here; do not invent them from a chat.
After it: `ak-prototype` tries one path by hand, `ak-plan` turns the order into tasks, `ak-slice` builds one page for real. The map holds no tasks, dates or estimates.

## 1. Read, never from memory

1. The requirements (`docs/04-requirements/`, and the PRD in `docs/03-product/`) and the glossary. Where this project keeps documents is `scripts/docs/kinds.json` (in the template: `tooling/copy/scripts/docs/kinds.json`). Never open a second place.
2. The component list: `ls design/ak-default/components` and, for each card you name, its `README.md`. A template is a card whose name starts with `Template`.

## 2. The catalog of pages (ak-page-catalog)

The map is `docs/09-design/PAGE-MAP.md` (start it with `node scripts/docs/new.mjs document page-map`; order of work, brand and profiles follow `docs/standards/page-map/README.md`). The list is complete when it holds every page of the PRD and the pages that no feature asks for by name, such as sign-in, not found, server error, session expired and maintenance. Under "Pages", replace the short table of the template with one table with exactly these columns:

| Page | Title | Who | Why | Requirements | States | Reads | Writes | Who may | Template and components | Order |
|---|---|---|---|---|---|---|---|---|---|---|

### What each row specifies (page-design-specification)

- **Page:** `WEB-01-01` for web, `ADM-` admin, `APP-` mobile. **Title:** Arabic and English, each written as that language.
- **Who / Why:** one kind of person, one thing they get done. Two purposes are two pages.
- **Requirements:** the IDs, comma separated, or `none: <why the page exists>`.
- **States:** all six, separated by `;`: `loading:`, `empty:`, `error:`, `offline:`, `no access:`, `too much data:`. Write what the person sees, or `not needed, <true reason>`. `;` only separates.
- **Reads / Writes:** named data with the fields that matter, or `nothing`.
- **Who may:** for each role what it may see and do, and what it gets when it may not.
- **Template and components:** card names exactly as their folders, at least one `Template...`.
- **Order:** 1, 2, 3 by need: what others depend on first, then the shortest path that gives someone a result.

A fact that only the owner knows (a role, a permission, who sees whose data): ask once, numbered, recommendation first. Meanwhile write `open: <question>` in the cell.

## 3. Check it and build the page

```bash
node .claude/skills/ak-page-map/map.mjs docs/09-design/PAGE-MAP.md --out design/ak-default/qa/results/page-map/index.html
```

It fails on an empty cell, a missing state, an unknown card or requirement ID, a `none` or `open` without its words, and an order that is double or not written as 1, 2, 3. It prints, and shows on the page, the requirements without a page and the pages without a requirement. Each of those gets a decision: add the page, add the requirement (a change for the owner), or keep it listed with why. Never drop one silently. If you also write the gaps into the map, put them in a `text` code block: an ID in plain text there counts as "has a page" for `node scripts/docs/trace.mjs`.

Add `--lang ar` for Arabic headings. Change the table and build again, never the HTML. Put `*` into `design/ak-default/qa/results/page-map/.gitignore`.

## 4. Show it to the owner

```bash
cd design/ak-default/qa
node show.ts --port 4173 --lan
```

Run it in the background; open `/qa/results/page-map/index.html` under the address it prints. Look at it yourself at 390 px wide: no sideways scroll, nothing cut. `--lan` opens the design folder to the network: trusted network only, stop it afterwards.

Then check the documents: `node scripts/docs/check.mjs` (in a copied project).

## 5. Stop and hand over

The owner decides the gaps and the order. No page is drawn or built before that; drawing pages is design work and follows the order of the project (`AGENTS.md`). A look that is not agreed yet: `ak-art-direction`.

```
Page map: docs/09-design/PAGE-MAP.md (<n> pages), readable: <phone address>
First: <the first three pages and why>
Requirements without a page: <IDs or none>
Pages without a requirement: <pages or none>
Open questions: <numbered, recommendation first>
```

## Common mistakes

- Pages that mirror database tables instead of what a person gets done.
- "Empty, error: standard". Say what the person reads and the one way on.
- A gap made to disappear by attaching a requirement to a page that does not serve it.
