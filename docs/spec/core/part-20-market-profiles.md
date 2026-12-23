# Part 20 — Market Profiles (Law, Tax, Payments, Messaging)

AK-Core's core is market-neutral. Market-specific obligations live in **market profiles** (`agent-kit/markets/<code>.md`) enabled per project in `ak.modules.yaml` (`markets: [eg, sa]`). Each profile configures K17 (privacy), K27 (payments/invoicing), K11 (messaging), K09 (locales, numerals, calendars), legal pages and the compliance checklist. Every profile entry is **guidance to verify with the client's lawyer and accountant**; it is re-checked at bootstrap and dated.

## 20.1 Profile contract

| Section | Content |
|---|---|
| Data protection | Law and regulator, lawful bases, consent rules, DPO, registration/licensing, cross-border transfer rules, breach notification deadlines, data subject rights and response times, penalties |
| Consumer & e-commerce | Seller identity disclosure, price display, cancellation/refund rules, language of terms |
| Tax & invoicing | VAT rates and registration, e-invoicing / e-receipt mandates and integration model, invoice numbering and retention |
| Payments | Recommended gateways and wallets, settlement times, chargeback norms, local cards/schemes |
| Messaging | WhatsApp Business availability, SMS sender-ID registration and lead times, email deliverability notes |
| Accessibility | Legal accessibility requirements (if any) |
| Localization | Languages, numerals, calendars, currency format, weekend days, time zone |
| Hosting/data residency | Sector or government data-localization requirements |

## 20.2 Built-in profiles (snapshot December 2026 — verify per project)

| Market | Data protection | Tax / invoicing | Payments (examples) | Notes |
|---|---|---|---|---|
| **Egypt (`eg`)** | Personal Data Protection Law 151/2020 and executive regulations: Personal Data Protection Center licensing/permits (processing, cross-border transfer, e-marketing), DPO, breach notice to the Center within 72 hours | ETA e-invoice (B2B) and e-receipt (B2C) mandates by taxpayer phase; 14% VAT; sector taxes may apply | Paymob, Kashier, Fawry (cards, Meeza, wallets, cash collection) | Consumer Protection Law 181/2018 (Arabic terms, seller identity, refund rules); SMS sender-ID registration takes weeks |
| **Saudi Arabia (`sa`)** | PDPL enforced since 14 Sep 2024 (SDAIA); active enforcement, fines up to SAR 5M; transfer and breach rules in implementing regulations (amendments proposed Oct 2026) | ZATCA e-invoicing (FATOORA) in integration waves; 15% VAT | Moyasar, HyperPay, Tap, PayTabs (mada, Apple Pay, STC Pay) | Arabic required for consumer terms; data residency for some sectors |
| **United Arab Emirates (`ae`)** | Federal PDPL (Decree-Law 45/2021); DIFC and ADGM have their own regimes | Mandatory e-invoicing through Accredited Service Providers in structured XML: ≥ AED 50M revenue go-live 1 Jan 2027; others 1 Jul 2027; government 1 Oct 2027; 5% VAT | Network International, Checkout.com, Tap, Stripe | Free-zone rules differ |
| **European Union / UK (`eu`, `uk`)** | GDPR / UK GDPR (72-hour breach notice to authority), ePrivacy cookie consent | VAT OSS for cross-border B2C; national e-invoicing rollouts | Stripe, Adyen, Mollie | European Accessibility Act applies to many e-commerce and service sites since 28 Jun 2025 (EN 301 549 / WCAG-based); EU AI Act obligations for certain AI uses |

Rule: if a project sells into a market without a profile, the Orchestrator creates a draft profile from official sources, marks every line `UNVERIFIED`, and raises it as an open question for the client's counsel before launch.

---
