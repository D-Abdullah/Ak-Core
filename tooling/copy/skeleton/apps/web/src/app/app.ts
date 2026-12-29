/**
 * The one page: send a check, watch it until the worker has finished it, switch between Arabic and English.
 * It holds no rule of its own: the API decides what is valid.
 */
import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import type { Ping } from '@app/contracts-ping';
import { PING_LABEL_MAX } from '@app/contracts-ping';
import { ApiError, createPing, listPings, onCall } from './api';
import { Recorder } from './recorder';
import { errorMessage, LANGUAGE_NAMES, TEXTS } from './texts';
import type { Language } from './texts';

/** Wait between two looks at a check that is not finished. */
const POLL_MS = 1000;
/** Wait before a failed read of the list is tried again. */
const RETRY_MS = 3000;
/** Where the chosen language is remembered. */
const LANGUAGE_KEY = 'language';

/** The root component: the form, the list and the language switch. */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly recorder = inject(Recorder);
  private readonly meta = inject(Meta);
  private readonly labelField = viewChild.required<ElementRef<HTMLInputElement>>('labelField');
  private timer?: ReturnType<typeof setTimeout>;
  /** Number of the newest read of the list. An answer to an older one is thrown away. */
  private reads = 0;

  readonly maxLength = PING_LABEL_MAX;
  /** The ID of an error that broke something in the page. */
  readonly crashId = this.recorder.crashId;
  readonly languageNames = LANGUAGE_NAMES;
  readonly language = signal<Language>('ar');
  readonly texts = computed(() => TEXTS[this.language()]);
  /** Starts with what was typed into the server's page before Angular ran: the first binding would empty the field. */
  readonly draft = signal(this.document.querySelector<HTMLInputElement>('#label')?.value ?? '');
  readonly sending = signal(false);
  /** Undefined until the first answer. */
  readonly pings = signal<Ping[] | undefined>(undefined);
  /** The focus was in the field when the name was refused: nothing moves, so a live region has to say it. */
  readonly sayRefusal = signal(false);
  /** Why the last send was refused or failed. */
  private readonly sendError = signal<ApiError | undefined>(undefined);
  /** Why the list cannot be read. */
  private readonly readError = signal<ApiError | undefined>(undefined);
  /** A refused name belongs to its field, not to the message above the list. */
  readonly refusedName = computed(() => {
    const error = this.sendError();
    return error?.code === 'REQUEST_INVALID' ? error : undefined;
  });
  /** Every other failure. */
  readonly failure = computed(() => (this.refusedName() ? undefined : this.sendError()) ?? this.readError());
  readonly message = computed(() => errorMessage(this.language(), this.failure()?.code ?? ''));

  constructor() {
    effect(() => {
      const language = this.language();
      this.document.documentElement.lang = language;
      this.document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      this.document.title = TEXTS[language].appName;
      this.meta.updateTag({ name: 'description', content: TEXTS[language].description });
    });
    // Browser only: the build renders the page without data and without storage.
    afterNextRender(() => {
      this.recorder.start();
      onCall((...call) => this.recorder.call(...call));
      if (remembered(this.recorder) === 'en') this.language.set('en');
      void this.refresh();
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  use(language: Language): void {
    this.language.set(language);
    remember(language, this.recorder);
  }

  async send(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending()) return;
    this.sending.set(true);
    this.sendError.set(undefined);
    this.sayRefusal.set(false);
    const sent = this.draft();
    try {
      await createPing(sent);
      // The field stays writable while the check is sent: keep what was typed in the meantime.
      if (this.draft() === sent) this.draft.set('');
      await this.refresh();
    } catch (error) {
      this.sendError.set(apiError(error));
      this.recorder.report({ code: 'CLIENT_FORM_FAILED', component: 'TextField', traceId: this.sendError()?.traceId }, true);
      if (this.refusedName()) {
        const field = this.labelField().nativeElement;
        const inField = this.document.activeElement === field;
        // After a render, when the field carries its message: back to it, so that both are read out together.
        afterNextRender(() => (inField ? this.sayRefusal.set(true) : field.focus()), { injector: this.injector });
      }
    } finally {
      this.sending.set(false);
    }
  }

  /** Reads the list, and reads it again while a check waits or after a failure. */
  private async refresh(): Promise<void> {
    clearTimeout(this.timer);
    const read = ++this.reads;
    let items: Ping[] | undefined;
    let failure: ApiError | undefined;
    try {
      items = (await listPings()).items;
    } catch (error) {
      failure = apiError(error);
    }
    // A newer read has started meanwhile. Its answer counts, and this one may be out of date.
    if (read !== this.reads) return;

    if (items) {
      this.pings.set(items);
      this.readError.set(undefined);
    } else if (this.readError()?.code !== failure?.code) {
      // The same failure again says nothing new, and a new trace ID would make a screen reader repeat it.
      this.readError.set(failure);
      this.recorder.report({ code: 'CLIENT_API_FAILED', traceId: failure?.traceId, method: 'GET', path: 'pings' }, true);
    }
    const waiting = this.pings()?.some((ping) => ping.status === 'pending');
    if (failure || waiting) this.timer = setTimeout(() => void this.refresh(), failure ? RETRY_MS : POLL_MS);
  }
}

/** A failed call, as the API module reports it. Anything else is a fault of the page and is thrown on. */
function apiError(error: unknown): ApiError {
  if (!(error instanceof ApiError)) throw error;
  return error;
}

/** The stored language. A browser may refuse storage; then the page starts as for a first visit. */
function remembered(recorder: Recorder): string | null {
  try {
    return localStorage.getItem(LANGUAGE_KEY);
  } catch (error) {
    recorder.report({ code: 'CLIENT_STORAGE', error });
    return null;
  }
}

function remember(language: Language, recorder: Recorder): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    recorder.report({ code: 'CLIENT_STORAGE', error });
    // Storage is refused or full: the choice holds for this visit only.
  }
}
