# asma's campsite

A pixel-art campsite you can walk around. Every object hides a data project.

**Play it:** https://asmabintriyaz.github.io/

## Scenes

| Scene | What's there |
|---|---|
| Camp | tent, campfire, table, cooler, moon. Drag the logs onto the fire, or hang the pot over it. Something watches from the trees when the fire is big. |
| Tent (top view) | sleeping bag, backpack, first aid kit, trail map, compass, torch, lantern, and Asma's journal: who I am, my studies, the roles I want, my stack, experience, papers and contact |
| Table | telescope, radio (click to move the antennas), walkie-talkie, pot, fish |
| Soup pot (top view) | carrot, mushroom, the soup itself |
| Telescope | the moon: every crater is a space project. Bright stars are projects too. |

## Getting around

Every clickable item has a number. Click the item, its line in the index, or press its number key (also on the phone's keypad).

## Add a project

Everything lives in [`js/projects.js`](js/projects.js). The journal's pages live in [`js/journal.js`](js/journal.js).

- Objects: edit an entry in `PROJECTS` (title, text, status, repo).
- Moon: add an entry to `MOON` and a new crater appears.
- Stars: add an entry to `STARS`.

## Run locally

Open `index.html` in a browser. Nothing to install.

## Built with

Plain HTML, CSS and JavaScript on a 320×180 canvas. Every pixel is drawn in code.
