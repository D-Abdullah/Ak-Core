# Two languages that can be found

Tried as written on the page example of the project, with a public page `/about` and `/en/about`. `https://www.example.com` stands for the public address of the project: replace it everywhere.

## Addresses

The router comes first (the page example, `docs/00-ak-core/page-example/`). One route per language, the same component:

```ts
  { path: 'about', component: AboutPage, data: { language: 'ar' } },
  { path: 'en/about', component: AboutPage, data: { language: 'en' } },
```

Both go into `ROUTES` of `apps/web/src/app/recorder.ts`. The home page keeps `/`, which is Arabic. An English home at `/en` needs its own route and component work: the first page of the skeleton switches by the stored choice, and a page with a language address must not.

## The head: `apps/web/src/app/search-head.ts`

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

  /** A public page calls this when it is made. */
  show(page: SearchPage): void {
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
    this.document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], script[type="application/ld+json"]').forEach((link) => link.remove());
    this.meta.removeTag('name="description"');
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

`TEXTS` is the typed text file of the page, as `apps/web/src/app/texts.ts`, with `title` and `description` in both languages. The link to the other language is a `routerLink` to `PATHS[other]` with `hreflang` and `lang`. A page without its own head calls `clear()`, or the links of the page before stay after a move in the browser. `structured()` is for a type that the page really shows. One build serves one `SITE`: a public site per tenant host needs a decision first.

## The web server: `infra/caddy/Caddyfile.local`

This takes the place of the last `handle` block. Change the two lists of addresses to those of the project. A deployed web server needs the same rules.

```caddyfile
	# A name with the hash of its content never changes its content.
	@hashed path_regexp ^/(main|chunk|styles|polyfills)-[A-Z0-9]{8}\.(js|css)$
	header @hashed Cache-Control "public, max-age=31536000, immutable"

	# Addresses that answer but must not be found by a search engine.
	@private path /requests /requests/* /account/* /index.csr.html
	header @private X-Robots-Tag "noindex"

	# Addresses that the browser alone builds (RenderMode.Client) get the empty start page.
	@client path /account/*
	handle @client {
		root * /srv
		rewrite * /index.csr.html
		file_server
	}

	handle {
		root * /srv
		# Text files are sent compressed; the API is not.
		encode zstd gzip
		# Only a file that exists. Never /index.html for everything else.
		try_files {path} {path}/index.html =404
		file_server
	}

	# A missing address answers 404, with a page of its own and without the headers of a file that exists.
	handle_errors 404 {
		header -Cache-Control
		header X-Robots-Tag "noindex"
		root * /srv
		rewrite * /404.html
		file_server
	}
```

- **Each public page needs its own prerendered file.** An address without one now answers 404, and so does a new client-only address until it stands in `@client`.
- Without `RenderMode.Client` anywhere, leave the `@client` block out. Angular then writes no `index.csr.html`.

## `apps/web/public/`

With the `assets` entry of `SKILL.md`.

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

`404.html` (its own file, no script, both languages). `ARABIC_TITLE` and `ARABIC_BACK_HOME` stand for the Arabic heading and link text (`ak-copy-ar-en`); replace all of them, then `grep -c ARABIC_ apps/web/public/404.html` prints 0:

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

```bash
docker compose up --build --wait web
for a in /about /en/about /requests /no-such-page; do
  echo "== $a"
  curl -s -D - "http://127.0.0.1:47810$a" | tr -d '\r' | grep -oE '^HTTP.*|^X-Robots-Tag.*|<html[^>]*>|<title>[^<]*</title>|<meta name="description"[^>]*>|<link rel="(canonical|alternate)"[^>]*>'
done
bash scripts/app/flow-test.sh
```

Expected: 200, 200, 200 with `noindex`, 404 with `noindex`; the two public pages each with their own language, title, description and canonical.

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

Angular (`Title`, `Meta`; current documentation, tried with 22.3): <https://angular.dev/api/platform-browser/Meta>. Caddy (tried with 2.11.9): <https://caddyserver.com/docs/caddyfile/directives/handle_errors>, <https://caddyserver.com/docs/caddyfile/directives/try_files>.
