# Illustrations

Small scenes from one place: a quiet post room. Requests travel through a tube, sheets wait in trays, folders stand on a shelf. A new drawing shows a new corner of the same room.

## Use

Copy the code of the SVG file into the page. An `<img>` cannot read the tokens, so it would have no colours. `exports/ak-components.css` holds the class `ak-illustration`: the drawing is never wider than its place, and under `dir="rtl"` it is mirrored.

React Native has no CSS variables: `react-native-svg` needs the value of each token from `exports/expo/theme.ts` in its place, and the mirroring in the app.

The files are decoration and hidden from screen readers. If a drawing tells something that the text does not say, replace `aria-hidden="true"` with `role="img"` and an `aria-label` in the language of the page.

| File | Size | Shows | For |
| --- | --- | --- | --- |
| `empty-requests.svg` | 240 × 180 | The tube, an empty tray, a stamp that waits | Empty state |
| `landing-hero.svg` | 640 × 480 | A request goes in, travels, has its place on the shelf; the answer arrives | Top of a landing page |
| `error-load.svg` | 240 × 180 | The tube broken in the middle, the capsule beside it | Error state: a page or a list that could not load |
| `offline.svg` | 240 × 180 | The tube taken apart, the capsule waiting | Offline state |
| `no-access.svg` | 240 × 180 | A closed cabinet with its lock | Permission state |
| `onboarding-send.svg` | 240 × 180 | A sheet going into the counter | First step: send a request |
| `onboarding-follow.svg` | 240 × 180 | The capsule on its way past three places | Second step: follow it |
| `onboarding-answer.svg` | 240 × 180 | The reply arrives in a tray | Third step: get the reply |

## Rules for a new drawing

1. **Size.** 4 to 3: 240 × 180 for a state or a step, 640 × 480 for a page. Put objects on whole units, large ones on steps of 4.
2. **View.** Straight from the front. Depth comes from overlap and shade only. No perspective, no isometric view.
3. **Planes.** Flat, one colour each. Corners: 0 to 2, larger only on tubes, machines and the wall.
4. **Lines.** One width, `size-stroke-icon` (1.5 px), at every size on the screen. The outline of an object is dark; a line inside an object is lighter. Every object except the subject has an outline, because high contrast drops the tints.
5. **Light.** From the top on the start side, at 45 degrees. Shade falls down and to the end side: up to 14 units on the wall, 6 to 12 inside an opening. Daylight on the wall shows the panes of a window.
6. **Base.** Everything stands on one table line from edge to edge, or hangs from the ceiling.
7. **One subject.** The strong accent marks only the thing that the picture is about: the request, the capsule, the stamp.
8. **Metal parts** use the signature colour, on at most 3% of the picture.
9. **Direction.** The story runs from start to end. The whole drawing is mirrored for Arabic, so leave out what is wrong in a mirror: a check mark, a clock, digits.

| Token | Job |
| --- | --- |
| `color-text-primary` | Outline of an object |
| `color-border-strong` | Line inside an object |
| `color-bg-surface-raised` | Paper, and light on the wall |
| `color-bg-surface-sunken` | Wall, and the inside of an object |
| `color-accent-subtle` | Furniture |
| `color-action-primary-bg`, with `color-text-on-accent` for lines on it | The subject |
| `color-signature-fill` | Metal parts |
| `color-scrim` with `fill-opacity="0.16"` | Shade |

**Not allowed:** text, digits and letters; people, faces and hands; logos and real products; gradients, blur and patterns; raw colours; pictures inside the SVG; scripts, links, styles and ids; stock art and generated images.

## Add one

1. Write the SVG by hand. Start from a file in this folder: the first line stays the same, only the size may change.
2. Add its row to `LICENSES.md` and show it on the Illustrations card (`source/previews/Illustrations.html.tpl`).
3. Run the build. It refuses every element, attribute and colour that is not on the list (`source/illustrations.ts`).
4. Look at it large and at 160 px, in four modes, in Arabic and in the demo brand.
