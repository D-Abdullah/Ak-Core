import { ChangeDetectionStrategy, Component, ElementRef, forwardRef, input, model, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { akId } from './ids';

/** Checkbox: the whole label is the target (≥ 24 px, WCAG 2.5.8). Use for choices applied on submit. */
@Component({
  selector: 'ak-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AkCheckbox), multi: true }],
  template: `
    <label class="ak-check body-md">
      <input #box type="checkbox" [checked]="checked()" [indeterminate]="indeterminate()" [disabled]="disabled()" [attr.aria-labelledby]="labelId" [attr.aria-describedby]="hint() ? hintId : null"
             [attr.aria-invalid]="invalid() ? 'true' : null" (change)="toggle($event)" (blur)="onTouched()" />
      <span class="ak-check__text"><span [id]="labelId">{{ label() }}</span>@if (hint()) {<span class="ak-check__hint caption" [id]="hintId">{{ hint() }}</span>}</span>
    </label>`,
})
export class AkCheckbox implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly hint = input('');
  /** Mixed state. As in the browser, activating the checkbox clears it; `[(indeterminate)]` or `(indeterminateChange)` tells the parent (1.0.1, P3-14). */
  readonly indeterminate = model(false);
  readonly invalid = input(false);
  // The name comes from the label text only and the hint is the description (round 2, D-10, Codex P3-01: the hint is no longer aria-hidden)
  protected readonly labelId = akId('check-label');
  protected readonly hintId = akId('check-hint');
  protected readonly checked = signal(false);
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');
  protected readonly disabled = signal(false);
  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};
  protected toggle(e: Event): void { const v = (e.target as HTMLInputElement).checked; this.indeterminate.set(false); this.checked.set(v); this.onChange(v); }
  /** Also writes the native state: when the form refuses a change, the signal is back at its last rendered value and the binding does not run (1.0.1, P3-22). */
  writeValue(v: boolean | null): void { this.checked.set(!!v); const el = this.box()?.nativeElement; if (el) el.checked = !!v; }
  registerOnChange(fn: (v: boolean) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.disabled.set(d); }
}

/**
 * Switch: takes effect immediately (no Save button). The label says what happens and where;
 * the hint names the place it acts on (ui-ux-form toggles). `aria-disabled` beside the native state: component CSS from before 1.0.1 needs it for the disabled colours (R3-PLAT-N1).
 */
@Component({
  selector: 'ak-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AkSwitch), multi: true }],
  template: `
    <button type="button" class="ak-switch body-md" role="switch" [attr.aria-checked]="on()" [disabled]="disabled()" [attr.aria-disabled]="disabled() ? 'true' : null" [attr.aria-labelledby]="labelId" [attr.aria-describedby]="hint() ? hintId : null" (click)="flip()" (blur)="onTouched()">
      <span class="ak-switch__track"><span class="ak-switch__thumb"></span></span>
      <span class="ak-check__text"><span [id]="labelId">{{ label() }}</span>@if (hint()) {<span class="ak-check__hint caption" [id]="hintId">{{ hint() }}</span>}</span>
    </button>`,
})
export class AkSwitch implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly hint = input('');
  protected readonly labelId = akId('switch-label');
  protected readonly hintId = akId('switch-hint');
  protected readonly on = signal(false);
  protected readonly disabled = signal(false);
  private onChange: (v: boolean) => void = () => {};
  protected onTouched: () => void = () => {};
  protected flip(): void { const v = !this.on(); this.on.set(v); this.onChange(v); }
  writeValue(v: boolean | null): void { this.on.set(!!v); }
  registerOnChange(fn: (v: boolean) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.disabled.set(d); }
}
