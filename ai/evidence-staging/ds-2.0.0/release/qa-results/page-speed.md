# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1700 | 0.003 |
| TemplateAdminDetail | 952 | 0.000 |
| TemplateAdminDetailStates | 972 | 0.000 |
| TemplateAdminList | 940 | 0.000 |
| TemplateAdminStates | 988 | 0.000 |
| TemplateAppHome | 920 | 0.001 |
| TemplateAppStates | 976 | 0.000 |
| TemplateArticle | 976 | 0.007 |
| TemplateAssistant | 928 | 0.000 |
| TemplateBlog | 1700 | 0.000 |
| TemplateCart | 968 | 0.000 |
| TemplateCheckout | 952 | 0.000 |
| TemplateChooseTime | 952 | 0.001 |
| TemplateConfirmation | 1468 | 0.000 |
| TemplateContact | 1672 | 0.000 |
| TemplateDashboard | 932 | 0.000 |
| TemplateDetail | 964 | 0.000 |
| TemplateDocument | 1056 | 0.000 |
| TemplateEmail | 936 | 0.001 |
| TemplateFlow | 956 | 0.000 |
| TemplateFlowStates | 1016 | 0.000 |
| TemplateInvoice | 984 | 0.047 |
| TemplateLegal | 1012 | 0.014 |
| TemplateMaintenance | 968 | 0.010 |
| TemplateNotFound | 932 | 0.000 |
| TemplateNotifications | 916 | 0.000 |
| TemplateOnboarding | 956 | 0.000 |
| TemplatePricing | 1712 | 0.000 |
| TemplateProduct | 1044 | 0.037 |
| TemplateProfile | 1732 | 0.000 |
| TemplateReview | 948 | 0.009 |
| TemplateSearch | 1728 | 0.000 |
| TemplateServerError | 916 | 0.019 |
| TemplateSessionExpired | 944 | 0.023 |
| TemplateSettings | 976 | 0.000 |
| TemplateSignIn | 1716 | 0.000 |
| TemplateStates | 984 | 0.001 |
| TemplateWebHome | 2132 | 0.078 |
