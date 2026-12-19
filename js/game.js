// Asma's campsite — a tiny pixel-art portfolio game.
// The canvas is 320x180 pixels, scaled up. Static parts of each scene are baked once with
// dithered shading; moving parts (fire, snow, radio) are drawn every frame on top.
{
const cv = document.getElementById('c');
let x = cv.getContext('2d');
const W = 320, H = 180, HZ = 104, FX = 150, FY = 142;
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const B = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => v / 16); // 4x4 Bayer dither
const bay = (px, py) => B[(py & 3) * 4 + (px & 3)];
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

/* ---------- drawing helpers ---------- */
const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
const poly = (pts, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); x.fill(); };
const disc = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
const ell = (cx, cy, rx, ry, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) R(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, 1, 1, c); };
function tube(x0, y0, x1, y1, r, c) { // shaded cylinder: light top band, mid, dark underside
  const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
  const band = (a, b, col) => poly([[x0 + nx * a, y0 + ny * a], [x1 + nx * a, y1 + ny * a], [x1 + nx * b, y1 + ny * b], [x0 + nx * b, y0 + ny * b]], col);
  band(-r, -r / 3, c[0]); band(-r / 3, r / 3, c[1]); band(r / 3, r, c[2]);
}
// dithered shader: for every pixel inside a shape, v (0..1) picks a palette step, with Bayer dithering between steps
function shade(x0, y0, x1, y1, inside, vf, pal) {
  const n = pal.length - 1;
  for (let py = Math.floor(y0); py < y1; py++) for (let px = Math.floor(x0); px < x1; px++) {
    if (!inside(px, py)) continue;
    const v = vf(px, py); if (v == null) continue;
    R(px, py, 1, 1, pal[Math.max(0, Math.min(n, Math.floor(v * n + bay(px, py))))]);
  }
}
const inPoly = pts => (px, py) => { let c = false; const X = px + .5, Y = py + .5; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) c = !c; } return c; };
const inEll = (cx, cy, rx, ry) => (px, py) => ((px + .5 - cx) / rx) ** 2 + ((py + .5 - cy) / ry) ** 2 <= 1;
const all = () => true;
function bake(fn) { const c = document.createElement('canvas'); c.width = W; c.height = H; const o = x; x = c.getContext('2d'); fn(); x = o; return c; }

const STEEL = ['#4a4d56', '#33353c', '#1e2026'], WHITE = ['#f2f3f6', '#d5d7de', '#9a9ca6'], CHROME = ['#e0e0e0', '#a8a8a8', '#6a6a6a'];
function skyBands(h) { ['#040930', '#071044', '#0b1757', '#10206a', '#16297c', '#1d348e'].forEach((col, i) => R(0, i * h / 6, W, h / 6 + 1, col)); }

/* ---------- pine trees: tiered, shaded, snow on every branch ---------- */
function makePine(h, pal, snow, seed) {
  const w = Math.ceil(h * .58) + 8, c = document.createElement('canvas'); c.width = w; c.height = h + 4;
  const g = c.getContext('2d'), im = g.createImageData(w, h + 4), d = im.data;
  const put = (px, py, hex) => { if (px < 0 || py < 0 || px >= w || py >= h + 4) return; const i = (py * w + px) * 4, n = parseInt(hex.slice(1), 16); d[i] = n >> 16; d[i + 1] = n >> 8 & 255; d[i + 2] = n & 255; d[i + 3] = 255; };
  let s = seed; const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cx = w >> 1, th = Math.max(3, h * .1 | 0), body = h - th, n = Math.max(4, Math.round(h / 7));
  for (let py = h - th - 2; py < h + 3; py++) for (let k = -1; k <= 1 + (h > 90 ? 1 : 0); k++) put(cx + k, py, k < 0 ? pal[2] : k === 0 ? pal[1] : pal[0]);
  for (let k = 0; k < n; k++) {
    const y0 = body * k / (n + .8), y1 = y0 + body * 1.8 / (n + .8), hb = (w / 2 - 4) * (k + 1.5) / (n + .5);
    const jag = Array.from({ length: Math.ceil(hb) * 2 + 2 }, () => rand() * 2.5 | 0);
    const cov = rand() < .25 ? 0 : rand() * .9, sk = rand() * 100;
    for (let xx = -Math.floor(hb); xx <= Math.floor(hb); xx++) {
      const side = xx / hb, a = Math.abs(side);
      const top = y0 + a * (y1 - y0) * .85, bot = y1 - 1 + a * 3 - jag[xx + Math.floor(hb)];
      for (let py = Math.floor(top); py <= bot; py++) {
        const vert = (py - top) / Math.max(1, bot - top);
        const cell = Math.floor((xx + 60) / (2 + (k % 3)));
        if (snow && side < .55 && hash(cell, k + sk) < cov && vert < .07 + .28 * hash(cell + 1, k + sk)) { put(cx + xx, py, side < -.15 ? snow[0] : snow[1]); continue; }
        let v = .62 - .3 * side - .5 * vert - .22 * (1 - a) * vert + (rand() - .5) * .28;
        const q = Math.max(0, Math.min(4, Math.floor(v * 4 + B[(py & 3) * 4 + ((cx + xx) & 3)])));
        put(cx + xx, py, pal[q]);
      }
    }
  }
  g.putImageData(im, 0, 0); return c;
}
const PF = ['#0b1330', '#111c40', '#182650', '#213160', '#2c3e72'], SF = ['#8892b8', '#5e6890'];
const PM = ['#061210', '#0b1c18', '#112822', '#18352c', '#214238'], SM = ['#b8c2da', '#77829f'];
const PN = ['#040b09', '#081511', '#0d1f19', '#132a22', '#1b362c'], SN = ['#cfd8ea', '#8590ad'];
let sd = 11;
const tr = (t, px, base) => x.drawImage(t, Math.round(px - t.width / 2), base - t.height + 4);
function fog(y0, y1, col, max) { for (let py = y0; py < y1; py++) { const t = (py - y0) / (y1 - y0) * max; for (let px = 0; px < W; px++) if (bay(px, py) < t * (.7 + .3 * hash(px >> 3, py))) R(px, py, 1, 1, col); } }
function ground(y0, pal, snowy) {
  const patches = Array.from({ length: 14 }, (_, i) => [hash(i, 3) * W, y0 + 6 + hash(i, 7) * (H - y0 - 6), 10 + hash(i, 9) * 22, 2 + hash(i, 5) * 4]);
  shade(0, y0, W, H, all, (px, py) => {
    if (snowy) for (const [cx, cy, rx, ry] of patches) { const e = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2; if (e < 1) return .78 + .22 * (1 - e) - hash(px, py) * .12; }
    return .08 + (py - y0) / (H - y0) * .28 + (hash(px >> 1, py) - .5) * .14;
  }, pal);
}
const GROUND = ['#161e19', '#1f2922', '#29352c', '#334036', '#3d4b40', '#5e6984', '#8a95b2', '#b4bed6'];

/* ---------- world data ---------- */
const ST = Array.from({ length: 80 }, () => ({ x: rnd(0, W) | 0, y: Math.random(), p: rnd(0, 6.3), s: rnd(.6, 2) }));
const DEEP = Array.from({ length: 170 }, () => ({ x: rnd(0, W) | 0, y: rnd(0, H) | 0, p: rnd(0, 6.3), s: rnd(.4, 2) }));
const FLAKES = Array.from({ length: 80 }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(.12, .34), z: Math.random(), p: rnd(0, 6.3) }));
const ANG = [[-.5, .4], [-1, .15], [-.2, .9], [.3, -.6]]; // radio antenna angles
function stars(t, maxY) { for (const s of ST) { const a = .5 + .5 * Math.sin(t * .0012 * s.s + s.p); if (a > .3) R(s.x, s.y * maxY, 1, 1, a > .85 ? '#ffffff' : '#8b90c4'); } }
function snowfall(t, inside) {
  for (const f of FLAKES) {
    f.y += f.v * (.5 + f.z); f.x += Math.sin(t * .0008 + f.p) * .12;
    if (f.y > H) { f.y = -2; f.x = rnd(0, W); } if (f.x < 0) f.x += W; if (f.x > W) f.x -= W;
    if (inside && !inside(f.x | 0, f.y | 0)) continue;
    const c = f.z > .7 ? '#e6ecf8' : f.z > .35 ? '#aab4d0' : '#6c769a';
    R(f.x, f.y, f.z > .88 ? 2 : 1, f.z > .88 ? 2 : 1, c);
  }
}

const OPT = { reduced: false }, HOOKS = [];
let scene = 'camp', hov = null, trans = 1, transTo = null, fireLvl = 1, ant = 0, torch = false, ps = [], last = 0;

/* ---------- particles ---------- */
function fire(fx, fy) {
  const n = 3 + Math.round(fireLvl * 2), sp = 7 + fireLvl * 2;
  for (let k = 0; k < n; k++) ps.push({ k: 'f', cx: fx, x: fx + rnd(-sp, sp), y: fy - 1, vx: rnd(-.15, .15), vy: -rnd(.45, .9 + fireLvl * .15), l: 1, d: rnd(.028, .045) });
  if (Math.random() < .05 * fireLvl) ps.push({ k: 's', x: fx + rnd(-5, 5), y: fy - 10, vx: rnd(-.3, .3), vy: -rnd(.6, 1), l: 1, d: .012 });
}
const steam = (sx, sy, w) => { if (Math.random() < .05) ps.push({ k: 'm', x: sx + rnd(-w, w), y: sy, vx: 0, vy: -rnd(.1, .18), l: 1, d: .008 }); };
function stepPs(t) {
  ps = ps.filter(p => (p.l -= p.d) > 0);
  for (const p of ps) { if (p.k === 'b') continue; p.x += p.k === 'f' ? p.vx + (p.cx - p.x) * .035 : p.vx + Math.sin(t * .002 + p.y * .2) * .08; p.y += p.vy; }
}
function drawPs(over) {
  for (const p of ps) {
    if ((p.k === 'n') !== over) continue;
    if (p.k === 'f') { const c = p.l > .75 ? '#fff3b0' : p.l > .5 ? '#ffc94a' : p.l > .28 ? '#ff7a1f' : '#b8321a', z = p.l > .62 ? 3 : p.l > .35 ? 2 : 1; R(p.x, p.y, z, z, c); }
    else if (p.k === 's') R(p.x, p.y, 1, 1, '#ffd27a');
    else if (p.k === 'm') { if (p.l > .2 && p.l < .9) R(p.x, p.y, 1, 1, '#5c6170'); }
    else if (p.k === 'b') { const r = (1 - p.l) * 3; if (r < 1) R(p.x, p.y, 1, 1, '#e0a050'); else { R(p.x - r, p.y, 1, 1, '#e0a050'); R(p.x + r, p.y, 1, 1, '#e0a050'); R(p.x, p.y - r, 1, 1, '#f0c070'); R(p.x, p.y + r, 1, 1, '#a85a1c'); } }
    else if (p.l > .25) { R(p.x, p.y + 3, 2, 2, p.c); R(p.x + 1, p.y, 1, 4, p.c); R(p.x + 2, p.y, 1, 1, p.c); }
  }
}

/* ---------- the moon (drawn once, reused) ---------- */
const MR = 74, MC = 78, SR = 150, moon = document.createElement('canvas'); moon.width = moon.height = MC * 2;
{
  const mx = moon.getContext('2d'), im = mx.createImageData(MC * 2, MC * 2), d = im.data;
  const pal = [[36,36,46],[85,84,90],[143,139,132],[201,195,180],[236,230,211]];
  const deco = [[-.6,.2,.08],[.55,.45,.07],[.1,-.6,.09],[-.3,.68,.06],[.66,-.15,.05],[-.75,-.2,.05],[.22,.72,.05],[0,.04,.06],[-.5,-.56,.07],[.5,-.7,.05],[.76,.28,.04],[-.14,-.2,.04],[-.84,.36,.04]];
  const craters = deco.map(c => ({ x: c[0], y: c[1], r: c[2] })).concat(window.MOON);
  const maria = [[-.25,-.1,.45],[.3,.25,.35],[.1,-.35,.25]];
  for (let py = 0; py < MC * 2; py++) for (let px = 0; px < MC * 2; px++) {
    const dx = (px - MC) / MR, dy = (py - MC) / MR, d2 = dx * dx + dy * dy; if (d2 > 1) continue;
    const nz = Math.sqrt(1 - d2);
    let s = .22 + .78 * Math.max(0, -.45 * dx - .35 * dy + .82 * nz);
    let m = 0; for (const b of maria) m = Math.max(m, 1 - Math.hypot(dx - b[0], dy - b[1]) / b[2]);
    s *= 1 - .22 * Math.min(1, Math.max(0, m * 1.6));
    for (const c of craters) {
      const ex = (dx - c.x) / c.r, ey = (dy - c.y) / c.r, e = Math.hypot(ex, ey);
      if (e < 1) { s *= .78; if (e > .7) s += .18 * (ex + ey); }
      else if (e < 1.2) s -= .07 * (ex + ey);
    }
    const q = Math.max(0, Math.min(4, Math.floor(s * 4.99 + bay(px, py) - .5))), i = (py * MC * 2 + px) * 4;
    d[i] = pal[q][0]; d[i + 1] = pal[q][1]; d[i + 2] = pal[q][2]; d[i + 3] = 255;
  }
  mx.putImageData(im, 0, 0);
}

/* ---------- baked backgrounds ---------- */
const TENT_PAL = ['#3a2010', '#56301a', '#744424', '#925a30', '#b0743e', '#cc9050'];
// back layer: sky glow, moon, far and mid forest, ground
const campBack = bake(() => {
  for (let r = 34; r > 14; r -= 4) shade(240 - r, 32 - r, 240 + r, 32 + r, inEll(240, 32, r, r), () => .5 - (r - 14) / 40, ['#0000', '#9ab4ff10', '#b8ccff1c']);
  shade(224, 16, 256, 48, inEll(240, 32, 15, 15), (px, py) => 1.05 - Math.hypot(px - 235, py - 27) / 34, ['#a8a490', '#d2ceb8', '#eeead6', '#fffcee']);
  disc(236, 30, 2.5, '#cfc9b0'); disc(245, 38, 2, '#cfc9b0'); disc(246, 27, 1.5, '#cfc9b0'); disc(232, 37, 1.2, '#d8d2ba');
  for (let i = 0; i < 44; i++) tr(makePine(20 + (hash(i, 1) * 20 | 0), PF, SF, sd++), i * 7.6 + hash(i, 2) * 6, HZ + 2);
  fog(HZ - 28, HZ + 2, '#26346e', .5);
  for (let i = 0; i < 24; i++) tr(makePine(40 + (hash(i, 6) * 34 | 0), PM, SM, sd++), i * 14 + hash(i, 4) * 10, HZ + 9);
  ground(HZ, GROUND, true);
  fog(HZ - 4, HZ + 10, '#1e2846', .35);
});
// front layer: the tree it hides behind, the close forest wall, the camp itself
const campFront = bake(() => {
  [[-14, 172, 124], [22, 128, 118], [58, 100, 112], [236, 96, 112], [264, 112, 114], [292, 132, 118]].forEach(([px, h, b]) => tr(makePine(h, PN, SN, sd++), px, b));
  tr(makePine(104, PN, SN, 9001), 196, 113);
  tr(makePine(86, PN, SN, sd++), 122, 112);
  shade(FX - 54, FY - 10, FX + 54, FY + 22, inEll(FX, FY + 6, 52, 15), (px, py) => .3 + .4 * (1 - Math.hypot((px - FX) / 52, (py - FY - 6) / 15)) + (hash(px, py) - .5) * .2, ['#2a2014', '#3c2e1e', '#4e3c28', '#5e4a32']);

  // tent: shaded front, side panel, door with lantern glow inside, snow on the ridge
  shade(28, 124, 132, 138, inEll(80, 131, 52, 6), () => .5, ['#0e140f', '#141b15']);
  const side = [[72, 80], [90, 75], [124, 124], [108, 130]], front = [[36, 130], [72, 80], [108, 130]];
  shade(70, 74, 126, 132, inPoly(side), (px, py) => .3 - (py - 75) / 55 * .15 + .1 * Math.sin((px - 72) * .5 - (py - 80) * .3) + (hash(px, py) - .5) * .08, TENT_PAL);
  shade(34, 79, 110, 131, inPoly(front), (px, py) => {
    const u = (px - 72) / 36, v = (py - 80) / 50;
    return .62 + .18 * u - .22 * v + .1 * Math.sin(u * 9 + v * 3) * (1 - v) + (hash(px, py) - .5) * .06;
  }, TENT_PAL);
  shade(56, 90, 88, 131, inPoly([[72, 92], [58, 130], [86, 130]]), (px, py) => (py - 92) / 38 * .75 - Math.abs(px - 72) / 20 * .3, ['#0a0604', '#1a0e06', '#3a200c', '#6a3c14', '#a0602a']);
  shade(56, 90, 74, 131, inPoly([[72, 92], [58, 130], [63, 130], [72, 99]]), (px, py) => .45 + (py - 92) / 38 * .2, TENT_PAL);
  for (let i = 0; i < 9; i++) { R(72 - i * 1.55, 93 + i * 4, 1, 1, '#e8cc98'); R(72 + i * 1.55, 93 + i * 4, 1, 1, '#d0b080'); }
  line(72, 79, 90, 74, '#e6ecf8'); line(72, 80, 90, 75, '#b8c2da'); line(71, 81, 60, 96, '#c8d2e8'); line(73, 81, 82, 94, '#9aa6c2');
  for (let i = 0; i < 26; i++) { const t = i / 26; if (hash(i, 8) > .45) R(90 + t * 34, 75 + t * 49 - 1, 1, 1, '#9aa6c2'); }
  R(70, 76, 4, 4, '#3a2a1a');
  line(44, 119, 28, 134, '#cfc6b0'); line(100, 119, 116, 136, '#cfc6b0'); line(90, 76, 128, 112, '#a8a090');
  R(27, 133, 2, 3, '#8a8a8a'); R(115, 135, 2, 3, '#8a8a8a'); R(127, 111, 2, 3, '#8a8a8a');

  // log seat with snow on top
  tube(84, 152.5, 114, 152.5, 3.5, ['#8a5e40', '#6b4630', '#4a2f1c']); ell(114, 152.5, 2.5, 3.5, '#c49a6a'); R(114, 152, 1, 1, '#8a6040');
  for (let i = 0; i < 28; i++) if (hash(i, 12) > .35) R(85 + i, 149, 1, 1, '#c8d2e8');

  // table in perspective with things on it
  R(195, 122, 3, 18, '#2e2014'); R(253, 122, 3, 18, '#2e2014');
  shade(190, 117, 268, 126, inPoly([[190, 117], [256, 117], [268, 126], [202, 126]]), (px, py) => .55 + (py - 117) / 9 * .2 + (((px - (py - 117) * 1.33 - 190) % 16.5) < 1 ? -.3 : 0) + (hash(px, py) - .5) * .1, ['#4a3018', '#6a4626', '#8a6038', '#a87a4a']);
  line(190, 117, 256, 117, '#c8d2e8');
  poly([[202, 126], [268, 126], [268, 130], [202, 130]], '#5a3d24'); poly([[190, 117], [202, 126], [202, 130], [190, 121]], '#3a2818');
  R(203, 130, 4, 18, '#5e4029'); R(203, 130, 1, 18, '#7a5434'); R(262, 130, 4, 18, '#4a3220');
  line(210, 113, 206, 122, '#2b2d33'); line(210, 113, 210, 123, '#2b2d33'); line(210, 113, 214, 122, '#2b2d33');
  tube(201, 117, 221, 104, 2, WHITE); tube(219, 105.2, 224, 102, 2.4, STEEL);
  poly([[226, 110], [244, 110], [247, 107], [229, 107]], '#9a7c5e'); poly([[244, 110], [247, 107], [247, 118], [244, 121]], '#4c3c2e');
  R(226, 110, 18, 11, '#7a6048'); for (let i = 0; i < 3; i++) R(228, 112 + i * 3, 6, 1, '#3a2e24'); R(237, 113, 5, 3, '#1a1208');

  // cooler with snow on the lid, in front of the table
  x.save(); x.translate(-62, 4);
  shade(270, 158, 308, 168, inEll(290, 163, 20, 3.5), () => .5, ['#0e140f', '#141b15']);
  shade(272, 148, 298, 162, all, (px, py) => .65 - (py - 148) / 14 * .4 - (px - 272) / 26 * .15, ['#1f4a66', '#2f6a8c', '#3f86b0', '#5aa0c8']);
  poly([[298, 148], [304, 144], [304, 157], [298, 162]], '#21506c');
  shade(272, 142, 305, 148, inPoly([[272, 146], [298, 146], [304, 142], [278, 142]]), (px, py) => .9 - hash(px, py) * .25, ['#9aa6c2', '#c8d2e8', '#eef2fa']);
  R(272, 146, 26, 2, '#cfcfcf'); poly([[298, 146], [304, 142], [304, 144], [298, 148]], '#a8a8a8'); R(283, 151, 4, 3, '#e6e6e6');
  x.restore();

  // fire pit
  ell(FX, FY + 2, 12, 3.5, '#3a1a0a');
  for (let i = 0; i < 14; i++) { const g = i / 14 * 6.283, sx = FX + Math.cos(g) * 15 - 1.5, sy = FY + 4 + Math.sin(g) * 4.5; R(sx, sy, 4, 3, '#5a5a5a'); R(sx, sy, 4, 1, '#9a9a9a'); R(sx + 3, sy + 1, 1, 2, '#3a3a3a'); }
  tube(FX - 15, FY + 5, FX + 12, FY - 3, 2, ['#8a5a34', '#6b4428', '#4a2c18']);
  tube(FX + 15, FY + 5, FX - 12, FY - 3, 2, ['#7a4e2c', '#5b3a22', '#3a2414']);
  R(FX - 15, FY + 4, 2, 2, '#c49a6a'); R(FX + 14, FY + 4, 2, 2, '#c49a6a');
});
// foreground: dark trunks and branches right in front of you
const PFG = ['#010303', '#030706', '#050b09', '#08100d', '#0b1611'], SFG = ['#3a4458', '#262e3e'];
const campFg = bake(() => {
  tr(makePine(196, PFG, SFG, 77), -26, 212);
  tr(makePine(210, PFG, SFG, 78), 350, 220);
  tr(makePine(70, PFG, SFG, 79), 300, 196);
  tr(makePine(60, PFG, SFG, 80), 18, 198);
  shade(0, 164, W, H, (px, py) => (px < 96 || px > 250) && py > 172 - 6 * Math.sin(px * .05) - 4 * hash(px >> 2, 1), (px, py) => .3 + (hash(px >> 1, py) > .7 ? .5 : 0), ['#030605', '#070d0b', '#1a2230', '#3a4458']);
});
/* tent interior, seen from above */
const OUT = [[34, 4], [286, 4], [316, 90], [286, 176], [34, 176], [4, 90]], IN = [[50, 16], [270, 16], [300, 90], [270, 164], [50, 164], [20, 90]];
const DOOR = [[132, 177], [136, 164], [160, 130], [184, 164], [188, 177]];
const bagIn = (px, py) => inEll(113, 42, 40, 26)(px, py) || (py >= 42 && py <= 150 && Math.abs(px + .5 - 113) <= 52 - (py - 42) * .16) || inEll(113, 150, 35, 10)(px, py);
const tentBg = bake(() => {
  shade(0, 0, W, H, all, (px, py) => .18 + (hash(px >> 1, py >> 1) > .86 ? .35 : 0) + (hash(px, py) - .5) * .12, ['#161e1c', '#202a28', '#3a4450', '#5a6680', '#7a86a2']);
  const inO = inPoly(OUT), inI = inPoly(IN);
  shade(4, 4, 316, 177, (px, py) => inO(px, py) && !inI(px, py), (px, py) => {
    const e = Math.max(Math.abs(px - 160) / 156, Math.abs(py - 90) / 86);
    return .7 - e * .55 + .08 * Math.sin((px + py) * .25) + (hash(px, py) - .5) * .06;
  }, TENT_PAL);
  for (let i = 0; i < 6; i++) { line(IN[i][0], IN[i][1], OUT[i][0], OUT[i][1], '#2e180a'); line(IN[i][0] + 1, IN[i][1], OUT[i][0] + 1, OUT[i][1], '#a06a3c'); }
  shade(20, 16, 300, 164, inI, (px, py) => .55 - Math.hypot((px - 172) / 160, (py - 64) / 110) * .45 + (hash(px >> 1, py) - .5) * .08, ['#2a1c10', '#3a2818', '#4a3420', '#5c4128', '#6e4e30']);
  // door: snowy night outside, rolled flaps
  shade(130, 128, 190, 177, inPoly(DOOR), (px, py) => .15 + (hash(px, py) > .93 ? .8 : 0) + (py - 130) / 47 * .2, ['#0a0f1a', '#121a2c', '#1e2a42', '#4a5878', '#aab4cc']);
  tube(160, 130, 134, 166, 3, ['#cc9050', '#925a30', '#56301a']); tube(160, 130, 186, 166, 3, ['#b0743e', '#744424', '#3a2010']);
  // sleeping pad, ribbed foam
  shade(46, 18, 180, 162, inPoly([[50, 20], [176, 20], [178, 160], [48, 160]]), (px, py) => .45 + .28 * Math.sin(py * .8) - (px > 172 || px < 52 ? .2 : 0), ['#4a3c10', '#6a5618', '#8a7224', '#a88e34', '#c4aa48']);
  // sleeping bag: puffy baffles, rounded hood, light from the lantern side
  shade(60, 14, 168, 162, bagIn, (px, py) => {
    const hw = Math.max(20, 52 - (py - 42) * .16), side = (px + .5 - 113) / hw;
    if (py < 52) return .72 - Math.hypot((px - 113) / 40, (py - 42) / 26) * .5 + .12 * side;
    const bt = ((py - 52) % 12) / 12, puff = Math.sin(bt * Math.PI);
    return .18 + .5 * puff - .22 * side * side + .14 * side + (hash(px, py) - .5) * .06;
  }, ['#0a1a26', '#122c3c', '#1a3e54', '#245470', '#306e90', '#4488ac', '#5ea2c4']);
  shade(84, 24, 142, 58, inEll(113, 40, 28, 16), (px, py) => .9 - Math.hypot((px - 120) / 28, (py - 34) / 16) * .55 - (inEll(108, 42, 9, 5)(px, py) ? .2 : 0), ['#6a6458', '#8a8478', '#aaa496', '#c8c2b4', '#e2ded2', '#f2eee4']);
  shade(120, 54, 166, 100, inPoly([[126, 56], [162, 56], [158, 98]]), (px, py) => .3 + (py - 56) / 42 * .25 + (px - 126) / 36 * .35, ['#5a2410', '#7a3414', '#a04a1c', '#c86428', '#e08438']);
  line(126, 56, 158, 98, '#6ab2d4'); line(127, 56, 159, 98, '#2a5a78');
  for (let y = 100; y < 146; y += 3) R(113 + 52 - (y - 42) * .16 - 4, y, 1, 2, '#b8c0c8');
  R(157, 116, 3, 5, '#d8dde2');
  // beanie with pompom, wool socks
  shade(52, 18, 76, 40, inEll(64, 30, 11, 9), (px, py) => .7 - Math.hypot((px - 68) / 11, (py - 26) / 9) * .5 + ((py >> 1) % 2 ? .1 : 0), ['#4a0e14', '#7a1a22', '#a02a30', '#c84a48']);
  R(56, 34, 17, 2, '#e8e0d0'); disc(60, 22, 3, '#f2eee4');
  shade(160, 142, 178, 162, (px, py) => inEll(166, 150, 4, 8)(px, py) || inEll(173, 152, 4, 8)(px, py), (px, py) => .6 + (py > 155 ? .25 : 0) - (px % 7 === 0 ? .2 : 0), ['#5a1a14', '#8a2a20', '#e6dcc8', '#f2ecdc']);
  // big trekking pack with a bedroll on top
  shade(190, 26, 248, 88, (px, py) => px >= 192 && px <= 244 && py >= 28 && py <= 86 && !((px < 196 || px > 240) && (py < 32 || py > 82)), (px, py) => {
    const s = (px - 218) / 26; return .6 - .45 * s * s + .15 * s - (py < 40 && py > 37 ? .3 : 0) + (hash(px, py) - .5) * .05;
  }, ['#141e0e', '#1e2a14', '#2e3e1e', '#41562a', '#566e38', '#6e8848']);
  shade(200, 52, 238, 80, (px, py) => px >= 202 && px <= 236 && py >= 54 && py <= 78, (px, py) => .55 - ((px - 219) / 17) ** 2 * .4 + (py === 66 ? -.35 : 0), ['#1e2a14', '#2e3e1e', '#41562a', '#566e38', '#6e8848']);
  R(197, 30, 4, 56, '#12180c'); R(235, 30, 4, 56, '#12180c'); R(196, 60, 6, 4, '#a8acb0'); R(234, 60, 6, 4, '#a8acb0');
  tube(190, 22, 246, 22, 6, ['#c86a4a', '#9a4a32', '#6a2e1e']); ell(246, 22, 2.5, 6, '#e0a080'); R(206, 15, 3, 14, '#1a1208'); R(230, 15, 3, 14, '#1a1208');
  // first aid kit
  shade(250, 30, 278, 58, all, (px, py) => .7 - (py - 30) / 24 * .25 - (px - 250) / 28 * .2, ['#5a0e10', '#8a1a1c', '#b02a28', '#d04440']);
  R(250, 54, 28, 4, '#4a0a0c'); R(262, 37, 4, 14, '#f2f0ea'); R(257, 42, 14, 4, '#f2f0ea'); R(260, 28, 8, 2, '#2a2a2a');
  // lantern seen from above, hanging: handle loop, frame, glass, cap
  for (let a = 0; a < 6.28; a += .2) R(172 + Math.cos(a) * 16, 64 + Math.sin(a) * 16, 1, 1, a > 3.6 && a < 5.8 ? '#8a8a8a' : '#4a4a4a');
  shade(158, 50, 187, 79, inEll(172, 64, 13, 13), (px, py) => .9 - Math.hypot(px - 168, py - 60) / 18, ['#141414', '#262626', '#3a3a3a', '#5a5a5a']);
  shade(162, 54, 183, 75, inEll(172, 64, 10, 10), (px, py) => 1 - Math.hypot(px - 172, py - 64) / 13, ['#a0602a', '#e0a040', '#ffd27a', '#ffe9a8', '#fff6d8']);
  for (let a = 0; a < 6.28; a += 1.05) line(172 + Math.cos(a) * 5, 64 + Math.sin(a) * 5, 172 + Math.cos(a) * 10, 64 + Math.sin(a) * 10, '#2a2a2a');
  disc(172, 64, 5, '#1e1e1e'); disc(172, 64, 3.5, '#3a3a3a'); R(170, 62, 2, 1, '#6a6a6a');
  // dream journal and pencil
  shade(184, 94, 218, 122, all, (px, py) => .8 - Math.abs(px - 201) / 17 * .4 - (py - 94) / 28 * .15 - ((py - 98) % 4 === 0 && px > 186 && px < 216 && px !== 201 ? .3 : 0), ['#8a8070', '#b0a894', '#d4ccb8', '#ece6d6']);
  line(201, 94, 201, 121, '#6a6050'); tube(206, 116, 220, 106, 1, ['#f0c040', '#c89a20', '#8a6a10']); R(219, 105, 2, 2, '#e8c8a0');
  // trail map with a compass on it
  shade(222, 98, 268, 130, all, (px, py) => .7 - (Math.floor((px - 222) / 11.5) % 2 ? .2 : 0) - (py > 114 ? .1 : 0), ['#7a6a48', '#a8946a', '#cbb88c', '#e0d0a6']);
  for (let i = 0; i < 12; i++) R(226 + i * 3.4, 124 - Math.sin(i * .8) * 6 - i * .8, 2, 1, '#b8321a');
  R(246, 102, 1, 1, '#b8321a'); R(248, 102, 1, 1, '#b8321a'); R(247, 103, 1, 1, '#b8321a'); R(246, 104, 1, 1, '#b8321a'); R(248, 104, 1, 1, '#b8321a');
  // brass compass
  shade(266, 112, 300, 146, inEll(283, 129, 15, 15), (px, py) => .95 - Math.hypot(px - 278, py - 124) / 24, ['#3a2808', '#5a3c10', '#8a6420', '#b88a34', '#e0b860', '#f6dc94']);
  disc(283, 112, 3, '#8a6420'); disc(283, 112, 1.5, '#2a1c08');
  shade(270, 116, 297, 143, inEll(283, 129, 11.5, 11.5), (px, py) => .85 - Math.hypot(px - 280, py - 126) / 22, ['#a8a290', '#cfc9b6', '#ece6d4', '#f8f4e8']);
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, r0 = k % 4 ? 9.5 : 8; line(283 + Math.cos(a) * r0, 129 + Math.sin(a) * r0, 283 + Math.cos(a) * 11, 129 + Math.sin(a) * 11, '#4a3a20'); }
  R(282, 119, 1, 3, '#b8321a'); R(281, 120, 1, 1, '#b8321a'); R(283, 120, 1, 1, '#b8321a');
  poly([[283, 129], [285.5, 127], [289, 121], [286, 130]], '#c83030'); poly([[283, 129], [280.5, 131], [277, 137], [280, 128]], '#e8e4d8');
  poly([[283, 129], [289, 121], [286, 130]], '#8a1a1a'); disc(283, 129, 1.6, '#3a2a10'); R(282, 128, 1, 1, '#c8a050');
  for (let a = 3.6; a < 4.6; a += .1) R(283 + Math.cos(a) * 9, 129 + Math.sin(a) * 9, 1, 1, '#ffffffaa');
  // thermos and enamel mug
  tube(186, 146, 222, 146, 5, ['#5a8a6a', '#3a6a4a', '#1e3e2a']); tube(222, 146, 228, 146, 5.5, STEEL);
  shade(232, 138, 252, 158, inEll(242, 148, 9, 9), (px, py) => .8 - Math.hypot(px - 239, py - 145) / 12, ['#1a3a6a', '#2a5a9a', '#4a7aba', '#e8ecf2']);
  ell(242, 148, 6.5, 6.5, '#0e1a2a'); R(240, 146, 2, 1, '#3a2a1a');
});

/* table close-up, baked background and props */
// items sit at different depths on the table; each casts a soft shadow away from the lantern
const OFF = { lantern: [0, 12], radio: [4, -6], walkie: [8, 10], pot: [0, -8], fish: [0, 14] };
const shadowE = (cx, cy, rx, ry) => { ell(cx, cy, rx, ry, '#0000004a'); ell(cx, cy, rx * .7, ry * .6, '#00000040'); };
const tableBg = bake(() => {
  for (let i = 0; i < 30; i++) tr(makePine(40 + (hash(i, 21) * 26 | 0), PF, SF, sd++), i * 11 + hash(i, 22) * 6, 100);
  fog(70, 104, '#2a3762', .5);
  for (let i = 0; i < 14; i++) tr(makePine(70 + (hash(i, 23) * 40 | 0), PM, SM, sd++), i * 24 + hash(i, 24) * 12, 110);
  ground(104, GROUND, true);
  [[-10, 170, 118], [330, 170, 120]].forEach(([px, h, b]) => tr(makePine(h, PN, SN, sd++), px, b));
  R(0, 152, W, 28, '#0c120d');
  shade(-20, 112, 340, 152, inPoly([[16, 112], [304, 112], [340, 152], [-20, 152]]), (px, py) => {
    const t = (py - 112) / 40, u = (px - 160) / (144 + t * 36), plank = ((u + 1) * 3) % 1;
    return .35 + t * .3 + (plank < .03 ? -.35 : 0) + (hash(px >> 2, py) - .5) * .12;
  }, ['#3a2410', '#4e3218', '#6a4626', '#8a6038', '#a87a4a']);
  for (let px = 16; px < 304; px++) if (hash(px, 5) > .3) R(px, 112, 1, 1, '#c8d2e8');
  shade(0, 152, W, 160, all, (px, py) => .7 - (py - 152) / 8 * .5, ['#2e1e10', '#4a3220', '#5a3d24', '#8a6038']);
  R(14, 160, 10, 20, '#4a3220'); R(14, 160, 3, 20, '#5e4029'); R(296, 160, 10, 20, '#3e2a1b'); R(296, 160, 3, 20, '#4a3220');

  // telescope
  shade(36, 135, 92, 143, inEll(64, 139, 26, 3), () => .5, ['#2e1e10', '#3a2614']);
  tube(64, 80, 40, 136, 1.6, STEEL); tube(64, 80, 64, 140, 1.6, STEEL); tube(64, 80, 88, 134, 1.6, STEEL);
  poly([[52, 112], [76, 112], [64, 117]], '#3a3c44'); line(52, 112, 76, 112, '#5a5d66');
  R(57, 74, 14, 9, '#2b2d33'); R(57, 74, 14, 2, '#4a4d56'); R(62, 70, 4, 5, '#33353c');
  tube(34, 96, 98, 60, 6, WHITE);
  tube(50, 87, 52.6, 85.5, 6.6, STEEL); tube(74, 73.5, 76.6, 72, 6.6, STEEL);
  tube(96, 61.2, 111, 52.8, 7, STEEL);
  ell(111, 52.8, 3, 6.5, '#1e2026'); ell(111.6, 52.6, 2, 4.8, '#6f9ad8'); R(111, 50, 1, 1, '#cfe2ff');
  tube(26, 100.5, 36, 95, 4, STEEL); tube(27, 99, 24, 90, 2.6, STEEL); R(22, 88, 4, 2, '#5a5d66');
  line(62, 77, 61, 73, '#2b2d33'); line(74, 70, 73, 66, '#2b2d33');
  tube(57, 74, 80, 61, 2.2, WHITE); ell(80, 61, 1, 2.2, '#3a4a6a');
  // lantern
  x.save(); x.translate(...OFF.lantern);
  shadowE(120, 130, 13, 2.6);
  R(110, 126, 18, 4, '#2c2c2c'); R(110, 126, 18, 1, '#4a4a4a');
  R(111, 98, 2, 28, '#2c2c2c'); R(125, 98, 2, 28, '#2c2c2c'); R(113, 100, 12, 26, '#ffd27a'); R(113, 100, 3, 26, '#ffe9a8');
  poly([[108, 98], [130, 98], [125, 92], [113, 92]], '#3a3a3a'); R(117, 88, 4, 4, '#2c2c2c');
  for (let i = 0; i <= 12; i++) R(113 + i, 88 - Math.sin(i / 12 * Math.PI) * 7, 1, 1, '#6a6a6a');
  x.restore();
  // radio body
  x.save(); x.translate(...OFF.radio);
  shadowE(172, 128, 36, 4);
  for (let i = 0; i <= 36; i++) R(146 + i, 87 - Math.sin(i / 36 * Math.PI) * 9, 1, 2, '#3a2e24');
  poly([[134, 92], [190, 92], [197, 86], [141, 86]], '#9a7c5e'); poly([[190, 92], [197, 86], [197, 122], [190, 128]], '#4c3c2e');
  shade(134, 92, 190, 128, all, (px, py) => .65 - (py - 92) / 36 * .3 + (hash(px >> 1, py) - .5) * .06, ['#5a4636', '#6a5440', '#7a6048', '#8e7254']);
  R(137, 96, 24, 26, '#4a3a2c');
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) R(139 + c * 3, 98 + r * 3, 2, 2, '#2a2018');
  R(165, 97, 22, 11, '#1a1208'); for (let i = 0; i < 7; i++) R(167 + i * 3, 99, 1, 2, '#8a6a30');
  disc(170, 117, 4, '#2a2018'); R(168, 115, 2, 1, '#5a4636'); disc(182, 117, 4, '#2a2018'); R(180, 115, 2, 1, '#5a4636');
  x.restore();
  // walkie-talkie
  x.save(); x.translate(...OFF.walkie);
  shadowE(219, 128, 12, 2.6);
  tube(217, 86, 217, 62, 1.8, ['#4a4d56', '#2a2d33', '#16181c']); disc(217, 62, 2, '#2a2d33');
  poly([[220, 86], [224, 83], [224, 125], [220, 128]], '#16181c'); poly([[204, 86], [220, 86], [224, 83], [208, 83]], '#3a3d44');
  R(204, 86, 16, 42, '#2a2d33'); R(204, 86, 2, 42, '#3a3d44');
  R(207, 91, 10, 8, '#0c0e10'); R(208, 92, 8, 6, '#9fe870');
  for (let i = 0; i < 5; i++) R(207, 103 + i * 3, 10, 1, '#16181c');
  R(207, 120, 10, 3, '#b83030'); R(202, 98, 2, 9, '#4a4d56');
  x.restore();
  // fish on a cutting board
  x.save(); x.translate(-8 + OFF.fish[0], OFF.fish[1]);
  shadowE(310, 133, 24, 2.4);
  poly([[278, 122], [318, 122], [326, 130], [286, 130]], '#b08a5a'); R(286, 130, 40, 3, '#7a5a38');
  poly([[284, 120], [296, 115], [312, 117], [318, 113], [318, 123], [312, 120], [296, 123]], '#9fb3bf');
  poly([[284, 120], [296, 115], [312, 117], [296, 118]], '#5f7686'); poly([[288, 121], [296, 123], [310, 121]], '#d6e2e8');
  poly([[298, 115], [302, 112], [305, 116]], '#5f7686'); R(288, 117, 1, 1, '#111'); R(287, 116, 1, 1, '#e8e8e8');
  x.restore();
});

const tablePotImg = bake(() => {
  // soup pot
  shadowE(256, 127, 23, 3.6);
  shade(233, 100, 270, 125, all, (px) => .85 - (px - 233) / 37 * .75, ['#2e2e34', '#3a3a40', '#55555c', '#6e6e76', '#8a8a92']);
  ell(251, 125, 18, 3.5, '#3a3a40');
  ell(251, 100, 18, 4, '#9a9aa2'); ell(251, 100, 16, 3, '#6a3a16'); ell(251, 100, 13, 2, '#8a4a1c');
  R(244, 99, 2, 1, '#e0a040'); R(253, 101, 2, 1, '#5a8a3a'); R(258, 99, 1, 1, '#e0a040'); R(248, 101, 1, 1, '#c9b38a');
  R(229, 104, 4, 3, '#2c2c30'); R(269, 104, 4, 3, '#2c2c30');

});

/* the soup pot, seen from above */
const PX = 160, PY = 92, PR = 80;
const potBg = bake(() => {
  shade(0, 0, W, H, all, (px, py) => {
    const d = Math.hypot(px - PX, (py - PY) * 1.1);
    return d < PR + 26 ? .62 - (d - PR) / 42 + (hash(px >> 1, py >> 1) - .5) * .35 : .1 + hash(px >> 1, py >> 1) * .14;
  }, ['#0a0806', '#1a0e06', '#3a1a08', '#6a2a0a', '#a8420e', '#e07020']);
  const ang = (px, py) => Math.atan2(py - PY, px - PX), dist = (px, py) => Math.hypot(px - PX, py - PY);
  shade(PX - PR, PY - PR, PX + PR, PY + PR, (px, py) => { const d = dist(px, py); return d <= PR && d > PR - 7; },
    (px, py) => .5 + .42 * Math.cos(ang(px, py) + 2.36) + (dist(px, py) > PR - 2 ? -.15 : 0), ['#1e2026', '#3a3c44', '#5a5d66', '#8a8d96', '#b8bbc4', '#e2e4ea']);
  shade(PX - PR, PY - PR, PX + PR, PY + PR, (px, py) => { const d = dist(px, py); return d <= PR - 7 && d > PR - 14; },
    (px, py) => .35 - .3 * Math.cos(ang(px, py) + 2.36) - (dist(px, py) - (PR - 14)) / 7 * .2, ['#121418', '#1e2026', '#33353c', '#4a4d56']);
  const SRAD = PR - 14;
  shade(PX - SRAD, PY - SRAD, PX + SRAD, PY + SRAD, (px, py) => dist(px, py) <= SRAD,
    (px, py) => { const d = dist(px, py); return .42 + .13 * Math.sin(ang(px, py) * 2 + d * .17) + .14 * (1 - d / SRAD) + (hash(px, py) - .5) * .06; },
    ['#3a1606', '#4a1e08', '#6a2e0e', '#8a4214', '#a85a1c', '#c47428']);
  const spot = i => { const a = hash(i, 31) * 6.283, r = Math.sqrt(hash(i, 32)) * (SRAD - 8); return [PX + Math.cos(a) * r, PY + Math.sin(a) * r]; };
  for (let i = 0; i < 16; i++) { const [sx, sy] = spot(i + 200); ell(sx, sy, 2 + hash(i, 4) * 2, 1 + hash(i, 5), '#d8902a'); }
  for (let i = 0; i < 7; i++) { const [sx, sy] = spot(i); disc(sx, sy + 1, 4.5, '#5a2a0a'); disc(sx, sy, 4.5, '#e0782a'); disc(sx, sy, 3, '#f09a48'); disc(sx - 1, sy - 1, 1, '#ffc488'); }
  for (let i = 0; i < 6; i++) { const [sx, sy] = spot(i + 20); R(sx - 3, sy - 2, 7, 7, '#7a6030'); R(sx - 3, sy - 3, 6, 6, '#d8c088'); R(sx - 3, sy - 3, 6, 2, '#ece0b0'); R(sx + 2, sy - 2, 1, 5, '#a88e50'); }
  for (let i = 0; i < 16; i++) { const [sx, sy] = spot(i + 40); disc(sx, sy, 1.8, '#3a6a24'); disc(sx, sy, 1.4, '#6aa040'); R(sx - 1, sy - 1, 1, 1, '#a8d870'); }
  for (let i = 0; i < 4; i++) { const [sx, sy] = spot(i + 60); x.save(); x.beginPath(); x.arc(sx, sy, 5, Math.PI, 0); x.closePath(); x.fillStyle = '#c8b090'; x.fill(); x.restore(); R(sx - 1, sy, 2, 4, '#c8b090'); for (let k = -3; k <= 3; k += 2) line(sx, sy, sx + k, sy - 3, '#8a6a48'); }
  for (let i = 0; i < 40; i++) { const [sx, sy] = spot(i + 80); R(sx, sy, 1 + (i % 2), 1, i % 3 ? '#2e5a1e' : '#1a1a12'); }
  // the two hero ingredients
  disc(126, 79, 7, '#5a2a0a'); disc(126, 78, 7, '#e0782a'); disc(126, 78, 5, '#f09a48'); disc(126, 78, 2, '#e0782a'); disc(124, 76, 1.5, '#ffd0a0');
  x.save(); x.beginPath(); x.arc(188, 114, 8, Math.PI, 0); x.closePath(); x.fillStyle = '#d8c0a0'; x.fill(); x.restore();
  R(186, 114, 4, 7, '#d8c0a0'); R(186, 114, 1, 7, '#ece0c8'); for (let k = -6; k <= 6; k += 2) line(188, 114, 188 + k, 109, '#8a6a48'); line(181, 114, 195, 114, '#a88a68');
  // ladle resting in the pot
  tube(214, 55, 262, 18, 2.6, ['#d0d2d8', '#8a8d96', '#4a4d56']);
  disc(202, 66, 14, '#3a3c44'); disc(202, 66, 13, '#8a8d96'); disc(202, 66, 11.5, '#5a5d66'); disc(202, 66, 10.5, '#6a2e0e'); disc(200, 64, 7, '#8a4214'); disc(197, 61, 2, '#c47428');
  for (let a = 3.4; a < 4.8; a += .12) R(202 + Math.cos(a) * 12.5, 66 + Math.sin(a) * 12.5, 1, 1, '#d0d2d8'); disc(262, 18, 3, '#8a8d96'); disc(262, 18, 1.4, '#2a2c32');
});

/* sky behind the telescope: faint milky way and hundreds of stars, baked once */
const skyBg = bake(() => {
  shade(0, 0, W, H, all, (px, py) => { const d = Math.abs((py - 90) + (px - 160) * .45) / 46; return .4 * Math.max(0, 1 - d) * (.6 + .4 * hash(px >> 3, py >> 3)) + (hash(px, py) - .5) * .05; }, ['#020308', '#05070f', '#0a0e1e', '#121830', '#1c2444']);
  for (let i = 0; i < 520; i++) {
    const sx = hash(i, 41) * W, sy = hash(i, 42) * H, near = Math.max(0, 1 - Math.abs((sy - 90) + (sx - 160) * .45) / 46);
    if (hash(i, 43) > .35 + near * .5) continue;
    const c = hash(i, 44); R(sx, sy, 1, 1, c > .97 ? '#ffd9a0' : c > .94 ? '#a9c4ff' : c > .7 ? '#8a8fb8' : '#4a4f78');
  }
});
const TWINK = Array.from({ length: 120 }, (_, i) => ({ x: hash(i, 51) * W | 0, y: hash(i, 52) * H | 0, p: hash(i, 53) * 6.3, s: .4 + hash(i, 54) * 1.6 }));

/* ---------- things you can drag ---------- */
const LOGC = ['#9a6a48', '#6b4630', '#3e2818'];
const LOGS = [[131, 149], [126, 154], [136, 155]].map(([hx, hy]) => ({ hx, hy, x: hx, y: hy, used: 0, anim: 0 }));
const pot = { hx: 254, hy: 113, x: 254, y: 113, fire: false, anim: 0 };
const FIRE_AT = (it) => Math.hypot(it.x - FX, it.y - FY) < 26;
function drawLog(l) { tube(l.x - 9, l.y + 1, l.x + 9, l.y - 1, 2.6, LOGC); ell(l.x + 9, l.y - 1, 1.6, 2.6, '#c49a6a'); R(l.x + 9, l.y - 1, 1, 1, '#7a5034'); }
function drawCampPot() {
  const px = pot.x, py = pot.y;
  if (pot.fire && !drag) { line(FX, FY - 38, FX - 20, FY + 7, '#4a2f1c'); line(FX, FY - 38, FX + 20, FY + 7, '#3a2414'); line(FX, FY - 38, FX + 3, FY + 9, '#5a3a22'); line(FX, FY - 38, px, py - 3, '#6a6a6a'); }
  for (let i = -7; i <= 7; i++) R(px + i, py, 1, 10, i < -3 ? '#8a8a92' : i < 1 ? '#6e6e76' : i < 4 ? '#55555c' : '#3a3a40');
  ell(px, py + 10, 7, 1.6, '#3a3a40'); ell(px, py, 7.5, 2, '#9a9aa2'); ell(px, py, 6, 1.4, '#6a3a16'); R(px - 2, py - 1, 1, 1, '#e0a040');
  for (let i = 0; i <= 10; i++) R(px - 5 + i, py - 1 - Math.sin(i / 10 * Math.PI) * 4, 1, 1, '#5a5a5a');
}
// the thing peeking out from behind a pine, only seen when the fire is big
const BIG = [], HX = 170;
{
  const ins = (px, py) => ((px - HX) / 4.6) ** 2 + ((py - 82) / 5.2) ** 2 < 1 || (py >= 75 && py < 79 && Math.abs(px - HX - .5) <= (py - 75) * .9) ||
    ((px - HX - 5) / 8) ** 2 + ((py - 95) / 10) ** 2 < 1 || (py >= 88 && py <= 106 && Math.abs(px - (HX - 6 - (py - 88) * .08)) < 1.9);
  for (let py = 70; py <= 108; py++) for (let px = 150; px <= 190; px++) if (ins(px, py)) BIG.push([px, py, !ins(px - 1, py) ? '#6a4628' : !ins(px, py - 1) ? '#3a2616' : hash(px, py) > .6 ? '#1e140c' : '#120c08']);
}
const bigVis = () => Math.max(0, Math.min(1, (fireLvl - 2.4) / 1.1));
const STILL = /still/.test(location.search);
let drag = null, dragged = false, IDX = [], NUM = new Map(), dial = '', dialT;

/* ---------- scenes ---------- */
const doorIn = inPoly(DOOR);
const S = {
  camp: {
    amb: .34, sky: HZ,
    lights: () => [{ x: FX, y: FY - 4, r: 115 + fireLvl * 18, k: 1.05, f: 1 }],
    objs: [
      ...LOGS.map(l => ({ n: 'log (drag it onto the fire)', nonav: 1, drag: l, show: () => !l.used, get b() { return [l.x - 11, l.y - 5, 22, 10]; } })),
      { n: 'the pot (drag it onto the fire)', nonav: 1, drag: pot, isPot: 1, go: 'pot', get b() { return [pot.x - 9, pot.y - 6, 18, 18]; } },
      { n: '???', bonus: 1, show: () => bigVis() > .5, b: [HX - 10, 62, 28, 48], at: [HX - 1, 56], p: 'bonus' },
      { b: [24, 72, 104, 64], n: 'the tent', go: 'tent' },
      { b: [130, 104, 40, 46], n: 'the campfire', p: 'fire', more: [{ t: 'throw a log on', f: () => addLog() }] },
      { b: [188, 96, 82, 54], n: 'the table', go: 'table' },
      { b: [206, 140, 40, 30], n: 'the cooler', p: 'cooler' },
      { b: [224, 16, 32, 32], n: 'the moon (try the telescope)' }
    ],
    draw(t) {
      skyBands(HZ); stars(t, HZ - 12);
      x.drawImage(campBack, 0, 0);
      const v = bigVis(); if (v > 0 && window.CARART) { x.globalAlpha = v; CARART.yeti(HX + 3, 110, 48); x.globalAlpha = 1; }   // the same white thing from the road, between the pines
      x.drawImage(campFront, 0, 0);
      const a = ANG[ant % 4]; line(244, 109, 244 + Math.sin(a[1]) * 12, 109 - Math.cos(a[1]) * 12, '#c8c8c8');
      for (const l of LOGS) if (!l.used && l !== (drag && drag.o.drag)) drawLog(l);
      if (!(drag && drag.o.isPot)) drawCampPot();
      steam(pot.x, pot.y - 3, 3);
      if (pot.fire) steam(pot.x, pot.y - 3, 4);
      ell(FX, FY, 9, 2.5, '#ff7a1f'); fire(FX, FY);
      x.drawImage(campFg, 0, 0);
    },
    over(t) {
      R(238, 114, 3, 1, '#ffcf5a');
      if (bigVis() > .6 && t % 6000 > 160 && window.CARART) CARART.eyes(HX + 3, 110, 48, .8);
      if (drag) { if (drag.o.isPot) drawCampPot(); else drawLog(drag.o.drag); }
      snowfall(t);
    }
  },

  tent: {
    amb: .3, sky: 0,
    lights: () => { const l = [{ x: 172, y: 64, r: 150, k: .95, f: 1 }]; if (torch) l.push({ x: 298, y: 152, r: 90, k: 1.1 }); return l; },
    objs: [
      { b: [60, 14, 108, 148], n: 'sleeping bag', p: 'sleep' },
      { b: [184, 94, 36, 30], n: "asma's journal", fn: () => openJournal() },
      { b: [188, 14, 62, 76], n: 'backpack', p: 'pack' },
      { b: [248, 26, 32, 34], n: 'first aid kit', p: 'aid' },
      { b: [220, 96, 50, 36], n: 'trail map', p: 'map' },
      { b: [254, 144, 34, 16], n: 'torch', fn: () => { torch = !torch; } },
      { b: [156, 48, 32, 32], n: 'lantern' },
      { b: [266, 112, 34, 34], n: 'compass', p: 'compass' },
      { b: [132, 132, 56, 46], n: 'way out', go: 'camp' }
    ],
    draw() {
      x.drawImage(tentBg, 0, 0);
      tube(258, 152, 278, 152, 3, ['#c0c4ca', '#8b8f96', '#5a5e66']); tube(278, 152, 284, 152, 4, CHROME);
      R(284, 149, 1, 7, torch ? '#fff6c8' : '#6d7078'); R(264, 149, 3, 2, '#c33');
    },
    over(t) { R(168, 60, 8, 8, '#fff6d8'); snowfall(t, doorIn); }
  },

  table: {
    amb: .28, sky: 0,
    lights: () => [{ x: 119, y: 106 + OFF.lantern[1], r: 160, k: 1, f: 1 }, { x: -10, y: 200, r: 130, k: .55, f: 1 }],
    objs: [
      { b: [22, 46, 94, 96], n: 'telescope', go: 'sky', at: [60, 62] },
      { b: [134, 34, 72, 92], n: 'radio', p: 'radio', fn: () => { ant++; }, at: [160, 76] },
      { b: [206, 66, 30, 74], n: 'walkie-talkie', p: 'walkie', at: [216, 120] },
      { b: [228, 76, 46, 46], n: 'the pot', go: 'pot', show: () => !pot.fire, at: [248, 84] },
      { b: [266, 118, 50, 30], n: 'the fish', p: 'fish', at: [284, 120] },
      { b: [106, 80, 26, 54], n: 'lantern', at: [116, 90] }
    ],
    draw(t) {
      R(0, 0, W, H, '#0c120d'); skyBands(100); stars(t, 80);
      x.drawImage(tableBg, 0, 0);
      if (!pot.fire) { x.drawImage(tablePotImg, ...OFF.pot); steam(251, 96 + OFF.pot[1], 8); }
      const a = ANG[ant % 4];
      for (let i = 0; i < 2; i++) { const ox = OFF.radio[0], oy = OFF.radio[1], ax = (i ? 186 : 142) + ox, ay = 88 + oy, an = a[i], ex = ax + Math.sin(an) * 34, ey = ay - Math.cos(an) * 34; tube(ax, ay, (ax + ex) / 2, (ay + ey) / 2, 1.1, CHROME); line((ax + ex) / 2, (ay + ey) / 2, ex, ey, '#d0d0d0'); R(ex - 1, ey - 1, 2, 2, '#e8e8e8'); }
      R(166 + 9 + OFF.radio[0] + Math.sin(t * .0005) * 8, 98 + OFF.radio[1], 1, 9, '#ff5a3a');
      if (Math.random() < .02) ps.push({ k: 'n', x: 219 + OFF.walkie[0] + rnd(-2, 4), y: 62 + OFF.walkie[1], vx: rnd(-.05, .15), vy: -rnd(.15, .25), l: 1, d: .008, c: ['#9fe870', '#ffd27a', '#c9cbe0'][(Math.random() * 3) | 0] });
    },
    over(t) { R(116, 102 + OFF.lantern[1], 6, 20, '#fff0c0'); R(209 + OFF.walkie[0], 93 + OFF.walkie[1], 6, 4, '#c8ffa0'); snowfall(t); }
  },

  pot: {
    amb: .5, sky: 0,
    lights: () => [{ x: PX, y: PY, r: 190, k: pot.fire ? .7 : .45, f: 1 }],
    objs: [
      { b: [117, 69, 18, 18], n: 'carrot', p: 'harvest' },
      { b: [178, 104, 20, 18], n: 'mushroom', p: 'shroom' },
      { b: [186, 12, 82, 70], n: 'ladle' },
      { b: [PX - 66, PY - 66, 132, 132], n: 'the soup', p: 'pot' }
    ],
    draw() {
      x.drawImage(potBg, 0, 0);
      if (Math.random() < .04) { const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * 58; ps.push({ k: 'b', x: PX + Math.cos(a) * r, y: PY + Math.sin(a) * r, vx: 0, vy: 0, l: 1, d: .02 }); }
      if (Math.random() < .06) ps.push({ k: 'm', x: PX + rnd(-50, 50), y: PY + rnd(-40, 40), vx: 0, vy: -rnd(.08, .15), l: 1, d: .006 });
    }
  },

  sky: {
    amb: null, scope: true, objs: [],
    draw(t) {
      x.drawImage(skyBg, 0, 0);
      for (const s of TWINK) { const a = .5 + .5 * Math.sin(t * .001 * s.s + s.p); if (a > .4) R(s.x, s.y, 1, 1, a > .88 ? '#ffffff' : '#9a9fd0'); }
      x.drawImage(moon, 160 - MC, 90 - MC);
      for (const s of window.STARS) { R(s.x, s.y - 2, 1, 5, '#fff2b0'); R(s.x - 2, s.y, 5, 1, '#fff2b0'); R(s.x, s.y, 1, 1, '#ffffff'); }
    }
  }
};
S.sky.objs = window.MOON.map(c => { const cx = 160 + c.x * MR, cy = 90 + c.y * MR, r = c.r * MR; return { b: [cx - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4], n: c.title, proj: c }; })
  .concat(window.STARS.map(s => ({ b: [s.x - 4, s.y - 4, 9, 9], n: s.title, proj: s })));
const BACK = {};
const backOf = s => BACK[s] ? BACK[s]() : ({ tent: ['back to the fire', 'camp'], table: ['back to the fire', 'camp'], sky: ['back to the table', 'table'], pot: pot.fire ? ['back to the fire', 'camp'] : ['back to the table', 'table'] })[s];
const visible = o => !o.show || o.show();
const isProj = o => !o.nonav && (o.p || o.proj);
// project numbers run through the whole game, in story order (page files add their scenes first)
function renumber() { NUM.clear(); let n = 0; for (const s of ['car', 'crash', 'walk', 'forecourt', 'store', 'aisle', 'till', 'camp', 'tent', 'table', 'pot', 'sky']) if (S[s]) for (const o of S[s].objs) if (isProj(o) && !o.bonus) NUM.set(o, { n: ++n, s }); }
const numOf = o => o.bonus ? '???' : NUM.get(o).n;   // the bonus has no number
// sentence case: a capital at the start of every sentence and every line, wherever text is shown
const CAP = s => String(s).replace(/(^|[.!?]\s+|\n+)(["'“‘(…\s]*)([a-z])/g, (m, a, q, c) => a + q + c.toUpperCase());
window.CAP = CAP;
renumber();
const TINT = { camp: '#08100a99', tent: '#140a0499', table: '#0e080499', pot: '#10060299', sky: '#02041299' };

/* ---------- light, scope mask and dissolve, in one pass ---------- */
function post(sc, t) {
  const im = x.getImageData(0, 0, W, H), d = im.data, S2 = SR * SR, S3 = (SR + 3) ** 2;
  const L = sc.lights ? sc.lights() : [], fl = .93 + .07 * Math.sin(t * .009) + rnd(-.025, .025);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = (py * W + px) * 4, b = bay(px, py);
    if (sc.scope) {
      const dd = (px - 160) ** 2 + (py - 90) ** 2;
      if (dd > S2) { const v = dd < S3 ? 27 : 0; d[i] = v; d[i + 1] = v; d[i + 2] = v + 6; if (!(trans > 0 && b < trans)) continue; }
    }
    if (sc.amb != null) {
      let lf = 0;
      for (const l of L) { const dx = px - l.x, dy = (py - l.y) * 1.5, v = 1 - Math.sqrt(dx * dx + dy * dy) / l.r; if (v > 0) lf += v * l.k * (l.f ? fl : 1); }
      if (py < sc.sky) { const q = Math.floor(lf * .4 * 6 + b) / 6; d[i] = d[i] * .95 + 150 * q; d[i + 1] = d[i + 1] * .95 + 70 * q; d[i + 2] *= .97; }
      else { const v = Math.floor((sc.amb + lf * 1.15) * 6 + b) / 6, w = Math.min(lf, 1); d[i] *= v * (.88 + w * .4); d[i + 1] *= v * (.95 + w * .06); d[i + 2] *= v * (1.18 - w * .45); }
    }
    if (trans > 0 && b < trans) { d[i] = 5; d[i + 1] = 7; d[i + 2] = 15; }
  }
  x.putImageData(im, 0, 0);
}

const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
// the green markers are buttons: they do the thing straight away
$('nums').addEventListener('click', e => { const m = e.target.closest('.mk'); if (!m) return; const o = S[scene].objs[+m.dataset.i]; (o.markFn || o.fn || (() => 0))(); });
function tags() {
  const box = $('nums'); if (STILL || transTo) { box.innerHTML = ''; return; }
  const r = cv.getBoundingClientRect(), s = r.width / W;
  box.innerHTML = IDX.map(i => { const o = S[scene].objs[i], ax = o.at ? o.at[0] + 4 : o.b[0] + o.b[2] / 2, ay = o.at ? o.at[1] : o.b[1] + 2; return `<span data-i="${i}"${o.act && o.act() ? ' class="act"' : ''} style="left:${r.left + ax * s}px;top:${r.top + ay * s}px">${numOf(o)}</span>`; }).join('');
  // things to do that aren't projects (no number): a small green marker instead
  box.innerHTML += S[scene].objs.map((o, i) => (!o.mark || !o.act || !o.act() || !visible(o)) ? '' : `<span data-i="${i}" class="act mk" style="left:${r.left + (o.markAt ? o.markAt[0] : o.b[0] + o.b[2] / 2) * s}px;top:${r.top + Math.min(138, o.markAt ? o.markAt[1] : o.b[1] + 2) * s}px">${o.mark}</span>`).join('');
}
function numbers() {
  return;
  IDX.forEach((i, k) => {
    const o = S[scene].objs[i], s = String(NUM.get(o).n), w = s.length * 4 + 1, nx = Math.round(o.at ? o.at[0] : o.b[0] + o.b[2] / 2 - w / 2), ny = Math.round(o.at ? o.at[1] : o.b[1] + 2), hot = hov === o;
    R(nx, ny, w + 2, 7, hot ? '#ffe08a' : '#05070fcc');
    [...s].forEach((ch, j) => { const m = DIG[+ch]; for (let p = 0; p < 15; p++) if (m[p] === '1') R(nx + 2 + j * 4 + p % 3, ny + 1 + (p / 3 | 0), 1, 1, hot ? '#05070f' : '#c9cbe0'); });
  });
}
function bracket() { // steady corner brackets around whatever is hovered
  if (!hov || drag) return;
  const [a, b, w, h] = hov.b, c = '#ffe08a';
  R(a, b, 4, 1, c); R(a, b, 1, 4, c); R(a + w - 4, b, 4, 1, c); R(a + w - 1, b, 1, 4, c);
  R(a, b + h - 1, 4, 1, c); R(a, b + h - 4, 1, 4, c); R(a + w - 4, b + h - 1, 4, 1, c); R(a + w - 1, b + h - 4, 1, 4, c);
}

function frame(t) {
  requestAnimationFrame(frame);
  if (t - last < 45) return; last = t;
  const step = OPT.reduced ? 1 : .14;
  if (transTo) { trans = Math.min(1, trans + step); if (trans >= 1) { scene = transTo; transTo = null; enter(); } }
  else if (trans > 0) trans = Math.max(0, trans - step);
  { const was = bigVis() > .5; fireLvl = STILL ? 3.3 : Math.max(1, fireLvl - .0016); if (scene === 'camp' && was && bigVis() <= .5 && !transTo) enter(); }   // the fire dies down, it slips back into the trees
  for (const l of LOGS) { if (l.used && t - l.used > 25000) { l.used = 0; l.x = l.hx; l.y = l.hy; } }
  for (const it of [...LOGS, pot]) if (it.anim) { it.x += (it.hx - it.x) * .3; it.y += (it.hy - it.y) * .3; if (Math.hypot(it.x - it.hx, it.y - it.hy) < .5) { it.x = it.hx; it.y = it.hy; it.anim = 0; } }
  const sc = S[scene];
  sc.draw(t); stepPs(t); drawPs(false); post(sc, t);
  if (!trans) { sc.over && sc.over(t); drawPs(true); numbers(); bracket(); }
}

/* ---------- scene changes ---------- */
function go(s) { if (transTo || s === scene) return; closePh(); hov = null; tag(); transTo = s; tags(); }
function enter() {
  ps = []; hov = null; tag();
  const bk = backOf(scene);
  $('hd').hidden = true;   // the title screen carries the name now
  document.body.classList.toggle('noui', !!S[scene].noui);
  for (const f of HOOKS) f(scene);
  const objs = S[scene].objs, nm = o => o.n.replace(/^the /, '').replace(/ \(.*\)$/, '');
  IDX = objs.map((o, i) => i).filter(i => isProj(objs[i]) && visible(objs[i]));
  const places = objs.map((o, i) => i).filter(i => !objs[i].nonav && !isProj(objs[i]) && (objs[i].go || objs[i].fn) && visible(objs[i]));
  document.documentElement.style.setProperty('--ixbg', TINT[scene]);
  $('nav').innerHTML = '<div class="row">' + (bk ? `<button class="bk" data-b="1">&lt; ${bk[0]}</button>` : '') + places.map(i => `<button class="plc" data-i="${i}">&gt; ${nm(objs[i])}</button>`).join('') + '</div><div class="row">' + IDX.map(i => `<button data-i="${i}"${objs[i].act && objs[i].act() ? ' class="act"' : ''}>(${numOf(objs[i])}) ${nm(objs[i])}</button>`).join('') + '</div>';
  tags(); fitNav();
}
function fitNav() { $('nav').style.fontSize = (innerWidth < 640 ? 10 : 12) + 'px'; } // same size in every scene; a long row wraps instead of shrinking
function act(o) {
  if (o.fn) o.fn();
  if (o.go) return go(o.go);
  const p = o.proj || (o.p && window.PROJECTS[o.p]);
  if (p) openProject(p, o.more || [], o);
}
function addLog() { const was = bigVis() > .5; fireLvl = Math.min(4, fireLvl + 1); closePh(); if (!was && bigVis() > .5) enter(); }   // it shows itself: give it its tag
function sparks() { for (let k = 0; k < 14; k++) ps.push({ k: 's', x: FX + rnd(-6, 6), y: FY - 4, vx: rnd(-.6, .6), vy: -rnd(.6, 1.6), l: 1, d: .015 }); }

/* ---------- pointer: hover, click, drag and drop ---------- */
function fit() { const a = innerWidth / W, b = innerHeight / H, s = Math.min(Math.max(a, b), Math.min(a, b) * 1.3); /* fill the window instead of leaving side bars */ cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; document.documentElement.style.setProperty('--s', Math.max(.8, Math.min(1.75, (innerHeight - 90) / 320)).toFixed(3)); tag(); tags(); fitNav(); }
function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
function hit(e) {
  const [mx, my] = pos(e);
  if (S[scene].scope && (mx - 160) ** 2 + ((my - 90) * 1.25) ** 2 > SR * SR) return null;
  let best = null, ba = 1e9;   // overlapping boxes: the smallest one wins, so small things on top of big ones stay clickable
  for (const o of S[scene].objs) { if (!visible(o)) continue; const [a, b, w, h] = o.b; if (mx >= a && mx <= a + w && my >= b && my <= b + h && w * h < ba) { best = o; ba = w * h; } }
  return best;
}
const tg = $('tg');
function tag() {
  for (const b of document.querySelectorAll('nav button[data-i], #nums span')) b.classList.toggle('on', hov && S[scene].objs[b.dataset.i] === hov);
  tg.classList.toggle('act', !!(hov && hov.act && hov.act()));
  if (!hov || drag) { tg.hidden = true; return; }
  const r = cv.getBoundingClientRect(), s = r.width / W, b = hov.b;
  tg.hidden = false; tg.textContent = CAP(hov.n);
  tg.style.left = r.left + (b[0] + b[2] / 2) * s + 'px'; tg.style.top = (hov.below ? r.top + (b[1] + b[3]) * s + 34 : Math.max(4, r.top + b[1] * s - 30)) + 'px';   // below: for things that light up above themselves
}
cv.addEventListener('pointerdown', e => {
  if (transTo) return; const h = hit(e);
  if (h && h.drag) { const [mx, my] = pos(e); drag = { o: h, dx: h.drag.x - mx, dy: h.drag.y - my, sx: mx, sy: my, moved: false }; h.drag.anim = 0; cv.setPointerCapture(e.pointerId); tag(); }
});
cv.addEventListener('pointermove', e => {
  if (transTo) return;
  if (drag) {
    const [mx, my] = pos(e); if (Math.hypot(mx - drag.sx, my - drag.sy) > 3) drag.moved = true;
    if (drag.moved) { const it = drag.o.drag; it.x = mx + drag.dx; it.y = my + drag.dy; if (drag.o.isPot) pot.fire = false; }
    cv.style.cursor = 'grabbing'; return;
  }
  const h = hit(e); if (h !== hov) { hov = h; tag(); }
  cv.style.cursor = h ? (h.drag ? 'grab' : h.go || h.p || h.proj || h.fn ? 'pointer' : 'default') : 'default';
});
cv.addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag, it = d.o.drag; drag = null;
  if (d.moved) dragged = true;
  if (!d.moved) { if (d.o.isPot && !pot.fire && Math.hypot(pot.x - pot.hx, pot.y - pot.hy) > 1) it.anim = 1; act(d.o); return; }
  if (FIRE_AT(it)) {
    if (d.o.isPot) { pot.fire = true; pot.x = FX; pot.y = FY - 22; }
    else { it.used = performance.now(); addLog(); sparks(); }
  } else { if (d.o.isPot) pot.fire = false; it.anim = 1; }
  enter();
});
cv.addEventListener('pointerleave', () => { if (!drag) { hov = null; tag(); } });
cv.addEventListener('click', e => { if (dragged) { dragged = false; return; } if (transTo) return; const h = hit(e); if (h && !h.drag) act(h); });
$('nav').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.b) return go(backOf(scene)[1]); if (t.dataset.i != null) act(S[scene].objs[t.dataset.i]); });
$('nav').addEventListener('pointerover', e => { const i = e.target.dataset.i; if (i != null) { hov = S[scene].objs[i]; tag(); } });
$('nav').addEventListener('focusin', e => { const i = e.target.dataset.i; if (i != null) { hov = S[scene].objs[i]; tag(); } });

/* ---------- phone: slides in on the side away from what you clicked ---------- */
const ph = $('ph'), pt = $('pt'), pb = $('pb'), po = $('po');
let ti, full = '', cur = 0;
function type(s) {
  clearInterval(ti); full = s; let i = 0; pb.textContent = '';
  ti = setInterval(() => { pb.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(ti); }, 22);
}
$('scr').addEventListener('click', e => { if (!e.target.closest('.po')) { clearInterval(ti); pb.textContent = full; } });
function sel(i) { const it = po.querySelectorAll('a,button'); if (!it.length) return; cur = (i + it.length) % it.length; it.forEach((el, j) => el.classList.toggle('s', j === cur)); }
function opts(list) {
  po.innerHTML = '';
  list.forEach((o, i) => {
    const li = document.createElement('li'), el = document.createElement(o.u ? 'a' : 'button');
    el.textContent = CAP(o.t);
    if (o.u) { el.href = o.u; el.target = '_blank'; el.rel = 'noopener'; } else el.addEventListener('click', o.f);
    el.addEventListener('pointerenter', () => sel(i));
    li.append(el); po.append(li);
  });
  sel(0);
}
function place(o) {
  if (!o || !o.b) return;
  const r = cv.getBoundingClientRect(), s = r.width / W, cx = r.left + (o.b[0] + o.b[2] / 2) * s, cy = r.top + (o.b[1] + o.b[3] / 2) * s;
  ph.classList.toggle('l', cx > innerWidth / 2);
  ph.classList.toggle('t', cy > innerHeight / 2);
}
// live numbers for a project whose repo link points at one repository: stars, language, last update (cached per visit)
const GHS = {};
function ghStats(repo) {
  const m = /github\.com\/([^/]+)\/([^/#?]+)/.exec(repo || ''); if (!m) return Promise.resolve('');
  const k = m[1] + '/' + m[2];
  if (!GHS[k]) GHS[k] = fetch('https://api.github.com/repos/' + k).then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return '';
    const u = new Date(d.pushed_at).toLocaleDateString('en', { month: 'short', year: 'numeric' });
    return `★ ${d.stargazers_count} · ${d.forks_count} fork${d.forks_count === 1 ? '' : 's'}${d.language ? ' · ' + d.language : ''} · updated ${u}`;
  }).catch(() => '');
  return GHS[k];
}
function openProject(p, more, o) {
  if (!ph.classList.contains('on') && window.STORY) STORY.ping();   // a message arrives
  place(o); ph.classList.add('on');
  pt.textContent = CAP(p.title); pb.scrollTop = 0;
  // the result goes first: p.stat is the headline number (accuracy, users, downloads…), then the live GitHub numbers
  const body = () => CAP(p.text + (p.status ? '\n\nstatus: ' + p.status : ''));
  const head = p.stat ? '▲ ' + p.stat + '\n\n' : '';
  type(head + body());
  ghStats(p.repo).then(g => { if (g && pt.textContent === CAP(p.title)) { clearInterval(ti); full = head + g + '\n\n' + body(); pb.textContent = full; } });
  opts([...(p.demo ? [{ t: 'play the demo', u: p.demo }] : []), { t: 'open repo', u: p.repo }, ...more]);
}
function closePh() { ph.classList.remove('on'); if (ph.contains(document.activeElement)) document.activeElement.blur(); }
$('pad').innerHTML = [['1', ''], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', '+'], ['0', ''], ['#', '']].map(([n, l]) => `<button data-k="${n}">${n}<small>${l}</small></button>`).join('');
function press(k) {
  if (!/[0-9]/.test(k)) return;
  if (window.STORY) STORY.key();
  dial = (dial + k).slice(-2); clearTimeout(dialT);
  if (ph.classList.contains('on')) pt.textContent = 'dial ' + dial;
  dialT = setTimeout(() => {
    const n = +dial; dial = '';
    for (const [o, v] of NUM) if (v.n === n) {
      if (v.s === scene) return act(o);
      if (v.s === 'table' && scene !== 'table' || v.s !== 'table') { go(v.s); setTimeout(() => act(o), 900); }
      return;
    }
  }, 700);
}
$('pad').addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); });
function rock(dir) {
  const max = pb.scrollHeight - pb.clientHeight;
  if (dir > 0) { if (pb.scrollTop < max - 1) pb.scrollTop += 14; else sel(cur + 1); }
  else { if (cur > 0) sel(cur - 1); else pb.scrollTop -= 14; }
}
$('ku').addEventListener('click', () => rock(-1));
$('kd').addEventListener('click', () => rock(1));
$('kc').addEventListener('click', closePh);
$('ks').addEventListener('click', () => po.querySelectorAll('a,button')[cur]?.click());
addEventListener('keydown', e => {
  if (window.STORY && STORY.busy()) return;
  if (!PV.hidden) { if (e.key === 'Escape') closePdf(); return; }
  if (!JR.hidden) {
    if (e.key === 'Escape') closeJournal();
    else if (e.key === 'ArrowRight') turn(jp + 1);
    else if (e.key === 'ArrowLeft') turn(jp - 1);
    return;
  }
  if (ph.classList.contains('on')) {
    if (e.key === 'Escape') closePh();
    else if (e.key === 'ArrowDown') { rock(1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { rock(-1); e.preventDefault(); }
    else if (e.key === 'Enter') { $('ks').click(); e.preventDefault(); }
    else if (/^[0-9]$/.test(e.key)) press(e.key);
  } else if (e.key === 'Escape' && backOf(scene)) go(backOf(scene)[1]);
  else if (/^[0-9]$/.test(e.key)) press(e.key);
});
/* ---------- asma's journal ---------- */
const JR = $('jr'), JD = window.JOURNAL || [];
let jp = 0;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function doodle(k) {
  const px = [];
  if (k === 'moon') for (let y = 0; y < 16; y++) for (let x2 = 0; x2 < 16; x2++) { const d = Math.hypot(x2 - 7.5, y - 7.5), c1 = Math.hypot(x2 - 5, y - 6), c2 = Math.hypot(x2 - 10, y - 10); if ((d > 6.4 && d < 7.6) || (d < 6.4 && ((c1 > .9 && c1 < 2) || (c2 > 1.2 && c2 < 2.4)))) px.push([x2, y]); }
  if (k === 'tent') { for (let i = 0; i <= 7; i++) { px.push([8 - i, 2 + i * 1.4 | 0], [8 + i, 2 + i * 1.4 | 0]); } for (let x2 = 0; x2 < 17; x2++) px.push([x2, 12]); for (let i = 0; i < 5; i++) px.push([8 - i * .5 | 0, 7 + i], [8 + i * .5 | 0, 7 + i]); px.push([8, 1], [8, 0]); }
  if (k === 'campfire') ['......1.........', '.....11..1......', '.....111.11.....', '....1111111.....', '....11.11.1.....', '...11...1..1....', '....1.......1...', '.....1.....1....', '..1111111111111.', '.1..11111111..1.', '1111.........111'].forEach((r, y) => [...r].forEach((ch, x2) => ch === '1' && px.push([x2, y + 2])));
  return `<svg class="doodle" viewBox="-1 -1 18 16" shape-rendering="crispEdges" aria-hidden="true">${px.map(([a, b]) => `<rect x="${a}" y="${b}" width="1" height="1" fill="#2a2838"/>`).join('')}</svg>`;
}
function side(s) {
  if (!s) return '';
  let h = '';
  if (s.kicker) h += `<p class="kick">${esc(s.kicker)}</p>`;
  if (s.title) h += `<h3 class="ttl">${esc(s.title)}</h3>`;
  if (s.doodle) h += doodle(s.doodle);
  if (s.heading) h += `<h4>${esc(s.heading)}</h4>`;
  for (const l of s.lines || []) h += `<p>${esc(l)}</p>`;
  if (s.list) h += '<ul>' + s.list.map(l => `<li>${esc(l)}</li>`).join('') + '</ul>';
  if (s.big) h += `<div class="gpa"><div><small>${esc(s.big.label)}</small><b>${esc(s.big.value)}</b></div><span>${esc(s.big.of)}</span></div>`;
  for (const [i, r] of (s.roles || []).entries()) h += `<div class="role"><i>${i === 0 ? 'x' : ''}</i><div><b>${esc(r.name)}</b>${esc(r.note)}</div></div>`;
  for (const j of s.jobs || []) h += `<div class="job"><b>${esc(j.role)}</b><em>${esc(j.when)}</em>${esc(j.org)}${j.what ? '<br>' + esc(j.what) : ''}</div>`;
  for (const l of s.links || []) h += `<div class="lnk"><b>${esc(l.label)}</b>${/\.pdf$/i.test(l.href || '') ? `<button data-pdf="${esc(l.href)}">${esc(l.value)}</button>` : l.href ? `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.value)}</a>` : `<span>${esc(l.value)}</span>`}</div>`;
  if (s.notes) h += '<div class="notes">' + s.notes.map(n => `<p>${esc(n)}</p>`).join('') + (s.stamp ? `<span class="stamp">${esc(s.stamp)}</span>` : '') + '</div>';
  return h;
}
const stackHTML = gs => gs.map(g2 => `<div class="stk"><h4>${esc(g2.group)}</h4><div class="chips">${g2.items.map((it, i) => `<span style="transform:rotate(${(i % 3 - 1) * 1.5}deg)">${esc(it)}</span>`).join('')}</div></div>`).join('');
function renderJ() {
  const sp = JD[jp]; if (!sp) return;
  let l = side(sp.left), r = side(sp.right);
  if (sp.stack) { const h = Math.ceil(sp.stack.length / 2); l += stackHTML(sp.stack.slice(0, h)); r = stackHTML(sp.stack.slice(h)); }
  $('jl').innerHTML = l; $('jrt').innerHTML = r; $('jl').scrollTop = 0; $('jrt').scrollTop = 0;
  $('jtabs').innerHTML = JD.map((s, i) => `<button role="tab" aria-selected="${i === jp}" class="${i === jp ? 'on' : ''}" style="background:${esc(s.color)}" data-j="${i}">${esc(s.tab)}</button>`).join('');
  $('jpg').textContent = `${jp + 1} / ${JD.length}`;
}
function turn(to) {
  if (to === jp || to < 0 || to >= JD.length) return;
  const f = $('jflip'); f.className = 'flip' + (to < jp ? ' back' : ''); void f.offsetWidth; f.classList.add('go');
  setTimeout(() => { jp = to; renderJ(); }, 220); setTimeout(() => { f.className = 'flip'; }, 470);
}
let jThen = null;
function openJournal(then) { jThen = then || null; closePh(); hov = null; tag(); JR.hidden = false; renderJ(); $('jclose').focus(); }
function closeJournal() { JR.hidden = true; if (jThen) { const f = jThen; jThen = null; f(); } }
$('jtabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) turn(+b.dataset.j); });
$('jprev').addEventListener('click', () => turn(jp - 1));
$('jnext').addEventListener('click', () => turn(jp + 1));
$('jclose').addEventListener('click', closeJournal);
JR.addEventListener('click', e => { if (e.target === JR) closeJournal(); const b = e.target.closest('[data-pdf]'); if (b) openPdf(b.dataset.pdf); });
const PV = $('pdfv');
// pages are drawn with PDF.js (bundled in js/vendor) so every page shows on phones too; a plain frame is the fallback
let pdfLib = null;
function loadPdfLib() {
  if (pdfLib) return pdfLib;
  pdfLib = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/pdf.min.js'; s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js'; ok(window.pdfjsLib); }; s.onerror = no; document.head.append(s); });
  return pdfLib;
}
async function openPdf(src) {
  const box = $('pdfp'), fr = $('pdff');
  $('pdfnew').href = src; PV.hidden = false; $('pdfx').focus();
  box.hidden = false; fr.hidden = true; box.innerHTML = '<p>opening the résumé…</p>';
  try {
    const lib = await loadPdfLib(), doc = await lib.getDocument(src).promise;
    box.innerHTML = '';
    const w = Math.min(box.clientWidth - 20, 820), dpr = window.devicePixelRatio || 1;
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i), vp = page.getViewport({ scale: w / page.getViewport({ scale: 1 }).width * dpr });
      const cvs = document.createElement('canvas'); cvs.width = vp.width; cvs.height = vp.height; cvs.setAttribute('aria-label', 'Résumé page ' + i);
      box.append(cvs);
      await page.render({ canvasContext: cvs.getContext('2d'), viewport: vp }).promise;
    }
  } catch (err) { box.hidden = true; fr.hidden = false; fr.src = src; }
}
function closePdf() { PV.hidden = true; $('pdff').src = 'about:blank'; $('pdfp').innerHTML = ''; }
$('pdfx').addEventListener('click', closePdf);
PV.addEventListener('click', e => { if (e.target === PV) closePdf(); });

const clk = () => { const d = new Date(); $('clk').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
clk(); setInterval(clk, 20000);

/* ---------- engine API: page files (js/pages/*.js) and story.js plug in here ---------- */
window.ENGINE = {
  journal: openJournal,
  W, H, HZ, R, poly, disc, ell, line, tube, shade, inPoly, inEll, all, bake, skyBands, makePine, tr, fog, ground, stars, snowfall, hash, bay, rnd,
  PF, PM, PN, SF, SM, SN, PFG, SFG, GROUND, OPT,
  ctx: () => x,                      // current 2d context (bake() swaps it)
  addScene(name, def, tint, back) { S[name] = def; if (tint) TINT[name] = tint; if (back) BACK[name] = back; },
  onEnter: f => HOOKS.push(f),
  go: s => go(s),
  scene: () => scene,
  has: s => !!S[s],
  count: () => NUM.size,
  catalog: () => [...NUM].map(([o, { n, s }]) => { const p = o.proj || (o.p && window.PROJECTS[o.p]) || {}; return { n, scene: s, object: o.n.replace(/^the /, '').replace(/ \(.*\)$/, ''), title: p.title, text: p.text, status: p.status, repo: p.repo }; }).sort((a, b) => a.n - b.n),
  ps: p => ps.push(p),               // add a particle (kinds: 'n' note, 'm' smoke/steam, 's' spark, 'f' flame)
  state: {},                         // shared flags between pages and the story layer (engine, radio)
  refresh: () => { if (!transTo) enter(); },
  fire: () => fireLvl,
  closeAll() { closePh(); if (!JR.hidden) closeJournal(); if (!PV.hidden) closePdf(); },
  start(first) { renumber(); scene = S[first] ? first : 'camp'; addEventListener('resize', fit); fit(); enter(); document.fonts && document.fonts.ready.then(() => { fitNav(); tags(); }); requestAnimationFrame(frame); }
};
}
