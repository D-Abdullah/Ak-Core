# angular-rxjs-streams: when a stream is right

RxJS 7.8.2 is there because Angular needs it. State is signals, one call is `async`/`await`. Take a stream when **time** or **many events** are the problem.

| Problem | Use |
|---|---|
| Wait until typing stops | `debounceTime(300)`, `distinctUntilChanged()` |
| A new question makes the old answer worthless (search) | `switchMap` |
| Every one must be done, in order (saves) | `concatMap` |
| Ignore a second press while the first one runs | `exhaustMap`, or a `sending` signal as in the forms |
| All at once, order does not matter | `mergeMap(fn, 4)`, with a limit |
| Messages from the server, window events | `fromEvent`, `new Observable(...)` with its clean-up |

`mergeMap` for a search and `switchMap` for a save are the two usual faults: the first shows an old answer, the second loses a save.

## Rules

- **End it.** `takeUntilDestroyed()` is the last operator before `subscribe`. In a field or the constructor it needs nothing; anywhere else pass `inject(DestroyRef)`, taken in a field.
- **Catch inside.** An error ends a stream for good. For a search, `catchError` stands in the inner stream, within `switchMap`; outside it, the first failed answer kills the search box.
- `subscribe` in a component is the exception: `toSignal` shows a stream in the template and ends it.
- No `subscribe` inside a `subscribe`: that is one of the four `...Map` operators.
- Browser events (`fromEvent(window, ...)`) start in `afterNextRender`: the build has no `window`.
- A promise function of `api.ts` goes straight into `switchMap(() => listPings())`. The old request still runs to its end; only its answer is dropped.
- Names of streams end in `$` when a signal of the same thing stands beside it.

```ts
  /** Called from afterNextRender: there is no window while the build renders. */
  watch(): void {
    fromEvent(window, 'offline')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.online.set(false));
  }
```

The bridge between both worlds: `angular-signals-rxjs-interop.md`.

---
Sources, read on 2026-12-28: <https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed> (Angular 22.3.4), and the descriptions of the operators in the source of RxJS 7.8.2: <https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators>. The example was compiled.
