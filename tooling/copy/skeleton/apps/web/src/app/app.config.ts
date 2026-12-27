/** What the whole page needs from Angular. */
import { ErrorHandler } from '@angular/core';
import type { ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { Recorder } from './recorder';

/** The providers of the application, given to Angular when the page starts and when it is rendered. */
export const appConfig: ApplicationConfig = {
  // The recorder takes the errors of Angular and of the browser; it listens to the browser itself.
  providers: [{ provide: ErrorHandler, useExisting: Recorder }, provideClientHydration()],
};
