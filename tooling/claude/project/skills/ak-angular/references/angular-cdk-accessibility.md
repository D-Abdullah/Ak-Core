# angular-cdk-accessibility: behaviour from the CDK

The Angular CDK gives keyboard, focus and layers without a look. What a component must do for people is in the skill `ak-accessibility`; this file says which part of the CDK does it.

**First the browser.** `<button>`, `<select>`, `<input type="radio">`, `<details>`, `<dialog>` with `showModal()` and `popover` need no package. Take the CDK when these cannot do it.

**Adding it:** `@angular/cdk` is not in the skeleton. It is a new dependency: ask first. Then an exact version with the same major and minor as `@angular/core` (tried here: 22.3.2 with Angular 22.3.4).

| Need | Part | Remember |
|---|---|---|
| Dialog over the page | `Dialog` of `@angular/cdk/dialog` | Example below |
| List to choose from, always open | `cdkListbox`, `cdkOption` of `@angular/cdk/listbox` | Arrow keys, letters to jump, `aria-selected`. It brings no look. A start value that is not among the options throws in the build without optimisation: "Listbox has selected values that do not match any of its options". It is a real fault: look at where the value comes from |
| Menu of actions | `cdkMenu`, `cdkMenuTriggerFor` of `@angular/cdk/menu` | For actions, not for links of a page |
| Something that floats at a button | `Overlay` of `@angular/cdk/overlay` | Give more than one position; choose what happens on scroll |
| Arrow keys in our own list | `FocusKeyManager` (focus moves) or `ActiveDescendantKeyManager` (focus stays in the field) | Give it the direction with `withHorizontalOrientation` |
| Keep the focus inside | `cdkTrapFocus` | Does not stop the mouse. `Dialog` has it already |
| Say something without moving the focus | `LiveAnnouncer.announce(text, 'polite')` | A `role="status"` in the template is enough when the text is visible |
| Was it keyboard or mouse | `:focus-visible` in CSS; `FocusMonitor` only when code must know | |

## A dialog that asks

```ts
/** What the question says. The caller gives the texts, in the language of the page. */
export interface Question {
  title: string;
  body: string;
  yes: string;
  no: string;
}

@Component({
  selector: 'app-question',
  host: { class: 'ak-dialog ak-dialog--confirm', 'data-size': 'sm', open: '' },
  template: `
    <div class="ak-dialog__header"><h2 class="heading-md" id="question-title">{{ question.title }}</h2></div>
    <div class="ak-dialog__body body-md"><p id="question-body">{{ question.body }}</p></div>
    <div class="ak-dialog__footer">
      <button class="ak-btn" data-variant="destructive" type="button" (click)="ref.close(true)">{{ question.yes }}</button>
      <button class="ak-btn" data-variant="secondary" type="button" data-first (click)="ref.close(false)">{{ question.no }}</button>
    </div>
  `,
})
export class QuestionDialog {
  protected readonly question = inject<Question>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
}

@Component({
  selector: 'app-remove-button',
  template: '<button class="ak-btn" type="button" (click)="ask()">{{ question().yes }}</button>',
})
export class RemoveButton {
  private readonly dialog = inject(Dialog);
  readonly question = input.required<Question>();
  readonly removed = output();

  protected async ask(): Promise<void> {
    const ref = this.dialog.open<boolean, Question>(QuestionDialog, {
      data: this.question(),
      role: 'alertdialog',
      ariaModal: true,
      ariaLabelledBy: 'question-title',
      ariaDescribedBy: 'question-body',
      autoFocus: '[data-first]',
      backdropClass: 'ak-scrim',
    });
    if (await firstValueFrom(ref.closed, { defaultValue: undefined })) this.removed.emit();
  }
}
```

What the options do:

- `role: 'alertdialog'` for a question that must be answered, `dialog` for the rest. It needs a name: `ariaLabelledBy`.
- `autoFocus` goes to the **safe** answer, never to "Remove".
- Escape and a press beside it close it, with `undefined`: treat that as "no". Do not set `disableClose`.
- The focus goes back to the button that opened it. Safari does not focus a button that is pressed: give the button itself as `restoreFocus` there.
- `providers: [{ provide: DEFAULT_DIALOG_CONFIG, ... }]` replaces all defaults, it does not add to them.
- `ak-dialog--confirm` on the host gives the small question its size and place. Without it the dialog became a strip about 120 pixels wide: for any other dialog give `width` and `maxWidth`.

The styles for the layer load by themselves with the first overlay in this version; no global style file was needed.

After a change of language the CDK keeps the old direction: `angular-i18n-rtl.md` has the line that repairs it.

## Check

By keyboard only: open, Tab round, Escape, focus back on the button. In both languages. Then a screen reader, as the skill `ak-accessibility` says.

---
Sources, CDK 22.3.2, read on 2026-12-28: <https://material.angular.dev/cdk/a11y/overview>, <https://material.angular.dev/cdk/dialog/overview>, <https://material.angular.dev/cdk/overlay/overview>, <https://material.angular.dev/cdk/listbox/overview>, <https://material.angular.dev/cdk/menu/overview>. The guide still tells you to import `overlay-prebuilt.css`; the dialog was tried without it. Dialog, listbox and announcer were used by keyboard in Chromium; Safari, the menu and the key managers were not tried.
