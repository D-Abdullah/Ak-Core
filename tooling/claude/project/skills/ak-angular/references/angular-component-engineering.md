# angular-component-engineering: components

## The form of a component

```ts
@Component({
  selector: 'app-request-card',
  host: { class: 'ak-card', '[attr.data-late]': 'late() ? "" : null' },
  template: `
    <h2 class="heading-sm"><bdi>{{ title() }}</bdi></h2>
    <p class="caption"><bdi class="ak-ltr-wrap">{{ number() }}</bdi></p>
    <ng-content />
    <button class="ak-btn" type="button" (click)="opened.emit(number())"><span class="ak-btn__label">{{ openLabel() }}</span></button>
  `,
})
export class RequestCard {
  readonly number = input.required<string>();
  readonly title = input.required<string>();
  readonly openLabel = input.required<string>();
  readonly late = input(false, { transform: booleanAttribute });
  readonly opened = output<string>();
}
```

- No `standalone: true` and no `changeDetection`: both are the default (`OnPush` since version 22). `NgModule` is not used.
- Class name without `Component`, file name the same in small letters: `RequestCard`, `request-card.ts`, `request-card.html`. A short template stays in the class.
- `inject()`, not constructor parameters. `readonly` on inputs, outputs, models and queries. `protected` for what only the template uses, `private` for the rest.
- Order in the class: injected things, inputs and outputs, state, constructor, methods.
- A handler is named for what it does: `takeRequests()`, not `onClick()`.
- `[class.x]` and `[style.x]`, not `ngClass` and `ngStyle`.
- One component does one thing. Over 300 lines, split it (`docs/standards/13-code.md`).

## In and out

| Need | Write | Remember |
|---|---|---|
| A value from the parent | `input<T>()`, `input(start)`, `input.required<T>()` | Read-only signal. A required one cannot be read in the constructor |
| `<app-x late>` as true | `input(false, { transform: booleanAttribute })` | The text `"false"` is false. A transform is a pure function |
| Tell the parent | `output<T>()`, `.emit(value)` | Does not bubble. Not the name of a DOM event (`click`), no `on` before it |
| Both ways | `model<T>()`, parent `[(value)]="signal"` | Only for controls that hold a value |
| An element of the own template | `viewChild<ElementRef<HTMLInputElement>>('field')`, `.required` | Undefined while its `@if` is false. Read it after the render |
| Content of the parent | `<ng-content />`, `contentChild()` | Never put `<ng-content>` in `@if` or `@for`: the content is made anyway. Use `<ng-template>` with `ngTemplateOutlet` |

Never change an input inside the component. State that starts from an input: `linkedSignal`, see `angular-signals-state.md`.

## Templates

- `@if (x(); as value)`, `@for (item of items(); track item.id)` with `@empty`, `@switch`. `track` is the ID, not `$index`, when rows can move.
- No calls that compute in a template: make a `computed`.
- `[value]`, `[checked]` and `[attr.aria-...]` bind state. For an attribute that must go away, bind `null`.

## The host

Attributes, classes and listeners of the element itself go into `host: { ... }`, never `@HostBinding` or `@HostListener`. A shortcut on a letter key: `(keydown.code.KeyK)` means the key on the keyboard. `(keydown.k)` means the letter and never fires on an Arabic keyboard.

## Work with the browser

The page is rendered once in the build, where there is no `window`. So:

- DOM, storage, sizes, scripts of others: in `afterNextRender(() => ...)`. After an event, to act on what is rendered next: `afterNextRender(fn, { injector: this.injector })`.
- Clean up with `inject(DestroyRef).onDestroy(...)`.
- Read and write the DOM in turn: `afterRenderEffect({ earlyRead, write, read })`.
- A script of a design page stays its own file and is started after the render (skill `ak-slice`).

## Styles

Look comes from AK Default (`angular-design-system.md`). `styles` in a component is layout only. No `::ng-deep`, no `ViewEncapsulation.None`.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/components/inputs>, <https://angular.dev/guide/components/outputs>, <https://angular.dev/guide/components/queries>, <https://angular.dev/guide/components/content-projection>, <https://angular.dev/guide/components/host-elements>, <https://angular.dev/guide/components/lifecycle>, <https://angular.dev/style-guide>. The example was compiled and used in a browser.
