# Facts, sources and credit

Open this for a price, for the reason behind an `ffmpeg` option, or before the component is changed. All dates are 2026-12-28.

## Tools and libraries

| Fact | Status | Source |
|---|---|---|
| `afterNextRender` callbacks run in the browser only, never on the server (Angular 22.3.4) | VERIFIED | <https://github.com/angular/angular/blob/main/packages/core/src/render3/after_render/hooks.ts> |
| `-g` sets the group of pictures size; `-keyint_min` sets the minimum interval between IDR frames | VERIFIED | <https://ffmpeg.org/ffmpeg-codecs.html> |
| `-movflags +faststart` moves the index to the start of the file | VERIFIED | <https://ffmpeg.org/ffmpeg-formats.html> |
| `-preset`, `-crf`, `-sc_threshold 0`, `-r`, `-update 1`, `-c:v libwebp -quality` | PARTIALLY_VERIFIED: their documentation text was not read | |
| `setparams` marks the colour of the frames; the poster made from such a film has its colours in Chrome (ffmpeg 7.0.2: largest step 3 of 255 from an untagged source, against 37 without it; 12 from a tagged one) | PARTIALLY_VERIFIED: measured, documentation not read | a test run |

## What the component was tried with

Angular 22.3.4 with `@angular/ssr` 22.3.2, prerendered; Google Chrome 159 on Linux, windows of 1280 and 390 px; a test film made from `ffmpeg`'s own test pattern; a film cut to 30 % (falls back to the still page); an imitated phone address bar; a content policy with `media-src blob:`; typecheck, build, lint and code rules in a project copied from the tag `ak-default-v2.0.0`. Not tried: Safari, Firefox, any real phone, a real film, a slowed network or processor.

## Prices once seen

From the estimate tools of the Higgsfield connector, in credits. Not checked again, and they change: ask on the day of the spend. The picture quality of these models for this use was not tested.

| Stage | Model | Credits |
|---|---|---|
| Still | `nano_banana_3` 2K / `gpt_image_2_6` 2K | 0.75 / 2 |
| Trial | `seedance_2_0_mini` 720p 15 s | 15 |
| Final | `magi_2` 1080p 15 s / 24 s | 37.5 / 60 |
| Final | `seedance_2_6_flash` 1080p 15 s | 45 |
| Final | `seedance_2_6` 1080p 15 s | 240 |

## Why not single pictures

A published measurement, read and not repeated here (PARTIALLY_VERIFIED, <https://learnwithhasan.com/guide/ai-video-scroll-animation-page/>): 8 seconds at 720p, emulated phone, took 4,010 KB and 193 requests as WebP pictures, and 849 KB and 2 requests as a film.

## Credit

The idea of filmed scenes joined into one scrolled journey comes from `oso95/scroll-world` (MIT, copyright 2026 cyw); asking before each spend and the still version for low power were seen in the fork `cth9191/scroll-world` (MIT). The text and code of this skill are written new and copy nothing from them.
