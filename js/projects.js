// ─────────────────────────────────────────────────────────────
//  Every project lives here. Edit this file, the game updates.
//  repo:   link to the GitHub repo
//  status: shown on the phone ("sample", "in progress", "done")
// ─────────────────────────────────────────────────────────────
const GH = 'https://github.com/asmabintriyaz';

// Chapter 5, the campsite: objects around the camp, in the tent and on the table.
// Each chapter's own projects live in its folder (chapters/01-last-cigarette/projects.js, ...)
window.PROJECTS = {
  // the ??? between the pines when the fire is high: a bonus, no number
  bonus:   { title: '??? (bonus)', text: "it followed you here.\nthe thing that drove all of this: the game itself. how camp port(folio) was made: a 320×180 canvas, every object drawn in code, every sound synthesised in the browser, built with Claude.", status: 'bonus', repo: 'https://github.com/asmabintriyaz/asmabintriyaz.github.io' },
  // camp
  fire:   { title: 'campfire tales', text: "what makes an indie horror game a hit?\nNLP on Steam reviews and tags.", status: 'sample', repo: GH },
  cooler: { title: 'colour of the year', text: "keeping trends fresh.\npredicting Pantone's Colour of the Year from runway and trend signals.", status: 'in progress', repo: GH },

  // tent
  sleep:  { title: 'night shift', text: "what happens to sleep across a night?\nREM, deep sleep and the data behind dreaming.", status: 'sample', repo: GH },
  pack:   { title: 'survival kit', text: "search and rescue in national parks.\nwhere, when and why people need saving, in aggregate.", status: 'sample', repo: GH },
  aid:    { title: 'first aid', text: "what actually goes wrong outdoors?\ninjury patterns from wilderness incident data.", status: 'sample', repo: GH },
  compass:{ title: 'true north', text: "lost at sea, lost on the trail.\nwhere do ships and hikers go missing, and why?", status: 'sample', repo: GH },
  map:    { title: 'appalachian sightings', text: "do bigfoot reports just follow black bear country?\nspatial stats on public sighting reports.", status: 'sample', repo: GH },

  // table
  radio:  { title: 'strange signals', text: "UFO reports and the radio sky.\ndo sightings cluster with launches, satellites or broadcasts?", status: 'sample', repo: GH },
  walkie: { title: 'over and out', text: "missing persons and police call data.\npatterns in aggregate. no names, no faces.", status: 'sample', repo: GH },
  pot:    { title: 'campfire soup', text: "recipes as data.\nwhat makes a dish feel comforting? ingredient networks from recipe datasets.", status: 'sample', repo: GH },
  harvest:{ title: 'harvest', text: "crop yields versus a changing climate.", status: 'sample', repo: GH },
  shroom: { title: 'safe to eat?', text: "mushroom classification, done carefully.\nwhen a wrong answer is poisonous.", status: 'sample', repo: GH },
  fish:   { title: 'catch of the day', text: "fish species classification from camera images.", status: 'sample', repo: GH }
};

// Craters on the moon (telescope view). x, y, r are in moon units: -1..1
// Add a crater = add a space project.
window.MOON = [
  { x: -0.34, y: -0.22, r: 0.22, title: 'solar flares', text: "forecasting major flares from active-region magnetic data (SWAN-SF).\nthe hard part: flares are rare.", status: 'sample', repo: GH },
  { x: 0.32,  y: 0.12,  r: 0.18, title: 'ultra high energy', text: "where do the most energetic cosmic rays come from?\nanisotropy search on Pierre Auger open data.", status: 'sample', repo: GH },
  { x: -0.08, y: 0.46,  r: 0.14, title: 'crater census', text: "1.3 million lunar craters.\nsize, spread and a crater-finding CNN.", status: 'sample', repo: GH },
  { x: 0.36,  y: -0.44, r: 0.1,  title: 'flare to aurora', text: "do big flares light up the sky?\nlag between solar flares and geomagnetic storms.", status: 'sample', repo: GH }
];

// Bright stars in the telescope view. x, y are screen pixels (320 x 180).
window.STARS = [
  { x: 96,  y: 42,  title: 'meteor showers', text: "when do the best showers peak?\nfireball reports over the years.", status: 'sample', repo: GH },
  { x: 226, y: 146, title: 'night sky', text: "light pollution versus visible stars.", status: 'sample', repo: GH }
];
