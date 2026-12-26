# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1700 | 0.003 |
| TemplateAdminDetail | 924 | 0.000 |
| TemplateAdminDetailStates | 964 | 0.000 |
| TemplateAdminList | 984 | 0.000 |
| TemplateAdminStates | 992 | 0.000 |
| TemplateAppHome | 904 | 0.001 |
| TemplateAppStates | 1008 | 0.000 |
| TemplateArticle | 960 | 0.007 |
| TemplateAssistant | 944 | 0.000 |
| TemplateBlog | 1692 | 0.000 |
| TemplateCart | 964 | 0.000 |
| TemplateCheckout | 968 | 0.000 |
| TemplateChooseTime | 964 | 0.001 |
| TemplateConfirmation | 1424 | 0.000 |
| TemplateContact | 1668 | 0.000 |
| TemplateDashboard | 960 | 0.000 |
| TemplateDetail | 1016 | 0.000 |
| TemplateDocument | 1000 | 0.000 |
| TemplateEmail | 948 | 0.001 |
| TemplateFlow | 996 | 0.000 |
| TemplateFlowStates | 952 | 0.000 |
| TemplateInvoice | 976 | 0.047 |
| TemplateLegal | 972 | 0.014 |
| TemplateMaintenance | 916 | 0.010 |
| TemplateNotFound | 944 | 0.000 |
| TemplateNotifications | 924 | 0.000 |
| TemplateOnboarding | 924 | 0.000 |
| TemplatePricing | 1704 | 0.000 |
| TemplateProduct | 1012 | 0.037 |
| TemplateProfile | 1728 | 0.000 |
| TemplateReview | 936 | 0.009 |
| TemplateSearch | 1704 | 0.000 |
| TemplateServerError | 968 | 0.019 |
| TemplateSessionExpired | 948 | 0.023 |
| TemplateSettings | 940 | 0.000 |
| TemplateSignIn | 1684 | 0.000 |
| TemplateStates | 964 | 0.001 |
| TemplateWebHome | 2144 | 0.078 |
