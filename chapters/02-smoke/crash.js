// Chapter 2, "smoke": the same driver's seat, a minute later. The car's off the road and nose-down in the trees,
// smoke pouring off the hood, one headlight left, a crack across the glass. Something big walked away from here.
// Green: get out (the door) to start walking.
{
const E = window.ENGINE, { W, H, R, poly, disc, ell, line, shade, inPoly, inEll, bake, skyBands, makePine, tr, stars, snowfall, hash, bay, rnd } = E;
const x = () => E.ctx(), A = window.CARART;
const TILT = -.075;                                   // the car sits nose-down to the right
const st = { out: false, eyes: -9e9, next: 6000 };

/* ---------- outside: big pines right up against the glass, a drift, the trunk we hit ---------- */
const view = bake(() => {
  skyBands(74); stars(0, 60);
  let sd = 8100;
  for (let i = 0; i < 26; i++) tr(makePine(40 + (hash(i, 81) * 60 | 0), E.PM, E.SM, sd++), i * 14 - 10 + hash(i, 82) * 8, 80);
  R(0, 78, W, H, '#2a3046');
  for (let px = 0; px < W; px++) for (let py = 74; py < H; py++) if (py > 80 - Math.sin(px * .03) * 4 + Math.sin(px * .11) * 2) R(px, py, 1, 1, bay(px & 3, py & 3) < (py - 74) / 60 ? '#5e6884' : '#4a5470');
  tr(makePine(150, E.PN, E.SN, 8201), 30, 120); tr(makePine(170, E.PN, E.SN, 8202), 300, 124);
  // the trunk we hit, right in front of the bonnet: rough bark, snow knocked off it
  shade(194, 0, 244, 110, (px, py) => px > 200 + Math.sin(py * .05) * 2 && px < 236 + Math.sin(py * .07) * 2, (px, py) => .25 + (px - 200) / 120 * -.6 + (hash(px >> 1, py >> 2) - .5) * .25 + (px < 206 ? .25 : 0), ['#0c0806', '#18100c', '#261a12', '#36261a', '#4a3624', '#5e4630']);
  for (let k = 0; k < 9; k++) { const sx = 204 + hash(k, 83) * 28 | 0, sy = 30 + hash(k, 84) * 60 | 0; R(sx, sy, 3, 1, '#c9cfe2'); }
  // the hood, buckled up in front of the glass
  shade(40, 74, 300, 100, inPoly([[50, 92], [120, 80], [186, 76], [214, 70], [236, 78], [290, 88], [300, 100], [40, 100]]), (px, py) => .3 + (px - 40) / 600 - (py - 74) / 60 + (Math.abs(px - 210) < 20 && py < 82 ? .2 : 0), ['#120608', '#22090e', '#3a0f17', '#561622', '#741e2c']);
  line(120, 80, 214, 70, '#8a3a44'); line(214, 70, 236, 78, '#2a0a10');
});
// a spiderweb crack across the windscreen, spreading from where the head hit it
const crack = bake(() => {
  const ox = 112, oy = 44;
  for (let k = 0; k < 11; k++) {
    let a = k / 11 * 6.28 + hash(k, 91), px = ox, py = oy;
    for (let s = 0; s < 34 + hash(k, 92) * 30; s++) { a += (hash(k, s) - .5) * .35; px += Math.cos(a) * 1.4; py += Math.sin(a) * 1.1; if (A.WIN(px | 0, py | 0)) R(px, py, 1, 1, s < 6 ? '#e8ecf6' : '#c9cfe2aa'); }
  }
  for (const rr of [6, 13, 22]) for (let a = 0; a < 6.28; a += .08) { const px = ox + Math.cos(a) * rr * 1.3, py = oy + Math.sin(a) * rr; if (hash(a * 100 | 0, rr) < .55 && A.WIN(px | 0, py | 0)) R(px, py, 1, 1, '#c9cfe288'); }
  for (let py = oy - 3; py < oy + 4; py++) for (let px = ox - 4; px < ox + 5; px++) if (hash(px, py) < .6) R(px, py, 1, 1, '#eef2fa');
});
// your phone on the passenger seat, flipped open; the warning triangle propped against the seat
const things = bake(() => {
  shade(226, 150, 250, 170, inPoly([[228, 160], [246, 156], [249, 166], [231, 170]]), (px, py) => .3 + (py < 162 ? .1 : 0), ['#050507', '#101014', '#1c1c22', '#2c2c34']);
  shade(226, 140, 250, 162, inPoly([[229, 158], [233, 142], [247, 140], [245, 156]]), () => .3, ['#050507', '#101014', '#1c1c22', '#2c2c34']);
  shade(232, 143, 246, 155, inPoly([[234, 154], [236, 145], [244, 144], [243, 153]]), () => .1, ['#060a06', '#0c140c']);
  for (let k = 0; k < 9; k++) R(232 + (k % 3) * 4, 162 + (k / 3 | 0) * 2, 2, 1, '#3a3a44');
  // a red reflective triangle with a white rim, leaning on the seat back
  const tri = (px, py, s) => { const cx = 306, by = 136, h = 26 * s; return py <= by && py >= by - h && Math.abs(px + .5 - cx) <= (py - (by - h)) * .6; };
  shade(288, 106, 320, 138, (px, py) => tri(px, py, 1) && !tri(px, py - 4, .55), (px, py) => .5 + (px < 306 ? .2 : -.1) + (hash(px, py) < .2 ? .2 : 0), ['#3a0606', '#6a0c0c', '#a01414', '#d42a22', '#f04a3a']);
  shade(288, 106, 320, 138, (px, py) => { const o = tri(px, py, 1), i = tri(px, py - 1, .9); return o && !i; }, () => .8, ['#8a8a8a', '#d8d8d8', '#ffffff']);
});

/* ---------- smoke: big soft puffs rolling off the hood ---------- */
const PUFF = Array.from({ length: 22 }, (_, i) => ({ l: i / 22 }));
const SMK = ['#3a3e4c', '#5a5e6c', '#7a7e8c', '#9a9eac', '#b8bcc8'];
function smoke(t) {   // chunky pixel smoke: each puff is dithered in 2px blocks, thinner and darker as it climbs
  for (const p of PUFF) {
    p.l += .004; if (p.l > 1) p.l -= 1;
    const l = p.l, seed = PUFF.indexOf(p);
    const cx = 214 + Math.sin(seed * 3.1) * 12 - l * 40 + Math.sin(t * .001 + seed) * 6, cy = 74 - l * 76, r = 4 + l * 19, a = .75 * (1 - l) * Math.min(1, l * 8);
    for (let py = Math.floor(cy - r) & ~1; py < cy + r; py += 2) for (let px = Math.floor(cx - r) & ~1; px < cx + r; px += 2) {
      const d = Math.hypot(px + 1 - cx, py + 1 - cy) / r; if (d > 1) continue;
      if (bay((px >> 1) & 3, (py >> 1) & 3) < a * (1 - d * d)) R(px, py, 2, 2, SMK[Math.max(0, Math.min(4, Math.floor((1 - (py - cy + r) / (2 * r)) * 2 + (1 - l) * 3)))]);
    }
  }
}

/* ---------- the one headlight: its beam goes into the trees on the left, across the tracks ---------- */
function beam(t) {
  const c = x(), fl = st.flick = (Math.random() < .04 ? .25 : .9 + Math.sin(t * .03) * .1);
  const g = c.createLinearGradient(110, 86, 10, 60); g.addColorStop(0, `rgba(255,236,190,${.28 * fl})`); g.addColorStop(1, 'rgba(255,236,190,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(112, 86); c.lineTo(0, 52); c.lineTo(0, 96); c.lineTo(112, 92); c.fill();
  // footprints: huge, far apart, walking off into the trees
  for (let k = 0; k < 6; k++) { const fx = 104 - k * 17, fy = 92 - k * 3.2, s = 1 - k * .1; ell(fx + (k % 2) * 3, fy, 4 * s, 1.6 * s, '#252a3c'); for (let toe = 0; toe < 4; toe++) R(fx - 3 * s + toe * 2 * s + (k % 2) * 3, fy - 2.4 * s, 1, 1, '#252a3c'); }
}

/* ---------- interactions ---------- */
const say = (l, d) => window.STORY && STORY.say(l, d);
function getOut() {
  if (st.out) return; st.out = true; E.refresh();
  say(['the door sticks, then gives.', 'snow up to the shins. the cold gets in everywhere.', 'there\'s a light, way down the road.'], () => { st.out = false; window.STORY && STORY.nextChapter('crash'); });
}
const objs = [
  { b: [150, 4, 110, 76], n: 'the smoke', p: 'smoke' },
  { b: [6, 54, 104, 44], at: [20, 58], n: 'the headlight', p: 'headlight' },
  { b: [40, 80, 70, 16], n: 'tracks. big ones.', nonav: 1 },
  { b: [226, 138, 26, 34], n: 'your phone', p: 'signal' },
  { b: [286, 104, 34, 36], n: 'the warning triangle', p: 'triangle' },
  { b: [0, 104, 40, 76], n: 'the door', nonav: 1, act: () => !st.out, mark: 'get out', markAt: [26, 120], markFn: getOut, fn: getOut }
];

E.addScene('crash', {
  amb: .34, sky: 0, objs,
  lights: () => [{ x: 60, y: 76, r: 90, k: .9 * st.flick, f: 1 }, { x: 85, y: 108, r: 40, k: .35 }, { x: 238, y: 150, r: 26, k: .45 }, { x: 160, y: 20, r: 120, k: .15 }],
  draw(t) {
    const c = x();
    R(0, 0, W, H, '#05070f');
    c.save(); c.translate(160, 90); c.rotate(TILT); c.translate(-160, -90);
    c.drawImage(view, -18, -12, W * 1.12, H * 1.12);
    beam(t);
    if (t > st.next) { st.eyes = t; st.next = t + 7000 + Math.random() * 6000; }                    // every so often: eyes between the trees
    snowfall(t);
    smoke(t);
    c.restore();
    c.drawImage(crack, 0, 0);
    c.drawImage(A.cabin, 0, 0); c.drawImage(A.PACK[0], 0, 0); c.drawImage(things, 0, 0);
    const kx = 169 + Math.sin(-TILT * 2) * 16, ky = 23 + 16;                                          // the K hangs crooked now
    line(169, 23, kx, ky, '#6a6672');
    for (const [px, py] of [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 3], [2, 2], [3, 1], [4, 0], [2, 4], [3, 5], [4, 6], [1, 2]]) R(kx - 2 + px, ky + 1 + py, 1, 1, px === 0 ? '#d8b060' : '#b08840');
    A.wheel(0, performance.now());
    if (Math.random() < .15) E.ps({ k: 'm', x: 150 + rnd(-30, 60), y: 90, vx: rnd(-.05, .05), vy: -rnd(.1, .2), l: 1, d: .008 });
  },
  over(t) {
    const c = x();
    A.gauge(...A.GAUGES[0], 8, 0); A.gauge(...A.GAUGES[1], 8, 0);                                 // dead
    if (Math.floor(t / 400) % 2) { R(79, 113, 2, 2, '#ff3a2a'); R(83, 113, 2, 2, '#ff3a2a'); c.fillStyle = 'rgba(255,40,30,.15)'; c.fillRect(76, 110, 12, 6); }   // warning lamps
    // the phone's little screen: no bars, blinking
    c.fillStyle = 'rgba(120,230,140,.25)'; c.fillRect(234, 144, 10, 10);
    if (Math.floor(t / 600) % 2) { line(236, 146, 242, 152, '#9cf0a8'); line(242, 146, 236, 152, '#9cf0a8'); }
    R(236, 153, 1, 1, '#9cf0a8'); R(238, 152, 1, 2, '#3a5a40'); R(240, 151, 1, 3, '#3a5a40');
    // eyes between the trees, for a moment
    if (t - st.eyes < 700) { const k = 1 - (t - st.eyes) / 700; R(268, 58, 1, 1, `rgba(255,60,40,${k})`); R(272, 58, 1, 1, `rgba(255,60,40,${k})`); }
  }
}, '#0a070699');
}
