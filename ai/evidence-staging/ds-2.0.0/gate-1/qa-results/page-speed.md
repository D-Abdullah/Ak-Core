# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1700 | 0.003 |
| TemplateAdminDetail | 920 | 0.000 |
| TemplateAdminDetailStates | 908 | 0.000 |
| TemplateAdminList | 924 | 0.000 |
| TemplateAdminStates | 988 | 0.000 |
| TemplateAppHome | 920 | 0.001 |
| TemplateAppStates | 976 | 0.000 |
| TemplateArticle | 996 | 0.007 |
| TemplateAssistant | 936 | 0.000 |
| TemplateBlog | 1684 | 0.000 |
| TemplateCart | 1020 | 0.000 |
| TemplateCheckout | 956 | 0.000 |
| TemplateChooseTime | 940 | 0.001 |
| TemplateConfirmation | 1448 | 0.000 |
| TemplateContact | 1700 | 0.000 |
| TemplateDashboard | 976 | 0.000 |
| TemplateDetail | 984 | 0.000 |
| TemplateDocument | 1064 | 0.000 |
| TemplateEmail | 956 | 0.001 |
| TemplateFlow | 984 | 0.000 |
| TemplateFlowStates | 944 | 0.000 |
| TemplateInvoice | 1076 | 0.047 |
| TemplateLegal | 972 | 0.014 |
| TemplateMaintenance | 920 | 0.010 |
| TemplateNotFound | 940 | 0.000 |
| TemplateNotifications | 960 | 0.000 |
| TemplateOnboarding | 940 | 0.000 |
| TemplatePricing | 1708 | 0.000 |
| TemplateProduct | 1004 | 0.037 |
| TemplateProfile | 1724 | 0.000 |
| TemplateReview | 968 | 0.009 |
| TemplateSearch | 1688 | 0.000 |
| TemplateServerError | 956 | 0.019 |
| TemplateSessionExpired | 944 | 0.023 |
| TemplateSettings | 1004 | 0.000 |
| TemplateSignIn | 1708 | 0.000 |
| TemplateStates | 980 | 0.001 |
| TemplateWebHome | 2100 | 0.078 |
