# angular-signals-rxjs-interop: between signals and streams

Everything here is in `@angular/core/rxjs-interop`. The usual path: signal, stream for the time part, signal again.

```ts
export class SearchBox {
  private readonly destroyRef = inject(DestroyRef);
  readonly search = signal('');
  /** The text once typing has paused. */
  readonly settled = toSignal(
    toObservable(this.search).pipe(
      map((text) => text.trim()),
      debounceTime(300),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );
  // ... the template and the rest of the class
}
```

| From, to | Function | Remember |
|---|---|---|
| Stream to signal | `toSignal(stream, { initialValue })` | Subscribes **at once** and once: make it a field, never call it in a method or a `computed`. Ends with the component |
| Stream that has a value at once | `toSignal(stream, { requireSync: true })` | Throws when there is none |
| Signal to stream | `toObservable(signal)` | Gives the settled value only: three `set` in a row are one message, and it comes later, not at once |
| Data with a stream | `rxResource({ params, stream })` | The stream must give a value before it ends. The same rules as `resource` |
| Stream as output | `outputFromObservable(stream)` | Only as a field |
| Output of a child as stream | `outputToObservable(child.changed)` | |
| End with the component | `takeUntilDestroyed()` | See `angular-rxjs-streams.md` |

## Faults that are met

- Without `initialValue` the type has `undefined` in it, and the first render shows that. Give one that the template can show.
- After an error in the stream, **reading** the signal throws, in the template too. Catch in the stream and give a value that says "failed".
- `toSignal` in a field subscribes in the build too. A timer or a socket belongs behind `afterNextRender`.
- A signal that is written in `subscribe` is mostly a `toSignal` that was not seen.
- Signal to stream to signal, without an operator of time in between, is a `computed`.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/ecosystem/rxjs-interop>, <https://angular.dev/ecosystem/rxjs-interop/output-interop>, <https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed>. The example was compiled.
