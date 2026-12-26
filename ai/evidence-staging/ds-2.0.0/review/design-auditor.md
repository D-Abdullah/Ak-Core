**Result: pass. I reproduced no blocker and no major finding, and 12 minor ones.** This covers what I saw, in Chromium only. The lower parts of 23 long pages at 390 px were only partly seen, and I did not look at the 4 md templates.

Audited: AK Default 2.0.0, commit `37dcd989`. The copy's `git status` was clean at the end. Paths are relative to `<repo>/.claude/worktrees/wt-ds2-t5.3-look/design/ak-default/source/`.

## Findings (all minor)

Light theme throughout. Confidence is high unless stated. "Test" is what would prove the fix.

| ID | Where | What is seen, what is expected | Suggested fix and test |
|---|---|---|---|
| D-01 | `previews/TemplateCart.html.tpl:26-73`, `previews/TemplateCheckout.html.tpl:27-55`; both languages | The cart totals 793.50. Checkout, Confirmation, Invoice and Email say 949.50 for the same review. A reader following "Go to checkout" sees the amount change. | Use one order on all these pages, or label the cart as a different order. Test: compare the totals. |
| D-02 | `previews/TemplateReview.html.tpl:31`; Arabic, 390 and 1280 | File sizes read "MB 2.4" and "KB 86". Expected "2.4 ميجابايت", as in FileUpload. | Translate the units and isolate the value. Test: picture in Arabic. |
| D-03 | `css/page-home.css:71-76`, used by Hero and TemplateWebHome; 390, both languages | Floor-plan labels lie on the drawing. "الرفوف" touches the desk outline, "غرفة القراءة" touches chairs, and the "العرض غير مكتوب" chip covers the wall. | Move the labels to free areas on narrow screens, or give them a background. Test: no label box crosses a shape at 390. |
| D-04 | `css/data-grid.css:17` with `css/data-table.css:32`; Table as cards, 390, both languages | The frame of a selected card shows only its corners and top and bottom lines; the sides are missing. Likely cause (medium confidence): the cells' own background covers the row's inset shadow. Selection is still clear from the fill and checkbox. | Make the cell background transparent in the card layout. Test: picture of a selected card with all four sides. |
| D-05 | `previews/TemplateAdminList.html.tpl:12-18`; both languages | "Showing 6 of 12", but no pagination or "show more", so six requests cannot be reached. | Add Pagination, or make the total 6. Test: all 12 reachable. |
| D-06 | `previews/TemplateAdminStates.html.tpl:22`; both languages | The no-results state says "0 of 6", while the list it belongs to says 12. | Use the same total as D-05. |
| D-07 | `previews/CardRail.html.tpl:28,33,75`; both languages | "In review" is amber and "Draft" blue. StatusTag (lines 8 and 11) shows them blue and neutral. The same status changes colour between cards. | Follow StatusTag. Test: one tone per status word. |
| D-08 | `previews/TemplateSettings.html.tpl:42`, `previews/TemplateOnboarding.html.tpl:41`, `previews/TemplateConfirmation.html.tpl:39`; English | "Notices" and "a notice", while the menu of the same Settings page says "Notifications". Arabic is "الإشعارات" throughout. | Use "Notifications" / "a notification", and add the term to the glossary, which has none. |
| D-09 | `previews/TemplateDetail.html.tpl:11` and the last aside hint; Arabic | "لم يُعتمد بعد" stands for "Not confirmed yet". `foundations/10-content-glossary.md:33` sets "مؤكَّد" for Confirmed. "يُعتمد" means approved, and Document uses it that way. | "لم يتأكد بعد", and the same verb in the hint. |
| D-10 | `previews/TemplateAbout.html.tpl:31`, also Blog and Article; both languages | Layla Hassan is the company's product lead and an author here. She is the customer in Profile, Checkout and Invoice, and the requester in `foundations/09-sample-data.md:22`. | Use another sample name for the staff member. |
| D-11 | `preview.css:11`; Arabic captions in NotificationCentre (23, 36), StickyActionBar (37, 46), TabBar (10), TopNav (34) | Translated captions stand at the left edge in the mono face, away from the part they describe. Preview frame only, not a shipped component. | Use the normal caption style for translated text; keep `pv-label` for code. |
| D-12 | `previews/TemplateDocument.html.tpl:16` and the change log | "( SRS )" shows gaps inside the brackets. At 390, change-log dates break to one word per line. | Remove the inline padding there; keep dates on one line. |

## Not sure (not counted)

- **Buttons with no visible result:**
  - Dashboard: "Take this request", "Review the answer", "Ask Layla for the width"
  - Detail: the three downloads
  - Document: "Download PDF", "Request review", "Add a requirement"
  - AdminDetail: "Change reviewer"
  - None reports a false success, and they may be deliberate static samples. "Take this request" does work on AdminList, so the Dashboard one stands out.
- **Settings:** three buttons share the name "Save changes". I did not check whether their forms are named for a screen reader.
- **Onboarding:** the top bar shows the initials LH while the summary says "Name: Not set".
- **Maintenance:** the full navigation stays although the service is down.
- **Arabic step name:** "المراجعة" in Flow and "التدقيق" in Checkout; I did not re-check this in the source.
- **Search on TemplateNotFound:** my crawl reported a timeout. In Arabic at 1280 the click went through and only the wait for the page load timed out. In English my test picked the hidden Arabic panel, so English is untested.

## What holds up well

RTL mirroring is sound and the Arabic is mostly natural. Loading, empty, error and offline states are well covered. The home page has a clear hierarchy and one main action.

## Seen and not seen

- **Seen:** all 77 changed cards in both languages, as Arabic 1280 light, Arabic 390 dark and English 390 light.
- **Partly seen at 390 (about the first 1500 px, a little more on Article, Invoice and Pricing):** Card, ChartKit, Illustrations, MediaViewer, MonthCalendar, StickyActionBar, Table, TemplateAbout, AdminDetailStates, AdminList, AdminStates, AppStates, Article, Blog, Cart, Contact, Detail, Document, Email, FlowStates, Invoice, Legal, Pricing, Settings. I later saw Table in Arabic light to the bottom, which leaves 23.
- **1280 dark:** only WebHome, Dashboard, AdminList and AdminStates.
- **Not seen:** the 4 md templates; most dynamic states (open dialogs, payment failure, cart undo).
- **Not checked by me:** keyboard walk, focus under sticky bars, forced colours, screen reader, 200% zoom. The gate has its own focus walk (`qa/run.ts`), but I did not run it.
- **Checks run:** `look.ts` made 616 pictures with 0 problems. I clicked every visible enabled button on the template pages (English 390, Arabic 1280), with 0 script errors.

## Mistakes I made

- The Bash guard refused about ten of my commands, mostly because it read JavaScript or Python text as shell. I rewrote them in simpler form each time; no guard was changed or switched off.
- The script for my keyboard walk was refused twice in a row. I stopped there under the two-corrections rule, so that walk was never done.
- An early run failed because its folder did not exist, and one search failed on a wrong path. I repeated the first; the second lost nothing used here.

## Left behind

My scratch folder and symlink are deleted, including the pictures, so evidence must be made again with `node look.ts --only <Card> --out <dir>`. Only the Git-ignored `node_modules` from `npm ci` remains, in `<repo>/.claude/worktrees/wt-ds2-t5.3-look/design/ak-default/qa/node_modules`.
