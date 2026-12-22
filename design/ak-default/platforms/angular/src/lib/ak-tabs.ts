import { ChangeDetectionStrategy, Component, ElementRef, computed, contentChildren, effect, input, model, signal, viewChildren } from '@angular/core';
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
  /** State, owned by the parent `ak-tabs`: read it, and select a tab with `[(selected)]` there. A value set here is put back (1.0.1, P3-05). */
  readonly active = model(false);
}

/**
 * Tabs with the APG manual-activation keyboard model: arrows move focus (mirrored in RTL), Home/End jump,
 * Enter/Space activate. One tab stop: the selected tab, or the focused tab while focus is in the list. Tabs live in the URL in products (ui-ux-tabs).
 */
@Component({
  selector: 'ak-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ak-tabs__list" role="tablist" [attr.aria-label]="label()" (keydown)="onKey($event)" (focusout)="focused.set(null)">
      @for (t of tabs(); track t.panelId; let i = $index) {
        <button #tabBtn type="button" class="ak-tab" role="tab" [id]="t.tabId" [attr.aria-controls]="t.panelId"
                [attr.aria-selected]="i === current()" [tabIndex]="i === stop() ? 0 : -1" (focus)="focused.set(t)" (click)="selected.set(i)">
          {{ t.label() }}@if (t.badge()) { <span class="ak-badge caption">{{ t.badge() }}</span> }
        </button>
      }
    </div>
    <ng-content />`,
})
export class AkTabs {
  readonly label = input.required<string>();
  /** Index of the selected tab. While there are no tabs the value waits; with tabs, an index that no tab has is corrected and emitted (R2-P3-05). */
  readonly selected = model(0);
  protected readonly tabs = contentChildren(AkTab);
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');
  /** `selected` clamped to the current tabs, so exactly one tab is selected whenever tabs exist (K-03). */
  protected readonly current = computed(() => {
    const n = this.tabs().length; const s = this.selected();
    return n === 0 ? -1 : Math.min(Math.max(Number.isInteger(s) ? s : 0, 0), n - 1);
  });
  /** The tab that holds the focus. The tab stop follows it, so Tab and Shift+Tab leave the list after an arrow key moved the focus (1.0.1, P3-04). */
  protected readonly focused = signal<AkTab | null>(null);
  protected readonly stop = computed(() => { const f = this.focused(); const i = f ? this.tabs().indexOf(f) : -1; return i < 0 ? this.current() : i; });
  /** The tab list's own computed direction, read at keydown: works for a dir="rtl" section in an LTR page and with CDK [dir] (round 9, T-27). */
  private rtl(list: EventTarget | null): boolean { return list instanceof Element && getComputedStyle(list).direction === 'rtl'; }

  constructor() {
    effect(() => { const s = this.current(); if (s >= 0 && s !== this.selected()) this.selected.set(s); });
    // also reads each active(), so a value bound to a panel from outside is put back and one panel shows (P3-05)
    effect(() => { const s = this.current(); this.tabs().forEach((t, i) => { if (t.active() !== (i === s)) t.active.set(i === s); }); });
  }

  protected onKey(e: KeyboardEvent): void {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // browser and system shortcuts, for example Alt+ArrowLeft = back (R2-P3-10)
    // the key press target, not document.activeElement: inside a shadow root that is the shadow host (P3-12)
    const btns = this.buttons(); const i = btns.findIndex((b) => b.nativeElement === e.target); if (i < 0) return;
    const next = this.rtl(e.currentTarget) ? -1 : 1; let j = i;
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
