/* ------------------------------------------------------------------
   CASSETTE GROOVEBOX

   Every part of the cassette is a pad. Any number of pads can be held
   at once, with several fingers, several keys, or both together.

   1 2 3 4  melody (hold to sustain)    5      chord
   arrows   hat, snare, tom, kick       space  low tom
   Q W      spools (hold and drag)      E      scratch
   T Y U I  beeps                       O P    zaps
   Enter    play the beat
   ------------------------------------------------------------------ */

const BG = '#161616';

/* ---------- the pads: colour, and what they play ---------- */
const PADS = {
  rimTop:    { hit: (t) => playHiHat(t) },
  rimLeft:   { hit: (t) => playSnare(t) },
  rimRight:  { hit: (t) => playTom(150, t) },
  rimBottom: { hit: (t) => playKick(t) },
  indent:    { hit: (t) => playTom(80, t) },
  label:     { col: '#e6e0d4', hit: (t) => playChord([261.63, 392.0, 523.25], 3.0, t) },
  stripe1:   { col: '#e78c45', note: 261.63 },
  stripe2:   { col: '#75b9be', note: 311.13 },
  stripe3:   { col: '#e3b156', note: 349.23 },
  stripe4:   { col: '#d6443c', note: 392.0 },
  window:    { hit: (t) => playScratch(t) },
  spoolL:    {  },
  spoolR:    {  },
  holeL:     { hit: (t) => playZap(600, 100, t) },
  holeR:     { hit: (t) => playZap(1200, 200, t) },
  screwTL:   { hit: (t) => playBeep(1200, t) },
  screwTR:   { hit: (t) => playBeep(1800, t) },
  screwBL:   { hit: (t) => playBeep(800, t) },
  screwBR:   { hit: (t) => playBeep(2400, t) },
  autoBtn:   { col: '#d6443c' }
};

/* physical keys, so Shift, Caps Lock and other keyboard languages make no difference */
const KEYS = {
  Digit1: 'stripe1', Digit2: 'stripe2', Digit3: 'stripe3', Digit4: 'stripe4', Digit5: 'label',
  Numpad1: 'stripe1', Numpad2: 'stripe2', Numpad3: 'stripe3', Numpad4: 'stripe4', Numpad5: 'label',
  ArrowUp: 'rimTop', ArrowLeft: 'rimLeft', ArrowRight: 'rimRight', ArrowDown: 'rimBottom', Space: 'indent',
  KeyQ: 'spoolL', KeyW: 'spoolR', KeyE: 'window',
  KeyT: 'screwTL', KeyY: 'screwTR', KeyU: 'screwBL', KeyI: 'screwBR', KeyO: 'holeL', KeyP: 'holeR',
  Enter: 'autoBtn', NumpadEnter: 'autoBtn'
};

/* pads on top are tested first */
const HIT_ORDER = ['spoolL', 'spoolR', 'holeL', 'holeR', 'screwTL', 'screwTR', 'screwBL', 'screwBR', 'window',
  'indent', 'stripe1', 'stripe2', 'stripe3', 'stripe4', 'label', 'rimTop', 'rimBottom', 'rimLeft', 'rimRight'];

/* ---------- state ---------- */
let L = {};                       // where every pad sits
let body = {};                    // the shell
let depth = 6;                    // how far a pad travels
const holders = {};               // pad -> set of fingers and keys holding it
const pointers = new Map();       // finger or mouse -> { zone, x, y }
const press = {}, flash = {};
let hoverZone = null, lastPointer = { x: 0.5, y: 0.5 };
let angleL = 0, angleR = 0, speedL = 0, speedR = 0, tape = 0, wound = 0, bump = 0, level = 0;
let reach = 0;

for (const z in PADS) { holders[z] = new Set(); press[z] = 0; flash[z] = 0; }

const approach = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-dt * rate));   // the same speed at any frame rate

/* ================================ setup ================================ */
/* inside another page the cassette must never trap the scroll: wheels and swipes go to the page,
   and only a spool that is already being held keeps a finger to itself */
const EMBEDDED = window.parent !== window;
if (EMBEDDED) document.documentElement.classList.add('embedded');

function setup() {
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  const el = createCanvas(windowWidth, windowHeight).elt;
  frameRate(120);
  textFont('"Stack Sans Headline", "DM Sans", sans-serif');
  el.tabIndex = 0;
  el.setAttribute('role', 'application');
  el.setAttribute('aria-label', 'Cassette groovebox. Keys 1 to 4 play notes, 5 plays a chord, arrows and space play drums, Q and W hold the spools, Enter plays a beat.');
  layoutCassette(); if (document.fonts) document.fonts.ready.then(() => { layoutCassette(); });

  const at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  el.addEventListener('pointerdown', (e) => {
    if (!EMBEDDED || e.pointerType === 'mouse') e.preventDefault(); el.focus({ preventScroll: true });
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    const [x, y] = at(e), zone = hitZone(x, y, e.pointerType !== 'mouse');
    pointers.set(e.pointerId, { zone, x, y, touch: e.pointerType !== 'mouse' }); remember(x, y);
    startAudio(); if (!zone) return; const p = pointers.get(e.pointerId), go = () => { clearTimeout(p.wait); p.wait = 0; hold(p.zone, 'p' + e.pointerId); };
    p.since = e.timeStamp; if (EMBEDDED && p.touch) { p.go = go; p.wait = setTimeout(go, 45); } else go();      // a moment to tell a tap from a swipe, so scrolling past stays quiet
  });
  if (EMBEDDED) el.addEventListener('touchmove', (e) => { if (e.cancelable && [...pointers.values()].some((p) => p.touch && e.timeStamp - p.since > 180 && (p.zone === 'spoolL' || p.zone === 'spoolR'))) e.preventDefault(); }, { passive: false });
  el.addEventListener('pointermove', (e) => {
    const [x, y] = at(e), p = pointers.get(e.pointerId); remember(x, y);
    if (!p) { if (e.pointerType === 'mouse') hoverZone = hitZone(x, y, false); return; }
    p.x = x; p.y = y; if (p.wait) return; if (p.zone === 'spoolL' || p.zone === 'spoolR' || p.zone === 'autoBtn') return;     // a held spool follows the finger anywhere
    const zone = hitZone(x, y, false); if (!zone || zone === p.zone || zone === 'autoBtn' || zone === 'spoolL' || zone === 'spoolR') return;
    if (p.zone) release(p.zone, 'p' + e.pointerId); p.zone = zone; hold(zone, 'p' + e.pointerId);         // slide across the pads to strum them
  });
  const lift = (e) => { const p = pointers.get(e.pointerId); if (!p) return; pointers.delete(e.pointerId); if (p.wait) { if (e.type !== 'pointerup') { clearTimeout(p.wait); return; } p.go(); } if (p.zone) release(p.zone, 'p' + e.pointerId); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, lift));
  el.addEventListener('pointerleave', () => { hoverZone = null; });
  el.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (EMBEDDED && e.code === 'Escape') { el.blur(); window.parent.focus(); return; }
    const zone = KEYS[e.code]; if (!zone || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); if (e.repeat) return; typed(); startAudio(); hold(zone, e.code);
  });
  window.addEventListener('keyup', (e) => { const zone = KEYS[e.code]; if (zone) release(zone, e.code); });
  const letGo = () => { for (const z in holders) [...holders[z]].forEach((id) => release(z, id)); pointers.forEach((p) => clearTimeout(p.wait)); pointers.clear(); };
  window.addEventListener('blur', letGo);                  // never leave a note hanging
  document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (isAutoplaying) toggleAutoplay(); } });
}

function remember(x, y) { lastPointer = { x: constrain(x / width, 0, 1), y: constrain(y / height, 0, 1) }; }

/* a pad sounds when the first finger or key lands on it, and lets go with the last */
function hold(zone, id) {
  const first = holders[zone].size === 0; holders[zone].add(id); if (!first) return;
  flash[zone] = 1; bump = 1;
  if (zone === 'autoBtn') return toggleAutoplay();
  if (zone === 'spoolL' || zone === 'spoolR') return spoolOn(zone);
  if (PADS[zone].note) return noteOn(zone, PADS[zone].note);
  PADS[zone].hit();
}
function release(zone, id) {
  if (!holders[zone].delete(id) || holders[zone].size) return;
  if (zone === 'spoolL' || zone === 'spoolR') spoolOff(zone); else if (PADS[zone].note) noteOff(zone);
}
const held = (zone) => holders[zone].size > 0;

/* ================================ layout ================================
   The cassette is laid out once, lying flat, in its own coordinates. On an
   upright phone the whole thing is turned on its end to fill the screen. */
function windowResized() { resizeCanvas(windowWidth, windowHeight); layoutCassette(); }

/* the key binds, listed under the cassette where there is a keyboard */
const BINDS = ['1-4: Melody', '5: Chord', 'Arrows: Drums', 'Space: Low tom', 'Q/W: Spools', 'E: Scratch', 'T/Y/U/I: Beeps', 'O/P: Zaps', 'Enter / Red button: Autoplay'];
const TOUCH = ['Tap any part to play', 'Hold spools to bend pitch', 'Red button: Autoplay'];
let hasKeyboard = window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches, hint = { rows: [], size: 14, lead: 22 };
function typed() { if (!hasKeyboard) { hasKeyboard = true; layoutCassette(); } }        // a tablet with a keyboard attached
function setHint(low, span) {                                    // as few rows as fit, and no row much shorter than the others
  const size = low ? 12 : constrain(span * (height > width ? 0.028 : 0.0185), 13, 15), list = hasKeyboard ? BINDS : TOUCH, gap = '   |   ', room = Math.min(width - 32, Math.max(span, 300)); textSize(size); textStyle(NORMAL);
  for (let n = 1; n <= list.length; n++) {
    const goal = textWidth(list.join(gap)) / n, rows = []; let row = '';
    for (const item of list) { const next = row ? row + gap + item : item; if (row && (textWidth(next) > room || (rows.length < n - 1 && textWidth(next) > goal * 1.12))) { rows.push(row); row = item; } else row = next; }
    rows.push(row); if (rows.length <= n && rows.every((r) => textWidth(r) <= room)) { hint = { rows, size, lead: Math.round(size * 1.6) }; return; }
  }
  hint = { rows: list, size, lead: Math.round(size * 1.6) };
}

const RATIO = 0.637;                                       // a real cassette is 100.4 x 63.8 mm
function layoutCassette() {
  const turned = height > width * 1.1, low = !turned && height < 520, gap = low ? 8 : 24; setHint(low, Math.min(turned ? width * 0.8 : width * 0.72, 820));
  const stick = turned ? 0.078 : low ? 0.052 : 0.036;       // how far the red button stands out: further where it is pressed with a thumb
  const fit = (below) => Math.max(200, Math.min((turned ? (height - below) * 0.88 : width * 0.72) / (1 + stick), (turned ? width * 0.76 : (height - below) * (low ? 0.9 : 0.8)) / RATIO, 820));
  let w = fit(hint.rows.length * hint.lead + gap); setHint(low, turned ? w * RATIO : w); w = fit(hint.rows.length * hint.lead + gap);      // the words are set to the width of the cassette
  const below = hint.rows.length * hint.lead + gap, h = w * RATIO, sh = turned ? w : h;
  depth = Math.max(3, w * 0.008);
  const out = w * stick / 2, cx = width / 2 - (turned ? 0 : out), cy = (height - below) / 2 - (turned ? out : 0);      // leave room for the button on its side
  body = { w, h, cx, cy, turned, low, bottom: cy + sh / 2 + (turned ? out * 2 : 0), lx: turned ? 1 : 0, ly: turned ? 0 : 1 };       // lx, ly: which way is down

  const path = (f) => { const p = new Path2D(); f(p); return p; }, disc = (x, y, d) => ({ cx: x, cy: y, d, path: path((p) => p.arc(x, y, d / 2, 0, Math.PI * 2)) });
  const box = (x, y, bw, bh, r = 0) => ({ x, y, w: bw, h: bh, path: path((p) => p.roundRect(x, y, bw, bh, r)) });
  const sx = w * 0.075, sw2 = w * 0.85, top = h * 0.088, head = h * 0.172, band = h * 0.112, r = w * 0.016, end = top + head + band * 4;
  L = {};
  body.path = path((p) => p.roundRect(0, 0, w, h, w * 0.03)); body.sticker = path((p) => p.roundRect(sx, top, sw2, end - top, r));

  /* the sticker: a strip of paper to write on, then four stripes */
  L.label = box(sx, top, sw2, head, [r, r, 0, 0]);
  for (let i = 0; i < 4; i++) L['stripe' + (i + 1)] = box(sx, top + head + band * i, sw2, band, i === 3 ? [0, 0, r, r] : 0);

  /* the middle: two hubs, with the tape showing between them */
  const my = top + head + band * 2, ph = h * 0.272; L.window = box(w * 0.205, my - ph / 2, w * 0.59, ph, ph / 2);
  L.spoolL = disc(w * 0.29, my, w * 0.126); L.spoolR = disc(w * 0.71, my, w * 0.126);
  body.glass = box(w * 0.378, my - ph * 0.29, w * 0.244, ph * 0.58, w * 0.008);

  /* the shell around the sticker, the raised foot and its holes, and the screws */
  const fy = h * 0.782, t = w * 0.175, b = w * 0.142, q = w * 0.01;
  L.indent = { x: b, y: fy, w: w - b * 2, h: h - fy, path: path((p) => { p.moveTo(b, h); p.lineTo(t - q * 0.3, fy + q); p.quadraticCurveTo(t, fy, t + q, fy); p.lineTo(w - t - q, fy); p.quadraticCurveTo(w - t, fy, w - t + q * 0.3, fy + q); p.lineTo(w - b, h); p.closePath(); }) };
  L.rimTop = box(0, 0, w, top); L.rimLeft = box(0, top, sx, end - top); L.rimRight = box(w - sx, top, sx, end - top); L.rimBottom = box(0, end, w, h - end);
  const panel = { rimTop: [0.19, 0.016, 0.62, 0.056], rimLeft: [0.011, 0.268, 0.05, 0.41], rimRight: [0.939, 0.268, 0.05, 0.41], rimBottom: [0.185, 0.712, 0.63, 0.056] };
  for (const z in panel) { const [px, py, pw, phh] = panel[z]; L[z].lit = box(w * px, h * py, w * pw, h * phh, w * 0.008).path; }      // the whole shell answers a finger; the panel is what moves
  L.holeL = disc(w * 0.262, h * 0.893, w * 0.064); L.holeR = disc(w * 0.738, h * 0.893, w * 0.064);
  body.solid = path((p) => { p.rect(0, 0, w, h); for (const o of [L.holeL, L.holeR]) { p.moveTo(o.cx + o.d / 2, o.cy); p.arc(o.cx, o.cy, o.d / 2, 0, Math.PI * 2); } for (const x of [0.378, 0.622]) p.rect(w * x - w * 0.013, h * 0.925 - w * 0.013, w * 0.026, w * 0.026); });
  const c = w * 0.0375, d = w * 0.043; L.screwTL = disc(c, c, d); L.screwTR = disc(w - c, c, d); L.screwBL = disc(c, h - c, d); L.screwBR = disc(w - c, h - c, d);

  /* the red button on the side starts and stops the beat */
  L.autoBtn = { x: w - w * 0.03, y: h * 0.17, w: w * (0.03 + stick), h: h * (turned ? 0.3 : 0.21), stick: w * stick };
  mould();
}

/* from the screen to the cassette's own coordinates */
function inward(x, y) { const dx = x - body.cx, dy = y - body.cy; return body.turned ? [dy + body.w / 2, -dx + body.h / 2] : [dx + body.w / 2, dy + body.h / 2]; }

const probe = document.createElement('canvas').getContext('2d');
function hitZone(x, y, finger) {
  const [u, v] = inward(x, y), a = L.autoBtn, e = finger ? 24 : 4;
  if (u > body.w - (finger ? 4 : 0) && u < a.x + a.w + e && v > a.y - e / 2 && v < a.y + a.h + e / 2) return 'autoBtn';
  for (const z of HIT_ORDER) {
    const b = L[z]; if (b.d) { if (Math.hypot(u - b.cx, v - b.cy) < b.d / 2 + (finger ? Math.max(4, 21 - b.d / 2) : 2)) return z; continue; }       // small parts get a fingertip of room
    if (probe.isPointInPath(b.path, u, v) && probe.isPointInPath(body.path, u, v)) return z;
  }
  return null;
}

/* ================================ moulding ================================
   Everything that never moves is drawn once into two layers: the shell with
   its sticker, and the parts that sit on top. */
let shell = null, parts = null;
function layer(f) {
  const k = pixelDensity(), m = 40, c = document.createElement('canvas'); c.width = Math.ceil((body.w + m * 2) * k); c.height = Math.ceil((body.h + m * 2) * k);
  const g = c.getContext('2d'); g.scale(k, k); g.translate(m, m); f(g); return { draw: (ctx) => ctx.drawImage(c, -m, -m, c.width / k, c.height / k) };
}
let speck = null;
function grain(g) {                                        // the fine texture of moulded plastic
  if (!speck) { speck = document.createElement('canvas'); speck.width = speck.height = 160; const s = speck.getContext('2d'), d = s.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 13; } s.putImageData(d, 0, 0); }
  return g.createPattern(speck, 'repeat');
}
/* a lit edge and a shaded one, following the light wherever the cassette is turned */
function edge(g, path, light, dark, n = 1.5) {
  const { lx, ly } = body; g.save(); g.clip(path); g.lineWidth = n * 2;
  g.save(); g.translate(lx * n * 0.5, ly * n * 0.5); g.strokeStyle = `rgba(255,255,255,${light})`; g.stroke(path); g.restore();
  g.save(); g.translate(-lx * n * 0.9, -ly * n * 0.9); g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(0,0,0,${dark})`; g.lineWidth = n; g.stroke(path); g.restore(); g.restore();
}
function shade(g, stops) { const { w, h, lx, ly } = body, s = g.createLinearGradient(0, 0, w * lx, h * ly); stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)); return s; }
function sunk(g, path, n, a = 0.6) {                       // the shadow inside a hole
  const { lx, ly, w, h } = body, big = new Path2D(); big.rect(-w, -h, w * 3, h * 3); big.addPath(path, new DOMMatrix().translate(lx * n, ly * n)); g.save(); g.clip(path); g.fillStyle = `rgba(0,0,0,${a})`; g.fill(big, 'evenodd'); g.restore();
}

function mould() {
  const { w, h, lx, ly } = body, u = w / 1000;
  shell = layer((g) => {
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30 * pixelDensity(); g.shadowOffsetY = 12 * pixelDensity() * ly; g.shadowOffsetX = 12 * pixelDensity() * lx; g.fillStyle = '#1b1a19'; g.translate(lx * depth, ly * depth); g.fill(body.path); g.restore();
    g.fillStyle = shade(g, ['#4b4947', '#3d3b3a', '#343231']); g.fill(body.path); g.fillStyle = grain(g); g.fill(body.path); edge(g, body.path, 0.3, 0.4, 1.6 * Math.max(1, u));

    for (const z of ['rimTop', 'rimLeft', 'rimRight', 'rimBottom']) { const p = L[z].lit; g.fillStyle = 'rgba(255,255,255,.035)'; g.fill(p); edge(g, p, 0.16, 0.34, Math.max(0.8, 1.1 * u)); }
    /* grips moulded into each side */
    for (const x of [w * 0.016, w - w * 0.056]) for (let i = 0; i < 11; i++) { const y = h * 0.29 + i * h * 0.034; g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.roundRect(x, y, w * 0.04, h * 0.013, h * 0.006); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + w * 0.003, y + h * 0.013, w * 0.034, Math.max(0.7, u)); }
    /* the two tabs along the top that stop a tape being recorded over */
    for (const x of [w * 0.115, w * 0.835]) { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.roundRect(x, 0, w * 0.05, h * 0.026, [0, 0, w * 0.004, w * 0.004]); g.fill(); }

    /* the sticker */
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4 * pixelDensity(); g.fillStyle = PADS.label.col; g.fill(body.sticker); g.restore();
    for (const z of ['label', 'stripe1', 'stripe2', 'stripe3', 'stripe4']) { g.fillStyle = PADS[z].col; g.fill(L[z].path); }
    const b = L.label; g.strokeStyle = 'rgba(70,90,130,.34)'; g.lineWidth = Math.max(0.8, 1.3 * u); for (const f of [0.36, 0.66]) { g.beginPath(); g.moveTo(b.x + w * 0.025, b.y + b.h * f); g.lineTo(b.x + b.w - w * 0.025, b.y + b.h * f); g.stroke(); }
    g.fillStyle = grain(g); g.fill(body.sticker); edge(g, body.sticker, 0.35, 0.16, 1);
  });

  parts = layer((g) => {
    /* the raised foot, where the tape meets the player */
    const f = L.indent; g.save(); g.clip(body.path); g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10 * pixelDensity() * Math.max(0.5, u); g.fillStyle = '#403e3c'; g.fill(f.path); g.restore(); g.fillStyle = shade(g, ['#5c5956', '#55524f', '#454240']); g.fill(f.path); g.fillStyle = grain(g); g.fill(f.path); edge(g, f.path, 0.3, 0.4, 1.6 * Math.max(1, u)); g.restore();
    for (const x of [0.378, 0.622]) { const s = w * 0.026, p = new Path2D(); p.roundRect(w * x - s / 2, h * 0.925 - s / 2, s, s, s * 0.2); g.fillStyle = '#151413'; g.fill(p); sunk(g, p, 3 * u, 0.7); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.stroke(p); }
    screw(g, w * 0.5, h * 0.868, w * 0.036, 0.5);
    for (const z of ['holeL', 'holeR']) { const o = L[z]; g.fillStyle = BG; g.fill(o.path); sunk(g, o.path, o.d * 0.14, 0.75); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = Math.max(1, 2 * u); g.stroke(o.path); }
    [['screwTL', 0.4], ['screwTR', 1.2], ['screwBL', 0.1], ['screwBR', 0.85]].forEach(([z, a]) => screw(g, L[z].cx, L[z].cy, L[z].d, a));
  });
}

function screw(g, x, y, d, a) {                            // a small cross-head screw at the bottom of its well
  const { lx, ly } = body, p = new Path2D(), q = new Path2D(); p.arc(x, y, d / 2, 0, Math.PI * 2); q.arc(x, y, d * 0.39, 0, Math.PI * 2); g.fillStyle = '#1a1918'; g.fill(p); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.stroke(p);
  const s = g.createLinearGradient(x - d * 0.4 * lx, y - d * 0.4 * ly, x + d * 0.4 * lx, y + d * 0.4 * ly); s.addColorStop(0, '#d3cfc8'); s.addColorStop(1, '#7c7873'); g.fillStyle = s; g.fill(q);
  g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#2b2927'; g.lineWidth = d * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-d * 0.22, 0); g.lineTo(d * 0.22, 0); g.moveTo(0, -d * 0.22); g.lineTo(0, d * 0.22); g.stroke(); g.restore();
}

/* ================================ drawing ================================ */
function draw() {
  const dt = Math.min(deltaTime / 1000, 0.05);
  background(BG);
  catchBeats();

  for (const z in PADS) {
    const down = held(z) || (z === 'autoBtn' && isAutoplaying);
    press[z] = approach(press[z], down ? 1 : flash[z] > 0.55 ? 1 : 0, down ? 60 : 18, dt);      // straight down, easy back up
    flash[z] = approach(flash[z], held(z) ? 0.35 : 0, 9, dt);
  }
  bump = approach(bump, 0, 12, dt); wound = approach(wound, tape, 3, dt); turnSpools(dt); listen(dt);
  cursor(hoverZone ? 'pointer' : 'default');

  const g = drawingContext; g.save();
  g.translate(body.cx, body.cy); g.scale(1 + bump * 0.006, 1 + bump * 0.006); if (body.turned) g.rotate(Math.PI / 2); g.translate(-body.w / 2, -body.h / 2);
  drawCassette(g); g.restore();
  drawHint();
}

function drawCassette(g) {
  drawPlay(g);
  shell.draw(g);
  ['rimTop', 'rimLeft', 'rimRight', 'rimBottom'].forEach((z) => sink(g, z, 0.4));
  ['label', 'stripe1', 'stripe2', 'stripe3', 'stripe4'].forEach((z) => sink(g, z, 0.6)); drawInk(g);
  drawWindow(g);
  parts.draw(g); g.save(); g.clip(body.path); g.clip(body.solid, 'evenodd'); sink(g, 'indent', 0.3); g.restore();
  ['screwTL', 'screwTR', 'screwBL', 'screwBR', 'holeL', 'holeR'].forEach((z) => sink(g, z, 0.8));
}

/* a pad being pressed: it sinks into its own shadow and lights up */
function sink(g, z, bright) {
  const k = press[z], lit = flash[z] * bright + (hoverZone === z && !held(z) ? 0.08 : 0), p = L[z].lit || L[z].path;
  if (lit > 0.004) { g.fillStyle = `rgba(255,255,255,${lit})`; g.fill(p); } if (k > 0.02) sunk(g, p, depth * k, 0.45 * k);
}

/* whatever is sounding is written on the label in ink */
function drawInk(g) {
  const b = L.label, n = wave.length, m = body.w * 0.03, x1 = b.x + m, x2 = b.x + b.w - m, mid = b.y + b.h * 0.51, amp = b.h * 0.4;
  g.strokeStyle = '#1f2a52'; g.lineWidth = Math.max(1.6, body.w * 0.0034); g.lineJoin = g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x1 + (x2 - x1) * t, y = mid - constrain(wave[i], -1, 1) * amp * Math.sin(t * Math.PI); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
}

function drawWindow(g) {
  const b = L.window, { w, glass } = body, l = L.spoolL, r = L.spoolR, pack = (k) => Math.sqrt(0.0081 + (0.0484 - 0.0081) * k) * w;      // the tape keeps its length as it moves across
  g.fillStyle = '#23211f'; g.fill(b.path); sink(g, 'window', 0.22); sunk(g, b.path, depth * (0.7 + press.window * 0.7), 0.5); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = Math.max(1, w * 0.0016); g.stroke(b.path);

  /* through the clear pane: both packs of tape */
  g.save(); g.clip(glass.path); g.fillStyle = '#ded6c6'; g.fill(glass.path);
  for (const [o, k] of [[l, 1 - wound], [r, wound]]) {
    const R = pack(k); g.fillStyle = '#4a2c1f'; g.beginPath(); g.arc(o.cx, o.cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,214,180,.11)'; g.lineWidth = Math.max(0.6, w * 0.001); for (let q = R - w * 0.006; q > w * 0.07; q -= w * 0.011) { g.beginPath(); g.arc(o.cx, o.cy, q, 0, Math.PI * 2); g.stroke(); }
  }
  g.restore();
  /* the gauge printed on the pane fills with the sound */
  const n = 9, x0 = glass.x + glass.w * 0.12, dx = glass.w * 0.76 / (n - 1); for (let i = 0; i < n; i++) { const tall = i % 4 === 0 ? 0.26 : 0.16; g.fillStyle = level * n > i + 0.4 ? '#ff5a48' : 'rgba(255,255,255,.6)'; g.fillRect(x0 + dx * i - w * 0.001, glass.y + glass.h * (1 - tall), Math.max(1.4, w * 0.0026), glass.h * tall); }
  g.save(); g.clip(glass.path); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(glass.x + glass.w * 0.1, glass.y); g.lineTo(glass.x + glass.w * 0.34, glass.y); g.lineTo(glass.x + glass.w * 0.2, glass.y + glass.h); g.lineTo(glass.x - glass.w * 0.04, glass.y + glass.h); g.fill(); g.restore();
  sunk(g, glass.path, depth * 0.5, 0.45); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = Math.max(1, w * 0.002); g.stroke(glass.path);
  drawHub(g, 'spoolL', angleL); drawHub(g, 'spoolR', angleR);
}

/* a hub: a white ring with six teeth pointing in, and daylight through the middle */
function drawHub(g, z, angle) {
  const o = L[z], R = o.d / 2, k = press[z], hot = hoverZone === z && !held(z);
  g.save(); g.translate(o.cx, o.cy); g.fillStyle = '#0c0b0b'; g.beginPath(); g.arc(0, 0, R * 1.07, 0, Math.PI * 2); g.fill(); g.scale(1 - k * 0.05, 1 - k * 0.05);
  g.fillStyle = k > 0.3 || hot ? '#ffffff' : '#ebe7df'; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.arc(0, 0, R * 0.67, 0, Math.PI * 2, true); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = Math.max(1, R * 0.03); g.beginPath(); g.arc(0, 0, R * 0.85, 0, Math.PI * 2); g.stroke(); g.fillStyle = BG; g.beginPath(); g.arc(0, 0, R * 0.675, 0, Math.PI * 2); g.fill();
  g.rotate(angle); g.fillStyle = k > 0.3 || hot ? '#ffffff' : '#ebe7df'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.roundRect(-R * 0.075, -R * 0.71, R * 0.15, R * 0.3, R * 0.04); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); g.beginPath(); g.arc(0, -R * 0.85, R * 0.045, 0, Math.PI * 2); g.fill(); }          // three marks make the turning easy to see
  g.restore();
}

const clampSize = (v) => Math.max(5, Math.min(11, v));
/* pushed into the side of the shell, and it stays in while the beat plays */
function drawPlay(g) {
  const b = L.autoBtn, { w, lx, ly } = body, lit = flash.autoBtn * 0.3 + (hoverZone === 'autoBtn' ? 0.12 : 0), x = b.x - press.autoBtn * w * 0.009, r = w * 0.01, p = new Path2D();
  g.fillStyle = '#5e1512'; g.beginPath(); g.roundRect(x + lx * depth, b.y + ly * depth, b.w, b.h, r); g.fill();
  p.roundRect(x, b.y, b.w, b.h, r); g.fillStyle = '#d6443c'; g.fill(p); if (lit > 0.004) { g.fillStyle = `rgba(255,255,255,${lit})`; g.fill(p); } edge(g, p, 0.4, 0.2, 1.2);
  const s = clampSize(b.stick * 0.22), from = w + lx * depth, cx = (from + x + b.w) / 2, cy = b.y + b.h / 2; g.fillStyle = '#fff6ea'; g.beginPath();
  g.save(); g.translate(cx, cy); if (body.turned) g.rotate(-Math.PI / 2);      // the arrow always points right
  if (isAutoplaying) g.rect(-s * 0.85, -s * 0.85, s * 1.7, s * 1.7); else { g.moveTo(-s * 0.75, -s); g.lineTo(s, 0); g.lineTo(-s * 0.75, s); g.closePath(); } g.fill(); g.restore();
}

function drawHint() {
  const top = body.bottom + depth + (body.low ? 6 : 20), y = Math.min(top, height - hint.rows.length * hint.lead - 4) + hint.lead / 2;
  textAlign(CENTER, CENTER); textSize(hint.size); textStyle(NORMAL); noStroke(); fill(255, 255, 255, 175); hint.rows.forEach((r, i) => text(r, width / 2, y + i * hint.lead));
}

function turnSpools(dt) {
  const own = isAutoplaying ? 4.6 : 0;
  speedL = approach(speedL, held('spoolL') ? 13 : own, held('spoolL') ? 14 : 3.5, dt); speedR = approach(speedR, held('spoolR') ? 13 : own, held('spoolR') ? 14 : 3.5, dt);
  angleL += speedL * dt; angleR += speedR * dt; tape = constrain(tape + (speedL + speedR) * 0.0006 * dt * 10, 0, 1); if (tape >= 1) tape = 0;
  if (!actx) return;
  const now = actx.currentTime, find = (z) => { for (const p of pointers.values()) if (p.zone === z) return { x: constrain(p.x / width, 0, 1), y: constrain(p.y / height, 0, 1) }; return lastPointer; };
  if (held('spoolL')) { const p = find('spoolL'); saxVoice.osc.frequency.setTargetAtTime(lerp(750, 150, p.y), now, 0.03); }
  if (held('spoolR')) { const p = find('spoolR'); knobVoice.osc.frequency.setTargetAtTime(lerp(200, 1100, p.x), now, 0.03); knobVoice.gain.gain.setTargetAtTime(lerp(0.35, 0.05, p.y), now, 0.03); }
}

/* ================================ sound ================================ */
let actx = null, out = null, ear = null, noiseBuffer = null, saxVoice = null, knobVoice = null, audioStarted = false;
const wave = new Float32Array(96), heard = new Float32Array(1024), voices = {};

function startAudio() {
  if (actx) { if (actx.state !== 'running') actx.resume(); return; }
  actx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); actx.resume();

  /* everything meets here, so ten pads at once stay clean instead of crackling */
  out = actx.createGain(); out.gain.value = 0.85;
  const squeeze = actx.createDynamicsCompressor(); squeeze.threshold.value = -14; squeeze.ratio.value = 5; squeeze.attack.value = 0.003; squeeze.release.value = 0.16;
  ear = actx.createAnalyser(); ear.fftSize = 1024; out.connect(squeeze); squeeze.connect(ear); ear.connect(actx.destination);

  noiseBuffer = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
  const n = noiseBuffer.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

  const drone = (type, freq, cut) => {
    const osc = actx.createOscillator(), gain = actx.createGain(); osc.type = type; osc.frequency.value = freq; gain.gain.value = 0;
    if (cut) { const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; osc.connect(f); f.connect(gain); } else osc.connect(gain);
    gain.connect(out); osc.start(); return { osc, gain };
  };
  saxVoice = drone('sawtooth', 300, 1100); knobVoice = drone('triangle', 440);
  audioStarted = true;
}

function listen(dt) {
  if (ear) ear.getFloatTimeDomainData(heard);
  let start = 0; for (let i = 1; i < 500; i++) if (heard[i - 1] < 0 && heard[i] >= 0) { start = i; break; }      // begin on a rising edge, so the line holds still
  let peak = 0; for (let i = 0; i < wave.length; i++) { const v = heard[start + i * 5] || 0; wave[i] = approach(wave[i], v / Math.max(0.22, reach), 34, dt); peak = Math.max(peak, Math.abs(v)); }
  reach = approach(reach, peak, 8, dt);
  level = approach(level, Math.min(1, peak * 1.8), peak * 1.8 > level ? 40 : 7, dt);
}

const when = (t) => t === undefined ? actx.currentTime : t;

/* one burst of sound: a source, an optional filter, and a level that falls away */
function burst({ type, from, to, slide, noise, filter, q, vol, attack = 0.002, len }, t) {
  const now = when(t), gain = actx.createGain(); let src;
  if (noise) { src = actx.createBufferSource(); src.buffer = noiseBuffer; } else { src = actx.createOscillator(); src.type = type; src.frequency.setValueAtTime(from, now); if (to) src.frequency.exponentialRampToValueAtTime(to, now + slide); }
  gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(vol, now + attack); gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
  if (filter) { const f = actx.createBiquadFilter(); f.type = filter[0]; f.frequency.setValueAtTime(filter[1], now); if (q) f.Q.value = q; for (let i = 2; i < filter.length; i += 2) f.frequency.exponentialRampToValueAtTime(filter[i], now + filter[i + 1]); src.connect(f); f.connect(gain); } else src.connect(gain);
  gain.connect(out); src.start(now); src.stop(now + len + 0.03);
}

const playKick    = (t) => burst({ type: 'sine', from: 140, to: 32, slide: 0.14, vol: 0.7, len: 0.24 }, t);
const playSnare   = (t) => { burst({ type: 'triangle', from: 210, to: 95, slide: 0.1, vol: 0.35, len: 0.12 }, t); burst({ noise: true, filter: ['bandpass', 1800], q: 0.8, vol: 0.28, len: 0.18 }, t); };
const playHiHat   = (t) => burst({ noise: true, filter: ['highpass', 6500], vol: 0.18, len: 0.055 }, t);
const playTom     = (f, t) => burst({ type: 'triangle', from: f, to: f * 0.45, slide: 0.18, vol: 0.55, len: 0.24 }, t);
const playBeep    = (f, t) => burst({ type: 'sine', from: f, vol: 0.2, len: 0.11 }, t);
const playZap     = (a, b, t) => burst({ type: 'sawtooth', from: a, to: b, slide: 0.2, filter: ['lowpass', 1800], vol: 0.22, len: 0.22 }, t);
const playScratch = (t) => burst({ noise: true, filter: ['bandpass', 700, 1600, 0.08, 500, 0.16], q: 2.5, vol: 0.25, len: 0.18 }, t);
const playNote    = (f, len, t) => burst({ type: 'sine', from: f, vol: 0.28, attack: 0.015, len: len + 0.08 }, t);
const playChord   = (fs, len, t) => fs.forEach((f) => burst({ type: 'triangle', from: f, vol: 0.14, attack: 0.06, len }, t));

/* melody pads ring for as long as they are held; a quick tap is still a short pluck */
function noteOn(z, f) {
  const now = actx.currentTime, osc = actx.createOscillator(), gain = actx.createGain(); osc.type = 'sine'; osc.frequency.value = f;
  gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.28, now + 0.015); gain.gain.setTargetAtTime(0.17, now + 0.015, 0.18);
  osc.connect(gain); gain.connect(out); osc.start(now); voices[z] = { osc, gain, born: now };
}
function noteOff(z) {
  const v = voices[z]; if (!v) return; delete voices[z];
  const t = Math.max(actx.currentTime, v.born + 0.12); v.gain.gain.setTargetAtTime(0.0001, t, 0.06); v.osc.stop(t + 0.5);
}
const spoolOn = (z) => { const v = z === 'spoolL' ? saxVoice : knobVoice; v.gain.gain.setTargetAtTime(z === 'spoolL' ? 0.22 : 0.2, actx.currentTime, 0.03); };
const spoolOff = (z) => { const v = z === 'spoolL' ? saxVoice : knobVoice; v.gain.gain.setTargetAtTime(0, actx.currentTime, 0.08); };

/* ================================ the beat ================================
   Sixteen steps, booked a little ahead on the audio clock, so the rhythm
   never wobbles when the drawing is busy. Each pad lights as it sounds. */
let isAutoplaying = false, stepCount = 0, nextStep = 0, clockId = null, booked = [];
const STEP = 0.16;
const BEAT = {
  rimBottom: [0, 6, 10], rimLeft: [4, 12], rimTop: [0, 2, 4, 6, 8, 10, 12, 14], rimRight: [15], indent: [0, 8],
  stripe1: [0], stripe2: [3, 14], stripe3: [6, 11], stripe4: [8]
};

function toggleAutoplay() {
  isAutoplaying = !isAutoplaying; clearInterval(clockId); booked = [];
  if (!isAutoplaying) return;
  stepCount = 0; nextStep = actx.currentTime + 0.06; clockId = setInterval(bookSteps, 25); bookSteps();
}
function bookSteps() {
  if (nextStep < actx.currentTime - 0.3) nextStep = actx.currentTime + 0.05;        // back from a sleeping tab: carry on, do not rush to catch up
  while (nextStep < actx.currentTime + 0.14) {
    for (const z in BEAT) if (BEAT[z].includes(stepCount)) {
      if (PADS[z].note) playNote(PADS[z].note, 0.2, nextStep); else PADS[z].hit(nextStep); booked.push({ z, t: nextStep });
    }
    nextStep += STEP; stepCount = (stepCount + 1) % 16;
  }
}
function catchBeats() { if (actx) booked = booked.filter((b) => { if (b.t > actx.currentTime) return true; flash[b.z] = 1; if (b.z === 'rimBottom') bump = 0.7; return false; }); }
