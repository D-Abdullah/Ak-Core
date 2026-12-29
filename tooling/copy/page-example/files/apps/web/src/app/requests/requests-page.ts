/**
 * The requests page: the list with search, filters, selection and taking requests, and its loading, empty and
 * failed states. It is the TemplateAdminList page of AK Default with the behaviour of its script. It holds no
 * data and no rule about who may take a request: both belong to what answers `requests.data.ts`.
 */
import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, Component, computed, effect, ElementRef, inject, Injector, signal, untracked, viewChild } from '@angular/core';
import { ApiError } from '../api';
import { PageLanguage } from '../language';
import { Recorder } from '../recorder';
import { listRequests, takeRequests } from './requests.data';
import type { RequestItem, RequestList } from './requests.data';
import { REQUEST_TEXTS, STATUS } from './requests.texts';

/** Which requests the segmented control shows. */
type Filter = 'all' | 'mine' | 'free' | 'wait';

/** The routed component of `/requests`. */
@Component({
  selector: 'app-requests-page',
  imports: [NgTemplateOutlet],
  templateUrl: './requests-page.html',
  // Layout only: the shell of the template fills the window.
  styles: ':host { display: grid; min-block-size: 100dvh; }',
  host: { '(window:resize)': 'closeHiddenMenu()' },
})
export class RequestsPage {
  private readonly pageLanguage = inject(PageLanguage);
  private readonly recorder = inject(Recorder);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly searchField = viewChild<ElementRef<HTMLInputElement>>('searchField');
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly drawer = viewChild.required<ElementRef<HTMLDialogElement>>('drawer');
  /** The button that opened the menu through `openMenu`; null when the browser opens it by itself. */
  private menuOpener: HTMLElement | null = null;
  /** Number of the newest read of the list. An answer to an older one is thrown away. */
  private reads = 0;
  /** Counts the answers that arrived, so that the filter is applied again to each new list. */
  private readonly arrived = signal(0);

  readonly language = this.pageLanguage.language;
  readonly texts = computed(() => REQUEST_TEXTS[this.language()]);
  readonly statuses = STATUS;
  readonly filters: Filter[] = ['all', 'mine', 'free', 'wait'];
  /** Undefined until the first answer. */
  readonly list = signal<RequestList | undefined>(undefined);
  /** Why the newest read of the list failed; the next list that arrives clears it. */
  readonly readError = signal<ApiError | undefined>(undefined);
  readonly reading = signal(false);
  readonly takeError = signal<ApiError | undefined>(undefined);
  readonly taking = signal(false);
  readonly query = signal('');
  readonly filter = signal<Filter>('all');
  private readonly picked = signal<ReadonlySet<string>>(new Set());
  /** How many requests the last take gave to this person; 0 shows nothing. */
  private readonly takenCount = signal(0);

  /**
   * The IDs that pass search and filter. As in the design page, a request stays in view after it is taken, until
   * the search or the filter changes, so the list is read here without being watched.
   */
  private readonly shownIds = computed<ReadonlySet<string>>(() => {
    const query = this.query().trim().toLowerCase();
    const filter = this.filter();
    this.arrived();
    return untracked(() => {
      const list = this.list();
      const items = list?.items ?? [];
      return new Set(items.filter((item) => this.passes(item, filter, query, list!.me.id)).map((item) => item.id));
    });
  });

  readonly shownCount = computed(() => this.shownIds().size);
  readonly total = computed(() => this.list()?.items.length ?? 0);
  /** Selected and in view: only these count and are taken. */
  private readonly selected = computed(() => [...this.picked()].filter((id) => this.shownIds().has(id)));
  readonly selectedCount = computed(() => this.selected().length);
  readonly allSelected = computed(() => this.selectedCount() > 0 && this.selectedCount() === this.shownCount());
  readonly someSelected = computed(() => this.selectedCount() > 0 && !this.allSelected());
  readonly countText = computed(() =>
    this.texts().count.replace('#n', String(this.shownCount())).replace('#all', String(this.total())),
  );
  readonly selectedText = computed(() => this.texts().selected.replace('#n', String(this.selectedCount())));
  readonly doneText = computed(() => (this.takenCount() ? this.texts().done.replace('#n', String(this.takenCount())) : ''));

  private readonly day = computed(
    () =>
      new Intl.DateTimeFormat(this.language() === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', {
        day: 'numeric',
        month: this.language() === 'ar' ? 'long' : 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }),
  );

  constructor() {
    effect(() => this.pageLanguage.show(this.texts().requests));
    // Browser only: the build renders the page without data and without storage.
    afterNextRender(() => {
      this.recorder.start();
      this.pageLanguage.restore();
      // Titles and names come in the language of the page, so a change reads the list again.
      effect(
        () => {
          this.language();
          untracked(() => void this.load());
        },
        { injector: this.injector },
      );
    });
  }

  /** Moves to the content. Following the link instead would load the page again and lose its query and state. */
  skip(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }

  useOtherLanguage(event: Event): void {
    event.preventDefault();
    this.pageLanguage.use(this.language() === 'ar' ? 'en' : 'ar');
  }

  /**
   * A browser without invoker commands would open the menu as a popover and leave the page behind it reachable,
   * so it is opened as a modal dialog here. With invoker commands the browser does that itself.
   */
  openMenu(event: Event): void {
    const drawer = this.drawer().nativeElement;
    const opener = event.currentTarget as HTMLElement;
    // Asked of the button itself: it has the property only where the browser knows invoker commands.
    // A popover opened before the page came to life stays the browser's: showModal() would throw on it.
    if ('commandForElement' in opener || drawer.matches(':popover-open')) return;
    event.preventDefault();
    this.menuOpener = opener;
    drawer.showModal();
  }

  /** Closes a menu that `openMenu` opened; any other is left to the browser. */
  closeMenu(): void {
    if (this.menuOpener) this.drawer().nativeElement.close();
  }

  /** A tap beside the panel lands on the dialog itself, outside its box. */
  closeMenuBeside(event: MouseEvent): void {
    const drawer = this.drawer().nativeElement;
    if (event.target !== drawer) return;
    const box = drawer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      this.closeMenu();
    }
  }

  /** A wide window has no menu button, and a modal menu left open there would keep the whole page inert. */
  closeHiddenMenu(): void {
    if (this.menuOpener && !this.menuOpener.getClientRects().length) this.closeMenu();
  }

  /** Not every browser gives a clicked button the focus, so closing sends it back by hand. */
  menuClosed(): void {
    this.menuOpener?.focus();
    this.menuOpener = null;
  }

  date(day: string): string {
    return this.day().format(new Date(day));
  }

  isShown(id: string): boolean {
    return this.shownIds().has(id);
  }

  isPicked(id: string): boolean {
    return this.picked().has(id);
  }

  /** Reads the list. What is on the screen stays until the answer is there. */
  async load(): Promise<void> {
    const read = ++this.reads;
    this.reading.set(true);
    try {
      const list = await listRequests(this.language());
      if (read !== this.reads) return;
      this.readError.set(undefined);
      this.list.set(list);
      this.arrived.update((n) => n + 1);
    } catch (error) {
      if (read !== this.reads) return;
      const failed = apiError(error);
      this.readError.set(failed);
      this.recorder.report({ code: 'CLIENT_API_FAILED', traceId: failed.traceId, method: 'GET', path: 'requests' }, true);
    } finally {
      if (read === this.reads) this.reading.set(false);
    }
  }

  /**
   * The Reload button of a failed read. Over a list the button stays until the answer. Without a list the
   * loading shape takes the place of the failed state, so `main` holds the keyboard meanwhile.
   */
  async reload(): Promise<void> {
    if (!this.list()) {
      this.main().nativeElement.focus();
      this.readError.set(undefined);
    }
    await this.load();
    this.focusAfterReload();
  }

  search(query: string): void {
    this.query.set(query);
    this.narrowed();
  }

  show(filter: Filter): void {
    this.filter.set(filter);
    this.narrowed();
  }

  pick(id: string, on: boolean): void {
    const picked = new Set(this.picked());
    if (on) picked.add(id);
    else picked.delete(id);
    this.picked.set(picked);
  }

  pickAll(on: boolean): void {
    this.picked.set(new Set(on ? this.shownIds() : []));
  }

  clearSelection(): void {
    this.pickAll(false);
    this.focusSearch();
  }

  /** Takes the selected requests. A second press while the first is on its way does nothing. */
  async take(): Promise<void> {
    const ids = this.selected();
    if (this.taking() || !ids.length) return;
    this.taking.set(true);
    this.takeError.set(undefined);
    try {
      await takeRequests(ids);
      const list = this.list()!;
      this.list.set({ ...list, items: list.items.map((item) => (ids.includes(item.id) ? { ...item, assignee: list.me } : item)) });
      // What was ticked while the take was on its way stays ticked.
      this.picked.set(new Set([...this.picked()].filter((id) => !ids.includes(id))));
      this.takenCount.set(ids.length);
      // With the last selected row the bar leaves, and the button that was pressed with it.
      if (!this.selected().length) this.focusSearch();
    } catch (error) {
      const failed = apiError(error);
      this.takeError.set(failed);
      this.recorder.report({ code: 'CLIENT_API_FAILED', traceId: failed.traceId, method: 'POST', path: 'requests' }, true);
    } finally {
      this.taking.set(false);
    }
  }

  reset(): void {
    this.query.set('');
    this.filter.set('all');
    this.narrowed();
    this.focusSearch();
  }

  /** After a change of search or filter, what left the view is no longer selected. */
  private narrowed(): void {
    this.picked.set(new Set(this.selected()));
    this.takenCount.set(0);
    this.takeError.set(undefined);
  }

  /** The search looks at everything the row shows, as the design page does. */
  private passes(item: RequestItem, filter: Filter, query: string, me: string): boolean {
    const kind =
      filter === 'all' ||
      (filter === 'mine' && item.assignee?.id === me) ||
      (filter === 'free' && !item.assignee) ||
      (filter === 'wait' && item.status === 'waiting');
    if (!kind) return false;
    const owner = item.assignee?.name ?? this.texts().nobody;
    const status = STATUS[item.status].name[this.language()];
    const row = `${item.title}${item.number}${item.from}${owner}${status}${this.date(item.replyBy)}`;
    return row.toLowerCase().includes(query);
  }

  /**
   * Reload may be gone after the answer, and the keyboard must not be left on `body`: it goes to Reload when the
   * read failed again, else to the search, else to the content. Somebody who moved on meanwhile stays there.
   */
  private focusAfterReload(): void {
    afterNextRender(
      () => {
        const main = this.main().nativeElement;
        const active = document.activeElement;
        if (active && active !== document.body && active !== main && !active.matches('[data-reload]')) return;
        const reload = this.host.nativeElement.querySelector<HTMLElement>('[data-reload]');
        (reload ?? this.searchField()?.nativeElement ?? main).focus();
      },
      { injector: this.injector },
    );
  }

  /** Looked up after the next render, because the field may only just have appeared. */
  private focusSearch(): void {
    afterNextRender(() => this.searchField()?.nativeElement.focus(), { injector: this.injector });
  }
}

/** A failed call, as the data file reports it. Anything else is a fault of the page and is thrown on. */
function apiError(error: unknown): ApiError {
  if (!(error instanceof ApiError)) throw error;
  return error;
}
