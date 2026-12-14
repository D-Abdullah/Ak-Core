import { ChangeDetectionStrategy, Component, ElementRef, computed, contentChildren, effect, inject, input, model, viewChildren } from '@angular/core';
import { akId } from './ids';

/** One tab panel: `<ng-template akTab label="Payments">…</ng-template>` is avoided on purpose; panels stay in the DOM order authors write. */
@Component({
  selector: 'ak-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ak-tabs__panel', role: 'tabpanel', tabindex: '0', '[id]': 'panelId', '[attr.aria-labelledby]': 'tabId', '[hidden]': '!active()' },
  template: `<ng-content />`,
})
export class AkTab {
  readonly label = input.required<string>();
  readonly badge = input<string | null>(null);
  readonly panelId = akId('tabpanel');
  readonly tabId = `${this.panelId}-tab`;
  readonly active = model(false);
}

/**
 * Tabs with the APG manual-activation keyboard model: arrows move focus (mirrored in RTL), Home/End jump,
 * Enter/Space activate. The active tab is the only tab stop. Tabs live in the URL in products (ui-ux-tabs).
 */
@Component({
  selector: 'ak-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ak-tabs__list" role="tablist" [attr.aria-label]="label()" (keydown)="onKey($event)">
      @for (t of tabs(); track t.panelId; let i = $index) {
        <button #tabBtn type="button" class="ak-tab" role="tab" [id]="t.tabId" [attr.aria-controls]="t.panelId"
                [attr.aria-selected]="i === current()" [tabIndex]="i === current() ? 0 : -1" (click)="selected.set(i)">
          {{ t.label() }}@if (t.badge()) { <span class="ak-badge caption">{{ t.badge() }}</span> }
        </button>
      }
    </div>
    <ng-content />`,
})
export class AkTabs {
  readonly label = input.required<string>();
  readonly selected = model(0);
  protected readonly tabs = contentChildren(AkTab);
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** `selected` clamped to the current tabs, so exactly one tab is selected and is the tab stop whenever tabs exist (K-03). */
  protected readonly current = computed(() => {
    const n = this.tabs().length; const s = this.selected();
    return n === 0 ? -1 : Math.min(Math.max(Number.isInteger(s) ? s : 0, 0), n - 1);
  });
  /** The tab list's own computed direction, read at keydown: works for a dir="rtl" section in an LTR page and with CDK [dir] (round 9, T-27). */
  private rtl(): boolean { return getComputedStyle(this.host.nativeElement).direction === 'rtl'; }

  constructor() {
    effect(() => { const s = this.current(); this.tabs().forEach((t, i) => t.active.set(i === s)); });
  }

  protected onKey(e: KeyboardEvent): void {
    const btns = this.buttons(); const i = btns.findIndex((b) => b.nativeElement === document.activeElement); if (i < 0) return;
    const next = this.rtl() ? -1 : 1; let j = i;
    switch (e.key) {
      case 'ArrowRight': j = (i + next + btns.length) % btns.length; break;
      case 'ArrowLeft': j = (i - next + btns.length) % btns.length; break;
      case 'Home': j = 0; break;
      case 'End': j = btns.length - 1; break;
      case 'Enter': case ' ': this.selected.set(i); e.preventDefault(); return;
      default: return;
    }
    e.preventDefault(); btns[j]?.nativeElement.focus();
  }
}
