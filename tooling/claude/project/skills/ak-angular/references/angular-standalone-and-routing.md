# angular-standalone-and-routing: pages and addresses

Every component, directive and pipe is standalone; a component names what its template uses in `imports`. There is no `NgModule`.

## The second page brings the router

The skeleton starts with one page and without `@angular/router`. `tooling/copy/page-example/` shows the whole step; follow it:

1. `@angular/router` at the exact version of `@angular/core`, as in the example.
2. `root.ts` with `<router-outlet />`, `routes.ts`, `provideRouter(routes)` in `app.config.ts`. Both `main.ts` and `main.server.ts` start `Root`.
3. The address goes into `ROUTES` of `apps/web/src/app/recorder.ts` too, or the records show it as unknown.
4. `Caddyfile.local` answers an address with its own file and any other with 404. An address that is drawn only in the browser is named in its `@client` block.

## Routes

```ts
export const sampleRoutes: Routes = [
  { path: 'samples', loadComponent: () => import('./parts').then((module) => module.SamplesPage) },
  { path: 'requests/:id', canActivate: [needsSession], component: RequestPage },
];
```

- The first match wins: exact before `:id`, `**` last.
- The first page is loaded with the application, every other one with `loadComponent`. No lazy part within a lazy part without a reason.
- An address with a parameter needs a rule for the build, or the build stops: `angular-ssr-hybrid-rendering.md`.
- `redirectTo` for an empty path needs `pathMatch: 'full'`.
- The title is in two languages, so the page sets it through `PageLanguage.show(title)`, not through `title` of the route.

## Values from the address

With `provideRouter(routes, withComponentInputBinding())` parameters and query values arrive as inputs, always as text or undefined:

```ts
@Component({
  selector: 'app-request-page',
  imports: [RouterLink],
  template: `<a routerLink="/requests" [queryParams]="{ status: status() }">back</a> <bdi>{{ id() }}</bdi>`,
})
export class RequestPage {
  /** From the address: /requests/:id */
  readonly id = input.required<string>();
  /** From the address: ?status=. Undefined when it is not there. */
  readonly status = input<string>();
}
```

**This reaches every `input` and `model` of a routed page:** one that the address does not name becomes `undefined`, its start value too. So the own state of the page, such as the picked tab, is a `signal`, not a `model`.

What a person wants to keep after a reload or send as a link (filter, tab, page number) is a query value: `router.navigate([], { queryParams: { status }, queryParamsHandling: 'merge' })`. A value from the address is untrusted: check it before use.

## Links and guards

- A place is an `<a routerLink>`, an action is a `<button>`. Parts that vary: `[routerLink]="['/requests', id()]"`.
- A guard only spares the reader a page that cannot work. **It protects nothing: the API checks every request.**

```ts
/** Sends a visitor without a session to the sign-in page. It only helps the reader: the API checks every request. */
export const needsSession: CanActivateFn = (_route, state) =>
  signedIn() || inject(Router).createUrlTree(['/sign-in'], { queryParams: { next: state.url } });
```

- A guard returns the address to go to; do not call `navigate` and return false.
- **An address with a guard needs `RenderMode.Client`**, or the build runs the guard, and a place in the `@client` block of `Caddyfile.local`: `angular-ssr-hybrid-rendering.md`.
- `next` comes from the address, so anyone can write it. Looking at how it begins is not enough: a browser reads `/\evil.example` as another site. Compare the origin, then go there with the router only, `router.navigateByUrl(innerPath(next))`. For a path of this site that no route matches, it rejects with NG04002: catch that and go to `/`, or the person stays on the sign-in page without a word:

```ts
/** The value as a path of this site, or the home page when it leads anywhere else. */
export function innerPath(value: string): string {
  const url = URL.canParse(value, location.origin) ? new URL(value, location.origin) : undefined;
  const stays = url?.origin === location.origin && !url.pathname.startsWith('//');
  return stays ? url.pathname + url.search + url.hash : '/';
}
```

  Call it after the press of the button: `location` is not there in the build.
- Unsaved text: `canDeactivate` for moves inside the application. Closing the tab needs `beforeunload`.
- Data is loaded by the page, which shows its own waiting state. A resolver keeps the old page in view with no sign of life.

## After a move to another page

The router does not move the focus. Give the heading or `<main>` `tabindex="-1"` and focus it after the render; details in the skill `ak-accessibility`. For the place of the scroll: `withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })`.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/routing/define-routes>, <https://angular.dev/guide/routing/route-guards>, <https://angular.dev/guide/routing/read-route-state>, <https://angular.dev/guide/routing/navigate-to-routes>, and `tooling/copy/page-example/`. The examples were compiled. Tried in a browser: the guard, signing in and the way back, and `next` with seven values (`/\evil.example`, the same with a tab, `//evil.example`, `/.//evil.example`, `https://evil.example`, `javascript:alert(1)`, and a good path with a query).
