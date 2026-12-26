/**
 * Records what goes wrong in the page and sends it to our own log address. It is the only place that knows
 * about listeners, storage and sending, so that an error tool can be put behind it later. It needs no account.
 * What a line may hold is decided in @app/contracts-platform (client-log): never typed text, names, tokens or
 * numbers of people. Session recording does not exist here. It never throws into the page.
 */
import { isDevMode, Injectable, signal } from '@angular/core';
import type { ErrorHandler } from '@angular/core';
import { CLIENT_LOG_PATH, ClientQueue, newTraceId } from '@app/contracts-platform';
import type { ClientInfo, Report } from '@app/contracts-platform';

/** The routes of the page. An address that is not listed is recorded as `/other`: it could hold a name. */
const ROUTES = ['/'];
const QUEUE_KEY = 'client-log-queue';
/** Wait before waiting lines are sent, so that lines of one moment go together. */
const SEND_AFTER_MS = 2000;
/** Wait after a failed send. It doubles up to the longest one. */
const RETRY_MS = 5000;
const RETRY_MAX_MS = 300_000;
/** A call slower than this is recorded. */
const SLOW_MS = 3000;
/** An error this soon after a call is told as part of the trace of that call. */
const AFTER_CALL_MS = 10_000;
/** Time the page has to show something. */
const BLANK_AFTER_MS = 5000;
/** Limits of the Core Web Vitals above which a measure is called poor. */
const POOR = { LCP: 4000, CLS: 0.25, INP: 500 } as const;

type Detail = Partial<Omit<Report, 'code' | 'page' | 'online' | 'steps'>>;

/** The one instance per page that takes errors and slow moments and sends them to our log address. */
@Injectable({ providedIn: 'root' })
export class Recorder implements ErrorHandler {
  /** The ID of an error that the user should see, after something broke that no screen state explains. */
  readonly crashId = signal<string | undefined>(undefined);
  private queue?: ClientQueue;
  private steps: string[] = [];
  private lastCall?: { traceId: string; at: number };
  private timer?: ReturnType<typeof setTimeout>;
  private retryMs = RETRY_MS;

  /** Starts listening. Call it in the browser only, once. */
  start(): void {
    if (this.queue || typeof window === 'undefined') return;
    this.queue = new ClientQueue({
      info: clientInfo(),
      load: () => localStorage.getItem(QUEUE_KEY),
      save: (text) => localStorage.setItem(QUEUE_KEY, text),
      send: async (body) => {
        try {
          const response = await fetch(CLIENT_LOG_PATH, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body,
            keepalive: true,
            signal: AbortSignal.timeout(10_000),
          });
          return response.status;
        } catch {
          return 0;
        }
      },
      now: () => Date.now(),
    });
    this.listen();
    this.watchVitals();
    setTimeout(() => this.checkBlank(), BLANK_AFTER_MS);
    this.sendLater(SEND_AFTER_MS);
  }

  /**
   * Records one thing with the page, the connection and the last steps. `shown` says that the user sees its
   * trace ID, so that it is recorded even when the same thing went wrong a moment ago.
   */
  report(report: Detail & { code: Report['code'] }, shown = false): string | undefined {
    if (!this.queue) return undefined;
    const call = this.lastCall && Date.now() - this.lastCall.at < AFTER_CALL_MS ? this.lastCall.traceId : undefined;
    const line = this.queue.add({
      ...report,
      traceId: report.traceId ?? call ?? newTraceId(),
      page: ROUTES.includes(location.pathname) ? location.pathname : '/other',
      online: navigator.onLine,
      steps: [...this.steps],
    }, shown);
    if (!line) return undefined;
    // In production the console stays quiet.
    if (isDevMode()) console.warn('[recorded]', line.code, line.traceId, report.error ?? '');
    this.sendLater(SEND_AFTER_MS);
    return line.traceId;
  }

  /** Called by Angular for an error in a template, an effect or an event of the page. */
  handleError(error: unknown): void {
    // An error can come before the first render has started the recorder.
    this.start();
    this.crash('CLIENT_UNCAUGHT', error);
  }

  /** Called for every call of the API, whatever its outcome. `status` is 0 when no answer came. */
  call(method: 'GET' | 'POST', path: string, status: number, ms: number, traceId: string, usable: boolean): void {
    // A query holds search words; a path with a query would also be refused as a whole.
    path = path.split('?')[0]!;
    this.lastCall = { traceId, at: Date.now() };
    this.step(`api ${method} /${path} ${status}`);
    // A refused form is not a failed call: the form reports it itself.
    if (method === 'POST' && status === 400) return;
    const failed = !usable || status === 0 || status >= 400;
    // The page shows the ID of every failed change. Of failed reads it shows some and reports those itself.
    if (failed) this.report({ code: 'CLIENT_API_FAILED', traceId, method, path, status, ms }, method === 'POST');
    else if (ms > SLOW_MS) this.report({ code: 'CLIENT_API_SLOW', traceId, method, path, status, ms });
  }

  step(step: string): void {
    this.steps.push(step);
    if (this.steps.length > 10) this.steps.shift();
  }

  private crash(code: 'CLIENT_UNCAUGHT' | 'CLIENT_REJECTION', error: unknown): void {
    // A repeat is not recorded again, and the ID that is already shown stays.
    const id = this.report({ code, error });
    if (id) this.crashId.set(id);
    else if (isDevMode()) console.warn(error);
  }

  private listen(): void {
    window.addEventListener(
      'error',
      (event) => {
        const target = event.target;
        // A file that did not load sends the same event, without an error, from its element.
        if (target instanceof Element) return void this.report({ code: 'CLIENT_ASSET_FAILED', component: target.tagName });
        // A notice of the browser that nothing is wrong with: it measures the rest in the next frame.
        if (event.message.startsWith('ResizeObserver loop')) return event.preventDefault();
        if (!isDevMode()) event.preventDefault();
        // Without an error object there is nothing that broke in our code, so the user is not told.
        if (event.error == null) return void this.report({ code: 'CLIENT_UNCAUGHT' });
        this.crash('CLIENT_UNCAUGHT', event.error);
      },
      true,
    );
    window.addEventListener('unhandledrejection', (event) => {
      if (!isDevMode()) event.preventDefault();
      this.crash('CLIENT_REJECTION', event.reason);
    });
    // Only the kind of the thing that was used is kept: never its text, its value or its ID.
    const used = (kind: 'click' | 'submit') => (event: Event) => {
      const part = event.target instanceof Element ? event.target.closest('[data-ak-component]') : null;
      this.step(`${kind} ${part?.getAttribute('data-ak-component') ?? 'other'}`);
    };
    document.addEventListener('click', used('click'), true);
    document.addEventListener('submit', used('submit'), true);
    window.addEventListener('offline', () => this.step('offline'));
    window.addEventListener('online', () => {
      this.step('online');
      this.retryMs = RETRY_MS;
      this.sendLater(0);
    });
    document.addEventListener('visibilitychange', () => {
      this.step(document.visibilityState === 'hidden' ? 'hidden' : 'shown');
      if (document.visibilityState === 'hidden') void this.queue?.flush();
    });
    navigator.serviceWorker?.addEventListener('messageerror', () => this.report({ code: 'CLIENT_SERVICE_WORKER' }));
  }

  private checkBlank(): void {
    const root = document.querySelector('app-root');
    if (!root?.firstElementChild || !(root as HTMLElement).innerText.trim()) this.report({ code: 'CLIENT_BLANK_SCREEN' });
  }

  /** Largest paint, layout shift and slowest interaction; each is told once, when the page is left or hidden. */
  private watchVitals(): void {
    const worst = { LCP: 0, CLS: 0, INP: 0 };
    const watch = (type: string, take: (entry: PerformanceEntry & { value?: number; hadRecentInput?: boolean }) => void) => {
      try {
        new PerformanceObserver((list) => list.getEntries().forEach(take)).observe({ type, buffered: true } as PerformanceObserverInit);
      } catch {
        // This browser does not measure it.
      }
    };
    watch('largest-contentful-paint', (entry) => (worst.LCP = entry.startTime));
    // The sum of all shifts, which is stricter than the windowed score of the vital itself.
    watch('layout-shift', (entry) => entry.hadRecentInput || (worst.CLS += entry.value ?? 0));
    watch('event', (entry) => (worst.INP = Math.max(worst.INP, entry.duration)));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden') return;
      for (const measure of ['LCP', 'CLS', 'INP'] as const) {
        if (worst[measure] > POOR[measure]) {
          this.report({ code: 'CLIENT_SLOW_PAGE', measure, value: Math.round(worst[measure] * 1000) / 1000 });
        }
      }
      void this.queue?.flush();
    });
  }

  /** One timer for sending, so that lines never slow the page or go out one by one. */
  private sendLater(delay: number): void {
    if (this.timer !== undefined && delay > 0) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(async () => {
      this.timer = undefined;
      const queue = this.queue!;
      if (!queue.waiting) return;
      if (await queue.flush()) {
        this.retryMs = RETRY_MS;
        if (queue.waiting) this.sendLater(SEND_AFTER_MS);
      } else {
        this.sendLater(this.retryMs);
        this.retryMs = Math.min(this.retryMs * 2, RETRY_MAX_MS);
      }
    }, delay);
  }
}

/** What is told about the browser: its family and major version and the kind of screen, nothing that names it. */
function clientInfo(): ClientInfo {
  const agent = navigator.userAgent;
  const found = /(Edg|Firefox|Chrome|Version)\/(\d+)/.exec(agent.includes('Edg/') ? agent.slice(agent.indexOf('Edg/')) : agent);
  const families: Record<string, string> = { Edg: 'Edge', Firefox: 'Firefox', Chrome: 'Chrome', Version: 'Safari' };
  const language = /^[a-z]{2,3}(-[A-Z]{2})?/.exec(navigator.language)?.[0] ?? 'und';
  return {
    // A deployment writes its version into this tag of the page.
    release: document.querySelector('meta[name=release]')?.getAttribute('content') || 'dev',
    device: window.innerWidth < 640 ? 'phone' : window.innerWidth < 1024 ? 'tablet' : 'desktop',
    browser: `${families[found?.[1] ?? ''] ?? 'Other'} ${found?.[2] ?? 0}`,
    language,
  };
}
