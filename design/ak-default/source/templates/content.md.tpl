# Content and glossary

Version {{VERSION}}. Words used in the interface, in both languages, so the same thing always has the same name (audit finding D-23). English is US English spelling, with dates and numbers formatted as `en-GB` (day-first, Monday-first calendars), which matches Egypt and Gulf usage (owner decision 2026-12-04, DS-50); sentence case, no full stop on labels and buttons. Arabic is Modern Standard Arabic written for Egyptian and Gulf readers; Western digits.

## Rules

1. Buttons and menu items are verb + noun: "Send reminder" / "إرسال تذكير". Never "OK", "Yes/No" or "Submit".
2. Destructive confirmations name the object and the consequence with numbers; the safe action has initial focus. Never "Are you sure?".
3. Errors say what happened, whether data or money moved, and what to do next.
4. Counts use `Intl.PluralRules`: Arabic has six plural forms (حجز واحد، حجزان، 3 حجوزات، 11 حجزًا…); never "2 حجز".
5. One term per concept; use the table below. A new term is added here before it ships.
6. Arabic product buttons use the verbal noun (إرسال، حفظ، دفع 24,300 ج.م. الآن). The imperative is allowed only in Web marketing CTAs (اشترك) and in suggestions written in the user's own voice (قارن القاعتين).
7. No real brands, apps or payment networks in samples: "Bank card", "Messaging app". `source/build.ts` fails the build on the banned terms in this file.

## Glossary

| Concept | English | Arabic | Do not use |
| --- | --- | --- | --- |
| A reservation | booking | حجز | reservation, order |
| The person who books | client | العميل | customer, user (in Admin) |
| Event venue | venue | قاعة | hall (EN), location |
| Package tier highlight | Most booked | الأكثر حجزًا | Most popular / الأكثر طلبًا |
| First payment | first payment | الدفعة الأولى | deposit, down payment |
| Remaining amount | balance | المتبقي | remaining due |
| Retry an action that failed | Try again | إعادة المحاولة | Retry now, Retry |
| Reload data that failed to load | Reload | إعادة التحميل | Refresh (for errors) |
| Pull or button that fetches new data | Refresh | تحديث | Reload |
| Remove every filter | Clear filters | مسح عوامل التصفية | Reset, Remove all |
| Start a new booking (Admin) | New booking | حجز جديد | Add booking, Create |
| First-use action on an empty list | Add a booking | إضافة حجز | New booking |
| Cancel a booking | Cancel booking | إلغاء الحجز | Delete booking |
| Start a session | Sign in | تسجيل الدخول | Log in, Login |
| Status: confirmed | Confirmed | مؤكد | Approved |
| Status: waiting for review | In review | قيد المراجعة | Pending |
| Status: payment missing | Awaiting payment / Due | بانتظار الدفع / مستحق | Unpaid |
| Status: canceled | Canceled | ملغى | Cancelled (UK) |
