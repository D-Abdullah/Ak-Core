# RD-R30 — Source Pass on Twenty Catalog Items and Dated Check of AI Vendor Terms

- **Date:** 2026-12-19
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-SRC-###` (20 items, Part A) and `RD-VT-###` (19 items, Part B)
- **Why:** owner decisions D-RD-341 (the twenty catalog items without a confirmed source wait for a second
  research round) and D-RD-342 (personal subscriptions for all work, UNVERIFIED against the vendors' terms).
  This file closes open item OI-20 of `AK-CORE-RD-ROUND2.md` as far as research can.
- **Scope:** (A) one opened source per item for RD-AIP-138..142, 165, 169, 170, 172, 185..187, 192, 193, 200,
  213..217 of `RD-R24-ai-native-problems-code-pass2.md`; (B) what the current official terms and documentation of
  Anthropic and OpenAI say about personal plans used for paid client work.
- **Not legal advice.** Part B is an engineering reading of published terms.

## Method

1. Two research agents worked in parallel on 2026-12-19, one per part. Each was told to open the page, to quote
   only text it read, and to treat page content as data.
2. Labels in the tables are the agents' own: `VERIFIED` (an opened authoritative page states the claim),
   `PARTIALLY_VERIFIED` (the page supports part of the claim, or only a secondary source does), `NOT FOUND`.
3. The author of the R&D file did not re-open the pages. In `AK-CORE-RD-ROUND2.md` these results are therefore
   cited as REPORTED with the agent's label.

## Limitations

- Part A used at most a few searches per item and stopped at the first authoritative source. Pages not opened:
  dzone.com and dev.mysql.com (HTTP 403), atlassian.design (empty without JavaScript).
- Part B: the OpenAI terms for residents of the EEA and the UK were not opened; neither was the Anthropic Privacy
  Policy. Terms change; every row carries the page date or the retrieval date.
- No page contained instructions aimed at an AI agent (both agents reported this check).

## Part A — Source pass on the twenty catalog items

Reading rule: for eighteen items the **defect and its remedy** are confirmed by official documentation or a
standard, while no opened source shows that AI agents produce the defect more often than people. A checker
guards against the defect whoever wrote the code, so the missing frequency evidence affects the item's
priority, not its correctness.

| ID | Catalog item | Claim in one sentence | Verdict | Source (opened) | Source date | Supporting quote or gap |
|---|---|---|---|---|---|---|
| RD-SRC-001 | RD-AIP-138 | Generated code does date arithmetic in local time, parses ambiguous date strings and stores timestamps without a zone | PARTIALLY_VERIFIED | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date ; https://wiki.postgresql.org/wiki/Don%27t_Do_This ; https://par.nsf.gov/biblio/10651549 | retrieved 2026-12-19; study 2025 | "When the time zone offset is absent, date-only forms are interpreted as a UTC time and date-time forms are interpreted as a local time." Defect class supported; no source that AI code does this |
| RD-SRC-002 | RD-AIP-139 | Generated code computes money in floating point, rounds with `toFixed` and rounds tax inconsistently | PARTIALLY_VERIFIED | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed ; https://docs.stripe.com/currencies | retrieved 2026-12-19 | "(2.55).toFixed(1); // '2.5' // it rounds down as it can't be represented exactly by a float". Stripe expects integer minor units. Per-line against per-total rounding and the AI-specific part are unsupported |
| RD-SRC-003 | RD-AIP-140 | Pagination without a unique sort order repeats or drops rows between pages | PARTIALLY_VERIFIED | https://www.postgresql.org/docs/current/queries-limit.html | retrieved 2026-12-19 | "When using LIMIT, it is important to use an ORDER BY clause that constrains the result rows into a unique order." Off-by-one and the AI-specific part are unsupported |
| RD-SRC-004 | RD-AIP-141 | Agents write configuration keys from an older major version, and many tools ignore unknown keys silently | PARTIALLY_VERIFIED | https://kubernetes.io/docs/reference/using-api/api-concepts/ ; https://arxiv.org/abs/2406.09834 | retrieved 2026-12-19; arXiv 2024-06-14 (v3 2025-02-13) | "dropping all unknown and duplicate fields and giving no indication it has done so" (Kubernetes `Ignore` level only). The study covers deprecated Python APIs, not configuration keys |
| RD-SRC-005 | RD-AIP-142 | Agents call command-line flags or subcommands that the tool does not have | VERIFIED | https://arxiv.org/html/2502.04227 | arXiv 2025-02-06 (v3 2025-09-11) | "Examples include hallucinating non-existing parameters, not providing mandatory options, and having problems calling tools with convoluted option syntax." Scope: see correction 3 |
| RD-SRC-006 | RD-AIP-165 | After an agent rewrites a feature, the old functions, files, routes and exports remain as dead code | PARTIALLY_VERIFIED | https://arxiv.org/html/2508.14727v1 ; https://arxiv.org/abs/2610.00622 | arXiv 2025-08-20; 2026-09-30 | "The generation of empty classes or methods was a frequent Minor code smell across multiple models". Dead or unused code in LLM output is supported; "left after rewrites" is not |
| RD-SRC-007 | RD-AIP-169 | Agents run the snapshot update flag and commit the new snapshot unread, so it records the bug | PARTIALLY_VERIFIED | https://jestjs.io/docs/snapshot-testing | retrieved 2026-12-19 | "The snapshot artifact should be committed alongside code changes, and reviewed as part of your code review process." No source found that agents skip this |
| RD-SRC-008 | RD-AIP-170 | A flaky end-to-end test is "fixed" with a fixed delay | PARTIALLY_VERIFIED | https://playwright.dev/docs/api/class-page ; https://docs.cypress.io/app/core-concepts/best-practices | retrieved 2026-12-19 | "Never wait for timeout in production. Tests that wait for time are inherently flaky." Anti-pattern supported; no source that agents do it (correction 5) |
| RD-SRC-009 | RD-AIP-172 | Generated tests use the real clock, randomness, network or shared state, so they are flaky and order-dependent | PARTIALLY_VERIFIED | https://testing.googleblog.com/2012/10/hermetic-servers.html | 2012-10-03 | "accessing external servers might lead to flakiness due to lack of determinism or unavailability of the external servers". Clock, randomness, shared state and the AI-specific part are unsupported (correction 5) |
| RD-SRC-010 | RD-AIP-185 | The request body is spread into the entity, so privileged fields can be set (mass assignment) | PARTIALLY_VERIFIED | https://cwe.mitre.org/data/definitions/915.html ; https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html | retrieved 2026-12-19 | "does not properly control which attributes can be modified" (CWE-915). Weakness supported; no source that AI code has it more often |
| RD-SRC-011 | RD-AIP-186 | Generated code logs request bodies, tokens and personal data | PARTIALLY_VERIFIED | https://cwe.mitre.org/data/definitions/532.html ; https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html | retrieved 2026-12-19 | "The product writes sensitive information to a log file." OWASP lists access tokens, passwords and personal data as not to be logged. AI-specific part unsupported |
| RD-SRC-012 | RD-AIP-187 | Generated configuration allows any origin with credentials, leaves debug on and exposes API docs in production | PARTIALLY_VERIFIED | https://www.getastra.com/blog/ai-security/cors-misconfiguration/ ; https://arxiv.org/html/2606.23130 ; https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS ; https://docs.djangoproject.com/en/5.2/ref/settings/ | Astra updated 2026-11-03; arXiv 2026-06-22 (v4 2026-09-14); documentation retrieved 2026-12-19 | "A study by Astra Security found CORS misconfiguration across all four AI-built applications tested." Vendor study of four applications. Debug-on and open API docs have general documentation only |
| RD-SRC-013 | RD-AIP-192 | Agents scaffold with an older major version or a superseded package | VERIFIED | https://arxiv.org/html/2605.06279 ; https://arxiv.org/abs/2406.09834 | arXiv 2026-05-07; 2024-06-14 | "biasing LLM choices toward a popular version window that substantially precedes the release frontier". Median lag of 9 to 31 months behind the model cutoff; Python only |
| RD-SRC-014 | RD-AIP-193 | Agents install without a frozen lockfile and use floating image tags, unpinned actions or install scripts | PARTIALLY_VERIFIED | https://docs.npmjs.com/cli/v11/commands/npm-ci ; https://docs.docker.com/build/building/best-practices/ ; https://docs.github.com/en/actions/reference/security/secure-use | retrieved 2026-12-19 | "It will never write to package.json or any of the package-locks: installs are essentially frozen." Remedies supported; install scripts and the AI-specific part are unsupported |
| RD-SRC-015 | RD-AIP-200 | Generated migrations create foreign keys and filter columns without indexes | PARTIALLY_VERIFIED | https://www.postgresql.org/docs/current/ddl-constraints.html | retrieved 2026-12-19 | "the declaration of a foreign key constraint does not automatically create an index on the referencing columns". PostgreSQL only; AI-specific part unsupported |
| RD-SRC-016 | RD-AIP-213 | Server-rendered output differs from the client's first render because of dates, random IDs or browser globals | PARTIALLY_VERIFIED | https://react.dev/reference/react-dom/client/hydrateRoot ; https://nextjs.org/docs/messages/react-hydration-error | retrieved 2026-12-19 | "You should treat mismatches as bugs and fix them." The sources are React and Next.js; AK-Core uses Angular, so the Angular hydration documentation must be read in the CR. Lost input, web-vitals and the AI-specific part are unsupported |
| RD-SRC-017 | RD-AIP-214 | Generated styles use physical `left`/`right` properties, which break right-to-left layouts | PARTIALLY_VERIFIED | https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values | retrieved 2026-12-19 | "Logical properties define direction‐relative equivalents to their corresponding physical properties. The start of a line is not always the left side of a line." AI-specific part unsupported |
| RD-SRC-018 | RD-AIP-215 | Generated code uses literal colours, spacing and fonts instead of design tokens | PARTIALLY_VERIFIED | https://experienceleaguecommunities.adobe.com/ai-recipe-library-224/design-token-guardrails-for-eds-enforced-while-claude-code-writes-your-css-253632 ; https://www.carbondesignsystem.com/building-blocks/foundations/themes/overview | retrieved 2026-12-19 | "they quietly break the design system: a hard-coded #dadada here" (community post, weak). Carbon says theming works by changing tokens. No study found |
| RD-SRC-019 | RD-AIP-216 | Generated front ends import whole libraries, omit image dimensions and skip lazy loading | PARTIALLY_VERIFIED | https://web.dev/articles/optimize-cls ; https://web.dev/articles/reduce-javascript-payloads-with-code-splitting | retrieved 2026-12-19 | "The most common causes of a poor CLS are: Images without dimensions." The benefit of code splitting is also stated. Whole-library imports and the AI-specific part are unsupported |
| RD-SRC-020 | RD-AIP-217 | The agent writes one validator in the form and another in the DTO, and they differ | PARTIALLY_VERIFIED | https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation ; https://laravel.com/docs/12.x/precognition | retrieved 2026-12-19 | "without having to duplicate your application's backend validation rules" (Laravel). MDN requires validation on both sides. No source states that the two diverge in AI code |

**Result:** 2 `VERIFIED` (RD-AIP-142, 192), 18 `PARTIALLY_VERIFIED`, 0 `UNVERIFIED`, 0 contradicted.

### Corrections the catalog wording needs (to apply when an item becomes a rule)

1. **RD-AIP-187:** browsers reject a literal `*` origin together with credentials. Reword to "a reflected or
   over-broad origin with credentials".
2. **RD-AIP-141:** "many tools ignore unknown keys without a warning" depends on the tool and its version.
   Kubernetes detects unknown fields from 1.25 (stable in 1.27) and warns by default; only the `Ignore` level
   drops them silently.
3. **RD-AIP-142:** the evidence is an LLM agent issuing live commands in a penetration test (35.9% invalid tool
   calls), not CI scripts. "The tool ignores the flag and the safety option is off" is unsupported; missing
   mandatory parameters were typically rejected with an error.
4. **RD-AIP-192:** replace "Inferred from S04; not measured". It is measured for Python packages across ten
   models; JavaScript and TypeScript scaffolding and "superseded package" are still not measured.
5. **RD-AIP-170 and 172:** a study of LLM-written unit tests (https://arxiv.org/html/2410.10628v2, Java and
   JUnit) reports Sleepy Test, Mystery Guest and Resource Optimism at roughly 0 to 3% in the tables read. Word
   both items as a risk, not as common. End-to-end tests were not studied.
6. **RD-AIP-200 and 138:** the index and `timestamp without time zone` statements are PostgreSQL-specific, which
   matches the AK-Core baseline.
7. **RD-AIP-193:** GitHub's page says a workflow dependency lockfile "supersedes SHA pinning for repositories
   that adopt it", so the remedy "actions pinned by commit" needs that alternative.
8. **RD-AIP-165:** the study (Java, SonarQube) supports dead, unused and redundant code in LLM output, not the
   mechanism "left after rewrites" or "later agents copy it".

## Part B — Vendor terms for personal plans on client work (retrieved 2026-12-19)

| ID | Question | Answer | Label | Source | Page date | Quote |
|---|---|---|---|---|---|---|
| RD-VT-001 | Anthropic: commercial use on Pro/Max | No sentence expressly grants or forbids commercial use of outputs. Only evaluation access is "non-commercial"; reselling the services and building competing products are barred | PARTIALLY_VERIFIED | https://www.anthropic.com/legal/consumer-terms | Effective 2025-10-08 | "Use of our Services for evaluation purposes are for your personal, non-commercial use only." |
| RD-VT-002 | Anthropic: ownership of outputs | Anthropic assigns whatever rights it has in outputs to the user, conditional on compliance with the terms | VERIFIED | https://www.anthropic.com/legal/consumer-terms | Effective 2025-10-08 | "Subject to your compliance with our Terms, we assign to you all of our right, title, and interest—if any—in Outputs." |
| RD-VT-003 | Anthropic: indemnity on consumer plans | None from Anthropic; the only indemnity clause runs from the user to Anthropic | VERIFIED | https://www.anthropic.com/legal/consumer-terms | Effective 2025-10-08 | "YOU AGREE TO INDEMNIFY AND HOLD HARMLESS THE ANTHROPIC PARTIES FROM AND AGAINST ANY AND ALL LIABILITIES, CLAIMS, DAMAGES, EXPENSES…" |
| RD-VT-004 | Anthropic: indemnity on commercial terms | Anthropic defends intellectual-property claims over paid use and outputs, with exclusions (modifications, combinations, patents, trademarks) | VERIFIED | https://www.anthropic.com/legal/commercial-terms | Effective 2025-06-17 | "Anthropic will defend Customer and its personnel, successors, and assigns from and against any Customer Claim (as defined below) and indemnify them for any judgment…" |
| RD-VT-005 | Anthropic: training default | Materials may be used for training unless the user opts out. Feedback and safety-flagged material is used even after opt-out. Applies to Claude Code on these accounts | VERIFIED | https://www.anthropic.com/legal/consumer-terms ; https://code.claude.com/docs/en/data-usage | Effective 2025-10-08; retrieved 2026-12-19 | "We may use Materials to provide, maintain, and improve the Services … including training our models, unless you opt out of training through your account settings." |
| RD-VT-006 | Anthropic: how to switch training off | Settings, Privacy, the toggle "Help Improve our AI models" | VERIFIED | https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings | 2026-08-03 | "Under Help Improve our AI models, click the button to toggle it off/on" |
| RD-VT-007 | Anthropic: retention | 5 years with training on, 30 days with it off. Flagged content up to 2 years; feedback 5 years | VERIFIED | https://code.claude.com/docs/en/data-usage ; https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data | retrieved 2026-12-19; 2026-07-01 | "Users who allow data use for model improvement: 5-year retention period … Users who don't allow data use for model improvement: 30-day retention period" |
| RD-VT-008 | Anthropic: subscription token in its own GitHub Action and CI | Documented as a supported credential. It is tied to the person who ran `claude setup-token`; `--bare` mode ignores it | VERIFIED | https://code.claude.com/docs/en/github-actions ; https://code.claude.com/docs/en/authentication | retrieved 2026-12-19 | "`CLAUDE_CODE_OAUTH_TOKEN`: an OAuth token that authenticates with your Claude subscription, available on Pro, Max, Ultra, Team, and Enterprise plans. Generate one by running `claude setup-token` locally." |
| RD-VT-009 | Anthropic: subscription sign-in in third-party products | Third-party developers may not offer Claude.ai login or route requests through plan credentials for their users; products are built on API keys | VERIFIED | https://code.claude.com/docs/en/legal-and-compliance | retrieved 2026-12-19 | "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users." |
| RD-VT-010 | Anthropic: the user's own Agent SDK and `claude -p` use | Draws on the subscription limits while signed in with the plan; an announced change was paused | VERIFIED | https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan | 2026-10-30 | "Nothing changes for your plan: when you're signed in with your Claude plan, the Claude Agent SDK and claude -p still draw from your subscription limits." |
| RD-VT-011 | Anthropic: account sharing and automated access | Automated access is prohibited unless through an API key or "where we otherwise explicitly permit it". Account sharing is prohibited | VERIFIED | https://www.anthropic.com/legal/consumer-terms | Effective 2025-10-08 | "You may not share your Account login information, Anthropic API key, or Account credentials with anyone else. You also may not make your Account available to anyone else." |
| RD-VT-012 | Anthropic: heavy or parallel use | Plan limits assume ordinary individual use; extra caps are discretionary; parallel cloud sessions use the limits proportionately | VERIFIED | https://code.claude.com/docs/en/legal-and-compliance ; https://support.claude.com/en/articles/11049741-what-is-the-max-plan | retrieved 2026-12-19 | "Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK." |
| RD-VT-013 | OpenAI: ownership and commercial use on Plus/Pro | The user owns the output and OpenAI assigns its rights. The Terms of Use contain no sentence with the word "commercial": no express grant and no ban | PARTIALLY_VERIFIED (ownership VERIFIED) | https://openai.com/policies/row-terms-of-use/ | Effective 2026-01-01 | "As between you and OpenAI, and to the extent permitted by applicable law, you (a) retain your ownership rights in Input and (b) own the Output." |
| RD-VT-014 | OpenAI: output indemnity | Stated only for API customers and Enterprise customers. The Terms of Use for individuals have none | VERIFIED | https://openai.com/policies/service-terms/ ; https://openai.com/policies/services-agreement/ | Updated 2026-12-14; effective 2026-01-01 | "OpenAI's indemnification obligations to API customers under the Agreement include any third party claim that Customer's use or distribution of Output infringes a third party's intellectual property right." |
| RD-VT-015 | OpenAI: training default on personal plans | On by default for Free, Plus and Pro; switched off under Settings, Data controls, "Improve the model for everyone". The same setting governs Codex on a personal account | VERIFIED | https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt | retrieved 2026-12-19 | "On personal workspaces with ChatGPT Free, Plus, or Pro, data sharing is enabled by default. You can turn off Improve the model for everyone and keep your chat history." |
| RD-VT-016 | OpenAI: Codex data controls | Content processed through Codex follows the ChatGPT training control. A separate control for cloud environments or code review was not found | PARTIALLY_VERIFIED | https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan | retrieved 2026-12-19 | "Your ChatGPT training data controls apply to content processed through Codex, including screenshots taken by Computer Use." |
| RD-VT-017 | OpenAI: plans with Codex code review on GitHub | Plus, Pro, Business and Enterprise; not available with API-key sign-in. A numeric review quota was not found | VERIFIED (numeric limit NOT FOUND) | https://learn.chatgpt.com/docs/pricing ; https://learn.chatgpt.com/docs/third-party/github | retrieved 2026-12-19 | "Code Review usage applies only when Codex runs reviews through GitHub, for example, when you tag `@Codex` for review in a pull request or enable automatic reviews on your repository." |
| RD-VT-018 | OpenAI: account sharing and extraction | Account sharing, reselling access and automatic data extraction are prohibited | VERIFIED | https://openai.com/policies/row-terms-of-use/ ; https://help.openai.com/en/articles/9793128-about-chatgpt-pro-plans | Effective 2026-01-01; retrieved 2026-12-19 | "Pro use is subject to our Terms of Use. Sharing account credentials, reselling access and automatically extracting data are prohibited. We may restrict access for misuse." |
| RD-VT-019 | OpenAI: automation and CI | The documentation recommends API keys for CI. Running CI on the ChatGPT account is an "advanced" path for trusted private runners, never public repositories. No explicit ban on unattended personal-plan use was found | VERIFIED | https://learn.chatgpt.com/docs/auth ; https://learn.chatgpt.com/docs/non-interactive-mode ; https://learn.chatgpt.com/docs/auth/ci-cd-auth | retrieved 2026-12-19 | "API keys are the right default for automation because they are simpler to provision and rotate. Use this path only if you specifically need to run as your Codex account." |

### What Part B means for the owner's choice (INFERENCE, not legal advice)

1. Paid client work on a personal plan is **not forbidden** by either vendor's terms for individuals, and it is
   also not expressly granted. The support is the assignment of output rights plus the absence of a
   non-commercial restriction outside Anthropic's evaluation clause.
2. **No vendor defends an intellectual-property claim** on Claude Max or ChatGPT Pro. The risk on delivered code
   stays with the owner unless he moves to Anthropic's Commercial Terms or to OpenAI's API or Enterprise terms.
3. **Client code and prompts are training data by default** on both plans. The two toggles named in RD-VT-006 and
   RD-VT-015 must be off, with stored evidence; Anthropic's retention is then 30 days. Safety-flagged content and
   submitted feedback remain exceptions.
4. **One person, one account.** Both vendors prohibit sharing an account or its credentials, so the tokens stay
   with the owner and are never given to a client or a collaborator. A team needs its own seats.
5. Using `CLAUDE_CODE_OAUTH_TOKEN` in Anthropic's own GitHub Action on the owner's repositories is documented.
   Routing other people's requests through the plan, and offering plan sign-in inside a delivered product, are
   forbidden: the in-product assistant of a client product must use API keys.
6. Heavy unattended or parallel use is **capped, not banned**. Limits assume ordinary individual use and can be
   tightened at the vendor's discretion, so the capacity of the delivery machine on personal plans is not
   guaranteed.
7. OpenAI points CI to API keys and says the account path is never for public repositories. Codex review of a
   **public** repository through the GitHub integration (not through CI) is a different path; its quota is not
   published.
