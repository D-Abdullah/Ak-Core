// A story that the visitor moves through by scrolling: a still page first, a film over its picture second.
// The idea of scrubbing a video with the scroll is from github.com/oso95/scroll-world (MIT, (c) 2026 cyw).
// This file is written new for Angular, server rendering and both directions; it holds no code of that project.
// It needs the AK Default stylesheets and an area with data-ak-motion="expressive" around it.
import { Location } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

/** One stop of the story: a heading and its sentence, both sent by the server. */
export interface Scene {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

/** The files of the journey. Without a phone film a phone keeps the still page. */
export interface Film {
  /** First frame, cut out of the encoded film. It is the largest picture of the first screen. */
  readonly poster: string;
  readonly posterPhone: string;
  readonly film: string;
  /** Without it a phone keeps the still page. */
  readonly filmPhone?: string;
}

/** `still` is the finished page without the film. `film` is set only after a frame of the film is on screen. */
type Stage = 'still' | 'film';

const PHONE = '(max-width: 767px)';
const LESS_MOTION = '(prefers-reduced-motion: reduce)';

/** The still page of the story and, in a browser that welcomes it, the film behind it. */
@Component({
  selector: 'app-scroll-stage',
  template: `
    <section
      #world
      class="world"
      data-ak-signature="landing-hero"
      [attr.data-stage]="stage()"
      [attr.aria-label]="label()"
    >
      <a class="ak-link ak-skip-link ak-sr-only" [href]="skipTo()">{{ skip() }}</a>
      <div class="world__stage" aria-hidden="true">
        <picture>
          <source media="(max-width: 767px)" [attr.srcset]="film().posterPhone" />
          <img class="world__picture" [src]="film().poster" alt="" width="1920" height="1080" fetchpriority="high" />
        </picture>
        <video #screen class="world__film" muted playsinline disablepictureinpicture preload="none" tabindex="-1"></video>
      </div>
      <ol class="world__story">
        @for (scene of scenes(); track scene.id; let first = $first) {
          <li class="world__scene" [id]="scene.id">
            <div class="world__panel">
              @if (first) {
                <h1 class="display-xl">{{ scene.title }}</h1>
              } @else {
                <h2 class="heading-lg">{{ scene.title }}</h2>
              }
              <p class="body-lg">{{ scene.text }}</p>
              @if (first && action(); as main) {
                <a class="ak-btn" data-variant="primary" data-size="lg" [href]="main.href">{{ main.label }}</a>
              }
            </div>
          </li>
        }
      </ol>
    </section>
  `,
  styles: `
    .world { display: grid; position: relative; }
    .world__stage { grid-area: 1 / 1; position: sticky; inset-block-start: 0; block-size: 100svh; overflow: clip; }
    .world__picture, .world__film { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; }
    .world__film { visibility: hidden; }
    .world[data-stage='film'] .world__film { visibility: visible; }
    .world__story { grid-area: 1 / 1; position: relative; margin: 0; padding: 0; list-style: none; }
    .world__scene { box-sizing: border-box; min-block-size: 100svh; display: grid; align-content: end; justify-items: start; padding: var(--space-inset-xl); }
    .world__panel { display: grid; justify-items: start; gap: var(--space-stack-md); box-sizing: border-box; max-inline-size: min(28rem, 100%); padding: var(--space-inset-lg); background: var(--color-bg-surface-raised); overflow-wrap: anywhere; }
    .world__panel > * { margin: 0; }
  `,
})
export class ScrollStage {
  readonly film = input.required<Film>();
  readonly scenes = input.required<readonly Scene[]>();
  readonly label = input.required<string>();
  readonly skip = input.required<string>();
  /** The id of the element that follows the story: the target of the skip link. Give it tabindex="-1". */
  readonly after = input.required<string>();
  /** The one button of the first screen. */
  readonly action = input<{ readonly label: string; readonly href: string }>();

  protected readonly stage = signal<Stage>('still');
  private readonly location = inject(Location);
  private readonly world = viewChild.required<ElementRef<HTMLElement>>('world');
  private readonly screen = viewChild.required<ElementRef<HTMLVideoElement>>('screen');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Runs in the browser only. The server sends the poster and every word of the story.
    afterNextRender(() => this.watch());
  }

  /** A bare "#id" resolves against <base href="/"> and leaves the page, so the address of the page goes first. */
  protected skipTo(): string {
    return `${this.location.prepareExternalUrl(this.location.path())}#${this.after()}`;
  }

  private watch(): void {
    const world = this.world().nativeElement;
    const less = matchMedia(LESS_MOTION);
    let near = false;
    let stop: (() => void) | undefined;

    const decide = (): void => {
      if (less.matches) {
        stop?.();
        stop = undefined;
      } else if (near && !stop && filmIsWelcome(world)) {
        stop = this.play(world);
      }
    };
    // The film starts to load when the story is near, never before.
    const watcher = new IntersectionObserver(
      (all) => {
        near = all.some((one) => one.isIntersecting);
        decide();
      },
      { rootMargin: '25% 0px' },
    );
    watcher.observe(world);
    less.addEventListener('change', decide);
    this.destroyRef.onDestroy(() => {
      watcher.disconnect();
      less.removeEventListener('change', decide);
      stop?.();
    });
  }

  /** Loads the film and ties its time to the scroll. Returns the function that ends all of it. */
  private play(world: HTMLElement): () => void {
    const screen = this.screen().nativeElement;
    const { film, filmPhone } = this.film();
    const source = matchMedia(PHONE).matches ? filmPhone : film;
    const ended = new AbortController();
    const { signal: until } = ended;
    let address = '';
    let frame = 0;
    let shown = Number.NaN; // the time on screen; not a number until the first frame

    // One step for each frame, and none while the browser still looks for the last one asked for.
    const step = (): void => {
      frame = 0;
      if (until.aborted || screen.seeking || !Number.isFinite(screen.duration)) return;
      const box = world.getBoundingClientRect();
      const way = box.height - innerHeight;
      const part = way > 0 ? Math.min(1, Math.max(0, -box.top / way)) : 0;
      const wanted = part * Math.max(0, screen.duration - 0.05);
      if (Math.abs(wanted - shown) < 0.02) return;
      shown = Number.isNaN(shown) ? wanted : shown + (wanted - shown) * 0.35;
      screen.currentTime = shown;
    };
    const ask = (): void => {
      frame ||= requestAnimationFrame(step);
    };

    const start = async (): Promise<void> => {
      if (!source) return;
      const answer = await fetch(source, { signal: until });
      if (!answer.ok) return;
      const bytes = await answer.blob();
      if (until.aborted) return;
      address = URL.createObjectURL(bytes);
      screen.src = address;
      screen.muted = true; // the attribute alone does not mute a video that a script put in the page
      // A phone in low power mode refuses to play. Then the poster stays, which is the finished still page.
      await screen.play();
      screen.pause();
      if (until.aborted) return;
      screen.addEventListener('seeked', () => { this.stage.set('film'); ask(); }, { signal: until });
      addEventListener('scroll', ask, { passive: true, signal: until });
      addEventListener('resize', ask, { passive: true, signal: until });
      ask();
    };
    start().catch(() => this.stage.set('still'));

    return () => {
      ended.abort();
      cancelAnimationFrame(frame);
      this.stage.set('still');
      screen.removeAttribute('src');
      screen.load();
      if (address) URL.revokeObjectURL(address);
    };
  }
}

/** Only at the level expressive, and never for a visitor who saves data or is on a slow line. */
function filmIsWelcome(world: HTMLElement): boolean {
  const level = world.closest('[data-ak-motion]')?.getAttribute('data-ak-motion');
  const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return level === 'expressive' && !line?.saveData && !/2g|3g/.test(line?.effectiveType ?? '');
}
