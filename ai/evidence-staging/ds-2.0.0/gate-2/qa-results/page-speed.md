# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1712 | 0.003 |
| TemplateAdminDetail | 952 | 0.000 |
| TemplateAdminDetailStates | 912 | 0.000 |
| TemplateAdminList | 948 | 0.000 |
| TemplateAdminStates | 940 | 0.000 |
| TemplateAppHome | 900 | 0.001 |
| TemplateAppStates | 936 | 0.000 |
| TemplateArticle | 992 | 0.007 |
| TemplateAssistant | 944 | 0.000 |
| TemplateBlog | 1692 | 0.000 |
| TemplateCart | 968 | 0.000 |
| TemplateCheckout | 980 | 0.000 |
| TemplateChooseTime | 928 | 0.001 |
| TemplateConfirmation | 1472 | 0.000 |
| TemplateContact | 1700 | 0.000 |
| TemplateDashboard | 988 | 0.000 |
| TemplateDetail | 992 | 0.000 |
| TemplateDocument | 1048 | 0.000 |
| TemplateEmail | 996 | 0.001 |
| TemplateFlow | 1000 | 0.000 |
| TemplateFlowStates | 1012 | 0.000 |
| TemplateInvoice | 920 | 0.047 |
| TemplateLegal | 944 | 0.014 |
| TemplateMaintenance | 932 | 0.010 |
| TemplateNotFound | 940 | 0.000 |
| TemplateNotifications | 964 | 0.000 |
| TemplateOnboarding | 924 | 0.000 |
| TemplatePricing | 1744 | 0.000 |
| TemplateProduct | 1032 | 0.037 |
| TemplateProfile | 1716 | 0.000 |
| TemplateReview | 940 | 0.009 |
| TemplateSearch | 1712 | 0.000 |
| TemplateServerError | 956 | 0.019 |
| TemplateSessionExpired | 936 | 0.023 |
| TemplateSettings | 968 | 0.000 |
| TemplateSignIn | 1696 | 0.000 |
| TemplateStates | 936 | 0.001 |
| TemplateWebHome | 2124 | 0.078 |
