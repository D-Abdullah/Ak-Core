# angular-i18n-rtl: Arabic first, English beside it

One build, both languages, changed while the page is open. So `@angular/localize`, `i18n` attributes and `$localize` are **not** used: they make one application for each language.

## Texts

A typed object for each page, as `apps/web/src/app/texts.ts`: `en` is written first in the code, `const ar: typeof en` must have the same keys, and a missing one fails the type check. The component has `texts = computed(() => PAGE_TEXTS[this.language()])`, the template `{{ texts().send }}`. No text in a template, a class or an `aria-label` that is not from there.

- Every text is written for its reader, not translated: skill `ak-copy-ar-en`.
- A number in a sentence: `Intl.PluralRules`. Arabic has six forms (`zero`, `one`, `two`, `few`, `many`, `other`); `count === 1 ? a : b` is wrong in Arabic. Or word it so that no form is needed.
- A sentence is one text with a place in it, never glued from parts.

## The language of the page

`PageLanguage` of the page example (`tooling/copy/page-example/`) is the one place: `show(title)` writes `lang`, `dir` and the title to the document, `restore()` reads the stored choice, `use(language)` changes it. The build renders Arabic. The stored choice is read in `afterNextRender`, never earlier, or the DOM differs from the build.

Data that comes in the language of the page is read again after a change; the page example shows the effect for it.

## Dates, numbers, money

`Intl` with the language of the page, in a `computed`, as the page example does: `new Intl.DateTimeFormat(ar ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { ..., timeZone })`. The pipes `date`, `number` and `currency` follow `LOCALE_ID`, which is fixed at the start: they do not follow a change of language. Do not use them for what a person reads.

## Direction

- `dir` stands on `<html>`. Own CSS uses logical properties, so nothing is written twice.
- Codes, phone numbers, emails, links in Arabic text: `<bdi class="ak-ltr-wrap">`. Text that a person wrote: `<bdi>`, or `dir="auto"` on its block. Fields: `angular-forms-validation.md`.
- Arrow keys follow the direction: in Arabic, "next" is the left arrow. Native controls and the CDK do it; your own handler must ask.
- Icons with a direction (back, next, send) are mirrored, others are not: the icon card of AK Default says which.
- A shortcut on a letter: `(keydown.code.KeyK)`; on an Arabic keyboard the letter is another one.

**The CDK does not follow a change of `dir`.** It reads `<html dir>` once, at its start. After a change from Arabic to English a CDK dialog still opened from right to left (tried). Tell it, in the same place that sets `dir`:

```ts
private readonly direction = inject(Directionality); // from '@angular/cdk/bidi'
// in the effect that calls show(...)
this.direction.valueSignal.set(this.language() === 'ar' ? 'rtl' : 'ltr');
```

Only in an application that has the CDK.

## Check

Both languages at 390 and 1280 pixels; change the language with a dialog, an error and a full list on the page; a long English word in the Arabic page and the other way round.

---
Sources, read on 2026-12-28: <https://angular.dev/guide/i18n> (Angular 22.3.4), <https://material.angular.dev/cdk/bidi/overview> and the code of `Directionality` (CDK 22.3.2), and the page example. The behaviour of the dialog with and without the last example was tried in a browser.
