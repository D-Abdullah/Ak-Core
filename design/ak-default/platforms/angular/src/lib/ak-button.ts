import { DestroyRef, Directive, ElementRef, PLATFORM_ID, afterNextRender, afterRenderEffect, booleanAttribute, inject, input, isDevMode, output, type AfterViewChecked } from '@angular/core';

export type AkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'link';
export type AkButtonSize = 'sm' | 'md' | 'lg';

/**
 * `<button akButton variant="primary">Save changes</button>`
 * Label = verb + noun (glossary rule 1). Busy shows the spinner before the label and keeps the label and full contrast; it sets aria-busy and ignores repeat clicks:
 * a capture listener on the host stops the click before every Angular (click) binding, host listener and other bubble-phase listener
 * on the same element or above it. It cannot stop a capture-phase listener on an ancestor, or one added to the host before this
 * directive was created: do not submit from such a listener, and keep the request itself idempotent (1.0.1, P3-13).
 * Clicks made before hydration are replayed by Angular: `pressed` gets them, and a button that is busy when it hydrates drops them.
 * Two early clicks are replayed one after the other without a render between them, so `busy` cannot stop the second (R2-P3-02).
 * `<a akButton href="…">` (or routerLink) is for navigation and keeps link semantics: Enter follows it, Space does not. Use a
 * `<button>` for an action. While an anchor has no href it works as a button: role="button", a tab stop, Enter and Space; development
 * mode warns. A role or tabindex that you set yourself is kept; with your own tabindex the keys are yours too. `aria-disabled="true"`
 * switches such an anchor off: it stays a button for assistive technology, without a tab stop and without activation, also for a click
 * from before hydration (R2-DS102B-12, R3 P3-01). On an anchor with href, `aria-disabled="true"` stops the click too, but the link stays a tab
 * stop and the browser's own menu can still open it: for a link that is off, remove href as well (final review).
 * Until hydration the page is plain HTML: a submit button submits and a link navigates, whatever `busy` says. Where that matters, bind
 * `disabled` on the submit button. A link ignores `disabled`: render it without `href` (`[routerLink]` or `[attr.href]` bound to null) and with
 * `aria-disabled="true"` until it may be used (RC101-02), and with `pointer-events: none` until then: after a click from before hydration on a link with
 * a click listener (this directive has one), Angular 22.3.2 stops the navigation of all later clicks on that link (RC101-R2-05). A host that is busy when it hydrates loses the replay of all its early input, not only of the click. A server render has the role and the tab stop too; a key pressed before hydration is
 * lost, so this is one more reason to use a `<button>` (R3 P3-02).
 * A native `disabled` also gets aria-disabled="true". Copies of the component CSS from before 1.0.1 need it for the disabled colours; since
 * 1.0.1 the CSS reads the native state too. Not while busy, because busy keeps the normal colours (R3-PLAT-N1). The kit reads `disabled` of the button itself, not of a fieldset around it.
 * Prefer `disabled` only while submitting; otherwise keep the button enabled and show what is missing (ui-ux-form).
 */
@Directive({
  selector: 'button[akButton], a[akButton]',
  host: {
    class: 'ak-btn',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size() === "md" ? null : size()',
    '[attr.data-full]': 'full() ? "" : null',
    '[attr.aria-busy]': 'busy() ? "true" : null',
    '(click)': 'replayed($event)', // an Angular listener, so that the replay of a click after hydration knows the host; native clicks go through the guard below
  },
})
export class AkButton implements AfterViewChecked {
  readonly variant = input<AkButtonVariant>('secondary');
  readonly size = input<AkButtonSize>('md');
  readonly full = input(false, { transform: booleanAttribute });
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emits on activation; never while busy. A (click) binding on the same element is blocked while busy too (round 1, D-10, P3-02). */
  readonly pressed = output<Event>();
  private readonly guarded = new WeakSet<Event>();
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly own = addedAttributes(this.host, inject(PLATFORM_ID) === 'server');
  private readonly anchor = this.host.tagName === 'A' ? actionAnchor(this.host, this.own) : null;

  constructor() {
    const host = this.host; const destroyRef = inject(DestroyRef);
    // Capture listeners on the target run before its non-capture (click) bindings (DOM: at-target capture first), so busy blocks every binding.
    const guard = (event: Event): void => {
      this.guarded.add(event);
      if (this.blocked()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
      this.pressed.emit(event);
    };
    host.addEventListener('click', guard, { capture: true });
    destroyRef.onDestroy(() => host.removeEventListener('click', guard, { capture: true }));
    // The spinner of the web Button. It is added in the browser only, after rendering, so a server render and hydration see the author's own content.
    afterRenderEffect((onCleanup) => {
      if (!this.busy() || host.querySelector('.ak-spinner')) return;
      const spinner = host.ownerDocument.createElement('span'); spinner.className = 'ak-spinner'; spinner.setAttribute('aria-hidden', 'true');
      host.prepend(spinner); onCleanup(() => spinner.remove());
    });
    const anchor = this.anchor; if (anchor) afterNextRender(() => destroyRef.onDestroy(anchor.connect()));
  }

  /** Runs after all bindings of the host, also in a server render and before Angular replays early clicks. */
  ngAfterViewChecked(): void {
    if (this.anchor) this.anchor.sync(); else this.own.put('aria-disabled', this.host.hasAttribute('disabled') && !this.busy());
    // Angular finds the target of a replayed click through these attributes of its server render (22.3.2); without them a blocked host gets none (R2-P3-02).
    if (this.blocked()) { this.host.removeAttribute('jsaction'); this.host.removeAttribute('ngb'); }
  }

  /** One rule for native and replayed clicks (R3 P3-01). */
  private blocked(): boolean { return this.busy() || (this.host.tagName === 'A' && isOff(this.host)); }

  /** A click from before hydration did not pass the guard. */
  protected replayed(event: Event): void { if (!this.guarded.has(event) && !this.blocked()) this.pressed.emit(event); }
}

const isAction = (host: HTMLElement): boolean => host.tagName === 'A' && !host.hasAttribute('href');
const isOff = (host: HTMLElement): boolean => host.getAttribute('aria-disabled') === 'true';

/** In a server render: the names of the attributes that the kit added, so that the client does not take them for the author's own. */
const ADDED = 'data-ak-added';
const VALUES = { role: 'button', tabindex: '0', 'aria-disabled': 'true' } as const;
type Added = { has: (name: keyof typeof VALUES) => boolean; put: (name: keyof typeof VALUES, on: boolean) => void };

/** Attributes that the kit adds to a host and takes away again. An attribute of the author is never changed. */
function addedAttributes(host: HTMLElement, server: boolean): Added {
  const added = new Set(host.getAttribute(ADDED)?.split(' ') ?? []); host.removeAttribute(ADDED);
  return {
    has: (name) => added.has(name),
    put: (name, on) => {
      if (added.has(name) && host.getAttribute(name) !== VALUES[name]) added.delete(name); // the host took the attribute over
      if (on && !host.hasAttribute(name)) { host.setAttribute(name, VALUES[name]); added.add(name); }
      else if (!on && added.delete(name)) host.removeAttribute(name);
      if (server) { if (added.size) host.setAttribute(ADDED, [...added].join(' ')); else host.removeAttribute(ADDED); }
    },
  };
}

/** Button semantics for an anchor for as long as it has no href. `sync` decides again; `connect` (browser) adds the keys, follows every later change of the attributes and returns the clean-up. */
function actionAnchor(host: HTMLElement, own: Added): { sync: () => void; connect: () => () => void } {
  let live = false; let warned = false;
  const sync = (): void => {
    const role = isAction(host); const stop = role && !isOff(host); // switched off it is still a button, but not a tab stop
    own.put('role', role); own.put('tabindex', stop);
    if (stop && live && !warned && isDevMode()) { warned = true; console.warn('AK Default: <a akButton> without href works as a button. Use <button akButton> for an action, or add href / routerLink for navigation. If you set tabindex yourself, handle Enter and Space too.', host); }
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.target !== host || e.defaultPrevented || !own.has('tabindex') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'Enter' && (e.key !== ' ' || host.getAttribute('role') === 'link')) return;
    e.preventDefault(); if (!e.repeat) host.click(); // through the guard, so busy holds
  };
  const connect = (): (() => void) => {
    const observer = new MutationObserver(sync); observer.observe(host, { attributes: true, attributeFilter: ['href', 'role', 'tabindex', 'aria-disabled'] });
    live = true; host.addEventListener('keydown', onKey); sync();
    return () => { observer.disconnect(); host.removeEventListener('keydown', onKey); };
  };
  return { sync, connect };
}

/** `<button akIconButton label="Close dialog">…icon…</button>` — the label is required and becomes aria-label. */
@Directive({
  selector: 'button[akIconButton]',
  host: { class: 'ak-iconbtn', '[attr.aria-label]': 'label()', '[attr.data-variant]': 'variant()', '[attr.data-size]': 'size() === "md" ? null : size()' },
})
export class AkIconButton implements AfterViewChecked {
  readonly label = input.required<string>();
  readonly variant = input<'ghost' | 'secondary' | 'primary'>('ghost');
  readonly size = input<AkButtonSize>('md');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly own = addedAttributes(this.host, inject(PLATFORM_ID) === 'server');
  /** The disabled colours, as in AkButton (R3-PLAT-N1). */
  ngAfterViewChecked(): void { this.own.put('aria-disabled', this.host.hasAttribute('disabled')); }
}
