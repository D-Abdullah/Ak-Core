import { DestroyRef, Directive, ElementRef, afterNextRender, booleanAttribute, effect, inject, input, isDevMode, output } from '@angular/core';

export type AkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'link';
export type AkButtonSize = 'sm' | 'md' | 'lg';

/**
 * `<button akButton variant="primary">Save changes</button>`
 * Label = verb + noun (glossary rule 1). Busy keeps the label and full contrast; it sets aria-busy and ignores repeat clicks:
 * a capture listener on the host stops the click before every Angular (click) binding, host listener and other bubble-phase listener
 * on the same element or above it. It cannot stop a capture-phase listener on an ancestor, or one added to the host before this
 * directive was created: do not submit from such a listener, and keep the request itself idempotent (1.0.1, P3-13).
 * Clicks made before hydration are replayed by Angular: `pressed` gets them, and a button that is busy when it hydrates drops them.
 * Two early clicks are replayed one after the other without a render between them, so `busy` cannot stop the second (R2-P3-02).
 * `<a akButton href="…">` (or routerLink) is for navigation and keeps link semantics: Enter follows it, Space does not. Use a
 * `<button>` for an action. While an anchor has no href it works as a button: role="button", a tab stop, Enter and Space; development
 * mode warns. A role or tabindex that you set yourself is kept; with your own tabindex the keys are yours too. `aria-disabled="true"`
 * switches such an anchor off: no tab stop and no activation (R2-DS102B-12).
 * Prefer `disabled` only while submitting; otherwise keep the button enabled and show what is missing (ui-ux-form).
 */
@Directive({
  selector: 'button[akButton], a[akButton]',
  host: {
    class: 'ak-btn',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size() === "md" ? null : size()',
    '[attr.data-full]': 'full() ? "" : null',
    '[attr.aria-busy]': 'busy() ? "true" : null',
    '(click)': 'replayed($event)', // an Angular listener, so that the replay of a click after hydration knows the host; native clicks go through the guard below
  },
})
export class AkButton {
  readonly variant = input<AkButtonVariant>('secondary');
  readonly size = input<AkButtonSize>('md');
  readonly full = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emits on activation; never while busy. A (click) binding on the same element is blocked while busy too (round 1, D-10, P3-02). */
  readonly pressed = output<Event>();
  private readonly guarded = new WeakSet<Event>();

  constructor() {
    const host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement; const destroyRef = inject(DestroyRef);
    // Capture listeners on the target run before its non-capture (click) bindings (DOM: at-target capture first), so busy blocks every binding.
    const guard = (event: Event): void => {
      this.guarded.add(event);
      if (this.busy() || (isAction(host) && isOff(host))) { event.preventDefault(); event.stopImmediatePropagation(); return; }
      this.pressed.emit(event);
    };
    host.addEventListener('click', guard, { capture: true });
    destroyRef.onDestroy(() => host.removeEventListener('click', guard, { capture: true }));
    // Angular finds the target of a replayed click through these attributes of its server render (22.3.2); without them a busy host gets none (R2-P3-02).
    effect(() => { if (this.busy()) { host.removeAttribute('jsaction'); host.removeAttribute('ngb'); } });
    if (host.tagName === 'A') afterNextRender(() => destroyRef.onDestroy(actionAnchor(host)));
  }

  /** A click from before hydration did not pass the guard. */
  protected replayed(event: Event): void { if (!this.guarded.has(event) && !this.busy()) this.pressed.emit(event); }
}

const isAction = (host: HTMLElement): boolean => host.tagName === 'A' && !host.hasAttribute('href');
const isOff = (host: HTMLElement): boolean => host.getAttribute('aria-disabled') === 'true';

/** Button semantics for an anchor for as long as it has no href, decided again when one of the attributes changes. Returns the clean-up. */
function actionAnchor(host: HTMLElement): () => void {
  const added = new Map<string, string>(); let warned = false;
  const sync = (): void => {
    const on = isAction(host) && !isOff(host);
    for (const [name, value] of [['role', 'button'], ['tabindex', '0']] as const) {
      if (added.has(name) && host.getAttribute(name) !== value) added.delete(name); // the host took the attribute over
      if (on && !host.hasAttribute(name)) { host.setAttribute(name, value); added.set(name, value); }
      else if (!on && added.delete(name)) host.removeAttribute(name);
    }
    if (on && !warned && isDevMode()) { warned = true; console.warn('AK Default: <a akButton> without href works as a button. Use <button akButton> for an action, or add href / routerLink for navigation. If you set tabindex yourself, handle Enter and Space too.', host); }
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.target !== host || e.defaultPrevented || !added.has('tabindex') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'Enter' && (e.key !== ' ' || host.getAttribute('role') === 'link')) return;
    e.preventDefault(); if (!e.repeat) host.click(); // through the guard, so busy holds
  };
  const observer = new MutationObserver(sync); observer.observe(host, { attributes: true, attributeFilter: ['href', 'role', 'tabindex', 'aria-disabled'] });
  host.addEventListener('keydown', onKey); sync();
  return () => { observer.disconnect(); host.removeEventListener('keydown', onKey); };
}

/** `<button akIconButton label="Close dialog">…icon…</button>` — the label is required and becomes aria-label. */
@Directive({
  selector: 'button[akIconButton]',
  host: { class: 'ak-iconbtn', '[attr.aria-label]': 'label()', '[attr.data-variant]': 'variant()', '[attr.data-size]': 'size() === "md" ? null : size()' },
})
export class AkIconButton {
  readonly label = input.required<string>();
  readonly variant = input<'ghost' | 'secondary' | 'primary'>('ghost');
  readonly size = input<AkButtonSize>('md');
}
