// Title page: a snowy road at night, a car idling with its headlights on.
// The menu (new game, continue, settings, skip) is HTML, drawn by story.js on top.
{
const E = window.ENGINE, { W, H, HZ, R, poly, ell, line, shade, inPoly, bake, skyBands, makePine, tr, fog, ground, stars, snowfall, bay, hash } = E;
const VX = 160, VY = HZ + 1;                       // vanishing point of the road
const half = py => 2 + (py - VY) / (H - VY) * 128;  // road half-width at a given row
const ROAD = ['#1a1d25', '#232731', '#2e3340', '#3c4252', '#535b70', '#727c96', '#98a2bc', '#bfc8de'];

/* ---------- the car: a small 3D model, projected into the same perspective as the road ---------- */
const CAM = 1.7, F = 140, YAW = .32, CX0 = .78, CZ0 = 6.6;   // camera height (m), focal length (px), car heading and position
const toW = (X, Y, Z) => { const c = Math.cos(YAW), s = Math.sin(YAW); return [CX0 + X * c + Z * s, Y, CZ0 - X * s + Z * c]; };
const prj = ([x, y, z]) => [VX + F * x / z, VY + F * (CAM - y) / z];
const P = (X, Y, Z) => prj(toW(X, Y, Z));
const RED = ['#0e0508', '#1c0a11', '#2e111a', '#441722', '#5c1f2b', '#782833', '#94363c', '#b04a48', '#c8655a'];
const GLASS = ['#04060b', '#090e19', '#101828', '#1a263c', '#2c3c58', '#4a5c7e', '#7484a8'];
const TYRE = ['#050507', '#0d0e12', '#17191f', '#262932'];
const SNOWC = ['#5e6884', '#8e98b4', '#c2cae0', '#e6eaf6'];
const LT = (() => { const v = [-.35, 1, -.6], m = Math.hypot(...v); return v.map(a => a / m); })();   // sky light: from above, a little from our side
const WD = .9, WB = .84, WT = .7;                     // half-widths: body, cabin base, roof
const HL = [P(-.71, .63, 0), P(.71, .63, 0)];          // headlight centres on screen
const EMBER = P(.36, 1.1, 2.3);                        // a cigarette glowing behind the windscreen (driver's seat)
const CXS = P(0, 0, 0)[0];

function drawCar() {
  // shadow on the snow under the car
  poly([P(-WD - .25, 0, -.2), P(WD + .25, 0, -.2), P(WD + .25, 0, 4.6), P(-WD - .25, 0, 4.6)], '#0000005a');
  poly([P(-WD - .05, 0, .05), P(WD + .05, 0, .05), P(WD + .05, 0, 4.3), P(-WD - .05, 0, 4.3)], '#00000050');
  const F3 = [];
  const add = (pts, kind, after) => F3.push({ pts, kind, after });
  const side = s => [[s * WD, .25, 0], [s * WD, .78, 0], [s * WD, .93, 1.35], [s * WD, .86, 4.3], [s * WD, .25, 4.3]];
  const wheels = s => () => { for (const z of [.78, 3.42]) { const c = P(s * (WD + .02), .32, z), rx = F * .3 / toW(s * WD, .32, z)[2]; shade(c[0] - rx, c[1] - rx * 1.1, c[0] + rx + 1, c[1] + rx * 1.1 + 1, E.inEll(c[0], c[1], rx * .62, rx * 1.05), (px, py) => .35 - (py - c[1]) / (rx * 3), TYRE); R(c[0] - 1, c[1] - 1, 2, 2, '#3a3e4a'); } };
  // front tyres, seen under the bumper
  for (const sx of [-1, 1]) add([[sx * .62, 0, .45], [sx * .88, 0, .45], [sx * .88, .3, .45], [sx * .62, .3, .45]], 'tyre');
  add([[-WD, .25, 0], [WD, .25, 0], [WD, .78, 0], [-WD, .78, 0]], 'front');
  add([[-WD, .78, 0], [WD, .78, 0], [WD, .93, 1.35], [-WD, .93, 1.35]], 'hood');
  add([[-WD, .93, 1.35], [WD, .93, 1.35], [WD, .86, 4.3], [-WD, .86, 4.3]], 'deck');
  add([[-WD, .25, 4.3], [WD, .25, 4.3], [WD, .86, 4.3], [-WD, .86, 4.3]], 'body');
  add(side(-1), 'body', wheels(-1)); add(side(1), 'body', wheels(1));
  add([[-WB, .93, 1.45], [WB, .93, 1.45], [WT, 1.36, 2.25], [-WT, 1.36, 2.25]], 'screen');
  add([[-WT, 1.36, 2.25], [WT, 1.36, 2.25], [WT, 1.38, 3.35], [-WT, 1.38, 3.35]], 'roof');
  add([[-WT, 1.38, 3.35], [WT, 1.38, 3.35], [WB, .88, 4], [-WB, .88, 4]], 'glass');
  for (const sg of [-1, 1]) add([[sg * WB, .93, 1.45], [sg * WT, 1.36, 2.25], [sg * WT, 1.38, 3.35], [sg * WB, .88, 4]], 'window');
  // keep faces that point at the camera, draw far ones first
  const CEN = toW(0, .7, 2.15), sub = (a, b) => a.map((v, i) => v - b[i]);
  for (const f of F3) {
    const w = f.pts.map(q => toW(...q)), a = sub(w[1], w[0]), b = sub(w[2], w[0]);
    let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const m = Math.hypot(...n) || 1; n = n.map(v => v / m);
    const c = w.reduce((s, q) => s.map((v, i) => v + q[i] / w.length), [0, 0, 0]);
    if (f.kind !== 'tyre' && n.reduce((s, v, i) => s + v * (c[i] - CEN[i]), 0) < 0) n = n.map(v => -v);    // make it point outward
    f.n = n; f.z = c[2]; f.vis = f.kind === 'tyre' || n[0] * (0 - c[0]) + n[1] * (CAM - c[1]) + n[2] * (0 - c[2]) > 0;
    f.lam = Math.max(0, n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2]);
  }
  for (const f of F3.filter(f => f.vis).sort((p, q) => q.z - p.z)) {
    const sp = f.pts.map(q => P(...q)), xs = sp.map(q => q[0]), ys = sp.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1, inside = inPoly(sp), hgt = Math.max(1, y1 - y0);
    const glassy = /screen|glass|window/.test(f.kind);
    if (f.kind === 'tyre') shade(x0, y0, x1, y1, inside, () => .3, TYRE);
    else if (glassy) shade(x0, y0, x1, y1, inside, (px, py) => .12 + .3 * f.lam + ((px + py * 2) % 13 < 2 ? .28 : 0) + (py - y0) / hgt * -.08, GLASS);
    else shade(x0, y0, x1, y1, inside, (px, py) => .06 + .52 * f.lam + .1 * (1 - (py - y0) / hgt) + (hash(px, py) - .5) * .05, RED);
    // snow settles on the flat tops
    if (f.kind === 'roof' || f.kind === 'deck') shade(x0, y0, x1, y1, inside, (px, py) => hash(px >> 1, py) < .7 ? .45 + .5 * f.lam : null, SNOWC);
    if (f.kind === 'hood') shade(x0, y0, x1, y1, inside, (px, py) => { const u = (py - y0) / hgt; return hash(px, py) < (u < .3 ? .75 - u * 2 : .08) ? .3 + .4 * f.lam : null; }, SNOWC);   // a drift against the windscreen, a light dusting further down
    if (f.kind === 'screen') {   // wipers, and the dark shapes of the seats and a driver
      line(...P(-.6, .95, 1.5), ...P(-.05, .99, 1.62), '#05060a'); line(...P(.1, .95, 1.5), ...P(.62, .99, 1.62), '#05060a');
      for (const hx of [-.36, .36]) { const h = P(hx, 1.12, 2.55); R(h[0] - 1, h[1] - 1, 3, 3, '#020305'); }
      const sw = P(.36, .98, 1.95); R(sw[0] - 2, sw[1], 5, 1, '#020305');
    }
    if (f.kind === 'front') {   // grille, bumper, plate, headlights, indicators
      const q = (X0, Y0, X1, Y1, c) => poly([P(X0, Y0, -.005), P(X1, Y0, -.005), P(X1, Y1, -.005), P(X0, Y1, -.005)], c);
      q(-WD, .25, WD, .36, '#0b0d12'); q(-.42, .45, .42, .62, '#120a0e'); q(-.4, .5, .4, .52, '#2a1a20');
      q(-.18, .28, .18, .38, '#c8ccd6');
      for (const sx of [-1, 1]) { q(sx * .56, .56, sx * .86, .7, '#8a8070'); q(sx * .86, .58, sx * .9, .68, '#c8822a'); }
    }
    f.after && f.after();
  }
  // wing mirrors
  for (const sx of [-1, 1]) poly([P(sx * .9, .96, 1.55), P(sx * 1.06, .98, 1.6), P(sx * 1.06, 1.08, 1.6), P(sx * .9, 1.06, 1.55)], '#3a141c');
}

const back = bake(() => {
  let sd = 4100;
  for (let i = 0; i < 44; i++) { const r = hash(i, 21); tr(makePine(r < .4 ? 10 + (r * 25 | 0) : r < .8 ? 22 + ((r - .4) * 40 | 0) : 40 + ((r - .8) * 110 | 0), E.PF, E.SF, sd++), i * 7.6 + hash(i, 22) * 6, HZ + 2); }   // a ragged skyline: short, middling and tall
  fog(HZ - 26, HZ + 2, '#1c2758', .5);
  for (let i = 0; i < 24; i++) { const px = i * 14 + hash(i, 24) * 10; if (Math.abs(px - VX) < 16) continue; { const r = hash(i, 26); tr(makePine(r < .35 ? 22 + (r * 40 | 0) : r < .75 ? 42 + ((r - .35) * 70 | 0) : 72 + ((r - .75) * 150 | 0), E.PM, E.SM, sd++), px, HZ + 8); } }
  ground(HZ, E.GROUND, true);
  // the road: packed snow with two dark tyre ruts that meet at the horizon
  shade(0, VY, W, H, (px, py) => Math.abs(px + .5 - VX) <= half(py), (px, py) => {
    const t = (py - VY) / (H - VY), u = Math.abs(px + .5 - VX) / half(py);
    const rut = (u > .3 && u < .5) || (u > .78 && u < .92);
    return (rut ? .16 : .62 - .18 * u) * (.55 + .45 * t) + (hash(px >> 1, py) - .5) * .12;
  }, ROAD);
  fog(HZ - 2, HZ + 12, '#18203c', .45);
  // snowbanks along both edges of the road
  for (let py = VY; py < H; py++) { const h2 = half(py), t = (py - VY) / (H - VY), w = 1 + t * 5; for (const s of [-1, 1]) for (let k = 0; k < w; k++) { const px = VX + s * (h2 + k); if (bay(px | 0, py) < .55 + .3 * hash(py, k)) R(px, py, 1, 1, k < w / 2 ? '#a8b2cc' : '#6e7894'); } }
  drawCar();
});
const near = bake(() => {
  [[-8, 168, 186], [26, 120, 182], [300, 156, 184], [330, 190, 190]].forEach(([px, h, b], i) => tr(makePine(h, E.PN, E.SN, 5200 + i), px, b));
});

E.addScene('title', {
  amb: .2, sky: HZ, noui: true, objs: [],
  lights: () => [...HL.map(([hx, hy]) => ({ x: hx + (hx - CXS) * .4, y: hy + 34, r: 70, k: 1.05 })), { x: CXS, y: HL[0][1] - 10, r: 24, k: .35 }],
  draw(t) {
    skyBands(HZ); stars(t, HZ - 14);
    E.ctx().drawImage(back, 0, 0);
    // something stands in the road behind the car, now and then
    const k = (t / 1000) % 27, v = k < 3 ? Math.min(1, k, 3 - k) : 0;
    if (v > 0) { const fx = 151, fy = VY + 2; for (let py = 0; py < 9; py++) for (let px = -1; px <= 1; px++) if ((py > 1 || px === 0) && bay(fx + px, fy + py) < v * .9) R(fx + px, fy + py, 1, 1, '#05060a'); }
    E.ctx().drawImage(near, 0, 0);
    snowfall(t);
  },
  over(t) {   // drawn after the lighting pass, so the headlights glow
    const x = E.ctx(), fl = .9 + .1 * Math.sin(t * .02);
    for (const [hx, hy] of HL) {
      x.fillStyle = `rgba(255,236,190,${.14 * fl})`; x.fillRect(hx - 28, hy, 56, 1);
      x.fillStyle = `rgba(255,236,190,${.26 * fl})`; x.fillRect(hx - 9, hy, 18, 1);
      x.fillStyle = 'rgba(255,240,205,.32)'; x.fillRect(hx - 4, hy - 2, 8, 5);
      R(hx - 2, hy - 1, 5, 2, '#fffbe8');
    }
    // the cigarette: a slow glow, brighter on each drag
    const k = (t / 1000) % 6, drag = k < 1.2 ? Math.sin(k / 1.2 * Math.PI) : 0;
    R(EMBER[0], EMBER[1], 1, 1, drag > .3 ? '#ffb060' : '#c2461e');
    if (drag > .5) { x.fillStyle = `rgba(255,140,60,${.25 * drag})`; x.fillRect(EMBER[0] - 1, EMBER[1] - 1, 3, 3); }
  }
}, '#02040c99');
}
