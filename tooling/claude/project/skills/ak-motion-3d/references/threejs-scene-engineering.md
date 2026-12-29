# A three.js scene in Angular (threejs-scene-engineering)

One scene, moved by the scroll, over a still picture that is already a finished page. Every example ran on 2026-12-28 in Chromium 155 with Angular 22.3.4, static prerendering and hydration, at 390 and 1280 px. Not tried: Safari, Firefox, a real phone, and KTX2 textures.

## 1. Version, licence, installation

| Package | Version | Licence | Runs in |
|---|---|---|---|
| `three` | 0.188.0 (r188) | MIT | the page |
| `@types/three` | 0.188.0 | MIT | the build |
| `@gltf-transform/core`, `/extensions`, `/functions` | 4.5.1 | MIT | the tool folder of section 3 |
| `meshoptimizer` | 1.3.0 | MIT | the tool folder of section 3 |
| `sharp` | 0.35.6 | Apache-2.0 | the tool folder of section 3 |

Source: npm, read 2026-12-28. A dependency that runs in the product needs a decision record (`docs/standards/06-adr.md`) with version, licence and weight, and only the owner approves it. Then, from the project root, with the lockfile in the same commit:

```bash
pnpm --filter @app/web add --save-exact three@0.188.0
pnpm --filter @app/web add --save-dev --save-exact @types/three@0.188.0
```

**"Does not meet the minimumReleaseAge constraint":** pnpm refuses versions that are too young, so that a bad version can be found before you install it. pnpm 11 has a limit of 1 day by itself, and the project may set a longer one (https://pnpm.io/settings/dependency-resolution). 0.188.0 came out on 2026-12-21. A project without a limit of its own took it on 2026-12-28; with a limit of 14 days pnpm refused it (both tried). Then wait until it is old enough, or take the newest version that is, with the same number for `@types/three`, and run every check again: the code here ran with 0.188.0 only. Never lower the limit and never add an exception for it, although the message offers one.

three.js has no stable major version: every release may change something. Read the migration guide before a new version (https://github.com/mrdoob/three.js/wiki/Migration-Guide). The MIT licence wants its notice in every copy, and the build of the starter application takes it out. `"extractLicenses": false` in the build options of `apps/web/angular.json` keeps it in the shipped file (tried). Older examples on the web are often wrong for r188: `Clock` gave way to `Timer` (r183), `PCFSoftShadowMap` is deprecated in `WebGLRenderer` (r182), and ambient and hemisphere light are brighter on shiny surfaces (r188).

## 2. Files and where they lie

None of these is there at the start; this work makes them:

```
apps/web/src/app/scene/                     the code of this reference
scripts/models/                             the tool of section 3
apps/web/public/assets/3d/hero-wide.webp    still picture, 1600 x 1000
apps/web/public/assets/3d/hero-narrow.webp  still picture, 780 x 1688
apps/web/public/assets/3d/arch.glb          the model
```

The starter application has no folder for such files. Add to the build options in `apps/web/angular.json`:

```json
"assets": [{ "glob": "**/*", "input": "public" }]
```

Keep them under `/assets/`. The web server of the project answers a missing file there with 404. Everywhere else it answers with the page, and the loader would try to read HTML as a model.

## 3. Make the model small

A model from a designer is raw material. This small tool prepares it. It belongs to the project and never to the application: its packages stay in a folder of their own with a lockfile of their own, so nothing of them reaches the product. `scripts/models/package.json`:

```json
{
  "name": "models",
  "private": true,
  "type": "module",
  "dependencies": {
    "@gltf-transform/core": "4.5.1",
    "@gltf-transform/extensions": "4.5.1",
    "@gltf-transform/functions": "4.5.1",
    "meshoptimizer": "1.3.0",
    "sharp": "0.35.6"
  }
}
```

`scripts/models/compress-model.mjs`:

```js
// Makes a 3D model small for the web. A tool of the project: no part of the application imports it.
// Run it from the project root: node scripts/models/compress-model.mjs <in.glb> <out.glb> [largest texture side, default 1024]
import { statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const [input, output, side = '1024'] = process.argv.slice(2);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const model = await io.read(input);
await model.transform(
  dedup(), weld(), prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [Number(side), Number(side)], quality: 75 }),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
await io.write(output, model);

let triangles = 0;
for (const mesh of model.getRoot().listMeshes()) for (const part of mesh.listPrimitives()) {
  triangles += (part.getIndices() ?? part.getAttribute('POSITION')).getCount() / 3;
}
console.log(`${statSync(input).size} -> ${statSync(output).size} bytes, ${triangles} triangles`);
```

From the project root:

```bash
pnpm --dir scripts/models install --ignore-workspace
node scripts/models/compress-model.mjs <original.glb> apps/web/public/assets/3d/arch.glb
```

Without `--ignore-workspace` pnpm would install the project and not this folder. No package here needs an install script. Commit the two files, the lockfile of the folder and the small model. Always start from the original, because a second run on its own output loses quality again; keep the original where the project keeps its raw material.

Measured on the arch of the test page: 1,806,400 bytes to 86,932 (2,160 triangles, one picture of 1024 x 1024).

- **Meshopt** for the shape: its decoder is 7 KB on the wire. Draco needs a WebAssembly file of 66 KB and its own path on the server.
- **WebP** for the pictures is small on the wire but not in the memory of the graphics chip: 1024 x 1024 takes 5.6 MB there, whatever the file weighs (width x height x 4 bytes, plus a third for the smaller copies).
- **KTX2** stays small in that memory too. It is worth a try when the pictures go over the memory limit of the budget. Its price: a transcoder of about 220 KB, `KTX2Loader` with `detectSupport(renderer)`, and a separate encoder. **Not run here.** Try it in the project before you promise it (https://threejs.org/docs/pages/KTX2Loader.html).
- Ask for models with one material where possible, no hidden parts, and light baked into the picture for things that never move.
- Every model and picture needs a licence that allows the use, with source and author in the record of the project.

## 4. The component: still picture first

```ts
/** The hero of the page: a still picture and text, complete as they are, and a 3D scene over the picture when the device can. */
import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Recorder } from '../recorder';
import { milliseconds, motionAllowed, onMotionChange, whenPageIsQuiet } from './motion';
import type { Quality } from './hero-stage';

/** One screen of text beside the scene. */
export interface Chapter { title: string; text: string }

const PHONE: Quality = { pixelRatio: 1.5, maxPixels: 1_000_000, octaves: 2, shadowSize: 512 };
const DESKTOP: Quality = { pixelRatio: 2, maxPixels: 3_700_000, octaves: 4, shadowSize: 1024 };

/** Shows the picture first and the scene later. Every fault ends at the picture. */
@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" data-theme="dark" #section>
      <div class="hero__stage" #stage>
        <picture>
          <source media="(max-width: 47.99rem)" srcset="/assets/3d/hero-narrow.webp" width="780" height="1688" />
          <img class="hero__still" src="/assets/3d/hero-wide.webp" width="1600" height="1000" fetchpriority="high" [alt]="alt()" />
        </picture>
        @if (wanted()) {
          <canvas class="hero__canvas" [class.is-live]="live()" aria-hidden="true" #canvas></canvas>
        }
      </div>
      <div class="hero__text">
        @for (chapter of chapters(); track $index) {
          <div class="hero__chapter">
            <div class="hero__words">
              @if ($first) { <h1>{{ chapter.title }}</h1> } @else { <h2>{{ chapter.title }}</h2> }
              <p>{{ chapter.text }}</p>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class Hero {
  readonly alt = input.required<string>();
  readonly chapters = input.required<Chapter[]>();

  protected readonly wanted = signal(false);
  protected readonly live = signal(false);

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly stageBox = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly recorder = inject(Recorder);

  constructor() {
    // First: may there be movement at all? The canvas is only in the page when the answer is yes.
    afterRenderEffect({
      mixedReadWrite: (onCleanup) => {
        const section = this.section().nativeElement;
        const stop = new AbortController();
        onCleanup(() => stop.abort());
        const decide = () => this.wanted.set(motionAllowed(section));
        onMotionChange(decide, stop.signal);
        decide();
      },
    });

    // Then: one scene for each canvas. Without the canvas, or without the component, the scene ends.
    afterRenderEffect({
      mixedReadWrite: (onCleanup) => {
        const canvas = this.canvas()?.nativeElement;
        if (!canvas) return;
        const stop = new AbortController();
        onCleanup(() => {
          stop.abort();
          this.live.set(false);
        });
        this.start(canvas, stop.signal).catch((error: unknown) => {
          if (stop.signal.aborted) return;
          this.wanted.set(false); // The still picture stays, and the page is complete with it.
          // Recorded, but no message to the reader: nothing is missing. handleError() would show the crash alert.
          this.recorder.report({ code: 'CLIENT_ASSET_FAILED', component: 'HeroScene', error });
        });
      },
    });
  }

  private async start(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<void> {
    await whenPageIsQuiet(signal);
    if (signal.aborted) return;

    // Ask for the context before the library is loaded: a device without WebGL 2 downloads nothing.
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'default' });
    if (!context) return this.wanted.set(false);

    const { createStage } = await import('./hero-stage');
    signal.throwIfAborted();
    const section = this.section().nativeElement;
    const box = this.stageBox().nativeElement;
    const small = matchMedia('(max-width: 47.99rem), (pointer: coarse)').matches;

    // The page scrolls as always; the scene only reads how far it is.
    const progress = () => {
      const { top, height } = section.getBoundingClientRect();
      const way = height - box.offsetHeight;
      return way > 0 ? Math.min(1, Math.max(0, -top / way)) : 0;
    };

    const stage = await createStage({
      canvas, context, signal, progress,
      model: '/assets/3d/arch.glb',
      quality: small ? PHONE : DESKTOP,
      settle: milliseconds(section, '--motion-duration-signature'),
      onLive: (live) => this.live.set(live),
      onTooSlow: () => this.wanted.set(false),
    });

    const follow = () => stage.setProgress(progress());
    window.addEventListener('scroll', follow, { passive: true, signal });

    const size = new ResizeObserver(() => {
      stage.resize();
      follow();
    });
    size.observe(box);
    const seen = new IntersectionObserver((entries) => stage.setVisible(entries.at(-1)?.isIntersecting ?? true));
    seen.observe(box);
    signal.addEventListener('abort', () => {
      size.disconnect();
      seen.disconnect();
    }, { once: true });
  }
}
```

```css
/* The stage keeps its place while the text runs over it. No library moves or pins anything here. */
.hero { display: grid; color: var(--color-text-primary); }
.hero__stage { grid-area: 1 / 1; align-self: start; position: sticky; inset-block-start: 0; block-size: 100lvh; overflow: clip; }
.hero__still, .hero__canvas { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; display: block; }
.hero__still { object-fit: cover; }
.hero__canvas { opacity: 0; transition: opacity var(--motion-duration-reveal) var(--motion-easing-enter); }
.hero__canvas.is-live { opacity: 1; }
.hero__text { grid-area: 1 / 1; position: relative; }
.hero__chapter { min-block-size: 100svh; display: grid; align-content: end; }
/* The veil belongs to the words and moves with them. It is soft at both ends, so no edge crosses the picture. */
.hero__words { display: grid; justify-items: start; gap: 12px; padding: 120px clamp(20px, 6vw, 96px) 88px;
  background: linear-gradient(to top, rgb(10 14 22 / 0), rgb(10 14 22 / 0.72) 88px calc(100% - 120px), rgb(10 14 22 / 0)); }
/* Without movement nothing needs a long way: the chapters stand close together. */
@media (prefers-reduced-motion: reduce) { .hero__chapter:not(:first-child) { min-block-size: 0; } }
:root:is([data-ak-pref-motion='reduce'], [data-ak-motion='quiet']) .hero__chapter:not(:first-child) { min-block-size: 0; }
```

- **Order:** the still picture and all text are in the prerendered HTML. After the page has loaded and the browser is free: ask for WebGL 2, then load three.js, then the model, then compile, then draw, and only then show the canvas. A device without WebGL 2 downloads nothing of it (checked).
- **It opens where the reader is.** `createStage` asks for the progress before the first picture. Without that, somebody who has scrolled on while it loaded sees the camera fly through the whole way.
- **Every fault ends at the still picture, without an alert.** A missing model, a cut connection or a library that does not load goes to `Recorder.report()` of the starter application (`apps/web/src/app/recorder.ts`): recorded, not shown. `ErrorHandler` would show the reader the red alert for a broken page.
- **The canvas is decoration:** `aria-hidden="true"`. The picture carries the `alt`, the text lies in the page and never in the canvas.
- **No scene code on the server:** `afterRenderEffect` runs in the browser only, and only `hero-stage.ts` and `hero-haze.ts` name three.js. In `hero.ts` it is `import type`, which leaves no trace in the build.
- **`section`, not the window,** gives the progress. The page scrolls as always; the scene only reads how far it is.
- **Direction:** the camera path is the same in Arabic and English, because a place has no reading direction. The text side changes through the CSS. Look at both: the text must not cover the subject.
- **The veil behind the text** belongs to the words and moves with them, soft at both ends. A dark area for each chapter shows a hard line across the picture where two of them meet.

**The still picture comes out of the scene,** so that nobody sees the change. While you make it, return `renderer`, `scene` and `camera` from `createStage` and put the result on `window` as `stage`. Then run this in the page through Playwright, once per size, and take the three out again:

```js
const { renderer, scene, camera } = window.stage;
renderer.setSize(1600, 1000, false); // narrow: 780, 1688, in a window of 390 x 844
renderer.render(scene, camera);
const blob = await new Promise((done) => renderer.domElement.toBlob(done, 'image/webp', 0.72));
```

It gave 20 KB and 17 KB. `render` and `toBlob` belong in the same step, because the canvas is empty after the frame.

## 5. The scene

```ts
/** The 3D scene. Loaded only when it is needed: this file and hero-haze.ts are the only ones that name three.js. */
import {
  ACESFilmicToneMapping, CatmullRomCurve3, Color, DirectionalLight, Fog, HemisphereLight, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, Texture, Vector3, WebGLRenderer,
} from 'three';
import type { Material, Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createHaze } from './hero-haze';
import { FrameGuard } from './frame-guard';

/** What a device may cost: the start values, which the guard corrects. */
export interface Quality { pixelRatio: number; maxPixels: number; octaves: 0 | 2 | 4; shadowSize: number }

/** What the scene needs from the component. */
export interface StageOptions {
  canvas: HTMLCanvasElement;
  context: WebGL2RenderingContext;
  model: string;
  quality: Quality;
  /** How long the camera takes to catch up with the scroll, from the motion tokens. */
  settle: number;
  signal: AbortSignal;
  /** How far the reader is, from 0 to 1. Asked when the scene shows itself, so that it never opens with a flight. */
  progress(): number;
  /** true: the canvas shows a correct picture. false: show the still picture. */
  onLive(live: boolean): void;
  /** Even the smallest picture is too slow on this device. */
  onTooSlow(): void;
}

const ARCHES = 7;
const GAP = 4.2;

/** Builds the scene, draws the first frame and only then reports it as live. */
export async function createStage(options: StageOptions) {
  const { canvas, context, quality, signal, onLive } = options;

  const renderer = new WebGLRenderer({ canvas, context, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // Nothing that throws a shadow moves: draw the shadow once, not in every frame.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  scene.fog = new Fog(new Color('#b07a55'), 10, 46);
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  const haze = createHaze(quality.octaves);
  scene.add(haze.mesh);

  scene.add(new HemisphereLight('#8fa6c8', '#6b4a35', 1.6));
  const sun = new DirectionalLight('#ffd2a1', 4);
  sun.position.set(-9, 11, -26);
  sun.target.position.set(0, 0, -12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 50 });
  scene.add(sun, sun.target);

  const path = new CatmullRomCurve3([
    new Vector3(2.6, 1.5, 9), new Vector3(0.4, 1.6, 2), new Vector3(-0.5, 1.9, -8), new Vector3(0, 2.6, -18),
  ]);
  const look = new CatmullRomCurve3([
    new Vector3(-0.6, 2.2, -6), new Vector3(0, 2.1, -12), new Vector3(0.2, 2.4, -22), new Vector3(0, 5, -40),
  ]);
  const lookAt = new Vector3();

  let frame = 0;
  let last = 0;
  let target = 0;
  let current = 0;
  let visible = true;
  let lost = false;
  let ended = false;
  let ready = false;
  let step = 1;
  const guard = new FrameGuard();

  function resize(): void {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, quality.pixelRatio, Math.sqrt(quality.maxPixels / (width * height))) * step;
    renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false);
    camera.aspect = width / height;
    // A tall screen sees less to the sides: open the lens so that the arch stays whole.
    camera.fov = camera.aspect < 1 ? 62 : 45;
    camera.updateProjectionMatrix();
  }

  /** A new size clears the canvas, and perhaps no other frame follows: draw in the same step. */
  function resizeAndDraw(): void {
    resize();
    if (!lost && !ended) renderer.render(scene, camera);
  }

  /** The whole picture at the place where the reader is, and only then the canvas instead of the still picture. */
  function show(): void {
    current = target = options.progress();
    last = 0;
    draw(performance.now());
    onLive(true);
  }

  function draw(now: number): void {
    frame = 0;
    const gap = last ? now - last : 1000 / 60;
    // The same speed on a 60 Hz and on a 120 Hz screen; 98 % of the way after `settle`.
    current += (target - current) * (1 - Math.exp((-4 * gap) / options.settle));
    if (Math.abs(target - current) < 0.0005) current = target;
    path.getPoint(current, camera.position);
    camera.lookAt(look.getPoint(current, lookAt));
    haze.progress.value = current;
    renderer.render(scene, camera);

    if (last) {
      const verdict = guard.add(gap);
      if (verdict === 'smaller') {
        step *= 0.75;
        resizeAndDraw();
      } else if (verdict === 'full') {
        step = 1;
        resizeAndDraw();
      } else if (verdict === 'stop') {
        options.onTooSlow();
        return;
      }
    }
    if (current === target) {
      last = 0; // Arrived: no frame until the next scroll.
      guard.pause();
    } else {
      last = now;
      ask();
    }
  }

  function ask(): void {
    if (!frame && ready && visible && !lost && !ended) frame = requestAnimationFrame(draw);
  }

  function dispose(): void {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    disposeTree(scene);
    sun.dispose();
    renderer.dispose();
    // dispose() frees the content, not the context. A browser allows only a few contexts per page.
    renderer.forceContextLoss();
  }
  signal.addEventListener('abort', dispose, { once: true });

  // three.js itself stops the default action and builds its state again; the page decides what the reader sees.
  canvas.addEventListener('webglcontextlost', () => {
    if (ended) return;
    lost = true;
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    onLive(false);
  }, { signal });
  canvas.addEventListener('webglcontextrestored', () => {
    if (ended) return;
    lost = false;
    renderer.shadowMap.needsUpdate = true;
    if (ready) show(); // Back before the model is there: the end of the loading shows it.
  }, { signal });

  // Our own fetch, because it can be stopped when the reader leaves.
  const response = await fetch(options.model, { signal });
  if (!response.ok) throw new Error(`The model answered ${response.status}`);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model = await loader.parseAsync(await response.arrayBuffer(), '');
  if (signal.aborted) {
    disposeTree(model.scene);
    signal.throwIfAborted();
  }

  // Seven arches, one draw call.
  let source: Mesh | undefined;
  model.scene.updateMatrixWorld(true);
  model.scene.traverse((object) => {
    if (object instanceof Mesh) source = object;
  });
  if (!source) throw new Error('The model has no mesh');
  const arches = new InstancedMesh(source.geometry, source.material, ARCHES);
  const place = new Matrix4();
  for (let i = 0; i < ARCHES; i++) {
    arches.setMatrixAt(i, place.makeTranslation(0, 0, -i * GAP).multiply(source.matrixWorld));
  }
  arches.computeBoundingSphere();
  arches.castShadow = true;
  arches.receiveShadow = true;

  const floor = new Mesh(new PlaneGeometry(80, 120), new MeshStandardMaterial({ color: '#7a5a45', roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -30;
  floor.receiveShadow = true;
  scene.add(arches, floor);

  resize();
  path.getPoint(0, camera.position);
  camera.lookAt(look.getPoint(0, lookAt));
  await renderer.compileAsync(scene, camera); // Compiling in the first frame would stop the page.
  signal.throwIfAborted();
  ready = true;
  if (!lost) show(); // Lost while it loaded: the still picture stays until the context is back.

  return {
    setProgress(value: number): void {
      target = value;
      ask();
    },
    setVisible(value: boolean): void {
      visible = value;
      if (value) return ask();
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      guard.pause();
    },
    resize: resizeAndDraw,
    dispose,
  };
}

/** The way in for the component: progress, visible or not, a new size, the end. */
export type Stage = Awaited<ReturnType<typeof createStage>>;

/** Frees what `scene.remove()` leaves in the memory of the graphics card. */
export function disposeTree(root: Object3D): void {
  root.traverse((object) => {
    if (object instanceof InstancedMesh) object.dispose();
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat() as Material[]) {
      for (const value of Object.values(material)) {
        if (!(value instanceof Texture)) continue;
        value.dispose();
        if (value.source.data instanceof ImageBitmap) value.source.data.close();
      }
      material.dispose();
    }
  });
}
```

`hero-haze.ts` is in `shader-and-webgl-engineering.md`, `frame-guard.ts` in `3d-performance-optimization.md`.

- **Light:** one hemisphere light for the sky and one directional light that throws the shadow. Nothing that throws a shadow moves, so the shadow is drawn once. Fog hides the end of the world and ties model and sky together.
- **Camera:** two curves, one for the place and one for the point it looks at. The progress is eased by the time between frames, so it is equally fast at 60 and 120 Hz. `settle` comes from `--motion-duration-signature`.
- **Many equal things** are one `InstancedMesh`. Seven arches, floor and sky are 3 draw calls and 16,082 triangles.
- **Picture size:** never `setPixelRatio`; the manual of three.js advises strongly against it. Work out the size of the buffer and pass `false` to `setSize`, so that CSS keeps the size on the page (https://threejs.org/manual/pages/responsive.html). A new size clears the canvas, so `resizeAndDraw` draws in the same step: if the camera has just arrived, no other frame would follow and the canvas would stay black.
- **Loading:** `GLTFLoader` cannot be stopped. A `fetch` of your own with the signal can.

## 6. Clean up

`scene.remove()` frees nothing, and `material.dispose()` leaves its pictures (https://threejs.org/manual/pages/cleanup.html). `disposeTree` in the code above frees shapes, materials, pictures and their `ImageBitmap`. Then `sun.dispose()` for the shadow, `renderer.dispose()`, and `forceContextLoss()`, because a browser allows only a few contexts per page.

Checked through `renderer.info.memory`: 3 shapes and 4 pictures before, 0 and 0 after, and the context is gone. 20 times out and in, also in the middle of the loading, leaves one canvas and no error. A texture in a `uniform` is not found by `disposeTree`: free it where you make it.

## 7. The context can be lost

The system can take the graphics chip away, mostly on phones and after sleep. three.js stops the default action and builds its own state again. The page must do the rest, as in the code: show the still picture on `webglcontextlost`; on `webglcontextrestored` ask for the shadow again, draw, and show the canvas. Both can also happen while the model still loads, so the canvas appears only when two things are true: everything is `ready`, and the context is not `lost`.

Checked with the extension `WEBGL_lose_context`: lost and given back, lost twice with another window size between, lost while it loads and given back before or after the model, and lost while the page is left. The still picture stays as long as it must, and the picture after it equals the one before.

## 8. A strict content policy

A project that sends a `Content-Security-Policy` needs two additions. Both were tried:

| Missing | What happens |
|---|---|
| `'wasm-unsafe-eval'` in `script-src` | The Meshopt decoder does not start, and the still picture stays |
| `blob:` in `connect-src` | The model comes **without its pictures**, with an error in the console only |

The policy is a security setting: the owner decides, the scene does not.
