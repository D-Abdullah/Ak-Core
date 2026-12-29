# nodejs-security-hardening

Runtime, code and HTTP of this stack. Packages: `supply-chain-security`. Images and their pins: `ak-devops`.

## Runtime

- Node is pinned: `.nvmrc`, `engines` in `package.json`, and by digest in `infra/docker/Dockerfile`. Compare it with the security releases at <https://nodejs.org/en/blog/vulnerability> when you review; a pin does not update itself.
- The API and the worker run as `node`, the web server as a user without rights. All three have a read-only file system and no capability (`compose.local.yml`). All images are for development.

## Code

Search for these, then follow each hit back to where its value comes from:

| Look for | Why it matters here |
|---|---|
| `query(` with `${` in the text, `Raw(` | Values go in `$1`, never into the string. The wall does not stop SQL of an attacker: it can set a tenant itself |
| `Like(`, `ILike(` with typed text | `%` and `_` are wildcards: escape them, or one letter lists everything |
| A column or sort order taken from the request | Choose from a fixed list |
| `join(` or `resolve(` with a typed name | `..` leaves the folder; see `secure-file-upload` |
| `node:child_process` | `execFile` with a list of arguments, never a shell with typed text |
| `Object.assign`, spread of a request body | Fields that nobody meant to be set; `__proto__` is removed only where a schema is declared |
| A regular expression over typed text with a repeat inside a repeat | One request can hold the process for minutes. Time it in a test with a longer and longer input |
| `fetch`, `request(` with a typed part | Limits in `api-security-top10-review` |

## HTTP and headers

`infra/caddy/Caddyfile.local` sets `X-Content-Type-Options`, `Referrer-Policy` and `X-Frame-Options`. It is the local server: a deployed one needs its own file with TLS, and then `Strict-Transport-Security`. The API enables no CORS; keep one address for page and API. No package limits requests: adding one is a new dependency.

**Content policy.** None is set. Before writing one, list what would break:

```bash
docker compose exec web grep -o '<script[^>]*>' /srv/index.html
```

A `<script>` without `src` is inline: the theme script of `apps/web/src/index.html` is one, and Angular adds its own for event replay, which hydration of this version turns on. So `script-src 'self'` alone stops them: the theme and the replay of early clicks break. Allow each inline script by its hash. Angular's `security.autoCsp` writes such hashes but is documented as not usable with server-side rendering; whether it works with the prerendered page of this project is not confirmed. Send the policy first as `Content-Security-Policy-Report-Only`, read the console in both languages and both themes, then enforce it. Never `'unsafe-inline'` for scripts to make it pass.

With the hashes in place one report of `eval` stays: zod tries `new Function` once, inside a `try`, and the page works when that is refused. So `'unsafe-eval'` is not added either. zod's setting `jitless` leaves the try out, but only when it is set before the first object schema is created, so before the contracts are imported; it was not tried here.

## The page (Angular)

- Templates escape what they show. It stops at `[innerHTML]` (cleaned, but markup appears), at every `bypassSecurityTrust...`, at `nativeElement` and other direct DOM calls, and at the scripts of design pages that a slice moved into the app: those write to the DOM past Angular. Search for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `bypassSecurityTrust`.
- A link built from stored text: allow `https:` and `mailto:` only.
- The page is rendered once, when the app is built (`main.server.ts`): all it holds is public. No data of a customer and no key is read during the build. If the project turns to rendering on a server for each request, review again: `security.allowedHosts` in `angular.json` names the real hosts, nothing about one person is kept in a variable of the module, and data carried over to the browser is readable in the page.
- What the page holds, everybody who has the page can read: no key in `apps/web`. Source maps are moved out of the served folder by `scripts/app/keep-source-maps.mjs`; keep it in the build.

Sources, read on 2026-12-28: Angular 22.3.4, <https://github.com/angular/angular/blob/v22.3.4/adev/src/content/guide/security.md> and <https://github.com/angular/angular/blob/v22.3.4/adev/src/content/guide/incremental-hydration.md>; Angular CLI 22.3.2, the options `security.autoCsp` and `security.allowedHosts`, <https://github.com/angular/angular-cli/blob/v22.3.2/packages/angular/build/src/builders/application/schema.json>; OWASP Node.js Security Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html>; zod 4.6.7, read on 2026-12-29, <https://github.com/colinhacks/zod/blob/v4.6.7/packages/zod/src/v4/core/util.ts>. Tried in a copy, in the browser of the page tests: with `script-src 'self'` and the hashes of the three inline scripts, the 17 page tests pass.
