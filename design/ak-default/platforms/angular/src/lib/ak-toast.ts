import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, Injectable, input, PLATFORM_ID, signal, untracked } from '@angular/core';
import { AkButton, AkIconButton } from './ak-button';
import { akText } from './locale';

export type AkToastTone = 'success' | 'info' | 'warning' | 'danger';
export interface AkToast { id: number; tone: AkToastTone; text: string; action?: { label: string; run: () => void }; timeoutMs: number }
/** The largest `timeoutMs` (the setTimeout maximum). It means: no countdown, the toast stays until it is closed (R3 P3-04). */
const KEEP_MS = 2_147_483_647;
/** Sprite icon of each tone, as on the web: the tone is not carried by colour alone. */
const ICONS: Record<AkToastTone, string> = { success: 'check-circle', info: 'info', warning: 'alert-triangle', danger: 'alert-octagon' };

/**
 * Toasts (ui-ux-passive): never take focus; polite live region (assertive only for danger);
 * self-dismiss after ≥ 10 s, paused on hover/focus; errors never self-dismiss.
 * Mount one `ak-toast-region`. The countdown starts again in full when a region first shows the toast, once for each toast: a region that
 * is created again goes on with the time that is left (R3 P3-05). A toast that no region shows within its timeout is dropped as out of date;
 * an error, or a toast without a countdown, waits for a region (1.0.1, P3-08). No countdown runs in a server render (P3-09).
 * After a pause the countdown goes on with the time that was left, but at least 3 s (R2-P3-08).
 * An action other than in an error toast leaves with its toast. So offer it in a second, lasting place too (the row, a history page), or
 * pass `timeoutMs: 2_147_483_647`, which keeps the toast until it is closed (R2-P3-06, WCAG 2.2.1).
 */
@Injectable({ providedIn: 'root' })
export class AkToasts {
  readonly items = signal<AkToast[]>([]);
  private seq = 0;
  private readonly timers = new Map<number, { handle: ReturnType<typeof setTimeout>; end: number }>();
  /** Time left of the paused toasts. */
  private readonly left = new Map<number, number>();
  /** Toasts that a region has shown. */
  private readonly presented = new Set<number>();
  private off = inject(PLATFORM_ID) === 'server';
  constructor() { inject(DestroyRef).onDestroy(() => { this.off = true; this.timers.forEach((t) => clearTimeout(t.handle)); this.timers.clear(); }); }

  show(tone: AkToastTone, text: string, action?: AkToast['action'], timeoutMs = 10_000): number {
    const id = ++this.seq; const t: AkToast = { id, tone, text, action, timeoutMs: Number.isFinite(timeoutMs) ? Math.min(Math.max(timeoutMs, 10_000), KEEP_MS) : 10_000 }; // non-finite → 10 s; capped at the setTimeout maximum (D-10 round-5 review fixes, Codex P3-01)
    this.items.update((l) => [...l, t]); this.start(t, t.timeoutMs);
    return id;
  }
  dismiss(id: number): void { this.pause(id); this.left.delete(id); this.presented.delete(id); this.items.update((l) => l.filter((t) => t.id !== id)); }
  pause(id: number): void { const t = this.timers.get(id); if (t) { clearTimeout(t.handle); this.timers.delete(id); this.left.set(id, Math.max(t.end - performance.now(), 0)); } }
  /** Goes on with the time that was left, at least 3 s. No effect while the countdown runs or after the toast was dismissed. */
  resume(t: AkToast): void { if (!this.timers.has(t.id)) this.start(t, Math.max(this.left.get(t.id) ?? t.timeoutMs, 3_000)); }
  /** A region calls this for each toast it shows. The first call starts a running countdown again in full (a paused one stays paused, with the full time); later calls have no effect. */
  present(t: AkToast): void {
    if (this.presented.has(t.id) || !this.has(t.id)) return;
    this.presented.add(t.id); if (this.timers.has(t.id)) { this.pause(t.id); this.start(t, t.timeoutMs); } else if (this.left.has(t.id)) this.left.set(t.id, t.timeoutMs);
  }
  private has(id: number): boolean { return untracked(this.items).some((x) => x.id === id); }
  private start(t: AkToast, ms: number): void {
    if (t.tone === 'danger' || t.timeoutMs >= KEEP_MS || this.off || !this.has(t.id)) return;
    this.left.delete(t.id); this.timers.set(t.id, { handle: setTimeout(() => this.dismiss(t.id), ms), end: performance.now() + ms });
  }
}

@Component({
  selector: 'ak-toast-region',
  imports: [AkButton, AkIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ak-toast-region', role: 'region', '[attr.aria-label]': 'label()' },
  template: `
    <div aria-live="polite" aria-atomic="false">
      @for (t of toasts.items(); track t.id) {
        @if (t.tone !== 'danger') {
          <div class="ak-toast" [attr.data-tone]="t.tone" (mouseenter)="hold(t, 'hover', true)" (mouseleave)="hold(t, 'hover', false)" (focusin)="hold(t, 'focus', true)" (focusout)="hold(t, 'focus', false)" (keydown.escape)="escape(t.id, $event)">
            <svg class="ak-icon" aria-hidden="true" focusable="false"><use [attr.href]="iconOf(t.tone)" /></svg>
            <div class="ak-toast__body body-sm"><p>{{ t.text }}</p></div>
            <div class="ak-toast__actions">
              @if (t.action; as a) { <button akButton size="sm" variant="ghost" type="button" (click)="a.run(); close(t.id)">{{ a.label }}</button> }
              <button akIconButton size="sm" [label]="closeLabel()" type="button" (click)="close(t.id)"><svg class="ak-icon" aria-hidden="true" focusable="false"><use href="#ak-icon-close" /></svg></button>
            </div>
          </div>
        }
      }
    </div>
    <div aria-live="assertive">
      @for (t of toasts.items(); track t.id) {
        @if (t.tone === 'danger') {
          <div class="ak-toast" data-tone="danger" (keydown.escape)="escape(t.id, $event)">
            <svg class="ak-icon" aria-hidden="true" focusable="false"><use [attr.href]="iconOf(t.tone)" /></svg>
            <div class="ak-toast__body body-sm"><p>{{ t.text }}</p></div>
            <div class="ak-toast__actions">
              @if (t.action; as a) { <button akButton size="sm" variant="ghost" type="button" (click)="a.run(); close(t.id)">{{ a.label }}</button> }
              <button akIconButton size="sm" [label]="closeLabel()" type="button" (click)="close(t.id)"><svg class="ak-icon" aria-hidden="true" focusable="false"><use href="#ak-icon-close" /></svg></button>
            </div>
          </div>
        }
      }
    </div>`,
})
export class AkToastRegion {
  /** Both defaults follow LOCALE_ID (Arabic or English); pass them for any other language. */
  readonly label = input(akText('Notifications', 'الإشعارات'));
  readonly closeLabel = input(akText('Dismiss notification', 'إغلاق الإشعار'));
  protected iconOf(tone: AkToastTone): string { return `#ak-icon-${ICONS[tone]}`; }
  private readonly held = new Map<number, Set<'hover' | 'focus'>>();
  /** Pause while the pointer OR keyboard focus is inside; resume only when both have left (round 8, T-26). */
  protected hold(t: AkToast, why: 'hover' | 'focus', on: boolean): void {
    if (!this.toasts.items().some((x) => x.id === t.id)) return; // a late focusout of a dismissed toast
    const s = this.held.get(t.id) ?? new Set<'hover' | 'focus'>(); if (on) s.add(why); else s.delete(why);
    if (s.size) { this.held.set(t.id, s); this.toasts.pause(t.id); } else { this.held.delete(t.id); this.toasts.resume(t); }
  }
  /** Dismiss from this region: the hold state goes with the toast (1.0.0 content round 2, Codex P3-01). */
  protected close(id: number): void { this.held.delete(id); this.toasts.dismiss(id); }
  /** Escape closes the focused toast only, not a dialog behind it: a native <dialog> closes by the default action of the key (final review). */
  protected escape(id: number, e: Event): void { e.preventDefault(); e.stopPropagation(); this.close(id); }
  protected readonly toasts = inject(AkToasts);
  constructor() {
    // a toast dismissed elsewhere (service call, timer) while hovered or focused leaves no hold state behind (Codex P3-01)
    effect(() => {
      const items = this.toasts.items(); const live = new Set(items.map((t) => t.id));
      for (const id of [...this.held.keys()]) if (!live.has(id)) this.held.delete(id);
      for (const t of items) this.toasts.present(t);
    });
    // a region removed while a toast is hovered or focused gets no mouseleave or focusout: release its holds (P3-07)
    inject(DestroyRef).onDestroy(() => { for (const t of this.toasts.items()) if (this.held.has(t.id)) this.toasts.resume(t); this.held.clear(); });
  }
}
