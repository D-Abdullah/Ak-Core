# angular-signals-state: state with signals

There is no zone.js. The view changes when a signal that the template reads changes, or after an event handler of a template. A plain field that a timer or an answer changes is **not** shown. So: what the template shows is a signal.

## Which one

| Need | Use |
|---|---|
| A value that someone sets | `signal(start)`; `set`, `update` |
| A value that follows from others | `computed(() => ...)`: worked out when read, then kept |
| A value that follows from others, and the person can change it | `linkedSignal` |
| Data that loads, and loads again when its question changes | `resource`, or our own read with a number (below) |
| Something outside Angular must follow (title, storage, a chart) | `effect`; for the DOM `afterRenderEffect` |
| A stream: typing, events, sockets | RxJS, see `angular-signals-rxjs-interop.md` |

## Rules

- Never copy one signal into another with an `effect`. That is a `computed` or a `linkedSignal`.
- Replace, do not change: `items.update((items) => [...items, item])`. The same array or object is "no change", and nothing is shown. The same holds for `Set` and `Map`.
- `asReadonly()` for what a service shows. It does not protect the inside of an object.
- What is read after an `await` is not followed. Read all signals first.
- Read without following: `untracked(() => ...)`.
- `effect` and `toSignal` need an injection context: a field, the constructor, or `{ injector }`.
- An `effect` runs at least once, and later than the change. It cleans up with `onCleanup`.

## An example with all of them

```ts
export class PingPicker {
  readonly picked = output<Ping>();

  protected readonly search = signal('');
  /** Stays idle while the page is rendered in the build: params is undefined until `start()` ran in the browser. */
  private readonly started = signal(false);
  protected readonly pings = resource({
    params: () => (this.started() ? { page: 1 } : undefined),
    loader: () => listPings().then((answer) => answer.items),
  });
  protected readonly shown = computed(() => {
    const search = this.search().trim();
    return this.pings.hasValue() ? this.pings.value().filter((ping) => ping.label.includes(search)) : [];
  });
  /** The choice survives a change of the list as long as the chosen ping is still in it. */
  protected readonly selected = linkedSignal<Ping[], Ping | undefined>({
    source: this.shown,
    computation: (pings, previous) => pings.find((ping) => ping.id === previous?.value?.id) ?? pings[0],
  });

  start(): void {
    this.started.set(true);
  }
}
```

The value of a `resource` **throws** when it is read in the error state: ask `hasValue()` first. `params` that return `undefined` keep it idle; here that keeps the build from asking the API. Its `loader` also gets an `abortSignal`. Do not set its `id` option for data of a person: it writes the data into the page.

`linkedSignal` with `previous` needs both types written out.

## The read of the skeleton

The page example reads without `resource`, because the build renders the page and the old list stays in view during a new read. Every read has a number, and only the newest one counts:

```ts
const read = ++this.reads;
this.reading.set(true);
try {
  const list = await listRequests(this.language());
  if (read !== this.reads) return;
  this.list.set(list);
} // catch: the same question before the error is shown
```

Follow the page you are in. In a new page both are fine; `resource` drops the old answer by itself.

## Not here

`resourceFromSnapshots` and `debounced` are experimental in this version: do not use them. No `provideZoneChangeDetection`, no `NgZone.onStable`, no `ChangeDetectorRef.markForCheck` in new code.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/signals>, <https://angular.dev/guide/signals/effect>, <https://angular.dev/guide/signals/linked-signal>, <https://angular.dev/guide/signals/resource>, <https://angular.dev/guide/zoneless>, <https://angular.dev/best-practices/skipping-subtrees>. The first example was compiled.
