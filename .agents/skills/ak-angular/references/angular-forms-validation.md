# angular-forms-validation: a form that people can finish

Two ways; what was tried in a browser stands at the end. Same behaviour, same look, one contract.

| | Way 1: native inputs and signals | Way 2: Signal Forms |
|---|---|---|
| Needs | Nothing new. The first page of the application works like this | `@angular/forms`, exact version of `@angular/core` in `apps/web/package.json`. A new dependency: ask first |
| Use for | One to about five fields | Many fields, groups, lists of rows, rules between fields, checks on the server while typing |

Do not start a new form with `ReactiveFormsModule` or `ngModel`. A form that has them already keeps them.

## What every form here does

1. **The contract decides.** The Zod schema in `libs/contracts/<name>` is used by the page and by the API. No second set of rules in the page. The API checks again: the page only helps.
2. **The message is ours.** Take from the schema *which* field is wrong; the words come from the text file in Arabic and English, so a change of language changes a message that is already shown. The text says what to write, not what is wrong.
3. **When an error shows:** after the person leaves a field with something in it, or after trying to send. Not while the first letters are typed, not on an empty field that was only passed. It goes away as soon as the value is right.
4. **After a failed send** the focus goes to the first wrong field, after the render, so that its message is read out with it. When the focus is there already (Enter in that field), `focus()` changes nothing: only then do the same words go into a hidden `role="alert"` that stands in the page from the start.
5. **While sending** the button gets `aria-busy`, never `disabled`: a disabled button drops the keyboard focus. The code refuses a second send.
6. **A refusal of the API** belongs to a field only when its `code` says so; the answer of our API names no field. Every other failure is one alert with the trace ID, and all answers stay. The next try needs no change of the text. A refusal of a value that was changed during the request is no longer about the field: it shows as that alert. Every failure is shown.
7. **After success** the form empties only when nothing was typed meanwhile.
8. **Every field** has a visible `<label for>`, `autocomplete`, and `aria-describedby` to its error. Required: `aria-required="true"`. Email, phone, code and link: `dir="ltr"`. Names and free text: `dir="auto"`.
9. **Numbers:** `inputmode="numeric"` on a text field takes Arabic digits when the code reads them, as `wholeNumber` below does. `type="number"` leaves that to the browser.

More on labels, order of focus and reading out: skill `ak-accessibility`. Texts: skill `ak-copy-ar-en`.

## The contract

```ts
import { z } from 'zod';

/** Longest name that is accepted. */
export const VISIT_NAME_MAX = 80;
/** Most people in one visit. */
export const VISIT_PEOPLE_MAX = 20;

/** Body of POST /api/v1/visits. Unknown fields are refused. */
export const createVisitSchema = z.strictObject({
  name: z.string().trim().min(1).max(VISIT_NAME_MAX),
  email: z.email(),
  people: z.number().int().min(1).max(VISIT_PEOPLE_MAX),
});
/** A checked request for a visit. */
export type CreateVisit = z.infer<typeof createVisitSchema>;
```

It stands in `libs/contracts/<name>` and is imported as `@app/contracts-<name>`. `createVisit` below stands in `visit.data.ts` beside the form and goes through the one function `call` of `apps/web/src/app/api.ts`, which has to be exported for that. `PageLanguage` is `language.ts` of the page example (`tooling/copy/page-example/`), `VISIT_TEXTS` holds the texts with `wrong: { name, email, people }`; its `failed` says that the sending is not confirmed, that the answers are still here, and to try again: the same text stands after a timeout, when the server may have saved the request.

## Way 1: native inputs and signals

```ts
/** The visit form with native inputs and signals. The contract says what is valid; the API decides again. */
import { afterNextRender, Component, computed, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { ApiError } from '../api';
import { PageLanguage } from '../language';
import { createVisitSchema, VISIT_NAME_MAX } from './visit.contract';
import { createVisit } from './visit.data';
import { VISIT_TEXTS } from './visit.texts';

/** What the person typed, before it is checked. A number is text until then. */
const EMPTY = { name: '', email: '', people: '' };
type Field = keyof typeof EMPTY;

/** The form: it checks a field when it is left, and all of them when the form is sent. */
@Component({
  selector: 'app-visit-form',
  templateUrl: './visit-form.html',
})
export class VisitForm {
  private readonly injector = inject(Injector);
  private readonly language = inject(PageLanguage).language;
  private readonly formElement = viewChild.required<ElementRef<HTMLFormElement>>('form');

  protected readonly nameMax = VISIT_NAME_MAX;
  protected readonly texts = computed(() => VISIT_TEXTS[this.language()]);
  protected readonly draft = signal(EMPTY);
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  /** The fields that show their error: the person has left them, or tried to send. */
  private readonly touched = signal<ReadonlySet<Field>>(new Set());
  /** What the API said about the last request. */
  private readonly refused = signal<ApiError | undefined>(undefined);
  /** The focus stood on the wrong field before the send ended, so moving it there told nobody. */
  private readonly silent = signal(false);
  private readonly checked = computed(() =>
    createVisitSchema.safeParse({ ...this.draft(), people: wholeNumber(this.draft().people) }),
  );

  /** The error of each field in the language of the page, or undefined. */
  protected readonly errors = computed(() => {
    const wrong = new Set(this.checked().error?.issues.map((issue) => issue.path[0]));
    const shown = (field: Field) => (this.touched().has(field) && wrong.has(field) ? this.texts().wrong[field] : undefined);
    const taken = this.refused()?.code === 'VISIT_NAME_TAKEN' ? this.texts().taken : undefined;
    return { name: shown('name') ?? taken, email: shown('email'), people: shown('people') };
  });
  /** A failure that belongs to no field. It stays until the next send. */
  protected readonly failure = computed(() => {
    const error = this.refused();
    return error?.code === 'VISIT_NAME_TAKEN' ? undefined : error;
  });
  /** The words for the live region: those of the first wrong field, or none. */
  protected readonly said = computed(() => (this.silent() ? Object.values(this.errors()).find(Boolean) : ''));

  protected write(field: Field, value: string): void {
    this.draft.update((draft) => ({ ...draft, [field]: value }));
    this.sent.set(false);
    this.silent.set(false);
    if (field === 'name' && this.refused()?.code === 'VISIT_NAME_TAKEN') this.refused.set(undefined);
  }

  protected leave(field: Field): void {
    // Tabbing through an empty field is not a mistake yet.
    if (this.draft()[field]) this.touched.update((touched) => new Set(touched).add(field));
  }

  protected async send(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending()) return;
    this.refused.set(undefined);
    this.sent.set(false);
    this.silent.set(false);
    this.touched.set(new Set<Field>(['name', 'email', 'people']));
    const visit = this.checked();
    if (!visit.success) return this.focusFirstError();

    const draft = this.draft();
    this.sending.set(true);
    try {
      await createVisit(visit.data);
      this.sent.set(true);
      // What was typed while the request was on its way stays.
      if (this.draft() === draft) {
        this.draft.set(EMPTY);
        this.touched.set(new Set());
      }
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      // "Taken" is about the name that was sent. Typed over meanwhile, it belongs to no field, and the alert of
      // the whole form says that nothing was sent.
      const typedOver = error.code === 'VISIT_NAME_TAKEN' && this.draft().name !== draft.name;
      this.refused.set(typedOver ? new ApiError('NOT_SENT', error.traceId) : error);
      this.focusFirstError();
    } finally {
      this.sending.set(false);
    }
  }

  /** After the render, so that the field and its message are read out together. */
  private focusFirstError(): void {
    const focus = () => {
      const before = document.activeElement;
      this.formElement().nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      this.silent.set(document.activeElement === before);
    };
    afterNextRender(focus, { injector: this.injector });
  }
}

/** The number that was typed, also with Arabic digits. NaN when it is no whole number; the contract refuses that. */
function wholeNumber(text: string): number {
  const latin = text.trim().replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  return /^\d+$/.test(latin) ? Number(latin) : NaN;
}
```

The form tag, one field, the failure and the button. The other fields repeat the block of the first:

```html
<form #form class="ak-stack" novalidate (submit)="send($event)">
  <div class="ak-field">
    <label class="ak-field__label label" for="visit-name">{{ texts().name }}</label>
    <div class="ak-control" data-ak-component="TextField" [attr.data-invalid]="errors().name ? '' : null">
      <input
        id="visit-name"
        autocomplete="name"
        dir="auto"
        aria-required="true"
        [maxLength]="nameMax"
        [value]="draft().name"
        (input)="write('name', $any($event.target).value)"
        (blur)="leave('name')"
        [attr.aria-invalid]="errors().name ? 'true' : null"
        [attr.aria-describedby]="errors().name ? 'visit-name-error' : null"
      />
    </div>
    @if (errors().name; as error) {
      <p class="ak-field__error caption" id="visit-name-error">
        <svg class="ak-icon" aria-hidden="true"><use href="assets/icons/sprite.svg#ak-icon-alert-octagon" /></svg>
        <span>{{ error }}</span>
      </p>
    }
  </div>
  <!-- email: type="email" autocomplete="email" dir="ltr"; people: inputmode="numeric" autocomplete="off" -->

  <!-- Here from the start and empty: a region that is added with its words is often not read out. -->
  <p class="ak-sr-only" role="alert">{{ said() }}</p>
  @if (failure(); as failed) {
    <div class="ak-alert body-sm" data-tone="danger" role="alert" data-ak-component="Alert">
      <svg class="ak-icon" aria-hidden="true"><use href="assets/icons/sprite.svg#ak-icon-alert-octagon" /></svg>
      <div class="ak-alert__body">
        <p>{{ texts().failed }}</p>
        <p class="caption">{{ texts().traceId }} <bdi class="ak-ltr-wrap">{{ failed.traceId }}</bdi></p>
      </div>
    </div>
  }
  <p class="body-sm" role="status">{{ sent() ? texts().sent : '' }}</p>

  <!-- Busy rather than disabled: a disabled button would drop the keyboard focus. -->
  <button class="ak-btn" data-variant="primary" data-ak-component="Button" type="submit" [attr.aria-busy]="sending() ? 'true' : null">
    @if (sending()) {
      <span class="ak-spinner" aria-hidden="true"></span>
    }
    <span class="ak-btn__label">{{ sending() ? texts().sending : texts().send }}</span>
  </button>
</form>
```

## Way 2: Signal Forms

Stable since Angular 22. Everything comes from `@angular/forms/signals`.

```ts
/** The visit form with Signal Forms. The contract says what is valid; the API decides again. */
import { afterNextRender, Component, computed, inject, Injector, signal } from '@angular/core';
import { form, FormField, FormRoot, validateStandardSchema } from '@angular/forms/signals';
import type { FieldTree } from '@angular/forms/signals';
import { ApiError } from '../api';
import { PageLanguage } from '../language';
import { createVisitSchema } from './visit.contract';
import type { CreateVisit } from './visit.contract';
import { createVisit } from './visit.data';
import { VISIT_TEXTS } from './visit.texts';

const EMPTY: CreateVisit = { name: '', email: '', people: 1 };

/** The form. `[formRoot]` sets novalidate, stops the page load and runs the action when every field is valid. */
@Component({
  selector: 'app-visit-fields',
  imports: [FormField, FormRoot],
  templateUrl: './visit-fields.html',
})
export class VisitFields {
  private readonly injector = inject(Injector);
  private readonly language = inject(PageLanguage).language;

  protected readonly texts = computed(() => VISIT_TEXTS[this.language()]);
  protected readonly sent = signal(false);
  /** What the API said about the last request, when it belongs to no field. */
  protected readonly failure = signal<ApiError | undefined>(undefined);

  /** The person tried to send: from then on an empty field shows its error too. */
  private readonly tried = signal(false);
  /** The focus stood on the wrong field before the send ended, so moving it there told nobody. */
  protected readonly silent = signal(false);
  private readonly model = signal(EMPTY);
  protected readonly visit = form(this.model, (path) => validateStandardSchema(path, createVisitSchema), {
    submission: {
      action: async (field) => {
        const draft = this.model();
        this.failure.set(undefined);
        this.sent.set(false);
        this.silent.set(false);
        try {
          await createVisit(createVisitSchema.parse(field().value()));
        } catch (error) {
          if (!(error instanceof ApiError)) throw error;
          // "Taken" for a name that was typed over meanwhile belongs to no field: it goes to the alert below.
          if (error.code === 'VISIT_NAME_TAKEN' && this.model().name === draft.name) {
            this.focusAfterRender(field.name);
            return { kind: error.code, fieldTree: field.name };
          }
          this.failure.set(error);
          return undefined;
        }
        this.sent.set(true);
        // What was typed while the request was on its way stays.
        if (this.model() === draft) {
          field().reset({ ...EMPTY });
          this.tried.set(false);
        }
        return undefined;
      },
      onInvalid: (field) => {
        this.tried.set(true);
        this.failure.set(undefined);
        this.sent.set(false);
        this.silent.set(false);
        const first = field().errorSummary()[0]?.fieldTree;
        if (first) this.focusAfterRender(first);
      },
    },
  });

  /** The error of each field in the language of the page. The messages of the schema are not for people. */
  protected readonly errors = computed(() => {
    const { name, email, people } = this.visit;
    const texts = this.texts();
    return {
      name: this.shown(name) ? (name().getError('VISIT_NAME_TAKEN') ? texts.taken : texts.wrong.name) : undefined,
      email: this.shown(email) ? texts.wrong.email : undefined,
      people: this.shown(people) ? texts.wrong.people : undefined,
    };
  });
  /** The words for the live region: those of the first wrong field, or none. */
  protected readonly said = computed(() => (this.silent() ? Object.values(this.errors()).find(Boolean) : ''));

  /** After the render, so that the field and its message are read out together. */
  private focusAfterRender(field: () => { focusBoundControl(): void }): void {
    const focus = () => {
      const before = document.activeElement;
      field().focusBoundControl();
      this.silent.set(document.activeElement === before);
    };
    afterNextRender(focus, { injector: this.injector });
  }

  /** An error shows once the person has left the field with something in it, or tried to send. */
  private shown(field: FieldTree<string> | FieldTree<number>): boolean {
    return field().touched() && field().invalid() && (this.tried() || field().value() !== '');
  }
}
```

```html
<form class="ak-stack" [formRoot]="visit" (input)="sent.set(false); silent.set(false)">
  <!-- label, .ak-control and error as in way 1 -->
      <input
        id="fields-name"
        autocomplete="name"
        dir="auto"
        aria-required="true"
        [formField]="visit.name"
        [attr.aria-invalid]="errors().name ? 'true' : null"
        [attr.aria-describedby]="errors().name ? 'fields-name-error' : null"
      />
  <!-- people: type="number", [formField]="visit.people"; button: visit().submitting() instead of sending() -->
  <!-- alert, status and button as in way 1; the region for a screen reader: -->
  <p class="ak-sr-only" role="alert">{{ said() }}</p>
</form>
```

What to know:

- `visit.email` is the field, `visit.email()` its state: `value()`, `valid()`, `invalid()`, `pending()`, `touched()`, `dirty()`, `errors()`, `getError(kind)`.
- Give every field a start value in the model: `''` for text, not `null`.
- `[formField]` owns `value`, `disabled`, `maxlength` and the other limits of the input: writing them beside it fails the build (NG8022). Say them in the schema function.
- A checkbox binds to a boolean only. `<select multiple>` does not compile with a list; use checkboxes.
- The schema function runs **once**. What depends on another field goes into `when`, `applyWhen` or `disabled(path, ({ valueOf }) => ...)`, not into an `if`.
- All plain rules run, not only the first one that fails. Server checks (`validateAsync`, `validateHttp`) run after the plain ones pass; meanwhile `valid()` and `invalid()` are **both** false. `validateHttp` goes past `api.ts`; use `validateAsync` with a function of the data file.
- A disabled, hidden or read-only field is not checked, and its value stays in the model. `hidden` does not hide it: write the `@if` too.
- `type="date"` gives a `Date` at midnight UTC. Build limits with `Date.UTC(...)`.
- `action` returns `undefined` when all went well, or `{ kind, fieldTree }` to put an error on a field; that error goes away when the person edits the field. A thrown error rejects: catch what you expect.
- Do not style with `:valid` or `:invalid`; the browser's own checks are off.

### A control of our own

It works with `[(value)]` and with `[formField]`, which also hands over `min`, `max`, `touched`, `disabled` and `errors` when the control has an input of that name. The other way the control must speak itself: without the output `touch` leaving it does not count, so its error shows only after a try to send, and without `focus()` the focus does not come to it after a failed send. A control with `value` must not have `checked`; an on/off control implements `FormCheckboxControl` with `checked = model(false)`.

```ts
import { Component, ElementRef, input, model, output, viewChild } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';

/** A number with two buttons. The parent binds it with [(value)] or [formField]. */
@Component({
  selector: 'app-stepper',
  host: { '(focusout)': 'leave($event)' },
  template: `
    <button #first type="button" [attr.aria-label]="lessLabel()" (click)="step(-1)">−</button>
    <output>{{ value() }}</output>
    <button type="button" [attr.aria-label]="moreLabel()" (click)="step(1)">+</button>
  `,
})
export class Stepper implements FormValueControl<number> {
  readonly value = model(1);
  readonly min = input<number>();
  readonly max = input<number>();
  readonly lessLabel = input.required<string>();
  readonly moreLabel = input.required<string>();
  /** Tells the form that the person has left the control. */
  readonly touch = output();
  private readonly first = viewChild.required<ElementRef<HTMLButtonElement>>('first');

  /** The form calls this when the focus goes to the first wrong field. */
  focus(options?: FocusOptions): void {
    this.first().nativeElement.focus(options);
  }

  protected step(by: number): void {
    const next = this.value() + by;
    this.value.set(Math.min(this.max() ?? next, Math.max(this.min() ?? next, next)));
  }

  /** Going from one button to the other is not leaving. */
  protected leave(event: FocusEvent): void {
    const host = event.currentTarget as HTMLElement;
    if (!host.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }
}
```

## Check

Send it empty; send it with one wrong field; press Enter inside the wrong field; change the language while errors show; let the API refuse the name; type during a slow refusal and during a slow failure; take the network away, then send again without a change. By keyboard only, on a phone width, in both languages. These cases go beside `scripts/app/page.test.mjs`.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/forms/signals/overview>, <https://angular.dev/guide/forms/signals/models>, <https://angular.dev/guide/forms/signals/form-submission>, <https://angular.dev/guide/forms/signals/validation>, <https://angular.dev/guide/forms/signals/async-operations>, <https://angular.dev/guide/forms/signals/custom-controls>. The examples were compiled. Tried in a browser by keyboard, 390 pixels wide, both ways: an empty field passed, sent empty, one field corrected, all corrected, on its way, no answer, a wrong field sent after that, the name refused, the name changed, sent. Also, in Chromium: Enter inside the refused field (its words are an alert in the accessibility tree), a send from the button (the region stays empty, the field carries the words as its description), typing during a slow 503 or 409 (the alert of the whole form shows and stays). No screen reader was tried, and a second Enter with nothing changed is not sure to be read again. Why a region that waits empty: <https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19> (updated 2026-04-27) and <https://www.w3.org/WAI/ARIA/apg/patterns/alert/>, read on 2026-12-28. The Stepper with `[formField]`: moving between its buttons, leaving it, and the focus on request. From the guides and not tried: groups, lists of rows, checks on the server while typing. Different from the docs on purpose: `aria-busy` where they disable the button, and way 1 first.
