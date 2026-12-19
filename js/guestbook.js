// ─────────────────────────────────────────────────────────────
//  The guest book: visitors draw a little pixel doodle, sign it and pin it to the wall.
//
//  Shared wall (everyone sees everyone's doodles): fill in SUPABASE below.
//  Setup takes about five minutes, see the guest book section in README.md.
//  Left empty, the wall works but only keeps doodles in the visitor's own browser.
// ─────────────────────────────────────────────────────────────
window.GUESTBOOK = {
  url: '',   // e.g. 'https://abcdefgh.supabase.co'
  key: ''    // the project's anon / publishable key (safe to be public)
};

{
const $ = id => document.getElementById(id), CFG = window.GUESTBOOK;
const GW = 32, GH = 20;                                     // doodle size in pixels
const PAL = ['#05070f', '#e9ecf5', '#ffd9a0', '#e2533b', '#c0892c', '#5fa86a', '#4c7fd1', '#b06ac8'];
const live = () => !!(CFG.url && CFG.key);
const LOCAL = 'campfolio-guestbook';
let grid = '0'.repeat(GW * GH), ink = 1, down = false, busy = false;

/* ---------- reading and writing the wall ---------- */
async function load() {
  if (!live()) { try { return JSON.parse(localStorage.getItem(LOCAL)) || []; } catch (e) { return []; } }
  const r = await fetch(`${CFG.url}/rest/v1/guestbook?select=name,note,doodle,created_at&order=created_at.desc&limit=60`, { headers: { apikey: CFG.key, Authorization: `Bearer ${CFG.key}` } });
  if (!r.ok) throw new Error('wall ' + r.status);
  return r.json();
}
async function pin(row) {
  if (!live()) { const all = await load(); all.unshift({ ...row, created_at: new Date().toISOString() }); localStorage.setItem(LOCAL, JSON.stringify(all.slice(0, 60))); return; }
  const r = await fetch(`${CFG.url}/rest/v1/guestbook`, { method: 'POST', headers: { apikey: CFG.key, Authorization: `Bearer ${CFG.key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
  if (!r.ok) throw new Error('pin ' + r.status);
}

/* ---------- drawing ---------- */
function paint(cv, g, s) {
  const c = cv.getContext('2d'); cv.width = GW * s; cv.height = GH * s;
  for (let i = 0; i < GW * GH; i++) { c.fillStyle = PAL[+g[i] || 0]; c.fillRect((i % GW) * s, (i / GW | 0) * s, s, s); }
}
function at(e) {
  const cv = $('gbd'), r = cv.getBoundingClientRect();
  const x = Math.floor((e.clientX - r.left) / r.width * GW), y = Math.floor((e.clientY - r.top) / r.height * GH);
  return x >= 0 && y >= 0 && x < GW && y < GH ? y * GW + x : -1;
}
function dot(e) { const i = at(e); if (i < 0) return; grid = grid.slice(0, i) + ink + grid.slice(i + 1); paint($('gbd'), grid, 12); }

/* ---------- the wall ---------- */
async function wall() {
  const w = $('gbw'); w.innerHTML = '<p class="gbm">Loading the wall…</p>';
  try {
    const rows = await load();
    w.innerHTML = rows.length ? '' : '<p class="gbm">Nobody has pinned anything yet. Be the first.</p>';
    rows.forEach((r, i) => {
      const card = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption');
      card.className = 'gbc'; card.style.setProperty('--r', ((i * 37 % 9) - 4) * .8 + 'deg');
      paint(cv, String(r.doodle || ''), 4);
      const n = document.createElement('b'); n.textContent = (r.name || 'someone').slice(0, 24);
      const t = document.createElement('span'); t.textContent = (r.note || '').slice(0, 80);
      cap.append(n, t); card.append(cv, cap); w.append(card);
    });
  } catch (e) { w.innerHTML = '<p class="gbm">The wall is out of reach right now. Try again in a bit.</p>'; }
}

/* ---------- open, draw, sign, pin ---------- */
function open() {
  ['tm', 'st', 'chp'].forEach(id => $(id) && ($(id).hidden = true));
  $('gb').hidden = false; grid = '0'.repeat(GW * GH); paint($('gbd'), grid, 12);
  $('gbn').value = ''; $('gbt').value = ''; $('gbs').textContent = live() ? '' : 'Preview: doodles stay in your own browser until the shared wall is switched on.';
  wall(); $('gbn').focus();
}
function close() { $('gb').hidden = true; if (window.ENGINE && ENGINE.scene() === 'title') $('tm').hidden = false; }
$('gbp').innerHTML = PAL.map((c, i) => `<button data-i="${i}" style="--c:${c}" aria-label="colour ${i + 1}"${i === ink ? ' aria-pressed="true"' : ''}></button>`).join('');
$('gbp').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ink = +b.dataset.i; [...$('gbp').children].forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('gbd').addEventListener('pointerdown', e => { down = true; $('gbd').setPointerCapture(e.pointerId); dot(e); });
$('gbd').addEventListener('pointermove', e => { if (down) dot(e); });
$('gbd').addEventListener('pointerup', () => { down = false; });
$('gbclr').addEventListener('click', () => { grid = '0'.repeat(GW * GH); paint($('gbd'), grid, 12); });
$('gbx').addEventListener('click', close);
$('gbf').addEventListener('submit', async e => {
  e.preventDefault(); if (busy) return;
  const name = $('gbn').value.trim().slice(0, 24), note = $('gbt').value.trim().slice(0, 80);
  if (!/[1-7]/.test(grid)) return ($('gbs').textContent = 'Draw something first.');
  if (!name) return ($('gbs').textContent = 'Sign it with a name.');
  const last = +localStorage.getItem(LOCAL + '-t') || 0;
  if (Date.now() - last < 60000) return ($('gbs').textContent = 'One pin a minute. Give the wall a second.');
  busy = true; $('gbs').textContent = 'Pinning…';
  try { await pin({ name, note, doodle: grid }); localStorage.setItem(LOCAL + '-t', Date.now()); $('gbs').textContent = 'Pinned. Thanks for stopping by.'; grid = '0'.repeat(GW * GH); paint($('gbd'), grid, 12); $('gbt').value = ''; wall(); }
  catch (err) { $('gbs').textContent = "Couldn't pin it. Try again in a bit."; }
  busy = false;
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('gb').hidden) close(); });
window.GB = { open, close };
}
