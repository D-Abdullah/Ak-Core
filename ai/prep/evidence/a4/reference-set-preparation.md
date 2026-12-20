# A4.2 preparation: reference set of AK Default 2.0

Date: 2026-12-20 · Status: PLANNED. No capture was taken. A4.2 starts only after the owner approves CR-031.
Source of the list: D-RD-506. Use: the blind comparison of CR-031, section 6.3.

## 1. The ten products

"Answered" means that a plain request on 2026-12-20 returned the page (HTTP 200). "Challenge" means HTTP 403 with a bot check. It does not say whether a normal browser opens the page. Page content was not studied. The last column is a plan (ASSUMPTION) that A4.2 confirms.

| # | Product | Public page | Check | Patterns to look for |
|---|---|---|---|---|
| 1 | Linear | <https://linear.app/>, <https://linear.app/pricing> | Answered | Landing, pricing |
| 2 | Stripe | <https://stripe.com/>, <https://stripe.com/pricing>, <https://checkout.stripe.dev/> | Answered | Landing, pricing, checkout, form |
| 3 | Apple | <https://www.apple.com/>, <https://www.apple.com/ae-ar/> (Arabic, right-to-left) | Answered | Landing, detail |
| 4 | Airbnb | <https://www.airbnb.com/> | Answered | Landing, detail, form |
| 5 | Notion | <https://www.notion.com/>, <https://www.notion.com/pricing>, <https://www.notion.com/templates> | Answered | Landing, pricing, onboarding |
| 6 | Mercury | <https://mercury.com/>, <https://demo.mercury.com/> (demo) | Answered | Landing, dashboard, table, detail, settings |
| 7 | Revolut | <https://www.revolut.com/> | Challenge | Landing, pricing |
| 8 | Shopify admin | <https://www.shopify.com/>, <https://shopify.dev/docs/api/polaris> | Answered. The help centre of the admin gave a challenge | Dashboard, table, settings, empty states |
| 9 | Tabby | <https://tabby.ai/ar-AE> (Arabic, right-to-left), <https://tabby.ai/en-AE> | Answered | Landing, checkout |
| 10 | Careem | <https://www.careem.com/> | Challenge | Landing, mobile, Arabic |

**Known gaps.** The Shopify admin itself needs an account; only images that Shopify publishes are public. No public page is known yet for sign-in, onboarding or assistant chat as a full screen. Public sign-in pages may be captured empty. The result of A4.2 lists every pattern that has fewer than two matches, and the owner decides about patterns with none.

## 2. What to record

One row per capture, in `ai/prep/evidence/a4/reference-record.md`:

- ID `REF-<product>-<nn>`, product, page address, pattern. The address is the stable public entry address, not the one after a redirect, and has no query string, fragment or user name. An address that carries a session, a signature or an access value in any part, the path included, is never recorded; the row then says how to reach the page from the entry address
- Date and time in UTC, who captured it
- Viewport, scale, language, direction, light or dark
- Source type: live page, public demo, or image published by the vendor
- File name and SHA-256 of the local image
- Notes: up to five short observations in our own words, such as number of text sizes, space between sections, number of primary actions, or what moves and for how long

**No copying.** Never record or reuse code, style sheets, colour values as a palette, fonts, icons, images, illustrations or text of these products. Notes describe principles. They are not design input for a lookalike page.

## 3. Capture method

1. Use a clean browser profile with no account, through the pinned Playwright of the repository. Record its version.
2. Viewports: 1440 × 900 and 390 × 844. Language: Arabic where a public Arabic page exists, and English.
3. Take light mode, and dark mode if the page offers it.
4. Close the consent banner by refusing optional cookies. Wait for fonts. Capture the first screen and the full page.
5. Enter no data, create no account, and submit no form.
6. Read the site's `robots.txt` and terms first. If they forbid automated access, do not automate.
7. **Never work around a bot check.** For pages with a challenge (today Revolut, Careem and the Shopify help centre), the owner opens the page in a normal browser and saves the screenshot, or the product is recorded as not captured.
8. Take all captures of one product on the same day. Take a page again only when the first capture is broken, and keep both rows.

For the blind comparison, names and logos are masked in a copy. The original stays unchanged, and both files get a hash.

## 4. Storage rule

The repository is public, and the screens belong to other companies.

- Images stay on the owner's machine, in a folder **outside** the repository. They are never committed, attached to a pull request or a release, or published in an artifact.
- The repository holds only the record: addresses, dates, settings, notes and SHA-256 values.
- An agent that judges the comparison receives only the masked images it needs. The images may go only to the judges that the owner's recorded answer to Q6 of CR-031 names. This file gives no permission. With an answer of owner only, no image goes to an agent for judging. A replacement judge needs a new owner decision.
- The owner keeps the images until the closure report of phase A (A4.7) is signed off, then decides whether to delete them. The hashes stay.

Check before every commit of A4.2: `git status --short` shows no image file, `git diff --cached --stat` lists only Markdown files, and every address of the record was read in full against the rule in section 2.

## 5. Done when

- Every product has at least one capture with a date and a source, or a recorded reason why not. This closes the capture work only; the list of expected pairs (CR-031, 6.3) needs a capture or an owner exception for each row.
- Every hash in the record matches its local file.
- The table of patterns and matches is complete, and patterns without a match are listed for the owner.
