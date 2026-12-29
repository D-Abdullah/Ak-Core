# threat-modeling-stride

Do it before a feature that adds a way in or out (sign-in, upload, a typed address, payment, a new outside service, an AI feature), and once for the whole product before it first serves real customers. The result is short and lives in `docs/11-security/`.

## The borders of a copy

Start from these, strike what does not exist, add what the project added.

| # | From, to | What to remember |
|---|---|---|
| 1 | Browser to web server to API | Without sign-in, whoever reaches the port is everybody |
| 2 | Anybody to `/api/v1/client-logs` | Public on purpose: it writes log lines that a stranger chose. It has limits, per process |
| 3 | API and worker to PostgreSQL | As the user of the application, bound by the wall; `migrate` is the owner |
| 4 | API to outbox to worker to Valkey to job | The job takes its tenant from the stored data. Whoever can write to Valkey, or run SQL as the application, acts for any tenant |
| 5 | Worker or API to an outside service | Its answer and its messages back to us are input |
| 6 | Package and image registries to the build | `supply-chain-security` |
| 7 | Build to the served page | Everything in it is public |
| 8 | Developers and agents to the repository | `ak-agent-safety` |
| 9 | Program to logs, and to an error tool if one is added | What leaves here leaves the wall |

## Six questions for each border

| | Ask | Here, for example |
|---|---|---|
| Spoofing | Can somebody pass as another person, tenant, service? | A tenant taken from a header; an incoming message without a checked signature |
| Tampering | Can data be changed on the way or at rest? | An extra field in a body; a changed job |
| Repudiation | Can somebody deny what they did? | A change without a record of who: the request log is not that record |
| Information disclosure | Can somebody read what is not theirs? | A cache keyed by record ID only; a full row in an answer; a value in a log |
| Denial of service | Can one caller take the service from others? | No limit per tenant; a heavy query; endless retries |
| Elevation of privilege | Can somebody do more than their role? | A page hidden and the address open; inviting into a higher role |

## How to write it

One line for each threat that can happen here: border, threat in one sentence (who does what), what stops it today with file or test, what is missing, what is decided (fix now, later with a date, accepted by the owner). "Nothing found" is written with the files that were read; a border that nobody looked at says "not checked". A protection that no test would miss is written as "claimed, not proven".

Weigh by two questions, in words: how hard is it to reach (by any visitor, by a signed-in person, by somebody inside), and what is lost. Fix what a visitor reaches and what crosses tenants first. Look again when a border is added.

Sources, read on 2026-12-28: OWASP Threat Modeling Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html>.
