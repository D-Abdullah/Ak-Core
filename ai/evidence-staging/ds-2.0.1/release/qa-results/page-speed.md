# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1700 | 0.003 |
| TemplateAdminDetail | 960 | 0.000 |
| TemplateAdminDetailStates | 992 | 0.000 |
| TemplateAdminList | 1028 | 0.000 |
| TemplateAdminStates | 944 | 0.000 |
| TemplateAppHome | 896 | 0.001 |
| TemplateAppStates | 1024 | 0.000 |
| TemplateArticle | 996 | 0.007 |
| TemplateAssistant | 944 | 0.000 |
| TemplateBlog | 1696 | 0.000 |
| TemplateCart | 940 | 0.000 |
| TemplateCheckout | 980 | 0.000 |
| TemplateChooseTime | 952 | 0.001 |
| TemplateConfirmation | 1444 | 0.000 |
| TemplateContact | 1676 | 0.000 |
| TemplateDashboard | 936 | 0.000 |
| TemplateDetail | 1024 | 0.000 |
| TemplateDocument | 1072 | 0.000 |
| TemplateEmail | 1000 | 0.001 |
| TemplateFlow | 976 | 0.000 |
| TemplateFlowStates | 972 | 0.000 |
| TemplateInvoice | 976 | 0.047 |
| TemplateLegal | 996 | 0.014 |
| TemplateMaintenance | 968 | 0.010 |
| TemplateNotFound | 972 | 0.000 |
| TemplateNotifications | 1004 | 0.000 |
| TemplateOnboarding | 924 | 0.000 |
| TemplatePricing | 1708 | 0.000 |
| TemplateProduct | 1040 | 0.037 |
| TemplateProfile | 1728 | 0.000 |
| TemplateReview | 956 | 0.009 |
| TemplateSearch | 1716 | 0.000 |
| TemplateServerError | 940 | 0.019 |
| TemplateSessionExpired | 960 | 0.023 |
| TemplateSettings | 972 | 0.000 |
| TemplateSignIn | 1700 | 0.000 |
| TemplateStates | 984 | 0.001 |
| TemplateWebHome | 2136 | 0.078 |
