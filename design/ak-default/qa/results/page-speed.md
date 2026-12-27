# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1716 | 0.003 |
| TemplateAdminDetail | 904 | 0.000 |
| TemplateAdminDetailStates | 884 | 0.000 |
| TemplateAdminList | 992 | 0.000 |
| TemplateAdminStates | 940 | 0.000 |
| TemplateAppHome | 876 | 0.001 |
| TemplateAppStates | 916 | 0.000 |
| TemplateArticle | 928 | 0.007 |
| TemplateAssistant | 896 | 0.000 |
| TemplateBlog | 1656 | 0.000 |
| TemplateCart | 952 | 0.000 |
| TemplateCheckout | 1016 | 0.000 |
| TemplateChooseTime | 896 | 0.001 |
| TemplateConfirmation | 1396 | 0.000 |
| TemplateContact | 1656 | 0.000 |
| TemplateDashboard | 896 | 0.000 |
| TemplateDetail | 980 | 0.000 |
| TemplateDocument | 992 | 0.000 |
| TemplateEmail | 948 | 0.001 |
| TemplateFlow | 956 | 0.000 |
| TemplateFlowStates | 896 | 0.000 |
| TemplateInvoice | 924 | 0.047 |
| TemplateLegal | 900 | 0.014 |
| TemplateMaintenance | 932 | 0.010 |
| TemplateNotFound | 884 | 0.000 |
| TemplateNotifications | 932 | 0.000 |
| TemplateOnboarding | 908 | 0.000 |
| TemplatePricing | 1688 | 0.000 |
| TemplateProduct | 920 | 0.037 |
| TemplateProfile | 1708 | 0.000 |
| TemplateReview | 924 | 0.009 |
| TemplateSearch | 1708 | 0.000 |
| TemplateServerError | 944 | 0.019 |
| TemplateSessionExpired | 920 | 0.023 |
| TemplateSettings | 940 | 0.000 |
| TemplateSignIn | 1676 | 0.000 |
| TemplateStates | 928 | 0.001 |
| TemplateWebHome | 2120 | 0.078 |
