# camp port(folio)

**data, following a story.** A pixel-art horror game that's also my portfolio. Play it at **[asmabintriyaz.github.io](https://asmabintriyaz.github.io)**.

A man drives north through the snow in the middle of the night, away from something he won't name. Every numbered object in the game is one of my data projects, sitting on the thing that inspired it: the cigarette pack is a study of nicotine use, the trail map is a spatial study of bigfoot reports. Click a number and an old phone slides in with the project and a link to its repo. Dial a number on the phone to jump straight to it.

There are 51 so far (some still placeholders, filling in as I build them). They come from university, most of them from my fourth year in Data Science & AI at the University of Doha for Science and Technology. Mostly AI and machine learning, built with the help of AI tools like Claude and ChatGPT.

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
js/journal.js            the about-me journal (in the tent, and "about me" on the title)
js/guestbook.js          the guest book: draw a doodle, sign it, pin it to the wall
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

Open the chapter's `projects.js` (or `js/projects.js` for the campsite) and fill in the object's entry. The numbers update themselves.

```js
fire: { title: 'campfire tales', text: 'a line or two', status: 'done',
        stat: '91% accuracy on 40k reviews',           // the headline result, shown first on the phone
        demo: 'https://…',                            // optional: adds a "play the demo" button
        repo: 'https://github.com/asmabintriyaz/…' }  // a link to one repo shows live stars, language and last update
```

## The guest book

Visitors draw a 32×20 pixel doodle, sign it and pin it to a corkboard wall (title menu → guest book). Until it's connected, doodles stay in each visitor's own browser. To make the wall shared:

1. Make a free project at [supabase.com](https://supabase.com).
2. In its SQL editor, run:
   ```sql
   create table guestbook (
     id bigint generated always as identity primary key,
     created_at timestamptz default now(),
     name text not null check (char_length(name) between 1 and 24),
     note text check (char_length(note) <= 80),
     doodle text not null check (char_length(doodle) = 640 and doodle ~ '^[0-7]+$')
   );
   alter table guestbook enable row level security;
   create policy "anyone can read" on guestbook for select using (true);
   create policy "anyone can pin" on guestbook for insert with check (true);
   ```
3. Copy the project URL and the anon (publishable) key from Project settings → API into the top of `js/guestbook.js`.

To take a doodle down, delete its row in Supabase's table editor.

## Credits

Made by **Asma Riyaz** · [GitHub](https://github.com/asmabintriyaz) · [LinkedIn](https://linkedin.com/in/asmariyaz) · [Instagram](https://www.instagram.com/sleepynerdism/)

PDF.js © Mozilla, Apache 2.0 (see `js/vendor/PDFJS-LICENSE`).
