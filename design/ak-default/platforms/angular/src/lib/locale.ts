import { LOCALE_ID, inject } from '@angular/core';

/**
 * Default text of a kit string in the application's language: Arabic when LOCALE_ID is `ar` or `ar-*`, English otherwise.
 * Every such string is also an input, so the host can pass its own translation (1.0.1, P3-15). Call in an injection context.
 */
export const akText = (en: string, ar: string): string => (/^ar(?:[-_]|$)/i.test(inject(LOCALE_ID)) ? ar : en);
