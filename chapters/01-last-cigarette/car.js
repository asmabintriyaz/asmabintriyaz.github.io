// Chapter 1, "last cigarette": the driver's seat, parked on the shoulder at night.
// The radio's playing, a cigarette burns between your fingers, snow on the glass.
// Put the cigarette out and turn the radio off, then drive (W / A / D, or the wheel on the phone).
// Move the mouse and the view shifts a little, like leaning in your seat.
{
const E = window.ENGINE, { W, H, R, poly, disc, ell, line, shade, inPoly, inEll, bake, skyBands, makePine, ground, stars, snowfall, hash, bay, rnd } = E;
const x = () => E.ctx();
const HZC = 66, VXC = 150;                       // horizon and vanishing point seen through the windscreen
const K = 6, K2 = 3.2 * K;                       // perspective: a thing at depth z sits K/z px below the horizon

/* ---------- state ---------- */
const st = { br: { th: 0, w: 0, ph: 0, v: 0, lg: 0 }, prevKeys: {}, pack: true, cig: true, flame: -9e9, honk: -9e9, driving: false, t0: 0, speed: 0, travel: 0, carX: 0, steer: 0, wheel: 0, done: false, keys: {}, mx: 0, my: 0, lx: 0, ly: 0 };
E.state.radio = true;
const radioOn = () => !!E.state.radio;

/* ---------- outside: baked once, the moving parts drawn each frame ---------- */
const farTrees = bake(() => {
  let sd = 7100;
  for (let i = 0; i < 60; i++) { const t = makePine(12 + (hash(i, 31) * 16 | 0), E.PF, E.SF, sd++); x().drawImage(t, Math.round(i * 7.4 - 60 + hash(i, 32) * 5 - t.width / 2), HZC + 3 - t.height); }
});
const groundBg = bake(() => { ground(HZC, E.GROUND, true); });
const PINE = [0, 1, 2, 3].map(i => makePine(64, E.PN, E.SN, 7300 + i));
const DEPTH = [];                                 // things beside the road: X across (road half-widths), z depth
const ZMAX = 3;
for (let i = 0; i < 5; i++) DEPTH.push({ X: 1.75, z: .5 + i * .6, k: 'pole' });
for (let i = 0; i < 14; i++) DEPTH.push({ X: -(1.6 + hash(i, 41) * 1.4), z: .3 + i * (ZMAX / 14), k: 'pine', v: i % 4 });
for (let i = 0; i < 12; i++) DEPTH.push({ X: 2.4 + hash(i, 43) * 1.2, z: .4 + i * (ZMAX / 12), k: 'pine', v: (i + 2) % 4 });
const ROADC = ['#14161c', '#1c1f27', '#262a34', '#323745', '#454c5e', '#666f88', '#9aa3bc'];

function roadX() { return Math.sin(st.travel * .5) * .55 - st.carX; }   // where the road is, relative to us
function outside(t) {
  const c = x(), rx = roadX();
  skyBands(HZC); stars(t, HZC - 6);
  c.drawImage(farTrees, Math.round(-rx * 6), 0);
  c.drawImage(groundBg, 0, 0);
  for (let py = HZC + 1; py < 104; py++) {   // packed snow and dark ruts; the centre dashes run at us when we move
    const d = py - HZC, z = K / d, half = 1 + 3.2 * d, cx = VXC + rx * 3.2 * d;
    for (let px = Math.max(-10, Math.floor(cx - half - d * .25)); px < Math.min(W + 10, cx + half + d * .25); px++) {
      const u = (px + .5 - cx) / half, au = Math.abs(u);
      if (au > 1) { R(px, py, 1, 1, au < 1.1 ? '#8a93ac' : bay(px & 3, py) < .5 ? '#6e7894' : '#5e6884'); continue; }
      const rut = (au > .28 && au < .48) || (au > .7 && au < .86);
      let v = (rut ? .15 : .5 - .12 * au) * (.5 + .5 * d / 36) + (hash(px >> 1, Math.floor(py + st.travel * 40)) - .5) * .1;
      if (au < .035 && ((1 / z + st.travel * 1.6) % 1) < .45) v = .78;
      R(px, py, 1, 1, ROADC[Math.max(0, Math.min(6, Math.floor(v * 6 + bay(px & 3, py))))]);
    }
  }
  const items = DEPTH.map(o => ({ ...o, sx: VXC + (o.X + rx) * K2 / o.z, sy: HZC + K / o.z })).sort((a, b) => b.z - a.z);
  const tops = [];
  for (const o of items) {
    if (o.k === 'pole') {
      const h = 1.55 * K2 / o.z, w = Math.max(1, Math.round(.9 / o.z));
      R(o.sx - w / 2, o.sy - h, w, h, '#0a0c12'); R(o.sx - w * 3, o.sy - h + w * 2, w * 6, Math.max(1, w / 2), '#0a0c12');
      tops.push([o.sx - w * 2.5, o.sy - h + w * 2, o.z], [o.sx + w * 2.5, o.sy - h + w * 2, o.z]);
    } else {
      const img = PINE[o.v], sc = .62 / o.z, w = img.width * sc, h = img.height * sc;
      if (h < 3) continue;
      c.imageSmoothingEnabled = false; c.drawImage(img, Math.round(o.sx - w / 2), Math.round(o.sy - h + 2 * sc), Math.round(w), Math.round(h));
    }
  }
  tops.sort((a, b) => a[2] - b[2]);
  for (let k = 0; k + 2 < tops.length; k += 2) for (const j of [0, 1]) {
    const a = tops[k + j], b = tops[k + 2 + j], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 2 / a[2];
    line(a[0], a[1], mx, my, '#1a1e2a'); line(mx, my, b[0], b[1], '#1a1e2a');
  }
  snowfall(t);
  if (st.driving) for (const f of RUSH) {   // snow rushing at the glass (outside it: the cabin is drawn over all of this)
    f.r *= 1 + .06 * st.speed; if (f.r > 240) { f.r = 2 + Math.random() * 6; f.a = Math.random() * 6.3; }
    R(VXC + Math.cos(f.a) * f.r * 1.6, HZC + Math.sin(f.a) * f.r * .7, f.r > 90 ? 2 : 1, 1, '#c9cfe2');
  }
}
const RUSH = Array.from({ length: 80 }, () => ({ a: Math.random() * 6.3, r: 2 + Math.random() * 220 }));


/* ---------- the yeti: white, shaggy, hunched, arms to its knees. Drawn at any size ---------- */
const FUR = ['#2a2e38', '#4a505e', '#727a8c', '#9aa2b4', '#c2c9d8', '#e2e7f0', '#f6f8fc'];
function yeti(cx, by, h, mouth) {
  if (h < 4) return;
  const x0 = Math.max(0, Math.floor(cx - h * .45)), x1 = Math.min(W, Math.ceil(cx + h * .45)), y0 = Math.max(0, Math.floor(by - h * 1.02)), y1 = Math.min(H, Math.ceil(by));
  const n = (px, py) => (hash(px >> (h > 200 ? 1 : 0), (py >> (h > 200 ? 2 : 1)) + 7) - .5);   // fur: long vertical clumps
  for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
    const u = (px + .5 - cx) / h, v = (by - py - .5) / h, j = n(px, py) * .05;            // j: shaggy, uneven edges
    const e = (cxe, cye, rx, ry) => ((u - cxe) / (rx + j)) ** 2 + ((v - cye) / (ry + j)) ** 2 <= 1;
    const leg = v < .4 && Math.abs(Math.abs(u) - .11) < .075 + j;
    const arm = [-1, 1].some(sd => { const t = (.72 - v) / .5; if (t < 0 || t > 1) return false; const ax = sd * (.27 + t * .1); return Math.abs(u - ax) < .065 - t * .015 + j; });
    const body = e(0, .55, .26, .24) || e(0, .72, .31, .11) || leg || arm;
    const head = e(0, .83, .105, .1);
    if (!body && !head) continue;
    const face = e(0, .808, .078, .088);
    if (face) {
      const brow = v > .835 && v < .858;                                   // a heavy brow, eyes sunk under it
      let c = brow ? '#121318' : ((hash(px, py) * 3) | 0) ? '#26282f' : '#34363e';
      if (v < .845 && v > .815 && Math.abs(Math.abs(u) - .032) < .02) c = '#050507';   // deep sockets
      if (mouth && e(0, .768, .056, .04)) {                                  // jaw hanging open, long uneven teeth top and bottom
        const dv = (v - .768) / .04, col = ((px - cx) / Math.max(1, h * .012)) | 0, tl = .55 + .4 * hash(col, 11);
        c = (dv > 1 - tl * (1 - Math.abs(((px - cx) / (h * .012)) % 1 - .5) * 2) || dv < -1 + tl * .8 * (1 - Math.abs(((px - cx) / (h * .012)) % 1 - .5) * 2)) ? (hash(col, 12) < .2 ? '#b8ae8a' : '#ece6d2') : '#0a0306';
      }
      R(px, py, 1, 1, c); continue;
    }
    const shadeV = .55 + .3 * (v - .4) + (Math.abs(u) > .2 && v < .7 ? -.2 : 0) + n(px, py) * .5 - (leg ? .15 : 0);   // light from above, darker limbs, streaky fur
    R(px, py, 1, 1, FUR[Math.max(0, Math.min(6, Math.floor(shadeV * 6 + bay(px & 3, py & 3))))]);
  }
}
const eyes = (cx, by, h, k) => { for (const sd of [-1, 1]) { const ex = cx + sd * .032 * h, ey = by - .83 * h, r = Math.max(1, h * .009); R(ex - r, ey - r * .6, r * 2, r * 1.2, k > .5 ? '#ff4030' : '#c02018'); if (h > 60) { const c = x(); for (const [m, a] of [[5, .06], [3.4, .09], [2.2, .14]]) { c.fillStyle = `rgba(255,50,30,${a * k})`; c.beginPath(); c.ellipse(ex + r * .2, ey, r * m * 1.3, r * m, 0, 0, 7); c.fill(); } } } };


/* ---------- the jumpscare: the same yeti, close up, in the game's pixels but with volume:
   each part (skull, shoulders, brow, muzzle) is a lit ellipsoid, the fur streaks follow the light,
   lit from below by the headlights so the top of the head sinks into the dark. The face stays mostly shadow ---------- */
function yeti3(cx, by, h) {
  const Lt = [0, .6, .8], ell3 = (u, v, cu, cv, ru, rv) => { const du = (u - cu) / ru, dv = (v - cv) / rv, q = 1 - du * du - dv * dv; return q > 0 ? Math.max(0, du * Lt[0] - dv * Lt[1] + Math.sqrt(q) * Lt[2]) : -1; };
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const u = (px + .5 - cx) / h, v = (by - py - .5) / h, j = (hash(px, py >> 1) - .5) * .045;     // v grows upwards; j: ragged fur edge
    let li = -1, part = 'fur';
    const tryE = (cu, cv, ru, rv, p) => { const l = ell3(u, v, cu, cv, ru + j, rv + j); if (l >= 0) { li = l; part = p; } };
    tryE(0, .55, .27, .24, 'fur'); tryE(0, .72, .33, .12, 'fur'); tryE(0, .84, .12, .11, 'fur');
    tryE(0, .815, .07, .08, 'face'); tryE(0, .845, .075, .018, 'brow'); tryE(0, .775, .05, .035, 'muzzle');
    if (li < 0) { if (hash(px * 3, py * 7) > .997) R(px, py, 1, 1, '#9aa3bc'); continue; }
    const top = Math.max(0, Math.min(1, 1.15 - (v - .7) * 3.2));                                   // the top of the head falls into the dark
    if (part === 'fur') {
      const streak = hash(px, (py + (px * .3 | 0)) >> 2) * .3;                                     // long clumps of fur, leaning
      const v2 = (li * .8 + streak) * top;
      R(px, py, 1, 1, FUR[Math.max(0, Math.min(6, Math.floor(v2 * 7 + bay(px & 3, py & 3) - .4)))]);
    } else {
      // the face: almost all shadow. a lit brow edge, the shape of a muzzle, a mouth you can't quite make out
      let v2 = li * .35 * top + (part === 'brow' ? .12 : 0);
      if (part === 'muzzle' && Math.abs(v - .768) < .012 && hash(px, 5) < .55) v2 = .45 * li;      // the suggestion of teeth
      R(px, py, 1, 1, ['#060608', '#0e0f14', '#181a22', '#262832', '#3a3c48', '#5a5c6a'][Math.max(0, Math.min(5, Math.floor(v2 * 6 + bay(px & 3, py & 3) - .3)))]);
    }
  }
}

/* ---------- palettes ---------- */
const DASH = ['#040406', '#09080b', '#100f13', '#18161b', '#211e25', '#2b2730', '#36313c', '#433d4a'];
const PLAS = ['#08080a', '#111014', '#1a181e', '#24222a', '#302d37', '#3e3a46', '#4e4957'];
const CHROME = ['#202228', '#3a3e48', '#5c6270', '#868d9c', '#b4bbc8', '#e2e6ee'];
const SEAT = ['#060507', '#0d0b0e', '#151216', '#1e1a1f', '#28232a', '#332d35'];
const CAPC = ['#1e140c', '#2e1f12', '#42301c', '#5a4228', '#745634', '#8e6c44', '#a8865a'];
const THERM = ['#160305', '#260509', '#3a080e', '#500d15', '#6a141d', '#842028', '#9e3238', '#bc4a4e'];
const box = (a, b, w, h) => inPoly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]);
// a raised edge: a light line on top, a shadow line under it
const bevel = (a, b, w, h, lt, dk) => { R(a, b, w, 1, lt); R(a, b, 1, h, lt); R(a, b + h - 1, w, 1, dk); R(a + w - 1, b, 1, h, dk); };

/* ---------- the cabin: baked once, the windscreen left clear ---------- */
const GAUGES = [[64, 109], [106, 109]];
const WIN = inPoly([[18, 7], [300, 7], [290, 88], [150, 85], [46, 89]]);     // windscreen
const SIDEWIN = inPoly([[0, 14], [10, 10], [30, 64], [6, 92], [0, 94]]);      // a slice of the driver's window
function mirror() {   // the rear-view mirror on its stem: drawn into the cabin, and again over the bracelet so its top hides behind it
  R(167, 0, 3, 10, '#0b0a0d'); R(166, 8, 5, 3, '#141317');
  shade(146, 9, 194, 24, inPoly([[149, 10], [191, 10], [193, 13], [192, 21], [189, 23], [151, 23], [148, 21], [147, 13]]), (px, py) => .3 + (py < 12 ? .25 : 0) - (py - 10) / 40, PLAS);
  shade(151, 12, 189, 21, box(151, 12, 38, 9), (px, py) => .22 + (py > 17 ? .12 : 0) + (hash(px >> 1, py) - .5) * .08 + (px > 176 && px < 182 && py < 16 ? .25 : 0), ['#05070e', '#0a0f1c', '#121a2e', '#1c2840', '#2a3a58']);
}
const MIRROR = bake(mirror);
/* ---------- the bracelet hung over the mirror's stem: a silver curb chain with an oval tiger's eye ---------- */
// th swings it side to side, ph swings it toward or away from you (it looks shorter), t moves the light in the stone
const TIGER = ['#1a0a02', '#33170a', '#52260c', '#743810', '#9a4e14', '#c06e1e', '#e09a34', '#f8cc66'];
const SILV = ['#16181e', '#3a3e48', '#6a707c', '#a4aab6', '#d8dce4', '#f6f8fc'];
function bracelet(ax, ay, th, ph, t, lag = 0) {
  // one loop of chain hanging off the stem, both sides down and round the bottom, with a small stone set into the right side.
  // th swings the whole loop, lag bends its lower end behind the swing (so it trails and flops), ph tips it toward you (it looks shorter)
  const L = 33, cp = Math.cos(ph);
  const at = (u, v) => { const a = th + lag * (v / L) ** 2, w = v * cp; return [ax + u * Math.cos(a) + w * Math.sin(a), ay - u * Math.sin(a) + w * Math.cos(a)]; };
  const path = [], r = 4.6, vb = L - r;
  for (let v = 0; v <= vb; v += .5) path.push([-3.4 - (v / vb) * 1.2, v]);                                   // the left side, down
  for (let k = 0; k <= 28; k++) { const a = Math.PI - k * Math.PI / 28; path.push([r * Math.cos(a), vb + r * Math.sin(a)]); }   // round the bottom
  for (let v = vb; v >= 0; v -= .5) path.push([3.4 + (v / vb) * 1.2, v]);                                    // the right side, back up
  const pts = path.map(([u, v]) => at(u, v).map(Math.round));
  for (const [px, py] of pts) R(px - 1, py - 1, 4, 4, SILV[0]);                                          // dark outline
  for (let i = 0; i < pts.length; i += 3) {   // chunky curb links: each a little twisted loop with a dark hole, alternately turned
    const [px, py] = pts[i], m = (i / 3) % 2 ? [[4, 5, 2], [3, 0, 4], [1, 3, 5]] : [[2, 5, 4], [4, 0, 3], [5, 3, 1]];
    for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) R(px - 1 + c, py - 1 + a, 1, 1, SILV[m[a][c]]);
  }
  // the stone: a small upright oval of tiger's eye in a silver bezel, set into the right side about halfway down
  const [sx, sy] = at(3.4 + .62 * 1.2, .62 * L), sa = th + lag * .38, ca = Math.cos(sa), sn = Math.sin(sa), rx = 2.1, ry = 2.9;
  for (let py = Math.floor(sy - 6); py <= sy + 6; py++) for (let px = Math.floor(sx - 6); px <= sx + 6; px++) {
    const ux = px + .5 - sx, uy = py + .5 - sy, u = ux * ca - uy * sn, v = ux * sn + uy * ca, d = Math.hypot(u / rx, v / ry);
    if (d > 1.45) continue;
    if (d > 1) { R(px, py, 1, 1, d > 1.3 ? SILV[0] : SILV[u - v < 0 ? 5 : 3]); continue; }                 // the bezel
    let k = .34 + .14 * Math.sin(u * 1.6 + v * 1.1) - d * .18;                                            // dark brown, banded
    const shine = v * .7 + u * .9 - Math.sin(th * 5 + t * .0012) * 2.2;                                   // the gold band that rolls across as it swings
    if (Math.abs(shine) < .8) k += .52; else if (Math.abs(shine) < 1.6) k += .24;
    if (Math.hypot(u + 1, v + 1.6) < .8) k = 1.2;                                                         // a glint on the dome
    R(px, py, 1, 1, k > 1.1 ? '#fff2cc' : TIGER[Math.max(0, Math.min(TIGER.length - 1, Math.round(k * (TIGER.length - 1) + (bay(px, py) - .5) * .7)))]);
  }
}
const cabin = bake(() => {
  // everything that isn't glass starts as dark cabin: no snow gets in here
  shade(0, 0, W, H, (px, py) => !WIN(px, py) && !SIDEWIN(px, py), (px, py) => .12 + (hash(px >> 2, py >> 2) - .5) * .04, DASH);
  // roof lining, and the two sun visors folded up against it
  shade(0, 0, W, 9, (px, py) => py < 8, (px, py) => .22 + py / 30, DASH);
  shade(18, 2, 128, 14, inPoly([[22, 3], [126, 3], [124, 12], [26, 13]]), (px, py) => .36 - (py - 3) / 30 + (hash(px >> 1, py) - .5) * .04, PLAS);
  shade(186, 2, 300, 14, inPoly([[188, 3], [296, 3], [292, 13], [190, 12]]), (px, py) => .3 - (py - 3) / 30, PLAS);
  line(26, 13, 124, 12, '#060608'); line(190, 12, 292, 13, '#060608');
  // a photo tucked into the driver's visor
  shade(46, 6, 66, 20, box(48, 7, 15, 12), (px, py) => (px === 48 || py === 7 || px === 62 || py === 18) ? .9 : .35 + (hash(px, py) - .5) * .3, ['#2a2a30', '#4a4a52', '#7a7468', '#a8a090', '#d8d2c4']);
  R(50, 10, 4, 5, '#3a3226'); R(55, 9, 5, 6, '#2a3040');                              // two blurry figures in it
  // A-pillars, with the edge of the door frame
  shade(0, 0, 52, 112, inPoly([[0, 4], [18, 7], [46, 89], [28, 100], [0, 104]]), (px, py) => .26 + (px * 1.4 - py * .3) / 150, DASH);
  line(18, 7, 46, 89, '#2b2730');
  shade(10, 8, 34, 96, inPoly([[8, 9], [12, 9], [32, 66], [28, 70]]), () => .4, DASH);   // the window seal
  shade(280, 0, W, 112, inPoly([[300, 7], [320, 4], [320, 102], [290, 88]]), (px, py) => .22 + (W - px) / 150, DASH);
  line(300, 7, 290, 88, '#2b2730');
  // rear-view mirror: stem, a chunky frame, dark glass showing the empty road behind
  mirror();
  // the long dash top under the glass: lighter near the front edge, a soft curve down to the dash face
  shade(0, 84, W, 120, inPoly([[0, 104], [28, 100], [46, 89], [150, 85], [290, 88], [320, 96], [320, 116], [0, 118]]), (px, py) => {
    const front = 89 + (Math.abs(px - 150) / 150) * 4;                   // where the top turns into the face
    return py < front ? .55 - (front - py) / 14 : .5 - (py - front) / 18 + (hash(px >> 1, py) - .5) * .05;
  }, DASH);
  for (let k = 0; k < 20; k++) { R(170 + k * 5, 91, 3, 1, '#020203'); R(170 + k * 5, 92, 3, 1, '#2b2730'); }   // defroster grille
  // wiper blades, resting outside along the bottom of the glass
  line(52, 86, 128, 82, '#08090c'); line(54, 87, 128, 83, '#1c1e26'); line(160, 82, 246, 83, '#08090c'); line(160, 83, 246, 84, '#1c1e26');
  // instrument hood: a brow over the gauges with a lit top edge and a shadow under it
  shade(34, 79, 136, 98, inPoly([[36, 97], [42, 85], [52, 82], [120, 81], [130, 84], [136, 96]]), (px, py) => .62 - (py - 81) / 16 - Math.abs(px - 85) / 200, DASH);
  line(42, 85, 52, 82, '#4e4957'); line(52, 82, 120, 81, '#4e4957'); line(120, 81, 130, 84, '#4e4957');
  R(40, 96, 94, 2, '#020203');
  // the gauge pod: a recessed black panel, two chrome-ringed dials, a small fuel gauge, a row of warning lamps
  shade(40, 97, 132, 122, box(41, 98, 90, 24), (px, py) => .08 + (py < 100 ? -.05 : 0), DASH);
  for (const [cx, cy] of GAUGES) {
    shade(cx - 13, cy - 13, cx + 14, cy + 14, (px, py) => { const d = Math.hypot(px + .5 - cx, py + .5 - cy); return d > 9.5 && d < 12.5; }, (px, py) => .5 + .45 * -(py + .5 - cy) / 12, CHROME);
    disc(cx, cy, 9.5, '#030304'); for (let a = 0; a < 6.3; a += .5) R(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 1, 1, '#14131a');
  }
  shade(78, 98, 93, 112, (px, py) => { const d = Math.hypot(px + .5 - 85, py + .5 - 105); return d > 5 && d < 6.8; }, (px, py) => .5 - (py - 105) / 10, CHROME);
  disc(85, 105, 5, '#030304');
  for (let k = 0; k < 4; k++) R(79 + k * 4, 113, 2, 2, '#0e0d10');
  // centre stack: angled, with a lit bevel down its edges
  shade(130, 96, 216, 162, inPoly([[136, 98], [208, 98], [216, 162], [128, 162]]), (px, py) => .3 + (px - 136) / 500 - (py - 98) / 260 + (hash(px >> 1, py >> 1) - .5) * .04, PLAS);
  line(136, 98, 128, 162, '#4e4957'); line(208, 98, 216, 162, '#0a0a0d');
  // the radio: a chrome bezel with depth, display, knobs with ridges, preset buttons that stick out
  shade(139, 102, 206, 130, box(139, 102, 67, 28), (px, py) => { const e = Math.min(px - 139, py - 102, 205 - px, 129 - py); return e < 3 ? .55 + (px - 139 < 3 || py - 102 < 3 ? .35 : -.25) : .12; }, CHROME);
  R(142, 105, 61, 22, '#141317'); bevel(142, 105, 61, 22, '#030304', '#3e3a46');
  shade(149, 108, 183, 117, box(149, 108, 34, 9), () => .02, ['#040705', '#0a120b']);
  bevel(148, 107, 36, 11, '#020302', '#2e3a30');
  for (const [kx, ky] of [[147, 121], [197, 121]]) {
    disc(kx, ky + 1, 3.6, '#060608'); disc(kx, ky, 3.4, '#2e2b34');
    for (let a = 0; a < 6.3; a += .7) R(kx + Math.cos(a) * 3, ky + Math.sin(a) * 3, 1, 1, '#4e4957');
    disc(kx - .6, ky - .6, 1.6, '#6e6878'); R(kx - 1, ky - 1, 1, 1, '#a8a2b0');
  }
  for (let k = 0; k < 5; k++) { R(155 + k * 7, 120, 5, 4, '#26232c'); R(155 + k * 7, 120, 5, 1, '#4e4957'); R(155 + k * 7, 123, 5, 1, '#08080a'); }
  for (let k = 0; k < 6; k++) R(150 + k * 6, 126, 3, 1, '#3e3a46');                 // tiny labels under the buttons
  // two air vents with louvres
  for (const vx of [144, 178]) { R(vx, 133, 26, 11, '#050506'); bevel(vx - 1, 132, 28, 13, '#3e3a46', '#060608'); for (let k = 0; k < 5; k++) { R(vx + 1, 134 + k * 2, 24, 1, '#2b2830'); R(vx + 1, 135 + k * 2, 24, 1, '#0b0a0d'); } }
  // climate knobs
  for (const kx of [152, 172, 192]) { disc(kx, 152, 4.2, '#060608'); disc(kx, 151, 4, '#24222a'); disc(kx - .8, 150.2, 2, '#4e4957'); R(kx, 147, 1, 3, '#8a8494'); }
  // driver's door: armrest, chrome handle, a speaker grille
  shade(0, 100, 44, H, inPoly([[0, 106], [28, 100], [44, H], [0, H]]), (px, py) => .3 - (py - 100) / 220 + (px < 3 ? .1 : 0) + (hash(px >> 1, py >> 1) - .5) * .04, PLAS);
  shade(0, 128, 40, 142, inPoly([[0, 131], [32, 127], [36, 134], [0, 140]]), (px, py) => .55 - (py - 127) / 20, PLAS);
  shade(10, 112, 28, 120, box(12, 113, 14, 5), (px, py) => .4 + (py === 113 ? .5 : 0), CHROME);
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.3, r = 2 + (k % 3) * 2; R(16 + Math.cos(a) * r, 158 + Math.sin(a) * r, 1, 1, '#08080a'); }
  // passenger seat: headrest on two posts, a stitched back with a bolster, the seatbelt across it
  R(276, 88, 2, 8, '#2a2830'); R(304, 88, 2, 8, '#2a2830');
  shade(264, 62, 320, 92, inPoly([[268, 68], [274, 62], [314, 62], [320, 68], [320, 88], [266, 90]]), (px, py) => .55 - (py - 62) / 50 - (px - 264) / 300 + (py > 75 && py < 77 ? -.15 : 0), SEAT);
  shade(214, 90, W, H, inPoly([[232, 100], [250, 92], [320, 94], [320, H], [216, H], [220, 140]]), (px, py) => {
    const bol = px < 244 + (py - 92) * .1 ? .14 : 0, seam = (px - 262) % 18 === 0 && px > 250 ? -.2 : 0;
    return .38 - (py - 92) / 200 + bol + seam + ((py >> 2) % 2 && px > 250 ? .03 : 0);
  }, SEAT);
  line(250, 92, 232, 100, '#3a343c');
  shade(222, 92, 320, H, (px, py) => { const t = (px - 222) / 98, ly = H - t * (H - 94); return Math.abs(py - ly) < 3.2; }, (px, py) => .45 + ((px + py) % 4 === 0 ? .15 : 0), ['#0a0a0c', '#16161a', '#24242a', '#34343c', '#46464e']);
  shade(226, 164, 244, 176, box(228, 166, 14, 8), (px, py) => .5 + (py === 166 ? .4 : 0), CHROME);
  // a road map on the seat, folded open, creases catching the light
  shade(258, 134, 306, 162, inPoly([[262, 138], [302, 134], [306, 156], [266, 162]]), (px, py) => { const f = ((px - 262) / 10 | 0) % 2; return .5 + (f ? .18 : -.05) + (hash(px, py) - .5) * .08; }, ['#3a3426', '#5e5640', '#847a5e', '#aaa080', '#cec4a0', '#e2d8b6']);
  line(266, 150, 300, 144, '#3a5a8a'); line(270, 158, 304, 150, '#8a3a30'); line(280, 137, 284, 160, '#3a5a8a'); line(290, 140, 288, 158, '#3a6a4a');
  // centre console: two cupholders (loose change in one), gear stick in a leather boot
  shade(112, 158, 232, H, inPoly([[124, 158], [218, 158], [232, H], [112, H]]), (px, py) => .34 - (py - 158) / 70 + (hash(px >> 1, py) - .5) * .04, PLAS);
  line(124, 158, 218, 158, '#4e4957');
  for (const [cx, cy] of [[150, 168], [178, 168]]) { ell(cx, cy, 11, 5, '#3e3a46'); ell(cx, cy + 1, 10, 4, '#030304'); }
  for (const [px, py] of [[146, 168], [150, 169], [153, 167]]) { ell(px, py, 2.2, 1, '#7a6a48'); R(px - 1, py - 1, 2, 1, '#b8a070'); }
  shade(198, 150, 222, 180, inPoly([[200, 180], [203, 162], [214, 162], [218, 180]]), (px, py) => .25 + .25 * Math.sin((py - 162) * .9) * .5 + (px < 207 ? .1 : -.05), PLAS);   // leather folds
  R(207, 146, 3, 17, '#1f1d23'); R(207, 146, 1, 17, '#4e4957');
  shade(201, 136, 216, 150, inEll(208.5, 142, 6.5, 6), (px, py) => .3 + .5 * -(py - 142) / 6 + (px < 207 ? .15 : 0), CHROME);
  // the thermos, in the far cupholder: dark red, steel bands, a handle, the flip lid open
  shade(169, 124, 196, 170, box(170, 130, 17, 38), (px, py) => .3 + .55 * Math.cos((px + .5 - 175) / 9 * 2) * .9 - (py - 130) / 200, THERM);
  for (const by of [130, 164]) shade(169, by, 188, by + 3, box(170, by, 17, 3), (px, py) => .3 + .55 * Math.cos((px + .5 - 175) / 9 * 2), CHROME);
  shade(169, 124, 188, 131, inEll(178.5, 127.5, 8.5, 3), (px, py) => .3 + (py < 127 ? .2 : 0), CHROME);
  ell(178.5, 127.5, 6, 2, '#0a0506');                                                      // the open mouth
  shade(170, 116, 190, 128, inPoly([[176, 126], [184, 117], [189, 119], [182, 127]]), (px, py) => .35 + (px < 182 ? .2 : 0), THERM);   // flip lid, standing up
  for (let py = 136; py < 158; py++) { const bx = 187 + Math.round(Math.sin((py - 136) / 22 * Math.PI) * 6); R(bx, py, 2, 1, py < 140 || py > 154 ? '#3a080e' : '#6a141d'); R(bx + 1, py, 1, 1, '#260509'); }   // the handle
  // the cap on the dash: a faded trucker cap, front panel, seams, mesh back, curved brim with stitching
  shade(226, 72, 270, 94, (px, py) => inEll(247, 88, 18, 13)(px, py) && py < 88, (px, py) => .26 + (px < 247 ? .26 : 0) + (py - 76) / 50 + (hash(px >> 1, py) - .5) * .08, CAPC);
  shade(226, 72, 270, 94, (px, py) => inEll(255, 86, 11, 9)(px, py) && py < 88, (px, py) => (px + py) % 2 ? .1 : .3, ['#120e09', '#221c12', '#32291c']);
  line(247, 75, 247, 88, '#2e1f12'); line(239, 77, 236, 88, '#2e1f12'); disc(247, 75.5, 1.5, '#42301c'); R(246, 75, 1, 1, '#745634');
  R(236, 79, 9, 6, '#b49a76'); R(237, 80, 7, 4, '#94785a'); R(237, 80, 7, 1, '#c8b08a');
  shade(222, 85, 268, 96, inPoly([[224, 90], [232, 86], [254, 86], [264, 89], [256, 95], [230, 96]]), (px, py) => .2 + (py < 90 ? .25 : 0) - (px - 224) / 200, CAPC);
  line(229, 92, 257, 91, '#5a4228');                                                         // stitching on the brim
  // snow stuck to the outside of the glass, and piled along its bottom edge
  for (let i = 0; i < 70; i++) { const px = 40 + hash(i, 61) * 250 | 0, py = 9 + hash(i, 62) * 76 | 0; if (WIN(px, py)) R(px, py, hash(i, 63) < .3 ? 2 : 1, 1, '#c9cfe2'); }
  for (let px = 46; px < 290; px++) { const h = 1 + Math.round(2.5 * (.5 + .5 * Math.sin(px * .07) * Math.sin(px * .023 + 1))); const base = 88 - Math.round((150 - Math.min(150, Math.abs(px - 150))) / 40); for (let k = 0; k < h; k++) if (WIN(px, base - k)) R(px, base - k, 1, 1, k === h - 1 ? '#c2cae0' : '#8e98b4'); }
  // the faintest reflection of the dash glow in the glass
  for (let py = 70; py < 86; py++) for (let px = 50; px < 130; px++) if (WIN(px, py) && bay(px, py) < (py - 70) / 60) R(px, py, 1, 1, '#ffb06a14');
});


/* ---------- the cigarette pack (open or shut) and the lighter, on the dash above the radio ---------- */
const PX0 = 140, PY0 = 79, PW = 16, PH = 18, LX = 164;
function drawPack(open) {
  const roof = (px, py) => py < PY0 + 6 + 5 * Math.abs(px + .5 - (PX0 + PW / 2)) / (PW / 2);
  shade(PX0, PY0, PX0 + PW, PY0 + PH, box(PX0, PY0 + 4, PW, PH - 4), (px, py) => roof(px, py) ? null : .78 + (px < PX0 + 2 ? -.2 : 0), ['#4a4640', '#8a857a', '#cfcabd', '#eeeae0']);
  shade(PX0, PY0, PX0 + PW, PY0 + PH, box(PX0, PY0 + 4, PW, PH - 4), (px, py) => roof(px, py) ? .62 + (px < PX0 + 2 ? -.2 : 0) : null, ['#2a0608', '#5a0c10', '#8e161a', '#b82222', '#d83a30']);
  shade(PX0 + PW, PY0 + 2, PX0 + PW + 4, PY0 + PH, inPoly([[PX0 + PW, PY0 + 4], [PX0 + PW + 4, PY0 + 2], [PX0 + PW + 4, PY0 + PH - 2], [PX0 + PW, PY0 + PH]]), (px, py) => py < PY0 + 8 ? .45 : .5, ['#1a0405', '#3a0a0c', '#6a5e54', '#9a948a']);
  if (open) {
    shade(PX0, PY0 - 2, PX0 + PW + 4, PY0 + 5, inPoly([[PX0, PY0 + 4], [PX0 + 4, PY0 + 2], [PX0 + PW + 4, PY0 + 2], [PX0 + PW, PY0 + 4]]), () => .6, ['#d4af58', '#e8c870', '#f4dc90']);
    shade(PX0, PY0 - 6, PX0 + PW + 6, PY0 + 3, inPoly([[PX0 + 1, PY0 + 3], [PX0 + 3, PY0 - 5], [PX0 + PW + 5, PY0 - 5], [PX0 + PW + 3, PY0 + 3]]), (px, py) => py < PY0 - 3 ? .7 : .45, ['#5a0c10', '#8e161a', '#b82222', '#d83a30']);
    for (const fx of [PX0 + 4, PX0 + 8, PX0 + 12]) { R(fx, PY0 + 1, 3, 3, '#c8904a'); R(fx, PY0 + 1, 3, 1, '#e0b070'); R(fx + 1, PY0 + 2, 1, 1, '#a06a30'); }
  } else {
    shade(PX0, PY0, PX0 + PW + 4, PY0 + 5, inPoly([[PX0, PY0 + 4], [PX0 + 4, PY0 + 2], [PX0 + PW + 4, PY0 + 2], [PX0 + PW, PY0 + 4]]), () => .75, ['#5a0c10', '#8e161a', '#b82222', '#d83a30']);
    R(PX0, PY0 + 7, PW, 1, '#5a0c10');
  }
  line(PX0 + 3, PY0 + 16, PX0 + 9, PY0 + 6, '#ffffff38'); R(PX0 + 1, PY0 + PH - 1, PW, 1, '#00000066');
  shade(LX - 1, 84, LX + 7, 98, box(LX, 87, 6, 10), (px, py) => .4 + (px === LX ? .35 : px === LX + 5 ? -.2 : 0), ['#0e3a46', '#1a5464', '#2a7282', '#4a98a6', '#7ac0c8']);
  shade(LX - 1, 82, LX + 7, 88, box(LX, 83, 6, 4), (px, py) => .5 + (py === 83 ? .35 : 0), CHROME);
  R(LX + 4, 82, 2, 2, '#2a2c34'); R(LX + 4, 82, 1, 1, '#8e95a2');
}
const PACK = [bake(() => drawPack(false)), bake(() => drawPack(true))];
window.CARART = { PACK, PX0, PY0, LX };   // the intro borrows these for its close-ups

/* ---------- steering wheel (turns), its horn pad, and your hand on it ---------- */
const WCX = 84, WCY = 166, WR1 = 38, WR2 = 47;
const onRim = (px, py) => { const d = Math.hypot(px + .5 - WCX, py + .5 - WCY); return d > WR1 - 1 && d < WR2 + 1; };
const RIM = ['#08070a', '#121015', '#1d1a21', '#2a262f', '#3a3540', '#4c4654', '#625b6a', '#7a7282'];
function wheel(a, t) {
  for (let py = WCY - WR2; py < H; py++) for (let px = WCX - WR2; px <= WCX + WR2; px++) {
    const dx = px + .5 - WCX, dy = py + .5 - WCY, d = Math.hypot(dx, dy);
    if (d < WR1 || d > WR2) continue;
    const u = (d - (WR1 + WR2) / 2) / ((WR2 - WR1) / 2), round = Math.sqrt(Math.max(0, 1 - u * u));   // the rim is a tube: brightest where it faces the light
    const ang = Math.atan2(dy, dx) - a, grip = Math.sin(ang * 18) > .6 ? -.05 : 0;                    // stitched grip ridges turn with it
    const v = .1 + .5 * Math.max(0, -dy / d) * round + .22 * round - (u > .6 ? .08 : 0) + grip;
    R(px, py, 1, 1, RIM[Math.max(0, Math.min(7, Math.floor(v * 7 + bay(px & 3, py))))]);
  }
  for (const ang of [Math.PI, 0, Math.PI / 2]) {   // three spokes with a lit top edge
    const ex = Math.cos(ang + a), ey = Math.sin(ang + a), nx = -ey, ny = ex, w = ang === Math.PI / 2 ? 5 : 4;
    poly([[WCX + nx * (w + 2), WCY + ny * (w + 2)], [WCX + ex * (WR1 + 1) + nx * w, WCY + ey * (WR1 + 1) + ny * w], [WCX + ex * (WR1 + 1) - nx * w, WCY + ey * (WR1 + 1) - ny * w], [WCX - nx * (w + 2), WCY - ny * (w + 2)]], '#1d1a21');
    line(WCX + nx * (w + 2), WCY + ny * (w + 2), WCX + ex * (WR1 + 1) + nx * w, WCY + ey * (WR1 + 1) + ny * w, '#3a3540');
    line(WCX - nx * (w + 2), WCY - ny * (w + 2), WCX + ex * (WR1 + 1) - nx * w, WCY + ey * (WR1 + 1) - ny * w, '#08070a');
  }
  // the horn pad: a wide padded block across the hub, stitched seam, little horn symbols, a badge. It sinks when pressed
  const pushed = t - st.honk < 260 ? 1 : 0, c = Math.cos(a), s = Math.sin(a);
  const loc = (px, py) => [(px + .5 - WCX) * c + (py + .5 - WCY) * s, -(px + .5 - WCX) * s + (py + .5 - WCY) * c];
  const inPad = (qx, qy) => { const hw = 16 - Math.max(0, qy) * .25, top = -10, bot = 12; if (qy < top || qy > bot || Math.abs(qx) > hw) return 0; const cx2 = Math.max(0, Math.abs(qx) - (hw - 5)), cy2 = qy < top + 5 ? top + 5 - qy : qy > bot - 5 ? qy - (bot - 5) : 0; return cx2 * cx2 + cy2 * cy2 <= 25 ? hw : 0; };
  for (let py = WCY - 22; py < H; py++) for (let px = WCX - 24; px < WCX + 24; px++) {
    const [qx, qy] = loc(px, py), hw = inPad(qx, qy); if (!hw) continue;
    const edge = Math.min(hw - Math.abs(qx), qy + 10, 12 - qy);
    const seam = Math.abs(edge - 2.5) < .5 ? -.12 : 0, puff = Math.min(1, edge / 4);
    const v = .2 - pushed * .1 + .32 * -qy / 14 * puff + .18 * puff + seam;
    R(px, py + pushed, 1, 1, RIM[Math.max(0, Math.min(7, Math.floor(v * 7 + bay(px & 3, py))))]);
  }
  for (const sd of [-1, 1]) for (const [hx2, hy2] of [[0, 0], [1, -1], [1, 0], [1, 1], [2, -1], [2, 1], [3, -2], [3, 2]]) { const qx = sd * (9 + hx2), qy = -3 + hy2; R(Math.round(WCX + qx * c - qy * s), Math.round(WCY + qx * s + qy * c) + pushed, 1, 1, '#6a6274'); }
  for (let qy = -3; qy <= 1; qy++) for (let qx = -4; qx <= 4; qx++) { const ch = (Math.abs(qx) === 4 || qy === -3 || qy === 1) ? '#7a7484' : qy < -1 ? '#4c4654' : '#2a262f'; R(Math.round(WCX + qx * c - qy * s), Math.round(WCY + qx * s + qy * c) + pushed, 1, 1, ch); }
  // your left hand on the rim at ten o'clock: fingers wrapped round, thumb on top, a cigarette between two fingers
  const ha = -2.45 + a, hx = WCX + Math.cos(ha) * (WR1 + WR2) / 2, hy = WCY + Math.sin(ha) * (WR1 + WR2) / 2;
  const tx = -Math.sin(ha), ty = Math.cos(ha), rxv = Math.cos(ha), ryv = Math.sin(ha);   // along the rim, and out from the centre
  const SKIN = ['#1a0f0b', '#2a1913', '#3c241b', '#523225', '#684232', '#80553f', '#9a6a50'];
  const lc = (px, py) => { const dx = px + .5 - hx, dy = py + .5 - hy; return [dx * tx + dy * ty, dx * rxv + dy * ryv]; };
  shade(hx - 14, hy - 14, hx + 14, hy + 14, (px, py) => {
    const [u, v] = lc(px, py);
    const fist = (Math.abs(u) / 7.5) ** 2.6 + (Math.abs(v + .5) / 6.5) ** 2.6 <= 1 && v > -6.5 + 1.4 * Math.abs(Math.sin((u + 7) * Math.PI / 3.6));   // knuckles bump along the inside
    const thumb = u > -2 && u < 8 && v > 3 && v < 8 && (u - 3) ** 2 / 25 + (v - 5.5) ** 2 / 6 <= 1;
    return fist || thumb;
  }, (px, py) => {
    const [u, v] = lc(px, py), gap = v < -1 && [-3.5, 0, 3.5].some(g => Math.abs(u - g) < .6) ? -.25 : 0;   // the gaps between fingers
    return .3 + .35 * -(py + .5 - hy) / 12 + gap + (v > 4 ? .08 : 0) + (st.cig ? .12 * Math.max(0, 1 - Math.hypot(px - hx - 2, py - hy + 14) / 14) : 0);
  }, SKIN);
  const cx0 = hx + rxv * -6 + tx * -1.5, cy0 = hy + ryv * -6 + ty * -1.5;                      // sleeve: a dark cuff below the wrist
  shade(hx - 16, hy - 4, hx + 4, hy + 18, (px, py) => { const [u, v] = lc(px, py); return u < -6 && u > -14 && Math.abs(v) < 6; }, (px, py) => .3 - (py - hy) / 40, ['#08070a', '#121016', '#1c1922', '#28242e']);
  if (st.cig) {
    const bx = cx0 + 1, by = cy0 - 1, ex = bx + 4, ey = by - 9;
    const ex2 = bx + 5, ey2 = by - 13;
    line(bx, by, bx + 1, by - 3, '#c8904a'); line(bx + 1, by, bx + 2, by - 3, '#a06a30');
    line(bx + 1, by - 3, ex2, ey2, '#f2eee4'); line(bx + 2, by - 3, ex2 + 1, ey2, '#bdb8ae'); R(ex2, ey2, 2, 1, '#6a6660');
    st.ember = [ex2, ey2 - 1];
  }
}

/* ---------- small lit things, drawn after the lighting pass ---------- */
const FONT = { 0: '111101101101111', 1: '010110010010111', 4: '101101111001001', A: '010101111101101', M: '101111111101101' };
function glyphs(str, gx, gy, col) { let ox = gx; for (const ch of str) { const m = FONT[ch]; if (m) for (let p = 0; p < 15; p++) if (m[p] === '1') R(ox + p % 3, gy + (p / 3 | 0), 1, 1, col); ox += 4; } }
function gauge(cx, cy, r, val) {
  const P = (px, py, col) => { if (!onRim(px, py)) R(px, py, 1, 1, col); };   // the wheel's rim stays in front
  for (let k = 0; k <= 10; k++) { const a = Math.PI * (.8 + k * .14); P(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), k > 8 ? '#ff5a3a' : '#e8962a'); }
  const a = Math.PI * (.8 + val * 1.4); for (let q = 0; q <= r - 1.5; q += .5) P(Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), '#ffb24a');
  P(cx - 1, cy - 1, '#5a3a1a'); P(cx, cy - 1, '#5a3a1a');
}

/* ---------- interactions ---------- */
const SCARE = 11, END = 14.2;                     // seconds into the drive: the jumpscare, then the end of the road
const ready = () => !st.cig && !radioOn();
const say = (lines, done) => window.STORY && STORY.say(lines, done);
function stubOut() { if (!st.cig) return; st.cig = false; E.closeAll(); E.refresh(); say(['the last cigarette of this drive.'], checkReady); }
function radioOff() { E.state.radio = false; E.closeAll(); E.refresh(); say(['click. the song cuts out mid-word.'], checkReady); }
function radioBack() { E.state.radio = true; E.closeAll(); E.refresh(); }
function flick() { st.flame = performance.now(); window.STORY && STORY.flick(); }
function honk() { st.honk = performance.now(); window.STORY && STORY.honk(); }
function checkReady() { if (ready() && !st.driving) say(['quiet now. just the heater ticking.', { who: 'tip', t: 'hold W to drive · A and D to steer. on a phone: open the wheel and pick "drive".' }]); }
function drive() {
  if (st.driving) return; E.closeAll();
  if (!ready()) { say([st.cig ? "not with that thing still lit. click it, or the pack, to put it out." : "the radio first. it's giving me a headache."]); return; }
  st.driving = true; st.t0 = performance.now(); E.state.engine = 1;
}
E.state.radioToggled = () => { if (E.scene() === 'car') { E.refresh(); checkReady(); } };   // the sound panel can switch the radio too

const objs = [
  { b: [30, 118, 108, 62], at: [120, 140], n: 'the steering wheel', p: 'wheel', get more() { return [{ t: st.driving ? 'already driving' : 'drive', f: drive }]; } },
  { get b() { return [WCX - 16, WCY - 11, 32, 22]; }, n: 'the horn', nonav: 1, fn: honk },
  { b: [41, 96, 90, 24], at: [40, 99], n: 'the gauges', p: 'gauges' },
  { b: [139, 102, 67, 28], n: 'the radio', p: 'carradio', act: () => radioOn(), mark: 'turn off', markAt: [197, 104], markFn: () => radioOff(), get more() { return [radioOn() ? { t: 'turn it off', f: radioOff } : { t: 'turn it back on', f: radioBack }]; } },
  { b: [44, 4, 24, 18], n: 'the photo in the visor', p: 'visor' },
  { b: [158, 24, 22, 24], n: 'the bracelet', nonav: 1 },
  { b: [222, 70, 48, 27], n: 'the cap', p: 'cap' },
  { b: [138, 72, 24, 26], at: [140, 66], n: 'the cigarettes', p: 'cigs', fn: () => { st.pack = !st.pack; window.STORY && STORY.pack(st.pack); }, get more() { return st.cig ? [{ t: 'put out the one you\'re smoking', f: stubOut }] : []; } },
  { b: [LX - 1, 76, 10, 22], at: [LX + 6, 66], below: 1, n: 'the lighter', p: 'lighter', fn: flick },
  { b: [168, 114, 28, 56], n: 'the thermos', p: 'thermos' },
  { b: [256, 132, 52, 32], n: 'the road map', p: 'roadmap' },
  { get b() { const ha = -2.45 + st.wheel, hx = WCX + Math.cos(ha) * 42.5, hy = WCY + Math.sin(ha) * 42.5; return [hx - 10, hy - 20, 22, 30]; }, n: 'the cigarette (put it out)', nonav: 1, show: () => st.cig, act: () => st.cig, mark: 'put out', markFn: stubOut, fn: stubOut }
];

E.addScene('car', {
  amb: .42, sky: HZC, objs,
  lights: () => {
    const L = [{ x: 85, y: 108, r: 46, k: .55 }, { x: 84, y: 136, r: 64, k: .3 }, { x: 246, y: 90, r: 56, k: .3 }, { x: 170, y: 16, r: 40, k: .25 }, { x: 180, y: 140, r: 40, k: .28 }, { x: VXC + roadX() * 60, y: 94, r: 90, k: .95 }];
    if (radioOn()) L.push({ x: 172, y: 114, r: 36, k: .5 });
    if (st.cig && st.ember) L.push({ x: st.ember[0], y: st.ember[1], r: 22, k: .55, f: 1 });
    const fl = (performance.now() - st.flame) / 1000; if (fl < 4) L.push({ x: LX + 4, y: 76, r: 80, k: 1.1 * (1 - fl / 4) + .25, f: 1 });
    return L;
  },
  draw(t) {
    const now = performance.now();
    if (st.driving) {
      const k = st.keys, el = (now - st.t0) / 1000;
      st.speed = Math.min(1, st.speed + (k.w || k.ArrowUp || el > .5 ? .02 : -.01));
      const want = (k.a || k.ArrowLeft ? -1 : 0) + (k.d || k.ArrowRight ? 1 : 0);
      st.steer += (want - st.steer) * .15;
      if (!want) st.carX += (Math.sin(st.travel * .5) * .55 - st.carX) * .012;
      st.carX += st.steer * .03 * st.speed; st.travel += .05 * st.speed;
      const centre = Math.sin(st.travel * .5) * .55; st.carX = Math.max(centre - .5, Math.min(centre + .5, st.carX));   // A / D only go as far as the road allows
      for (const o of DEPTH) { o.z -= .05 * st.speed; if (o.z < .14) o.z += ZMAX; }   // trees and poles rush past
      st.wheel = st.steer * .9 + Math.sin(t * .013) * .02 * st.speed;
      E.state.engine = .5 + st.speed * .5;
      if (el > SCARE && !st.scared) { st.scared = true; document.body.classList.add('scare'); window.STORY && STORY.scare(); }
      if (el > SCARE + .9 && !st.growled) { st.growled = true; window.STORY && STORY.growl(); }
      if (el > END && !st.done) { st.done = true; end(); }
    } else st.wheel *= .9;
    // lean: the view outside shifts against the mouse, a little bob when moving
    st.lx += (st.mx - st.lx) * .08; st.ly += (st.my - st.ly) * .08;
    const c = x(), bob = st.driving ? Math.sin(t * .021) * .8 * st.speed : 0;
    R(0, 0, W, H, '#05070f');
    c.save(); c.translate(Math.round(-st.lx * 7), Math.round(-st.ly * 3 + bob)); outside(t);
    const el = st.driving ? (now - st.t0) / 1000 : 0;
    if (el > SCARE + .9) {   // after the scare: it's standing in the middle of the road, and we're closing in
      const k = Math.min(1, (el - SCARE - .9) / (END - SCARE - .9)), z = 2.4 - k * 2.1, rx = roadX();
      st.yeti = [VXC + rx * K2 / z, HZC + K / z, 36 / z]; yeti(...st.yeti, false); st.yeti[0] += Math.round(-st.lx * 7); st.yeti[1] += Math.round(-st.ly * 3 + bob);
    } else st.yeti = null;
    c.restore();
    c.drawImage(cabin, 0, 0); c.drawImage(PACK[st.pack ? 1 : 0], 0, 0);
    // the bracelet: a damped pendulum. turning throws it the other way, the road jostles it, every key press gives it a knock
    const b = st.br, ks = st.keys, hit = k => ks[k] && !st.prevKeys[k];
    if (st.driving) {
      if (hit('a') || hit('ArrowLeft')) b.w += .07; if (hit('d') || hit('ArrowRight')) b.w -= .07;
      if (hit('w') || hit('ArrowUp')) b.v -= .06; if (hit('s') || hit('ArrowDown')) b.v += .06;
      b.w += (Math.random() - .5) * .006 * st.speed; b.v += (Math.random() - .5) * .004 * st.speed;
    }
    st.prevKeys = { ...ks };
    b.w += -(b.th + st.steer * .45 * st.speed) * .01 - b.w * .03 + Math.sin(t * .0016) * .00025; b.th += b.w;
    b.v += -(b.ph - (st.driving ? .12 * st.speed : 0)) * .012 - b.v * .035; b.ph += b.v;
    b.lg += (-b.w * 9 - b.lg) * .12;                                    // the bottom of the loop trails behind the swing
    bracelet(168.5, 12, b.th, b.ph, t, b.lg); c.drawImage(MIRROR, 0, 0);
    // steam off the thermos
    if (Math.random() < .3) E.ps({ k: 'm', x: 178 + rnd(-3, 3), y: 125, vx: rnd(-.05, .05), vy: -rnd(.12, .22), l: 1, d: .009 });
    if (st.cig && st.ember && Math.random() < .3) E.ps({ k: 'm', x: st.ember[0] + rnd(-.5, .5), y: st.ember[1] - 1, vx: rnd(-.04, .1), vy: -rnd(.15, .3), l: 1, d: .006 });
    if (radioOn() && Math.random() < .05) E.ps({ k: 'n', x: 172 + rnd(-12, 12), y: 102, vx: rnd(-.1, .1), vy: -rnd(.12, .2), l: 1, d: .007, c: ['#ffd27a', '#e8962a', '#c9cbe0'][(Math.random() * 3) | 0] });
    wheel(st.wheel, now);
  },
  over(t) {
    const c = x(), now = performance.now();
    gauge(...GAUGES[0], 8, st.driving ? .22 + st.speed * .45 : 0); gauge(...GAUGES[1], 8, st.driving ? .3 + st.speed * .2 : .02);
    line(85, 105, 81, 102, '#ffb24a'); R(84, 104, 2, 2, '#5a3a1a');                         // fuel: almost empty
    if (Math.floor(t / 700) % 2) { R(79, 113, 2, 2, '#ff8a2a'); c.fillStyle = 'rgba(255,140,40,.15)'; c.fillRect(77, 111, 6, 6); }
    R(87, 113, 2, 2, '#3aa04a');
    if (radioOn()) {
      glyphs('AM', 151, 110, '#7fe08a'); glyphs('1140', 162, 110, '#7fe08a');
      c.fillStyle = 'rgba(120,230,140,.08)'; c.fillRect(148, 107, 36, 11);
      R(169, 120, 5, 1, '#ffb24a');
    }
    if (st.cig && st.ember) { const p = .6 + .4 * Math.sin(t * .004), [ex, ey] = st.ember; R(ex, ey, 2, 1, p > .8 ? '#ffb060' : '#d0501e'); c.fillStyle = `rgba(255,120,40,${.2 * p})`; c.fillRect(ex - 2, ey - 2, 6, 5); }
    const fl = (now - st.flame) / 1000;
    if (fl < 4) {   // the lighter: a spark, then a flame that leans and flickers, then gutters out
      const h = fl < .1 ? 2 : (fl > 3.4 ? (4 - fl) / .6 : 1) * (10 + Math.sin(t * .05) * 2);
      for (let py = 0; py < h; py++) { const w = py < h * .25 ? 3 : py < h * .55 ? 4 : py < h * .8 ? 2 : 1; R(LX + 4 - w / 2 + Math.sin(t * .03 + py * .6) * 1.1 * (py / h), 81 - py, w, 1, py < 1 ? '#bfe0ff' : py < h * .45 ? '#fff0b0' : py < h * .75 ? '#ffc04a' : '#ff7a2a'); }
      if (fl < .12) for (let k = 0; k < 4; k++) R(LX + 4 + rnd(-4, 4), 80 + rnd(-3, 2), 1, 1, '#ffe08a');
      for (const [r, a] of [[16, .1], [10, .14], [6, .2]]) { c.fillStyle = `rgba(255,190,100,${a * Math.min(1, 4 - fl)})`; c.fillRect(LX + 4 - r, 76 - r, r * 2, r * 2); }
    }
    if (now - st.honk < 260) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, 0, W, H); }
    if (st.yeti) eyes(...st.yeti, .6 + .4 * Math.sin(t * .01));
    const el = st.driving ? (now - st.t0) / 1000 : 0;
    if (st.driving && el > SCARE && el < SCARE + .9) {   // the jumpscare: in the game's own pixels. White, huge, the eyes are what you remember
      const k = (el - SCARE) / .9, sx = rnd(-5, 5), sy = rnd(-4, 4), h = 520 + k * 160, by = 96 + .84 * h;
      R(0, 0, W, H, '#020203');
      c.save(); c.translate(Math.round(sx), Math.round(sy)); yeti3(160, by, h); eyes(160, by, h, 1); c.restore();
      for (let i = 0; i < 6; i++) { const yy = rnd(0, H) | 0, hh = rnd(2, 8) | 0; c.drawImage(c.canvas, 0, yy, W, hh, rnd(-12, 12) | 0, yy, W, hh); }
      if (Math.random() < .3) { c.fillStyle = 'rgba(170,0,0,.32)'; c.fillRect(0, 0, W, H); }
    }
    if (st.black) R(0, 0, W, H, '#000');
  }
}, '#0a070699');

/* ---------- keys and the mouse ---------- */
addEventListener('keydown', e => {
  if (E.scene() !== 'car' || (window.STORY && STORY.busy())) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'h') return honk();
  if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(k)) {
    if ((k === 'w' || k === 'ArrowUp') && !st.driving) return drive();
    st.keys[k] = true; if (st.driving) e.preventDefault();
  }
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; st.keys[k] = false; });
addEventListener('pointermove', e => { st.mx = e.clientX / innerWidth * 2 - 1; st.my = e.clientY / innerHeight * 2 - 1; });

/* ---------- leaving: something pale in the road, then black ---------- */
function end() { E.state.engine = 0; st.black = true; window.STORY && STORY.thud(); setTimeout(() => say(['—', 'WHAT WAS THAT'], () => { st.over = true; window.STORY && STORY.nextChapter('car'); }), 700); }
// the screen stays black (no radio, no car) all the way out to chapter 2; the car is only set back to how it was
// the next time someone comes into it, so the old scene never flashes up between the crash and the smoke
function reset() { document.body.classList.remove('scare'); Object.assign(st, { cig: true, driving: false, scared: false, growled: false, black: false, yeti: null, speed: 0, travel: 0, carX: 0, steer: 0, wheel: 0, done: false, keys: {} }); E.state.radio = true; E.state.engine = 0; }
E.onEnter(sc => {
  if (sc === 'car') { if (st.over) { st.over = false; reset(); } return; }
  document.body.classList.remove('scare');
  if (st.driving && !st.black) reset();
});
// later chapters reuse the car: the cabin, the pack, the wheel (no cigarette now), the yeti, the trees
Object.assign(window.CARART, { bracelet, MIRROR, cabin, WIN, HZC, VXC, K, K2, farTrees, groundBg, PINE, ROADC, yeti, eyes, gauge, GAUGES,
  wheel: (a, t) => { const c = st.cig; st.cig = false; wheel(a, t); st.cig = c; } });
}
