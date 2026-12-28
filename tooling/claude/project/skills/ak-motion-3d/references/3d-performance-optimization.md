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
/** Watches the time between two frames and says when the picture must get smaller, or the scene must go. */
export class FrameGuard {
  private gaps: number[] = [];
  private skipped = 0;
  private reductions = 0;

  /** Slower than 40 frames per second in the middle of 20 frames is too slow. */
  constructor(private readonly limit = 25, private readonly samples = 20, private readonly maxReductions = 2) {}

  add(gap: number): 'fine' | 'smaller' | 'stop' {
    if (this.skipped < 3) {
      this.skipped++; // The first frames of a movement also pay for the work of the page.
      return 'fine';
    }
    this.gaps.push(gap);
    if (this.gaps.length < this.samples) return 'fine';
    const middle = this.gaps.sort((a, b) => a - b)[this.samples >> 1] ?? 0;
    this.gaps = [];
    if (middle <= this.limit) return 'fine';
    this.skipped = 0;
    return this.reductions++ < this.maxReductions ? 'smaller' : 'stop';
  }

  /** The movement has ended: the next gap is waiting time, not work. The samples so far still count. */
  pause(): void {
    this.skipped = 0;
  }
}
```

Slower than 25 ms in the middle of 20 frames: three quarters of the side length, twice at most. Still too slow: the canvas goes and the still picture stays. Checked without a graphics chip: from 1280 x 800 to 960 x 600 to 720 x 450, then the scene gave up after about 80 frames (seven movements), without an error.

The start values are chosen by width and by a coarse pointer (`PHONE` and `DESKTOP` in `hero.ts`). They are only a guess; the guard corrects it.

## 4. The page without the scene

| Case | What the reader gets | Loaded |
|---|---|---|
| Less movement, by the system or by the page | Still picture, all text, no long way to scroll | nothing of GSAP or three.js |
| No WebGL 2 | Still picture, all text, the GSAP scene | nothing of three.js |
| The model is missing or broken | Still picture; the error goes to the `ErrorHandler` | three.js |
| Too slow | Still picture after the attempt | everything |
| Context lost | Still picture until it comes back | nothing new |
| Low window, or text taller than the window | All text, nothing held or animated by GSAP | the library stays idle |
| No JavaScript | The prerendered page, all text visible; the held stage keeps its long way | nothing |

Every row was tried.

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
