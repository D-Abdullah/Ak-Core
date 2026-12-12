import { Injectable, inject } from '@angular/core';

/**
 * Unique ids for label/description wiring (aria-describedby, label[for]).
 * The counter lives in a root service, so it starts at 1 for each application instance: a server render and the hydrating
 * client create components in the same order and get the same ids (a module-level counter kept counting across server
 * requests and broke hydration; round 1, D-10, DT-16).
 */
@Injectable({ providedIn: 'root' })
export class AkIds {
  private seq = 0;
  next(prefix: string): string { return `ak-${prefix}-${++this.seq}`; }
}

/** Call in an injection context (field initializer or constructor): `protected readonly inputId = akId('field');` */
export const akId = (prefix: string): string => inject(AkIds).next(prefix);
