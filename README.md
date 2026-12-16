# camp port(folio)

**data, following a story.** A pixel-art horror game that's also my portfolio. Play it at **[asmabintriyaz.github.io](https://asmabintriyaz.github.io)**.

A man drives north through the snow in the middle of the night, away from something he won't name. Every numbered object in the game is one of my data projects, sitting on the thing that inspired it: the cigarette pack is a study of nicotine use, the trail map is a spatial study of bigfoot reports. Click a number and an old phone slides in with the project and a link to its repo. Dial a number on the phone to jump straight to it.

There are 51 so far (some still placeholders, filling in as I build them). They come from university, most of them from my fourth year in Data Science & AI at the University of Doha for Science and Technology. Mostly AI and machine learning, built with the help of AI tools like Claude and ChatGPT.

**In a hurry?** [asmabintriyaz.github.io/?camp](https://asmabintriyaz.github.io/?camp) skips the story and goes straight to the campsite.

## Chapters

| Chapter | Projects |
|---|---|
| [00 · Title screen](chapters/00-title) | — |
| [01 · Last cigarette](chapters/01-last-cigarette) | 1–9 |
| [02 · Smoke](chapters/02-smoke) | 10–13 |
| [03 · The walk](chapters/03-the-walk) | 14–21 |
| [04 · 24/7](chapters/04-24-7) | 22–32 |
| [05 · The campsite](chapters/05-the-campsite) | 33–51 + ??? |

Each chapter's README lists its projects with a line on each and a link to the repo.

## How it's put together

```
index.html               the page
css/style.css            all the styling
js/game.js               the engine: drawing, lighting, the phone, numbering (and the campsite scenes)
js/story.js              title menu, settings, sound, dialogue, chapters, the how-it-works slides
js/projects.js           the campsite's projects
js/journal.js            the about-me journal in the tent
js/vendor/               PDF.js, for reading the résumé in the page
chapters/00-title/       the title screen
chapters/01-last-cigarette/   the car: car.js and its projects.js
chapters/02-smoke/            the crash: crash.js, projects.js
chapters/03-the-walk/         the road and the forecourt: walk.js, projects.js
chapters/04-24-7/             the gas station: the counter, the aisle, the checkout (store.js), projects.js
chapters/05-the-campsite/     the campsite's README (its code is in js/ for now)
```

Everything is drawn in code on a 320×180 canvas: no image files. The sound (radio, wind, fire, the growl) is synthesised in the browser too.

## Adding a project

Open the chapter's `projects.js` (or `js/projects.js` for the campsite) and fill in the object's entry: a title, a line or two, and the repo link. The numbers update themselves.

## Credits

Made by **Asma Riyaz** · [GitHub](https://github.com/asmabintriyaz) · [LinkedIn](https://linkedin.com/in/asmariyaz) · [Instagram](https://www.instagram.com/sleepynerdism/)

PDF.js © Mozilla, Apache 2.0 (see `js/vendor/PDFJS-LICENSE`).
