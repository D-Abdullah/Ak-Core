import { Directive, booleanAttribute, input, output } from '@angular/core';

export type AkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'link';
export type AkButtonSize = 'sm' | 'md' | 'lg';

/**
 * `<button akButton variant="primary">Save changes</button>`
 * Label = verb + noun (glossary rule 1). Busy keeps the label and full contrast; it sets aria-busy and ignores repeat clicks.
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
    '(click)': 'onClick($event)',
  },
})
export class AkButton {
  readonly variant = input<AkButtonVariant>('secondary');
  readonly size = input<AkButtonSize>('md');
  readonly full = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });

  /** Bind (pressed) instead of (click): it never fires while busy. A plain (click) on the same element may run before this directive's listener. */
  readonly pressed = output<Event>();

  onClick(event: Event): void {
    if (this.busy()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    this.pressed.emit(event);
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
