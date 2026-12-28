/* ------------------------------------------------------------------
   THIRTEEN LIVING SCENES, one per world.

   Each scene is a function returning { draw, press?, lift?, modes? }
     lift(cancel)  cancel is true when the press turned into a scroll
     draw(c, w, h, t, dt, m, f)
       m  pointer: x, y, dx, dy, speed (px/s), still (s), down
       f  focal point of the composition: x, y, r
   ------------------------------------------------------------------ */
(() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const ease = (dt, rate) => 1 - Math.exp(-dt * rate);
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return mix(mix(hash(ix, iy), hash(ix + 1, iy), fx), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy) * 2 - 1;
  };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const glow = (c, x, y, r, rgb, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };

  /* ---------- sound: created on the first gesture that asks for it ---------- */
  const Sound = {
    ctx: null,                                           // no background sound: only projects that are about sound, and soft clicks
    wake() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx && AC) {
        this.ctx = new AC();
        this.out = this.ctx.createGain(); this.out.gain.value = 0.5;
        this.out.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    note(freq, { dur = 0.6, vol = 0.12, type = 'triangle', force = false } = {}) {
      if (!force) return;
      const ctx = this.wake(); if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.05);
    },
    /* quiet cues for finding your way around */
    ui(kind) { (({ tap: [[520, 0]], open: [[392, 0], [587.33, 0.07]], close: [[587.33, 0], [392, 0.07]] })[kind] || []).forEach(([f, at]) => setTimeout(() => this.note(f, { dur: 0.13, vol: 0.045, type: 'sine', force: true }), at * 1000)); }
  };
  const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];

  const S = {};

  /* 01  A projected room. Rush, and the walls panic. Slow down, and they ripple. */
  S['cutting-threshold'] = () => {
    let rush = 0.8, flow = 0;
    return { draw(c, w, h, t, dt, m, f) {
      rush += (clamp(m.speed / 900) - rush) * ease(dt, m.speed / 900 > rush ? 5 : 0.8);
      flow += dt * (0.12 + rush * 1.6);
      const cx = f.x, hy = f.y, lines = 34, step = Math.max(8, w / 130);
      glow(c, cx, hy + f.r * 1.5, f.r * 2.4, '242,150,40', 0.12);
      for (let i = 0; i < lines; i++) {
        const v = i / (lines - 1) - 0.5, hot = hash(i, 3) > 0.72;
        c.beginPath();
        for (let x = -step; x <= w + step; x += step) {
          const wall = 0.42 + Math.min(1.5, Math.abs(x - cx) / (w * 0.5)) * 0.62;
          const chaos = noise(x * 0.006 + flow * 0.7, i * 0.33 - flow * 0.3) * 1.1 + noise(x * 0.021 - flow, i * 0.9) * 0.45 * rush;
          const calm = Math.sin(Math.hypot((x - cx) * 0.011, v * 7) * 2 - t * 1.1) * 0.22;
          const y = hy + (v * 2.1 + mix(calm, chaos * 0.6, clamp(rush * 1.25))) * f.r * wall;
          x < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.strokeStyle = hot ? `rgba(255,184,66,${0.55 + rush * 0.35})` : 'rgba(214,134,30,0.2)';
        c.lineWidth = hot ? 1.5 : 1; c.stroke();
      }
      const fy = hy + f.r * 1.02, s = f.r * 0.1;
      c.fillStyle = 'rgba(242,163,44,0.16)'; c.beginPath(); c.ellipse(cx, fy + s * 3.1, f.r * 0.5, f.r * 0.1, 0, 0, TAU); c.fill();
      c.fillStyle = '#050301';
      disc(c, cx, fy - s * 2.2, s * 0.62); c.fill();
      c.beginPath(); c.roundRect(cx - s * 0.95, fy - s * 1.5, s * 1.9, s * 2.5, [s * 0.75, s * 0.75, s * 0.2, s * 0.2]); c.fill();
      c.fillRect(cx - s * 0.62, fy + s * 0.8, s * 0.54, s * 2.4); c.fillRect(cx + s * 0.08, fy + s * 0.8, s * 0.54, s * 2.4);
      c.strokeStyle = 'rgba(255,184,66,0.5)'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(cx, fy - s * 2.2, s * 0.62, -Math.PI * 0.95, -Math.PI * 0.3); c.stroke();
    } };
  };

  /* 02  The node breathes; the room answers in temperature and light. */
  S['resonant-habitat'] = () => {
    let mode = 0, k = 0, breath = 0;
    return {
      modes: [['Agitated', '18°C draft, 2200K floor glow, 62Hz'], ['Burnout', '22°C breeze, 2700K wash, 88Hz']],
      setMode(i, hush) { mode = i; if (!hush) Sound.note(i ? 88 : 62, { dur: 2.6, vol: 0.4, type: 'sine', force: true }); },
      draw(c, w, h, t, dt, m, f) {
        k += (mode - k) * ease(dt, 1.6);
        breath += dt * mix(1.7, 0.75, k);
        const b = Math.sin(breath) * 0.5 + 0.5, warm = `255,${Math.round(mix(128, 176, k))},${Math.round(mix(34, 86, k))}`;
        glow(c, f.x, h * 1.02, Math.max(w, h) * mix(0.5, 0.8, k), warm, mix(0.34, 0.5, k) * (0.75 + b * 0.25));
        c.lineWidth = 1.2;
        for (let i = 0; i < 46; i++) {                      // the draft
          const sp = mix(240, 46, k) * (0.5 + hash(i, 1)), len = mix(150, 60, k) * (0.4 + hash(i, 5));
          const x = ((hash(i, 2) * (w + 300) + t * sp) % (w + 300)) - 150;
          let y = hash(i, 9) * h + Math.sin(x * 0.006 + i) * 26;
          const d = y - m.y, near = Math.exp(-((x - m.x) ** 2 + d * d) / 16000); y += Math.sign(d || 1) * near * 42;
          c.strokeStyle = `rgba(${Math.round(mix(96, 236, k))},${Math.round(mix(190, 206, k))},${Math.round(mix(232, 168, k))},${0.1 + hash(i, 7) * 0.3})`;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y + Math.sin(x * 0.006 + i + 0.6) * 6); c.stroke();
        }
        for (let i = 0; i < 6; i++) {                       // wave radar
          const p = ((breath * 0.16 + i / 6) % 1);
          c.strokeStyle = `rgba(${mix(120, 255, k) | 0},${mix(205, 214, k) | 0},${mix(240, 160, k) | 0},${(1 - p) * 0.42})`;
          c.beginPath(); c.ellipse(f.x, f.y, f.r * (0.35 + p * 1.9), f.r * (0.35 + p * 1.9), 0, 0, TAU); c.stroke();
        }
        const nw = f.r * 0.52, nh = f.r * 1.3, x = f.x - nw / 2, y = f.y - nh / 2;
        const g = c.createLinearGradient(x, 0, x + nw, 0);
        g.addColorStop(0, '#08090b'); g.addColorStop(0.22, '#4b4f55'); g.addColorStop(0.5, '#1b1d20'); g.addColorStop(1, '#040405');
        c.fillStyle = g; c.beginPath(); c.roundRect(x, y, nw, nh, [nw * 0.16, nw * 0.16, nw * 0.2, nw * 0.2]); c.fill();
        c.fillStyle = '#2b2e33'; c.beginPath(); c.ellipse(f.x, y + nw * 0.09, nw * 0.49, nw * 0.1, 0, 0, TAU); c.fill();
        c.strokeStyle = `rgba(${warm},${0.45 + b * 0.55})`; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 6; i++) {
          const py = y + nh * (0.2 + i * 0.13), big = i === 2, r = nw * (big ? 0.14 : 0.075);
          c.fillStyle = '#050506'; disc(c, f.x, py, r); c.fill();
          c.strokeStyle = i % 2 ? `rgba(${warm},${0.5 + b * 0.5})` : 'rgba(236,240,243,0.8)'; c.lineWidth = big ? 3 : 2; c.stroke();
        }
      }
    };
  };

  /* 03  A mandala that only opens for someone who stops. */
  S['stillness-sound'] = () => {
    let bloom = 0.55, turn = 0, chimed = true;
    const petals = (c, n, r0, r1, wide, a, fill, edge) => {
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const q = a + i / n * TAU, rm = (r0 + r1) / 2;
        c.moveTo(Math.cos(q) * r0, Math.sin(q) * r0);
        c.quadraticCurveTo(Math.cos(q - wide) * rm, Math.sin(q - wide) * rm, Math.cos(q) * r1, Math.sin(q) * r1);
        c.quadraticCurveTo(Math.cos(q + wide) * rm, Math.sin(q + wide) * rm, Math.cos(q) * r0, Math.sin(q) * r0);
      }
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (edge) { c.strokeStyle = edge; c.stroke(); }
    };
    return { draw(c, w, h, t, dt, m, f) {
      const want = clamp((m.still - 0.15) / 1.2);
      bloom += (want - bloom) * ease(dt, want > bloom ? 0.75 : 2.6);
      turn += dt * (0.05 + (1 - bloom) * 0.5);
      if (bloom > 0.93 && !chimed) { chimed = true; [392, 587.33, 783.99].forEach((n, i) => setTimeout(() => Sound.note(n, { dur: 2.4, vol: 0.08, type: 'sine', force: m.live }), i * 170)); }
      if (bloom < 0.5) chimed = false;
      const b = bloom, R = f.r * (0.62 + b * 0.62);
      glow(c, f.x, f.y, R * 2.1, '255,110,30', 0.1 + b * 0.2);
      c.save(); c.translate(f.x, f.y); c.lineWidth = 1.1;
      for (let i = 0; i < 260; i++) {                        // leaf dust, gathers when still
        const a = i * 2.39996 + turn * 0.6, ring = 0.82 + 0.36 * hash(i, 4) * (0.5 + 0.5 * Math.sin(a * 8));
        const loose = (1 - b) * (hash(i, 8) * 2.4 + 0.2), r = R * (ring + loose);
        c.fillStyle = hash(i, 6) > 0.35 ? `rgba(126,140,44,${0.25 + b * 0.6})` : `rgba(240,174,50,${0.3 + b * 0.6})`;
        c.fillRect(Math.cos(a + loose * 1.4) * r, Math.sin(a + loose * 1.4) * r, 2.4, 2.4);
      }
      petals(c, 16, R * 0.5, R * (0.66 + b * 0.36), 0.16, turn, `rgba(112,126,38,${0.5 * b})`, `rgba(190,190,80,${0.25 + b * 0.4})`);
      petals(c, 8, R * 0.34, R * (0.5 + b * 0.42), 0.34 * (0.4 + b * 0.6), -turn, '#f07a1c', '#ffb75a');
      petals(c, 8, R * 0.3, R * (0.42 + b * 0.24), 0.3, -turn + TAU / 16, '#7c1714', '#d8432a');
      petals(c, 16, R * 0.1, R * 0.42, 0.2 + b * 0.1, turn * 1.6, '#ff9a34', '#4d0f0c');
      petals(c, 8, R * 0.04, R * 0.26, 0.5, -turn * 2, '#5a100d', '#ffb75a');
      c.fillStyle = '#ffcf72'; disc(c, 0, 0, R * 0.055); c.fill();
      c.restore();
    } };
  };

  /* 04  A forest you can only see one torch-width at a time. */
  S['leopard-gummalpur'] = () => {
    let forest, lit, key = '', tx, ty, eyes = { x: 0.72, y: 0.5, a: 0, wait: 1 };
    const build = (w, h) => {
      forest = document.createElement('canvas'); lit = document.createElement('canvas');
      forest.width = lit.width = w; forest.height = lit.height = h;
      const c = forest.getContext('2d');
      const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#2c3a22'); sky.addColorStop(0.6, '#5d6a35'); sky.addColorStop(1, '#2d2f17');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);
      for (let layer = 0; layer < 3; layer++) {
        const n = [26, 15, 8][layer];
        for (let i = 0; i < n; i++) {
          const x = (i + hash(i, layer)) / n * w, wd = [7, 17, 36][layer] * (0.6 + hash(i, layer + 4)) * (w / 1300 + 0.35), lean = (hash(i, layer + 8) - 0.5) * 70;
          c.fillStyle = ['#4a5530', '#343a1f', '#1a1c0e'][layer];
          c.beginPath(); c.moveTo(x - wd / 2, h); c.quadraticCurveTo(x - wd * 0.3 + lean * 0.3, h * 0.5, x - wd * 0.3 + lean, 0);
          c.lineTo(x + wd * 0.3 + lean, 0); c.quadraticCurveTo(x + wd * 0.35 + lean * 0.3, h * 0.5, x + wd * 0.7, h); c.fill();
          c.strokeStyle = 'rgba(200,196,120,0.16)'; c.lineWidth = 1.4;
          for (let j = 0; j < 4; j++) { const y = hash(i * 7 + j, layer) * h; c.beginPath(); c.moveTo(x - wd * 0.3, y); c.lineTo(x + wd * 0.2, y + 18); c.stroke(); }
        }
      }
      for (let i = 0; i < w / 2.2; i++) {
        const x = hash(i, 20) * w, l = (0.1 + hash(i, 21) * 0.24) * h, b = (hash(i, 22) - 0.5) * 80;
        c.strokeStyle = ['#8f9440', '#5f6a2b', '#b1a955', '#3c431d'][i % 4]; c.lineWidth = 1 + hash(i, 23) * 2;
        c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + b * 0.2, h - l * 0.6, x + b, h - l); c.stroke();
      }
    };
    return {
      press() { eyes.wait = 0; eyes.a = 0; Sound.note(70, { dur: 1.4, vol: 0.4, type: 'sawtooth' }); },
      draw(c, w, h, t, dt, m, f) {
        if (key !== w + 'x' + h) { key = w + 'x' + h; build(Math.round(w), Math.round(h)); tx = f.x; ty = f.y; }
        tx += (m.x - tx) * ease(dt, 7); ty += (m.y - ty) * ease(dt, 7);
        const r = f.r * 1.15 * (1 + noise(t * 5, 1) * 0.025), o = lit.getContext('2d');
        o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, w, h); o.drawImage(forest, 0, 0);
        o.globalCompositeOperation = 'destination-in';
        const g = o.createRadialGradient(tx, ty, 0, tx, ty, r);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.82)'); g.addColorStop(0.8, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        o.fillStyle = g; o.fillRect(0, 0, w, h);
        c.globalAlpha = 0.07; c.drawImage(forest, 0, 0); c.globalAlpha = 1;
        c.drawImage(lit, 0, 0);
        glow(c, tx, ty, r * 0.9, '250,246,180', 0.16);
        /* eyes: they watch from just outside the beam and slip away when lit */
        const ex = eyes.x * w, ey = eyes.y * h, d = Math.hypot(ex - tx, ey - ty);
        eyes.wait -= dt;
        if (eyes.wait > 0) eyes.a = Math.max(0, eyes.a - dt * 7);
        else if (d < r * 0.62) eyes.wait = 1.1;
        else eyes.a = Math.min(1, eyes.a + dt * 1.3);
        if (eyes.wait > 0 && eyes.a <= 0) {
          const a = Math.random() * TAU; eyes.x = clamp((tx + Math.cos(a) * r * 1.2) / w, 0.08, 0.92); eyes.y = clamp((ty + Math.sin(a) * r * 0.8) / h, 0.2, 0.72);
          if (Math.hypot(eyes.x * w - tx, eyes.y * h - ty) < r * 0.8) eyes.x = tx > w / 2 ? 0.1 : 0.9;
        }
        const blink = Math.sin(t * 0.9) > 0.985 ? 0.1 : 1, s = f.r * 0.075, lx = clamp((tx - ex) / w, -1, 1) * s * 0.35;
        if (eyes.a > 0.01) [-1, 1].forEach((k) => {
          glow(c, ex + k * s * 1.7, ey, s * 3, '216,224,90', eyes.a * 0.3);
          c.fillStyle = `rgba(228,232,120,${eyes.a})`; c.beginPath(); c.ellipse(ex + k * s * 1.7, ey, s, s * 0.62 * blink, k * 0.22, 0, TAU); c.fill();
          c.fillStyle = `rgba(8,8,3,${eyes.a})`; c.beginPath(); c.ellipse(ex + k * s * 1.7 + lx, ey, s * 0.2, s * 0.5 * blink, 0, 0, TAU); c.fill();
        });
      }
    };
  };

  /* 05  Radhe Shyam Bakery is a real 3D tin: see tin.js */

  /* 06  The mark as a machine: half-discs that always agree on a new wave. */
  S['savy-greentech'] = () => {
    let cells = [], key = '';
    const wave = (ox, oy) => cells.forEach((q) => { q.delay = Math.hypot(q.x - ox, q.y - oy) / 900; q.next = q.goal + Math.PI / 2; });
    let idle = 1.5;
    return {
      press(m) { wave(m.x, m.y); Sound.note(330, { dur: 0.5 }); Sound.note(495, { dur: 0.8 }); },
      draw(c, w, h, t, dt, m, f) {
        const s = Math.max(64, Math.min(w, h) / 6.2);
        if (key !== w + 'x' + h) {
          key = w + 'x' + h; cells = [];
          const nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / s) + 1;
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) cells.push({ i, j, x: i * s, y: j * s + s * 0.25, a: i % 2 ? Math.PI : 0, goal: i % 2 ? Math.PI : 0, delay: -1, hot: 0 });
        }
        idle -= dt; if (idle < 0) { idle = 5; wave(f.x, f.y); }
        for (const q of cells) {
          const near = Math.hypot(m.x - q.x, m.y - q.y) < s * 0.62 && m.speed > 60;
          if (near && !q.hot) { q.goal += Math.PI; q.hot = 1; }
          q.hot = Math.max(0, q.hot - dt * 1.6);
          if (q.delay >= 0) { q.delay -= dt; if (q.delay < 0) q.goal = q.next; }
          q.a += (q.goal - q.a) * ease(dt, 5);
          const focus = Math.exp(-((q.x - f.x) ** 2 + (q.y - f.y) ** 2) / (f.r * f.r * 2.6));
          const lit = clamp(0.1 + focus * 0.95 + q.hot * 0.8);
          c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.globalAlpha = lit;
          c.fillStyle = (q.i + q.j) % 2 ? '#1ddcd8' : '#b4dc0a';
          c.beginPath(); c.arc(0, 0, s * 0.5, Math.PI, TAU); c.fill(); c.restore();
        }
        c.globalAlpha = 1;
      }
    };
  };

  /* 07  Seven tiles, one square. Break it and it remembers. */
  S.ricardo = () => {
    const P = [ // a tangram on a 4 x 4 board
      [[0, 0], [4, 0], [2, 2]], [[0, 0], [2, 2], [0, 4]], [[4, 0], [4, 2], [3, 1]], [[3, 1], [4, 2], [3, 3], [2, 2]],
      [[2, 2], [3, 3], [1, 3]], [[0, 4], [1, 3], [3, 3], [2, 4]], [[4, 2], [4, 4], [2, 4]]
    ].map((pts, i) => {
      const gx = pts.reduce((a, p) => a + p[0], 0) / pts.length, gy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      return { pts: pts.map((p) => [p[0] - gx, p[1] - gy]), gx: gx - 2, gy: gy - 2, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, fill: ['#8f7b68', '#5d5b57', '#a8927c', '#6f6d68', '#8a8780', '#b09a84', '#75644f'][i] };
    });
    let loose = 0, born = false;
    const burst = (x, y, power) => { loose = 0.9; P.forEach((p) => { const dx = p.gx - x + (Math.random() - 0.5), dy = p.gy - y + (Math.random() - 0.5), d = Math.hypot(dx, dy) || 1; p.vx += dx / d * power * (0.6 + Math.random()); p.vy += dy / d * power * (0.6 + Math.random()); p.va += (Math.random() - 0.5) * power * 1.4; }); };
    let F = { x: 0, y: 0, u: 1 };
    return {
      press(m) { burst((m.x - F.x) / F.u, (m.y - F.y) / F.u, 9); Sound.note(220, { dur: 0.15, type: 'square', vol: 0.1 }); },
      draw(c, w, h, t, dt, m, f) {
        F = { x: f.x, y: f.y, u: f.r * 0.42 };
        if (!born) { born = true; burst(0, 0, 7); }
        const d = Math.min(dt, 0.03); loose = Math.max(0, loose - d);
        c.save(); c.translate(f.x, f.y);
        c.fillStyle = '#f7941d'; c.save(); c.rotate(-0.5 + Math.sin(t * 0.3) * 0.12); c.beginPath(); c.ellipse(0, 0, f.r * 1.5, f.r * 1.12, 0, 0, TAU); c.fill(); c.restore();
        c.rotate(-0.1);
        const b = F.u * 2.12; c.fillStyle = '#4a2c1a'; c.fillRect(-b - 7, -b - 7, b * 2 + 14, b * 2 + 14); c.fillStyle = '#2b1a10'; c.fillRect(-b, -b, b * 2, b * 2);
        const px = (m.x - f.x) / F.u, py = (m.y - f.y) / F.u;
        P.forEach((p) => {
          const k = loose ? 0 : 34, rx = p.gx + p.x - px, ry = p.gy + p.y - py, rr = rx * rx + ry * ry, push = m.speed > 20 && rr < 1.4 ? 16 * (1.4 - rr) : 0;
          p.vx += (-p.x * k - p.vx * (loose ? 1.5 : 7) + rx * push) * d; p.vy += (-p.y * k - p.vy * (loose ? 1.5 : 7) + ry * push) * d; p.va += (-p.a * k - p.va * (loose ? 0.8 : 7)) * d;
          p.x += p.vx * d; p.y += p.vy * d; p.a += p.va * d;
          const lift = clamp(Math.hypot(p.x, p.y) * 1.5), trace = () => { c.beginPath(); p.pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] * F.u, q[1] * F.u)); c.closePath(); };
          c.save(); c.translate((p.gx + p.x) * F.u, (p.gy + p.y) * F.u); c.rotate(p.a);
          c.save(); c.translate(6 + lift * 10, 8 + lift * 16); c.fillStyle = `rgba(40,18,4,${0.32 - lift * 0.16})`; trace(); c.fill(); c.restore();
          trace(); c.fillStyle = p.fill; c.fill(); c.strokeStyle = 'rgba(255,246,228,0.5)'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
          c.restore();
        });
        c.restore();
      }
    };
  };

  /* 08  TuneWeaver V4's loom, strung with the main theme of Electric Sunrise by Plini. Click to hear it, or drag across
         the strings to weave a tune of your own. Leave your tune alone for a while and the loom weaves the theme back in. */
  S['tune-weaver'] = () => {
    /* the theme, read from a tab of the song: a quarter note a column at 140 BPM, and -1 is a rest. The guitars are tuned
       down a half step, so it sounds in A flat: E flat, A flat, C, rest, B flat, E flat, F, rest, then E flat, A flat, B flat, rest, B flat, E flat, G, rest */
    const THEME = [8, 4, 6, -1, 5, 1, 2, -1, 8, 4, 5, -1, 5, 1, 3, -1], BEAT = 60 / 140;
    const NOTES = [277.18, 311.13, 349.23, 392, 415.3, 466.16, 523.25, 554.37, 622.25, 698.46];   // the strings, bottom up: A flat major, D flat to F
    const N = THEME.length, ROWS = NOTES.length, tune = THEME.slice(), lit = new Array(N).fill(0), timers = [];
    const calm = document.documentElement.classList.contains('calm');                        // reduced motion: the loom stands still
    const RED = '#c9332b', CREAM = '#ffe9cf', BLACK = '#120e0c', GOLD = '#ffb72e', swing = new Array(ROWS + 2).fill(0), phase = swing.map((_, i) => i);
    let pos = 0, last = -1, on = false, G = null, prev = -1, py = null, cloth = null, ride = null, hold = null, mine = false, idle = 0, mend = false;
    const near = (y) => G && y > G.y - 60 && y < G.y + G.h + 60;
    const hush = () => timers.splice(0).forEach(clearTimeout);
    const set = (m) => {
      const i = clamp(Math.floor((m.x - G.x) / G.cw), 0, N - 1), v = clamp(Math.round((G.y + G.h - m.y) / G.rh - 0.5), 0, ROWS - 1);
      if (!near(m.y)) { prev = -1; return; }
      const from = prev < 0 ? i : prev, a = tune[from]; // fill skipped columns on fast strokes
      for (let k = Math.min(from, i); k <= Math.max(from, i); k++) tune[k] = from === i ? v : Math.round(mix(a, v, (k - from) / (i - from)));
      prev = i; on = true; mine = true; mend = false; hush();
    };
    const starts = (i) => tune[i] >= 0 && (!i || tune[i] !== tune[i - 1]);                    // a note begins here
    const lasts = (i) => { let n = 1; while (i + n < N && tune[i + n] === tune[i]) n++; return n; };
    const sing = (i, force) => Sound.note(NOTES[tune[i]], { dur: Math.min(2.4, lasts(i) * BEAT + 0.16), vol: 0.16, force });
    const recite = () => {                                 // with reduced motion, one pass played on a clock instead of by the shuttle
      hush(); tune.forEach((v, i) => { if (starts(i)) timers.push(setTimeout(() => sing(i, true), i * BEAT * 1000)); });
      timers.push(setTimeout(() => { on = false; }, N * BEAT * 1000));
    };
    const ahead = (i) => { for (let k = 0; k < N; k++) { const v = tune[(i + k) % N]; if (v >= 0) return v; } return -1; };
    const twill = (c, k) => {                            // the saxophone's cloth
      const q = document.createElement('canvas'); q.width = q.height = k * 4; const x = q.getContext('2d');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 4 < 2 ? CREAM : BLACK; x.fillRect(i * k, j * k, k, k); }
      return c.createPattern(q, 'repeat');
    };
    return {
      press(m) { if (!near(m.y)) return; Sound.wake(); hold = { x: m.x, y: m.y, drew: false }; prev = -1; idle = 0; },
      lift(cancel) {
        if (hold && !cancel) {
          if (!hold.drew) { on = !on; pos = 0; last = -1; if (on && calm) recite(); else hush(); }   // a click plays from the top, the next one hushes it
          else if (calm) { on = true; recite(); }       // with reduced motion, a new tune plays once when the stroke ends
        }
        hold = null; prev = -1;
      },
      stop() { hush(); },
      draw(c, w, h, t, dt, m, f) {
        const top = f.floor ? 92 : h * 0.1, end = f.floor ? Math.max(top + 120, f.floor - 34) : h * 0.9, side = Math.max(14, w * 0.035);
        G = { x: side, y: top, h: end - top, cw: (w - side * 2) / N, rh: (end - top) / ROWS };
        if (m.down && hold) {                            // a press that travels becomes a stroke, from where the press began
          if (!hold.drew && Math.hypot(m.x - hold.x, m.y - hold.y) > 10) { hold.drew = true; set(hold); }
          if (hold.drew) set(m);
        } else prev = -1;
        idle = mine && m.ghost ? idle + dt : 0;
        if (idle > 16) { mine = false; mend = true; idle = 0; }   // the shuttle weaves the theme back in, a column at a time
        const now = Math.floor(pos = (pos + dt / BEAT) % N), yOf = (v) => G.y + G.h - (v + 0.5) * G.rh;
        if (now !== last) {
          last = now;
          if (mend) { tune[now] = THEME[now]; mend = tune.some((v, k) => v !== THEME[k]); }
          if (tune[now] >= 0) { lit[now] = 1; swing[tune[now] + 1] = Math.min(G.rh * 0.3, 8); if (starts(now)) sing(now, on && m.live && !calm); }
        }
        c.fillStyle = RED; c.fillRect(0, 0, w, h);
        /* strings, edge to edge. They swing when a note lands or a hand brushes past, and stay silent */
        for (let i = 0; i < ROWS + 2; i++) {
          const y = yOf(i - 1); if (py !== null && !m.down && (py - y) * (m.y - y) < 0) swing[i] = Math.max(swing[i], Math.min(G.rh * 0.26, 2 + m.speed * 0.008));
          swing[i] *= Math.exp(-dt * 3.2); phase[i] += dt * 42; c.strokeStyle = CREAM; c.globalAlpha = 0.72; c.lineWidth = G.rh > 24 ? 2 : 1.4; c.beginPath(); c.moveTo(0, y);
          if (swing[i] < 0.15) c.lineTo(w, y); else for (let k = 1; k <= 28; k++) c.lineTo(w * k / 28, y + Math.sin(Math.PI * k / 28) * Math.cos(phase[i]) * swing[i]);
          c.stroke();
        }
        c.globalAlpha = 1; py = m.y;
        /* the tune, as cloth. Neighbours on the same string are one longer piece, and the thread crosses each rest */
        const size = Math.max(3, Math.round(G.rh / 6)); if (!cloth || cloth.size !== size) cloth = { size, fill: twill(c, size) };
        const runs = []; tune.forEach((v, i) => { lit[i] = Math.max(0, lit[i] - dt * 2.4); if (v < 0) return; const r = runs[runs.length - 1]; if (r && r.v === v && r.b === i - 1) { r.b = i; r.lit = Math.max(r.lit, lit[i]); } else runs.push({ v, a: i, b: i, lit: lit[i] }); });
        c.strokeStyle = CREAM; c.lineWidth = Math.max(2, G.rh * 0.08); c.beginPath();
        runs.forEach((r, i) => { const q = runs[i - 1]; if (!q) return; const x0 = G.x + (q.b + 1) * G.cw, x1 = G.x + r.a * G.cw, mx = (x0 + x1) / 2, d = G.cw * 0.3; c.moveTo(x0 - d, yOf(q.v)); c.bezierCurveTo(mx + d, yOf(q.v), mx - d, yOf(r.v), x1 + d, yOf(r.v)); }); c.stroke();
        runs.forEach((r) => {
          const tall = G.rh * (0.74 + r.lit * 0.22), x = G.x + r.a * G.cw + 1.5, y = yOf(r.v) - tall / 2, wide = (r.b - r.a + 1) * G.cw - 3;
          c.beginPath(); c.roundRect(x, y, wide, tall, Math.min(tall, wide) * 0.28); c.fillStyle = cloth.fill; c.fill(); c.strokeStyle = r.lit > 0.05 ? GOLD : BLACK; c.lineWidth = r.lit > 0.05 ? 3 : 2; c.stroke();
        });
        /* the shuttle is the playhead. Through a rest it heads for the next note */
        const aim = tune[now] >= 0 ? tune[now] : ahead(now), x = G.x + pos * G.cw, goal = aim >= 0 ? yOf(aim) : G.y + G.h / 2, k = Math.min(1, G.rh / 30, Math.max(0.5, G.cw / 50)), was = ride === null ? goal : ride; ride = mix(was, goal, ease(dt, 16)); const tilt = clamp((ride - was) / Math.max(1, dt * 60) * 0.12, -0.7, 0.7);
        c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.moveTo(x, G.y - G.rh * 0.5); c.lineTo(x, G.y + G.h + G.rh * 0.5); c.stroke();
        c.save(); c.translate(x, ride); c.rotate(tilt); c.scale(k, k); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-38, 0); c.quadraticCurveTo(0, -23, 38, 0); c.quadraticCurveTo(0, 23, -38, 0); c.fill();
        c.fillStyle = RED; c.beginPath(); c.roundRect(-15, -5, 30, 10, 5); c.fill(); c.fillStyle = '#fff3e4'; for (let i = 0; i < 5; i++) c.fillRect(-11 + i * 4.8, -4, 2.8, 8); c.restore();
      }
    };
  };

  /* 09  The Cassette Groovebox itself: the same cassette, sounds and keys as assets/groovebox/sketch.js */
  const Deck = {                                         // its voices
    noise: null, sax: null, knob: null,
    ready() {
      const a = Sound.wake(); if (!a) return null; if (this.out) return a;
      this.out = a.createGain(); this.out.gain.value = 0.8; this.out.connect(a.destination);
      this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const held = (type, hz, cut) => {
        const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = hz; g.gain.value = 0;
        if (cut) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); f.connect(g); } else o.connect(g);
        g.connect(this.out); o.start(); return { o, g };
      };
      this.sax = held('sawtooth', 300, 1100); this.knob = held('triangle', 440); return a;
    },
    tone(type, from, to, slide, vol, len, attack = 0, cut = 0) {
      const a = this.ready(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(from, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + slide);
      if (attack) { g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + attack); } else g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      if (cut) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); f.connect(g); } else o.connect(g);
      g.connect(this.out); o.start(t); o.stop(t + len + 0.03);
    },
    hiss(type, hz, q, vol, len, sweep) {
      const a = this.ready(); if (!a) return; const t = a.currentTime, n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      n.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(hz, t); if (q) f.Q.value = q;
      if (sweep) { f.frequency.exponentialRampToValueAtTime(1600, t + 0.08); f.frequency.exponentialRampToValueAtTime(500, t + 0.16); }
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); n.connect(f); f.connect(g); g.connect(this.out); n.start(t); n.stop(t + len + 0.02);
    },
    note(hz, len = 0.22) { this.tone('sine', hz, 0, 0, 0.28, len + 0.08, 0.015); },
    beep(hz) { this.tone('sine', hz, 0, 0, 0.2, 0.11); },
    tom(hz) { this.tone('triangle', hz, hz * 0.45, 0.18, 0.55, 0.24); },
    zap(a, b) { this.tone('sawtooth', a, b, 0.2, 0.22, 0.22, 0, 1800); },
    kick() { this.tone('sine', 140, 32, 0.14, 0.7, 0.22); },
    hat() { this.hiss('highpass', 6500, 0, 0.18, 0.055); },
    snare() { this.tone('triangle', 210, 95, 0.1, 0.35, 0.12); this.hiss('bandpass', 1800, 0.8, 0.28, 0.18); },
    set(v, gain, hz) { const a = this.ready(), k = this[v]; if (!a) return; k.g.gain.setTargetAtTime(gain, a.currentTime, gain ? 0.03 : 0.08); if (hz) k.o.frequency.setTargetAtTime(hz, a.currentTime, 0.03); },
    hush() { if (this.out) { this.set('sax', 0); this.set('knob', 0); } }
  };
  const PADS = {                                         // zone: [meter kick, sound]
    stripe1: [0.34, () => Deck.note(261.63)], stripe2: [0.34, () => Deck.note(311.13)], stripe3: [0.34, () => Deck.note(349.23)], stripe4: [0.34, () => Deck.note(392)],
    label: [0.46, () => [261.63, 392, 523.25].forEach((f) => Deck.tone('triangle', f, 0, 0, 0.14, 3, 0.06))],
    rimBottom: [0.5, () => Deck.kick()], rimLeft: [0.42, () => Deck.snare()], rimTop: [0.22, () => Deck.hat()], rimRight: [0.4, () => Deck.tom(150)], indent: [0.4, () => Deck.tom(80)],
    window: [0.3, () => Deck.hiss('bandpass', 700, 2.5, 0.25, 0.18, true)],
    screwTL: [0.25, () => Deck.beep(1200)], screwTR: [0.25, () => Deck.beep(1800)], screwBL: [0.25, () => Deck.beep(800)], screwBR: [0.25, () => Deck.beep(2400)],
    holeL: [0.35, () => Deck.zap(600, 100)], holeR: [0.35, () => Deck.zap(1200, 200)]
  };
  const DECK_KEYS = { 1: 'stripe1', 2: 'stripe2', 3: 'stripe3', 4: 'stripe4', 5: 'label', q: 'spoolL', w: 'spoolR', e: 'window', arrowleft: 'rimLeft', arrowdown: 'rimBottom', arrowup: 'rimTop', arrowright: 'rimRight', ' ': 'indent', t: 'screwTL', y: 'screwTR', u: 'screwBL', i: 'screwBR', o: 'holeL', p: 'holeR', enter: 'autoBtn' };
  const SONG = { 0: ['rimBottom', 'rimTop', 'indent', 'stripe1'], 2: ['rimTop'], 3: ['stripe2'], 4: ['rimLeft', 'rimTop'], 6: ['rimBottom', 'rimTop', 'stripe3'], 8: ['rimTop', 'indent', 'stripe4'], 10: ['rimBottom', 'rimTop'], 11: ['stripe3'], 12: ['rimLeft', 'rimTop'], 14: ['rimTop', 'stripe2'], 15: ['rimRight'] };
  const ROUND = ['spoolL', 'spoolR', 'holeL', 'holeR', 'screwTL', 'screwTR', 'screwBL', 'screwBR'], SQUARE = ['window', 'stripe1', 'stripe2', 'stripe3', 'stripe4', 'label', 'rimTop', 'rimBottom', 'rimLeft', 'rimRight'];
  S.groovebox = () => {
    const lit = {}, keys = new Set();
    let L = null, zone = null, over = null, auto = false, step = 0, clock = 0, pulse = 0, bump = 0, aL = 0, aR = 0, sL = 0, sR = 0, cx = 0, cy = 0;
    const plan = (W) => {                                // every part, as [x, y, width, height] or [x, y, diameter]
      const H = W * 0.637, s = W / 800, sx = W * 0.075, sw = W * 0.85, top = H * 0.088, head = H * 0.172, band = H * 0.112, end = top + head + band * 4, my = top + head + band * 2;
      const box = (x, y, a, b) => [x + a / 2 - W / 2, y + b / 2 - H / 2, a, b], dot = (x, y, d) => [x - W / 2, y - H / 2, d];
      const o = { W, H, s, label: box(sx, top, sw, head), window: box(W * 0.205, my - H * 0.136, W * 0.59, H * 0.272), glass: box(W * 0.378, my - H * 0.079, W * 0.244, H * 0.158), indent: box(W * 0.16, H * 0.782, W * 0.68, H * 0.218),
        rimTop: box(0, 0, W, top), rimBottom: box(0, end, W, H - end), rimLeft: box(0, top, sx, end - top), rimRight: box(W - sx, top, sx, end - top), autoBtn: box(W * 0.97, H * 0.17, W * 0.066, H * 0.21),
        spoolL: dot(W * 0.29, my, W * 0.126), spoolR: dot(W * 0.71, my, W * 0.126), holeL: dot(W * 0.262, H * 0.893, W * 0.064), holeR: dot(W * 0.738, H * 0.893, W * 0.064) };
      [0, 1, 2, 3].forEach((i) => { o['stripe' + (i + 1)] = box(sx, top + head + band * i, sw, band); }); const e = W * 0.0375;
      [['TL', e, e], ['TR', W - e, e], ['BL', e, H - e], ['BR', W - e, H - e]].forEach(([n, x, y]) => { o['screw' + n] = dot(x, y, W * 0.043); });
      return o;
    };
    const hit = (x, y) => {
      if (!L) return null; const p = Math.max(4, 6 * L.s), rect = (n, e = 0) => Math.abs(x - L[n][0]) < (L[n][2] + e) / 2 && Math.abs(y - L[n][1]) < (L[n][3] + e) / 2;
      return ROUND.find((n) => Math.hypot(x - L[n][0], y - L[n][1]) < L[n][2] / 2 + p) || (rect('indent', p) && 'indent') || SQUARE.find((n) => rect(n)) || (rect('autoBtn', p * 3) && 'autoBtn') || null;
    };
    const play = (z, loud) => { lit[z] = 0.13; const p = PADS[z]; if (!p) return; pulse = Math.max(pulse, p[0]); if (loud) p[1](); };
    const down = (z) => {
      if (!z) return; if (z === 'spoolL') Deck.set('sax', 0.25); else if (z === 'spoolR') Deck.set('knob', 0.25);
      else if (z === 'autoBtn') { Deck.ready(); auto = !auto; step = 0; clock = 1; bump = 0.05; } else { bump = 0.03; play(z, true); }
    };
    const up = (z) => { if (z === 'spoolL') Deck.set('sax', 0); if (z === 'spoolR') Deck.set('knob', 0); };
    const shade = (hex, k) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(',')})`;
    return {
      press(m) { zone = hit(m.x - cx, m.y - cy); down(zone); },
      lift() { up(zone); zone = null; },
      stop() { auto = false; keys.clear(); zone = null; Deck.hush(); },
      over: (x, y) => !!hit(x - cx, y - cy),
      key(k, on) { const z = DECK_KEYS[k]; if (!z) return false; if (on) { if (!keys.has(z)) { keys.add(z); down(z); } } else { keys.delete(z); up(z); } return true; },
      get playing() { return auto; },
      draw(c, w, h, t, dt, m, f) {
        const W = Math.min(w * 0.86, f.r * (m.live ? 2.8 : 3.4)); if (!L || L.W !== W) L = plan(W); const { H, s } = L; cx = f.x; cy = f.y;
        const now = m.ghost ? null : hit(m.x - cx, m.y - cy); if (!m.live && now && now !== over) play(now, false); over = now;       // small previews play under the cursor
        const self = auto || (m.ghost && !keys.size && !zone); clock += dt;
        if (self && clock > 0.155) { clock = 0; (SONG[step] || []).forEach((z) => play(z, auto)); bump = Math.max(bump, 0.012); step = (step + 1) % 16; }
        for (const z in lit) lit[z] -= dt; const on = (z) => zone === z || keys.has(z) || lit[z] > 0, held = (z) => zone === z || keys.has(z);
        const fade = Math.exp(-dt * 5); sL *= fade; sR *= fade; if (self) sL = sR = 4.8;
        if (held('spoolL')) { sL = 12; pulse = Math.max(pulse, 0.35); Deck.set('sax', 0.25, mix(750, 150, clamp(m.y / h))); }
        if (held('spoolR')) { sR = 12; pulse = Math.max(pulse, 0.3); Deck.set('knob', mix(0.35, 0.05, clamp(m.y / h)), mix(200, 1100, clamp(m.x / w))); }
        aL += sL * dt; aR += sR * dt; pulse *= Math.exp(-dt * 9); bump *= Math.exp(-dt * 10);
        const rr = (x, y, a, b, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x - a / 2, y - b / 2, a, b, r); c.fill(); };
        const lift = (z, k = 0.22) => { const v = on(z) ? k : over === z ? k * 0.4 : 0; if (v) { c.fillStyle = `rgba(255,255,255,${v})`; return true; } };      // a part answers by lighting up
        const round = (z, col) => { const [x, y, d] = L[z]; c.fillStyle = col; disc(c, x, y, d / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(1, s); c.stroke(); if (lift(z, 0.4)) { disc(c, x, y, d / 2); c.fill(); } };
        const screw = (z) => { round(z, '#1a1918'); const [x, y, d] = L[z]; c.fillStyle = on(z) ? '#f1ede6' : '#a5a19b'; disc(c, x, y, d * 0.38); c.fill(); c.strokeStyle = '#2b2927'; c.lineWidth = d * 0.1; c.beginPath(); c.moveTo(x - d * 0.16, y - d * 0.16); c.lineTo(x + d * 0.16, y + d * 0.16); c.moveTo(x + d * 0.16, y - d * 0.16); c.lineTo(x - d * 0.16, y + d * 0.16); c.stroke(); };
        c.save(); c.translate(cx, cy); c.scale(1 + bump, 1 + bump);
        const [bx, by, bw, bh] = L.autoBtn, sunk = auto || on('autoBtn') ? W * 0.009 : 0; rr(bx - sunk, by + 4 * s, bw, bh, 6 * s, '#5e1512'); rr(bx - sunk, by, bw, bh, 6 * s, over === 'autoBtn' ? '#e2574f' : '#d6443c');
        const ax = W / 2 + W * 0.018 - sunk, q = W * 0.008; c.fillStyle = '#fff6ea'; c.beginPath(); if (auto) c.rect(ax - q * 0.8, by - q * 0.8, q * 1.6, q * 1.6); else { c.moveTo(ax - q * 0.7, by - q); c.lineTo(ax + q, by); c.lineTo(ax - q * 0.7, by + q); } c.fill();
        rr(0, 7 * s, W, H, W * 0.03, '#1b1a19'); const body = c.createLinearGradient(0, -H / 2, 0, H / 2); body.addColorStop(0, '#4b4947'); body.addColorStop(1, '#343231'); rr(0, 0, W, H, W * 0.03, body); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = Math.max(1, s); c.stroke();
        [['rimTop', 0, -H * 0.456, W * 0.62, H * 0.056], ['rimBottom', 0, H * 0.24, W * 0.63, H * 0.056], ['rimLeft', -W * 0.464, -H * 0.027, W * 0.05, H * 0.41], ['rimRight', W * 0.464, -H * 0.027, W * 0.05, H * 0.41]].forEach(([z, x, y, a, b]) => {
          rr(x, y, a, b, 5 * s, 'rgba(0,0,0,.16)'); if (lift(z)) { c.beginPath(); c.roundRect(x - a / 2, y - b / 2, a, b, 5 * s); c.fill(); } if (a < b) for (let i = 0; i < 11; i++) rr(x, y + (i - 5) * H * 0.034, W * 0.04, H * 0.013, 2 * s, 'rgba(0,0,0,.4)');
        });
        c.save(); c.beginPath(); c.roundRect(L.label[0] - L.label[2] / 2, L.label[1] - L.label[3] / 2, W * 0.85, H * 0.62, 12 * s); c.clip();
        [['label', '#e6e0d4'], ['stripe1', '#e78c45'], ['stripe2', '#75b9be'], ['stripe3', '#e3b156'], ['stripe4', '#d6443c']].forEach(([z, col]) => { const [x, y, a, b] = L[z]; c.fillStyle = col; c.fillRect(x - a / 2, y - b / 2, a, b + 1); if (lift(z, 0.34)) c.fillRect(x - a / 2, y - b / 2, a, b); }); c.restore();
        const [lx, ly, la, lb] = L.label; c.strokeStyle = 'rgba(70,90,130,.34)'; c.lineWidth = Math.max(0.8, s); for (const k of [-0.16, 0.18]) { c.beginPath(); c.moveTo(lx - la * 0.47, ly + lb * k); c.lineTo(lx + la * 0.47, ly + lb * k); c.stroke(); }
        c.strokeStyle = '#1f2a52'; c.lineWidth = Math.max(1.5, W * 0.0034); c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(lx + la * 0.94 * (u - 0.5), ly + Math.sin(u * 34 + t * 22) * Math.sin(u * Math.PI) * lb * 0.36 * clamp(pulse / 0.5)); } c.stroke();        // what is sounding, in ink
        const [wx, wy, wa, wb] = L.window; rr(wx, wy, wa, wb, wb / 2, '#23211f'); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = Math.max(1, s); c.stroke(); if (lift('window')) { c.beginPath(); c.roundRect(wx - wa / 2, wy - wb / 2, wa, wb, wb / 2); c.fill(); }
        const [gx, gy, ga, gb] = L.glass; c.save(); c.beginPath(); c.roundRect(gx - ga / 2, gy - gb / 2, ga, gb, 6 * s); c.clip(); c.fillStyle = '#ded6c6'; c.fillRect(gx - ga / 2, gy - gb / 2, ga, gb); c.fillStyle = '#4a2c1f'; disc(c, L.spoolL[0], gy, W * 0.21); c.fill(); disc(c, L.spoolR[0], gy, W * 0.1); c.fill();
        for (let i = 0; i < 9; i++) { const tall = gb * (i % 4 ? 0.16 : 0.26); c.fillStyle = clamp(pulse / 0.5) * 9 > i + 0.4 ? '#ff5a48' : 'rgba(255,255,255,.65)'; c.fillRect(gx + ga * (i - 4) * 0.095, gy + gb / 2 - tall, Math.max(1.4, W * 0.0026), tall); } c.restore();
        [['spoolL', aL], ['spoolR', aR]].forEach(([z, a]) => {
          const [x, y, d] = L[z], r = d / 2; c.save(); c.translate(x, y); c.fillStyle = '#0c0b0b'; disc(c, 0, 0, r * 1.07); c.fill(); c.fillStyle = on(z) || over === z ? '#ffffff' : '#ebe7df'; disc(c, 0, 0, r); c.fill(); c.fillStyle = '#161616'; disc(c, 0, 0, r * 0.67); c.fill();
          c.rotate(a); c.fillStyle = on(z) || over === z ? '#ffffff' : '#ebe7df'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.fillRect(-r * 0.075, -r * 0.71, r * 0.15, r * 0.3); } c.restore();
        });
        const trap = () => { c.beginPath(); c.moveTo(-W * 0.325, H * 0.282); c.lineTo(W * 0.325, H * 0.282); c.lineTo(W * 0.358, H / 2); c.lineTo(-W * 0.358, H / 2); c.closePath(); }; trap(); c.fillStyle = '#55524f'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = Math.max(1, s); c.stroke(); if (lift('indent')) { trap(); c.fill(); }
        for (const x of [-0.122, 0.122]) rr(W * x, H * 0.425, W * 0.026, W * 0.026, 3 * s, '#151413'); round('holeL', '#161616'); round('holeR', '#161616'); ['TL', 'TR', 'BL', 'BR'].forEach((n) => screw('screw' + n)); c.restore();
      }
    };
  };

  /* 10  What you send out, and what three others send back. */
  S.echoes = () => {
    const rings = [], peers = [{ a: -0.5, d: 1.5, c: '255,255,255' }, { a: 2.3, d: 1.25, c: '125,232,220' }, { a: 0.85, d: 1.35, c: '255,206,112' }].map((p) => ({ ...p, hit: 0, x: 0, y: 0 }));
    let auto = 0.2;
    const say = (x, y) => rings.push({ x, y, r: 0, own: true, c: '255,255,255', seen: new Set() });
    return {
      press(m) { say(m.x, m.y); auto = 6; Sound.note(440, { dur: 1.2, type: 'sine', vol: 0.2 }); },
      draw(c, w, h, t, dt, m, f) {
        auto -= dt; if (auto < 0) { auto = 4.2; say(f.x, f.y); }
        const reach = Math.hypot(w, h) * 0.75;
        peers.forEach((p, i) => { p.x = f.x + Math.cos(p.a + Math.sin(t * 0.2 + i) * 0.16) * f.r * p.d; p.y = f.y + Math.sin(p.a + Math.sin(t * 0.2 + i) * 0.16) * f.r * p.d * 0.8; p.hit = Math.max(0, p.hit - dt); });
        for (let k = rings.length; k--;) {
          const q = rings[k]; q.r += dt * (q.own ? 260 : 170);
          const fade = 1 - q.r / (q.own ? reach : reach * 0.6); if (fade <= 0) { rings.splice(k, 1); continue; }
          if (q.own) peers.forEach((p, i) => { if (!q.seen.has(i) && Math.hypot(p.x - q.x, p.y - q.y) < q.r) { q.seen.add(i); p.hit = 1; rings.push({ x: p.x, y: p.y, r: 0, c: p.c, seen: new Set() }); Sound.note([523.25, 659.25, 392][i], { dur: 1.4, type: 'sine', vol: 0.1 }); } });
          for (let e = 0; e < (q.own ? 3 : 2); e++) { const r = q.r - e * 16; if (r > 0) { c.strokeStyle = `rgba(${q.c},${fade * (0.85 - e * 0.28)})`; c.lineWidth = q.own ? 2.4 - e * 0.6 : 1.6; disc(c, q.x, q.y, r); c.stroke(); } }
        }
        peers.forEach((p) => { c.fillStyle = `rgb(${p.c})`; disc(c, p.x, p.y, f.r * (0.085 + p.hit * 0.07)); c.fill(); });
        const s = f.r * 0.17 * (1 + Math.sin(t * 2) * 0.05); c.fillStyle = '#fff'; disc(c, f.x, f.y, s); c.fill();
        c.fillStyle = '#1747c9'; disc(c, f.x, f.y, s * 0.42); c.fill();
      }
    };
  };

  /* 11  Loose atoms that bond into a lattice wherever they are touched. The mark sits at the core. */
  S['accent-biosciences'] = () => {
    const MARK = new Path2D('M69.69 30.12L39.83 0L0 40.17L19.91 60.25L59.74 60.25L79.65 40.17ZM49.78 50.2L39.83 40.16L29.87 50.2L19.91 40.16L39.83 20.08L59.74 40.16Z');
    let atoms = [], bonds = [], key = '', waves = [], idle = 0.3, beat = 0, s = 60;
    const build = (w, h, f) => {                           // a honeycomb around the focal point, with room left for the mark
      s = Math.max(30, f.r * 0.3); atoms = []; bonds = []; const at = new Map(), dx = s * Math.sqrt(3), dy = s * 1.5, nx = Math.ceil(w / dx) + 1, ny = Math.ceil(h / dy) + 1;
      for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) for (let k = 0; k < 2; k++) {
        const x = f.x + (i + (j & 1) / 2) * dx, y = f.y + j * dy + (k ? s / 2 : -s / 2);
        if (x < -s || x > w + s || y < -s || y > h + s || Math.hypot(x - f.x, y - f.y) < f.r * 0.95) continue;
        const id = atoms.length; at.set(Math.round(x) + ',' + Math.round(y), id); atoms.push({ hx: x, hy: y, x, y, k: 0, n: id });
      }
      atoms.forEach((a, i) => { for (let j = i + 1; j < atoms.length; j++) { const b = atoms[j]; if (Math.abs(a.hx - b.hx) < s * 1.05 && Math.abs(Math.hypot(a.hx - b.hx, a.hy - b.hy) - s) < s * 0.05) bonds.push([a, b, hash(i, j) > 0.7]); } });
    };
    const react = (x, y) => { waves.push({ x, y, r: 0 }); if (waves.length > 4) waves.shift(); };
    return {
      press(m) { react(m.x, m.y); idle = 7; [392, 493.88, 587.33].forEach((n, i) => setTimeout(() => Sound.note(n, { dur: 1.2, vol: 0.1, type: 'sine', force: m.live }), i * 90)); },
      draw(c, w, h, t, dt, m, f) {
        const quiet = (y) => f.floor && y > f.floor - 24 ? 0.2 : 1;      // hush behind the title
        const now = [w, h, Math.round(f.x), Math.round(f.y), Math.round(f.r)].join(); if (key !== now) { key = now; build(w, h, f); }
        idle -= dt; if (idle < 0) { idle = 6.5; react(f.x, f.y); beat = 1; }
        beat *= Math.exp(-dt * 2.2); const reach = Math.max(90, f.r * 0.95);
        waves.forEach((q) => { q.r += dt * Math.max(320, w * 0.34); }); waves = waves.filter((q) => q.r < Math.hypot(w, h) * 1.1);
        glow(c, f.x, f.y, f.r * 2.6, '249,166,28', 0.15 + beat * 0.1);
        atoms.forEach((a) => {
          let want = clamp(1.5 - Math.hypot(a.x - m.x, a.y - m.y) / reach); waves.forEach((q) => { if (Math.abs(Math.hypot(a.hx - q.x, a.hy - q.y) - q.r) < 46) want = 1; });
          a.k += (want - a.k) * ease(dt, want > a.k ? 9 : 0.5); const loose = (1 - a.k) * s * 0.85;
          a.x = a.hx + noise(a.n * 1.7, t * 0.16) * loose * 1.5; a.y = a.hy + noise(a.n * 2.3 + 40, t * 0.16) * loose * 1.5;
        });
        c.lineCap = 'round'; c.strokeStyle = '#a66629';
        bonds.forEach(([a, b, twin]) => {
          const k = Math.min(a.k, b.k); if (k < 0.06) return; const x = (b.x - a.x) * 0.5, y = (b.y - a.y) * 0.5, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, g = Math.min(1, k * 1.4), l = Math.hypot(x, y) || 1, ox = -y / l * 4, oy = x / l * 4;
          c.globalAlpha = k * 0.75 * quiet(my); c.lineWidth = 1.6; c.beginPath(); c.moveTo(mx - x * g, my - y * g); c.lineTo(mx + x * g, my + y * g);
          if (twin) { c.moveTo(mx - x * g * 0.6 + ox, my - y * g * 0.6 + oy); c.lineTo(mx + x * g * 0.6 + ox, my + y * g * 0.6 + oy); } c.stroke();
        });
        atoms.forEach((a) => { c.globalAlpha = (0.26 + a.k * 0.74) * quiet(a.y); c.fillStyle = a.n % 7 ? '#f9a61c' : '#a66629'; disc(c, a.x, a.y, s * (0.07 + hash(a.n, 3) * 0.05 + a.k * 0.05)); c.fill(); });
        c.globalAlpha = 1; const z = f.r * 1.25 / 79.65 * (1 + beat * 0.07); c.save(); c.translate(f.x, f.y); c.scale(z, z); c.translate(-39.83, -33); c.fillStyle = '#f9a61c'; c.fill(MARK, 'evenodd'); c.restore();
      }
    };
  };

  /* 12  A motion path, the way an animator sees it: keyframes, easing, and the spacing of the frames between them.
         A shape travels the loop, changing form at every keyframe. Click to change the easing; drag to draw a new path.
         Left alone, a drawn path eases back into the figure of eight. */
  S['motion-graphics'] = () => {
    const INK = '#141414', STONE = '#847c74', UMBER = '#5e5750', MOVE = 0.62, HOLD = 0.2, SEG = MOVE + HOLD, PTS = 72, SKINS = 5, GAP = 0.055;
    const EASE = [
      ['Ease in and out', (u) => (u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2)],
      ['Overshoot', (u) => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2],
      ['Bounce', (u) => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + 0.75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + 0.9375 : n * (u -= 2.625 / d) * u + 0.984375; }],
      ['Linear', (u) => u]
    ];
    const EIGHT = [0, 1, 2, 3, 4, 5].map((k) => { const a = k * Math.PI / 3, s = Math.sin(a), q = 1 + s * s; return [1.5 * Math.cos(a) / q, 2 * s * Math.cos(a) / q]; });
    const radii = (n, a) => Array.from({ length: PTS }, (_, i) => (n ? a / Math.cos(((i / PTS) * TAU) % (TAU / n) - Math.PI / n) : 1));
    const SHAPES = [radii(0), radii(4, 0.82), radii(3, 0.6)];          // circle, square, triangle: a radius for every angle, so any two can blend
    const key = ([x, y], at = [x, y]) => ({ hx: x, hy: y, x: at[0], y: at[1], vx: 0, vy: 0, pop: 0 });
    let K = EIGHT.map((p) => key(p)), mode = 0, life = 0, landed = -1, word = 1, custom = false, idle = 0, start = null, line = null, gone = null, fade = 0, hand = null;
    const at = (s) => {                                     // a smooth closed curve through the keyframes
      const n = K.length, i = Math.floor(s), u = s - i, P = (k) => K[(((i + k) % n) + n) % n], a = P(-1), b = P(0), c = P(1), d = P(2);
      const cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
      return [cr(a.x, b.x, c.x, d.x), cr(a.y, b.y, c.y, d.y)];
    };
    const when = (time) => { const n = K.length, L = n * SEG, q = ((time % L) + L) % L, i = Math.min(n - 1, Math.floor(q / SEG)), u = clamp((q - i * SEG) / MOVE); return { i, u, p: EASE[mode][1](u), q, L }; };
    const body = (c, x, y, R, i, p, dir, s) => {             // the travelling shape, blended between two keyframes and stretched along its speed
      const n = K.length, A = SHAPES[i % 3], B = SHAPES[((i + 1) % n) % 3], k = clamp(p), turn = ((i + p) * TAU) / n - Math.PI / 2, cs = Math.cos(dir), sn = Math.sin(dir);
      c.beginPath();
      for (let j = 0; j < PTS; j++) {
        const t = (j / PTS) * TAU + turn, r = mix(A[j], B[j], k) * R, px = Math.cos(t) * r, py = Math.sin(t) * r, a = (px * cs + py * sn) * s, b = (py * cs - px * sn) / s;
        if (j) c.lineTo(x + a * cs - b * sn, y + a * sn + b * cs); else c.moveTo(x + a * cs - b * sn, y + a * sn + b * cs);
      }
      c.closePath();
    };
    const diamond = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); c.closePath(); };
    const along = (pts, d) => {                             // the point a distance d along a drawn line
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === pts.length - 1) { const k = l ? clamp(d / l) : 0; return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; } d -= l; }
      return pts[0];
    };
    const chime = (notes, vol) => notes.forEach((n, i) => setTimeout(() => Sound.note(n, { dur: 0.5, vol, type: 'triangle', force: hand && hand.live }), i * 80));
    return {
      press(m) { hand = m; start = [m.x, m.y]; line = null; },
      lift(cancel) {
        if (!cancel && line && line.length > 5) {
          const len = line.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
          if (len > 0.8) {                                    // a new path: keyframes spaced evenly along the stroke, closing the loop
            const n = Math.round(clamp(len / 0.7, 3, 8)), shut = Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 0.35;
            K = Array.from({ length: n }, (_, j) => key(along(line, (len * j) / (shut ? n : n - 1))));
            life = 0; landed = -1; custom = true; idle = 0; gone = line; fade = 1; chime([392, 523.25, 659.25], 0.08);
          }
        } else if (!cancel && start && !line) { mode = (mode + 1) % EASE.length; word = 0; chime([SCALE[2 + mode * 2]], 0.09); }
        start = null; line = null;
      },
      draw(c, w, h, t, dt, m, f) {
        const d = Math.min(dt, 0.03), r = f.r, X = (m.x - f.x) / r, Y = (m.y - f.y) / r, quiet = (y) => (f.floor && f.x < w * 0.6 && y > f.floor - 24 ? 0.2 : 1);   // hush only where the title sits under the piece
        life += dt; word = Math.min(1, word + dt * 3);
        /* drawing: a press that travels becomes a stroke */
        if (m.down && start) {
          if (!line && Math.hypot(m.x - start[0], m.y - start[1]) > 12) line = [[(start[0] - f.x) / r, (start[1] - f.y) / r]];
          if (line) { const l = line[line.length - 1]; if (Math.hypot(X - l[0], Y - l[1]) > 0.03) line.push([X, Y]); }
        }
        if (custom && m.ghost) { idle += dt; if (idle > 16) { const n = K.length; K = EIGHT.map((p, k) => key(p, at((k * n) / EIGHT.length))); custom = false; landed = -1; } } else idle = 0;
        /* the keyframes lean towards the hand, then spring home */
        const near = !line && m.x > 0 && m.y > 0 && m.x < w && m.y < h, pull = m.ghost ? 0.22 : 0.38;
        K.forEach((k) => {
          let tx = k.hx, ty = k.hy;
          if (near) { const g = Math.exp(-((X - k.hx) ** 2 + (Y - k.hy) ** 2) / 0.45); tx += (X - k.hx) * pull * g; ty += (Y - k.hy) * pull * g; }
          k.vx += ((tx - k.x) * 80 - k.vx * 11) * d; k.vy += ((ty - k.y) * 80 - k.vy * 11) * d; k.x += k.vx * d; k.y += k.vy * d; k.pop *= Math.exp(-dt * 4);
        });
        const n = K.length, E = EASE[mode][1], P = (s) => { const [x, y] = at(s); return [f.x + x * r, f.y + y * r]; }, now = when(life);
        if (now.u >= 1 && landed !== now.i) { landed = now.i; K[(now.i + 1) % n].pop = 1; }
        if (now.u < 1 && landed === now.i) landed = -1;
        /* the path, and the frames along it: close together where it eases, far apart where it rushes */
        c.save(); c.setLineDash([3, 6]); c.lineWidth = 1.2; c.strokeStyle = INK; c.globalAlpha = 0.34; c.beginPath();
        for (let k = 0; k <= n * 24; k++) { const [x, y] = P(k / 24); if (k) c.lineTo(x, y); else c.moveTo(x, y); }
        c.stroke(); c.restore();
        c.fillStyle = INK; c.globalAlpha = 0.5; const dot = Math.max(1.3, r * 0.012);
        for (let i = 0; i < n; i++) for (let k = 1; k < 10; k++) { const [x, y] = P(i + E(k / 10)); disc(c, x, y, dot); c.fill(); }
        K.forEach((k, i) => {
          const x = f.x + k.x * r, y = f.y + k.y * r, s = Math.max(4.5, r * 0.04) * (1 + k.pop * 0.5);
          if (k.pop > 0.03) { c.globalAlpha = k.pop * 0.5; c.strokeStyle = UMBER; c.lineWidth = 1.2; disc(c, x, y, s * (1.6 + (1 - k.pop) * 4)); c.stroke(); }
          c.globalAlpha = 1; c.fillStyle = i === (now.i + 1) % n ? UMBER : INK; diamond(c, x, y, s); c.fill();
        });
        /* onion skins, then the shape itself */
        const R = r * 0.15, here = (time) => { const q = when(time), [x, y] = P(q.i + q.p); return { ...q, x, y }; }, a = here(life), b = here(life - 1 / 60);
        const vx = (a.x - b.x) * 60, vy = (a.y - b.y) * 60, dir = Math.atan2(vy, vx), stretch = 1 + clamp(Math.hypot(vx, vy) / (r * 11), 0, 0.42);
        c.strokeStyle = STONE; c.lineWidth = 1.4;
        for (let k = SKINS; k >= 1; k--) { if (life < k * GAP) continue; const g = here(life - k * GAP); c.globalAlpha = 0.55 * (1 - k / (SKINS + 1)); body(c, g.x, g.y, R, g.i, g.p, dir, 1); c.stroke(); }
        c.globalAlpha = 1; c.fillStyle = STONE; body(c, a.x, a.y, R, a.i, a.p, dir, stretch); c.fill();
        /* a stroke being drawn, and the last one fading as it becomes the path */
        const stroke = (pts, alpha) => { c.globalAlpha = alpha; c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(f.x + x * r, f.y + y * r) : c.moveTo(f.x + x * r, f.y + y * r))); c.stroke(); };
        if (line) stroke(line, 0.85);
        if (gone && fade > 0) { fade -= dt * 1.6; stroke(gone, Math.max(0, fade) * 0.85); }
        /* the timeline: every segment's easing as a curve, the keyframes on the line, and the playhead */
        const tw = Math.min(w - 24, r * 3.2), tx = f.x - tw / 2, ty = f.y + r * 1.15, gh = r * 0.2, sw = tw / n, mw = (sw * MOVE) / SEG, q = quiet(ty);
        if (ty + 14 < h) {
          c.lineCap = 'butt'; c.lineJoin = 'miter'; c.strokeStyle = INK; c.lineWidth = 1; c.globalAlpha = 0.28 * q; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + tw, ty); c.stroke();
          for (let i = 0; i < n; i++) {
            const x0 = tx + i * sw, curve = () => { c.beginPath(); c.moveTo(x0, ty); for (let k = 0; k <= 24; k++) c.lineTo(x0 + (k / 24) * mw, ty - clamp(E(k / 24), -0.3, 1.3) * gh); c.lineTo(x0 + sw, ty - gh); };
            if (i === now.i) { curve(); c.lineTo(x0 + sw, ty); c.closePath(); c.globalAlpha = 0.3 * q; c.fillStyle = STONE; c.fill(); }
            curve(); c.globalAlpha = (i === now.i ? 0.8 : 0.42) * q; c.lineWidth = 1.3; c.strokeStyle = INK; c.stroke();
            c.globalAlpha = 0.85 * q; c.fillStyle = INK; diamond(c, x0, ty, 3.6); c.fill();
          }
          const px = tx + (now.q / now.L) * tw; c.globalAlpha = q; c.strokeStyle = UMBER; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, ty + 7); c.lineTo(px, ty - gh * 1.3 - 4); c.stroke();
          c.fillStyle = UMBER; disc(c, px, ty - clamp(now.p, -0.3, 1.3) * gh, 3.4); c.fill();
          const fs = Math.round(clamp(r * 0.085, 11, 15)), base = ty - gh * 1.3 - 10, fr = Math.floor(now.q * 24);
          c.font = `500 ${fs}px "DM Sans", sans-serif`; c.textBaseline = 'alphabetic'; c.fillStyle = INK;
          c.textAlign = 'left'; c.globalAlpha = 0.85 * q * word; c.fillText(EASE[mode][0], tx, base + (1 - word) * 6);
          c.textAlign = 'right'; c.globalAlpha = 0.5 * q; c.fillText(`00:${String(Math.floor(fr / 24)).padStart(2, '0')}:${String(fr % 24).padStart(2, '0')}`, tx + tw, base);
          c.textAlign = 'left';
        }
        c.globalAlpha = 1;
      }
    };
  };

  /* 13  A neighbourhood. Ask for a skill, and the nearest people who teach it build a bridge to you. The mark shakes on it. */
  S['skill-bazaar'] = () => {
    const ROADS = ['M 420 39 C 219.3 39 53.6 193.3 38 388 C 38 412.9 52 427 73.6 427 L 228.2 426.4 C 262.6 427 277.1 437.1 287.6 448.5 L 402.7 564 C 420.1 582 454.5 586 466 558.5 L 473.6 537.2', 'M 420 39 C 620.7 39 786.4 193.3 802 388 C 802 412.9 789 427 767.4 427 L 641.8 427 C 607.1 427 588.1 438 565.7 456.5', 'M 420 39 C 320 93.9 257.4 192.4 232 284.8 C 227.3 302.4 245.6 330 274 317 L 338 286 C 360.9 279.4 377.7 281.1 403.7 295', 'M 420 39 C 516.5 90 579.5 190 608 282.7 C 612.2 317.5 579.7 327 560.4 314 L 500.9 282 C 461.1 268.8 442.4 279.8 417.7 298 L 360.9 351.5 C 343.5 368.3 355.4 400.9 386 400 C 401.3 400.6 400.6 396 410 389 L 445.4 361 C 457.7 351.1 462.7 354.4 471.9 361 L 552.2 441.5 C 576 465.5 549.5 505.9 515.5 495 L 468.4 448', 'M 422 491.1 L 473.8 542.6 C 495.6 541.1 522.4 518.5 515 507.9'], STROKE = 38.8;
    const mark = ROADS.map((d) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return [new Path2D(d), e.getTotalLength()]; });
    const SKILLS = ['Baking', 'Photography', 'Football', 'Guitar', 'Pottery', 'Chess', 'Knitting', 'Cooking', 'Painting', 'Cycling'], ORANGE = '#f58300', INK = '#231f20', FADE = 0.5;
    let folk = [], links = [], key = '', idle = 1.2, T = 0, shake = 0, turn = 0, size = 8, low = 1e4;
    const clear = (x, y, f, k = 1) => Math.hypot((x - f.x) / (f.r * 1.4 * k), (y - f.y) / (f.r * 1.15 * k)) > 1;     // keep off the mark
    const person = (x, y, teach) => ({ hx: x, hy: y, x, y, teach, skill: SKILLS[turn++ % SKILLS.length], n: turn * 3.7, busy: 0, pop: 0, say: 0, guest: false });
    const build = (w, h, f) => {
      folk = []; links = []; size = clamp(Math.min(w, h) * 0.0145, 6.5, 13); const gap = clamp(Math.sqrt(w * h / 34), 62, 190);
      for (let j = 0; j * gap < h; j++) for (let i = 0; i * gap < w + gap; i++) {
        const x = (i + (j % 2) / 2 + (hash(i, j) - 0.5) * 0.6) * gap, y = (j + 0.5 + (hash(j + 9, i) - 0.5) * 0.6) * gap;
        if (x < 18 || x > w - 18 || y < 40 || y > h - 14 || !clear(x, y, f)) continue; folk.push(person(x, y, hash(i + 3, j * 5) > 0.45));
      }
    };
    const join = (a, b, wait = 0) => { a.busy = b.busy = 1; links.push({ a, b, t: -wait, done: false }); };
    const near = (p, n, reach) => folk.filter((q) => q !== p && q.teach && !q.busy && q.y < low).map((q) => [Math.hypot(q.x - p.x, q.y - p.y), q]).filter(([d]) => d < reach).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, q]) => q);
    return {
      press(m) {
        const p = person(m.x, m.y, false); p.guest = true; folk.push(p); const guests = folk.filter((q) => q.guest && !q.busy); if (guests.length > 6) folk.splice(folk.indexOf(guests[0]), 1);
        near(p, 3, 1e4).forEach((q, i) => join(p, q, i * 0.16)); shake = 1; idle = 3;
        [329.63, 415.3, 493.88].forEach((n, i) => setTimeout(() => Sound.note(n, { dur: 0.7, vol: 0.1, type: 'triangle', force: m.live }), i * 110));
      },
      draw(c, w, h, t, dt, m, f) {
        const now = [w, h, Math.round(f.x), Math.round(f.y), Math.round(f.r)].join(); if (key !== now) { key = now; build(w, h, f); }
        const quiet = (y) => f.floor && y > f.floor - 30 ? 0.16 : 1; T += dt; idle -= dt; low = f.floor ? f.floor - 30 : 1e4;
        if (idle < 0) { idle = 1.5; const ask = folk.filter((p) => !p.teach && !p.busy && quiet(p.y) === 1), p = ask[Math.floor(Math.random() * ask.length)], q = p && near(p, 1, 330)[0]; if (q) join(p, q); }
        folk.forEach((p) => {
          p.pop += (1 - p.pop) * ease(dt, 5); p.x = p.hx + noise(p.n, t * 0.12) * size * 2.2; p.y = p.hy + noise(p.n + 50, t * 0.12) * size * 2.2;
          p.say += (((p.busy && p.teach) || (!m.ghost && p.teach && Math.hypot(p.x - m.x, p.y - m.y) < size * 6) ? 1 : 0) - p.say) * ease(dt, 8);
        });
        /* bridges: each side builds its half, and they meet at the top */
        c.lineCap = 'round';
        links.forEach((l) => {
          l.t += dt; if (l.t < 0) return; const { a, b } = l, k = (1 - (1 - clamp(l.t / 0.75)) ** 3) / 2, out = 1 - clamp((l.t - 2.7) / FADE), top = size * 1.5, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, side = dx < 0 ? 1 : -1, rise = Math.min(d * 0.42, h * 0.2);
          const at = (u) => { const q = Math.sin(u * Math.PI) ** 0.8 * rise; return [clamp(a.x + dx * u - side * dy / d * q * 0.6, 8, w - 8), Math.max(8, a.y - top + dy * u + (side * dx / d * 0.6 - 0.4) * q)]; };      // always arches upward, and stays in the frame
          const half = (from, to, ink) => { c.strokeStyle = ink; c.beginPath(); for (let i = 0; i <= 18; i++) c.lineTo(...at(from + (to - from) * i / 18)); c.stroke(); };
          c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.34); c.globalAlpha = out * Math.min(quiet(a.y), quiet(b.y)); half(0, k, a.teach ? ORANGE : INK); half(1, 1 - k, b.teach ? ORANGE : INK);
          if (l.t > 0.6) { const q = clamp((l.t - 0.6) / 0.35); c.fillStyle = ORANGE; disc(c, ...at(0.5), size * (0.62 + Math.sin(q * Math.PI) * 0.5) * q); c.fill(); }
          if (l.t > 2.7 + FADE && !l.done) { l.done = true; a.busy = b.busy = 0; if (!a.guest) { a.teach = true; b.teach = false; b.skill = SKILLS[turn++ % SKILLS.length]; } }      // whoever learned can teach next
        });
        links = links.filter((l) => !l.done); links.forEach((l) => { l.a.busy = l.b.busy = 1; });
        folk.forEach((p) => { const s = size * p.pop * (p.busy ? 1.18 : 1); c.globalAlpha = quiet(p.y); c.fillStyle = p.teach ? ORANGE : INK; disc(c, p.x, p.y - s * 0.95, s * 0.56); c.fill(); c.beginPath(); c.arc(p.x, p.y + s * 0.75, s, Math.PI, TAU); c.closePath(); c.fill(); });
        /* the mark draws itself from the roof down to the hands, then shakes */
        shake *= Math.exp(-dt * 1.7); const z = f.r * 2.15 / 840, bob = Math.sin(T * 17) * shake * 15; c.globalAlpha = 1;
        c.save(); c.translate(f.x, f.y); c.scale(z, z); c.translate(-420, -308 + bob); c.lineWidth = STROKE; c.lineJoin = 'round'; c.strokeStyle = ORANGE;
        mark.forEach(([p, len], i) => { const q = clamp((T - 0.15 - (i === 4 ? 1.25 : 0)) / (i === 4 ? 0.45 : 1.4)), e = q * q * (3 - 2 * q); if (!e) return; c.setLineDash(e < 1 ? [len * e, len * 2] : []); c.stroke(p); }); c.restore();
        /* what each neighbour can teach */
        const px = clamp(size * 1.55, 12, 17); c.font = `600 ${px}px "DM Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        folk.forEach((p) => {
          if (p.say < 0.03 || quiet(p.y) < 1) return; const tw = c.measureText(p.skill).width + px * 1.5, x = clamp(p.x, tw / 2 + 6, w - tw / 2 - 6), y = p.y + size * 0.75 + px * 1.25, hh = px * 1.75;
          c.globalAlpha = p.say; c.fillStyle = INK; c.beginPath(); c.roundRect(x - tw / 2, y - hh / 2, tw, hh, hh / 2); c.fill(); c.fillStyle = '#f0ebe8'; c.fillText(p.skill, x, y + px * 0.06);
        });
        c.globalAlpha = 1;
      }
    };
  };

  /* ---------- runs any scene on a canvas ---------- */
  class Stage {
    constructor(canvas, id, { centred = false, live = true, size, floor } = {}) {
      this.floor = floor;                                  // where the words begin, so the piece stays above them on phones
      this.canvas = canvas; this.c = canvas.getContext('2d'); this.scene = S[id](); this.centred = centred; this.size = size; this.t = 0; this.touched = -9;
      this.m = { x: 0, y: 0, dx: 0, dy: 0, speed: 0, still: 1, down: false, live, w: 1 };
      this.resize();
      this.m.x = this.f.x; this.m.y = this.f.y;
    }
    resize() {
      const [w, h] = this.size ? this.size() : [this.canvas.clientWidth || 1, this.canvas.clientHeight || 1], d = Math.min(window.devicePixelRatio || 1, 1.75);
      this.w = w; this.h = h; this.m.w = w;
      const W = Math.round(w * d), H = Math.round(h * d); if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; } this.d = d;
      const wide = (w > 820 || w > h * 1.3) && !this.centred;
      this.f = this.centred ? { x: w / 2, y: h / 2, r: Math.min(w, h) * 0.3 }
        : wide ? { x: w * (w > 820 ? 0.69 : 0.66), y: h * (h < 480 ? 0.37 : 0.44), r: Math.min(w * 0.17, h * (h < 480 ? 0.22 : 0.29)) } : { x: w / 2, y: h * 0.33, r: Math.min(w * 0.27, h * 0.17) };
      const top = !wide && !this.centred && this.floor ? this.floor() : 0; if (top > 180) { this.f.y = 58 + (top - 58) / 2; this.f.r = Math.min(w * 0.27, h * 0.17, (top - 58) * 0.36); }
      this.f.floor = !this.centred && this.floor ? this.floor() : 0;
    }
    move(x, y) { this.in = [x, y]; this.touched = this.t; }
    press(x, y) { this.move(x, y); this.m.x = x; this.m.y = y; this.m.down = true; if (this.scene.press) this.scene.press(this.m); }
    lift(cancel) { this.m.down = false; if (this.scene.lift) this.scene.lift(cancel); }      // cancel: the press became a scroll
    frame(dt) {
      const m = this.m; this.t += dt;
      m.ghost = this.t - this.touched > 4 && !m.down; let tx = m.x, ty = m.y;
      if (this.in) { [tx, ty] = this.in; }
      if (this.t - this.touched > 4 && !m.down && !this.quiet) {              // a ghost hand keeps untouched scenes alive
        const g = this.t * 0.55, go = Math.sin(this.t * 0.42) > -0.1 ? 1 : 0;
        if (go) { tx = this.f.x + Math.sin(g * 1.7) * this.f.r * 1.5; ty = this.f.y + Math.sin(g * 2.3 + 1) * this.f.r * 0.9; const e = ease(dt, 2.4); tx = mix(m.x, tx, e); ty = mix(m.y, ty, e); }
        this.in = null;
      }
      m.dx = tx - m.x; m.dy = ty - m.y; m.x = tx; m.y = ty;
      const v = Math.hypot(m.dx, m.dy) / Math.max(dt, 0.001);
      m.speed += (v - m.speed) * ease(dt, 9); m.still = m.speed > 45 ? 0 : m.still + dt;
      const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h);
      this.scene.draw(c, this.w, this.h, this.t, dt, m, this.f);
    }
  }

  window.RK = { Stage, Sound, SCALE, clamp, mix, ease, hash, noise, TAU };
})();
