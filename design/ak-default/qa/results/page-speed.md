# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of 390 x 844, 150 ms latency,
1.6 Mbit/s down, the processor 4 times slower, an empty cache, files sent uncompressed; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit 2500) | CLS (limit 0.1) |
| --- | --- | --- |
| TemplateAdminDetail | 2104 | 0.000 |
| TemplateAdminDetailStates | 2064 | 0.000 |
| TemplateAdminList | 2084 | 0.000 |
| TemplateAdminStates | 2084 | 0.000 |
| TemplateAppHome | 2052 | 0.000 |
| TemplateAppStates | 2104 | 0.000 |
| TemplateDetail | 2092 | 0.000 |
| TemplateDocument | 2120 | 0.000 |
| TemplateFlow | 2104 | 0.000 |
| TemplateFlowStates | 2068 | 0.000 |
| TemplateWebHome | 2116 | 0.000 |
