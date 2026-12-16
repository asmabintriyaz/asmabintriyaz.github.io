// Chapter 3, "the walk". Two frames:
//   walk       on the road at night: reflector posts, poles and wires, the mile marker, a services sign,
//              tracks across the road, and down at the bend a gas station that's always open.
//              Sometimes something pale stands back in the pines. Green: walk (or W).
//   forecourt  the gas station up close: the canopy lights, the pumps, the tow truck, the mailbox, the ice chest,
//              the store front with its OPEN sign. W A S D to walk up to the door.
{
const E = window.ENGINE, { W, H, R, poly, disc, ell, line, shade, inPoly, inEll, bake, skyBands, makePine, tr, stars, snowfall, hash, bay, rnd } = E;
const x = () => E.ctx(), A = window.CARART;
const HZ = 70, VX = 150;
const st = { walking: false, t0: 0, fig: -9e9, next: 5000, p: 0, ox: 0, keys: {}, arrived: false };
const box = (a, b, w, h) => inPoly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]);
const F = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 7: '111001010010010', 9: '111101111001111', '.': '000000000000010', '/': '001001010100100', M: '101111111101101', I: '111010010010111', O: '111101101101111', P: '111101111100100', E: '111100111100111', N: '101111111111101', C: '111100100100111' };
const glyphs = (str, gx, gy, col) => { let ox = gx; for (const ch of str) { const m = F[ch]; if (m) for (let p = 0; p < 15; p++) if (m[p] === '1') R(ox + p % 3, gy + (p / 3 | 0), 1, 1, col); ox += ch === '.' ? 2 : 4; } };
const WHITE = ['#4a4e5a', '#6e727e', '#9a9ea8', '#c4c6ce', '#e4e6ec', '#f6f7fa'];
const STEEL = ['#2a2d34', '#454a54', '#666c78', '#8e95a2', '#b8bfcb', '#dde2ea'];
const REDP = ['#2a0404', '#4a0808', '#7a0e0e', '#a81616', '#d42a22', '#f04a3a'];

/* =====================================================================
   1 · the road
   ===================================================================== */
const roadAt = py => { const d = py - HZ; return { d, half: 1 + 2.6 * d, cx: VX + 30 * Math.exp(-d / 10) - 6 * (d / 110) }; };   // the road bends right towards the lights
const view = bake(() => {
  skyBands(HZ); stars(0, HZ - 8);
  let sd = 8400;
  for (let i = 0; i < 54; i++) { const r = hash(i, 85); tr(makePine(r < .45 ? 10 + (r * 30 | 0) : r < .85 ? 22 + ((r - .45) * 50 | 0) : 40 + ((r - .85) * 160 | 0), E.PF, E.SF, sd++), i * 6.6 - 10 + hash(i, 86) * 5, HZ + 2); }
  E.ground(HZ, E.GROUND, true);
  // the gas station, down at the bend: trees behind it, a lit canopy throwing light on the snow, the store, the tall sign
  shade(160, 60, 250, 80, inEll(196, 70, 40, 7), (px, py) => .9 - Math.hypot((px - 196) / 40, (py - 70) / 7), ['#3a3e4c', '#6a6a6e', '#a89a7a', '#e0d0a0']);   // light pooled on the snow
  shade(166, 50, 214, 58, inPoly([[166, 53], [212, 51], [214, 55], [168, 57]]), (px, py) => py < 54 ? .9 : .35, ['#3a3a42', '#7a7a84', '#c8c8d0', '#f4f4f8']);   // the canopy, white fascia, dark underside
  for (const lx of [174, 186, 198, 208]) R(lx, 56, 3, 1, '#fffbe0');
  R(169, 57, 2, 12, '#2a2a30'); R(209, 56, 2, 13, '#2a2a30');
  for (const [px, c] of [[180, '#c02222'], [194, '#c02222']]) { R(px, 62, 4, 7, c); R(px, 61, 4, 1, '#e8e8ee'); R(px + 1, 63, 2, 1, '#7fe08a'); }   // two pumps
  R(176, 69, 28, 1, '#d0b020');                                                                                  // the island curb
  shade(214, 54, 246, 70, box(215, 56, 30, 14), (px, py) => py < 58 ? .55 : py > 66 ? .25 : .4, ['#1a1c24', '#2a2c36', '#3a3c48', '#a01414', '#e02a22']);   // the store, a red fascia
  R(215, 56, 30, 2, '#c02222'); R(218, 60, 9, 6, '#d8c070'); R(233, 60, 9, 6, '#d8c070'); R(228, 60, 4, 9, '#e8d890');   // lit windows and the door
  for (let k = 0; k < 4; k++) R(219 + k * 2, 62, 1, 4, '#8a7a40');
  R(243, 26, 2, 44, '#1a1c24');
  shade(233, 14, 255, 34, box(234, 15, 20, 18), (px, py) => px === 234 || py === 15 || px === 253 || py === 32 ? .3 : .75, REDP);
  glyphs('24/7', 236, 20, '#ffffff');
  R(234, 34, 20, 8, '#0a0a0c'); glyphs('3.19', 237, 36, '#7fe08a');                                            // the price board under it
  // the road: snowpack, two dark wheel ruts, a faded centre line
  for (let py = HZ + 1; py < H; py++) {
    const { d, half, cx } = roadAt(py);
    for (let px = Math.max(0, cx - half - 8 | 0); px < Math.min(W, cx + half + 8); px++) {
      const u = (px + .5 - cx) / half, au = Math.abs(u);
      if (au > 1) { R(px, py, 1, 1, au < 1.06 ? '#9aa3bc' : (hash(px, py) < .04 ? '#e8ecf6' : bay(px & 3, py & 3) < .5 ? '#6e7894' : '#5e6884')); continue; }   // snowbank, a few sparkles
      const rut = Math.abs(Math.abs(u) - .45) < .13;
      let v = (rut ? .2 : .48) - .08 * au + (hash(px >> 1, py) - .5) * .1 + d / 500;
      if (au < .025 && ((70 / d) % 1) < .45) v = .62;
      R(px, py, 1, 1, A.ROADC[Math.max(0, Math.min(6, Math.floor(v * 6 + bay(px & 3, py & 3))))]);
    }
  }
  // reflector posts down both edges of the road, red on the right, amber on the left, shrinking into the distance
  for (const z of [1.2, 2, 3.2, 5, 8, 13]) {
    const py = HZ + Math.round(110 / z), { half, cx } = roadAt(py), h = Math.max(2, 26 / z), w = Math.max(1, 3 / z);
    for (const sd of [-1, 1]) { const px = cx + sd * (half + 6 / z); R(px, py - h, w, h, '#d8dce6'); R(px, py - h + h * .15, w, Math.max(1, h * .15), sd > 0 ? '#e02a22' : '#e0a020'); }
  }
  // a guardrail along the left, near: posts and a steel beam with snow on top
  for (let k = 0; k < 9; k++) { const px = 66 - k * 9, py = 112 + k * 6; R(px, py - 10, 2, 12, '#3a3e48'); }
  for (let px = -6; px < 70; px++) { const py = Math.round(102 + (66 - px) * .66); R(px, py, 1, 3, '#8e95a2'); R(px, py, 1, 1, '#c8ccd6'); R(px, py - 1, 1, 1, '#e8ecf6'); }
  // power poles stepping away on the right, wires sagging between them
  const poles = [[296, 6, 140, 5], [262, 40, 62, 3], [242, 54, 30, 2], [230, 60, 16, 1]];
  for (const [px, top, h, w] of poles) { R(px, top, w, h, '#0a0c12'); R(px - w * 4, top + w * 2, w * 9, Math.max(1, w / 2 | 0), '#0a0c12'); }
  for (let k = 0; k + 1 < poles.length; k++) for (const sd of [-1, 1]) { const [a, b] = [poles[k], poles[k + 1]], ax = a[0] + sd * a[3] * 3.5, ay = a[1] + a[3] * 2, bx = b[0] + sd * b[3] * 3.5, by = b[1] + b[3] * 2, mx = (ax + bx) / 2, my = (ay + by) / 2 + 5 - k; line(ax, ay, mx, my, '#161a26'); line(mx, my, bx, by, '#161a26'); }
  for (const sd of [-1, 1]) line(296 + sd * 17, 16, 340, 4, '#161a26');
  // the mile marker: a green post, white numbers, snow on top
  shade(52, 104, 62, 148, (px, py) => true, (px, py) => py < 122 ? .5 + (px < 54 ? .2 : 0) : .25, ['#0a2a14', '#14462a', '#1e6a3c', '#2a8a50']);
  R(53, 106, 8, 14, '#1e6a3c'); glyphs('41', 54, 108, '#e8ecf0'); R(53, 106, 8, 1, '#4ab07a'); R(52, 103, 10, 2, '#e8ecf6');
  // the blue services sign on its post
  R(262, 64, 2, 46, '#3a3c48');
  shade(244, 44, 284, 64, (px, py) => true, (px, py) => px === 244 || py === 44 || px === 283 || py === 63 ? .9 : .4, ['#0a1a4a', '#14307a', '#2a50aa', '#e8ecf6']);
  R(250, 48, 5, 9, '#e8ecf6'); R(255, 50, 2, 1, '#e8ecf6'); R(256, 50, 1, 5, '#e8ecf6'); R(251, 49, 3, 3, '#14307a');
  R(262, 48, 1, 9, '#e8ecf6'); R(264, 48, 1, 4, '#e8ecf6'); R(266, 48, 1, 4, '#e8ecf6'); R(264, 51, 3, 1, '#e8ecf6'); R(265, 52, 1, 5, '#e8ecf6'); R(270, 48, 2, 9, '#e8ecf6'); R(272, 48, 1, 4, '#e8ecf6');
  glyphs('1', 276, 55, '#e8ecf6'); glyphs('MI', 270, 58, '#e8ecf6'); R(244, 43, 40, 1, '#e8ecf6');
  // tracks crossing the road in front of us and going off into the trees: deep prints, packed snow pushed up round them
  for (let k = 0; k < 9; k++) { const fx = 230 - k * 22, fy = 150 - k * 3 + (k % 2) * 4, s = 1.6 - k * .08; ell(fx, fy + 1, 5.6 * s, 2.5 * s, '#9aa3bc'); ell(fx, fy, 5 * s, 2 * s, '#0c0e16'); for (let toe = 0; toe < 4; toe++) { R(fx - 4 * s + toe * 2.4 * s, fy - 3.4 * s, 1.6 * s, 1.4, '#9aa3bc'); R(fx - 4 * s + toe * 2.4 * s, fy - 3 * s, 1.4 * s, 1, '#0c0e16'); } }
  tr(makePine(130, E.PN, E.SN, 8501), -6, 182); tr(makePine(160, E.PFG, E.SFG, 8502), 330, 186);
});
// pines that stand in front of whatever's watching from the treeline
const SCREEN = [makePine(30, E.PF, E.SF, 8611), makePine(26, E.PF, E.SF, 8612)];
const FIGX = 92;
function walk() {
  if (st.walking) return; st.walking = true; st.t0 = performance.now(); E.refresh(); document.body.classList.add('scare'); E.state.steps = true;
}
E.addScene('walk', {
  amb: .4, sky: HZ,
  objs: [
    { b: [50, 100, 14, 48], n: 'the mile marker', p: 'marker' },
    { b: [242, 42, 44, 70], n: 'the sign', p: 'sign' },
    { b: [226, 4, 84, 60], at: [296, 30], n: 'the power lines', p: 'wires' },
    { b: [40, 130, 200, 30], at: [150, 136], n: 'the tracks', p: 'tracks' },
    { b: [164, 14, 92, 58], n: 'the lights down the road', nonav: 1, act: () => !st.walking, mark: 'walk', markAt: [196, 80], markFn: walk, fn: walk }
  ],
  lights: () => [{ x: 196, y: 62, r: 70, k: .9 }, { x: 244, y: 24, r: 34, k: .6, f: 1 }, { x: 150, y: 20, r: 160, k: .12 }],
  draw(t) {
    const c = x(), el = st.walking ? (performance.now() - st.t0) / 1000 : 0, k = Math.min(1, el / 4.5);
    R(0, 0, W, H, '#05070f');
    const z = 1 + k * k * 1.6, bob = st.walking ? Math.abs(Math.sin(el * 5)) * 2 : 0;
    c.save(); c.translate(196, 62); c.scale(z, z); c.translate(-196, -62 + bob * .5);
    c.drawImage(view, 0, 0);
    // back in the pines: a pale shape, mostly hidden, there and then not
    if (t > st.next) { st.fig = t; st.next = t + 9000 + Math.random() * 7000; }
    const f = (t - st.fig) / 2400;
    if (f >= 0 && f < 1) {
      c.globalAlpha = Math.sin(f * Math.PI) * .75; A.yeti(FIGX, HZ + 3, 22, false); c.globalAlpha = 1;
      tr(SCREEN[0], FIGX - 6, HZ + 4); tr(SCREEN[1], FIGX + 7, HZ + 5);                                // trees in front of it
    }
    c.restore();
    snowfall(t);
    if (st.walking && el > 4.6 && !st.done) {
      st.done = true; E.state.steps = false; document.body.classList.remove('scare');
      st.walking = false; st.done = false; E.go('forecourt');
      setTimeout(() => window.STORY && STORY.say(['The canopy lights buzz. Nobody at the pumps.', { who: 'tip', t: 'W A S D to walk up to the door. Or just click it.' }]), 700);
    }
  },
  over(t) {
    const f = (t - st.fig) / 2400;
    if (f >= 0 && f < 1 && f > .2 && f < .8) { const k = Math.sin(f * Math.PI) * .7; R(FIGX - 1, HZ + 3 - 18, 1, 1, `rgba(255,60,40,${k})`); R(FIGX + 1, HZ + 3 - 18, 1, 1, `rgba(255,60,40,${k})`); }
  }
}, '#0a070699');

/* =====================================================================
   2 · the forecourt: the gas station up close
   ===================================================================== */
const DOOR = [252, 106];
const lot = bake(() => {
  // sky, pines behind the building
  skyBands(54); stars(0, 40);
  let sd = 8700; for (let i = 0; i < 30; i++) tr(makePine(30 + (hash(i, 87) * 40 | 0), E.PM, E.SM, sd++), 150 + i * 6.5 + hash(i, 88) * 4, 60);
  // the ground: packed snow, tyre tracks curving in to the pumps, the light pooled under the canopy
  shade(0, 54, W, H, () => true, (px, py) => { const tr2 = Math.abs(((px - 20) - (py - 60) * 1.3) % 34 - 17) < 3; return .45 + (tr2 ? -.06 : 0) + (hash(px, py) < .03 ? .3 : 0) + Math.max(0, .35 - Math.hypot((px - 90) / 120, (py - 130) / 50) * .35); }, ['#2a3046', '#3a4258', '#5e6884', '#8a93ac', '#b8c0d4', '#e8ecf6']);
  // the store: brick base, two big lit windows with shelves inside, a glass door, the red fascia with the name
  shade(168, 52, W, 142, box(168, 54, 152, 88), (px, py) => { if (py > 120) { const row = (py - 120) / 4 | 0, off = row % 2 ? 5 : 0; return (py - 120) % 4 === 3 || (px + off) % 10 === 9 ? .15 : .4; } return .3 + (px < 172 ? .1 : 0); }, ['#140e0e', '#2a1a18', '#3a2420', '#4a2e28', '#5a3a32']);
  shade(168, 52, W, 66, box(166, 52, 154, 13), (px, py) => py < 54 || py > 63 ? .9 : .6, REDP);
  glyphs('24/7', 200, 56, '#ffffff'); R(232, 57, 40, 1, '#ffffff88'); R(232, 60, 40, 1, '#ffffff88');
  for (const [wx, ww] of [[174, 66], [274, 42]]) {
    shade(wx, 68, wx + ww, 118, box(wx, 70, ww, 46), (px, py) => (px - wx) % 22 < 1 ? .2 : .75 - (py - 70) / 200, ['#4a3a1a', '#8a7230', '#c8a850', '#e8d080', '#f8eab0']);
    for (const sy of [84, 98, 112]) { R(wx, sy, ww, 2, '#5a4a28'); for (let k = 0; k < ww - 3; k += 4) R(wx + 1 + k, sy - 6, 3, 6, ['#c02222', '#2a6ac8', '#e0a020', '#2a8a50', '#e8e8ee'][(k / 4 + sy) % 5 | 0]); }
    R(wx - 2, 68, ww + 4, 2, '#8e95a2'); R(wx - 2, 116, ww + 4, 3, '#8e95a2');
  }
  R(186, 74, 22, 10, '#e8e8ee'); R(188, 76, 18, 2, '#c02222'); R(188, 80, 12, 1, '#2a2a30');                  // a poster in the window
  shade(242, 66, 270, 142, box(244, 68, 24, 74), (px, py) => px === 244 || px === 267 || px === 256 || py === 68 ? .7 : .45 - (py - 68) / 300, ['#3a3a20', '#6a6030', '#a89a5a', '#d8ca8a']);   // the door, lit from inside
  R(250, 100, 2, 8, '#c8ccd6'); R(260, 100, 2, 8, '#c8ccd6');                                                // handles
  R(246, 120, 20, 3, '#8e95a2');
  // the canopy over the pumps: a white fascia, the underside full of light panels, two columns
  shade(0, 0, 176, 30, inPoly([[0, 0], [176, 0], [168, 18], [0, 26]]), (px, py) => py < 6 ? .9 : .3 + ((px >> 3) % 4 === 0 ? .1 : 0), WHITE);
  R(0, 0, 176, 5, '#f4f4f8'); R(0, 5, 172, 2, '#c02222');
  for (let k = 0; k < 6; k++) { const lx = 6 + k * 27; R(lx, 12 - k * .5, 18, 4, '#fffbe8'); R(lx, 16 - k * .5, 18, 1, '#9a9ea8'); }
  for (const cx of [30, 150]) shade(cx - 4, 18, cx + 4, 140, box(cx - 3, 18, 6, 122), (px, py) => .4 + (px < cx - 1 ? .3 : 0), WHITE);
  // two pump islands: yellow-striped curbs, the pumps themselves with a lit header, a display, buttons, a nozzle on a hose
  for (const px of [60, 112]) {
    shade(px - 14, 128, px + 30, 142, inPoly([[px - 12, 132], [px + 28, 130], [px + 30, 138], [px - 14, 140]]), (qx, qy) => ((qx + qy) % 8 < 4) ? .8 : .2, ['#2a2a20', '#6a6020', '#d0b020', '#f0d040']);
    shade(px, 74, px + 18, 132, box(px, 76, 18, 56), (qx, qy) => .55 + (qx < px + 3 ? .2 : qx > px + 15 ? -.2 : 0), REDP);
    R(px - 1, 74, 20, 8, '#e8e8ee'); R(px + 1, 76, 16, 3, '#c02222');
    R(px + 3, 86, 12, 7, '#0a0a0c'); glyphs('3.19', px + 3, 87, '#7fe08a');
    for (let k = 0; k < 3; k++) R(px + 4 + k * 4, 96, 3, 2, '#e8e8ee');
    R(px + 14, 102, 5, 10, '#1a1a1e'); R(px + 15, 104, 3, 2, '#3a3a44');                                    // the nozzle in its holster
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI; R(px + 18 + Math.sin(a) * 6, 106 + k * 1.3, 1, 1, '#0a0a0c'); }   // the hose
  }
  // the tow truck parked at the edge of the lot, yellow, beacon on the cab
  shade(0, 84, 54, 140, inPoly([[0, 136], [0, 104], [12, 92], [30, 92], [34, 108], [54, 110], [54, 136]]), (px, py) => .5 + (py < 108 ? .15 : -.05) + (px < 4 ? .1 : 0), ['#3a2a04', '#6a4a08', '#a07a10', '#d4a81c', '#f0c840']);
  R(14, 96, 14, 9, '#1a2a3a'); R(15, 97, 5, 2, '#4a6a8a');
  line(34, 108, 52, 84, '#2a2a30'); line(52, 84, 52, 100, '#2a2a30'); R(50, 100, 4, 3, '#4a4a54');
  disc(14, 138, 5.5, '#0a0a0c'); disc(14, 138, 2.5, '#5a5a64'); disc(44, 138, 5.5, '#0a0a0c'); disc(44, 138, 2.5, '#5a5a64');
  R(0, 104, 54, 1, '#e8ecf6');
  // an ice chest by the door, a trash can, the mailbox at the curb
  shade(204, 112, 240, 142, box(206, 116, 32, 26), (px, py) => .65 + (py < 119 ? .2 : 0) - (px - 206) / 120, WHITE);
  R(212, 124, 20, 8, '#2a6ac8'); glyphs('ICE', 215, 126, '#ffffff');
  shade(274, 120, 290, 142, box(276, 122, 12, 20), (px, py) => .35 + (px < 279 ? .2 : 0), ['#1a2a1a', '#2a3e2a', '#3e5a3e', '#5a7a5a']);
  R(275, 120, 14, 2, '#3a3e48');
  shade(150, 100, 168, 150, (px, py) => (px >= 158 && px < 161 && py > 116) || (py >= 102 && py < 117 && px >= 151 && px < 167 && !(py < 105 && (px < 153 || px > 164))), (px, py) => py < 117 ? .45 + (py < 105 ? .2 : 0) + (hash(px, py) < .25 ? -.15 : 0) : .25, ['#1a1008', '#3a2414', '#5a3a1e', '#7a5028', '#9a6a3a']);
  R(166, 98, 2, 8, '#8a1a14'); R(167, 98, 4, 3, '#c0281e');                                                  // its flag, up
});
function arrive() {
  if (st.arrived) return; st.arrived = true; E.state.steps = false; window.STORY && STORY.bell();
  setTimeout(() => window.STORY && STORY.say(['The bell over the door rings when you push it open.'], () => { st.p = 0; st.ox = 0; st.arrived = false; window.STORY && STORY.nextChapter('walk'); }), 400);
}
const autoWalk = () => { st.auto = true; };
E.addScene('forecourt', {
  amb: .5, sky: 0,
  objs: [
    { b: [58, 72, 22, 62], n: 'the pump', p: 'pump' },
    { b: [0, 82, 56, 60], at: [24, 86], n: 'the tow truck', p: 'tow' },
    { b: [148, 96, 22, 54], at: [158, 92], n: 'the mailbox', p: 'mailbox' },
    { b: [204, 112, 36, 30], n: 'the ice chest', p: 'ice' },
    { b: [242, 66, 28, 76], n: 'the door', nonav: 1, act: () => !st.arrived, mark: 'walk up', markAt: [256, 60], markFn: autoWalk, fn: autoWalk }
  ],
  lights: () => [{ x: 80, y: 20, r: 150, k: .85 }, { x: 210, y: 92, r: 70, k: .6 }, { x: 256, y: 100, r: 40, k: .5 }, { x: 225, y: 58, r: 46, k: .45, f: 1 }],
  draw(t) {
    const c = x(), k = st.keys, fwd = k.w || k.ArrowUp || st.auto, back = k.s || k.ArrowDown;
    const want = (k.a || k.ArrowLeft ? -1 : 0) + (k.d || k.ArrowRight ? 1 : 0);
    if (!st.arrived && !(window.STORY && STORY.busy())) {
      st.p = Math.max(0, Math.min(1, st.p + (fwd ? .013 : 0) - (back ? .013 : 0)));
      st.ox = Math.max(-1, Math.min(1, st.ox + want * .02)) * (st.auto ? .96 : 1);
      E.state.steps = !!(fwd || back || want);
      if (st.p >= 1) arrive();
    }
    document.body.classList.toggle('moving', st.p > .01);   // tags can't follow a moving view: hide them while you walk
    const z = 1 + st.p * st.p * 2.2, bob = E.state.steps ? Math.abs(Math.sin(t * .012)) * 1.5 : 0;
    const fx = DOOR[0] + st.ox * 60 * (1 - st.p), fy = DOOR[1];
    R(0, 0, W, H, '#05070f');
    c.save(); c.translate(fx, fy); c.scale(z, z); c.translate(-fx + st.ox * 30, -fy + bob); c.drawImage(lot, 0, 0); c.restore();
    snowfall(t);
  },
  over(t) {
    const c = x(), z = 1 + st.p * st.p * 2.2;
    if (st.p > .02) return;                                                                                  // once you're walking, the light details blur in with the zoom
    c.fillStyle = 'rgba(255,60,50,.25)'; c.fillRect(250, 70, 14, 7); R(251, 71, 12, 5, '#ff4a3a'); glyphs('OPEN', 251, 71, '#ffe0d8');   // the OPEN sign, buzzing
    if (Math.floor(t / 500) % 2) { R(20, 90, 4, 2, '#ffb02a'); c.fillStyle = 'rgba(255,170,40,.25)'; c.fillRect(15, 85, 14, 12); }   // the tow truck's beacon
  }
}, '#0a070699');
addEventListener('keydown', e => {
  const sc = E.scene(); if (window.STORY && STORY.busy()) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (sc === 'walk' && (k === 'w' || k === 'ArrowUp')) walk();
  if (sc === 'forecourt' && ['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { st.keys[k] = true; e.preventDefault(); }
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; st.keys[k] = false; });
E.onEnter(sc => { if (sc !== 'walk') { st.walking = false; } if (sc !== 'forecourt') { st.p = 0; st.ox = 0; st.auto = false; st.arrived = false; document.body.classList.remove('moving'); } E.state.steps = false; });
}
