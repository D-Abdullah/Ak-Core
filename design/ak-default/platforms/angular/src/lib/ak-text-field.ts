import { ChangeDetectionStrategy, Component, ElementRef, computed, forwardRef, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { akId } from './ids';
import { akText } from './locale';

/**
 * Text field with a visible label, optional hint and an error that says how to fix it (ui-ux-form).
 * Validate on blur and on submit; the parent sets `error` — this component only wires ARIA.
 */
@Component({
  selector: 'ak-text-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AkTextField), multi: true }],
  template: `
    <div class="ak-field">
      <label class="ak-field__label label" [attr.for]="inputId">{{ label() }}@if (optional()) { <span class="ak-field__optional">{{ optionalText() }}</span>}</label>
      <div class="ak-control" [attr.data-invalid]="error() ? '' : null" [attr.data-disabled]="disabled() ? '' : null">
        <input #control [id]="inputId" [type]="type()" [attr.autocomplete]="autocomplete()" [attr.inputmode]="inputmode()"
               [attr.dir]="ltr() ? 'ltr' : null" [value]="value()" [disabled]="disabled()" [readOnly]="readonly()"
               [attr.aria-invalid]="error() ? 'true' : null" [attr.aria-describedby]="describedBy()"
               (input)="onInput($event)" (blur)="onTouched()" />
      </div>
      @if (hint()) { <p class="ak-field__hint caption" [id]="hintId">{{ hint() }}</p> }
      @if (error()) { <p class="ak-field__error caption" [id]="errorId"><svg class="ak-icon" aria-hidden="true" focusable="false"><use href="#ak-icon-alert-octagon" /></svg>{{ error() }}</p> }
    </div>`,
})
export class AkTextField implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly type = input<'text' | 'email' | 'tel' | 'number' | 'password' | 'search' | 'url'>('text');
  readonly autocomplete = input<string | null>(null);
  readonly inputmode = input<string | null>(null);
  readonly optional = input(false);
  /** Default follows LOCALE_ID (Arabic or English); pass it for any other language. */
  readonly optionalText = input(akText('(optional)', '(اختياري)'));
  readonly readonly = input(false);
  /** Phones, emails, codes and ids stay LTR inside Arabic (DS-29). */
  readonly ltr = input(false);

  protected readonly inputId = akId('field');
  protected readonly hintId = `${this.inputId}-hint`;
  protected readonly errorId = `${this.inputId}-error`;
  protected readonly value = signal('');
  private readonly control = viewChild<ElementRef<HTMLInputElement>>('control');
  protected readonly disabled = signal(false);
  protected readonly describedBy = computed(() => [this.hint() ? this.hintId : '', this.error() ? this.errorId : ''].filter(Boolean).join(' ') || null);

  private onChange: (v: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onInput(e: Event): void { const v = (e.target as HTMLInputElement).value; this.value.set(v); this.onChange(v); }
  /** Also writes the native value: when the form refuses a change, the signal is back at its last rendered value and the binding does not run (1.0.1, P3-22). */
  writeValue(v: string | null): void { const s = v ?? ''; this.value.set(s); const el = this.control()?.nativeElement; if (el && el.value !== s) el.value = s; }
  registerOnChange(fn: (v: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.disabled.set(d); }
}
