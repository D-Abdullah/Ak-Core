# privacy-data-minimization

## List the data about people first

One line for each field, in `docs/11-security/`: what, about whom, why we need it, who reads it, how long it is kept, where copies of it go. A field without a "why" is not collected. A date of birth where "over 18: yes or no" is enough, or a copy of an identity paper "just in case", is a risk that we choose.

## Where copies go in this stack

| Place | Watch |
|---|---|
| Database | The `label` of the sample is text that a person typed: treat every free text as personal data |
| Events and jobs | Send IDs, not the data. Finished jobs stay in Valkey for an hour, failed ones for seven days; rows of the outbox stay in the database until somebody removes them |
| Logs of the programs | Only the listed fields, and `redact` cannot know that a word is a name: log the ID |
| Log of PostgreSQL | It writes the text of slow and failed statements. The setting here leaves out bound parameters (`compose.local.yml`); a value written into the SQL text is logged |
| Log of the web server | It writes the path of each request. A name and password before the host, and all from `?`, `#`, `;` or `&` on, are cut, also percent-encoded once or more; headers and the client address are left out (`Caddyfile.local`). Not found: a mark in mixed encoding, a password in an address inside the path, a token that is a part of the path, and the method. So no name, e-mail address or token in a path |
| Settings history | `who` and `reason` of a change are kept for good: no name of a customer in a reason |
| Request log of the API | It writes the path of each request: no name, e-mail address or token in a path |
| Client log | Keeps no typed text. A page address that is not listed in `ROUTES` is recorded as `/other`: list no address that holds a name or a number of a person |
| Error tool, analytics, AI provider, mail | Data leaves us: each is a decision of the owner, with where it is processed |
| Backups | A deleted record stays in them until they expire (`ak-recovery`) |
| Test and sample data | Made up. No export of real customers on a developer machine |

Deletion of a person or a company is built and tested with `ak-database`: every place of the table above, or the reason why it stays.

## Ask the owner

In which countries are the people and the data; what is sensitive (health, children, money, identity papers, place); what did a person agree to, and how do they take it back; who may ask for a copy or deletion, and who answers; how long is each kind kept.

## Data may have leaked

Tell the owner at once; keep the logs; write down what is known and when it was noticed, without copying the data. Some laws give a short time from that moment to report. Nobody sends a message to people or an authority without the owner.

## What to claim

Say what was done and checked, never "compliant" or "GDPR ready". Which law applies, what it asks and whether this is enough is **to be confirmed by a professional**.
