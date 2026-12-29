# Two languages that can be found

Tried as written on the page example of the project, with a public page `/about` and `/en/about`. `https://www.example.com` stands for the public address of the project: replace it everywhere.

## Addresses

The router comes first (the page example, `docs/00-ak-core/page-example/`). One route per language, the same component:

```ts
  { path: 'about', component: AboutPage, data: { language: 'ar' } },
  { path: 'en/about', component: AboutPage, data: { language: 'en' } },
```

Both go into `ROUTES` of `apps/web/src/app/recorder.ts`. The home page keeps `/`, which is Arabic. An English home at `/en` needs its own route and component work: the first page of the skeleton switches by the stored choice, and a page with a language address must not.

## The head: a new file, `apps/web/src/app/search-head.ts`

```ts
/**
 * What a search engine reads in the head of a public page. It is called while the build renders the page, so the
 * words are in the HTML that the server sends.
 */
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import type { Language } from './texts';

/** The public address of the site, without a slash at the end. One build serves one address. */
export const SITE = 'https://www.example.com';

/** The head of one page in one language. `paths` names the address of this page in each language. */
export interface SearchPage {
  language: Language;
  paths: Record<Language, string>;
  title: string;
  description: string;
}

/** Writes the head of a page: language, direction, title, description, canonical and the other language. */
@Injectable({ providedIn: 'root' })
export class SearchHead {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  /** A public page calls this when it is made. The structured data of the page before goes. */
  show(page: SearchPage): void {
    this.dropStructured();
    const root = this.document.documentElement;
    root.lang = page.language;
    root.dir = page.language === 'ar' ? 'rtl' : 'ltr';
    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.link('canonical', page.paths[page.language]);
    this.link('alternate', page.paths.ar, 'ar');
    this.link('alternate', page.paths.en, 'en');
    this.link('alternate', page.paths.ar, 'x-default');
  }

  /** JSON-LD of this page, over the one that is there. `<` is escaped, so a value cannot close the script. */
  structured(data: Record<string, unknown>): void {
    let script = this.document.head.querySelector('script[type="application/ld+json"]');
    if (!script) {
      script = this.document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  }

  /** A page without these, such as one behind a sign-in, takes away what the page before it wrote. */
  clear(): void {
    this.document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    this.dropStructured();
    this.meta.removeTag('name="description"');
  }

  private dropStructured(): void {
    this.document.head.querySelectorAll('script[type="application/ld+json"]').forEach((script) => script.remove());
  }

  /** Writes a link of the head, over the one that is there. */
  private link(rel: 'canonical' | 'alternate', path: string, hreflang?: string): void {
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
    let link = this.document.head.querySelector(selector);
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', rel);
      if (hreflang) link.setAttribute('hreflang', hreflang);
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', SITE + path);
  }
}
```

The page takes its language from the route and calls the service in its constructor, so the build writes it into the file:

```ts
const PATHS: Record<Language, string> = { ar: '/about', en: '/en/about' };

export class AboutPage {
  private readonly language: Language = inject(ActivatedRoute).snapshot.data['language'];
  readonly texts = TEXTS[this.language];

  constructor() {
    const { title, description } = this.texts;
    inject(SearchHead).show({ language: this.language, paths: PATHS, title, description });
  }
}
```

`TEXTS` is the typed text file of the page, as `apps/web/src/app/texts.ts`, with `title` and `description` in both languages. The link to the other language is a `routerLink` to `PATHS[other]` with `hreflang` and `lang`. A page without its own head calls `clear()`, or the links of the page before stay after a move in the browser. `structured()` is for a type that the page really shows, and is called after `show()`, which takes the data of the page before away. One build serves one `SITE`: a public site per tenant host needs a decision first.

## The web server: `infra/caddy/Caddyfile.local`

The real 404 is there: an address without a file of its own answers 404 with `404.html`, under `/en` with `404.en.html`. Compression and the long cache belong to `ak-web-performance` ([serving-and-measuring](../../ak-web-performance/references/serving-and-measuring.md)). The project adds two things; take the lists of addresses from the project. A deployed web server needs the same rules.

Anywhere in the site block:

```caddyfile
	# Addresses that answer but must not be found by a search engine.
	@private path /requests /requests/* /account /account/* /index.csr.html
	header @private X-Robots-Tag "noindex"
```

An address that only the browser draws (`RenderMode.Client`) has no file: take the comment marks off the `@client` block of the file and name the address there. It then gets the empty start page:

```caddyfile
	@client path /account /account/*
	handle @client {
		root * /srv
		header ?Cache-Control no-cache
		encode zstd gzip
		rewrite * /index.csr.html
		file_server
	}
```

- **Each public page needs its own prerendered file.** An address without one answers 404.
- The `@client` block wins over a file: name no address there that the build renders.
- Do not move the 404 into `handle_errors`: with an error route Caddy no longer logs its own errors, such as an API that is away.

## `apps/web/public/`

A new folder. The web image copies it to the top of the site; `ng build` alone does not.

`robots.txt`:

```text
User-agent: *
Allow: /

Sitemap: https://www.example.com/sitemap.xml
```

`sitemap.xml`: only canonical addresses that answer 200, each with the same set of languages as its page. A new public page is added here by hand:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://www.example.com/about</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="https://www.example.com/about"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://www.example.com/en/about"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.example.com/about"/>
  </url>
  <url>
    <loc>https://www.example.com/en/about</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="https://www.example.com/about"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://www.example.com/en/about"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.example.com/about"/>
  </url>
</urlset>
```

The skeleton sends a plain page in both languages (`infra/caddy/404.html` and `404.en.html`). For its own, the project puts `404.html`, and `404.en.html` for `/en`, into this folder. `404.html` (its own file, no script, both languages): `ARABIC_TITLE` and `ARABIC_BACK_HOME` stand for the Arabic heading and link text (`ak-copy-ar-en`); replace all of them, then `grep -c ARABIC_ apps/web/public/404.html` prints 0:

```html
<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>ARABIC_TITLE | Page not found</title>
  </head>
  <body>
    <main>
      <h1>ARABIC_TITLE</h1>
      <p><a href="/">ARABIC_BACK_HOME</a></p>
      <div lang="en" dir="ltr">
        <h2>Page not found</h2>
        <p><a href="/">Back to the home page</a></p>
      </div>
    </main>
  </body>
</html>
```

## Prove it

A page is kept out by a header or by a tag in the file, so read both, with a GET (`curl -I` has no body):

```bash
docker compose up --build --wait web
hidden() {
  curl -s -D - "http://127.0.0.1:47810$1" | tr -d '\r' | grep -ioE '^x-robots-tag:.*|<meta[^>]*>' |
    grep -iE '^x-robots-tag|name=.robots' | grep -qi noindex
}
for a in /requests /no-such-page; do hidden "$a" && echo "ok, kept out: $a" || echo "FAIL, can be found: $a"; done
for a in /about /en/about; do hidden "$a" && echo "FAIL, hidden: $a" || echo "ok, can be found: $a"; done
for a in /about /en/about /no-such-page; do
  echo "== $a"
  curl -s -D - "http://127.0.0.1:47810$a" | tr -d '\r' | grep -oE '^HTTP.*|<html[^>]*>|<title>[^<]*</title>|<meta name="description"[^>]*>|<link rel="(canonical|alternate)"[^>]*>'
done
bash infra/caddy/web-test.sh
bash scripts/app/flow-test.sh
```

Expected: every line `ok`; 200, 200, 404; the two public pages each with their own language, title, description and canonical.

---
Sources, read on 2026-12-28 through Context7 and web search, not opened directly (the site could not be fetched):
- <https://developers.google.com/search/docs/specialty/international/localized-versions>
- <https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites>
- <https://developers.google.com/search/docs/crawling-indexing/block-indexing>
- <https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics>
- <https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls>
- <https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap>
- <https://developers.google.com/search/docs/appearance/structured-data/sd-policies>
- That FAQ boxes ended in 2026 (only a search summary of the update list, not confirmed): <https://developers.google.com/search/updates>

Angular (current documentation, tried with 22.3, read 2026-12-28): <https://angular.dev/api/platform-browser/Meta>; what the build renders, and `afterNextRender` not running there: <https://angular.dev/guide/ssr>, <https://angular.dev/api/core/afterNextRender>. Caddy (tried with 2.11.9, read 2026-12-29): <https://caddyserver.com/docs/caddyfile/directives/header>, <https://caddyserver.com/docs/caddyfile/directives/handle_errors>.
