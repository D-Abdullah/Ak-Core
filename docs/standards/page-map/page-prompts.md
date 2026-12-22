# Page prompts

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Standard: [README.md](README.md).

Six templates, used after the master prompt of the profile. Lines that do not apply are kept with "not needed: reason".

## 1. Home page style

One prompt per style, in a session of its own, so that the three do not grow alike. The master prompt of these sessions has no style lock (section 9 of the standard); in its line "WHAT YOU GET" item 4 reads "the style prompt; no style is picked yet".

```text
Create <file>, page <PAGE-ID>, home page style <A | B | C> "<name of the style>".
There is no style lock yet. This prompt takes its place.

THE SAME IN ALL THREE STYLES, use it unchanged:
- Sections, in this order of importance: <section: purpose: full text in every language>
- Primary action: <text> leads to <page>
- Navigation: <labels>
- Sample records: <list>
- Colours: brand accent and signature as in the token block. Logo: <word mark in its box | file>
- Components: <name and variant, laptop | phone>
Material: candidate folder design/brand/candidates/<a | b | c, or the folder of a mix or new round> with theme file, digest and fonts; component sheets <names>;
shell: none; anchor page: none.
States, all 16 words, each "text in every language" or "not needed: reason": <list as in template 5>

THIS STYLE, and only this one:
- Idea in one sentence: <what a person should feel and understand>
- Layout: <...>   - Type: <...>   - Pictures: <...>   - Density: <...>
- Motion: <...>   - Shape and motif: <brand slots: radius personality, motif>
- It is clearly different from the other two in: <at least four axes>

Build the complete page, header to footer, laptop and phone each with its own composition, light and dark,
<both directions>. The order and size of sections may differ between the styles; text and facts may not.
Phone: <what this style does differently on the phone>.
Missing real content (pictures, client voices, numbers): show what has to be delivered, never an invention.

End with: the position on the six axes; five to eight rules another page would follow to belong to this
style; what the client has to deliver for it.
Check before you finish: no section is a sketch; no style rule needs a changed component; the first screen
answers what this is, for whom, and what to do.
```

## 2. Comparison sheet

```text
Create <file>, one page that shows home page styles A, B and C to <client role>. No style is picked yet; do not prefer one
in the layout: default type and corners, no motif, no motion, the same frame for all. The three pages are finished: <file A, file B, file C>, in the same folder as this page.
Material: candidate folder design/brand/candidates/sheet with theme file, digest and fonts; component sheets <names>; shell:
none; anchor page: none.
For each style: a picture of each view of the profile (web: laptop and phone) side by side at the same scale, a link to open the full page, its name, and three
lines: what it says about you, whom it suits, what it needs from you.
Then one table with the six axes and the three styles. Then the question: "Which one do we continue with?"
Everyday words, no product or design jargon, no internal IDs, no prices.
If brand status is provisional, the first line says that colours and logo are provisional and do not count in this choice.
Order: A, B, C. Recommendation: <none | style and one reason>.
```

## 3. Style lock

Not a prompt but a record. Agents fill it from the picked page; the owner confirms it.

```text
STYLE LOCK <product>, version <n>, <date>
Picked: <style>, by <role>, on <date>. Mixed in: <nothing | what, from which style>.
Brand status: <provisional until <day> | confirmed on <day>>. Theme file: <path>, checksum <sha256>.
Axes: layout <...>; type <...>; pictures <...>; density <...>; motion <...>; shape and motif <...>.
Slot values: typefaces <...>; radius <...>; motion <...>; motif <...>.
Rules every page follows: 1. <rule, example on the home page> ... 8.
Not allowed: <...>
Per profile: Web App <what carries over, what gets calmer>; Admin <type, radius, accent only>; Mobile <...>.
Changes: <date, what, who decided, pages that change with it>
```

## 4. App shell

```text
Create <file>, page <PAGE-ID>, the shell of <PROFILE>.
Material: component sheets <names>; shell: none, this page is the shell; anchor page: none.
Navigation: <places in order, with icon, for each role>. Account, language, notifications: <where>.
Laptop: <TopNav or Sidebar>, open and closed. Phone: <TabBar with places | drawer>.
Between 768 and 1023: <view>; the menu button opens <MobileDrawer | the Sidebar as a drawer>. Every place stays reachable.
Show: current place, a place with a counter, a very long label in both languages, no access, offline banner, narrowest
window. The content area holds one neutral sample page.
Every later page uses this shell unchanged. End with the exact markup that is to be reused.
```

## 5. One page

It keeps the 14 points of `AK-CORE.md` 15.6 and adds the lines marked with `+`.

```text
Create <file>, page <PAGE-ID> "<title in every language>". Shell for each role: <role: PAGE-ID>. Anchor page: <PAGE-ID | this is the anchor>.
Material: component sheets <the names of point 6>; shell <one file for each role>; anchor page <file | none,
this is the anchor>.

 1. Purpose and the person's job: <one paragraph>. Primary action: <verb and noun>. Success: <result>.
 2. People and rights: <roles; what each sees, does, cannot do>.
 3. Ways in and out: <from, to, deep links; after signing in>.
 4. Content and data:
+   Field list: <field | type | limits | may be empty | must be sent, and where the value comes from | example in every language>
+   Source of the shape: <API operation | field list only, design-first order>
 5. Laptop view: <what stands side by side, what is largest, what is visible without scrolling>.
+  Phone view: <the one task, order, what opens as a sheet, place of the primary action>.
+  Differences, at least three, each with its reason: <1> <2> <3>. What moved on the phone: <what, where to>.
+  Between 768 and 1023: <laptop view | phone view, with changes>.
 6. Components: <name and variant, laptop | phone>.
 7. States, all 16 words, each "text in every language" or "not needed: reason":
    initial, loading, skeleton, success, empty, no-results, error, partial, offline, forbidden, unauthenticated, disabled,
    submitting, success-feedback, conflict, rate-limited.
 8. Interaction and motion: <what reacts, what moves and why, level from the style lock>.
 9. Widths: checked at 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920. Special: <...>.
10. Accessibility: <landmarks, focus order on both views, names, announcements>.
    If the shell differs by role: show both, and the change from one to the other after signing in.
11. Search and sharing (public pages): <title, description, structured data type>.
12. Events: <name on element through data-ak-event>.
13. Rules a person can see: <limit, time, price; rule ID; what happens at the limit>.
14. Not on this page: <ban, and what to do instead>.
+15. PWA (if yes): <what works offline, way back without browser bars>. Parts of the project's PWA list that live on this page:
+    <none | install hint: not on the first visit, after <task>, closed stays closed | iPhone guide | new version | push screens>.
+16. Sample data: normal, longest name, largest number, empty, mixed direction: <records>.

Finish with these checks and answer each yes or no: every needed state can be switched on; both views show the same facts;
one primary action per view; no raw colour, size or time; every control has a name and a visible focus;
every width or size of the profile checked, without horizontal scroll (web: 320 to 1920, with 768 and 1023); nothing covers the focused element; all texts are the given texts.
```

How the state words are used: `loading` is the page or part that waits for data, `skeleton` is the shape it shows meanwhile. A page that shows a skeleton while loading names both and builds them as one view.

## 6. Correction

```text
Correct <file>, page <PAGE-ID>. Correction <1 | 2> of at most 2.
One defect: <what is wrong, in which view, state, theme and direction, with the picture or measured value>.
Rule it breaks: <checklist row or style lock rule>.
Wanted: <what is there afterwards>.
Material: the page itself <file, checksum>, and the material of its page prompt. After the pick, design/brand/ and the style
lock take the place of the candidate folder.
Change nothing else. End with a list of the lines you changed and why.
```

After the second correction without success the page is made again from its page prompt in a new session. For the picked home page the prompt then names `design/brand/` and the style lock instead of the candidate folder. If that fails too, the owner decides.
