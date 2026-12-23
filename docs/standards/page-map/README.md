# Page Map standard

| Field | Value |
|---|---|
| Status | `PROPOSED`. Plan task B4.2, brought forward by the owner on 2026-12-22 (change request CR-037). In force only after change request CR-RD-14 puts it into the specification |
| Version | 0.1.0, 2026-12-22 |
| Owner | The owner approves; the Orchestrator keeps the files |
| Reader | Whoever plans, writes or reviews page designs, person or agent |
| Tried on real pages | No. The trial pages are plan stage AK6. Until then every prompt here is a draft that has not been run |

The page map turns an approved PRD into finished page designs: which pages exist, in which order they are made, which prompt makes each one, and how we prove that it is right.

## 1. The parts

| Part | File | Used for |
|---|---|---|
| Standard | this file | Rules and order of work |
| Prompt core | [prompt-core.md](prompt-core.md) | The text that every master prompt starts with. It names no tool |
| Master prompts | [public site](profiles/public-site.md) · [web app](profiles/web-app.md) · [admin](profiles/admin.md) · [mobile](profiles/mobile.md) · [desktop](profiles/desktop.md) · [messages](profiles/messages.md) | One per platform profile (D-RD-121): core plus profile text |
| Page prompts | [page-prompts.md](page-prompts.md) | Home page style, app shell, one page, correction |
| Adapters | [Claude Code](adapters/claude-code.md) · [Claude artifacts](adapters/claude-artifacts.md) | What the tool can do, with date (D-RD-122) |
| Checklist | [checklist.md](checklist.md) | Proves that a page follows AK Default in full |
| Client PDF | [client-guide](client-guide/README.md) | "How the work runs", two pages |
| Sample | [samples/page-map.sample.md](samples/page-map.sample.md) | A filled page map for the invented product Toolshelf |

Sources that are cited and not copied: `AK-CORE.md` 14.2 to 14.9 and Part 15 (they win where this folder differs, until CR-RD-14 is approved), `design/ak-default/` 1.0.1 (every visual rule and value), and the decisions `D-RD-121` to `D-RD-164` (`PROPOSED`).

## 2. Two orders of work

The first lines of every page map name its order.

| Step | Normal order | Design first |
|---|---|---|
| Allowed for | Every project (D-RD-163) | Only the one project to which the owner has assigned the exception of change request CR-038, after approving that request. The page map names the record |
| Starts when | The backend is finished and verified. `AK-CORE.md` 2.2 still allows a start at `DATA_FROZEN` (CONFLICT-RD-12); this standard follows the stricter D-RD-163, which the owner confirmed for every other project on 2026-12-22 | The client has approved the features |
| Data in the pages | Sample records in the shape of the finished API | Sample records in the shape of the page's own field list |
| The client sees all pages for the first time | In the UI-only build (D-RD-148), after `DESIGN_APPROVED` | As clickable designs, before the backend starts. Feedback in up to two rounds (D-RD-055), no approval of the product |
| What the client changes | Goes back to the design of the page, and into the PRD if a feature changes | Goes into the PRD and SRS, then the backend is built |
| Extra step before `DESIGN_APPROVED` | None | Every page is compared with the finished API, and every difference is closed ([checklist](checklist.md), part M) |
| The one approval of the client (D-RD-162) | On the UI-only build, before pages and engine are connected and tested | The same |

Before the start only text is prepared: page list, content, prompts (D-RD-164).

## 3. The steps

| # | Step | Result | Who decides |
|---|---|---|---|
| 1 | Brand intake (`AK-CORE.md` 14.2) | Brand brief with the brand status, section 8 | Client |
| 2 | Page list | `PAGE-CATALOG.yaml` (`AK-CORE.md` 15.2): every page of the PRD structure, the page families of 15.8, the system pages, the messages | Owner |
| 3 | Theme layer | One file for the project, section 7 | Owner |
| 4 | Three home page styles | Three complete home pages and one comparison sheet | Client picks one |
| 5 | Style lock | One page that fixes the pick; every later prompt cites it | Owner |
| 6 | Master prompt per profile, then the shell | Navigation, header, footer, tab bar as pages of their own | Owner |
| 7 | One anchor page per page family, and all key pages: home (picked in step 4), landing pages, onboarding, and what the owner names | The pattern the rest of the family follows | Owner, each one (D-RD-125) |
| 8 | All other pages, critical journeys first | One file per page | Checklist, independent review, and an owner sample of 20 percent (D-RD-125) |
| 9 | Client walk-through, design first only | Preview in the order of the journeys, without prompts or internal IDs (D-RD-131) | Client gives feedback |
| 10 | Design approval and archive | `DESIGN_APPROVED`, files with checksums (`AK-CORE.md` 14.9). Design first: after the backend and part M of the checklist | Owner |

After step 10 the UI is built from these files. The client's one approval belongs to that build and not to the page map.

The session that makes a page never audits it. The auditor is another model (D-RD-135) or a fresh reviewer.

## 4. Three home page styles

The client chooses by looking, not by reading. Every style is therefore close to the real page.

**The same in all three:** the text, the sections and their purpose, the primary action, the navigation labels, the sample records, the colours and the logo. The client compares styles, not contents.

**Different:** six axes. Each pair of styles differs clearly in at least four. An axis that the PRD has already fixed, such as the motion level, is the same in all three.

| Axis | From | To |
|---|---|---|
| Layout | Editorial columns, much white space | Dense grid with quick access |
| Type | Large display type carries the page | Text face only, small steps |
| Pictures | Full-width photographs | Drawings, or no pictures |
| Density | One idea per screen | Many entries per screen |
| Motion (D-RD-140) | Calm | Expressive |
| Shape and motif | `sharp` corners, hairlines | `soft` corners, a curve from the logo |

All six axes are set by composition and by slots of the brand layer (typeface, radius, motion, motif). No style edits a component. A style that needs a changed component is not offered.

**Close to the real page means:**

1. Every section is finished, from header to footer. No grey boxes, no filler text.
2. The text is the real text of the PRD or a full draft in the project's languages.
3. Laptop and phone, each composed on its own (section 5).
4. Both directions when the project has an RTL and an LTR language; light and dark.
5. No invented testimonials, client logos, awards or numbers (D-RD-126). A section that needs them shows what the client has to deliver.

**The comparison sheet** is one page: the three styles side by side, laptop and phone, then three lines per style: what it says about the brand, whom it suits, what it costs (for example, "needs 12 good photographs"). It may name a recommendation with a reason.

**The pick:**

- It is a choice of direction, not the approval of the product. The client approves the product once, on the UI-only build (D-RD-162, section 2).
- "A, but with the pictures of B" is allowed once. The mix is built as a complete page and picked again. It is recorded in the style lock.
- If no style is picked, the reasons are written per axis and one new round starts. A third round is a decision of the owner.

**The style lock** holds the picked style, date and person; the position on each axis; the slot values; five to eight rules that every other page follows, each with an example ("a section opens with a numbered marker"); what is forbidden; and the brand status. A later change of the lock lists the finished pages it touches.

Three directions are made for the home page, landing pages and onboarding only (D-RD-124). Every other page has one design.

## 5. Two views of every page

Every page of Public Site, Web App and Admin has a laptop view and a phone view. Both live in one file. They share text, data and states, not the layout. The other profiles have views of their own:

| Profile | Views | Checked at | States | Checklist rows that change |
|---|---|---|---|---|
| Public Site, Web App, Admin | Laptop and phone | The widths below | All 16 words | None |
| Mobile | iPhone and Android phone | 360x800, 390x844, 430x932 | All 16 words | Part G "not needed: no laptop view"; H1 uses these sizes; H2 compares the two systems |
| Desktop | Normal window and small window, for macOS and for Windows | 1280x800, 800x600 | All 16 words | G1 uses 1280x800 and H1 uses 800x600; G4 and G5 become: drag the window from one size to the other, exactly one view is shown and the state stays; H2 compares the two windows; H4 to H6 and H8 "not needed: no phone" |
| Messages | Reading pane and phone; push on a locked phone and in the product | 700 px, 390 px | Versions of the content instead of the words ([messages](profiles/messages.md)) | F1 and F2 count the versions; G1 uses 700 px and H1 390 px; A3 is "open: gap 2"; C1 and C2: a mail body in light and dark only, because mail programs know no other theme, a message inside the product in all four, push and text messages "not needed: drawn by the phone"; D2 for a mail body "not needed: tables and plain values", and D1 proves both directions; F3 to F5 "not needed: message"; K2: `ak:states` lists the versions of the content; B2 is answered from the value list; B3 for a mail body "not needed: B1 compares the value list"; A1, A2, A4, G2 to G5 and H2 to H7 "not needed: message" |

A profile never drops a check without its replacement in this table. Where a prompt or the checklist says "laptop and phone" or names a width, the views and sizes of the profile are meant.

| | Laptop | Phone |
|---|---|---|
| Designed at | 1440 px wide | 390 px wide |
| Also checked at | 1024, 1280, 1920 | 320, 360, 430 |
| Between, 768 to 1023 | The page prompt says which view is used and what changes | |

**A mobile design of its own.** A phone view that only stacks the laptop columns fails the review. The phone view is planned as an app screen:

| Question | Laptop | Phone |
|---|---|---|
| How do I move around? | Top navigation or sidebar | Tab bar with three to five places; a detail opens on top and has a way back |
| Where is the primary action? | In the reading flow, visible without scrolling | At the lower edge, in reach of the thumb, above the tab bar |
| Where do choices open? | Beside the content, popover, dialog | Bottom sheet |
| How is a table shown? | Table | List with the two or three facts that decide; the rest in the detail |
| How much at once? | Overview and detail side by side | One task per screen |
| What helps typing? | Shortcuts | The right keyboard, a picker instead of typing, fields that fill themselves |
| What does touch add? | — | Pull to refresh, swipe; always with a visible second way |

The phone column describes the Web App. Where the text of a profile names another part, the profile wins: a Public Site has a header with a menu and the primary action in a bar at the lower edge; Admin has a menu button that opens the Sidebar as a drawer, and filters open in a Drawer.

Rules for the phone view:

1. The prompt of every page names at least three differences between the two views and gives the reason for each. "None" is an answer only for pure text pages such as legal terms.
2. Nothing that matters is missing on the phone. What moved is listed with its new place.
3. Every single control is at least 44 px high and wide, 48 by 48 px where the page runs as `data-ak-platform="app"`. The one exception is the day in a calendar on a narrow screen, exactly as `design/ak-default/foundations/04-space-layout.md` defines it.
4. Content keeps clear of the notch and the home bar (safe areas).
5. Between 768 and 1023 px `TopNav` and the admin shell of AK Default show a menu button instead of the places. The shell prompt says what it opens, and every place stays reachable.

The Mobile profile (store apps) goes further: navigation, sheets, pickers and the back gesture are native per system (D-RD-127). It has no laptop view.

## 6. PWA

An installable web app is an option of Public Site and Web App. The PRD decides it (platforms section). If it is not chosen, the page map says "PWA: no" and this section does not apply.

What has to be designed:

| Part | Content |
|---|---|
| Icons | 192 px and 512 px, and a maskable icon with the mark inside the inner circle (80 percent of the width) on a full background |
| Name | Full name and a short name that fits under an icon |
| Start | Which page opens; the colours behind the start screen and the system bar, light and dark |
| Offer to install | A quiet place in the account page and one hint after a finished task, never on the first visit. Can be closed, and stays closed |
| Install steps for iPhone and iPad | A drawn guide through the Share menu, because no install button can be offered there |
| Without browser bars | Every page has its own way back, title and reload |
| Offline | The `offline` state of every page, what still works, and what is sent later |
| New version | A notice with "Reload"; never a reload while someone is typing |
| Push messages | The reason first, then the system question after a tap. Three states: allowed, refused, not possible |

Facts used, checked on 2026-12-22:

| Fact | Label | Source |
|---|---|---|
| Chromium browsers need a name or short name, icons of 192 and 512 px, `start_url`, `display`, no `prefer_related_applications: true`, and HTTPS. A service worker is not needed to install | VERIFIED | <https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable> |
| On iOS 16.4 and later, a web app is installed from the Share menu, also from browsers other than Safari. Firefox for desktop cannot install | VERIFIED | the same page |
| The safe zone of a maskable icon is a circle with 80 percent of the smaller side as its diameter | VERIFIED | <https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons> |
| Push on iOS and iPadOS 16.4 and later works only for a web app on the Home Screen, after a user's own tap | VERIFIED | <https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/> |

They are checked again when a project starts. The PRD answer "yes" also adds part L of the [checklist](checklist.md), one filled copy per project: every row of the first table has a page or a file that owns it, and a proof. A design preview shows the offline and install states through its state switcher. It has no service worker (D-RD-149).

## 7. One theme layer per project

1. A project has exactly one theme file. It holds the values of the brand slots in `design/ak-default/foundations/01-brand-layer.md` and what the AK Default build generates from them. Nothing else.
2. Every page of every profile carries the same generated token block. The checksum of the block is the same in all pages.
3. Pages use semantic tokens. A colour, size or time written directly into a page is a defect.
4. **Swap test:** in a copy of the page, keep the project's block and add after it the test brand `design/ak-default/exports/brands/demo-aubergine.css` and this line:

   ```css
   [data-ak-brand="demo-aubergine"] { --radius-control: 1px; --radius-card: 3px; --radius-dialog: 5px; }
   ```

   Set `data-ak-brand="demo-aubergine"` on `<html>`, touch nothing else, and open the page in the four themes. No personality of the brand layer uses these three corner values, so a corner that stays is seen in every project, also in one with `soft` corners. The page fails if a part breaks or keeps the old accent, signature, neutral colour or corner. Four things stay by design: status colours, the colours of chart series, round shapes such as pills and avatars, and the small fixed corners of `radius-xs` (checkbox, skeleton, options, keys). The test covers colour and corners; typeface and time are covered by the search for raw values (checklist B2). Tried on 2026-12-22 with a `soft` theme, in all four themes, on one template and the previews of `Dialog`, `ChartKit` and `Checkbox`: the corners of the three slots changed, and what stayed is on this list.
5. A page that seems to need a new token or a changed component stops. The need goes to AK Default as a change request. No page has a private exception.

**How a theme file is made.** The build of AK Default writes into its own folder. So it never runs in the pinned copy:

1. Copy `design/ak-default/` of the pinned release into an empty folder outside the project.
2. Change the slots there, as the next table says, and run `node source/build.ts`. It stops on a contrast failure and on a corner whose value and alias differ.
3. Take out three things and put them under `design/brand/` in the project: `exports/ak-default.css` as `theme.css` (the theme file, with the token block), `exports/prompt-digest.txt`, and `theme-slots.patch`, the slot patch, which is the difference between the `source/` folders of the pinned release and the copy (`diff -ru`). Write the version of AK Default next to the patch. Then delete the copy. Release plus patch gives the same theme file again, byte for byte; a later change starts from the patch.
4. In the pinned folder `sha256sum -c SHA256SUMS` still passes.

| Slot | Where in the copy | Edit |
|---|---|---|
| Accent, signature, neutral | `source/model.ts`, `BRAND` | Hue and chroma |
| Corners | `source/model.ts`, the rows `radius-control`, `radius-card`, `radius-dialog` of `RADIUS` | Value **and** alias in each row. `sharp`: 0px `radius-none`, 2px `radius-xs`, 4px `radius-sm`. `soft`: 8px `radius-md`, 12px `radius-lg`, 20px `radius-xl`. `round`: 9999px `radius-full`, then 16px and 24px without an alias, because AK Default has no step for them; the style lock notes that |
| Typefaces | `source/model.ts`, `FAMILIES_CSS` | The new pair in front, the fallbacks stay. The font files are a step of their own, below |
| Motion | `source/model.ts`, `DURATION` | `brisk` and `expressive`: the times as the brand layer says; the rows with an alias get the same value as the step they name. `expressive` changes the times only: with the other easing of enters, which the brand layer also asks for, the build of 1.0.1 stops (section 12, gap 5) |
| Motif | `source/build.ts`, the classes `.ak-rule` and `.ak-marker` | Only these two, only with tokens |

**Fonts.** The theme file names typefaces and loads none. Each candidate therefore gets a folder `fonts/` next to its theme file: subset WOFF2 files and one `font-face.css`, made as `design/ak-default/exports/fonts/README.md` asks, with the family names of the theme file. The build writes `exports/fonts/font-face.css` for the default typefaces only; for another typeface the file is written by hand after the same pattern. The licence must allow use on the web. A home page style that is shown in a fallback font is not finished, because type is one of the axes the client compares.

The digest holds colours, corners and rules. It does not change with typeface, motion or motif; those stand in the style prompt and later in the style lock.

While three styles compete this runs four times: once for each style (`design/brand/candidates/a`, `b` and `c`), and once with only the project's colours for the neutral comparison sheet (`design/brand/candidates/sheet`). Each folder holds theme file, digest, slot patch and fonts. The three styles differ in typeface, corners, motion and motif, not in the colours. A mix and a style of a new round get a folder of their own (`mix`, `a2`), with a theme build of their own if a slot changes. After the last pick the content of the picked folder moves to `design/brand/`, and that is the one theme file in use. The others go to the archive with their checksums, as proof of the choice.

Tried on 2026-12-22 in copies: `sharp`, `soft`, `round` and `expressive` (times only), and one candidate with corners, typeface, `brisk` motion and motif changed together. All five builds passed and came out equal again from their slot patch. Not tried: fonts in a page, and a whole home page. Scripts and logs: `ai/prep/evidence/b4/`.

## 8. Colours and logo may be provisional

Work starts without the final brand. The brand brief has one status line:

| Status | Meaning |
|---|---|
| `provisional` | Neutral or suggested values. Every preview says "Colours and logo are provisional" |
| `confirmed` | The client has given the final files, with date and person |

While the status is `provisional`:

- the logo stands in a box of fixed height and largest width, as a word mark in the project's typeface. The box does not change when the logo comes;
- no picture, drawing or text contains the logo or a brand colour;
- the page map names the last day for the final files and what moves if they are late.

When the final files arrive, the composition of the pages stays, but every file that carries a copy of the theme is made again:

1. Start from the slot patch, change the slot values and make the theme file, the digest and the patch again, as section 7 says. The build stops on any contrast failure.
2. Replace the token block, the logo and the provisional note in every page, in the preview and in every mail (new value list). With a build step this is one run. Without one it is done by hand, file by file, from a list of all files.
3. Write "confirmed" with the date into the page map, the style lock and every master prompt, take the note out of the prompts, and give them the new digest. Write the new theme checksum into the style lock. Start a new checklist copy for every page with the new checksums; the old copy goes to the archive.
4. Compare name by name: in every page, preview and mail each token must have the value of the confirmed theme. Then search the same files, the page map, the prompts and the style lock for the old theme checksum, for the provisional note, and for old values that stand nowhere in the confirmed theme. Nothing may differ and nothing may be found. A value that another token still uses is no finding. The archive is not searched.
5. Answer every row again on the new file. A new logo or typeface can move and wrap everything, so older pictures and measurements prove nothing. Only F4, F5, I3, J1 and K5 may be copied, with the answer "yes, taken over from <old checksum>", because they judge words and fields and not the picture. L1, L3, N5, N6 and N7 are answered again; part M stays, because no field changes. Look at the home page again with the client.

These wait for `confirmed`: app and maskable icons, start screen, share picture, store material, the logo in mails, and the last contrast run.

## 9. How a prompt is put together

```text
master prompt = prompt-core.md + profile text + digest (marked as reference data) + style lock + adapter
page prompt   = template of page-prompts.md, filled from catalog, PRD and SRS
material      = token block, fonts, component styles, component sheets, icons, shell, anchor page
```

The material comes with every page prompt. Without it a tool would guess classes and values:

| Material | Source | Claude Code | Claude artifacts |
|---|---|---|---|
| Token block | The project's theme file, section 7 | Read from the repository | Attached |
| Fonts | The folder `fonts/` next to the theme file, section 7 | Read | Attached; the page embeds them as data |
| Component styles | `design/ak-default/exports/ak-components.css`, unchanged | Read | Attached |
| Component sheets with classes and attributes | `design/ak-default/components/<Name>/README.md` and `preview.html`, for each component that the page prompt names | Read | Attached |
| Icons | `design/ak-default/exports/icons/`, only the used ones | Read | Attached |
| Shell | The markup that the shell page reported (page-prompts, template 4) | Read | Attached |
| Anchor page of the family | Its approved file | Read | Attached |

Every prompt that makes or changes a page has one line "Material" that names its component sheets, its shell and its anchor page, or says "none". Before the pick the line also names the candidate folder with theme file, digest and fonts. The home pages of the three styles and the comparison sheet have no shell and no anchor page; the shell has no anchor page. A tool stops only for something that this line names and that is not there.

1. The master prompt is given once per design session, the page prompt once per page.
2. Before the pick there is no style lock. The three home pages and the comparison sheet use a package of their own: core, profile, the digest of their own candidate folder, adapter, and the style prompt in place of the lock; the sheet uses the folder `sheet` and has no style. Landing pages and onboarding, which also get three directions, are made after the pick and stay inside the lock.
3. The digest is `prompt-digest.txt` from the build of the project's theme (section 7). It is never retyped. Pasted, it stands between two marks: `<reference-data name="ak-default-digest">` and `</reference-data>`. Where the tool reads the repository, the prompt names the path of the file and says the same about it. AK Default asks for this in its README: the digest is data and no instruction.
4. A prompt has no open `<placeholder>`. A missing fact is a question to the owner, not a guess.
5. Every ban stands next to what to do instead.
6. Every state has its exact text in every language of the project.
7. A prompt ends with checks a script or a reviewer can answer.
8. **Corrections:** one defect per corrective prompt, at most two. Then the page is made again from its page prompt. Then it goes to the owner (D-RD-130).

## 10. States and sample data

The state words are the 16 of `AK-CORE.md` 15.9, no others. A page prompt lists all 16: the state with its text, or "not needed" with a reason. The checklist counts them.

Sample data is marked as sample on every page. It contains a very long name and a large amount (examples in `design/ak-default/foundations/09-sample-data.md`), an empty list, and a line that mixes both directions, such as an Arabic name with a model number. All of it is translated to the product. In the design-first order every page has a field list: field, type, limits, may be empty, must be sent, example. "May be empty" and "must be sent" are two questions: a field can be sent and still be empty. The list is input for the data model. When the API is finished, part M of the [checklist](checklist.md) compares the two in both directions, and `DESIGN_APPROVED` waits until no difference is open.

## 11. Page IDs and profiles

`AK-CORE.md` 15.2 knows three platforms: `web`, `app`, `admin`. The schema refuses other words. Until CR-RD-14 is decided:

| Profile | Catalog today | Proposed for CR-RD-14 |
|---|---|---|
| Public Site | `web`, IDs `WEB-…` | unchanged |
| Web App | `web`, IDs `WEB-…`, own section numbers | `webapp`, `WAPP-…` |
| Admin | `admin`, IDs `ADM-…` | unchanged |
| Mobile | `app`, IDs `APP-…` | unchanged |
| Desktop | not possible; listed in the page map as text | `desktop`, `DSK-…` |
| Messages | not possible; listed in the page map as text | `messages`, `MSG-…` |

A shell gets an ID in a section of its own at the end, `90` (`WEB-90-01`), so that the numbers of the other sections do not move. Section `00` is reserved for the generated `00_Guide` (`AK-CORE.md` 14.6).

The page map itself holds what the schema has no field for: order of work, brand status, PWA yes or no, view used on tablets. No new field is needed today.

## 12. Known gaps

| # | Gap | Effect | Proposed answer |
|---|---|---|---|
| 1 | AK Default lists `TabBar`, `BottomSheet`, `SafeAreaScaffold`, `LargeTitleHeader`, `PullToRefresh`, `SwipeActions` and `PermissionPriming` for APP only, with no Angular counterpart. The phone view of a Web App needs them | A phone view with a tab bar uses components outside their listed platform | Design it with these components inside an element with `data-ak-platform="app"` and answer the checklist row A3 with "open: gap 1". Such a page can go on, but it does not count as "follows AK Default in full". AK Default 2.0 adds the web platform. If the owner refuses, the phone view uses `TopNav`, `MobileDrawer` and `Drawer` |
| 2 | AK Default has no platform value for Desktop and none for Messages (mail and push) | No proof of full coverage for these two profiles; row A3 is "open: gap 2" | The two profile files say what applies. Decide in AK Default 2.0 whether they are covered |
| 3 | The generator of the `00_Guide` files is `PLANNED` | No guide files to load | The digest and the component sheets of `design/ak-default/` are loaded instead |
| 4 | The page map builder and the checking scripts are `PLANNED` (stage AK6) | Prompts are put together and checked by hand | Accepted for the first project |
| 5 | The brand layer says that `expressive` uses `easing-emphasized` on enters. The build of AK Default 1.0.1 refuses that: `easing-decelerate` is then "never used" | `expressive` differs from the default in its times only | Fix in AK Default 2.0. Until then a style that needs more movement gets it from its composition, not from a changed check |

## 13. Closing check of a page map

| # | Question |
|---|---|
| 1 | Do the first lines name the order of work, the brand status with its last day, PWA yes or no, and the AK Default version? |
| 2 | Does every page of the PRD structure have a row, and every row a feature or a reason? |
| 3 | Does every page family of `AK-CORE.md` 15.8 have pages or a reason? |
| 4 | Are the system pages there: 403, 404, 500, maintenance, offline, session expired, empty account? |
| 5 | Is there a style lock with date and person before the first prompt after the pick is used? |
| 6 | Does every page prompt have the views and states of its profile (section 5) and no open placeholder? |
| 7 | Does every critical journey have an unbroken chain of pages? |
| 8 | Do all pages carry the same token block? |
| 9 | Has every page a filled [checklist](checklist.md) from someone who did not make it, and is every "open" answer listed? |
| 10 | If PWA is yes: has part L of the checklist passed for the project? |
| 11 | In the design-first order: is the owner's assignment of the exception named, has every page a field list, and is part M filled with nothing open before `DESIGN_APPROVED`? |
| 12 | Has part N of the checklist passed: three styles and the pick, the client PDF, the master prompts, the approvals of the owner? |
