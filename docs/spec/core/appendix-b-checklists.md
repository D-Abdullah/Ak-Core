# Appendix B — Checklists

## B.1 Client proposal QA

- [ ] No jargon, no emojis, no internal version words; developer fees and maintenance terms only if the owner added them.
- [ ] Every feature has the three-column value table; every chapter has a visual.
- [ ] Every price and legal statement verified with a source (kept in the owner's source list) or labeled as an estimate.
- [ ] Dates consistent everywhere; client dependencies dated; warranty and out-of-scope explicit.
- [ ] PDF: no overflow, fonts embedded, outline/bookmarks, metadata author set. DOCX: RTL correct, headings real, editable tables.

## B.2 Security baseline (every release)

- [ ] Every endpoint has a permission; authz negative tests pass.
- [ ] No secrets in repo (gitleaks), deps audit clean or excepted, images scanned.
- [ ] Rate limits and bot challenges on auth, OTP, forms, checkout.
- [ ] Admin MFA enforced; admin surface protected.
- [ ] Security headers and CSP verified; cookies Secure/HttpOnly/SameSite.
- [ ] PII masked in logs; backups encrypted; restore drill done.
- [ ] Threat model updated for this release's changes.

## B.3 Accessibility (every page)

- [ ] Landmarks and heading order; labels and names; focus visible and logical; no keyboard traps.
- [ ] Contrast AA; text resizable to 200% without loss; reduced motion honored.
- [ ] Screen-reader announcements for async updates; error messages linked to fields.
- [ ] RTL and LTR both correct; language attributes set.

## B.4 Release readiness

- [ ] All gates passed or waived with records; zero open blockers/criticals.
- [ ] Migrations rehearsed on production-like data with timings; rollback plan written and tested.
- [ ] Backups fresh; restore drill within RTO; monitors and alerts active; on-call defined.
- [ ] Provider limits confirmed (payments, messaging, email sending quotas, AI budgets).
- [ ] Legal pages published; consent banner live; privacy obligations confirmed by the client's lawyer.
- [ ] Release notes, client communication, and status page ready.
- [ ] Owner approval recorded and GitHub Environment approval given.

## B.5 Data model freeze

- [ ] ERD, dictionary, access patterns, migration plan complete and reviewed.
- [ ] "What will change" checklist answered for every aggregate.
- [ ] Migrations up/down/drift/lint pass; EXPLAIN plans acceptable at ×100 data.
- [ ] Two independent reviews with zero blockers.

---
