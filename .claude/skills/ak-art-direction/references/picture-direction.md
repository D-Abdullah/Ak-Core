# Plan the pictures before anyone makes them
Start when the direction is written (step 3 of the skill). Keep in `.scratch/_tmp/direction/<page>/pictures.md`: the answers to part 1, the shot list, the look, each request and the licence notes. While you draw A and B, use pictures you may use already, or a drawing in token colours. Spend nothing before a direction is picked. For each picture that ships, copy its licence notes and permission into a file that Git keeps, beside the picture; of a signed paper with a person's data, write only where it is stored.

## 1. Is the picture proof?
Ask of each picture: will a visitor buy, book or visit because they believe it shows the real thing (a place, a team, a product, a dish, a room, the result of the work)?
- **Yes:** a real photograph of that exact thing. A made or stock picture there is a lie to the visitor. No photograph yet: ask for one, or leave the place out and say so.
- **No** (mood, material, a background, a comparison that nobody reads as a record): a made or free picture is fine.

## 2. Shot list
One row per picture. Before anything is built, the list holds the views the page needs. Start from four: the whole thing the page offers (a product, a place or the result of the work); it in its surroundings, where its size shows; it in use or being made; one detail. Leave one of the four out only with its reason written under the list. **No two places on a page show the same view**: another crop, colour or small turn of one shot is still that view. Check: read the View column, then put the pictures side by side; two that a visitor would call the same picture are a fault.

The row below is an example for an invented service, "Fernway", which plans calm work weeks for small teams.

| # | Place on the page | View | Subject | Wide crop | Phone crop | Text in Arabic / English | Proof? Source |
|---|---|---|---|---|---|---|---|
| 1 | First screen | Mood | One smooth stone on a pale plaster ledge: one weight at a time | 16:9, stone in the lower middle, calm wall on both sides of it | 4:5, stone in the lower third, calm wall above | Wide: right of the stone / left of the stone. Phone: above it, both | No. Made picture |

Arabic text starts at the right, English at the left, so the empty area moves with the language. Plan it now, in one of three ways:

| Way | When |
|---|---|
| One picture for both | The subject is in the middle or low, with calm area where either text can sit |
| Two pictures | When one picture cannot serve both. Two requests or two frames, so count both |
| The same picture mirrored | Last choice, and only for a made or mood picture. Never a proof picture, a person or a product. Nothing in it shows a direction: no letters, numbers, clocks, hands, traffic or logo. Save it as a second file; the page never flips a picture by itself. The light now comes from the other side: check it against the set |

Text is never inside a picture. The page writes it (skill `ak-copy-ar-en`).

## 3. One look for the whole set
Write it once. Repeat it word for word in every request, and give it to the photographer. Colour words match the colours of the theme; a model does not know token names.
```text
LOOK
Light: soft morning daylight from one window on the left, long soft shadows.
Lens: the view of a 50 mm lens, background slightly soft.
Distance: close still life, the object fills about a third of the frame height.
Colour: warm off-white and graphite, one muted teal object, low saturation.
Material: matte plaster, unglazed stone, linen.
```

## 4. Ask a model
Defaults of the owner: **Seedream** for stills, **Seedance** for film, through a connector if the project has one. Reading the connector's model list or a price is free when it sends no file; a request that makes something is a spend (part 8). A connector can name and limit models differently: what it says about its own options wins (our own experience).

The pages of BytePlus ModelArk, which offers both, under `https://docs.byteplus.com/en/docs/modelark/`, read on 2026-12-28:
- Stills: `seedream-4-0-5-0-prompt-guide` (guide), `image-generation-api` (request fields), `seedream-5-5` (newest model)
- Film: `seedance-2-5-prompt-guide` (guide), `create-video-generation-task-api` (request fields), `seedance-2-6` (newest model)

Install nothing that these pages offer. The guides are written for Seedream 4.5 and 4.0 and for Seedance 2.5; we found none for 5.5 or 2.6. For the newer models, treat the guide as PARTIALLY_VERIFIED.

### A still
What the pages say (VERIFIED for the models they name):
- Plain full sentences: subject, action, surroundings. Add style, colour, light and composition when the look matters.
- Say what the picture is for and what type it is. Few exact words beat many ornate ones.
- With a reference picture, say what to take from it and describe the new scene. For a change, say what changes and what stays.
- Several pictures in one request work on Seedream 5.0 lite, 4.5 and 4.0 only, with `sequential_image_generation` set to `auto` (off by default); ask for "a series" or "a set". The model decides how many, up to `max_images`: set it, and put that number in the line of part 8. On 5.5, 5.0 pro and 5.0 flash make one request for each picture, with the same LOOK.
- Words that must appear in the picture go in double quotes (we want none).
- English and Chinese work on all models; Arabic also on 5.5 and 5.0 pro and flash. Stay under 600 English words.
- The API adds an "AI generated" mark in the lower right unless `watermark` is `false`. Ask the owner how made pictures are declared on the page.

Our own experience, to be tried: order the parts as purpose, then subject and place, then the LOOK, then where the subject sits and which area stays calm. Say what you want ("a bare wall"), not what you fear. Leave out text, logos, brand names, names of artists or photographers, real people and anything private.
```text
A wide hero photograph for the home page of a service that plans calm work weeks.
One smooth grey stone rests on a folded teal linen cloth on a pale plaster ledge.
Light: soft morning daylight from one window on the left, long soft shadows.
Lens: the view of a 50 mm lens, background slightly soft.
Distance: close still life, the object fills about a third of the frame height.
Colour: warm off-white and graphite, one muted teal object, low saturation.
Material: matte plaster, unglazed stone, linen.
The stone sits in the lower middle of the frame. The wall above it and to its left and right is bare and even.
```

### A film
What the pages say (VERIFIED for the models they name):
- Parts in order: one sentence (subject, place, event, style, camera movement); then what happens, by shot number or by whole seconds with no gaps; then what stays the same all through.
- Describe what should happen. The negatives the guide supports are for subtitles and sound, such as "No subtitles" and "No BGM" (background music).
- Plain camera words work: push in, pull out, pan, track, orbit, one-shot or long take.
- Too little in a time span: the model invents. Too much: extra cuts or missing parts.
- Name each asset by type and upload order and say what it is for: "Image 1 is the first frame". For an exact first frame, also set the role of the still to `first_frame`. On 2.6 and 2.5 the film then gets the shape of that still (2.0 can take another shape and crops the still from the centre): a 9:16 phone take needs its own 9:16 still.
- Seedance 2.0 follows shot numbers, not seconds. Words shown in a film can come out misspelled.
- Arabic prompts also work on 2.6 and 2.5. Stay under 1,000 English words.
- A reference picture or film with a real human face cannot be uploaded directly. The `watermark` setting is `false` by default.

The camera path, its length and the phone take are set by the skill `ak-scroll-world`. Leave out what a still leaves out.
```text
One smooth grey stone on a pale plaster ledge, quiet still-life style, one continuous take with a slow push in. Image 1 is the first frame.
0s-2s: The camera rests on the wide view of the ledge and the bare wall.
2s-5s: The camera pushes in slowly toward the stone.
5s-7s: The camera rests at a middle distance, on the whole stone and its cloth.
7s-10s: The camera pushes in slowly again.
10s-12s: The camera rests close to the stone.
Light: soft morning daylight from one window on the left, long soft shadows.
Lens: the view of a 50 mm lens, background slightly soft.
Colour: warm off-white and graphite, one muted teal object, low saturation.
Material: matte plaster, unglazed stone, linen.
The stone stays still. No subtitles. No BGM.
```

## 5. Without a model
**Real photographs.** Give the photographer the shot list and the LOOK, and ask for: a wide and a tall frame of each subject; calm area where the text goes, for both languages (two frames if needed); the original full-size files, with no text and no filter baked in; written permission to use them on the website (say where else and how long); a signed permission of each person who can be recognised, and one for private places; the credit line.

**Free-licence pictures.** For each one write down: the address of its page, the author, the licence with its version and address, the date, the file name, the credit it asks for, and what you changed. Read the licence on that day. A free licence is about copyright: it does not cover the people, brands or buildings in the picture. The CC0 deed says it does not affect patent or trademark rights, nor publicity or privacy rights (<https://creativecommons.org/publicdomain/zero/1.0/>); CC BY 4.0 also asks for credit, a licence link and a note of changes (<https://creativecommons.org/licenses/by/4.0/>). Both read on 2026-12-28.

## 6. Choose from several
Put the results side by side at the size they have on the page, with the real headline in the calm area, in Arabic and in English. Look on a phone. Look once in greyscale: the subject still stands out and the text area stays calm. Put each one next to the other pictures of the set. Take the one that does the job of its row, not the prettiest. None passes: change one thing and ask the owner for a new line (part 8).

Then look at each picture of the page, a drawing or a live scene too, at the largest size at which any screen width shows it, and write that size in its row: a row without it is not done. What cannot be made well (after two tries, or without a yes to the spend) is not shipped: where it is not proof, take a free-licence photograph (part 5); else leave the place out.

## 7. Faults that reject a picture
| Fault | How to see it |
|---|---|
| Hands | Zoom to full size: count the fingers, check how they hold the thing |
| Faces | Zoom in on eyes, teeth and ears; skin like wax; a crowd with twin faces |
| Letters | Any letter or number shape, on signs, labels, screens, and a mark in the corner |
| Melted edges | Follow each outline and each place where two things touch; straight lines that bend |
| A different light | Side by side with the set: do shadows fall the same way, equally hard and warm? |
| A look anyone could use | Cover the logo: any other company could put it on their page |
| Direction after mirroring | Look again for letters, clocks, hands, traffic |
| Film only | Step through it: things that appear, vanish or change shape between frames |

## 8. Spending
No upload, no request that makes something, no plan and no top-up without the owner's yes to one line. Free credits and free trials count as paid. A yes covers that line once: a retry is a new line. Reading a price or a balance is allowed when it sends no file. A film page also follows the stages and the line of `ak-scroll-world` (step 4): write one line that holds both.

```text
Spend: <service>, <model>, <count, and size or seconds>, <price and currency> on <date>,
sends <each file, or words only>, because <reason>. Rejected: <the cheaper or free way, and why not>
```

**Size and format of the files** belong to the skill `ak-web-performance`, its part `content-media-asset-pipeline` (where the project has it).
