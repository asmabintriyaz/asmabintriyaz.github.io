// The story layer: save/continue, settings, sound, the dialogue box, the title menu.
// Loaded after game.js and the page files; it decides which page to open first.
{
const E = window.ENGINE, $ = id => document.getElementById(id);

/* ---------- save (localStorage; never required, the site works without it) ---------- */
const KEY = 'asmaCamp.v1';
const VOL = { snow: .6, fire: .7, phone: .6, car: .6, radio: .7 };
const DEF = { scene: null, seen: {}, set: { sound: false, crt: true, speed: 'normal', reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, vol: { ...VOL } } };
let SAVE = DEF;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) SAVE = { ...DEF, ...s, seen: { ...s.seen }, set: { ...DEF.set, ...s.set, vol: { ...VOL, ...(s.set && s.set.vol) } } }; } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };

/* ---------- sound: made in the browser, no audio files. Off until the visitor turns it on ---------- */
let ac = null, bus, wind, fireBus, hum, G = {};   // G: one volume knob per sound group (snow, fire, phone, car)
function noiseBuf() { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function loop(buf) { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
function audioOn() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const nb = noiseBuf();
    bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination);
    for (const k in VOL) { G[k] = ac.createGain(); G[k].gain.value = SAVE.set.vol[k]; G[k].connect(bus); }
    // wind: band-passed noise that swells slowly
    const wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .6;
    wind = ac.createGain(); wind.gain.value = .05; loop(nb).connect(wf); wf.connect(wind); wind.connect(G.snow);
    // fire: a low roar under the crackles
    const ff = ac.createBiquadFilter(); ff.type = 'lowpass'; ff.frequency.value = 260;
    fireBus = ac.createGain(); fireBus.gain.value = 0; loop(nb).connect(ff); ff.connect(fireBus); fireBus.connect(G.fire);
    // engine idling on the title page
    const o = ac.createOscillator(), of = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 36; of.type = 'lowpass'; of.frequency.value = 110;
    hum = ac.createGain(); hum.gain.value = 0; o.connect(of); of.connect(hum); hum.connect(G.car); o.start();
  }
  ac.resume(); bus.gain.setTargetAtTime(SAVE.set.sound ? .9 : 0, ac.currentTime, .3);
}
function blip(f, len, g, type, at, out) { if (!ac || !SAVE.set.sound) return; const t0 = ac.currentTime + (at || 0), o = ac.createOscillator(), v = ac.createGain(); o.type = type || 'square'; o.frequency.value = f; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + .004); v.gain.setValueAtTime(g, t0 + len * .8); v.gain.exponentialRampToValueAtTime(.0001, t0 + len); o.connect(v); v.connect(out || bus); o.start(t0); o.stop(t0 + len + .01); }
// phone: "ting ting ting", three bell notes climbing from normal pitch to high
function ting(f, at) {
  const t0 = ac.currentTime + at;
  for (const [mult, g, type] of [[1, .07, 'triangle'], [2, .018, 'sine'], [3.01, .008, 'sine']]) {   // a little shimmer on top, like a bell
    const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f * mult;
    v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + .005); v.gain.exponentialRampToValueAtTime(.0001, t0 + .42);
    o.connect(v); v.connect(G.phone); o.start(t0); o.stop(t0 + .45);
  }
}
function ping() { if (!SAVE.set.sound) return; audioOn(); [880, 1175, 1568].forEach((f, i) => ting(f, i * .14)); }   // A5 → D6 → G6
function key() { if (!SAVE.set.sound) return; audioOn(); blip(1046, .06, .04, 'square', 0, G.phone); }
function crackle() { if (!ac) return; const n = ac.createBufferSource(), b = ac.createBuffer(1, 600, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; n.buffer = b; const g = ac.createGain(); g.gain.value = .12 + Math.random() * .2; n.connect(g); g.connect(G.fire); n.start(); }
const FIRE_SCENES = { camp: 1, table: .45, pot: .3 };
setInterval(() => {   // keep the soundscape matched to the page you're on
  if (!ac || !SAVE.set.sound) return; const sc = E.scene(), near = FIRE_SCENES[sc] || 0, lvl = E.fire();
  fireBus.gain.setTargetAtTime(near * (.04 + lvl * .03), ac.currentTime, .4);
  hum.gain.setTargetAtTime(sc === 'title' ? .05 : sc === 'car' ? (E.state.engine || 0) * .1 : 0, ac.currentTime, .6);
  radioTick(sc === 'car' && E.state.radio);
  ambience(sc);
  wind.gain.setTargetAtTime(sc === 'tent' || sc === 'store' || sc === 'car' || sc === 'crash' ? .015 : .04 + .02 * Math.sin(Date.now() / 3000), ac.currentTime, .8);
  if (near && Math.random() < near * lvl * .18) crackle();
}, 120);
addEventListener('pointerdown', () => { if (SAVE.set.sound) audioOn(); }, { once: true });
document.addEventListener('click', e => { if (e.target.closest('#tm button, #st button, #menu')) blip(520, .05, .03); });


/* ---------- the car radio: an old song nobody can name. Synthesised, not a recording:
   chords, bass, a drum machine and a voice singing gibberish, squeezed through a tinny old speaker ---------- */
let rv = null;
const VOWELS = [[730, 1090], [530, 1840], [270, 2290], [570, 840], [300, 870], [660, 1720], [640, 1190]];   // ah eh ee aw oo a uh
const NOTE = n => 440 * 2 ** ((n - 69) / 12);
const PROG = [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]];      // G  Em  C  D, the oldest trick in the book
const BEAT = 60 / 84;                                                       // 84 bpm, a slow sway
function radioNodes() {
  const mix = ac.createGain(); mix.gain.value = .55;
  const shp = ac.createWaveShaper(), cur = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 128 - 1; cur[i] = Math.tanh(v * 2); } shp.curve = cur;
  const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 2800;
  const out = ac.createGain(); out.gain.value = 0;
  mix.connect(shp); shp.connect(hp); hp.connect(lp); lp.connect(out); out.connect(G.radio);
  const hiss = ac.createGain(); hiss.gain.value = .015; const hf = ac.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 1900; hf.Q.value = .6; loop(noiseBuf()).connect(hf); hf.connect(hiss); hiss.connect(out);
  // the singer: a buzzy voice through two vowel filters, with a slow vibrato
  const o = ac.createOscillator(); o.type = 'sawtooth';
  const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 5.2; vg.gain.value = 2.2; vib.connect(vg); vg.connect(o.frequency); vib.start();
  const f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.Q.value = 6; f2.Q.value = 8;
  const g2 = ac.createGain(); g2.gain.value = .5; const env = ac.createGain(); env.gain.value = 0;
  o.connect(f1); o.connect(f2); f2.connect(g2); f1.connect(env); g2.connect(env); env.connect(mix); o.start();
  return { mix, out, o, f1, f2, env, next: 0, bar: 0, on: false };
}
function tone(f, t, len, g, type, dest) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .02); v.gain.setTargetAtTime(0, t + len * .6, len * .25); o.connect(v); v.connect(dest); o.start(t); o.stop(t + len + .5); }
function hit(t, kind) {
  if (kind === 'k') { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); v.gain.setValueAtTime(.5, t); v.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(v); v.connect(rv.mix); o.start(t); o.stop(t + .25); return; }
  const n = ac.createBufferSource(), len = kind === 's' ? .18 : .04, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  n.buffer = b; const f = ac.createBiquadFilter(); f.type = kind === 's' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 's' ? 1800 : 6000; const v = ac.createGain(); v.gain.value = kind === 's' ? .35 : .08;
  n.connect(f); f.connect(v); v.connect(rv.mix); n.start(t);
}
function bar(t) {   // one bar: a chord, the bass on 1 and 3, kick and snare, hats on the eighths, and a sung line
  const ch = PROG[rv.bar % 4], { o, f1, f2, env } = rv;
  for (const n of ch) tone(NOTE(n + 12), t, BEAT * 3.6, .05, 'triangle', rv.mix);
  tone(NOTE(ch[0] - 12), t, BEAT * 1.6, .22, 'triangle', rv.mix); tone(NOTE(ch[0] - 12), t + BEAT * 2, BEAT * 1.6, .2, 'triangle', rv.mix);
  hit(t, 'k'); hit(t + BEAT * 2, 'k'); hit(t + BEAT, 's'); hit(t + BEAT * 3, 's');
  for (let i = 0; i < 8; i++) hit(t + i * BEAT / 2, 'h');
  // the melody: chord tones and neighbours, mostly stepwise, a held note at the end of every other bar
  let s = t, deg = rv.last ?? 0;
  const scale = [55, 57, 59, 62, 64, 67, 69];
  const steps = rv.bar % 2 ? [1, 1, .5, .5, 1] : [.5, .5, 1, .5, .5, 1];
  for (const len of steps) {
    deg = Math.max(0, Math.min(scale.length - 1, deg + [-1, 0, 1, 1, -1, 2, -2][Math.random() * 7 | 0]));
    if (len === 1 && Math.random() < .5) { const c = ch[Math.random() * 3 | 0] + 12; deg = scale.reduce((b, n, i) => Math.abs(n - c) < Math.abs(scale[b] - c) ? i : b, 0); }
    const d = len * BEAT, f = NOTE(scale[deg] - 12 + 12), v = VOWELS[Math.random() * VOWELS.length | 0];
    if (Math.random() < .12) { s += d; continue; }   // a breath
    o.frequency.setTargetAtTime(f, s, .025);
    f1.frequency.setTargetAtTime(v[0], s, .03); f2.frequency.setTargetAtTime(v[1], s, .03);
    env.gain.setValueAtTime(0, s); env.gain.linearRampToValueAtTime(.5, s + .04); env.gain.setValueAtTime(.42, s + d * .75); env.gain.linearRampToValueAtTime(0, s + d * .98);
    s += d;
  }
  rv.last = deg; rv.bar++;
  return t + BEAT * 4;
}
function radioTick(want) {
  if (!ac) return;
  if (want && !rv) rv = radioNodes();
  if (!rv) return;
  if (want !== rv.on) { rv.on = want; rv.out.gain.setTargetAtTime(want ? 1 : 0, ac.currentTime, .05); if (want) rv.next = ac.currentTime + .1; else blip(90, .08, .06, 'square'); }
  while (want && rv.next < ac.currentTime + 1.5) rv.next = bar(Math.max(rv.next, ac.currentTime + .05));
}
// the jumpscare: a slammed low chord, a burst of static, a screech that falls away
function scare() {
  if (!SAVE.set.sound) return; audioOn(); const t = ac.currentTime, out = ac.createGain(); out.gain.value = .5; out.connect(bus);
  for (const f of [55, 58.3, 61.7, 82.4]) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; v.gain.setValueAtTime(.18, t); v.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.connect(v); v.connect(out); o.start(t); o.stop(t + 1.7); }
  const sc = ac.createOscillator(), sv = ac.createGain(); sc.type = 'sawtooth'; sc.frequency.setValueAtTime(1400, t); sc.frequency.exponentialRampToValueAtTime(260, t + .9); sv.gain.setValueAtTime(.12, t); sv.gain.exponentialRampToValueAtTime(.001, t + 1); sc.connect(sv); sv.connect(out); sc.start(t); sc.stop(t + 1.1);
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .9, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  n.buffer = b; const nv = ac.createGain(); nv.gain.value = .35; n.connect(nv); nv.connect(out); n.start(t);
}
// the growl: something huge breathing out through its teeth, low and rough, with a voice under it that isn't quite a voice
function growl() {
  if (!SAVE.set.sound) return; audioOn(); const t = ac.currentTime, len = 3.2, out = ac.createGain(); out.connect(bus);
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(.55, t + .4); out.gain.setValueAtTime(.55, t + len - .8); out.gain.linearRampToValueAtTime(0, t + len);
  const shp = ac.createWaveShaper(), cur = new Float32Array(512); for (let i = 0; i < 512; i++) { const v = i / 256 - 1; cur[i] = Math.tanh(v * 5); } shp.curve = cur; shp.connect(out);
  const flutter = ac.createOscillator(), fg = ac.createGain(); flutter.frequency.value = 11; fg.gain.value = .5; flutter.connect(fg);
  const am = ac.createGain(); am.gain.value = .5; fg.connect(am.gain); am.connect(shp);               // the rattle in its throat
  for (const [f, type, gv] of [[48, 'sawtooth', .35], [71, 'sawtooth', .22], [97, 'square', .08]]) {
    const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .78, t + len);
    const wob = ac.createOscillator(), wg = ac.createGain(); wob.frequency.value = 3 + Math.random() * 3; wg.gain.value = f * .06; wob.connect(wg); wg.connect(o.frequency); wob.start(t); wob.stop(t + len);
    v.gain.value = gv; o.connect(v); v.connect(am); o.start(t); o.stop(t + len);
  }
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
  n.buffer = b; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; const nv = ac.createGain(); nv.gain.value = .5; n.connect(lp); lp.connect(nv); nv.connect(am); n.start(t);
  flutter.start(t); flutter.stop(t + len);
}
// the cut to black: something heavy, then nothing
function thud() { if (!SAVE.set.sound) return; audioOn(); const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(28, t + .5); v.gain.setValueAtTime(.6, t); v.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(v); v.connect(bus); o.start(t); o.stop(t + .8); }
// menu sounds: a tick when you move, a two-note ding when you pick
function uiTick() { if (!SAVE.set.sound) return; audioOn(); blip(1180, .035, .025, 'square'); }
function uiPick() { if (!SAVE.set.sound) return; audioOn(); blip(1318, .09, .035, 'triangle'); setTimeout(() => blip(1760, .14, .035, 'triangle'), 70); }
// the pack: cardboard flap and a soft tap
function pack(open) {
  if (!SAVE.set.sound) return; audioOn();
  const n = ac.createBufferSource(), len = open ? .09 : .05, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) { const s = i / d.length; d[i] = (Math.random() * 2 - 1) * (open ? (s < .3 ? 1 : .35) * (1 - s) : (1 - s) ** 3); }
  n.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = open ? 2200 : 900; f.Q.value = .8; const g = ac.createGain(); g.gain.value = .35;
  n.connect(f); f.connect(g); g.connect(G.fire); n.start();
  blip(open ? 320 : 180, .05, .05, 'triangle');
}
// the shop bell over the door: two bright notes ringing out
function bell() { if (!SAVE.set.sound) return; audioOn(); for (const [f, d] of [[1568, 0], [2093, .06], [1568, .32], [2093, .38]]) blip(f, .5, .04, 'triangle', d); }
// the horn: two flat, slightly sour notes together
function honk() { if (!SAVE.set.sound) return; audioOn(); for (const f of [349, 440]) { const o = ac.createOscillator(), v = ac.createGain(), lf = ac.createBiquadFilter(); o.type = 'square'; o.frequency.value = f; lf.type = 'lowpass'; lf.frequency.value = 1500; v.gain.setValueAtTime(0, ac.currentTime); v.gain.linearRampToValueAtTime(.06, ac.currentTime + .01); v.gain.setValueAtTime(.06, ac.currentTime + .3); v.gain.linearRampToValueAtTime(0, ac.currentTime + .36); o.connect(lf); lf.connect(v); v.connect(G.car); o.start(); o.stop(ac.currentTime + .4); } }
// the lighter: the wheel scratching, a spark, then the soft hiss of the flame
function flick() {
  if (!SAVE.set.sound) return; audioOn();
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 1.4, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) { const s = i / ac.sampleRate; d[i] = (Math.random() * 2 - 1) * (s < .06 ? (Math.random() < .3 ? 1 : .2) : s < .1 ? .7 : .12 * Math.max(0, 1 - (s - .1) / 1.3)); }
  n.buffer = b; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1400; const g = ac.createGain(); g.gain.value = .3;
  n.connect(f); f.connect(g); g.connect(G.fire); n.start();
}

/* ---------- the sound panel: top right on every page, so the radio can always be shut up ---------- */
function renderSnd() {
  const inCar = E.scene() === 'car';
  $('sndl').innerHTML = `<li><span>Sound</span><span class="ops"><button data-snd="0" aria-pressed="${!SAVE.set.sound}">off</button><button data-snd="1" aria-pressed="${SAVE.set.sound}">on</button></span></li>`
    + (inCar ? `<li><span>Car radio</span><span class="ops"><button data-rad="0" aria-pressed="${!E.state.radio}">off</button><button data-rad="1" aria-pressed="${!!E.state.radio}">on</button></span></li>` : '')
    + MIX.map(([m, t]) => `<li class="sl"><label><span>${CAP(t)}</span><input type="range" min="0" max="1" step="0.05" data-m="${m}" value="${SAVE.set.vol[m]}"></label></li>`).join('');
}
$('sndb').addEventListener('click', () => { const open = $('sndp').hidden; $('sndp').hidden = !open; $('sndb').setAttribute('aria-expanded', open); if (open) renderSnd(); });
$('sndl').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.snd != null) { SAVE.set.sound = b.dataset.snd === '1'; store(); applySet(); if (SAVE.set.sound) audioOn(); }
  if (b.dataset.rad != null) { E.state.radio = b.dataset.rad === '1'; E.state.radioToggled && E.state.radioToggled(); }
  renderSnd();
});
addEventListener('pointerdown', e => { if (!$('sndp').hidden && !e.target.closest('#sndp, #sndb')) { $('sndp').hidden = true; $('sndb').setAttribute('aria-expanded', false); } });

/* ---------- ambience: steam hissing out of the engine, crickets, footsteps in snow, a fluorescent hum ---------- */
let amb = null;
function ambience(sc) {
  if (!ac) return;
  if (!amb) {
    const hiss = ac.createGain(); hiss.gain.value = 0; const hf = ac.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 2500; loop(noiseBuf()).connect(hf); hf.connect(hiss); hiss.connect(G.car);
    const hum = ac.createGain(); hum.gain.value = 0; for (const f of [60, 120, 180]) { const o = ac.createOscillator(); o.frequency.value = f; const g = ac.createGain(); g.gain.value = f === 120 ? .5 : .25; o.connect(g); g.connect(hum); o.start(); } hum.connect(G.snow);
    amb = { hiss, hum, cricket: 0, step: 0 };
  }
  amb.hiss.gain.setTargetAtTime(sc === 'crash' ? .05 : 0, ac.currentTime, .5);
  amb.hum.gain.setTargetAtTime(sc === 'store' ? .012 : sc === 'forecourt' ? .008 : 0, ac.currentTime, .5);
  const now = ac.currentTime;
  if (sc === 'walk' && now > amb.cricket && SAVE.set.sound) {   // a cricket: a quick burst of high chirps, then quiet
    const f = 4200 + Math.random() * 600; for (let i = 0; i < 3; i++) blip(f, .03, .012, 'sine', i * .06, G.snow);
    amb.cricket = now + .5 + Math.random() * 1.4;
  }
  if ((sc === 'walk' || sc === 'forecourt') && E.state.steps && now > amb.step && SAVE.set.sound) {   // boots in snow
    const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .12, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    n.buffer = b; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = ac.createGain(); g.gain.value = .3; n.connect(lp); lp.connect(g); g.connect(G.snow); n.start();
    amb.step = now + .42;
  }
}

/* ---------- settings ---------- */
const SPEED = { slow: 55, normal: 28, fast: 12, instant: 0 };
function applySet() {
  document.body.classList.toggle('crt', SAVE.set.crt);
  document.body.classList.toggle('calm', SAVE.set.reduced);
  E.OPT.reduced = SAVE.set.reduced;
  if (ac) { bus.gain.setTargetAtTime(SAVE.set.sound ? .9 : 0, ac.currentTime, .3); for (const k in G) G[k].gain.setTargetAtTime(SAVE.set.vol[k], ac.currentTime, .1); }
}
const ROWS = [
  ['sound', 'sound', [[false, 'off'], [true, 'on']]],
  ['crt', 'scanlines', [[true, 'on'], [false, 'off']]],
  ['speed', 'text speed', [['slow', 'slow'], ['normal', 'normal'], ['fast', 'fast'], ['instant', 'instant']]],
  ['reduced', 'motion', [[false, 'full'], [true, 'reduced']]]
];
const MIX = [['snow', 'snowfall & wind'], ['fire', 'fire crackle'], ['phone', 'phone'], ['car', 'car engine'], ['radio', 'radio volume']];
let mixOpen = false;
function renderSet() {
  $('stl').innerHTML = ROWS.map(([k, label, ops]) => `<li><span>${CAP(label)}</span><span class="ops">${ops.map(([v, t]) => `<button data-k="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${SAVE.set[k] === v}">${t}</button>`).join('')}</span></li>`
    + (k === 'sound' ? `<li class="mix"><details id="mixd"${mixOpen ? ' open' : ''}><summary>sound levels</summary>${MIX.map(([m, t]) => `<label><span>${t}</span><input type="range" min="0" max="1" step="0.05" data-m="${m}" value="${SAVE.set.vol[m]}"></label>`).join('')}</details></li>` : '')).join('').replace(/<label><span>([a-z])/g, (m, c) => '<label><span>' + c.toUpperCase());
}
$('stl').addEventListener('toggle', e => { if (e.target.id === 'mixd') mixOpen = e.target.open; }, true);
const onSlide = e => {
  const m = e.target.dataset.m; if (!m) return;
  SAVE.set.vol[m] = +e.target.value; store(); applySet();
};
$('stl').addEventListener('input', onSlide); $('sndl').addEventListener('input', onSlide);
const onLetGo = e => {   // let go of a slider: play a sample so you hear the level
  const m = e.target.dataset.m; if (!m || !SAVE.set.sound) return; audioOn();
  if (m === 'phone') ping(); else if (m === 'fire') { for (let i = 0; i < 4; i++) setTimeout(crackle, i * 90); }
};
$('stl').addEventListener('change', onLetGo); $('sndl').addEventListener('change', onLetGo);
$('stl').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  SAVE.set[b.dataset.k] = JSON.parse(b.dataset.v); store(); applySet(); renderSet();
  if (b.dataset.k === 'sound' && SAVE.set.sound) audioOn();
  $('stl').querySelector(`button[data-k="${b.dataset.k}"][aria-pressed="true"]`).focus();
});
function openSet() { $('tm').hidden = true; $('st').hidden = false; renderSet(); $('stl').querySelector('button[aria-pressed="true"]').focus(); }
function closeSet() { $('st').hidden = true; if (E.scene() === 'title') showMenu(); }
$('stback').addEventListener('click', closeSet);

/* ---------- dialogue: Last Report style. Only for story moments, never for projects ---------- */
let Q = [], typing = null, full = '', shown = 0, onDone = null;
function say(lines, done) { Q = lines.slice(); onDone = done || null; $('dlg').hidden = false; $('dlgc').hidden = false; next(); }
function next() {
  if (typing) { clearInterval(typing); typing = null; $('dlgt').textContent = full; $('dlg').classList.add('done'); return; }  // first press finishes the line
  if (!Q.length) return endSay();
  const l = Q.shift(), o = typeof l === 'string' ? { t: l } : l;
  $('dlgw').textContent = o.who || ''; $('dlgw').hidden = !o.who;
  full = window.CAP ? CAP(o.t) : o.t; shown = 0; $('dlg').classList.remove('done');
  const ms = SPEED[SAVE.set.speed];
  if (!ms) { $('dlgt').textContent = full; $('dlg').classList.add('done'); return; }
  $('dlgt').textContent = '';
  typing = setInterval(() => {
    shown++; $('dlgt').textContent = full.slice(0, shown);
    if (shown % 2 && full[shown - 1] !== ' ') blip(180 + Math.random() * 40, .03, .015, 'triangle');
    if (shown >= full.length) { clearInterval(typing); typing = null; $('dlg').classList.add('done'); }
  }, ms);
}
function endSay() { clearInterval(typing); typing = null; Q = []; $('dlg').hidden = true; $('dlgc').hidden = true; const f = onDone; onDone = null; f && f(); }
$('dlgc').addEventListener('click', next);
$('dlg').addEventListener('click', e => { if (e.target.id !== 'dlgskip') next(); });
$('dlgskip').addEventListener('click', e => { e.stopPropagation(); endSay(); });

/* ---------- the story so far (Phase 1: arriving at camp; the car intro replaces this later) ---------- */
const INTRO = [
  'the car gave out two miles back. the fuel light had been on since the last town.',
  'no signal out here. the phone still turns on, though. sort of.',
  "someone left a fire burning in the clearing. and notes. a lot of notes.",
  { who: 'tip', t: 'click anything with a number to read about it. dial its number on the phone to jump straight there.' }
];

/* ---------- chapters: a black card that types its title, then the page. Short on purpose: this is a portfolio ---------- */
const CHAPTERS = [
  { t: 'last cigarette', s: 'car', then: () => say(CAR_INTRO) },      // parked, smoking, radio on; then the drive
  { t: 'smoke', s: 'crash', then: () => say(['...', 'the engine\'s ticking. there\'s smoke coming off the hood.', 'it hit the brakes for me. or I hit the tree for it.', { who: 'tip', t: 'click around. when you\'re ready: get out (the green button on the door).' }]) },
  { t: 'the walk', s: 'walk', then: () => say(['crickets. in this cold.', 'down the road: a sign. 24/7. somebody\'s awake.', { who: 'tip', t: 'look around, then walk: the green button, or W.' }]) },
  { t: '24/7', s: 'store', then: () => say([{ who: 'tip', t: 'talk to the cashier (green), look around, then pay.' }]) },
  { t: 'the campsite', s: 'camp', then: () => say(INTRO) }
];
let chT = [];
function chapter(i) {
  const c = CHAPTERS[i]; if (!c || !E.has(c.s)) return;
  SAVE.seen['ch' + i] = 1; store();
  $('tm').hidden = true; $('st').hidden = true; $('chp').hidden = true; E.closeAll();
  const card = $('chc'); $('chn').textContent = 'chapter ' + (i + 1); $('cht').textContent = ''; card.hidden = false; card.classList.remove('out');
  chT.forEach(clearTimeout); chT = [];
  const ms = SAVE.set.reduced ? 0 : 70; let k = 0;
  const typeT = () => { $('cht').textContent = c.t.slice(0, ++k); if (k < c.t.length) chT.push(setTimeout(typeT, ms)); else blip(140, .25, .04, 'triangle'); };
  chT.push(setTimeout(typeT, 450));
  E.go(c.s);
  const done = () => { chT.forEach(clearTimeout); chT = []; card.classList.add('out'); chT.push(setTimeout(() => { card.hidden = true; c.then && c.then(); }, SAVE.set.reduced ? 0 : 500)); card.onclick = null; };
  card.onclick = done;
  chT.push(setTimeout(done, 450 + c.t.length * ms + 1400));
}
const firstChapter = () => CHAPTERS.findIndex(c => E.has(c.s));
function nextChapter(sc) { const i = CHAPTERS.findIndex(c => c.s === sc); for (let j = i + 1; j < CHAPTERS.length; j++) if (E.has(CHAPTERS[j].s)) return chapter(j); }
const CAR_INTRO = [
  'mile marker forty-one. or fourteen. the snow makes every sign look the same.',
  "three hours on this road and the radio's the only one who wants to talk to me.",
  { who: 'tip', t: 'click around the car. when you\'re ready: put the cigarette out (click it), turn the radio off, then drive. the ♪ button top right turns the radio off too.' }
];
function openChapters() {
  $('tm').hidden = true; $('chp').hidden = false;
  $('chl').innerHTML = CHAPTERS.map((c, i) => `<li><button data-c="${i}"${E.has(c.s) ? '' : ' disabled'}><b>${String(i + 1).padStart(2, '0')}</b> ${c.t}${E.has(c.s) ? '' : ' <i>soon</i>'}</button></li>`).join('');
  $('chl').querySelector('button:not([disabled])').focus();
}
$('chl').addEventListener('click', e => { const b = e.target.closest('button'); if (b) chapter(+b.dataset.c); });
$('chback').addEventListener('click', () => { $('chp').hidden = true; showMenu(); });

/* ---------- title menu ---------- */
function showMenu() {
  $('tm').hidden = false; $('st').hidden = true; $('chp').hidden = true;
  $('tcont').hidden = !SAVE.scene;
  ($('tcont').hidden ? $('tnew') : $('tcont')).focus({ preventScroll: true });
}
function leave(to, then) { $('tm').hidden = true; $('st').hidden = true; E.go(to); if (then) setTimeout(then, SAVE.set.reduced ? 100 : 700); }
$('tnew').addEventListener('click', () => intro(true));
$('thow').addEventListener('click', () => intro(false));
$('tchap').addEventListener('click', openChapters);
$('tcont').addEventListener('click', () => leave(SAVE.scene));
$('tset').addEventListener('click', openSet);
$('tabout').addEventListener('click', () => { $('tm').hidden = true; E.journal(() => showMenu()); });
$('tgb').addEventListener('click', () => window.GB && GB.open());

$('menu').addEventListener('click', () => { E.closeAll(); E.go('title'); });

E.onEnter(sc => {
  if (sc === 'title') showMenu(); else { $('tm').hidden = true; $('st').hidden = true; SAVE.scene = sc; store(); }
});

// the title menu behaves like a game menu: the mouse moves the cursor, every move ticks, every pick dings
$('tm').addEventListener('mouseover', e => { const b = e.target.closest('button'); if (b && document.activeElement !== b) b.focus({ preventScroll: true }); });
$('tm').addEventListener('focusin', e => { if (e.target.closest('button')) uiTick(); });
$('tm').addEventListener('click', e => { if (e.target.closest('button')) uiPick(); }, true);
$('chp').addEventListener('focusin', e => { if (e.target.closest('button')) uiTick(); });

/* ---------- how it works: the story, the phone, the objects. Before every new game (skippable), and from the menu ---------- */
let cur = 0, introThen = null;
const SL = () => [...$('intro').querySelectorAll('section')];
function intro(thenPlay) {
  introThen = thenPlay;
  $('tm').hidden = true; $('st').hidden = true; $('chp').hidden = true;
  const n = E.count(); $('icount').textContent = n;
  $('idots').innerHTML = SL().map((_, i) => `<i data-d="${i}"></i>`).join('');
  $('intro').hidden = false; slide(0);
}
function slide(i) {
  cur = i; SL().forEach((sct, k) => sct.hidden = k !== i);
  [...$('idots').children].forEach((d, k) => d.classList.toggle('on', k === i));
  $('inext').textContent = i === SL().length - 1 ? (introThen ? 'start >' : 'done >') : 'next >';
  const k = SL()[i].dataset.s; if (k === '1') buildPhone(); if (k === '2') buildObjects();
  requestAnimationFrame(() => requestAnimationFrame(drawLeaders));
}
function closeIntro(play) {
  $('intro').hidden = true; cancelAnimationFrame(zoomRaf);
  if (play) chapter(firstChapter()); else showMenu();
}
$('inext').addEventListener('click', () => { uiPick(); cur < SL().length - 1 ? slide(cur + 1) : closeIntro(introThen); });
$('iskip').addEventListener('click', () => { uiTick(); closeIntro(introThen); });
$('idots').addEventListener('click', e => { const d = e.target.closest('i'); if (d) slide(+d.dataset.d); });

// labels with leader lines, like a diagram: each label sits off to one side, a thin line runs back to the thing it names
const LEAD = [];
function label(box, target, txt, side, y, pt) {
  const l = document.createElement('div'); l.className = 'lbl ' + side; l.innerHTML = txt.replace(/<b>([a-z])/, (m, c) => '<b>' + c.toUpperCase()).replace(/<\/b> ([a-z])/, (m, c) => '</b> ' + c.toUpperCase()); l.style.top = y + '%'; box.appendChild(l);
  LEAD.push({ box, target, l, side, pt: pt || [side === 'l' ? 0 : 1, .5] });
}
function drawLeaders() {
  for (const box of document.querySelectorAll('.dia')) {
    let svg = box.querySelector('svg.lead'); if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'lead'); box.appendChild(svg); }
    const br = box.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${br.width} ${br.height}`); svg.innerHTML = '';
    for (const L of LEAD.filter(L => L.box === box)) {
      const tr = L.target.getBoundingClientRect(), lr = L.l.getBoundingClientRect();
      if (!tr.width) continue;
      const tx = tr.left - br.left + tr.width * L.pt[0], ty = tr.top - br.top + tr.height * L.pt[1];
      const lx = L.side === 'l' ? lr.right - br.left + 6 : lr.left - br.left - 6, ly = lr.top - br.top + lr.height / 2;
      const ex = L.side === 'l' ? lx + 24 : lx - 24;
      svg.innerHTML += `<polyline points="${lx},${ly} ${ex},${ly} ${tx},${ty}" /><circle cx="${tx}" cy="${ty}" r="3" />`;
    }
  }
}
addEventListener('resize', () => { if (!$('intro').hidden) drawLeaders(); });

function buildPhone() {
  const box = $('diaph'); if (box.dataset.built) return; box.dataset.built = 1;
  const ph = $('ph').cloneNode(true); ph.removeAttribute('id'); ph.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  ph.className = 'ph demo'; ph.setAttribute('aria-hidden', 'true'); ph.querySelectorAll('button').forEach(b => b.tabIndex = -1);
  const q = s2 => ph.querySelector(s2);
  q('.pt').textContent = 'red roof'; q('.pb').textContent = 'how packaging and price changed who smokes.';
  q('.po').innerHTML = '<li class="on">open repo</li>'; q('.bar span').textContent = '23:47';
  box.appendChild(ph);
  label(box, q('.pt'), '<b>the project</b> its name, up top', 'l', 4);
  label(box, q('.pb'), '<b>what it is</b> a few lines about it', 'l', 22);
  label(box, q('.po li'), '<b>open repo</b> goes straight to its GitHub repository', 'l', 42);
  label(box, q('.kc'), '<b>C</b> puts the phone away (so does Esc)', 'l', 64);
  label(box, q('.navi'), '<b>select</b> opens whatever\'s highlighted', 'r', 30);
  label(box, q('.rock'), '<b>▲ ▼</b> scroll, and move between options', 'r', 48, [1, .5]);
  label(box, q('.pad'), '<b>the keypad</b> dial any project\'s number to jump straight to it, in any chapter', 'r', 72);
}
let zoomRaf = 0;
function buildObjects() {
  const box = $('diaob');
  if (!box.dataset.built) {
    box.dataset.built = 1;
    label(box, $('zpack').querySelector('canvas'), '<b>the cigarette pack</b> clicks open and shut. the project behind it: a study of nicotine use, with its own repo', 'l', 10);
    label(box, $('zpack').querySelector('.tagd'), '<b>yellow number</b> a project. they count up in the order I built them', 'l', 46, [0, .5]);
    label(box, $('zlite').querySelector('canvas'), '<b>the lighter</b> sparks into a flame. most things react when you touch them', 'r', 8);
    label(box, $('zlite').querySelector('.tagd'), '<b>the same number</b> sits in the list along the bottom, and you can dial it on the phone', 'r', 40, [1, .5]);
    label(box, $('zgreen').querySelector('.tagd'), '<b>green</b> not a project: something you do to move the story on', 'r', 76);
  }
  // little live close-ups, drawn from the car's own art: the pack opening and shutting, the lighter catching
  const A = window.CARART, pc = $('zpack').querySelector('canvas').getContext('2d'), lc = $('zlite').querySelector('canvas').getContext('2d'), t0 = performance.now();
  const tick = now => {
    const t = (now - t0) / 1000, open = Math.floor(t / 1.4) % 2 === 0;
    pc.clearRect(0, 0, 26, 28); if (A) pc.drawImage(A.PACK[open ? 1 : 0], A.PX0 - 3, A.PY0 - 8, 25, 28, 0, 0, 25, 28);
    lc.clearRect(0, 0, 14, 32); if (A) lc.drawImage(A.PACK[0], A.LX - 4, 68, 14, 32, 0, 0, 14, 32);
    const lit = t % 2.6 > .5;
    if (lit) { const h = 8 + Math.sin(now * .03) * 2; for (let py = 0; py < h; py++) { lc.fillStyle = py < 1 ? '#bfe0ff' : py < h * .45 ? '#fff0b0' : py < h * .75 ? '#ffc04a' : '#ff7a2a'; const w = py < h * .3 ? 3 : py < h * .6 ? 4 : py < h * .85 ? 2 : 1; lc.fillRect(8 - w / 2 + Math.sin(now * .02 + py) * .6 * py / h, 13 - py, w, 1); } }
    zoomRaf = requestAnimationFrame(tick);
  };
  cancelAnimationFrame(zoomRaf); zoomRaf = requestAnimationFrame(tick);
}

/* ---------- keyboard for the story layer; game.js listens only when this is idle ---------- */
const busy = () => !$('dlg').hidden || !$('st').hidden || !$('chc').hidden || !$('intro').hidden || E.scene() === 'title';
addEventListener('keydown', e => {
  if (!$('dlg').hidden) { if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); next(); } else if (e.key === 'Escape') endSay(); return; }
  if (!$('chc').hidden) { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); $('chc').onclick && $('chc').onclick(); } return; }
  if (!$('st').hidden) { if (e.key === 'Escape') closeSet(); return; }
  if (!$('chp').hidden) { if (e.key === 'Escape') $('chback').click(); else if (/^Arrow(Up|Down)$/.test(e.key)) { const bs = [...$('chp').querySelectorAll('button:not([disabled])')], i = bs.indexOf(document.activeElement); bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length].focus(); e.preventDefault(); } return; }
  if (!$('intro').hidden) { if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); $('inext').click(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); slide(Math.max(0, cur - 1)); } else if (e.key === 'Escape') $('iskip').click(); return; }
  if (E.scene() === 'title' && !$('tm').hidden) {
    const bs = [...$('tm').querySelectorAll('button:not([hidden])')], i = bs.indexOf(document.activeElement);
    if (/^Arrow(Up|Down)$/.test(e.key)) { bs[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length].focus(); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (i < 0 ? bs[0] : bs[i]).click(); }
  }
});
window.STORY = { busy, say, settings: openSet, ping, key, flick, honk, scare, thud, growl, pack, bell, nextChapter };

/* ---------- boot ---------- */
applySet();
E.start('title');   // every link opens the title
}
