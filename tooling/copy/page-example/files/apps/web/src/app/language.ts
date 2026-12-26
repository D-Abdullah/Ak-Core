/**
 * The language of a routed page: it sets the direction and the title of the document and remembers the choice
 * under the same key as the first page of the skeleton, so that both show the same language. It holds no texts.
 */
import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { Recorder } from './recorder';
import type { Language } from './texts';

const LANGUAGE_KEY = 'language';

/** The chosen language, one for the whole page. */
@Injectable({ providedIn: 'root' })
export class PageLanguage {
  private readonly document = inject(DOCUMENT);
  private readonly recorder = inject(Recorder);
  /** Arabic until the stored choice is read, which only a browser can do. */
  readonly language = signal<Language>('ar');

  /** Writes language, direction and title to the document. */
  show(title: string): void {
    const language = this.language();
    this.document.documentElement.lang = language;
    this.document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    this.document.title = title;
  }

  /** Takes the stored choice. A browser may refuse storage; then the page starts as for a first visit. */
  restore(): void {
    try {
      if (localStorage.getItem(LANGUAGE_KEY) === 'en') this.language.set('en');
    } catch (error) {
      this.recorder.report({ code: 'CLIENT_STORAGE', error });
    }
  }

  /** Changes the language and remembers it; with refused storage the choice holds for this visit only. */
  use(language: Language): void {
    this.language.set(language);
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      this.recorder.report({ code: 'CLIENT_STORAGE', error });
    }
  }
}
