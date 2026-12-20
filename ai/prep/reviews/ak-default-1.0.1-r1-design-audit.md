# Design and copy audit of AK Default 1.0.1, round 1 (ds-design-auditor, commit ce60af7)

Condensed from the auditor's report. The auditor's headline says 13 findings (10 minor, 3 nit); its own items are 14
(9 minor, 5 nit). The item list is the source. `.tpl` files are in `design/ak-default/source/previews/`.

| ID | Severity | Location | Finding | Proposed fix |
|---|---|---|---|---|
| DA-1 | minor | components/TemplateFlowStates/README.md:32 | Says "Nothing sent; input kept."; line 13 and the card say that sending is not confirmed | Row submit-failed: Sending not confirmed; input kept; says to check the Requests page before Try again |
| DA-2 | minor | Rating:4, Testimonial:8 | The 4.6 / 128 record is "ratings" in TemplateDetail and "reviews" here; the Arabic is the same | EN "of 5 · 128 ratings"; EN "Verified after use — replace with a real rating"; correct the "left on purpose" row in triage.md |
| DA-3 | minor | TemplateAdminDetail:9 | "Change reviewer" is primary, "Send reminder" secondary; the Drawer card shows the reverse for the same request | Primary on "Send reminder", secondary on the split button |
| DA-4 | minor | source/copy-exceptions.json, CommandPalette | The reason describes a group heading; the term is the first word of the command "Create invoice" in the Actions group | Correct the reason |
| DA-5 | minor | TemplateAdminStates:16-17 | The first-use state shows two buttons for one action ("New request", "Add a request") | Drop the page-head button there; exception count 3; correct its reason |
| DA-6 | minor | Sidebar:12 | "Clients" is not the glossary term | AR مقدّمو الطلبات, EN Requesters |
| DA-7 | minor | Progress:7 | اكتمال الملف reads as a file; the English is "Profile completeness" | AR اكتمال الملف الشخصي, both places |
| DA-8 | minor | PricingTable:6, :9 | The visible toggle has no unit; "لحتى" is not grammatical | AR حتى 150 طلبًا / حتى 400 طلب, EN Up to 150 requests / Up to 400 requests; caption AR مقارنة الخطط لما يصل إلى 150 طلبًا |
| DA-9 | minor | Faq:6, ContactForm:18 | Two reply promises (2 hours, 2 working days) on one contact path | AR لم تجد إجابتك؟ أرسل لنا طلبًا ونرد خلال يومَي عمل. EN Didn't find your answer? Send us a request and we reply within 2 working days. |
| DA-10 | nit | ContactForm:13 | Placeholder DD/MM/YYYY is not translated | AR يوم/شهر/سنة |
| DA-11 | nit | Avatar:11 | "YN" is not in the fixture sheet | AR ع, EN ON (Omar Nabil) |
| DA-12 | nit | PhoneInput:21 | The same error has three wordings, and this one gives no action | AR أكمل الرقم: 10 أرقام بعد +00 (مثل 000 000 0000), EN Complete the number: 10 digits after +00 (like 000 000 0000) |
| DA-13 | nit | KpiStat:7 | At 390 px the Arabic value wraps and leaves "1.24" alone on a line | Layout change |
| DA-14 | nit | SwipeActions:8 | In the open state the long name is cut in the middle of a letter | Shorter name, or ellipsis |

Doubts for a native speaker: (1) "اضغط الملف" can read as "press"; (2) "نقطة" or "نقطة مئوية"; (3) generic masculine
imperative; (4) "إكمال الطلب" for "Continue request"; (5) "الإرسال غير مؤكَّد" uses the status word; (6) direction of « »;
(7) "مسؤول واحد"; (8) "طلباتي / حسابي" against "Requests / Account".

Not checked by the auditor: a human review of the Arabic, the QA runner on the 58 changed cards, screen readers, the final
fonts, the platform kits, the Node 24.23.0 rebuild.
