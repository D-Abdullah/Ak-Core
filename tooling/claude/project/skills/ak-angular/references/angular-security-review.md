# angular-security-review: what to look for

Everything in the browser can be read and changed by its user. **What is allowed is decided by the API.** A hidden button, a guard or a check in a form protects nothing. This file covers the page; sign-in, permissions and secrets are high-risk work with two reviewers.

## Search the change for these

| Find | Why | Instead |
|---|---|---|
| `innerHTML` | Angular cleans it, but it is rarely needed | Text: `{{ }}`. Formatted text: clean it on the server too |
| `bypassSecurityTrust` | Switches the protection off | Remove it. If it must stay: a fixed value, or one checked in the same method, with a comment |
| `nativeElement.` with `innerHTML`, `insertAdjacentHTML`, `document.write` | Goes past Angular | A template. Focus, size and `showModal()` are fine |
| `[src]` of an `<iframe>`, `<script>`, `<object>` | An address of code cannot be cleaned | A fixed address |
| `[href]`, `window.open`, `location` with a value from the API or the address | Leads away | Never judge by how it begins: `/\evil.example` and `https://app.example.evil.example` pass such a check. A place on our site: `innerPath` in `angular-standalone-and-routing.md`. Another site: `new URL(value)`, then `protocol` is `https:` **and** `hostname` is in a fixed list |
| A template made from text, a `Compiler` in the browser | Runs what a person typed | Never |
| `localStorage`, `sessionStorage` | Every script of the page reads it | No token, no personal data. The language is fine |
| A key, a password, an inner address in `apps/web` | It is in the delivered file | It belongs to the API |
| `console.`, a record with typed text | Personal data in the log | The recorder, with a code |
| `resource` with `id`, `TransferState` | Writes the data into the HTML | Only public data |
| A package that is new in `package.json` | Runs with all rights of the page | Exact version, licence, and a yes of the owner |

## Cookies and forged requests

When a cookie signs a person in, a foreign page can send requests in their name. Angular's `HttpClient` answers that with the cookie `XSRF-TOKEN` and the header `X-XSRF-TOKEN`. **Our `api.ts` uses `fetch`, so none of it happens by itself.** With the first sign-in by cookie: `SameSite` on the cookie, the token header in the one function `call` of `api.ts`, and its check in the API with a test that a request without it is refused.

## Content Security Policy

`Caddyfile.local` sends security headers but no CSP yet. For a page that is prerendered and served as files:

- No nonce: it must be new for each answer, and a file is always the same.
- `security.autoCsp` of the Angular build does not work together with server-side rendering, which we use in the build.
- What works: `script-src 'self'` plus the hash of each inline script. `index.html` has one, for the theme, and Angular adds its own for the clicks before the start (seen in our build). Take the hashes from the **built** files, for every page, in the build step and not by hand.
- `frame-ancestors` works only as a header, not as a `<meta>`.
- Start with `Content-Security-Policy-Report-Only`, open every page, then switch it on.

Trusted Types: `require-trusted-types-for 'script'; trusted-types angular angular#bundler` (the second one for lazy pages).

## If a server renders

Only after `outputMode` was changed on purpose: set `allowedHosts` to the real names, never `*`; `trustProxyHeaders` only behind our own proxy; nothing of one person in a value that lives longer than a request.

## Check

`node tooling/validators/scan-secrets.mjs`, the search above over the change, and one try with text such as `<img src=x onerror=alert(1)>` in every field that is shown again.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/best-practices/security>, <https://angular.dev/guide/ssr>. The rules for a CSP come from the guide; none was tried with our page. `innerPath` was tried in a browser; the list of hosts was not.
