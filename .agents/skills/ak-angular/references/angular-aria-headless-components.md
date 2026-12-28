# angular-aria-headless-components: not used for listbox and menu, the CDK stays

Angular Aria (`@angular/aria`) is a set of directives for the patterns of WAI-ARIA: they bring keyboard, focus and ARIA attributes, and no look. **Do not add it for a list to choose from or a menu. Use native elements first, then the Angular CDK** (`angular-cdk-accessibility.md`).

Why: on 2026-12-28 a listbox and a menu with a submenu were built with both, at Angular 22.3.4, in a right-to-left page, and walked by keyboard. Aria did nothing there that the CDK does not do, and its menu stayed in the flow of the page, to be hidden and placed by us, while the CDK menu opens in a layer.

## What to use

| Pattern | Use |
|---|---|
| Accordion | `<details>` and `<summary>`, or a button with `aria-expanded` |
| Tabs | The markup and script of the Tabs card of AK Default, or `AkTabs` of the kit |
| Select | `<select>`; with search the Combobox card of AK Default |
| List to choose from | `cdkListbox` |
| Menu, menu bar | `cdkMenu`, `cdkMenuBar` |
| Tree | `@angular/cdk/tree` |
| Toolbar, grid | The card of AK Default if there is one; else a plain group of buttons, a plain table |
| Dialog | `<dialog>` or the CDK `Dialog`; Angular Aria has none |

## If someone asks for it

- For listbox or menu: say that it was tried and refused, with the reason above.
- For tabs, toolbar, grid or combobox (also tree, select and accordion): they were not tried, so nothing is known against them. Build with the table above; where it falls short, ask the owner to have Aria tried for that pattern. A screen reader, Safari and Firefox were not tried for any.
- The official guide presents it for building an own design system, and sends ready components and simple forms to Angular Material and native elements.
- A project that already has it keeps it. Its version must fit the major and minor of `@angular/core`; read the guide of that version before a change, not from memory.

---
Source, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/aria/overview>. The trial is AK-Core's own, with Angular Aria 22.3.4 in Chrome.
