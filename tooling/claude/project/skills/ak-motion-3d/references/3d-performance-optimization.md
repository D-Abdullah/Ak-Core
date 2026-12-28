# Budgets and measuring (3d-performance-optimization)

Every number says where it comes from. **Source:** a public document. **Measured:** the test page of this skill, 2026-12-28, Chromium 155 on a laptop. **House limit:** our own choice, a start that a project may tighten; the owner decides about loosening it. **No real phone was tried**, so a phone of the project has the last word.

## 1. The budget for a mid-range phone

| What | Limit | Where the limit comes from | Test page (measured) |
|---|---|---|---|
| Largest content visible (LCP) | 2.5 s | Source: https://web.dev/articles/vitals, for 75 of 100 visits | 1.0 s with a slow line and a processor 6 times slower |
| Answer to a touch (INP) | 200 ms | Source: the same | not measured |
| Layout shift (CLS) | 0.1 | Source: the same | 0.0000 |
| Weight of the scene before the page has loaded | 0, except the still picture | House limit | 0 |
| Still picture | 120 KB narrow, 200 KB wide | House limit | 17 KB, 20 KB |
| Code of the 3D scene, on the wire | 180 KB | House limit | 141 KB |
| Code of the GSAP scene, on the wire | 50 KB | House limit | 41 KB |
| Model with its pictures | 1.5 MB, aim at 500 KB | House limit | 87 KB |
| Time between two frames while scrolling | 16.7 ms at 60 Hz in the middle; over 25 ms the picture gets smaller | Arithmetic; house limit | 16.7 ms with a processor 4 and 6 times slower |
| Pixels drawn | 1.0 million, and a pixel ratio of at most 1.5 | House limit | 585 x 1266 |
| Draw calls | 50 | House limit | 3 |
| Triangles | 100,000 | House limit | 16,082 |
| Largest side of a picture in the model | 1024 | House limit; 4096 is the safe maximum by MDN | 1024 |
| Pictures in the memory of the graphics chip | 32 MB | House limit | about 6 MB, worked out |
| Lights with a shadow | 1, map of 512, drawn once | House limit | 1 |
| Canvases per page | 1 | House limit | 1 |

Laptop: 3.7 million pixels, a pixel ratio of at most 2, a shadow map of 1024, pictures up to 2048. The rest stays the same.

For comparison: version 1.0 of the asset guidelines of Khronos for shops (2020) names 500 draw calls, 150,000 triangles and 3 MB as careful maximums for phone and desktop. This was read in a summary, not in the original, and the version of 2025 no longer gives these numbers (https://github.com/KhronosGroup/3DC-Asset-Creation). Our limits are lower because the scene shares the phone with a whole page.

## 2. What brings most, in this order

1. **No frame without a reason.** Draw when the progress changes, stop when it has arrived. Measured: 0 frames in one second at rest.
2. **Nothing off screen.** `IntersectionObserver` stops the drawing. Measured: 0 frames while the reader scrolls further down.
3. **Fewer pixels.** `min(devicePixelRatio, cap, sqrt(maxPixels / area))`. A phone with a ratio of 3 would draw four times as much as with 1.5.
4. **Fewer draw calls:** `InstancedMesh`, one material, joined shapes.
5. **Shadow once:** `shadowMap.autoUpdate = false`.
6. **Smaller pictures,** then a cheaper shader, then fewer triangles.

## 3. The guard: measure on the device, not by its name

A list of phone models is old on the day it is written. `failIfMajorPerformanceCaveat` does not help either: Chromium still gave a context while the processor played the graphics chip. So the scene looks at its own frames:

```ts
/** Judges the speed of a scene by its own frames, not by the name of the device. */

/** Watches the time between two frames: draw smaller, go back to the full size, or give the scene up. */
export class FrameGuard {
  private gaps: number[] = [];
  private skipped = 0;
  private reductions = 0;
  private atFullSize = 0;
  private capped = false;

  /**
   * Over `slow` milliseconds in the middle of 20 frames the picture gets smaller. Over `cap` the scene goes.
   * Between them lies the 33 ms of a battery saver: a limit of the device that no smaller picture can change.
   */
  constructor(
    private readonly slow = 25,
    private readonly cap = 36,
    private readonly samples = 20,
    private readonly maxReductions = 2,
  ) {}

  /** Takes one gap and answers what to do now. */
  add(gap: number): 'fine' | 'smaller' | 'full' | 'stop' {
    if (this.skipped < 3) {
      this.skipped++; // The first frames of a movement also pay for the work of the page.
      return 'fine';
    }
    this.gaps.push(gap);
    if (this.gaps.length < this.samples) return 'fine';
    const middle = this.gaps.sort((a, b) => a - b)[this.samples >> 1] ?? 0;
    this.gaps = [];
    if (middle <= (this.capped ? this.cap : this.slow)) return 'fine';

    this.skipped = 0;
    if (this.reductions === 0) this.atFullSize = middle;
    if (this.reductions < this.maxReductions) {
      this.reductions++;
      return 'smaller';
    }
    if (middle > this.cap) return 'stop';
    this.capped = true;
    if (this.atFullSize > this.cap) return 'fine'; // Smaller did help: stay there.
    this.reductions = 0;
    return 'full';
  }

  /** The movement has ended: the next gap is waiting time, not work. The samples so far still count. */
  pause(): void {
    this.skipped = 0;
  }
}
```

Slower than 25 ms in the middle of 20 frames: three quarters of the side length, twice at most. What comes then depends on the gap:

| Gap after two steps down | Meaning | Then |
|---|---|---|
| Over 36 ms | Too slow | The canvas goes and the still picture stays |
| 25 to 36 ms, and at full size it was not over 36 ms either | Most likely a limit of the device, not a lack of speed | Back to the full size; the scene stays |
| 25 to 36 ms, and at full size it was over 36 ms | The smaller picture did help | It stays small |

The second row is there for the battery saver. An iPhone in Low Power Mode calls `requestAnimationFrame` 30 times a second, one frame in 33 ms, and WebKit calls that intended (https://bugs.webkit.org/show_bug.cgi?id=215745, 2020). No smaller picture changes it, and the scene runs well. 36 ms is a house limit just above it. Tried with frames that were held back to 33.3 and to 50 ms, not on a phone: the first keeps the scene at its full size, the second loses it. The guard cannot tell this limit from a phone whose processor is too slow for the scene: such a phone also stays at 30 pictures a second, over the budget of 16.7 ms. So measure the processor time on a real phone with the battery saver off, and make the scene lighter when it is the cause. The third row follows from the code and was not tried. Without a graphics chip the picture went from 1280 x 800 to 960 x 600 to 720 x 450, and then the scene gave up, without an error.

The start values are chosen by width and by a coarse pointer (`PHONE` and `DESKTOP` in `hero.ts`). They are only a guess; the guard corrects it.

## 4. The page without the scene

| Case | What the reader gets | Loaded |
|---|---|---|
| Less movement, by the system or by the page | Still picture, all text, no long way to scroll | nothing of GSAP or three.js |
| No WebGL 2 | Still picture, all text | nothing of three.js |
| The model is missing, or the connection is cut | Still picture, all text, no alert; one line in the log | three.js |
| A library does not load | Still picture, all text, nothing held, no alert; one line in the log | what came through |
| GSAP comes when the reader is there already | All text stays visible, nothing held | the library stays idle |
| Too slow | Still picture after the attempt | everything |
| Context lost, also while loading | Still picture until it comes back | nothing new |
| Low window, or text taller than the window | All text, nothing held, nothing animated by GSAP | the library stays idle |
| No JavaScript | The prerendered page, all text visible, nothing held | nothing |

Every row was tried, in Chromium only. The proof page had a stand-in for the recorder, with the same `report()`, `handleError()` and `crashId`; so look once in your own page that the line arrives in the log.

## 5. Measure it yourself

Build for production; the development build is several times heavier. Then, with Playwright and Chromium:

- **Requests and weight:** count `Network.loadingFinished` with `encodedDataLength`, before and after `load`. The server must compress.
- **Processor:** `Emulation.setCPUThrottlingRate` with 4 and 6. It slows the processor only, **never the graphics chip**: good numbers here say nothing about the pixels on a phone.
- **Frames:** scroll with one small step for each `requestAnimationFrame` and take the middle and the 95th percentile of the gaps.
- **Page:** `PerformanceObserver` for `layout-shift`, `largest-contentful-paint` and `longtask`.
- **Cost of one frame:** draw 200 times, then one `readPixels` so that the chip really finishes, and divide.

What the test page gave at 390 px with a pixel ratio of 3, processor 6 times slower:

| | Value |
|---|---|
| Until `load` | 9 requests, 384 KB (page, styles, fonts, still picture) |
| After it, both scenes | 4 requests, 228 KB |
| Canvas visible | 0.6 s after `load`; 1.8 s with a line of 1.6 Mbit/s and 150 ms |
| Gap between frames | 16.7 ms in the middle and at 95 percent, 67 ms at worst |
| Long tasks | 5 to 7, the longest 169 ms, while scripts start and the scene is built |

Two traps:

- **Headless Chromium has no graphics chip by default.** On the test page a frame then took 50 to 100 ms. With `--use-angle=gl --enable-gpu --ignore-gpu-blocklist` it uses the real one on Linux. Read `WEBGL_debug_renderer_info` before you believe a number. To test without WebGL: `--disable-gpu --disable-software-rasterizer --disable-3d-apis`.
- **The largest content is not always the picture.** On the test page it was the `h1`: Chromium did not name the picture that fills the whole screen. So watch when the picture itself arrives, too.

## 6. On a real phone, before it goes live

Open the page on a mid-range Android phone and on an iPhone, over the mobile network. Scroll fast up and down, turn the phone, lock it for a minute and come back, switch the language, switch on less movement. Then look for one minute: does it get warm, does the text stay readable, does anything jump? Until this has happened, write "no real phone was tried" into the hand over.
