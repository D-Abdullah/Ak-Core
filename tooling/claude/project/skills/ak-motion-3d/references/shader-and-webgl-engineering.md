# Shaders that serve the design (shader-and-webgl-engineering)

Written for three.js 0.188.0 (r188) and WebGL 2, read and run on 2026-12-28. Installation and approval: `threejs-scene-engineering.md`, section 1.

## 1. First ask whether you need one

| Wish | Take |
|---|---|
| A colour gradient, a soft light behind text | CSS |
| Grain on a surface | One small picture that repeats |
| Stone, metal, glass, cloth | `MeshStandardMaterial` or `MeshPhysicalMaterial` with good light |
| A picture that opens or closes | CSS `clip-path` or `mask` |
| Sky, haze, water or light that depends on the camera or on the progress | A shader |

A shader stays when the approved design loses something without it. Take it out and look: if nobody misses it, leave it out. Write in one line what it shows; "it looks modern" is not a reason.

## 2. The example: a sky that follows the scroll

```ts
/** The sky behind the arches: a colour gradient with slow haze. It has no clock, so it costs nothing at rest. */
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from 'three';

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uSun;
  uniform float uProgress;
  varying vec3 vDirection;

  #if OCTAVES > 0
    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 345.45));
      p += dot(p, p + 34.345);
      return fract(p.x * p.y);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float haze(vec2 p) {
      float sum = 0.0;
      float size = 0.5;
      for (int i = 0; i < OCTAVES; i++) {
        sum += size * noise(p);
        p = p * 2.03 + 17.0;
        size *= 0.5;
      }
      return sum;
    }
  #endif

  void main() {
    vec3 d = normalize(vDirection);
    float height = smoothstep(-0.05, 0.55, d.y);
    vec3 color = mix(uLow, uHigh, height);
    #if OCTAVES > 0
      float bands = haze(vec2(d.x * 3.0 + uProgress * 0.6, d.y * 9.0));
      color += uLow * (bands - 0.45) * 0.5 * (1.0 - height);
    #endif
    float glow = max(dot(d, normalize(vec3(0.0, 0.16, -1.0))), 0.0);
    color += uSun * (pow(glow, 40.0) * 0.8 + pow(glow, 6.0) * 0.25);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** `octaves` 0 leaves the noise out of the compiled program: a plain gradient for small devices. */
export function createHaze(octaves: 0 | 2 | 4): { mesh: Mesh<SphereGeometry, ShaderMaterial>; progress: { value: number } } {
  const progress = { value: 0 };
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines: { OCTAVES: octaves },
    uniforms: {
      uLow: { value: new Color('#c98a5e') },
      uHigh: { value: new Color('#1b2a41') },
      uSun: { value: new Color('#ffd9a0') },
      uProgress: progress,
    },
    side: BackSide,
    depthWrite: false,
    fog: false,
  });
  return { mesh: new Mesh(new SphereGeometry(60, 32, 16), material), progress };
}
```

- **No clock.** The haze moves with `uProgress`, so the scene costs nothing while the reader reads. A sky that moves by itself would draw for as long as the page is open. If it starts by itself, lasts longer than five seconds and stands beside other content, it also needs a visible way to stop it (WCAG 2.2, 2.2.2, level A, https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). AK Default lets nothing loop except a loading sign.
- **The two `#include` lines at the end** give a `ShaderMaterial` the same tone mapping and colour space as the rest of the scene. Without them the sky does not match the model.
- **`fog: false` and `depthWrite: false`,** because the sky is behind everything.

## 3. The cheap version for phones

`defines` puts a value into the program before it is compiled. With `OCTAVES` 0 the noise is not switched off, it is not there. An `if` on a uniform would leave it in the program.

| Version | For | 585 x 1266 | 1170 x 2532 |
|---|---|---|---|
| 0, only the gradient | the step below a phone | 0.24 ms, 89 ms | 0.77 ms, 257 ms |
| 2 octaves | phone | 0.27 ms, 100 ms | 0.85 ms, 285 ms |
| 4 octaves | laptop | 0.29 ms, 102 ms | 0.97 ms, 290 ms |

Own measurement of one whole frame, first number on the graphics chip of a laptop (AMD Radeon 780M), second number with a processor that plays the graphics chip (SwiftShader). **No real phone was tried**; expect one to lie between the two. What the table does show: four times the pixels cost about three times the time, the noise costs 12 to 26 percent. **Cut pixels first, then the shader.**

Rules for the phone (house rules):

- At most 2 octaves of noise. No loop with an open end, no ray marching.
- No pass over the whole screen after the scene (bloom, depth of field, film grain). Paint the glow into the sky, as in the example.
- At most one see-through layer over the whole screen: every layer pays for all pixels again.
- Work out in the vertex shader what may be coarse, and in a picture what never changes.

## 4. Precision and traps

- WebGL 2 guarantees `highp` in the fragment shader, WebGL 1 does not (https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). This skill asks for WebGL 2 only.
- Keep the numbers in a noise function small. `sin(x) * 43758.5` breaks into stripes on some phones; the `hash` above works without `sin`.
- `pow` of a negative number, division by 0 and `normalize` of an empty vector give black or flashing spots on some devices only. Use `max(x, 0.0)`.
- Compile before the first frame with `await renderer.compileAsync(scene, camera)`. Changing a `define` later compiles again and stops the page for a moment: choose the version once, at the start.
- Never ask the graphics chip for an answer while the page runs (`readPixels`, `getError`): it stops until the chip is done.
- Errors in a shader show only in the console. Read it in the check, and look at the picture: a black sky is no error for a test.
- Colours come from the approved design. A shader cannot read CSS: pass them in as `uniform` with `new Color('#c98a5e')`, all in one place.

## 5. Text on a moving picture

The contrast must hold at every point of the way, not only in the first picture. In the test page a gradient in the CSS lies between canvas and text. Measure at the start, in the middle and at the end, in both languages, because the text lies on the other side.
