# Content and glossary

Version {{VERSION}}. Words used in the interface, in both languages, so the same thing always has the same name (audit finding D-23). English is US English spelling, with dates and numbers formatted as `en-GB` (day-first; calendars start on Monday). Arabic uses `ar-EG` (day-first; calendars start on Saturday). These are the two default locales of the system (owner decision 2026-12-04, DS-50; week starts from `Intl`, see `08-locale.md`). Interface text uses sentence case, no full stop on labels and buttons. Arabic is Modern Standard Arabic; Western digits. Sample nouns are domain-free (record, request, project, document, member, task, report, plan, file, team); see `09-sample-data.md`.

## Rules

1. Buttons and menu items are verb + noun: "Send reminder" / "إرسال تذكير". Never "OK", "Yes/No" or "Submit".
2. Destructive confirmations name the object and the consequence with numbers; the safe action has initial focus. Never "Are you sure?".
3. Errors say what happened, whether data or money moved, and what to do next.
4. Counts use `Intl.PluralRules`: Arabic has six plural forms (طلب واحد، طلبان، 3 طلبات، 11 طلبًا…); never "2 طلب".
5. One term per concept; use the table below. A new term is added here before it ships. "Alone" in the last column: the word is wrong only as the whole label, so "Create account" and "Reset password" are right.
6. Arabic product buttons use the verbal noun (إرسال، حفظ، دفع 24,300.00 ¤ الآن). The imperative is allowed only in Web marketing CTAs (اشترك) and in suggestions written in the user's own voice (قارن الخطتين).
7. No real brands, apps or payment networks in samples: "Bank card", "Messaging app". `source/build.ts` fails the build on the banned terms in this file.

## Glossary

| Concept | English | Arabic | Do not use |
| --- | --- | --- | --- |
| Something a person asks for | request | طلب | ticket, order |
| The person who makes a request | requester | مقدّم الطلب | customer, user (in Admin) |
| A unit of work that owns requests | project | مشروع | workspace, job |
| Plan highlight | Most chosen | الأكثر اختيارًا | Most popular / الأكثر طلبًا |
| First payment | first payment | الدفعة الأولى | deposit, down payment |
| Remaining amount | balance | المتبقي | remaining due |
| Retry an action that failed | Try again | إعادة المحاولة | Retry now, Retry |
| Reload data that failed to load | Reload | إعادة التحميل | Refresh (for errors) |
| Pull or button that fetches new data | Refresh | تحديث | Reload |
| Remove every filter | Clear filters | مسح عوامل التصفية | Reset (alone or for filters), Remove all |
| Start a new request (Admin) | New request | طلب جديد | Add request, Create (alone or for a request) |
| First-use action on an empty list | Add a request | إضافة طلب | New request |
| Cancel a request | Cancel request | إلغاء الطلب | Delete request |
| Start a session | Sign in | تسجيل الدخول | Log in, Login |
| A message that the system sends to a person | Notification | إشعار | Notices |
| Status: confirmed | Confirmed | مؤكَّد | Approved |
| Status: waiting for review | In review | قيد المراجعة | Pending |
| Status: payment missing | Awaiting payment / Due | بانتظار الدفع / مستحق | Unpaid |
| Status: canceled | Canceled | ملغى | Cancelled (UK) |
