# Security policy

## Supported versions

AK-Core (tags `ak-core-v*`, its version is the file `VERSION`) and the AK Default design system (tags `ak-default-v*`)
are released from this repository, which also holds the specification, the agent setup and development tools.

| Part | Supported |
|---|---|
| Branch `main` | Yes |
| AK-Core | No version is released yet: use `main` |
| AK Default 2.0.x | Yes |
| AK Default 1.0.x and older versions | No |
| Other branches | No |

## Report a vulnerability

Do not write the details in a public issue, a pull request or a discussion.

1. If the **Security** tab of this repository shows **Report a vulnerability**, use it. The report stays private.
2. If it does not, open an issue with the title "Security contact request" and no details. The owner answers with a
   private channel.

Say what is affected, how to reproduce it and what an attacker could do. Never send a working secret: name the file and the
line.

One person maintains this project, so no response time is promised.

## In scope

- Secrets or personal data in the repository or its history.
- A way around the guard hooks, the deny rules or the review adapters.
- Code in `tooling/` or `design/ak-default/` that harms the machine it runs on or the pages that use it.

## Secrets

Secrets are never stored in this repository. `tooling/validators/scan-secrets.mjs` runs before every pull request. A leaked
secret is revoked first and removed from the files second.
