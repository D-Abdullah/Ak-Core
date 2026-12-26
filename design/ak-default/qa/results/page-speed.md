# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAbout | 1684 | 0.003 |
| TemplateAdminDetail | 920 | 0.026 |
| TemplateAdminDetailStates | 932 | 0.000 |
| TemplateAdminList | 892 | 0.000 |
| TemplateAdminStates | 952 | 0.000 |
| TemplateAppHome | 884 | 0.000 |
| TemplateAppStates | 976 | 0.000 |
| TemplateArticle | 1004 | 0.007 |
| TemplateBlog | 1684 | 0.000 |
| TemplateCheckout | 1028 | 0.000 |
| TemplateChooseTime | 956 | 0.001 |
| TemplateConfirmation | 1484 | 0.000 |
| TemplateContact | 1652 | 0.000 |
| TemplateDetail | 904 | 0.000 |
| TemplateDocument | 1052 | 0.000 |
| TemplateFlow | 928 | 0.001 |
| TemplateFlowStates | 996 | 0.000 |
| TemplateLegal | 996 | 0.014 |
| TemplateMaintenance | 936 | 0.010 |
| TemplateNotFound | 920 | 0.000 |
| TemplateNotifications | 972 | 0.000 |
| TemplateOnboarding | 912 | 0.000 |
| TemplatePricing | 1704 | 0.000 |
| TemplateProfile | 1696 | 0.000 |
| TemplateReview | 928 | 0.009 |
| TemplateSearch | 1688 | 0.000 |
| TemplateServerError | 928 | 0.019 |
| TemplateSessionExpired | 896 | 0.023 |
| TemplateSettings | 968 | 0.000 |
| TemplateSignIn | 1680 | 0.000 |
| TemplateStates | 936 | 0.001 |
| TemplateWebHome | 2116 | 0.078 |
