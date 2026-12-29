# Angular Aria 22.3.4, trial of 2026-12-28

`pnpm --filter @app/web add @angular/aria@22.3.4 @angular/cdk@22.3.4 --save-exact` in a throwaway copy of the skeleton
(Angular 22.3.4, `<html lang="ar" dir="rtl">`). One component with an Aria listbox and menu with a submenu, and the same
with the CDK. `pnpm build`, then a keyboard walk with Playwright 1.66.1 in Chrome.

| Step | Aria | CDK |
|---|---|---|
| Arrow keys, `Home`, `End` in the listbox | work; the selection follows the focus | work; `Space` selects |
| `Enter` on the menu button | first item has the focus | first item has the focus |
| `ArrowLeft` on the item with a submenu (right-to-left) | opens it | opens it |
| `ArrowRight` | back to the parent item | back to the parent item |
| `Escape` | back to the button | back to the button |

The only console errors were two files that the served folder does not have (404).

Two differences: the Aria menu stays in the flow of the page, so it has to be hidden and placed by us, while the CDK menu
opens in a layer; and focusing the CDK listbox from a script put the focus on the second option (cause not looked for).

Verdict: refused for these two patterns. It does nothing here that the CDK, which `ak-angular` uses, does not do.
Not tried: tabs, toolbar, grid, tree, combobox, select, accordion; a screen reader; Safari and Firefox. A later task that
needs one of those patterns should try it then.

For T19: keep the CDK for listbox and menu.

Guide read: <https://github.com/angular/angular/blob/main/adev/src/content/guide/aria/overview.md> (2026-12-28).
