import { APP_ID, Injectable, inject } from '@angular/core';

/**
 * Unique ids for label/description wiring (aria-describedby, label[for]).
 * The counter lives in a root service, so it starts at 1 for each application instance: a server render and the hydrating
 * client create components in the same order and get the same ids (a module-level counter kept counting across server
 * requests and broke hydration; round 1, D-10, DT-16).
 * Several applications in one document: give each its own APP_ID, as Angular requires for that case. The id then carries it
 * (`ak-app-b-field-1`), like the CDK ids; with the default APP_ID ('ng') ids stay `ak-field-1` (1.0.1, P3-10).
 */
@Injectable({ providedIn: 'root' })
export class AkIds {
  private seq = 0;
  private readonly appId = inject(APP_ID);
  next(prefix: string): string { return `ak-${this.appId === 'ng' ? '' : `${this.appId}-`}${prefix}-${++this.seq}`; }
}

/** Call in an injection context (field initializer or constructor): `protected readonly inputId = akId('field');` */
export const akId = (prefix: string): string => inject(AkIds).next(prefix);
