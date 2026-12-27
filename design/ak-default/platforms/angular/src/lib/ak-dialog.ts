import { ChangeDetectionStrategy, Component, inject, Injectable } from '@angular/core';
import { Dialog, DialogRef, DIALOG_DATA } from '@angular/cdk/dialog';
import { AkButton } from './ak-button';
import { AkIds } from './ids';

export interface AkConfirmData {
  /** Set by AkDialogs.confirm(); the container's aria-labelledby/-describedby point at these. */
  ids: { title: string; body: string };
  /** A question that names the object: "Cancel request REQ-2026-004812?" — never "Are you sure?". */
  title: string;
  /** The consequence with numbers: what is lost, what is refunded. */
  consequence: string;
  /** Verb + noun for the destructive action: "Cancel request". */
  confirmLabel: string;
  /** Verb + noun for the safe action: "Keep request". */
  cancelLabel: string;
  destructive?: boolean;
}

/** Confirmation dialog (ui-ux-dialog): role=alertdialog, initial focus on the SAFE action, Escape closes, focus returns to the trigger (see AkDialogs.confirm). On a low screen the body scrolls, so it is a named tab stop (1.0.1). */
@Component({
  selector: 'ak-confirm-dialog',
  imports: [AkButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // role, aria-modal and the name live on the CDK container (one alertdialog). `open` gives the entrance motion that .ak-dialog writes for a native dialog.
  host: { class: 'ak-dialog ak-dialog--confirm', 'data-size': 'sm', open: '' },
  template: `
    <div class="ak-dialog__header"><h2 class="heading-md" [id]="titleId">{{ data.title }}</h2></div>
    <div class="ak-dialog__body body-md" tabindex="0" role="region" [attr.aria-labelledby]="titleId"><p [id]="bodyId">{{ data.consequence }}</p></div>
    <div class="ak-dialog__footer">
      <button akButton [variant]="data.destructive === false ? 'primary' : 'destructive'" type="button" (pressed)="ref.close(true)">{{ data.confirmLabel }}</button>
      <button akButton variant="secondary" cdkFocusInitial type="button" (pressed)="ref.close(false)">{{ data.cancelLabel }}</button>
    </div>`,
})
export class AkConfirmDialog {
  protected readonly data = inject<AkConfirmData>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
  protected readonly titleId = this.data.ids.title;
  protected readonly bodyId = this.data.ids.body;
}

@Injectable({ providedIn: 'root' })
export class AkDialogs {
  private readonly dialog = inject(Dialog);
  private readonly ids = inject(AkIds);
  /**
   * Resolves true only when the person chose the confirm action.
   * `trigger`: the element that gets the focus back on close. Pass it when the trigger may not hold the focus while the dialog opens
   * (Safari does not focus a button on click; a menu item or a programmatic call). Without it, focus goes back to the element that was
   * focused before the dialog opened. If that element is gone by then (its row was deleted), the caller moves the focus (1.0.1, P3-11).
   */
  confirm(input: Omit<AkConfirmData, 'ids'>, trigger?: HTMLElement): Promise<boolean> {
    const ids = { title: this.ids.next('dialog-title'), body: this.ids.next('dialog-body') };
    const data: AkConfirmData = { ...input, ids };
    const ref = this.dialog.open<boolean, AkConfirmData>(AkConfirmDialog, { data, role: 'alertdialog', ariaModal: true, ariaLabelledBy: ids.title, ariaDescribedBy: ids.body, autoFocus: '[cdkFocusInitial]', restoreFocus: trigger ?? true, backdropClass: 'ak-scrim', disableClose: false });
    return new Promise((resolve) => ref.closed.subscribe((v) => resolve(v === true)));
  }
}
