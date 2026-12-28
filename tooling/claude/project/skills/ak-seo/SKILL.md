---
name: ak-seo
description: Makes public pages of this project readable and findable by search engines, in Arabic and in English - titles and descriptions, the two language addresses with hreflang, canonical, sitemap, robots, a real 404, noindex and structured data. Use for "SEO", "Google does not find our page", "show up in search", "meta description", "hreflang", "sitemap", "robots.txt", "keep this page out of Google", "add structured data", "schema.org". The same requests in Arabic count. Not for speed (ak-web-performance), accessibility (ak-accessibility), the wording itself (ak-copy-ar-en), or pages behind a sign-in, which only need to stay out.
---
# ak-seo: found, in both languages

A search engine reads first what the server sends. Check there, never only in the browser after the scripts ran. No change here promises a rank; say "technically in place", and that the search engine has not confirmed it.

## technical-seo-audit

Read what the running stack sends (`docker compose up --build --wait web`):

```bash
for a in / /robots.txt /sitemap.xml /no-such-page; do
  echo "== $a"
  curl -s -D - -o /dev/null "http://127.0.0.1:47810$a" | grep -iE '^HTTP|content-type|x-robots'
done
curl -s http://127.0.0.1:47810/ | grep -oE '<html[^>]*>|<title>[^<]*</title>|<h1[^>]*>[^<]*'
```

Already there: an address without a file answers 404 with a page in its language, and the web image copies `apps/web/public/` to the top of the site (`bash infra/caddy/web-test.sh` checks both). What the skeleton still lacks:

| Today | Needed |
|---|---|
| `/robots.txt` and `/sitemap.xml` answer 404 | Real files in `apps/web/public/` |
| No meta description, canonical or `hreflang` | Written for each public page, in each language |
| One address for both languages: the server sends Arabic; English comes from a button and storage | An address per language, or English is not found |

## angular-seo-rendering

`outputMode` is `static`: a public page is found when the build renders its own file (`RenderMode.Prerender`). What the page has while it is built stands in that file, also what a route resolver returns then; what is fetched only in the browser (`afterNextRender`, where this application calls its API) does not. No API runs while the image is built. Look at the file that is sent, before any script runs: `curl -s`, not the inspector of a browser. `RenderMode.Client` sends an empty page: use it only for pages that must not be found, and name each such address in the `@client` block of `Caddyfile.local`, or a reload of it answers 404. Text that must be found and changes after the build needs the owner's decision about a server (`ak-angular`).

A second address needs the router, which the skeleton does not have; the page example of the project (`docs/00-ak-core/page-example/`) shows that step. The web server, `noindex`, `robots.txt`, the sitemap and an own 404 page: [two-languages](references/two-languages.md).

**Keep a page out** with the header `X-Robots-Tag: noindex` or a robots `noindex` meta tag in the sent file, and prove it with a GET that reads header **and** body (`hidden` in the reference); `curl -I` shows only the header. **Do not also block it in `robots.txt`:** then the engine never reads the `noindex`. `noindex` is not protection: a private page has its sign-in and its permission check in the API.

## angular-seo-metadata

Each public page, in each language, sends:

- `<html lang dir>` of its own language;
- a title and a description **written for that language** (not translated from the other; `ak-copy-ar-en`), different on every page;
- `canonical` to **itself**, absolute. Never from the English page to the Arabic one;
- `hreflang="ar"`, `hreflang="en"` and `x-default`, absolute, the **same set on every version**, itself included. A version that does not link back is ignored.

The code, one service that the page calls while it is made: [two-languages](references/two-languages.md). The address decides the language: a page with its own language address never switches by the stored choice. A list with a filter or page number in the query names the plain list as canonical only when the content is the same.

## content-information-architecture

- One subject, one page, one address that never carries the language in a query or a cookie. Arabic keeps the plain path, English sits under `/en/` (our choice; write it down once).
- Every public page is reached by a real link (`<a href>`, `routerLink`), not only by a button or a script, and the other language is a link too.
- The link text names the target in the page's language. One `h1` that says what the page is about.
- A renamed address answers 301 from the old one (`redir` in the Caddyfile), and links point to the new one.

## structured-data-validation

JSON-LD only for what the reader **sees on that page**, in the language of the page, with values that are true today. No invented rating, review, price or author; no data about a person that the page does not show. Choose a type only if the search engine still shows something for it: FAQ and how-to boxes are no longer a reason to add markup.

Check the sent file, not the browser: every `application/ld+json` block parses as JSON, and its texts are found in the page. The Rich Results Test of Google and the validator of schema.org need a public address or the pasted code: that sends the page to an outside service, so only with a yes, never with real data of people.

## Done when

`curl` shows, for one Arabic and one English address: right `lang` and `dir`, own title and description, canonical to itself, the same three `hreflang` links, the heading in the text; a wrong address gives 404; a private one gives `noindex`; every sitemap address answers 200 and is canonical; `bash scripts/app/flow-test.sh` passes. Speed: `ak-web-performance`.

Adapted in part from `web-quality-skills` (MIT, licence file beside this one); sources with their date stand in the reference file.
