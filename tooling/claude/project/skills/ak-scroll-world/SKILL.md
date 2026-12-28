---
name: ak-scroll-world
description: Plans and builds a marketing page where scrolling moves the visitor through a film, with a complete still page under it. Use for "scroll world", "scroll film", "scrollytelling hero", "cinematic landing page", "fly through the place as I scroll", "tie a Higgsfield video to the scroll". The same requests in Arabic count. Not for a plain reveal or the five-step sequence of the home template (ak-slice), not for choosing the look (ak-art-direction), and not for a product, admin, search, list, booking or checkout page.
---
# ak-scroll-world: one journey, and a page that is complete without it

A marketing hero where the scroll moves a camera through one place. The still page is finished first; the film comes last, only with the owner's yes to its price.
**Border:** this skill leads for the page with a scrolled film; `ak-luxury-finish` leads for the finish of a page, `ak-motion-3d` for code of motion and 3D (where the project has them).

## 1. Decide if the page earns it
All five must be yes. One no: use the free way out and stop: the scroll sequence `.ak-follow` (plain CSS) of `design/ak-default/components/TemplateWebHome/`.

| Question | Why |
|---|---|
| Is the page there to impress and explain one thing? | On a page with a task the film stands between the visitor and the task |
| Does the subject have a space or an inside: a place, a building, an object, a process? | Without a journey it is a background video that costs more |
| Are most visitors new? | A return visitor pays the wait again and gains nothing |
| Can the story be told in 3 to 5 scenes, one sentence each? | More scenes mean more seconds, weight and money |
| Is no picture of it proof of something real? | A generated place shown as the real one misleads; use real photos there |

It takes the place of the signature moment `landing-hero`, never beside `.ak-follow` or another hero sequence, and only at the level `expressive` (`design/ak-default/foundations/05-motion.md`).

## 2. Write the story and the still page (parallax-and-scroll-storytelling)
For each scene: what the visitor learns, a title and one sentence, in Arabic and in English (`ak-copy-ar-en`). Copy `.claude/skills/ak-scroll-world/assets/scroll-stage.ts` beside the page and build with stills first:
- Every word is HTML from the server: one `h1`, each scene an `li`, one button on the first screen. One stage per page.
- Put `data-ak-motion="expressive"` on an area around it. Without it the film never loads.
- Give the element after the story the `id` named in `after`, and `tabindex="-1"`.
- Films and posters go to `<app>/public/`; add `"assets": [{ "glob": "**/*", "input": "public" }]` to the build options of the app's `angular.json`. The starter app has no such folder.

Check: with JavaScript off the whole story can be read and the button works. This is the page that search engines, slow phones and people who ask for less motion get.

## 3. Draw the camera path as one take
One continuous shot of 12 to 15 seconds: no cuts, so no seams to hide and no connecting clips to pay for. The camera rests once for each scene, the first rest at second 0. No text or logo in the picture: one film serves both directions, and it is never mirrored. Keep the subject in the middle half, so the panel fits on the right (Arabic) and on the left (English). People, brands and real buildings only with permission.

## 4. Ask before anything leaves this machine
No upload, paid call, plan, top-up or publishing without the owner's yes to this one line. Free credits and free trials count as paid. Only a read-only price or balance call, which sends no file, may come first; if the price shows only by generating, ask the owner. A yes covers that line, once: a retry is a new line.

```
<stage>: <service>, <model, size, seconds>, <price and currency> of <balance> on <date>, sends <each file, or words only>, because <reason>
```

| Stage | What | Go on when |
|---|---|---|
| 1 | One wide still: the first frame, sets light and material | the owner likes the still page with it |
| 2 | One cheap, small trial of the whole path, then encoded and measured (step 5) | path and rests are right, and it is within the limits |
| 3 | The final wide take, from the approved still | no jump, no melting object, no letters |
| 4 | The phone take, 9:16. Without it phones keep the still page | the subject is whole at 390 px, and it rests at the same seconds as the wide film |

Send only what the picture needs: no client name, private photo or unreleased fact. Older prices in `.claude/skills/ak-scroll-world/references/sources.md` are not an offer. A film that the owner shot needs no stage here; sending it anywhere still needs the line. No film at all: `.ak-follow`.

## 5. Encode, on this machine
Run `ffmpeg -version` first; if it is missing, ask the owner before installing it. Read the colour tag: `ffmpeg -hide_banner -i final.mp4`, the `Video:` line. Write it as `<colour>` below: `bt709` or `smpte170m`, the same for film and poster. No tag (no such word there): find out what made the file, or make both, show the owner and record the choice; never assume in silence. A `bt2020` (HDR) source: ask for a standard one.

```bash
ffmpeg -i final.mp4 -an -vf "setparams=colorspace=<colour>:color_primaries=<colour>:color_trc=<colour>,scale=1280:-2" -c:v libx264 -preset slow -crf 26 -g 8 -keyint_min 8 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart world.mp4
ffmpeg -i world.mp4 -frames:v 1 -update 1 poster.png
ffmpeg -i poster.png -c:v libwebp -quality 75 poster.webp
```

For the phone: the same from `final-phone.mp4`, with `scale=720:-2` and `-crf 27`, to `world-phone.mp4` and `poster-phone.webp`. Limits: **wide film 3 MB, phone film 1.5 MB, first picture 150 KB.** Measure the trial at these widths, for the phone limit cropped to 9:16 and scaled to 720x1280 first; the longer, finer final will be heavier. Over a limit: shorten the take, raise `-crf` (look at the result), then `-r 24`, a smaller width, `-g 16` (check the scrolling again), a calmer scene with less fine detail; for the poster a lower `-quality`. Still over: keep the still page. The limits are not raised to fit.

**Scene times:** find the second where the picture holds for each scene, by eye in a player, check it with `ffmpeg -ss <second> -i world.mp4 -frames:v 1 -update 1 rest.png`, and give it as `at` on the scene. Between scenes the film runs evenly. Without `at` the whole film runs evenly, which fits only when the rests are evenly spaced in the film and the scenes equally high. Both films need the same rest times.

## 6. Keep these when you change the component
- The server sends the poster with `fetchpriority="high"` and no film; the load starts in the browser when the story is near.
- The page scrolls as always: no caught wheel, no smooth scrolling. One seek at a time.
- The still page stays with less motion, another level, save data, a 2G or 3G line, a refusal to play, a failed load or a damaged film.
- The stage is `100lvh` (covers a hidden address bar), the scenes `100svh`. Under 768 px is a phone; a phone held sideways is wider and takes the wide film.
- On destroy: stop the load and the listeners, give the object address back.
- Text stands on an opaque panel and is never faded out. The skip link keeps the page's own address: a bare `#id` leaves the page because of `<base href="/">`. It drops a trailing slash (`/en/` gives `/en#after`), so the server answers both with the same page, also without JavaScript.
- The film is hidden from screen readers and takes no focus. A content policy needs `media-src blob:`, and `connect-src` for the film's host.

## 7. Prove it
In a real browser, with the film you ship:

| Check | Passes when |
|---|---|
| Film blocked, JavaScript off | all scenes, the `h1` and the button are there |
| Reduced motion | no request for the film |
| Poster, then the film's first frame | no visible step in colour or place |
| Arabic and English, 390 and 1280 px | button whole on the first screen, no sideways scroll, panel never covers the subject at a rest |
| Scroll down and up, fast | the film follows and comes to rest |
| Leave and return ten times | memory and video elements do not climb (click inside the page: a test tool's handles keep elements alive) |
| Skip link by keyboard, 200 % text | same address, lands after the story; no cut line |
| Slowed phone profile | largest picture is the poster, 2.5 s or less; layout shift 0.1 or less |
| Real iPhone and Android | no white flashes, no strip under the film as the address bar hides; low power mode shows the still page |

An emulated phone does not count for the last row.

## Hand over

```
Story: <scenes, one line each>. Look at: <address>; still page: the same with reduced motion
Spent: <price per stage with date, total>. Weight: poster <KB>, film <MB>, phone film <MB>
Not tried: <phones, browsers>. Better than the still page? <one honest sentence>
```

Common mistakes: buying the film before the still page is approved; six clips and five connecting clips where one take does; text drawn by the script, so search engines and screen readers get an empty page; keeping the film because it was paid for.
