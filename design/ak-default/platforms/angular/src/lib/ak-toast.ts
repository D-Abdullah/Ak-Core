import { ChangeDetectionStrategy, Component, effect, inject, Injectable, input, signal } from '@angular/core';
import { AkButton, AkIconButton } from './ak-button';

export type AkToastTone = 'success' | 'info' | 'warning' | 'danger';
export interface AkToast { id: number; tone: AkToastTone; text: string; action?: { label: string; run: () => void }; timeoutMs: number }

/**
 * Toasts (ui-ux-passive): never take focus; polite live region (assertive only for danger);
 * self-dismiss after ≥ 10 s, paused on hover/focus; errors never self-dismiss.
 */
@Injectable({ providedIn: 'root' })
export class AkToasts {
  readonly items = signal<AkToast[]>([]);
  private seq = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(tone: AkToastTone, text: string, action?: AkToast['action'], timeoutMs = 10_000): number {
    const id = ++this.seq; const t: AkToast = { id, tone, text, action, timeoutMs: Number.isFinite(timeoutMs) ? Math.min(Math.max(timeoutMs, 10_000), 2_147_483_647) : 10_000 }; // non-finite → 10 s; capped at the setTimeout maximum (D-10 round-5 review fixes, Codex P3-01)
    this.items.update((l) => [...l, t]); if (tone !== 'danger') this.resume(t);
    return id;
  }
  dismiss(id: number): void { this.pause(id); this.items.update((l) => l.filter((t) => t.id !== id)); }
  pause(id: number): void { const h = this.timers.get(id); if (h) { clearTimeout(h); this.timers.delete(id); } }
  resume(t: AkToast): void { if (t.tone === 'danger') return; this.pause(t.id); this.timers.set(t.id, setTimeout(() => this.dismiss(t.id), t.timeoutMs)); }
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
          <div class="ak-toast" [attr.data-tone]="t.tone" (mouseenter)="hold(t, 'hover', true)" (mouseleave)="hold(t, 'hover', false)" (focusin)="hold(t, 'focus', true)" (focusout)="hold(t, 'focus', false)">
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
          <div class="ak-toast" data-tone="danger">
            <div class="ak-toast__body body-sm"><p>{{ t.text }}</p></div>
            <div class="ak-toast__actions"><button akIconButton size="sm" [label]="closeLabel()" type="button" (click)="close(t.id)"><svg class="ak-icon" aria-hidden="true" focusable="false"><use href="#ak-icon-close" /></svg></button></div>
          </div>
        }
      }
    </div>`,
})
export class AkToastRegion {
  readonly label = input('Notifications');
  readonly closeLabel = input('Dismiss notification');
  private readonly held = new Map<number, Set<'hover' | 'focus'>>();
  /** Pause while the pointer OR keyboard focus is inside; resume only when both have left (round 8, T-26). */
  protected hold(t: AkToast, why: 'hover' | 'focus', on: boolean): void {
    const s = this.held.get(t.id) ?? new Set<'hover' | 'focus'>(); if (on) s.add(why); else s.delete(why);
    if (s.size) { this.held.set(t.id, s); this.toasts.pause(t.id); } else { this.held.delete(t.id); this.toasts.resume(t); }
  }
  /** Dismiss from this region: the hold state goes with the toast (1.0.0 content round 2, Codex P3-01). */
  protected close(id: number): void { this.held.delete(id); this.toasts.dismiss(id); }
  protected readonly toasts = inject(AkToasts);
  constructor() {
    // a toast dismissed elsewhere (service call, timer) while hovered or focused leaves no hold state behind (Codex P3-01)
    effect(() => { const live = new Set(this.toasts.items().map((t) => t.id)); for (const id of [...this.held.keys()]) if (!live.has(id)) this.held.delete(id); });
  }
}
