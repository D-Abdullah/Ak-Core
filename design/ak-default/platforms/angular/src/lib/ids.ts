import { APP_ID, Injectable, PLATFORM_ID, inject } from '@angular/core';

/**
 * Unique ids for label/description wiring (aria-describedby, label[for]).
 * The counter lives in a root service, so it starts at 1 for each application instance and each server request (DT-16).
 * A server render uses its own range, `aks-<APP_ID>-` (`aks-ng-field-1`). With incremental hydration a server-rendered block can wait while
 * the client creates new controls, so equal ranges would meet. A client id always starts with `ak-`, so no APP_ID gives a client the
 * range of a server (R3 P3-03). Every id in the kit is a binding: hydration writes the client id to the control and
 * to its label and descriptions together. Do not store or select a generated id (1.0.1, R2-P3-01).
 * Several applications in one document: give each its own APP_ID, as Angular requires for that case. The id then carries it
 * (`ak-app-b-field-1`), like the CDK ids; with the default APP_ID ('ng') ids stay `ak-field-1` (1.0.1, P3-10).
 */
@Injectable({ providedIn: 'root' })
export class AkIds {
  private seq = 0;
  private readonly appId = inject(APP_ID);
  private readonly range = inject(PLATFORM_ID) === 'server' ? `aks-${this.appId}-` : this.appId === 'ng' ? 'ak-' : `ak-${this.appId}-`;
  next(prefix: string): string { return `${this.range}${prefix}-${++this.seq}`; }
}

/** Call in an injection context (field initializer or constructor): `protected readonly inputId = akId('field');` */
export const akId = (prefix: string): string => inject(AkIds).next(prefix);
