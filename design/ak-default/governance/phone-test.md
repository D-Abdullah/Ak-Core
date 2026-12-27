# Phone test: AK Default 2.0

For the owner. About half an hour, with one iPhone (Safari) and one Android phone (Chrome). The owner did it for 2.0.0 on 2026-12-27, before the last look changes; the result is at the end. This test approves nothing by itself. It looks for what a desktop browser cannot show: the on-screen keyboard, touch, the browser bars and the real fonts.

## Open the pages on a phone

1. Put the computer and the phone on the same Wi-Fi.
2. On the computer, in `design/ak-default/qa`: `npm ci` (first time only), then `npm run show -- --lan`. Without `--lan` the viewer answers only the computer itself.
3. It prints `On the phone (same Wi-Fi): http://<address>:4173/`. In the links below, replace `<address>` with that number. If the phone cannot open it, check the firewall of the computer.
4. When you finish, press Ctrl+C on the computer.

| Page | Arabic | English |
|---|---|---|
| Form | `http://<address>:4173/components/TemplateContact/preview.html?lang=ar` | the same with `?lang=en` |
| Dialog | `http://<address>:4173/components/TemplateSettings/preview.html?lang=ar` | the same with `?lang=en` |
| Data grid | `http://<address>:4173/components/DataGrid/preview.html?lang=ar` | the same with `?lang=en` |

Add `&mode=dark` to a link to see the dark mode. These are sample pages: nothing is sent or saved.

## What to do and what to look at

Do each part on both phones, in Arabic first, then in English. In Arabic the page starts at the right; in English at the left.

### 1. Form

1. Without typing anything, tap the send button (إرسال الرسالة / Send message). A list of three problems appears (name, email, message) and takes the focus. Is it in view, or did you have to search for it?
2. Tap the name field. Does the keyboard cover the field you type in? Does the page zoom in by itself? It should not.
3. Tap the email field. Does the keyboard offer `@`? Is the address typed from left to right, also in Arabic?
4. Open the topic list. Is the phone's own picker readable and in the right language?
5. Fill all fields and send. A message says that it arrived and repeats your email address. Is the address shown in the right order inside the Arabic sentence?

### 2. Dialog

1. Scroll to the end and tap sign out (تسجيل الخروج / Sign out). A dialog opens in the middle of the screen; the page behind it does not react.
2. Is the whole dialog in view with the browser bars showing? The safe answer (البقاء / Stay signed in) has the focus.
3. Tap outside the dialog. It stays open; that is intended.
4. Close it with the safe answer.
5. Tap delete account (حذف الحساب / Delete account). Same checks. Is the text easy to read, and are the two buttons far enough apart for a thumb? Close it with (الاحتفاظ بالحساب / Keep account).
6. Turn the phone sideways, open the dialog again. Can you reach both buttons?

### 3. Data grid

This card is a still picture of the states: filter, columns, new invoice, try again, the density switch and the row highlight do not react. Do not report that.

1. A line says to scroll sideways. Drag the first table. Does it move smoothly, and does the rest of the page stay where it is? The first column moves with the table on a phone; that is intended (it stays put only on wider screens).
2. On a phone the columns type and due date are hidden. Invoice, requester, status and amount remain.
3. Tap the check boxes. Is each one easy to hit without opening the invoice link beside it?
4. Tap the amount field with the error, in the second row. Does the keyboard show digits? Is the error text fully readable?
5. Below the first table are a failed load and an empty month. Are both clear?

### 4. Everywhere

Letters of Arabic words are joined and nothing is cut at the top or bottom. No page moves sideways as a whole. Text is readable without zooming.

## Result

Write `ok` or a few words about what is wrong. A screenshot helps.

Done by the owner on 2026-12-27 on an iPhone and an Android phone, acceptable on both; there are small points that the owner did not describe, they do not hold the release; models, system versions and a result per page were not noted. No screen reader was used.

The phone test was before all of the last look changes, and these were tried in Chromium only, not in Safari or Firefox and not on a phone. The owner looked at before and after pictures of the ten look fixes and approved them on 2026-12-27. The look changes of the last four points were made after that; the owner looked at before and after pictures of them and approved them on 2026-12-28.

| Part | iPhone, Arabic | iPhone, English | Android, Arabic | Android, English |
|---|---|---|---|---|
| Form | not noted | not noted | not noted | not noted |
| Dialog | not noted | not noted | not noted | not noted |
| Data grid | not noted | not noted | not noted | not noted |
| Everywhere | not noted | not noted | not noted | not noted |

Phone models and system versions: not noted.

Date: 2026-12-27
