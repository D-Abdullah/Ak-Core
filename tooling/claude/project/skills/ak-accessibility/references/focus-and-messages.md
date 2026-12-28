# focus-and-messages: where the focus goes and what is said

For Angular 22.3 and the router of the page example (`docs/00-ak-core/page-example/`). The one page of the starter has no router and needs neither of the first two.

## After a route change

The router changes the page and leaves the focus where it was, often on a link that is gone. A screen reader says nothing. Move it to the heading of the new page. In the root component:

```ts
private readonly router = inject(Router);
private readonly injector = inject(Injector);

constructor() {
  let path: string | undefined;
  this.router.events
    .pipe(
      filter((event) => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    )
    .subscribe((event) => {
      const next = event.urlAfterRedirects.split(/[?#]/)[0];
      // Not on the first load, and not when only a filter in the address changed.
      const moved = event.id > 1 && next !== path;
      path = next;
      if (moved) afterNextRender(() => document.querySelector<HTMLElement>('main h1')?.focus(), { injector: this.injector });
    });
}
```

- Every page needs `<h1 tabindex="-1">` that is there before its data, not only when the data has come.
- Imports: `NavigationEnd`, `Router` from `@angular/router`; `filter` from `rxjs`; `takeUntilDestroyed` from `@angular/core/rxjs-interop`; `afterNextRender`, `inject`, `Injector` from `@angular/core`.
- The title of the page changes with it, in its language (the page example does this in `language.ts`).

## A skip link

Only when something repeats before the content, such as a menu. The page example has one (`requests-page.html`, `skip()` in `requests-page.ts`). **`href="#main"` alone is wrong here:** the page has `<base href="/">`, so on `/requests` the link leads to `/#main`, the first page. Write the address of the page into it, and move the focus yourself:

```html
<a class="ak-skip-link ak-sr-only label" href="requests#main" (click)="$event.preventDefault(); main.focus()">{{ texts().skip }}</a>
<!-- the menu -->
<main #main id="main" tabindex="-1"></main>
```

It is the first thing that Tab reaches and shows itself only then. `skip` is a new text in both languages.

## After an error, a removal, a dialog

| What happened | The focus goes to | Where it is written |
|---|---|---|
| A send with wrong fields | The first wrong field, so that its message is read with it | `angular-forms-validation.md` of `ak-angular`, also for the case that the focus is there already (Enter in that field), where only a region says it. The page of the starter has none for this |
| A row or a card was removed by its own button | The same button of the next row, else of the one before, else the heading of the list | Here |
| A dialog was closed | The button that opened it; `showModal()` does this, when that button is still there | `angular-cdk-accessibility.md` of `ak-angular` |
| Content was loaded again after a failure | Nowhere: it stays. Say it instead | Below |

A button that is busy gets `aria-busy`, not `disabled`: a disabled button drops the focus.

## A message that is read aloud

A change that takes no focus, such as "saved", "3 results" or "added to the list", needs a region that **stands in the page before the text arrives**. A region that is created together with its words is often not read.

```ts
readonly said = signal('');

/** The same words twice are read once: empty the region, then fill it after a render. */
say(text: string): void {
  this.said.set('');
  setTimeout(() => this.said.set(text), 100);
}
```

```html
<p class="ak-sr-only" role="status">{{ said() }}</p>
```

- Visible text that already stands in a `role="status"` or `aria-live` place needs no second one. Twice said is noise.
- `role="alert"` interrupts: for failures only.
- Put the live region around the message, not around a whole list or page.
- A test that counts `[role=status]` or `[role=alert]` also finds the empty region.
- With the CDK already in the project, `LiveAnnouncer.announce(text, 'polite')` does the same.

## Names, and text in the other language

```html
<button class="ak-btn" type="button" [attr.aria-label]="texts().close">
  <svg class="ak-icon" aria-hidden="true"><use href="assets/icons/sprite.svg#ak-icon-close" /></svg>
</button>
<p>{{ texts().payWith }} <span lang="en" dir="ltr">Visa</span></p>
<li><bdi>{{ item.label }}</bdi></li>
```

- An icon button has its name from the text file, so it changes with the language. A button with visible text gets **no** `aria-label`.
- `lang` marks a passage that you know is in the other language, such as the name of the other language in the switch. `dir` alone does not say the language.
- What a person typed has an unknown language: `<bdi>` or `dir="auto"` for the direction, no `lang`. The test leaves both out, so never put a text of the page itself inside one: a missing translation there is not seen.
- Proper names and technical terms need no `lang`; mark them when a screen reader of the other language would mangle them.

---
Sources, read on 2026-12-28: <https://angular.dev/best-practices/a11y> (current documentation; it uses the `NavigationEnd` way without the two conditions, which are ours), <https://www.w3.org/TR/WCAG22/> (2.4.1, 2.4.3, 3.1.2, 4.1.3).
