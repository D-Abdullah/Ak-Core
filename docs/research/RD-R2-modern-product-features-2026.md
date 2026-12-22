---
title: "RD-R2 — Top 100 features and qualities of a modern production-grade product (2026)"
id: RD-R2
date: 2026-12-18
status: PROPOSED
author: rd-features
scope: "Public web, admin, mobile and backend products generated from AK-Core"
spec_baseline: "AK-CORE.md (3473 lines), mapped by grep on 2026-12-18"
---

# RD-R2 — Top 100 features and qualities of a modern production-grade product (2026)

## 1. Method

1. **Spec mapping first.** `AK-CORE.md` was mapped with `grep` only (headings, Part 8.2 kernel catalog lines 916–950, module specs 957–1150, Parts 9–11, 13, 16, 18–22, Appendix B). Each "AK-Core mapping" below cites a kernel ID and/or `AK-CORE.md` line numbers. "GAP" means the term or control was not found by grep (zero hits) or was found only in a weaker form; "PARTIAL" means it is covered but misses a specific 2026 element.
2. **Web research.** WebSearch plus WebFetch on official or primary sources (OWASP, web.dev, Google Search Central, NIST, Apple, Google Play, Android, Expo, HTTP Archive Web Almanac 2025, web-features explorer, W3C, EU and law-firm briefings for MENA privacy law). Access date for all sources: **2026-12-18** (some WebFetch answers came from the fetch tool's stored copy; its retrieval stamp is noted where it differs).
3. **Tool limits (honest disclosure).** The shared WebFetch budget (100/hour) and the shared WebSearch budget (200/turn) were both exhausted mid-research. About 19 pages were read in full; about 45 further URLs were seen only as search results (title and URL). Confidence labels reflect this:
   - **VERIFIED** — the fact was read on a fetched official/primary page (or is a direct quote of a fetched page).
   - **PARTIALLY_VERIFIED** — the source URL and title were seen and corroborate the claim, but the body was not read; or one part is verified and another is not.
   - **UNVERIFIED** — engineering best practice stated from professional knowledge; no 2026 source was read in this run. Thresholds in these items are **proposed AK-Core defaults**, not external facts.
4. **Prompt-injection check.** No instructions aimed at agents were observed in any fetched page or search result. Nothing to report.
5. **Tier key.** L = Lite, S = Standard, E = Enterprise (AK-CORE.md 4.1, line 444). "All" = L/S/E.
6. **No client names, no client data.** Market references are only the five built-in profiles (`eg`, `sa`, `ae`, `eu`, `uk`).

### Source index (all URLs seen in this run)

Fetched and read (F):

- F1 <https://top10.owasp.org/2025/0x00_2025-Introduction/> (OWASP Top 10:2025 list)
- F2 <https://web.dev/articles/defining-core-web-vitals-thresholds>
- F3 <https://developers.google.com/search/docs/appearance/ai-features?authuser=7> (page "last updated 2025-12-10 UTC"; tool stored copy 2026-10-27)
- F4 <https://asvs.owasp.org/> (ASVS 5.0.0, 30 May 2025)
- F5 <https://pages.nist.gov/800-63-4/sp800-63b/authenticators>
- F6 <https://nda.ie/eaa>
- F7 <https://developer.android.com/google/play/requirements/target-sdk?hl=en>
- F8 <https://developer.apple.com/support/offering-account-deletion-in-your-app>
- F9 <https://support.google.com/googleplay/android-developer/answer/13327111?hl=en>
- F10 <https://www.akamai.com/content/dam/site/en/documents/brief/2023/owasp-api-top-10.pdf>
- F11 <https://expo.dev/changelog/sdk-58>
- F12 <https://developer.apple.com/support/third-party-SDK-requirements>
- F13 <https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force>
- F14 <https://cms.law/en/are/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins>
- F15 <https://www.clydeco.com/en/insights/2026/10/sdaia-publishes-draft-amendments-to-the-pdpl>
- F16 <https://chambers.com/practice-guides/guides/data-protection-privacy-2026/uae/trends-and-developments>
- F17 <https://web-platform-dx.github.io/web-features-explorer/features/trusted-types>
- F18 <https://almanac.httparchive.org/en/2025/performance>
- F19 <https://almanac.httparchive.org/en/2025/cdn>

Seen as search results only (S):

- S1 <https://w3.org/WAI/standards-guidelines/wcag/new-in-22/>
- S2 <https://accessible-eu-centre.ec.europa.eu/content-corner/news/wcag-22-officially-w3c-recommendation-2023-10-06_en>
- S3 <https://digital-strategy.ec.europa.eu/en/policies/cra-reporting>
- S4 <https://commission.europa.eu/news-and-media/news/safer-and-more-secure-digital-products-2026-09-11_en>
- S5 <https://www.lexisnexis.co.uk/legal/news/eu-cyber-resilience-act-mandatory-vulnerability-incident-reporting-obligations-now-apply>
- S6 <https://www.rfc-editor.org/rfc/rfc9116>
- S7 <https://slsa.dev/spec/v1.1/levels>
- S8 <https://slsa.dev/spec/v1.2/zonepage>
- S9 <https://www.w3.org/TR/2026/DNOTE-web-sustainability-guidelines-20261016/>
- S10 <https://developers.openai.com/api/docs/bots>
- S11 <https://www.searchenginejournal.com/openais-crawler-docs-now-list-oai-adsbot-for-chatgpt-ads/>
- S12 <https://searchengineland.com/google-says-normal-seo-works-for-ranking-in-ai-overviews-and-llms-txt-wont-be-used-459422>
- S13 <https://www.searchenginejournal.com/google-says-llms-txt-is-purely-speculative-for-now/577576/>
- S14 <https://www.searchenginejournal.com/googles-llms-txt-guidance-depends-on-which-product-you-ask>
- S15 <https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview?utm_source>
- S16 <https://blogs.bing.com/webmaster/July-2025/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search>
- S17 <https://blogs.bing.com/search/June-2026/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare>
- S18 <https://www.searchenginejournal.com/bing-adds-geo-to-official-guidelines-expands-ai-abuse-definitions/>
- S19 <https://developers.google.com/search/docs/advanced/crawling/localized-versions>
- S20 <https://developers.google.com/search/blog/2023/05/x-default>
- S21 <https://docs.expo.dev/eas-update/rollouts/>
- S22 <https://docs.expo.dev/eas-update/rollbacks/>
- S23 <https://docs.expo.dev/eas-update/code-signing/>
- S24 <https://expo.dev/blog/the-production-playbook-for-ota-updates>
- S25 <https://fidoalliance.org/passkey-index-2025/>
- S26 <https://fidoalliance.org/the-state-of-passkeys-2026/>
- S27 <https://support.google.com/a/answer/14229414?hl=ense> (Google bulk sender guidance)
- S28 <https://mailgun.com/resources/research/yahoogle-bulk-senders>
- S29 <https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants>
- S30 <https://blog.pcisecuritystandards.org/important-updates-announced-for-merchants-validating-to-self-assessment-questionnaire-a>
- S31 <https://developer.apple.com/appstore/resources/approval/guidelines.html>
- S32 <https://bitrise.io/blog/post/what-app-stores-allow-with-ota-updates-apple-and-google-policy-explained>
- S33 <https://developer.apple.com/app-store/user-privacy-and-data-use/>
- S34 <https://www.hackerone.com/ai/owasp-top-10-llms-2025>
- S35 <https://sre.google/workbook/alerting-on-slos/>
- S36 <https://grafana.com/blog/how-to-implement-multi-window-multi-burn-rate-alerts-with-grafana-cloud/>
- S37 <https://web.dev/articles/bfcache?authuser=19>
- S38 <https://developer.chrome.com/docs/web-platform/bfcache-ccns>
- S39 <https://developer.chrome.com/docs/web-platform/prerender-pages>
- S40 <https://developer.mozilla.org/docs/Web/API/Speculation_Rules_API>
- S41 <https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available> (published 16 Oct 2025 per result title)
- S42 <https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions>
- S43 <https://developer.chrome.com/blog/view-transitions-in-2025>
- S44 <https://privacysandbox.google.com/blog/update-on-plans-for-privacy-sandbox-technologies>
- S45 <https://www.theregister.com/2025/04/22/google_privacy_sandbox/>
- S46 <https://support.google.com/google-ads/answer/13695607?hl=en> (consent mode, EEA)
- S47 <https://www.w3.org/TR/2026/WD-gpc-20260917/>
- S48 <https://almanac.httparchive.org/en/2025/accessibility>
- S49 <https://webaim.org/projects/million/2025>
- S50 <https://web.dev/articles/optimize-inp>
- S51 <https://www.theregister.com/2025/11/11/new_owasp_top_ten_broken/>
- S52 <https://www.taylorwessing.com/en/insights-and-events/insights/2025/09/european-accessibility-act-requirements-for-e-commerce-services>
- S53 <https://www.akingump.com/en/insights/alerts/saudi-data-and-ai-authority-proposes-amendments-to-implementing-regulations-of-the-pdpl-10-key-proposed-changes>
- S54 <https://www.bakermckenzie.com/en/insight/publications/2026/01/egypt-important-data-protection-update>
- S55 <https://www.morganlewis.com/pubs/2026/06/uae-establishes-federal-authority-for-artificial-intelligence-and-data>
- S56 <https://developer.apple.com/documentation/signinwithapplerestapi/revoke-tokens> (linked from F8)
- S57 <https://semgrep.dev/blog/2026/owasp-top-10-2025-whats-new>

## 2. Category summary

| Cat | Category | Items | IDs | Fully covered | Partial | GAP |
|---|---|---|---|---|---|---|
| A | Security (identity, app, API, supply chain) | 20 | 001–020 | 13 | 5 | 2 |
| B | Privacy and compliance | 10 | 021–030 | 4 | 5 | 1 |
| C | Performance (web) | 11 | 031–041 | 3 | 3 | 5 |
| D | SEO and AI-search visibility (AEO/GEO) | 9 | 042–050 | 4 | 1 | 4 |
| E | Accessibility | 7 | 051–057 | 2 | 4 | 1 |
| F | UX and premium feel | 9 | 058–066 | 8 | 1 | 0 |
| G | Internationalization and RTL | 4 | 067–070 | 3 | 1 | 0 |
| H | Observability | 6 | 071–076 | 3 | 2 | 1 |
| I | Reliability and operations | 6 | 077–082 | 5 | 1 | 0 |
| J | Product operations | 6 | 083–088 | 5 | 1 | 0 |
| K | Mobile | 8 | 089–096 | 1 | 3 | 4 |
| L | AI features in products | 3 | 097–099 | 1 | 1 | 1 |
| M | Legal pages (+ sustainability note) | 1 | 100 | 0 | 1 | 0 |
| | **Total** | **100** | | **52** | **29** | **19** |

Headline: AK-Core already covers about half of the 2026 bar outright. The gaps cluster in **mobile store compliance**, **edge/caching performance**, **AI-search controls**, **EU AI Act / CRA / EAA paperwork**, and **field (real-user) measurement**.

---

## 3. Catalog

### A. Security

#### RD-MOD-001 — Deny-by-default object- and function-level authorization
- **Why (2026):** Broken Access Control is A01 in OWASP Top 10:2025; BOLA is API1:2023 and BFLA API5:2023.
- **Acceptance:** 100% of endpoints declare a permission; every resource endpoint has a cross-user and cross-tenant negative test that returns 403/404.
- **Verify:** CI fails on an endpoint without a permission; generated `AUTHZ-MATRIX.md`; negative tests in integration suite.
- **Tiers:** All.
- **AK-Core:** K05 (lines 985–994: deny by default, CI fails if endpoint lacks permission); B.2 line 3153. Covered.
- **Sources:** F1, F10.
- **Confidence:** VERIFIED.

#### RD-MOD-002 — Phishing-resistant sign-in with passkeys (WebAuthn)
- **Why:** NIST SP 800-63B-4 cites WebAuthn as an example of phishing resistance and covers syncable authenticators; FIDO Alliance tracks mainstream passkey adoption (index reports 2025, 2026).
- **Acceptance:** Users can register and sign in with a passkey on web, iOS and Android; admins can use a passkey as MFA; passkey sign-in success rate is measured.
- **Verify:** Playwright virtual-authenticator E2E; mobile E2E on device farm; metric `auth.passkey.success_rate`.
- **Tiers:** S, E (L optional).
- **AK-Core:** K01 lines 959–960 (passkeys, admin TOTP + passkey). Covered.
- **Sources:** F5, S25, S26.
- **Confidence:** PARTIALLY_VERIFIED (NIST read; FIDO adoption figures not read).

#### RD-MOD-003 — Mandatory MFA for privileged users and step-up for sensitive actions
- **Why:** OWASP A07:2025 Authentication Failures; admin takeover is the highest-impact account compromise.
- **Acceptance:** 100% of admin accounts have MFA before first privileged action; payout, role change, export and deletion require re-authentication within the last 5 minutes (proposed default).
- **Verify:** Integration test: admin without MFA cannot reach admin API; step-up test per sensitive permission.
- **Tiers:** All (admin), E (all users optional).
- **AK-Core:** K01 line 960; 19.2 line 1995; B.2 line 3155. Covered.
- **Sources:** F1, F5.
- **Confidence:** VERIFIED (category); 5-minute window is a proposed default.

#### RD-MOD-004 — Password policy aligned to NIST SP 800-63B-4
- **Why:** NIST: single-factor passwords at least **15** characters (8 when used only in MFA); permit at least 64; **no composition rules**; **no periodic change**; **SHALL** check a blocklist of common/compromised passwords; allow password managers and paste.
- **Acceptance:** Policy rejects passwords < 15 chars for password-only accounts; no composition rules; blocklist check always on; paste allowed.
- **Verify:** Unit tests on policy; E2E paste test; config lint that blocklist is not disabled in production.
- **Tiers:** All.
- **AK-Core:** K01 lines 959–963 (Argon2id, lockout, **breached-password check "behind flag"**). PARTIAL: the blocklist is a NIST SHALL and should be on by default; minimum length not stated.
- **Sources:** F5.
- **Confidence:** VERIFIED.

#### RD-MOD-005 — Session security and token hygiene
- **Why:** OWASP A07:2025; ASVS 5.0.0 (30 May 2025) is the current verification standard.
- **Acceptance:** Access token TTL ≤ 15 min; refresh token rotates with reuse detection; cookies `Secure; HttpOnly; SameSite`; idle and absolute timeouts per role; "sign out everywhere" revokes within 60 s.
- **Verify:** Integration tests for reuse detection and revocation; header assertions in E2E.
- **Tiers:** All.
- **AK-Core:** K01 line 961; K02 lines 966–970; 13.1 Auth row. Covered.
- **Sources:** F1, F4.
- **Confidence:** PARTIALLY_VERIFIED (ASVS version verified; individual ASVS clauses not read).

#### RD-MOD-006 — Explicit CSRF defense for cookie-authenticated endpoints
- **Why:** The refresh endpoint and any SSR form post use cookies; SameSite alone is not a full CSRF control for all browsers and same-site subdomains.
- **Acceptance:** Every state-changing cookie-authenticated route requires a CSRF token or verified `Origin`/`Sec-Fetch-Site`; ZAP baseline reports no CSRF findings.
- **Verify:** Integration test posting cross-origin without token → 403; ZAP rule.
- **Tiers:** All.
- **AK-Core:** **GAP** — "CSRF" has 0 hits in AK-CORE.md (SameSite at line 961 only).
- **Sources:** F1 (A01/A07 context), F4.
- **Confidence:** UNVERIFIED (control design is best practice; no ASVS clause read).

#### RD-MOD-007 — Strict CSP with nonces and enforced Trusted Types
- **Why:** Trusted Types became **Baseline Newly Available on 2026-02-24** (Chrome 83, Safari 26, Firefox 148), so "where supported" can now mean "everywhere current".
- **Acceptance:** CSP `script-src 'nonce-…' 'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`, `require-trusted-types-for 'script'` enforced on web and admin; zero CSP violations in a release E2E run.
- **Verify:** Header test in E2E; CSP `report-to` endpoint monitored; Angular Trusted Types policy unit test.
- **Tiers:** All.
- **AK-Core:** 16.3 line 1892 ("CSP with nonces … Trusted Types where supported"); 19.2 line 2000. PARTIAL: upgrade wording to "enforced".
- **Sources:** F17.
- **Confidence:** VERIFIED.

#### RD-MOD-008 — Complete security-header baseline
- **Why:** Security Misconfiguration is A02:2025 (up from A05).
- **Acceptance:** HSTS (≥ 1 year, includeSubDomains), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` deny-list, `Cross-Origin-Opener-Policy: same-origin`, CSP `frame-ancestors` on every HTML response.
- **Verify:** CI header snapshot test against staging; ZAP baseline.
- **Tiers:** All.
- **AK-Core:** 19.2 line 1998 (HSTS); B.2 line 3156 ("Security headers and CSP verified"). PARTIAL: no named header list; `Permissions-Policy`/COOP have 0 hits.
- **Sources:** F1.
- **Confidence:** PARTIALLY_VERIFIED (ranking verified; header values are proposed defaults).

#### RD-MOD-009 — Injection prevention end to end
- **Why:** Injection is A05:2025.
- **Acceptance:** Zero raw string-concatenated SQL; all inputs schema-validated at the edge; Semgrep rule set has zero high findings.
- **Verify:** Semgrep in PR; TypeORM lint rule; DTO validation tests.
- **Tiers:** All.
- **AK-Core:** 19.2 line 2001; 18.1 Security row. Covered.
- **Sources:** F1.
- **Confidence:** VERIFIED.

#### RD-MOD-010 — Safe handling of exceptional conditions (fail closed)
- **Why:** New OWASP category A10:2025 "Mishandling of Exceptional Conditions".
- **Acceptance:** Errors return RFC 9457 Problem Details without stack traces; authorization failures fail closed; every external call has a timeout.
- **Verify:** Contract tests on error shape; chaos test on dependency failure confirms deny, not allow.
- **Tiers:** All.
- **AK-Core:** 13.1 line ~1456 (RFC 9457); 11.5 lines 1337–1345 (timeouts, degradation). Covered.
- **Sources:** F1, S57.
- **Confidence:** VERIFIED (category).

#### RD-MOD-011 — Resource-consumption limits
- **Why:** API4:2023 Unrestricted Resource Consumption.
- **Acceptance:** Per-IP, per-user and per-route limits; max body size; max page size; 429 with `Retry-After`; AI and SMS spend caps.
- **Verify:** k6 abuse scenario; integration test on 429 headers.
- **Tiers:** All.
- **AK-Core:** K18 line 1075; 13.1 Rate limits row; K29 budgets. Covered.
- **Sources:** F10.
- **Confidence:** VERIFIED.

#### RD-MOD-012 — Protection of sensitive business flows from bots
- **Why:** API6:2023 Unrestricted Access to Sensitive Business Flows (sign-up, OTP, checkout, booking).
- **Acceptance:** Bot challenge on sign-up, repeated login failures, OTP and checkout; OTP caps per number/day; cost alarm on SMS spend.
- **Verify:** E2E with challenge test keys; alert test.
- **Tiers:** All.
- **AK-Core:** K18 lines 1076–1077; B.2 line 3154. Covered.
- **Sources:** F10.
- **Confidence:** VERIFIED (category).

#### RD-MOD-013 — SSRF-safe outbound fetching in the product
- **Why:** API7:2023 SSRF; products fetch URLs for link previews, webhooks, imports and AI tools.
- **Acceptance:** One egress HTTP client with allowlist/denylist (block private, link-local, metadata IPs; re-check after DNS resolution and redirects).
- **Verify:** Unit tests with `169.254.169.254`, `localhost`, DNS-rebinding fixture.
- **Tiers:** S, E.
- **AK-Core:** PARTIAL — SSRF appears only in the engineering-agent threat model (line 2060), not as a product control in K10/K29/webhooks.
- **Sources:** F10.
- **Confidence:** VERIFIED (category).

#### RD-MOD-014 — API inventory and lifecycle
- **Why:** API9:2023 Improper Inventory Management.
- **Acceptance:** Every deployed route appears in OpenAPI; deprecated versions emit `Deprecation`/`Sunset`; no undocumented route in production.
- **Verify:** CI diff of runtime route table vs OpenAPI; breaking-change diff.
- **Tiers:** All.
- **AK-Core:** Part 13 lines 1450–1475; 21.4 CI line ~2141. Covered.
- **Sources:** F10.
- **Confidence:** VERIFIED.

#### RD-MOD-015 — Safe consumption of third-party APIs and webhooks
- **Why:** API10:2023 Unsafe Consumption of APIs.
- **Acceptance:** Provider responses schema-validated; inbound webhooks signature-verified with timestamp tolerance and idempotent processing.
- **Verify:** Contract tests with malformed provider payloads; replay test.
- **Tiers:** All.
- **AK-Core:** 13.1 Webhooks row; K27 line 1120; K14 inbox. Covered.
- **Sources:** F10.
- **Confidence:** VERIFIED.

#### RD-MOD-016 — Software supply-chain integrity (SBOM, signing, provenance)
- **Why:** "Software Supply Chain Failures" is a **new A03:2025** category. SLSA spec v1.1 and v1.2 exist.
- **Acceptance:** Every image has an SBOM, a keyless signature and a provenance attestation; deploy refuses unsigned images; Actions pinned by SHA.
- **Verify:** `cosign verify` and `gh attestation verify` in deploy job; Scorecard.
- **Tiers:** S, E (L: pinning + lockfiles).
- **AK-Core:** 19.2 lines 2002–2003; 21.4 push-to-main pipeline. Covered.
- **Sources:** F1, S7, S8.
- **Confidence:** PARTIALLY_VERIFIED (SLSA level text not read).

#### RD-MOD-017 — Secrets management with push protection
- **Why:** Leaked credentials remain a leading breach path (OWASP A04 Cryptographic Failures/A02 Misconfiguration context).
- **Acceptance:** Zero secrets in git history (gitleaks full scan); GitHub secret scanning **push protection** on; rotation runbook tested yearly.
- **Verify:** gitleaks in PR; repository setting check in `ak doctor` (proposed).
- **Tiers:** All.
- **AK-Core:** 19.2 line 1997; 18.1 Security row (gitleaks). PARTIAL: push protection setting not specified (0 hits for "secret scanning").
- **Sources:** F1.
- **Confidence:** UNVERIFIED (GitHub feature behaviour not re-read).

#### RD-MOD-018 — Security logging and alerting
- **Why:** A09:2025 renamed to "Security Logging & **Alerting** Failures" — alerting, not just logging.
- **Acceptance:** Auth anomalies, permission changes, exports and admin actions are audited and at least five security alerts route to on-call with runbooks.
- **Verify:** Alert unit tests (Prometheus rule tests); game day.
- **Tiers:** All.
- **AK-Core:** K13 lines 1040–1044; Part 22 Alerts; K01 event `auth.suspicious_login`. Covered.
- **Sources:** F1.
- **Confidence:** VERIFIED.

#### RD-MOD-019 — Vulnerability disclosure (security.txt) and EU CRA reporting readiness
- **Why:** RFC 9116 standardises `/.well-known/security.txt`. EU Cyber Resilience Act vulnerability and incident **reporting obligations apply from 11 September 2026** for products with digital elements (mobile apps and installable software placed on the EU market are in scope; pure SaaS scope needs legal confirmation).
- **Acceptance:** `security.txt` with `Contact` and `Expires` served on every public origin; VDP page; CRA reporting runbook with an ENISA/CSIRT contact path for EU-market apps.
- **Verify:** HTTP check in smoke tests; `Expires` not past (CI warning 30 days before).
- **Tiers:** All (security.txt); S/E (CRA runbook when `eu` profile and an installable app).
- **AK-Core:** **GAP** — `security.txt`, "vulnerability disclosure", "Cyber Resilience" have 0 hits.
- **Sources:** S6, S3, S4, S5.
- **Confidence:** PARTIALLY_VERIFIED (dates from several result titles; CRA timelines such as 24 h early warning not read and not asserted).

#### RD-MOD-020 — Secure file uploads
- **Why:** Uploads are a common path to stored XSS, malware hosting and data leaks.
- **Acceptance:** Type/size allowlist validated server-side by magic bytes; EXIF stripped; private files only via signed expiring URLs; malware scan hook on for user-to-user sharing.
- **Verify:** Integration tests with polyglot files and oversized uploads.
- **Tiers:** All.
- **AK-Core:** K10 lines 1019–1024. Covered.
- **Sources:** F1 (A01/A05 context).
- **Confidence:** UNVERIFIED (no upload-specific source read).

### B. Privacy and compliance

#### RD-MOD-021 — Granular consent with prior blocking and evidence-grade records
- **Why:** GDPR/ePrivacy in `eu`/`uk`; Egypt PDPL requires explicit, informed, specific consent with records and easy withdrawal, in Arabic.
- **Acceptance:** No non-essential cookie or tag fires before consent (0 requests to analytics hosts in a pre-consent HAR); consent record stores text version, purpose, timestamp, source; withdrawal as easy as giving.
- **Verify:** Playwright HAR assertion; K17 record schema test.
- **Tiers:** All with analytics.
- **AK-Core:** K17 lines 1066–1070; B.4 line 3174. Covered.
- **Sources:** F14.
- **Confidence:** VERIFIED (Egypt consent rules); GDPR text not re-read.

#### RD-MOD-022 — Google consent-mode signals when Google tags are used in the EEA
- **Why:** Google documents consent-mode updates for EEA traffic (signals for ad user data and ad personalisation). Chrome is **keeping** third-party cookies (Privacy Sandbox plans changed in 2025), so consent remains the primary control.
- **Acceptance:** If GA4/Ads is enabled, consent defaults are `denied` before the banner and update on choice; server-side tagging forwards consent state.
- **Verify:** Tag Assistant/HAR check of consent parameters in E2E.
- **Tiers:** S, E (when K30 mirrors to Google).
- **AK-Core:** PARTIAL — K30 line 1146 mentions server-side tagging but not consent-state propagation.
- **Sources:** S46, S44, S45.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-023 — Honour Global Privacy Control (GPC)
- **Why:** GPC is a W3C Working Draft (2026 revisions) and a legally recognised opt-out signal in several jurisdictions; low cost to support.
- **Acceptance:** `Sec-GPC: 1` (or `navigator.globalPrivacyControl`) is recorded as an opt-out of sale/sharing and of marketing tracking categories.
- **Verify:** E2E with GPC header set → marketing tags not loaded; consent record shows source `gpc`.
- **Tiers:** S, E.
- **AK-Core:** **GAP** — "GPC"/"Global Privacy Control" 0 hits.
- **Sources:** S47.
- **Confidence:** PARTIALLY_VERIFIED (spec status from result titles; which laws mandate it not verified here).

#### RD-MOD-024 — Self-service data-subject rights (export, correction, deletion)
- **Why:** Required by every enabled market profile; trust signal for premium products.
- **Acceptance:** User can request export (machine-readable archive) and deletion from settings; identity re-verified; SLA timer per market profile; completion notice sent.
- **Verify:** E2E for export and deletion; SLA metric in K19.
- **Tiers:** All with accounts.
- **AK-Core:** K17 line 1067. Covered.
- **Sources:** F8, F9 (deletion expectations).
- **Confidence:** PARTIALLY_VERIFIED (statutory deadlines per law not re-read).

#### RD-MOD-025 — Account deletion parity across web, iOS and Android
- **Why:** Apple 5.1.1(v): apps with account creation must let users **initiate deletion in the app**; deactivation alone is insufficient; Sign in with Apple tokens must be revoked. Google Play: in-app path **plus a web deletion link** declared in the Data safety form; incomplete answers can block updates.
- **Acceptance:** Delete-account entry in mobile settings ≤ 3 taps from profile; public web URL for deletion requests without the app; SIWA token revocation call on delete; retained data disclosed.
- **Verify:** Mobile E2E; store pre-submission checklist; integration test for revoke call.
- **Tiers:** All with a mobile app.
- **AK-Core:** PARTIAL — K17 deletion exists (line 1067) but no store-specific requirements ("App Store"/"Google Play" 0 hits).
- **Sources:** F8, F9, S56.
- **Confidence:** VERIFIED.

#### RD-MOD-026 — Automated retention and purge
- **Why:** Purpose limitation and storage limitation in all five profiles; Saudi draft amendments tighten destruction rules.
- **Acceptance:** Every entity carries a data-classification tag and retention rule; purge jobs run daily; purge evidence logged.
- **Verify:** Scheduled job tests; CI check that new entities declare retention.
- **Tiers:** S, E.
- **AK-Core:** K17 line 1068; K14 scheduler. Covered.
- **Sources:** F15.
- **Confidence:** VERIFIED (Saudi draft); retention periods are per project.

#### RD-MOD-027 — Market-profile privacy rules kept current
- **Why:** 2026 changes: **Egypt** PDPL executive regulations (Ministerial Decision 816/2025, issued 1 Nov 2025, published 25 Dec 2025; enforcement from about 1 Nov 2026; licences incl. cross-border transfer and e-marketing permits; DPO mandatory for legal entities). **Saudi** PDPL draft amendments (consultation 6 Oct–5 Nov 2026) propose in-Kingdom storage, 72 h notification for any breach, DPIA triggers. **UAE** PDPL implementing regulations still not issued.
- **Acceptance:** Each profile carries `verifiedAt` ≤ 6 months; UAE profile states that implementing regulations are pending; Egypt profile lists licence/permit steps as a launch checklist item.
- **Verify:** `ak profile check` (proposed) fails when `verifiedAt` is stale.
- **Tiers:** All.
- **AK-Core:** Part 20 lines 2084–2096. Covered (Egypt 72 h, Saudi Oct 2026 amendments). PARTIAL detail: UAE row does not state that implementing regulations are pending.
- **Sources:** F14, F15, F16, S53, S54, S55.
- **Confidence:** VERIFIED (law-firm briefings, not official gazettes; counsel confirms per project).

#### RD-MOD-028 — Breach response with regulator clocks
- **Why:** 72-hour regulator notices (GDPR; Egypt PDPC; Saudi SDAIA when harm is likely); Egypt also requires notifying data subjects within 3 days of the PDPC notice.
- **Acceptance:** Breach runbook computes deadlines from the enabled profiles; tabletop exercise yearly; affected-subject query runs in < 1 h.
- **Verify:** Tabletop record in evidence; query test.
- **Tiers:** S, E.
- **AK-Core:** K17 line 1070; 19.3 line 2010. Covered.
- **Sources:** F14, F15.
- **Confidence:** VERIFIED.

#### RD-MOD-029 — DPIA and records of processing
- **Why:** DPIAs are standard under GDPR for high-risk processing and appear as new triggers in the Saudi draft (minors, large-scale monitoring, automated decisions, emerging technologies).
- **Acceptance:** DPIA template in project docs; DPIA required before enabling K29 assistants on personal data, tracking, or minors' data.
- **Verify:** Gate checklist item at `DOCS-REVIEW`.
- **Tiers:** S, E.
- **AK-Core:** PARTIAL — records of processing and transfer register exist (19.3 line 2010); "DPIA" has 0 hits.
- **Sources:** F15.
- **Confidence:** VERIFIED (Saudi draft); GDPR Art. 35 not re-read.

#### RD-MOD-030 — Payment-page script integrity (PCI DSS v4.0.1, SAQ A)
- **Why:** PCI SSC updated SAQ A in 2025: requirements 6.4.3/11.6.1 were replaced in SAQ A by an eligibility criterion that the merchant's site is protected from script attacks affecting the payment page/iframe.
- **Acceptance:** Pages embedding provider-hosted payment fields have a script inventory, strict CSP and change detection on payment-page scripts; SAQ A eligibility statement recorded.
- **Verify:** CSP report monitoring on checkout; diff of script inventory per release.
- **Tiers:** S, E with K27.
- **AK-Core:** PARTIAL — 19.4 line 2015 (SAQ A scope) but no script-integrity control.
- **Sources:** S29, S30.
- **Confidence:** PARTIALLY_VERIFIED (blog bodies not read; wording of the criterion must be read before the control is written).

### C. Performance (web)

#### RD-MOD-031 — Core Web Vitals pass at p75 in the field
- **Why:** Google thresholds: **LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1** at the **75th percentile**, same for mobile and desktop. Web Almanac 2025: only **48% of mobile** and 56% of desktop sites pass all three.
- **Acceptance:** Field p75 per template (mobile) meets all three for 28 days before `PRODUCTION-APPROVED` of a major release; lab budgets also pass.
- **Verify:** RUM (RD-MOD-072) plus Lighthouse CI.
- **Tiers:** All public web.
- **AK-Core:** 16.3 line 1883 (lab budgets, same thresholds). PARTIAL: lab only; no field p75 criterion.
- **Sources:** F2, F18.
- **Confidence:** VERIFIED.

#### RD-MOD-032 — INP engineering discipline
- **Why:** INP good is 77% on mobile vs 97% on desktop (Almanac 2025) — mobile interactivity is the weak spot; hydration and long tasks drive it.
- **Acceptance:** No long task > 50 ms on the critical interaction path in lab traces; INP p75 ≤ 200 ms on a mid-range Android profile.
- **Verify:** Playwright + Chrome trace long-task assertion; RUM INP attribution by element.
- **Tiers:** All.
- **AK-Core:** 16.3 line 1883 (INP budget); incremental hydration (16.1). Covered.
- **Sources:** F18, S50.
- **Confidence:** PARTIALLY_VERIFIED (50 ms long-task definition from knowledge).

#### RD-MOD-033 — Route-level JS and page-weight budgets (incl. sustainability)
- **Why:** Bytes cost time on mid-range phones and energy; W3C Web Sustainability Guidelines are an active W3C Draft Note (2026 revisions).
- **Acceptance:** Initial JS ≤ 170 KB gzip on public routes (existing); total transfer ≤ 1 MB for landing templates (proposed); budget failures block merge.
- **Verify:** Bundle-size check in CI; Lighthouse `total-byte-weight`.
- **Tiers:** All.
- **AK-Core:** 16.3 line 1883 (JS budget). PARTIAL: no total page-weight budget; "sustainab"/"carbon" 0 hits.
- **Sources:** S9.
- **Confidence:** UNVERIFIED (1 MB is a proposed default; WSG content not read).

#### RD-MOD-034 — LCP image discipline
- **Why:** About **16–17% of mobile pages lazy-load their LCP image** (Almanac 2025), a self-inflicted LCP delay.
- **Acceptance:** LCP image is never `loading="lazy"`, has `fetchpriority="high"`, explicit dimensions and responsive AVIF/WebP; LCP resource load delay < 10% of LCP.
- **Verify:** Lighthouse audit `lcp-lazy-loaded`; Angular `NgOptimizedImage` `priority` lint.
- **Tiers:** All public web.
- **AK-Core:** K10 line 1022 (variants); 16.3 line 1883 (formats, dimensions). PARTIAL: no rule on LCP priority/lazy ("fetchpriority"/"preload" 0 hits).
- **Sources:** F18.
- **Confidence:** VERIFIED (statistic); acceptance values proposed.

#### RD-MOD-035 — Self-hosted, subset, script-aware fonts
- **Why:** Arabic + Latin fonts are heavy; third-party font hosts add connections and privacy issues.
- **Acceptance:** Fonts from own origin, WOFF2 subsets per script, critical face preloaded, CLS from font swap ≤ 0.02.
- **Verify:** CSP `font-src 'self'`; Lighthouse; visual check in RTL/LTR.
- **Tiers:** All.
- **AK-Core:** 16.3 line 1883; 19.2 font rule. Covered.
- **Sources:** none read in this run.
- **Confidence:** UNVERIFIED.

#### RD-MOD-036 — HTTP caching and edge-cache strategy
- **Why:** Correct caching is the cheapest performance and resilience win on a single VPS behind Cloudflare.
- **Acceptance:** Hashed assets `Cache-Control: public, max-age=31536000, immutable`; SSG HTML cached at edge with purge on publish; personalised responses `private`; edge hit ratio ≥ 85% for static assets (proposed).
- **Verify:** Header tests in smoke; Cloudflare analytics hit ratio in K19.
- **Tiers:** All.
- **AK-Core:** **GAP** — "Cache-Control"/"stale-while" 0 hits; CDN only named in topology (line 2113).
- **Sources:** F19 (CDN context).
- **Confidence:** UNVERIFIED (values proposed).

#### RD-MOD-037 — Back/forward-cache eligibility
- **Why:** Almanac 2025: `unload` handlers on ~10% of mobile pages and `Cache-Control: no-store` on 23% of sites — both block instant back navigation. Chrome documents enabling bfcache for `no-store` pages.
- **Acceptance:** Public and authenticated routes pass Chrome DevTools bfcache test; no `unload` listeners in first-party code; `no-store` only on responses that truly need it.
- **Verify:** Playwright bfcache test (navigate away/back, check `pageshow.persisted`); ESLint rule banning `unload`.
- **Tiers:** All web.
- **AK-Core:** **GAP** — "bfcache" 0 hits.
- **Sources:** F18, S37, S38.
- **Confidence:** VERIFIED (statistics); PARTIALLY (Chrome doc not read).

#### RD-MOD-038 — Speculative navigation (Speculation Rules)
- **Why:** Prerender/prefetch gives near-instant navigations in Chromium; adoption is still low on top sites (Almanac 2025: 3–5% of top-1,000 home pages).
- **Acceptance:** Public SSG/SSR pages ship conservative `moderate` prefetch rules for same-origin links; excluded: logout, cart mutations, analytics-sensitive pages.
- **Verify:** Chrome DevTools speculation panel in E2E; analytics de-duplication test for prerendered views.
- **Tiers:** S, E public web.
- **AK-Core:** **GAP** — "Speculation Rules"/"prefetch" 0 hits.
- **Sources:** F18, S39, S40.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-039 — Modern transport: HTTP/3, Brotli/Zstandard, optional Early Hints
- **Why:** Almanac 2025 (CDN chapter): 29% of CDN-served HTML on HTTP/3 vs ~0% from origins; Zstandard rose from 3% to 12% on CDNs; Early Hints remains rare (0.012% of CDN requests).
- **Acceptance:** Edge serves HTTP/3 and Brotli or Zstandard for text assets; origin (Caddy) serves compressed responses for cache misses; Early Hints only after a measured win.
- **Verify:** `curl --http3` smoke; response `content-encoding` check.
- **Tiers:** All.
- **AK-Core:** **GAP** — "HTTP/3", "Brotli", "zstd", "Early Hints" 0 hits.
- **Sources:** F19.
- **Confidence:** VERIFIED (statistics); acceptance is proposed.

#### RD-MOD-040 — Third-party script governance
- **Why:** Tags, chat widgets and embeds are the top cause of INP regressions and CSP holes.
- **Acceptance:** Every third-party script is in a registry with owner, purpose, consent category, byte cost and CSP entry; facades for video/maps/chat; new third-party script needs review.
- **Verify:** CI diff of script inventory; Lighthouse third-party summary.
- **Tiers:** All.
- **AK-Core:** **GAP** — "third-party script"/"tag manager" 0 hits.
- **Sources:** none read.
- **Confidence:** UNVERIFIED.

#### RD-MOD-041 — Right rendering mode per route with incremental hydration
- **Why:** SSG for content, SSR for dynamic public pages, CSR for admin balances SEO, LCP and cost.
- **Acceptance:** Route map declares rendering mode; SSR TTFB p75 ≤ 800 ms (proposed); hydration errors = 0 in E2E console.
- **Verify:** Route-map lint; console-error assertion; server timing.
- **Tiers:** All.
- **AK-Core:** 16.1 (lines 1853–1860); 16.2 route map. Covered.
- **Sources:** none read (Angular docs search blocked by budget).
- **Confidence:** UNVERIFIED (TTFB value proposed).

### D. SEO and AI-search visibility (AEO/GEO)

#### RD-MOD-042 — Technical SEO baseline
- **Why:** Google: to appear in AI Overviews/AI Mode "there are no additional requirements … nor other special optimizations necessary" — standard SEO is the foundation.
- **Acceptance:** Unique title/description per indexable URL; self-canonical; 301 for moved URLs; 404 log reviewed monthly; no indexable thin duplicates.
- **Verify:** Crawler (e.g., Screaming Frog/Lighthouse SEO) in release pipeline; K28 redirect tests.
- **Tiers:** All public web.
- **AK-Core:** K28 lines 1128–1130. Covered.
- **Sources:** F3.
- **Confidence:** VERIFIED.

#### RD-MOD-043 — Sitemaps plus search-console verification
- **Why:** Bing stresses sitemaps for discoverability in AI-powered search; consoles are the only first-party visibility data.
- **Acceptance:** XML sitemaps with accurate `lastmod` per locale; Google Search Console and Bing Webmaster Tools verified and sitemaps submitted at go-live.
- **Verify:** Release checklist item; sitemap validation in CI.
- **Tiers:** All public web.
- **AK-Core:** K28 line 1129 (sitemaps). PARTIAL: "Search Console"/"Bing Webmaster" 0 hits.
- **Sources:** S16, F3.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-044 — hreflang for Arabic/English and market variants
- **Why:** Google documents hreflang and `x-default` for localized versions.
- **Acceptance:** Every localized page lists all alternates, self-reference and `x-default`; alternates are reciprocal; codes valid (`ar`, `en`, `ar-SA` …).
- **Verify:** CI hreflang reciprocity check over the sitemap.
- **Tiers:** All bilingual public web.
- **AK-Core:** K28 line 1129. Covered.
- **Sources:** S19, S20.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-045 — Structured data that matches visible content
- **Why:** Google: no special schema is needed for AI features, but structured data should match the visible text.
- **Acceptance:** JSON-LD (Organization, BreadcrumbList, Article/Product/FAQ/Event as relevant) validates with zero errors; values equal rendered text.
- **Verify:** Schema validation in CI; DOM-vs-JSON-LD equality test for price/name.
- **Tiers:** All public web.
- **AK-Core:** K28 line 1129. Covered.
- **Sources:** F3.
- **Confidence:** VERIFIED.

#### RD-MOD-046 — AI-feature eligibility and snippet controls
- **Why:** Google: pages must be **indexed and snippet-eligible** to appear in AI features; controls are `nosnippet`, `data-nosnippet`, `max-snippet`, `noindex`; `Google-Extended` limits use for training/grounding in Google's other systems.
- **Acceptance:** CMS exposes per-page snippet controls; legal/pricing fragments can be `data-nosnippet`; a documented decision on `Google-Extended`.
- **Verify:** Rendered-HTML test for meta robots; robots.txt snapshot test.
- **Tiers:** All public web.
- **AK-Core:** **GAP** — K28 lists robots but not snippet controls or Google-Extended.
- **Sources:** F3.
- **Confidence:** VERIFIED.

#### RD-MOD-047 — AI crawler access policy per bot
- **Why:** OpenAI documents separate crawlers (e.g., `OAI-SearchBot` for ChatGPT search, `GPTBot` for training, and an ads crawler added later). Blocking the wrong one removes the site from AI answers.
- **Acceptance:** robots.txt generated from a policy table (search-allowed, training-decision per owner); policy recorded in the project ADR.
- **Verify:** robots.txt snapshot test; server-log check of bot hits.
- **Tiers:** All public web.
- **AK-Core:** **GAP** — no AI-crawler policy ("GPTBot"/"OAI-SearchBot" 0 hits).
- **Sources:** S10, S11.
- **Confidence:** PARTIALLY_VERIFIED (OpenAI doc page seen, not read; exact bot list must be re-read at implementation).

#### RD-MOD-048 — llms.txt: optional, not relied on
- **Why:** Google's AI-features guide says no new "AI text files" are needed; press reports say Google Search does not use llms.txt and calls it speculative, while some Google products reference it. Status: **not a ranking or citation lever for major engines as of this run**.
- **Acceptance:** If generated, llms.txt is built from K28 and costs no manual upkeep; no KPI depends on it.
- **Verify:** Generation test only.
- **Tiers:** Optional.
- **AK-Core:** K28 line 1130 ("`llms.txt` (optional)"). Covered — consistent.
- **Sources:** F3, S12, S13, S14.
- **Confidence:** PARTIALLY_VERIFIED (Google statement verified; llms.txt-specific quotes come from press titles).

#### RD-MOD-049 — AI-visibility measurement
- **Why:** Bing Webmaster Tools added **AI Performance** (public preview, February 2026) and later AI visibility insights (citation share, intents); Bing guidelines now mention GEO and AI abuse.
- **Acceptance:** Monthly report: Google Search Console performance, Bing AI Performance citations, referrals from AI assistants in analytics.
- **Verify:** K30 report definition; monthly evidence record.
- **Tiers:** S, E.
- **AK-Core:** **GAP** — no AI-visibility KPI.
- **Sources:** S15, S17, S18.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-050 — Fast change notification (IndexNow) for Bing and participating engines
- **Why:** Content freshness matters for AI-grounded answers; IndexNow pushes URL changes instead of waiting for recrawl.
- **Acceptance:** K28 publish/unpublish events ping IndexNow with the changed URLs (behind a flag).
- **Verify:** Integration test with mocked endpoint; Bing WMT IndexNow report.
- **Tiers:** S, E content sites.
- **AK-Core:** **GAP** — "IndexNow" 0 hits.
- **Sources:** S16 (sitemaps/AI search context).
- **Confidence:** UNVERIFIED (IndexNow docs not read in this run).

### E. Accessibility

#### RD-MOD-051 — WCAG 2.2 AA conformance
- **Why:** WCAG 2.2 became a W3C Recommendation on 5 October 2023; it adds criteria such as Focus Not Obscured, Dragging Movements, Target Size (Minimum), Consistent Help, Redundant Entry and Accessible Authentication.
- **Acceptance:** Zero axe serious/critical violations on every route and state; manual check of the 2.2 additions per release; touch targets ≥ 44×44 px (exceeds the 2.2 AA minimum).
- **Verify:** axe in PR; manual checklist B.3; target-size Playwright check (exists).
- **Tiers:** All.
- **AK-Core:** 19.1 (WCAG 2.2 AA); 14.7 line 1633 (44 px, reflow); B.3 lines 3161–3166. Covered.
- **Sources:** S1, S2.
- **Confidence:** PARTIALLY_VERIFIED (criterion names from knowledge; W3C page not read).

#### RD-MOD-052 — European Accessibility Act readiness (EU market)
- **Why:** The EAA applies from **28 June 2025** to e-commerce, consumer banking, e-books, electronic communications and passenger-transport websites/apps, among others; EN 301 549 is being revised as a harmonised standard.
- **Acceptance:** For `eu` projects in scope: accessibility statement/service information published, conformance evidence (audit report) stored, feedback channel for accessibility issues.
- **Verify:** Release checklist; audit record in evidence.
- **Tiers:** S, E with `eu` profile.
- **AK-Core:** Part 20 line 2091 (EAA noted). PARTIAL: "accessibility statement" 0 hits; no EAA deliverables.
- **Sources:** F6, S52.
- **Confidence:** VERIFIED (date and scope); microenterprise exemption not verified.

#### RD-MOD-053 — Accessible authentication and challenges
- **Why:** WCAG 2.2 Accessible Authentication: no cognitive function test without an alternative; password managers and paste must work (also NIST).
- **Acceptance:** Paste allowed in password and OTP fields; `autocomplete="one-time-code"`/`current-password` set; bot challenge never presents a puzzle without an accessible alternative.
- **Verify:** E2E paste test; HTML attribute lint.
- **Tiers:** All.
- **AK-Core:** PARTIAL — K01/K18 cover methods and Turnstile; "autocomplete" 0 hits.
- **Sources:** F5, S1.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-054 — Manual assistive-technology testing
- **Why:** Automated tools catch only part of the issues; WebAIM Million and Web Almanac 2025 keep reporting widespread failures (low contrast, missing labels).
- **Acceptance:** Before each release, critical journeys pass with VoiceOver (iOS/macOS), TalkBack (Android) and NVDA (Windows), in Arabic and English.
- **Verify:** Signed manual test record in evidence.
- **Tiers:** S, E.
- **AK-Core:** PARTIAL — automated axe + keyboard scripts (18.1); screen-reader names 0 hits.
- **Sources:** S48, S49.
- **Confidence:** PARTIALLY_VERIFIED (reports seen, figures not read).

#### RD-MOD-055 — User preference media queries: motion, contrast, forced colors
- **Why:** Reduced motion and high contrast are preferences, not edge cases; Windows forced-colors mode breaks token-only borders.
- **Acceptance:** `prefers-reduced-motion` disables non-essential motion; `prefers-contrast: more` selects HC theme; `forced-colors: active` keeps focus rings and control boundaries visible.
- **Verify:** Playwright emulation for all three in visual tests.
- **Tiers:** All.
- **AK-Core:** K08 line 1008; K25 line 1109; 16.3 motion. PARTIAL: "forced-colors" 0 hits.
- **Sources:** none read.
- **Confidence:** UNVERIFIED.

#### RD-MOD-056 — Native mobile accessibility
- **Why:** Store reviewers and users expect font scaling and screen-reader support.
- **Acceptance:** Layouts survive the largest OS text size without clipping; every touchable has an accessible label/role; targets ≥ 44 pt (iOS) / 48 dp (Android).
- **Verify:** Maestro/Detox runs at max font scale; accessibility inspector scan.
- **Tiers:** All with mobile.
- **AK-Core:** **GAP** — "Dynamic Type"/"font scale" 0 hits; mobile not covered by B.3.
- **Sources:** none read.
- **Confidence:** UNVERIFIED.

#### RD-MOD-057 — Accessible data-dense admin (tables, charts, live updates)
- **Why:** Admin tools are used for hours daily; accessible tables and announced updates are a productivity feature.
- **Acceptance:** Tables use semantic headers and sort state; charts have text alternatives/data tables; async changes are announced via live regions.
- **Verify:** axe; screen-reader spot checks.
- **Tiers:** S, E.
- **AK-Core:** 16.3 (live regions, CDK a11y); B.3. Covered.
- **Sources:** none read.
- **Confidence:** UNVERIFIED.

### F. UX and premium feel

#### RD-MOD-058 — Complete state coverage on every page
- **Acceptance:** Each page declares loading/skeleton/empty/no-results/error/partial/offline/forbidden/rate-limited states; skeletons only for waits > ~300 ms (proposed); no blank screens.
- **Verify:** Storybook story per state; Design QA.
- **Tiers:** All.
- **AK-Core:** 15.9 lines 1845–1847. Covered.
- **Why/Sources/Confidence:** premium products never show undefined states; no external source read — UNVERIFIED (thresholds proposed).

#### RD-MOD-059 — Optimistic UI with rollback and undo
- **Acceptance:** Reversible actions update instantly and offer undo for ≥ 5 s; failures roll back with a clear message; destructive irreversible actions require confirmation.
- **Verify:** Component tests with forced API failure.
- **Tiers:** S, E.
- **AK-Core:** 11.2 line 1315 / 17.2 line 1927 (optimistic); K26 line 1115 (undo). Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-060 — Motion system with reduced-motion fallbacks
- **Acceptance:** Durations/easings from tokens; motion never blocks input; reduced motion → opacity-only or instant; animation stays within INP/CLS budgets.
- **Verify:** Emulated reduced-motion visual tests; performance traces.
- **Tiers:** All (rich motion public web only).
- **AK-Core:** 16.3 motion stack lines 1885–1891. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-061 — View transitions with progressive enhancement
- **Why:** Same-document view transitions became **Baseline Newly Available** (web.dev, 16 Oct 2025); cross-document transitions are tracked separately and not yet in all engines.
- **Acceptance:** Route/state transitions use the View Transitions API where supported, instant fallback elsewhere, disabled under reduced motion.
- **Verify:** Feature-detection unit test; visual test in Firefox/WebKit/Chromium.
- **Tiers:** S, E public web.
- **AK-Core:** 16.3 line 1888. Covered.
- **Sources:** S41, S42, S43.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-062 — Light, dark and high-contrast themes following the OS
- **Acceptance:** Four modes + `system`; all text pairs meet WCAG AA in every mode; no flash of wrong theme on SSR load.
- **Verify:** Contrast test over token pairs; SSR first-paint screenshot per mode.
- **Tiers:** All.
- **AK-Core:** K08 lines 1004–1009; design/ak-default. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-063 — Command palette and keyboard-first admin
- **Acceptance:** Ctrl/Cmd+K finds navigation, records and permitted actions in < 200 ms for 10k records; shortcuts discoverable (`?`).
- **Verify:** E2E keyboard journey; performance test on search.
- **Tiers:** S, E.
- **AK-Core:** K26 lines 1111–1115. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-064 — Installable PWA, offline fallback, web push
- **Acceptance:** Valid manifest and service worker; offline page in both languages; queued user actions are retried or clearly failed; push opt-in only after user intent.
- **Verify:** Lighthouse PWA checks; offline E2E.
- **Tiers:** S, E (when K15 enabled).
- **AK-Core:** K15 lines 1053–1057. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-065 — Form excellence
- **Acceptance:** Correct `autocomplete`, `inputmode` and `dir="auto"` on inputs; errors linked to fields and summarised; drafts autosaved for long forms; unsaved-changes guard.
- **Verify:** HTML lint; E2E for error summary and draft restore.
- **Tiers:** All.
- **AK-Core:** PARTIAL — 16.1 typed forms and B.3 linked errors; "autocomplete" 0 hits.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-066 — Instant feedback, background work and global search
- **Acceptance:** Visual response to input < 100 ms; operations > 10 s run as jobs with progress and a notification on completion; global search across permitted entities with Arabic normalisation.
- **Verify:** INP traces; K14/K24 job E2E; K16 search tests.
- **Tiers:** S, E.
- **AK-Core:** K14, K16 (lines 1059–1063), K24. Covered.
- **Sources:** S50. **Confidence:** UNVERIFIED (thresholds proposed).

### G. Internationalization and RTL

#### RD-MOD-067 — Arabic-first RTL with logical CSS and bidi isolation
- **Acceptance:** Zero physical `left/right` properties in app CSS (Stylelint); mixed-direction user content isolated with `dir="auto"`/`<bdi>`; directional icons mirrored.
- **Verify:** Stylelint rule; RTL/LTR screenshot matrix.
- **Tiers:** All.
- **AK-Core:** 16.3 line ~1879; K09; design lines 595/1619 (bidi). Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-068 — Locale-aware formatting incl. calendars where needed
- **Acceptance:** Numbers, currency, dates and time zones via `Intl`; Arabic-Indic digits by setting; Hijri display available where a market profile or requirement asks for it.
- **Verify:** Unit tests per locale.
- **Tiers:** All.
- **AK-Core:** K09 line 1016. PARTIAL: "Hijri" 0 hits.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-069 — ICU plurals and translation quality gates
- **Acceptance:** All strings are ICU MessageFormat with full Arabic plural categories; missing-key CI check; pseudo-localisation in dev; no string concatenation.
- **Verify:** i18n lint; pseudo-loc screenshot run.
- **Tiers:** All.
- **AK-Core:** K09 lines 1012–1013. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-070 — Localised URLs, metadata and language switch that keeps context
- **Acceptance:** Each locale has its own URL and metadata; switching language keeps the same entity/route; `lang` and `dir` set on `<html>`.
- **Verify:** E2E switch test; SEO crawler check.
- **Tiers:** All bilingual.
- **AK-Core:** K09, K28, B.3 line 3166. Covered.
- **Sources:** S19. **Confidence:** PARTIALLY_VERIFIED.

### H. Observability

#### RD-MOD-071 — Distributed tracing with OpenTelemetry
- **Acceptance:** Traces span web SSR → API → worker → DB/provider; trace ID returned in Problem Details; ≥ 95% of requests carry a trace ID.
- **Verify:** Integration test asserting trace propagation headers.
- **Tiers:** S, E.
- **AK-Core:** Part 22 line 2183. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-072 — Real-user monitoring of Core Web Vitals and errors
- **Why:** CWV are assessed on field p75 (F2); lab tests miss real devices and networks.
- **Acceptance:** RUM collects LCP/INP/CLS with attribution per route, device class, locale and release; dashboards show p75 vs thresholds; consent-aware.
- **Verify:** RUM beacon E2E; dashboard in K19/Grafana.
- **Tiers:** S, E public web.
- **AK-Core:** **GAP** — RUM appears only in the reference library (line 2883); "CrUX"/"web-vitals" 0 hits.
- **Sources:** F2, F18.
- **Confidence:** VERIFIED (need); tooling choice open.

#### RD-MOD-073 — Error tracking with release health
- **Acceptance:** Web, admin and mobile errors linked to release and source maps; crash-free sessions ≥ 99.5% on mobile (proposed); regression alert on new error spike after deploy.
- **Verify:** Sentry release check in deploy; alert rule test.
- **Tiers:** All.
- **AK-Core:** Part 22 line 2184 (Sentry, source maps). PARTIAL: "crash-free" 0 hits.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-074 — SLOs, error budgets and burn-rate alerts
- **Why:** Google SRE Workbook: multiwindow, multi-burn-rate alerts on SLOs.
- **Acceptance:** Each critical journey has an SLO; alerts use multiwindow burn rates; budget exhaustion triggers a feature freeze.
- **Verify:** Alert-rule unit tests; monthly SLO report.
- **Tiers:** S, E.
- **AK-Core:** Part 22 lines 2186, 2189. Covered.
- **Sources:** S35, S36.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-075 — Structured, redacted logs with retention
- **Acceptance:** JSON logs with request/trace/tenant IDs; PII redaction tested; retention per policy.
- **Verify:** Unit test on redaction; log sample audit.
- **Tiers:** All.
- **AK-Core:** Part 22 line 2182. Covered.
- **Sources:** F1 (A09). **Confidence:** VERIFIED (category).

#### RD-MOD-076 — Synthetic journey monitoring
- **Acceptance:** Sign-in, search and checkout (where present) run every 5 min from outside the VPS; failures page on-call and feed the status page.
- **Verify:** Monitor config in repo; alert test.
- **Tiers:** S, E.
- **AK-Core:** PARTIAL — external uptime monitors only (Part 22, "Uptime"); journey-level synthetics not specified.
- **Sources:** none read. **Confidence:** UNVERIFIED.

### I. Reliability and operations

#### RD-MOD-077 — Backups, point-in-time recovery and restore drills
- **Acceptance:** Continuous WAL archiving off-site, encrypted; RPO ≤ 5 min, RTO ≤ 1 h (Standard); monthly restore drill with measured time.
- **Verify:** Restore-drill evidence record.
- **Tiers:** All (drill cadence by tier).
- **AK-Core:** Part 22 line 2189; 18.1 Restore drill row; Part 8 baseline. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED (targets are AK-Core's own).

#### RD-MOD-078 — Zero-downtime deploys with automatic rollback
- **Acceptance:** Expand/contract migrations; health-gated rollout; failed smoke → previous image within 5 min.
- **Verify:** Release pipeline evidence; rollback rehearsal.
- **Tiers:** S, E.
- **AK-Core:** 21.4; 12.6–12.7. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-079 — Kill switches and maintenance mode
- **Acceptance:** Every risky feature and provider integration has an `ops` flag that takes effect in < 60 s; maintenance page localised.
- **Verify:** E2E flag toggle test; game day.
- **Tiers:** All.
- **AK-Core:** K07 / 9.2 lines 1193–1222. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-080 — Resilience patterns and exactly-once effects
- **Acceptance:** Timeouts, retry budgets, circuit breakers, bulkheads; idempotency keys on money/messages; transactional outbox.
- **Verify:** Failure-injection tests; duplicate-request tests.
- **Tiers:** All (depth by tier).
- **AK-Core:** 11.5 lines 1337–1345; K14; 13.1 Idempotency. Covered.
- **Sources:** F1 (A10). **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-081 — Disaster recovery and game days
- **Acceptance:** Written DR plan incl. loss of VPS, loss of Cloudflare account access and loss of a payment provider; game day before go-live and quarterly.
- **Verify:** Game-day records.
- **Tiers:** S, E.
- **AK-Core:** Part 22 line 2188. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-082 — Transactional and marketing email deliverability
- **Why:** Google and Yahoo bulk-sender requirements (SPF, DKIM, DMARC alignment, one-click unsubscribe, low spam rate) make authentication mandatory for reaching inboxes.
- **Acceptance:** SPF, DKIM and DMARC (at least `p=none` with reporting, moving to enforcement) on sending domains; RFC 8058 one-click unsubscribe headers on marketing; bounces/complaints suppress addresses automatically.
- **Verify:** DNS check in `ak doctor` (proposed); header test on marketing templates.
- **Tiers:** All sending email.
- **AK-Core:** PARTIAL — K11 line 1032 (one-click unsubscribe); "DMARC"/"SPF"/"DKIM" 0 hits.
- **Sources:** S27, S28.
- **Confidence:** PARTIALLY_VERIFIED (exact thresholds such as spam rate not read; none asserted).

### J. Product operations

#### RD-MOD-083 — Feature flags through an open standard with lifecycle
- **Acceptance:** All flags via OpenFeature; release/experiment flags expire; stale flags open cleanup tasks.
- **Verify:** Lint for unknown flags; expiry warnings.
- **Tiers:** All.
- **AK-Core:** 9.2 lines 1193–1222. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-084 — Consent-aware first-party analytics with a typed event catalog
- **Acceptance:** Every event in the catalog with owner and schema; unknown events rejected; analytics off until consent.
- **Verify:** Schema tests; pre-consent HAR test (RD-MOD-021).
- **Tiers:** All with analytics.
- **AK-Core:** K30 lines 1144–1149. Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-085 — Trustworthy experimentation
- **Acceptance:** Exposure logging, guardrail metrics, sample-ratio-mismatch check before reading results, experiment flags expire.
- **Verify:** SRM test in analysis job.
- **Tiers:** S, E (Experiments pack).
- **AK-Core:** Part 10 Experiments pack (line ~1234). PARTIAL: SRM check not named.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-086 — Tamper-evident audit log
- **Acceptance:** Every privileged change recorded with before/after; daily hash chain verifies; export available.
- **Verify:** Hash-chain verification job.
- **Tiers:** All.
- **AK-Core:** K13 lines 1040–1044. Covered.
- **Sources:** F1 (A09). **Confidence:** VERIFIED (category).

#### RD-MOD-087 — Support-grade admin tooling
- **Acceptance:** User lookup, session revoke, time-boxed impersonation with banner and double audit, bulk import/export with dry-run.
- **Verify:** E2E admin journeys; audit assertions.
- **Tiers:** S, E.
- **AK-Core:** K19, K24, Impersonation pack (Part 10). Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-088 — Status page, changelog, help center and feedback loop
- **Acceptance:** Public status page updated by monitors; in-product "what's new"; contextual help; feedback widget; NPS/CSAT optional.
- **Verify:** Release checklist B.4.
- **Tiers:** S, E (status page optional in L).
- **AK-Core:** K20 (status page optional), K21, K12 announcements; B.4 line 3175. Covered (NPS/CSAT absent, low priority).
- **Sources:** none read. **Confidence:** UNVERIFIED.

### K. Mobile

#### RD-MOD-089 — Store privacy declarations: Apple privacy manifests and Google Play Data safety
- **Why:** Apple requires privacy manifests (and signatures for binary dependencies) for listed third-party SDKs in new apps and updates; Google Play's Data safety form must be complete or submissions/updates can be blocked.
- **Acceptance:** App privacy manifest present and merged report reviewed; Required Reason API usage declared; Play Data safety answers generated from the K30/K17 data inventory and reviewed per release.
- **Verify:** EAS build step that fails if the privacy report is missing an SDK; pre-submission checklist.
- **Tiers:** All with mobile.
- **AK-Core:** **GAP** — "privacy manifest" 0 hits; "Data safety" hits refer to migration tests (lines 873, 1964), not Play.
- **Sources:** F12, F9.
- **Confidence:** VERIFIED.

#### RD-MOD-090 — Platform-version compliance (Android target API, iOS SDK)
- **Why:** From **31 August 2026**, new apps and updates on Google Play must target **Android 16 (API 36)**; existing apps must target API 35 to remain available to new users on newer devices (extension to 1 Nov 2026 possible). Expo SDK 58 (15 Oct 2026, React Native 0.88) notes iOS 27 requires the scene-based lifecycle.
- **Acceptance:** `targetSdkVersion` ≥ store minimum at build time; Expo SDK no more than one major behind latest stable.
- **Verify:** CI check reading the generated Android manifest; `expo-doctor`.
- **Tiers:** All with mobile.
- **AK-Core:** **GAP** — no store-policy version check (0 hits for Google Play).
- **Sources:** F7, F11.
- **Confidence:** VERIFIED.

#### RD-MOD-091 — Safe over-the-air updates
- **Why:** EAS Update supports staged rollouts, rollbacks and code signing; Apple guidelines allow downloaded interpreted code only when it does not change the app's primary purpose.
- **Acceptance:** OTA updates are code-signed, rolled out in stages (e.g., 5% → 25% → 100%), auto-rollback on crash-rate regression; native changes always go through store builds.
- **Verify:** EAS channel config in repo; release runbook; crash-rate gate.
- **Tiers:** All with mobile.
- **AK-Core:** PARTIAL — 16.1 line 1859 (EAS Build/Update); code signing and staged rollout not specified.
- **Sources:** S21, S22, S23, S24, S31, S32.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-092 — Verified deep links
- **Acceptance:** iOS Universal Links and Android App Links verified via hosted association files; links from email/push open the right screen with auth handling; unknown links fall back to web.
- **Verify:** Hosted-file smoke test; mobile E2E for top 5 link types.
- **Tiers:** All with mobile.
- **AK-Core:** PARTIAL — K12 deep links (line 1037); association files 0 hits.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-093 — Respectful push notifications
- **Acceptance:** Permission asked after a value moment (not at first launch); per-type opt-in and quiet hours; invalid tokens pruned; Android notification channels per type.
- **Verify:** Mobile E2E; token-cleanup job test.
- **Tiers:** All with mobile.
- **AK-Core:** K11, K25 (quiet hours). Covered.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-094 — App Tracking Transparency on iOS
- **Why:** Apple requires the AppTrackingTransparency prompt before tracking users across other companies' apps and websites.
- **Acceptance:** No cross-app tracking SDK runs before ATT authorisation; ATT purpose string localised (ar/en); tracking state mirrored into K17 consent.
- **Verify:** Device test with "Ask App Not to Track"; network capture.
- **Tiers:** All with mobile and ad/attribution SDKs.
- **AK-Core:** **GAP** — no ATT control (grep hits for "ATT" are unrelated substrings).
- **Sources:** S33.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-095 — Mobile app security
- **Acceptance:** Tokens in Keychain/Keystore-backed secure storage; no secrets in the bundle; API calls from untrusted clients risk-scored using App Attest / Play Integrity on sensitive flows (flag); TLS only.
- **Verify:** Bundle secret scan; integration test with attestation mocks.
- **Tiers:** S, E.
- **AK-Core:** PARTIAL — secure storage (lines 961, 1859); attestation 0 hits.
- **Sources:** none read. **Confidence:** UNVERIFIED.

#### RD-MOD-096 — Mobile performance and stability budgets
- **Why:** Expo SDK 58 enables R8 by default for Android release builds and speeds native module calls; startup and crash rate drive store ranking and reviews.
- **Acceptance:** Cold start to first interactive screen ≤ 2 s on a mid-range Android (proposed); crash-free sessions ≥ 99.5%; JS bundle size budget tracked per release.
- **Verify:** Device-farm startup trace; Sentry release health.
- **Tiers:** All with mobile.
- **AK-Core:** **GAP** — "startup"/"cold start"/"crash-free" 0 hits.
- **Sources:** F11.
- **Confidence:** UNVERIFIED (budgets proposed).

### L. AI features in products

#### RD-MOD-097 — EU AI Act Article 50 transparency
- **Why:** Since **2 August 2026**: users must be told they are interacting with an AI system (unless obvious); generative outputs must be marked in a machine-readable, detectable way; deepfakes disclosed. Legacy generative systems had a grace period to **2 December 2026** for marking.
- **Acceptance:** Every K29 assistant shows an AI disclosure in ar/en; generated images/audio/video carry machine-readable marking (e.g., C2PA/metadata — tool choice open); AI-generated public text on matters of public interest flagged per counsel.
- **Verify:** UI test for disclosure; metadata check on generated media.
- **Tiers:** All with K29 and `eu` profile (recommended for all markets).
- **AK-Core:** **GAP** — "AI Act" only in the `eu` profile row (line 2091); K29 has no disclosure or marking requirement.
- **Sources:** F13.
- **Confidence:** VERIFIED (law-firm briefing; counsel confirms).

#### RD-MOD-098 — LLM application security (OWASP Top 10 for LLM 2025)
- **Why:** Prompt injection, sensitive-information disclosure, excessive agency and unbounded consumption are the dominant in-product AI risks.
- **Acceptance:** Untrusted content isolated; tool calls permissioned with human confirmation for write/money/destructive; permission-aware retrieval with cross-tenant negative tests; red-team eval set in CI.
- **Verify:** K29 eval harness; negative retrieval tests.
- **Tiers:** All with K29.
- **AK-Core:** K29 lines 1132–1142; 19.5. Covered.
- **Sources:** S34.
- **Confidence:** PARTIALLY_VERIFIED.

#### RD-MOD-099 — AI cost, quality and fallback controls
- **Acceptance:** Daily/monthly caps per feature and tenant with 50/80/100% alerts; cost and latency per request recorded; graceful fallback to human/support when capped or failing; eval score must not drop on model change.
- **Verify:** Budget tests; eval CI gate.
- **Tiers:** All with K29.
- **AK-Core:** K29 lines 1136, 1142; Part 22 FinOps. PARTIAL: no AI-specific user-facing quality feedback (thumbs up/down) loop specified.
- **Sources:** S34 (unbounded consumption).
- **Confidence:** PARTIALLY_VERIFIED.

### M. Legal pages (and sustainability note)

#### RD-MOD-100 — Complete, versioned legal and trust pages
- **Why:** Consent references need versioned texts; Egypt consumer law and Saudi rules require Arabic consumer terms; EU EAA needs accessibility information; stores require a privacy policy URL.
- **Acceptance:** Terms, privacy notice, cookie notice, refund/returns (commerce), seller identity, accessibility statement, security/VDP page, AI-use notice (when K29) — each versioned, in ar/en, linked from footer and app settings; consent records reference the version.
- **Verify:** Release checklist; link checker; K28 version test.
- **Tiers:** All.
- **AK-Core:** K28 line 1128 (terms, privacy, versioned); Part 20 notes; B.4 line 3174. PARTIAL: accessibility statement, VDP and AI-use notice missing. Sustainability (W3C WSG Draft Note, S9) is tracked under RD-MOD-033 as a page-weight budget, not as a separate mandatory item.
- **Sources:** F6, F14, F13, S9.
- **Confidence:** PARTIALLY_VERIFIED.

---

## 4. Top 20 AK-Core gaps and proposed controls

Each proposal goes through the `change-request` skill (P20); the owner decides. "Generator default" means the project generator emits it on by default.

| # | Gap (items) | Proposed control | Type |
|---|---|---|---|
| 1 | Store compliance for mobile (089, 090, 025) | New `mobile-store` checklist: privacy manifest, Play Data safety, in-app + web account deletion, SIWA revoke, target API ≥ store minimum; CI step reads generated manifests | Gate checklist (B.4) + CI check |
| 2 | EU AI Act Art. 50 (097) | K29 requirement: AI disclosure component (ar/en) and machine-readable marking of generated media; `legal` flag until counsel confirms | Kernel K29 + generator default |
| 3 | Field Core Web Vitals / RUM (031, 072) | K30/observability: RUM beacon (consent-aware) with p75 dashboards; release gate requires 28-day field p75 for public templates | Kernel + gate checklist |
| 4 | HTTP caching strategy (036) | Caddy + Cloudflare cache-header presets per route class in the generator; header snapshot test | Generator default + CI check |
| 5 | bfcache (037) | ESLint ban on `unload`; Playwright bfcache test on top routes; `no-store` only by annotation | CI check |
| 6 | CSRF (006) | K01/API: CSRF token or `Origin`/`Sec-Fetch-Site` check on cookie-auth routes; negative test | Kernel K01 + B.2 item |
| 7 | AI-search controls (046, 047) | K28: per-page snippet controls; robots.txt generated from an AI-crawler policy table; owner ADR on training opt-out | Kernel K28 + generator default |
| 8 | security.txt / VDP / CRA (019) | Generator emits `security.txt` with `Expires`; VDP page; CRA reporting runbook for `eu` apps | Generator default + B.2 item |
| 9 | Security header set (008) | Named header baseline in 19.2 with CI snapshot test (Permissions-Policy, COOP, Referrer-Policy) | CI check |
| 10 | Trusted Types wording (007) | Change "where supported" to "enforced" (Baseline since 2026-02-24) | Spec CR (16.3 line 1892) |
| 11 | Password blocklist default (004) | Make breached/common-password check default-on; min length 15 for password-only accounts per NIST 800-63B-4 | Kernel K01 setting default |
| 12 | Payment-page script integrity (030) | Checkout CSP + script inventory diff per release; SAQ A eligibility record | Kernel K27 + gate checklist |
| 13 | Speculation Rules + HTTP/3/compression (038, 039) | Generator emits conservative speculation rules on SSG/SSR routes; edge config enables HTTP/3 + Brotli/zstd; smoke checks | Generator default |
| 14 | Third-party script governance (040) | `catalogs/third-party-scripts.yaml` with owner, consent category, bytes, CSP; CI diff | CI check |
| 15 | Search-console + AI-visibility reporting (043, 049, 050) | Go-live checklist: GSC + Bing WMT verified, sitemaps submitted; K30 monthly AI-visibility report; IndexNow ping on publish (flag) | Gate checklist + K28/K30 |
| 16 | EAA deliverables + manual AT testing (052, 054, 100) | Accessibility statement template; screen-reader test record (VoiceOver/TalkBack/NVDA, ar/en) per release | Gate checklist (B.3) |
| 17 | Mobile a11y, performance, ATT, attestation (056, 094, 095, 096) | Mobile quality bar: max font scale run, cold-start ≤ 2 s, crash-free ≥ 99.5%, ATT before tracking SDKs, attestation flag on sensitive flows | Gate checklist + kernel (K01/K18) |
| 18 | Email authentication (082) | `ak doctor` DNS check for SPF/DKIM/DMARC; RFC 8058 headers in K11 marketing templates | CI/tooling check + K11 |
| 19 | GPC + consent-mode propagation (022, 023) | K17 treats GPC as opt-out signal; K30 forwards consent state to server-side tags | Kernel K17/K30 |
| 20 | DPIA + OTA safety (029, 091) | DPIA template required before AI/tracking/minors processing; EAS Update code signing + staged rollout + crash-rate rollback | Gate checklist (DOCS-REVIEW) + generator default |

## 5. Open questions for the owner

1. **Mobile store compliance — where should it live?** (a) **Recommended:** a new B.6 "Mobile store readiness" checklist plus a CI step, required at `PRODUCTION-APPROVED` for any project with `apps/mobile`. (b) Fold it into B.4 release readiness. (c) Leave it to per-project TRDs.
2. **EU AI Act Art. 50 scope for K29:** (a) **Recommended:** AI disclosure and media marking on by default in every market (low cost, consistent UX). (b) Only when the `eu` profile is enabled. (c) Per-project decision.
3. **AI crawler default policy (robots.txt):** (a) **Recommended:** allow search/answer crawlers (e.g., OAI-SearchBot, Bingbot, Googlebot), decide training crawlers (GPTBot, Google-Extended) per client with an ADR, default *allow* until decided. (b) Default *block* training crawlers. (c) Allow all.
4. **Field performance gate:** (a) **Recommended:** require 28-day RUM p75 for public templates only on Standard/Enterprise; Lite keeps lab budgets. (b) Require for all tiers. (c) Keep lab-only budgets.
5. **RUM tooling:** (a) **Recommended:** first-party `web-vitals` beacons into the existing OpenTelemetry/Grafana stack (no new vendor, consent-aware). (b) Sentry performance/RUM. (c) A dedicated RUM vendor.
6. **CRA readiness:** (a) **Recommended:** ship `security.txt` + VDP page as generator defaults everywhere, and a CRA reporting runbook only for EU-market installable apps, confirmed by counsel. (b) Full CRA programme for all projects. (c) Defer until a client asks.
7. **Password policy default:** (a) **Recommended:** adopt NIST 800-63B-4 defaults (min 15 for password-only, no composition rules, blocklist always on, passkeys promoted). (b) Min 12 with blocklist. (c) Keep current settings-driven policy.
8. **llms.txt in K28:** (a) **Recommended:** keep it optional and generated, with no KPI or effort attached (major engines do not rely on it). (b) Remove it. (c) Make it a default deliverable.
