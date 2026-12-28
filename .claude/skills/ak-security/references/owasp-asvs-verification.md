# owasp-asvs-verification

The OWASP Application Security Verification Standard, version **5.0.0** (May 2025): 17 chapters, three levels. Use it to check in an orderly way, not as a badge: OWASP certifies nobody.

## How

1. The owner picks the level. Level 1 is the floor; the standard says most applications should aim for level 2, which fits a product that keeps data of companies or people. Level 3 is for very high risk.
2. Pick the chapters of the change. Read the chapter at the release, never from memory: the numbers changed from version 4.
3. Cite a requirement as `v5.0.0-<chapter>.<section>.<requirement>`, copied from the file, with its level.
4. One line each: identifier, the requirement in our words, met (test or file and line), not met (a finding), not applicable (why) or not checked. A requirement that asks for a written decision needs the decision and then the code that follows it.
5. The result states the version, the level, the chapters taken and the ones left out.

## The chapters against a copy

| Chapter | In this stack |
|---|---|
| V1 encoding and sanitization, V2 validation and business logic | Angular escapes; input is checked only where a schema is declared |
| V3 web front end | Three headers; no content policy |
| V4 API and web service | JSON over HTTP; no limit on requests |
| V5 file handling | No files yet |
| V6 authentication, V7 session, V8 authorization | Not built. Only the wall between tenants exists |
| V9 self-contained tokens, V10 OAuth and OIDC | Only with a sign-in that uses them |
| V11 cryptography, V12 secure communication | No TLS in the local stack |
| V13 configuration, V14 data protection | Local defaults; `secrets-and-key-management`, `privacy-data-minimization` |
| V15 secure coding and architecture, V16 logging and errors | Lint borders, one logger, errors without details |
| V17 WebRTC | Not used |

This table says where to look first. It is not a result: the state of each line in a project comes from reading that project.

Sources, read on 2026-12-28: ASVS 5.0.0 release, <https://github.com/OWASP/ASVS/tree/v5.0.0_release/5.0/en>.
