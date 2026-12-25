# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAdminDetail | 772 | 0.026 |
| TemplateAdminDetailStates | 740 | 0.001 |
| TemplateAdminList | 784 | 0.117 |
| TemplateAdminStates | 796 | 0.000 |
| TemplateAppHome | 740 | 0.000 |
| TemplateAppStates | 744 | 0.000 |
| TemplateDetail | 736 | 0.001 |
| TemplateDocument | 832 | 0.080 |
| TemplateFlow | 804 | 0.000 |
| TemplateFlowStates | 840 | 0.000 |
| TemplateWebHome | 2576 | 0.014 |
