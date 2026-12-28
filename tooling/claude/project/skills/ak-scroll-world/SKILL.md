---
name: ak-scroll-world
description: Plans and builds a marketing page where scrolling moves the visitor through a film, with a complete still page under it. Use for "scroll world", "scroll film", "scrollytelling hero", "cinematic landing page", "fly through the place as I scroll", "tie a Higgsfield video to the scroll". The same requests in Arabic count. Not for a plain reveal or the five-step sequence of the home template (ak-slice), not for choosing the look (ak-art-direction), and not for a product, admin, search, list, booking or checkout page.
---
# ak-scroll-world: one journey, and a page that is complete without it

A marketing hero where the scroll moves a camera through one place. The still page is finished first; the film comes last, only with the owner's yes to its price.
**Border:** this skill leads for the page with a scrolled film; `ak-luxury-finish` leads for the finish of a page, `ak-motion-3d` for code of motion and 3D (where the project has them).

## 1. Decide if the page earns it
All five must be yes. One no: use the free way out, the scroll sequence `.ak-follow` of the home template (plain CSS), and stop.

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

- Every word is HTML from the server: one `h1`, each scene an `li`, one button on the first screen.
- Put `data-ak-motion="expressive"` on an area around it. Without it the film never loads.
- Give the element after the story the `id` named in `after`, and `tabindex="-1"`.
- Films and posters go to `<app>/public/`; add `"assets": [{ "glob": "**/*", "input": "public" }]` to the build options of the app's `angular.json`. The starter app has no such folder.

Check: with JavaScript off the whole story can be read and the button works. This is the page that search engines, slow phones and people who ask for less motion get.

## 3. Draw the camera path as one take
One continuous shot of 12 to 15 seconds: no cuts, so no seams to hide and no connecting clips to pay for. Note the second at which the camera rests on each scene. No text or logo in the picture: one film serves both directions, and it is never mirrored. Keep the subject in the middle half, so the panel fits on the right (Arabic) and on the left (English). People, brands and real buildings only with permission.

## 4. Ask before every spend
No paid generation, upscale or retry without the owner's yes to this one line. A yes covers that line, once. Take the price from the service on the same day and write the date; older prices in `.claude/skills/ak-scroll-world/references/sources.md` are not an offer.

```
<stage>: <model, size, seconds>, <price> on <date> of <balance>, because <one reason>
```

| Stage | What | Go on when |
|---|---|---|
| 1 | One wide still: the first frame, sets light and material | the owner likes the still page with it |
| 2 | One cheap, small trial of the whole path | path, speed and rests are right |
| 3 | The final wide take, from the approved still | no jump, no melting object, no letters |
| 4 | The phone take, 9:16. Without it phones keep the still page | the subject is whole at 390 px |

Send the service only what the picture needs: no client name, private photo or unreleased fact. No service, money or yes: a film that the owner shot goes through steps 5 and 6. No film at all: `.ak-follow`.

## 5. Encode
`-g 8` puts a full picture every 8 frames, so a jump to any moment is quick. Cut the poster from the encoded film, so nothing moves when the film takes over.

```bash
ffmpeg -i final.mp4 -an -vf "scale=1280:-2" -c:v libx264 -preset slow -crf 26 -g 8 -keyint_min 8 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart world.mp4
ffmpeg -i final-phone.mp4 -an -vf "scale=720:-2" -c:v libx264 -preset slow -crf 27 -g 8 -keyint_min 8 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart world-phone.mp4
ffmpeg -i world.mp4 -frames:v 1 poster.png
ffmpeg -i poster.png -c:v libwebp -quality 75 poster.webp
```

Repeat the last two lines for the phone film. Limits: **wide film 3 MB, phone film 1.5 MB, first picture 150 KB.** Over a limit: shorten the take, then raise `-crf`. Never a row of single pictures instead.

## 6. Keep these when you change the component
- The server sends the poster with `fetchpriority="high"` and no film; the load starts in the browser when the story is near.
- The page scrolls as always: no caught wheel, no smooth scrolling. One seek at a time.
- The still page stays with less motion, another level, save data, a 2G or 3G line, a refusal to play, a failed load.
- On destroy: stop the load and the listeners, give the object address back.
- Text stands on an opaque panel and is never faded out. The skip link keeps the page's own address: a bare `#id` leaves the page because of `<base href="/">`.
- The film is hidden from screen readers and takes no focus. A content policy needs `media-src blob:`.

## 7. Prove it
In a real browser, with the film you ship:

| Check | Passes when |
|---|---|
| Film blocked, JavaScript off | all scenes, the `h1` and the button are there |
| Reduced motion | no request for the film |
| Arabic and English, 390 and 1280 px | button whole on the first screen, no sideways scroll, panel never covers the subject at a rest |
| Scroll down and up, fast | the film follows and comes to rest |
| Leave and return ten times | memory and video elements do not climb (click inside the page: a test tool's handles keep elements alive) |
| Skip link by keyboard, 200 % text | same address, lands after the story; no cut line |
| Slowed phone profile | largest picture is the poster, 2.5 s or less; layout shift 0.1 or less |
| Real iPhone and Android | no white flashes; low power mode shows the still page |

An emulated phone does not count for the last row.

## Hand over

```
Story: <scenes, one line each>. Look at: <address>; still page: the same with reduced motion
Spent: <price per stage with date, total>. Weight: poster <KB>, film <MB>, phone film <MB>
Not tried: <phones, browsers>. Better than the still page? <one honest sentence>
```

Common mistakes: buying the film before the still page is approved; six clips and five connecting clips where one take does; text drawn by the script, so search engines and screen readers get an empty page; keeping the film because it was paid for.
