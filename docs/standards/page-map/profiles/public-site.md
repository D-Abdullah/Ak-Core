# Master prompt: Public Site

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Use: core ([../prompt-core.md](../prompt-core.md)), then this text, then digest, style lock and adapter.

```text
PLATFORM: PUBLIC SITE  (<html data-ak-platform="web">)
Visitors come from a search engine, a shared link or an advert. Most have a phone. They do not know the product
and decide in seconds whether to stay.

JOB OF THE SITE
- <the one thing a visitor should do> and <the second>.
- Every page answers in its first screen: what is this, is it for me, what can I do now.

LAPTOP VIEW (designed at 1440, checked at 1024, 1280 and 1920)
- TopNav with at most six entries and one action. Footer with the full map of the site.
- Text column no wider than container-prose (container-prose-ar in Arabic); content up to container-content; pictures up to
  container-wide. Above 1920 the content stays capped.
- Section rhythm from space-section-*. Not every section has the same height or the same layout.

PHONE VIEW (designed at 390, checked at 320, 360 and 430)
- Header with logo, language and menu. The menu is a full MobileDrawer with the primary action inside.
- After the first screen the primary action stays reachable in a bar at the lower edge, clear of the home bar.
  It hides while a form field is in use.
- The order of the sections is decided again for the phone: proof and price come earlier, long background later.
- Rows of cards become one strong card and a list, not a stack of equal cards. Swiping sideways only where the next
  card is partly visible and the content is also reachable without swiping.
- Pictures get a crop of their own for the tall screen.

TABLET, 768 TO 1023
- Phone navigation with laptop content in two columns, unless the page prompt says otherwise.

COMPONENTS THAT CARRY THIS PLATFORM
TopNav, MobileDrawer, Footer, Hero, SectionHeader, FeatureGrid, Gallery, Faq, CtaBand, ContactForm,
NewsletterSignup, ConsentBanner, Card, Accordion, VideoShell, MapCard. Testimonial, LogoStrip and PricingTable
only with real content from the client; without it, a note says what has to be delivered.

SEARCH AND SHARING
- One h1 that says what the page is. Title and description from the page prompt.
- Text is text, never part of a picture. Structured data type as named in the page prompt.
- The largest element of the first screen is text or one optimised picture. Its space is reserved before it loads.

CONSENT AND FORMS
- ConsentBanner: refuse is as easy to see and to press as accept. The page works before an answer.
- Forms ask only for what the page prompt lists. Every error keeps what was typed.

MOTION
- Native first: CSS scroll-driven reveals and View Transitions. All content is visible without them.
- A library is used only where the page prompt gives the reason.

STATES THAT ARE OFTEN FORGOTTEN HERE
Form: submitting, success-feedback, error, rate-limited. Lists: empty, no-results. Page: offline if PWA is yes.

PWA: <yes | no>. If yes: installable parts as in the page map, install hint never on the first visit.
```

## Pages to expect

Home, one page per service or product, about, prices if they are public, questions and answers, contact, articles and their list, legal pages, 404, 500, maintenance. Family `Public marketing` and `Content / editorial` of `AK-CORE.md` 15.8. The PRD decides which exist.
