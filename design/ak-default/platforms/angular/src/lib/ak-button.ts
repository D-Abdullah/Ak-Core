import { DestroyRef, Directive, ElementRef, afterNextRender, booleanAttribute, inject, input, isDevMode, output } from '@angular/core';

export type AkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'link';
export type AkButtonSize = 'sm' | 'md' | 'lg';

/**
 * `<button akButton variant="primary">Save changes</button>`
 * Label = verb + noun (glossary rule 1). Busy keeps the label and full contrast; it sets aria-busy and ignores repeat clicks:
 * a capture listener on the host stops the click before every Angular (click) binding, host listener and other bubble-phase listener
 * on the same element or above it. It cannot stop a capture-phase listener on an ancestor, or one added to the host before this
 * directive was created: do not submit from such a listener, and keep the request itself idempotent (1.0.1, P3-13).
 * `<a akButton href="…">` (or routerLink) is for navigation only and keeps link semantics: Enter follows it, Space does not. An
 * action is always a `<button>`; an anchor without href cannot be reached by keyboard, and development mode warns about it (P3-03).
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
  },
})
export class AkButton {
  readonly variant = input<AkButtonVariant>('secondary');
  readonly size = input<AkButtonSize>('md');
  readonly full = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emits on activation; never while busy. A (click) binding on the same element is blocked while busy too (round 1, D-10, P3-02). */
  readonly pressed = output<Event>();

  constructor() {
    const host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
    // Capture listeners on the target run before its non-capture (click) bindings (DOM: at-target capture first), so busy blocks every binding.
    const guard = (event: Event): void => {
      if (this.busy()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
      this.pressed.emit(event);
    };
    host.addEventListener('click', guard, { capture: true });
    inject(DestroyRef).onDestroy(() => host.removeEventListener('click', guard, { capture: true }));
    if (isDevMode()) afterNextRender(() => {
      if (host.tagName === 'A' && !host.hasAttribute('href')) console.warn('AK Default: <a akButton> without href cannot be reached or activated by keyboard. Use <button akButton> for an action, or add href / routerLink for navigation.', host);
    });
  }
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
