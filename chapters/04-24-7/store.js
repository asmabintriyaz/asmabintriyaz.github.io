// Chapter 4, "24/7": a gas station store that never closes. Three places, so nothing is crammed:
//   store  the counter, seen from the door: the cashier (no face under that cap), the till, the coffee, the window
//   aisle  one shelf, up close: chips, cup noodles, ramen bowls, the fridge (full of milk, for some reason)
//   till   the counter from above at checkout: what you picked, the bills and coins, the receipt
// Green: talk to him, grab your things, check out, pay. Then on to the campsite.
{
const E = window.ENGINE, { W, H, R, poly, disc, ell, line, shade, inPoly, inEll, bake, hash, bay, rnd } = E;
const x = () => E.ctx(), A = window.CARART;
const st = { talked: false, basket: false, paid: false, flick: 1, fig: -9e9, next: 7000 };
const box = (a, b, w, h) => inPoly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]);
const F = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 4: '101101111001001', 5: '111100111001111', 7: '111001010010010', '.': '000000000000010', '/': '001001010100100' };
const glyphs = (str, gx, gy, col) => { let ox = gx; for (const ch of str) { const m = F[ch]; if (m) for (let p = 0; p < 15; p++) if (m[p] === '1') R(ox + p % 3, gy + (p / 3 | 0), 1, 1, col); ox += ch === '.' ? 2 : 4; } };
const BRICK = ['#1c1212', '#2a1a18', '#3a2420', '#4a2e28', '#5a3a32'];
const WOOD = ['#140c08', '#22160e', '#342216', '#48301e', '#5e4028', '#76522e'];
const STEEL = ['#2a2d34', '#454a54', '#666c78', '#8e95a2', '#b8bfcb', '#dde2ea'];
const WHITE = ['#4a4e5a', '#6e727e', '#9a9ea8', '#c4c6ce', '#e4e6ec', '#f6f7fa'];
const STONE = ['#0c0c10', '#2a2a30', '#6a6a72', '#a8a8b0', '#d4d4da', '#eeeef2'];
const THERMC = ['#160305', '#260509', '#3a080e', '#500d15', '#6a141d', '#842028', '#9e3238', '#bc4a4e'];
const say = (l, d) => window.STORY && STORY.say(l, d);
const C = t => ({ who: 'the cashier', t });

/* =====================================================================
   1 · the store: the room in perspective, the counter, the man behind it
   ===================================================================== */
const VX = 160, VY = 66;
const WINDOW = [[8, 34], [50, 42], [50, 88], [8, 100]];
const room = bake(() => {
  // ceiling, two fluorescent tubes running back into the room
  shade(0, 0, W, 28, inPoly([[0, 0], [W, 0], [262, 26], [58, 26]]), (px, py) => .5 - py / 70 + ((px - VX) / (py + 8) * 6 | 0) % 2 * .04, WHITE);
  for (const sx of [-1, 1]) { poly([[VX + sx * 44, 2], [VX + sx * 74, 2], [VX + sx * 52, 22], [VX + sx * 34, 22]], '#8e929c'); poly([[VX + sx * 47, 3], [VX + sx * 71, 3], [VX + sx * 51, 20], [VX + sx * 36, 20]], '#f4f6fa'); }
  // back wall: brick
  shade(58, 26, 262, 102, () => true, (px, py) => { const row = (py - 26) / 5 | 0, off = row % 2 ? 7 : 0; const mortar = (py - 26) % 5 === 4 || (px + off) % 14 === 13; return mortar ? .7 : .25 + (hash((px + off) / 14 | 0, row) - .5) * .3; }, BRICK);
  // side walls, darker as they come towards us
  shade(0, 0, 58, 150, inPoly([[0, 0], [58, 26], [58, 102], [0, 148]]), (px, py) => .42 - (58 - px) / 140 + ((py + px * .4) % 9 < 1 ? -.08 : 0), ['#1a1418', '#2a2026', '#3a2e34', '#4a3c42']);
  shade(262, 0, W, 150, inPoly([[262, 26], [W, 0], [W, 148], [262, 102]]), (px, py) => .4 - (px - 262) / 140, ['#1a1418', '#2a2026', '#3a2e34', '#4a3c42']);
  // the window in the left wall: steel frame, the forecourt outside
  shade(4, 28, 56, 106, inPoly([[4, 31], [54, 39], [54, 91], [4, 104]]), () => .55, STEEL);
  shade(6, 32, 52, 102, inPoly(WINDOW), (px, py) => .15 + (py < 46 ? .35 - (py - 34) / 30 : 0), ['#04060e', '#0a1028', '#141c3a', '#3a4258', '#8a8e9a']);
  // the floor: big tiles running back to the counter
  shade(0, 100, W, H, inPoly([[0, 148], [58, 102], [262, 102], [W, 148], [W, H], [0, H]]), (px, py) => { const d = py - VY + 2, u = (px - VX) / d; return .3 + ((Math.floor(u * 3) + Math.floor(200 / d)) % 2 ? .12 : -.04) + (py - 100) / 300; }, ['#120a06', '#1e140c', '#2e2014', '#40301e', '#54402a']);
  // behind the counter: shelves of cigarettes on the back wall
  shade(108, 32, 214, 70, box(110, 34, 102, 34), (px, py) => (py - 34) % 11 > 8 ? .75 : .12, WOOD);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 20; k++) { const c = ['#c02222', '#e8e4dc', '#2a50aa', '#d4af58', '#1e6a3c', '#e8e4dc'][(k * 7 + r * 3) % 6]; R(112 + k * 5, 35 + r * 11, 4, 8, c); R(112 + k * 5, 35 + r * 11, 4, 1, '#ffffff66'); R(115 + k * 5, 35 + r * 11, 1, 8, '#00000044'); }
  // a wall clock, stopped at a quarter to four
  disc(240, 44, 9, '#1a2a6a'); disc(240, 44, 7.5, '#2a44aa'); for (let a = 0; a < 6.3; a += .52) R(240 + Math.cos(a) * 6, 44 + Math.sin(a) * 6, 1, 1, '#e8ecf6');
  line(240, 44, 235, 44, '#e8ecf6'); line(240, 44, 240, 39, '#e8ecf6');
  // the CCTV monitor up in the far right corner, angled down at you
  R(288, 0, 2, 8, '#2a2a30');
  shade(270, 6, 310, 36, inPoly([[272, 9], [306, 7], [306, 33], [272, 32]]), (px, py) => (px < 275 || py < 11 || px > 303 || py > 30) ? .4 : .06, ['#0a0a0c', '#1a1a20', '#2a2a32', '#3a3a44']);
  // the end of an aisle on the left, coming into view: a white end panel, chips peeking out
  shade(0, 96, 62, H, inPoly([[0, 104], [40, 96], [62, 100], [62, H], [0, H]]), (px, py) => px > 40 ? .55 - (py - 96) / 300 : .2, WHITE);
  for (const [bx, by, c] of [[4, 108, '#2a6ac8'], [18, 104, '#e0a020'], [6, 134, '#c02222'], [20, 130, '#2a8a50'], [4, 160, '#2a6ac8'], [20, 156, '#c02222']]) { shade(bx, by, bx + 16, by + 22, inPoly([[bx + 1, by + 2], [bx + 14, by], [bx + 15, by + 21], [bx, by + 22]]), (px, py) => .5 + (px < bx + 4 ? .25 : 0) - (py - by) / 60, [c + '77', c + 'aa', c, '#ffffffaa']); R(bx + 4, by + 8, 8, 5, '#e8ecf0bb'); }
  // the counter: a block in perspective, stone top, wood front with a lit sign, a side face
  shade(88, 92, 244, 106, inPoly([[98, 94], [234, 94], [242, 104], [90, 104]]), (px, py) => .48 + (hash(px, py) < .22 ? .35 : hash(px, py) > .86 ? -.3 : 0) + (py > 102 ? .2 : 0), STONE);
  shade(88, 104, 244, 146, box(90, 104, 152, 40), (px, py) => .28 + ((px - 90) % 38 < 2 ? -.15 : 0) + (py < 107 ? -.12 : 0) - (py - 104) / 200, WOOD);
  shade(240, 92, 256, 146, inPoly([[242, 104], [234, 94], [252, 92], [254, 136], [242, 144]]), (px, py) => .15, WOOD);
  shade(138, 114, 194, 132, box(140, 116, 52, 14), (px, py) => (px === 140 || py === 116 || px === 191 || py === 129) ? .4 : .75, ['#4a0808', '#a01414', '#e02a22', '#ff4a3a']);
  glyphs('24/7', 158, 120, '#ffffff');
  R(90, 144, 152, 3, '#00000066');                                                                        // its shadow on the floor
  // the till: a 3D box with a little green screen facing him and a keypad
  shade(102, 74, 140, 98, inPoly([[106, 84], [132, 82], [136, 96], [104, 96]]), (px, py) => .5 + (py < 86 ? .2 : 0) - (px - 104) / 160, ['#2a2618', '#4a4430', '#6a6448', '#9a9270', '#c8be98']);
  shade(102, 74, 140, 98, inPoly([[132, 82], [138, 84], [140, 96], [136, 96]]), () => .2, ['#2a2618', '#4a4430', '#6a6448']);
  shade(110, 70, 134, 84, inPoly([[112, 82], [114, 73], [130, 72], [130, 80]]), () => .1, ['#060a06', '#0a140c']);
  for (let k = 0; k < 9; k++) R(110 + (k % 3) * 6, 88 + (k / 3 | 0) * 2.5, 4, 1, '#3a3628');
  // the coffee machine: a black block, the carafe, a red light; paper cups beside it
  shade(198, 62, 230, 98, inPoly([[202, 66], [224, 64], [226, 96], [200, 96]]), (px, py) => .22 + (px < 205 ? .25 : 0) + (py < 70 ? .15 : 0), ['#050507', '#121216', '#22222a', '#3a3a44', '#5a5a66']);
  shade(198, 62, 232, 98, inPoly([[224, 64], [229, 67], [230, 94], [226, 96]]), () => .1, ['#050507', '#121216']);
  R(206, 80, 15, 12, '#08080a'); shade(208, 82, 220, 92, inEll(213.5, 87, 5, 4.5), (px, py) => .4 + (px < 212 ? .3 : 0) - (py - 83) / 20, ['#1a0e06', '#3a2214', '#5a3a22', '#8a6a4a']);
  shade(228, 78, 238, 96, box(230, 79, 6, 17), (px, py) => .6 + ((py - 79) % 3 === 0 ? .25 : 0) + (px === 230 ? .2 : 0), WHITE);
  // a magazine rack by the counter, on the right
  shade(254, 64, 290, 128, inPoly([[256, 70], [286, 66], [288, 126], [256, 128]]), () => .2, WOOD);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const c = ['#c02222', '#e0a020', '#2a50aa', '#d8d8d8', '#8a2a8a', '#2a8a50', '#e0a020', '#c02222'][(r * 2 + k) % 8], mx = 258 + k * 14, my = 70 + r * 14; R(mx, my, 12, 12, c); R(mx + 1, my + 1, 10, 2, '#ffffff'); R(mx + 1, my + 5, 5, 5, '#00000044'); R(mx + 11, my, 1, 12, '#00000066'); }
});
// the cashier: tall, thin, in flannel. Under the cap there's nothing. Just dark.
const FLAN = ['#1a0606', '#3a0a0a', '#6a1414', '#0a0a0c', '#1a1a1e'];
function cashier(t) {
  const sway = Math.sin(t * .0007) * .6;
  shade(138, 60, 190, 96, inPoly([[146, 64], [180, 64], [188, 96], [138, 96]]), (px, py) => { const chk = (((px - 138) >> 2) + ((py - 60) >> 2)) % 2; return (chk ? .5 : .1) + (px < 150 ? .1 : px > 176 ? -.08 : 0); }, FLAN);
  R(158, 61, 10, 4, '#0a0606');
  shade(148, 38, 178, 64, inEll(163 + sway, 51, 9.5, 12), () => .02, ['#030204', '#08060a']);                 // no face. just dark
  shade(146, 32, 180, 46, inPoly([[150 + sway, 44], [152 + sway, 35], [172 + sway, 34], [174 + sway, 44]]), (px, py) => .45 - (py - 34) / 25, ['#0a0a10', '#16162a', '#24244a', '#34345a']);
  R(144 + sway, 43, 36, 3, '#0e0e1c'); R(144 + sway, 46, 36, 1, '#00000088');
  for (const hx of [142, 182]) { R(hx - 4, 92, 9, 4, '#3a2a22'); R(hx - 3, 92, 7, 1, '#5a4234'); }        // hands flat on the counter
}
function windowView(t) {   // the forecourt through the window: canopy light, a pump, the tow truck, snow. And sometimes, it
  const c = x();
  c.save(); c.beginPath(); c.moveTo(...WINDOW[0]); for (const p of WINDOW.slice(1)) c.lineTo(...p); c.closePath(); c.clip();
  R(6, 38, 46, 2, '#d8d8e0');
  shade(12, 54, 22, 84, box(13, 56, 8, 26), (px, py) => .5 + (px < 15 ? .2 : 0), ['#3a0606', '#6a0c0c', '#a01414', '#d42a22']);
  R(14, 59, 6, 3, '#0a1a0c');
  shade(24, 54, 52, 84, inPoly([[26, 82], [26, 68], [30, 62], [38, 62], [40, 70], [52, 70], [52, 82]]), (px, py) => .5 + (py < 70 ? .15 : -.05), ['#3a2a04', '#6a4a08', '#a07a10', '#d4a81c', '#f0c840']);
  R(31, 64, 6, 5, '#1a2a3a'); disc(30, 83, 2.5, '#0a0a0c'); disc(46, 83, 2.5, '#0a0a0c');
  R(6, 86, 46, 16, '#3a4458');
  for (let i = 0; i < 14; i++) R(8 + hash(i, 71 + (t / 400 | 0)) * 42, 40 + hash(i, 72) * 50, 1, 1, '#c9cfe2');
  if (t > st.next) { st.fig = t; st.next = t + 11000 + Math.random() * 8000; }
  const k = (t - st.fig) / 2600;
  if (k >= 0 && k < 1) { st.figAt = [36 - k * 6, 98, 46]; A.yeti(...st.figAt, false); }   // right up against the glass, then gone
  else st.figAt = null;
  c.restore();
}
function talk() {
  if (st.talked) return; st.talked = true; E.refresh();
  say([C('evening. or morning. hard to tell, out here.'), C('you came in off the north road. on foot. in this.'), 'my car\'s in a ditch back there. something was standing in the road.', C('...big. white. didn\'t move out of the way.'), C('folks round here don\'t talk about it. it walks the road on nights like this. it\'s in no hurry.'), C('bert\'ll tow your car. gas is on the house. grab what you need, and get somewhere warm before it gets curious.'), { who: 'tip', t: 'the aisles are on the left. grab your things, then check out.' }], () => E.refresh());
}
E.addScene('store', {
  amb: .6, sky: 0,
  objs: [
    { b: [138, 30, 50, 66], n: 'the cashier', nonav: 1, act: () => !st.talked, mark: 'talk', markAt: [163, 24], markFn: talk, fn: talk },
    { b: [0, 96, 62, 84], n: 'the aisles', go: 'aisle', show: () => st.talked, act: () => !st.basket, mark: 'shop', markAt: [30, 92], markFn: () => E.go('aisle') },
    { b: [268, 4, 40, 32], at: [288, 38], n: 'the CCTV', p: 'cctv' },
    { b: [254, 64, 36, 66], n: 'the magazines', p: 'mags' },
    { b: [198, 60, 34, 38], n: 'the coffee machine', p: 'coffee' },
    { b: [102, 70, 38, 28], n: 'the till', p: 'register' }
  ],
  lights: () => [{ x: 116, y: 10, r: 170, k: .5 * st.flick }, { x: 204, y: 10, r: 170, k: .5 * st.flick }, { x: 30, y: 40, r: 40, k: .3 }, { x: 166, y: 122, r: 40, k: .4 }],
  draw(t) {
    st.flick = Math.random() < .012 ? .15 : 1;
    x().drawImage(room, 0, 0);
    windowView(t);
    cashier(t);
    // the CCTV picture: the pumps outside, grainy, rolling
    for (let py = 12; py < 30; py++) for (let px = 276; px < 302; px++) { const n = hash(px + (t / 90 | 0), py); R(px, py, 1, 1, py < 15 ? '#3a4a3a' : n < .15 ? '#7a8a7a' : '#2a3a2a'); }
    R(280, 19, 3, 8, '#5a6a5a'); R(288, 18, 10, 2, '#8a9a8a'); if (((t / 140) | 0) % 9 === 0) R(276, 12 + ((t / 30) % 18), 26, 1, '#9aaa9a');
    if (Math.random() < .12) E.ps({ k: 'm', x: 213 + rnd(-2, 2), y: 80, vx: rnd(-.03, .03), vy: -rnd(.08, .15), l: 1, d: .012 });
  },
  over(t) {
    const c = x();
    for (const sx of [-1, 1]) { c.fillStyle = `rgba(240,248,255,${.1 * st.flick})`; c.fillRect(VX + sx * 60 - 20, 0, 40, 26); }
    if (Math.floor(t / 500) % 2) { const bx = 33, by = 61; R(bx, by, 3, 2, '#ffb02a'); c.fillStyle = 'rgba(255,170,40,.2)'; c.fillRect(bx - 4, by - 4, 11, 9); }   // the tow truck's beacon
    R(206, 68, 3, 2, '#ff3a2a');
    R(113, 75, 15, 5, '#3aa04a'); glyphs('14.70', 114, 76, '#0a1a0c');
    if (st.figAt) A.eyes(...st.figAt, 1);
  }
}, '#0a0706aa');

/* =====================================================================
   2 · the aisle: one shelf, up close. Chips up top, cup noodles in the middle, ramen bowls at the bottom, the fridge on the right
   ===================================================================== */
// a cup of noodles: about as tall as it is wide, a little flared, white with the red flag logo and a flavour colour
function indomie(cx, by, flav) {
  const tw = 10, bw = 8, h = 21, top = by - h, side = flav === 'beef' ? ['#3a1a10', '#5a2a1a', '#7a3e28'] : ['#6a4008', '#a06a10', '#d0941e'];
  shade(cx - tw - 1, top - 2, cx + tw + 1, by + 1, (px, py) => { const t = (py - top) / h, hw = tw - (tw - bw) * t; return py >= top && py <= by && Math.abs(px + .5 - cx) <= hw; }, (px, py) => {
    const t = (py - top) / h, hw = tw - (tw - bw) * t, u = (px + .5 - cx) / hw;
    return .55 + .35 * Math.cos(u * 1.3) - (u > .5 ? .25 : 0) - (u < -.85 ? .1 : 0);
  }, WHITE);
  for (let py = top + 1; py < top + 11; py++) { const t = (py - top) / h, hw = tw - (tw - bw) * t; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) R(cx + sd * (hw - k - 1) - (sd < 0 ? 0 : 1), py, 1, 1, side[2 - k]); }   // the flavour colour round the sides
  R(cx - 6, top + 3, 12, 6, '#d42a22'); R(cx - 6, top + 9, 12, 1, '#f0c020'); R(cx - 6, top + 10, 12, 1, '#2a9a3a'); R(cx - 4, top + 5, 8, 2, '#7ad0f0');   // the flag: red, a yellow and a green stripe, blue script
  R(cx - 6, by - 7, 12, 5, flav === 'beef' ? '#c8a060' : '#e0b840'); R(cx - 5, by - 6, 4, 2, '#e8d090');   // the noodles in the picture
  ell(cx, top, tw + .5, 2, '#c8ccd4'); ell(cx, top - .5, tw - .5, 1.3, '#e8eaf0');                       // the foil lid
  R(cx - tw, by, tw * 2, 1, '#00000066');
}
// a ramen bowl: wide and low. black (the original) or pink (carbonara), a red logo, the chick
function buldak(cx, by, pink) {
  const tw = 15, bw = 12, h = 15, top = by - h, base = pink ? ['#6a3a48', '#a86a7a', '#d8a4b0', '#f0ccd4', '#fae4e8'] : ['#050507', '#121216', '#22222a', '#3a3a44', '#5a5a66'];
  shade(cx - tw - 1, top - 2, cx + tw + 1, by + 1, (px, py) => { const t = (py - top) / h, hw = tw - (tw - bw) * t; return py >= top && py <= by && Math.abs(px + .5 - cx) <= hw; }, (px, py) => {
    const t = (py - top) / h, u = (px + .5 - cx) / (tw - (tw - bw) * t);
    return .5 + .35 * Math.cos(u * 1.3) - (u > .55 ? .2 : 0);
  }, base);
  R(cx - 4, top + 4, 11, 5, '#d42a22'); R(cx - 3, top + 5, 9, 1, '#f04a3a');                                 // the red logo
  disc(cx - 8, top + 8, 3, '#f4f4f6'); R(cx - 9, top + 5, 2, 1, '#d42a22'); R(cx - 9, top + 8, 1, 1, '#1a1a1e');   // the chick
  R(cx + 2, top + 10, 8, 2, pink ? '#e0a020' : '#ff6a1a');                                                  // flames / cheese
  ell(cx, top, tw + .5, 2.2, pink ? '#f4e4e8' : '#2a2a32'); ell(cx, top - .5, tw - .5, 1.4, pink ? '#ffffff' : '#4a4a56');
  R(cx - tw + 1, by, tw * 2 - 2, 1, '#00000066');
}
// a fat bag of chips: crimped top, a label, a chip, a crinkle of light
function chipBag(bx, by, c) {
  shade(bx, by - 42, bx + 30, by, (px, py) => { const t = (py - (by - 40)) / 40; return t >= 0 && t <= 1 && Math.abs(px + .5 - (bx + 15)) <= 12 + Math.sin(t * Math.PI) * 2.5; }, (px, py) => {
    const u = (px + .5 - (bx + 15)) / 14, t = (py - (by - 40)) / 40; return .5 + .32 * Math.cos(u * 1.5) - (u > .5 ? .2 : 0) + (hash(px >> 1, py >> 2) < .1 ? .2 : 0) - t * .1;
  }, [c + '66', c + '99', c + 'cc', c, '#ffffffaa']);
  for (let px = bx + 3; px < bx + 27; px += 2) R(px, by - 41, 1, 2, '#ffffff66');
  ell(bx + 15, by - 22, 8, 6, '#e8ecf0'); R(bx + 10, by - 24, 10, 2, c); R(bx + 11, by - 20, 8, 1, c);
  shade(bx + 9, by - 12, bx + 21, by - 4, inEll(bx + 15, by - 8, 5, 3.5), () => .6, ['#a07a30', '#d4a84a', '#f0d070']);
}
const shelf = bake(() => {
  // pegboard back, the unit's white sides
  shade(0, 0, W, H, () => true, (px, py) => .12 + ((px % 6 === 3 && py % 6 === 3) ? -.1 : 0) + (py < 20 ? .05 : 0), ['#0c0c10', '#16161c', '#20202a', '#2a2a36']);
  shade(0, 0, 12, H, () => true, (px, py) => .6 - px / 40, WHITE); shade(256, 0, 268, H, () => true, (px, py) => .5, WHITE);
  // three shelves: each a board with a lit top, a lip with price tags, a shadow underneath
  for (const sy of [58, 110, 162]) {
    shade(10, sy - 4, 258, sy + 6, (px, py) => py >= sy - 4 && py < sy + 5, (px, py) => py < sy ? .75 - (sy - py) * .05 : py < sy + 3 ? .55 : .3, WHITE);
    R(10, sy + 5, 248, 3, '#00000088');
    for (let k = 0; k < 8; k++) { R(18 + k * 30, sy, 10, 3, '#f0d040'); R(19 + k * 30, sy + 1, 6, 1, '#3a3a20'); }
  }
  // top shelf: chips. fat bags with crimped tops, a label, a crinkle of light
  [['#2a6ac8', 'salty'], ['#e0a020', 'big'], ['#c02222', 'spicy'], ['#2a6ac8', 'salty'], ['#2a8a50', 'crackers'], ['#e0a020', 'big'], ['#c02222', 'spicy']].forEach(([c, kind], k) => {
    const bx = 16 + k * 34, by = 54;
    if (kind === 'crackers') { shade(bx, by - 40, bx + 28, by, box(bx + 2, by - 38, 24, 38), (px, py) => .55 + (px < bx + 6 ? .2 : 0) - (px > bx + 22 ? .25 : 0), ['#0a3a1a', '#14562a', '#1e7a3c', '#2a9a50', '#8ad0a0']); R(bx + 6, by - 28, 16, 10, '#e8ecf0'); R(bx + 8, by - 25, 12, 2, '#c02222'); return; }
    chipBag(bx, by, c);
  });
  // middle shelf: cup noodles, beef and chicken, in rows
  for (let k = 0; k < 9; k++) indomie(24 + k * 26, 106, k % 3 === 1 ? 'chicken' : 'beef');
  // bottom shelf: ramen bowls, black and carbonara pink
  for (let k = 0; k < 7; k++) buldak(28 + k * 33, 158, k % 2 === 1);
  // the fridge on the right: glass doors, cold light, and nothing but milk. nobody knows why
  shade(268, 0, W, H, () => true, (px, py) => (px - 268) % 26 < 2 ? .85 : .5 + ((py - 4) % 30 < 2 ? .3 : 0), ['#2a3a4a', '#5a7a90', '#94b4c8', '#cce0ec']);
  for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) {
    const bx = 271 + k * 9 + (k > 2 ? 2 : 0), by = 6 + r * 30, cap = ['#c02222', '#2a6ac8', '#2a8a50', '#e0a020'][(k + r) % 4];
    shade(bx, by + 8, bx + 8, by + 26, inPoly([[bx + 1, by + 12], [bx + 3, by + 9], [bx + 6, by + 9], [bx + 7, by + 12], [bx + 7, by + 25], [bx + 1, by + 25]]), (px, py) => .7 + (px < bx + 3 ? .25 : 0) - (px > bx + 5 ? .2 : 0), WHITE);
    R(bx + 3, by + 7, 3, 2, cap); R(bx + 2, by + 16, 5, 4, cap); R(bx + 6, by + 12, 1, 4, '#9a9ea8');
  }
  line(268, 0, 268, H, '#e8f4fa');
});
// three things to take: a bag of chips, a cup, a bowl. Each one is drawn alone on its own layer,
// so the white outline follows its shape, the gap is its shape, and only the thing itself lifts away
const PICK = [{ b: [15, 12, 32, 43], d: () => chipBag(16, 54, '#2a6ac8') }, { b: [117, 83, 23, 24], d: () => indomie(128, 106, 'chicken') }, { b: [111, 141, 33, 18], d: () => buldak(127, 158, true) }];
const peg = bake(() => shade(0, 0, W, H, () => true, (px, py) => .12 + ((px % 6 === 3 && py % 6 === 3) ? -.1 : 0) + (py < 20 ? .05 : 0), ['#0c0c10', '#16161c', '#20202a', '#2a2a36']));
PICK.forEach(k => {
  k.spr = bake(k.d);
  const m = k.spr.getContext('2d').getImageData(0, 0, W, H).data, a = (px, py) => px >= 0 && py >= 0 && px < W && py < H && m[(py * W + px) * 4 + 3] > 40;
  k.edge = document.createElement('canvas'); k.edge.width = W; k.edge.height = H; const ec = k.edge.getContext('2d'); ec.fillStyle = '#fff';
  const [bx, by, bw, bh] = k.b;
  for (let py = by - 3; py < by + bh + 3; py++) for (let px = bx - 3; px < bx + bw + 3; px++) if (!a(px, py) && (a(px - 1, py) || a(px + 1, py) || a(px, py - 1) || a(px, py + 1))) ec.fillRect(px, py, 1, 1);
  k.gap = document.createElement('canvas'); k.gap.width = W; k.gap.height = H; const gc = k.gap.getContext('2d');
  gc.drawImage(peg, 0, 0); gc.globalCompositeOperation = 'destination-in'; gc.drawImage(k.spr, 0, 0);
});
st.taken = [0, 0, 0];
function take(i) {
  if (st.taken[i]) return; st.taken[i] = performance.now(); window.STORY && STORY.pack(true);
  st.basket = true; E.refresh();
}
const checkout = () => { if (!st.basket) return; E.go('till'); };
E.addScene('aisle', {
  amb: .64, sky: 0,
  objs: [
    { b: [12, 10, 244, 46], at: [196, 12], n: 'the chips', p: 'chips' },
    { b: [12, 82, 244, 26], at: [196, 74], n: 'the cup noodles', p: 'noodles' },
    { b: [12, 140, 244, 20], at: [196, 132], n: 'the ramen bowls', p: 'buldak' },
    ...PICK.map((k, i) => ({ get b() { return k.b; }, n: ['take the chips', 'take a cup', 'take a bowl'][i], nonav: 1, show: () => !st.taken[i], fn: () => take(i) })),
    { b: [268, 0, 52, 180], at: [294, 90], n: 'the fridge', p: 'fridge' },
    { b: [100, 162, 120, 18], n: 'check out', nonav: 1, show: () => st.basket, act: () => st.basket, mark: 'check out', markAt: [232, 120], markFn: checkout, fn: checkout }
  ],
  lights: () => [{ x: 130, y: -10, r: 220, k: .55 * st.flick }, { x: 294, y: 90, r: 70, k: .5 }],
  draw(t) {
    st.flick = Math.random() < .01 ? .2 : 1;
    x().drawImage(shelf, 0, 0);
    PICK.forEach((k, i) => {   // whatever you've taken leaves a gap; for a moment it lifts and fades as it goes
      if (!st.taken[i]) return;
      const f = Math.min(1, (performance.now() - st.taken[i]) / 380), c = x();
      c.drawImage(k.gap, 0, 0);
      if (f < 1) { c.globalAlpha = 1 - f; c.drawImage(k.spr, 0, -Math.round(f * 12)); c.globalAlpha = 1; }
    });
  },
  over(t) {   // a white outline hugging each thing you can take, breathing
    const c = x(); c.globalAlpha = .55 + .45 * Math.sin(t * .006);
    PICK.forEach((k, i) => { if (!st.taken[i]) c.drawImage(k.edge, 0, 0); });
    c.globalAlpha = 1;
  }
}, '#0a0706aa', () => ['back to the counter', 'store']);

/* =====================================================================
   3 · the till, from above: your things, the money, the receipt
   ===================================================================== */
const top = bake(() => {
  // the stone counter top, a wood edge along the front, the till's dark body at the back
  shade(0, 0, W, H, () => true, (px, py) => .58 + (hash(px >> 1, py >> 1) < .08 ? .16 : hash(px >> 1, py >> 1) > .94 ? -.2 : 0) - py / 900 + Math.sin(px * .05 + py * .03) * .03, ['#6e6e76', '#84848c', '#96969e', '#a6a6ae', '#b2b2ba', '#c4c4cc']);   // pale stone, close shades, a few flecks
  shade(0, 166, W, H, () => true, (px, py) => .4 - (py - 166) / 30 + ((px + py) % 23 < 1 ? -.1 : 0), WOOD);
  shade(196, 0, 320, 30, inPoly([[200, 0], [316, 0], [312, 24], [204, 28]]), (px, py) => .25 + (py > 20 ? -.1 : 0), ['#2a2618', '#4a4430', '#6a6448', '#9a9270']);
  shade(222, 4, 280, 18, box(224, 5, 54, 12), () => .1, ['#060a06', '#0a140c']);
  // his hands at the top edge: dark sleeves, still
  for (const [hx, hy] of [[40, 0], [150, 0]]) { shade(hx, hy, hx + 34, hy + 26, inPoly([[hx, hy], [hx + 30, hy], [hx + 32, hy + 14], [hx + 4, hy + 16]]), (px, py) => { const chk = (((px - hx) >> 2) + ((py) >> 2)) % 2; return chk ? .5 : .1; }, FLAN); shade(hx + 4, hy + 12, hx + 32, hy + 28, inEll(hx + 18, hy + 19, 12, 6), (px, py) => .4 - (py - hy - 13) / 20, ['#1e1410', '#3a2a22', '#5a4234', '#7a5a46']); }
  // a beef cup noodle, from above: the foil lid, the logo flag, the open-here tab
  shade(66, 46, 110, 90, inEll(88, 68, 20, 20), (px, py) => .6 + .3 * -((px - 88) + (py - 68)) / 30, WHITE);
  shade(66, 46, 110, 90, inEll(88, 68, 17, 17), (px, py) => .5 + .3 * -((px - 88) + (py - 68)) / 30 + ((px - py) % 5 === 0 ? .1 : 0), ['#7a7e86', '#a8acb4', '#ccd0d6', '#e8eaee']);
  R(78, 60, 20, 10, '#d42a22'); R(78, 70, 20, 2, '#f0c020'); R(78, 72, 20, 2, '#2a9a3a'); R(82, 63, 12, 3, '#7ad0f0');
  poly([[70, 54], [76, 50], [78, 56]], '#d42a22');
  R(88 + 20, 70, 3, 6, '#00000044');
  // a carbonara ramen bowl, from above: pink lid, the red logo, the chick
  shade(116, 36, 176, 96, inEll(146, 66, 26, 26), (px, py) => .55 + .3 * -((px - 146) + (py - 66)) / 40, ['#a86a7a', '#d8a4b0', '#f0ccd4', '#fae4e8', '#ffffff']);
  R(132, 58, 28, 12, '#d42a22'); R(134, 60, 24, 2, '#f04a3a'); disc(130, 76, 6, '#f4f4f6'); R(128, 71, 3, 2, '#d42a22'); R(127, 76, 1, 1, '#1a1a1e'); R(150, 76, 12, 3, '#e0a020');
  // a bag of salty chips lying flat: the same tall bag as on the shelf, crimped top and bottom
  shade(188, 30, 232, 96, inPoly([[192, 36], [226, 34], [228, 90], [194, 92]]), (px, py) => .5 + (hash(px >> 1, py >> 2) < .12 ? .25 : 0) - (px - 192) / 120 + (px < 196 ? .15 : 0), ['#14306a', '#1e4a9a', '#2a6ac8', '#5a90e0', '#e8f0ff']);
  for (let k = 0; k < 6; k++) { R(193 + k * 6, 34 - k * .3, 3, 3, '#5a90e0'); R(195 + k * 6, 89 - k * .3, 3, 3, '#5a90e0'); }
  ell(210, 58, 11, 8, '#e8ecf0'); R(202, 55, 16, 2, '#2a6ac8'); R(204, 60, 12, 1, '#2a6ac8');
  shade(204, 70, 218, 82, inEll(211, 76, 5, 3.5), () => .6, ['#a07a30', '#d4a84a', '#f0d070']);
  R(196, 92, 32, 2, '#00000033');
  // the cash: a ten with a five on top of it, fanned, one pile. A little extra, for the gas
  billR(86, 130, 52, 24, -.16, '10');
  billR(102, 124, 52, 24, .1, '5');
  // the change: three coins in a little heap
  for (const [cx, cy, r] of [[178, 126, 6.5], [190, 131, 8], [196, 122, 5.5]]) coin(cx, cy, r, ['#4a4e56', '#7a7e88', '#a8acb4', '#d4d8de', '#f0f2f4']);
  // the receipt, still curling off the till
  shade(238, 22, 300, 164, inPoly([[250, 24], [272, 24], [284, 150], [262, 160]]), (px, py) => .8 - (py - 24) / 700 + ((py % 7 === 0 && px > 256 && px < 278) ? -.35 : 0), WHITE);
  glyphs('14.70', 262, 140, '#3a3e48');
  R(258, 158, 26, 3, '#00000033');
});
function billR(cx, cy, w, h, ang, val) {   // a bill, turned a little, with its shadow: border, a portrait oval, the value in two corners
  const c = Math.cos(ang), sn = Math.sin(ang), L = (px, py) => [(px + .5 - cx) * c + (py + .5 - cy) * sn, -(px + .5 - cx) * sn + (py + .5 - cy) * c];
  const inB = (px, py, dx = 0, dy = 0) => { const [u, v] = L(px - dx, py - dy); return Math.abs(u) <= w / 2 && Math.abs(v) <= h / 2; };
  const R0 = Math.ceil(Math.hypot(w, h) / 2) + 3;
  shade(cx - R0, cy - R0, cx + R0 + 3, cy + R0 + 3, (px, py) => inB(px, py, 2, 3) && !inB(px, py), () => .5, ['#00000033', '#00000055']);
  shade(cx - R0, cy - R0, cx + R0, cy + R0, (px, py) => inB(px, py), (px, py) => {
    const [u, v] = L(px, py), edge = Math.min(w / 2 - Math.abs(u), h / 2 - Math.abs(v));
    if (edge < 2.2 && edge > 1.2) return .82;                                                  // the printed border
    if ((u / 6) ** 2 + (v / (h / 2 - 5)) ** 2 < 1) return .22;                                 // the portrait
    return .5 + (hash(px, py) < .1 ? -.1 : 0) + (u < -w / 2 + 6 ? .08 : 0);
  }, ['#2a3a24', '#4a5e3a', '#6a8452', '#8aa468', '#b8cca0']);
  const at = (u, v) => [Math.round(cx + u * c - v * sn), Math.round(cy + u * sn + v * c)];
  const [ax, ay] = at(-w / 2 + 4, -h / 2 + 3); glyphs(val, ax, ay, '#2a3a24');
  const [bx, by] = at(w / 2 - 12, h / 2 - 8); glyphs(val, bx, by, '#2a3a24');
}
function coin(cx, cy, r, pal) {
  disc(cx + 1.5, cy + 2, r, '#00000044');
  shade(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, inEll(cx, cy, r, r), (px, py) => { const d = Math.hypot(px + .5 - cx, py + .5 - cy) / r; return .5 + .35 * -((px - cx) + (py - cy)) / (r * 2) + (d > .82 ? .2 : 0) + (hash(px, py) < .15 ? -.1 : 0); }, pal);
}
function pay() {
  if (st.paid) return; st.paid = true; E.refresh();
  say([C('fourteen seventy.'), C('there\'s a campsite up the hill, past the bend. bert\'ll leave your car there.'), C('keep the fire high tonight.'), C('it doesn\'t like the fire.')], () => { Object.assign(st, { talked: false, basket: false, paid: false, taken: [0, 0, 0] }); window.STORY && STORY.nextChapter('store'); });
}
E.addScene('till', {
  amb: .62, sky: 0,
  objs: [
    { b: [56, 106, 76, 46], at: [64, 104], n: 'the cash', p: 'cash', act: () => !st.paid, mark: 'pay', markAt: [104, 102], markFn: pay },
    { b: [168, 112, 38, 30], at: [186, 108], n: 'the change', p: 'coins' },
    { b: [244, 22, 44, 140], at: [266, 30], n: 'the receipt', p: 'receipt' }
  ],
  lights: () => [{ x: 160, y: 60, r: 240, k: .5 }],
  draw(t) { x().drawImage(top, 0, 0); },
  over(t) { R(226, 7, 50, 8, '#3aa04a'); glyphs('14.70', 252, 9, '#0a1a0c'); }
}, '#0a0706aa', () => ['back to the counter', 'store']);
E.onEnter(sc => { if (!['store', 'aisle', 'till'].includes(sc)) Object.assign(st, { talked: false, basket: false, paid: false, taken: [0, 0, 0] }); });
}
