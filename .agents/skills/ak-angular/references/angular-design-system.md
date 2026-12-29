# angular-design-system: AK Default in Angular

The look is finished: AK Default. An Angular component carries its markup and adds behaviour. For the choice of components and tokens open the skill `ak-default-design-system`; this file is only the Angular side.

## In which form a component comes

1. **The kit** `design/ak-default/platforms/angular/` has Button, TextField, choice controls, Tabs, Dialog and Toast. It is reference code outside the application and brings `@angular/cdk` and `@angular/forms`. Use it when the project has taken it in.
2. **Otherwise the markup** of the component card or the finished page: copy it with every `ak-` class and `data-ak-component`, and bind to it.
3. **Used on two pages:** a component of our own in `libs/ui` (first time: the steps in `angular-architecture.md`), from the `README.md` of its card, with the same markup inside.

Never redraw a component, and add no other component library and no utility-class framework.

## Binding to the markup

- Kinds and states are attributes: `data-variant="primary"`, `data-tone="danger"`, `[attr.data-invalid]="error() ? '' : null"`, `[attr.aria-busy]="sending() ? 'true' : null"`. Bind `null` to take one away; `false` writes the text "false".
- An own component adds an element around the markup. When the parent's layout needs the child directly (grid, `ak-stack`), put the `ak-` class on the host: `host: { class: 'ak-card' }`.
- Icons: `<svg class="ak-icon" aria-hidden="true"><use href="assets/icons/sprite.svg#ak-icon-alert-octagon" /></svg>`. The name must exist in the sprite; a wrong one shows nothing and gives no error.
- Type is a class: `heading-sm`, `body-md`, `caption`, `label`.

## Styles

- The exports are in `styles` of `apps/web/angular.json`: fonts, `ak-default.css`, `ak-components.css`, then `src/styles.css`. Do not import them again in a component.
- Own CSS is layout: `display`, `gap: var(--space-...)`, sizes. Colours, borders, shadows, type and motion come from the classes. No hex value, no `px` for a distance that has a token.
- Logical properties: `margin-inline-start`, `inset-inline-end`, `text-align: start`.
- The theme is `data-theme` on `<html>`, set by a small script in `index.html` before the first paint. A component never asks which theme it is.

## Dialogs

A native `<dialog>` with `showModal()` needs no package; the menu of the page example shows how it opens, also before the page has come to life. With the CDK, `angular-cdk-accessibility.md` shows the options that keep the look (`backdropClass: 'ak-scrim'`).

## Check

Compare the rendered page with the design page at 390 and 1280 pixels, in Arabic and English, in light, dark and both high-contrast themes. A build without errors says nothing about the look.

---
Sources: `design/ak-default/` 2.0.0 and its Angular kit; Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/components/styling>, <https://angular.dev/guide/components/host-elements>.
