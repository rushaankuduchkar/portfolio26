/* ------------------------------------------------------------------
   THE BLOSSOM. A cherry tree, backdrop to the about section.
   Brush it and the flowers part; click and they let go, fall, and bloom again.
   ------------------------------------------------------------------ */
(() => {
  const { clamp, ease, TAU } = window.RK, W = 1000, H = 800;
  let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

  function flower(size, petal, heart, turn) {            // five notched petals
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), r = size * 0.48; x.translate(size / 2, size / 2); x.rotate(turn);
    for (let i = 0; i < 5; i++) {
      x.rotate(TAU / 5); x.fillStyle = petal; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * 0.62, -r * 0.3, -r * 0.5, -r * 0.98, -r * 0.1, -r); x.lineTo(0, -r * 0.84); x.lineTo(r * 0.1, -r); x.bezierCurveTo(r * 0.5, -r * 0.98, r * 0.62, -r * 0.3, 0, 0); x.fill();
      x.strokeStyle = 'rgba(150,50,85,.2)'; x.lineWidth = size * 0.02; x.stroke();
    }
    x.fillStyle = heart; x.beginPath(); x.arc(0, 0, r * 0.17, 0, TAU); x.fill(); for (let i = 0; i < 5; i++) { x.rotate(TAU / 5); x.beginPath(); x.arc(0, r * 0.36, r * 0.055, 0, TAU); x.fill(); }
    return c;
  }

  window.RK.Blossom = class {
    constructor(host, { calm, small }) {
      this.host = host; this.c = host.querySelector('canvas'); this.q = this.c.getContext('2d'); this.calm = calm; this.born = calm; this.t = 0; this.wind = 0; this.m = { x: -999, y: -999, dx: 0, dy: 0 };
      this.wood = []; this.sites = []; seed = 77; this.grow();
      const n = this.n = small ? 1500 : 2700; for (const k of ['hx', 'hy', 'x', 'y', 'vx', 'vy', 'g', 'wait', 'fall', 'size']) this[k] = new Float32Array(n); this.k = new Uint8Array(n);
      const all = []; for (let i = 0; i < n; i++) { const s = this.sites[Math.floor(rnd() * this.sites.length)], a = rnd() * TAU, r = Math.sqrt(rnd()) * 31; all.push([s[0] + Math.cos(a) * r * 1.2, s[1] + Math.sin(a) * r * 0.8 - 5, Math.sin(a) * r]); }
      all.sort((a, b) => b[2] - a[2]);                   // undersides first, so the light sits on top
      all.forEach((p, i) => {
        this.hx[i] = p[0]; this.hy[i] = p[1]; this.g[i] = calm ? 1 : 0; this.wait[i] = 0.3 + Math.hypot(p[0] - 560, p[1] - 560) / 340 + rnd() * 0.7; this.size[i] = 12 + rnd() * 10;
        const l = i / n + gauss() * 0.22; this.k[i] = (l < 0.24 ? 0 : l < 0.5 ? 1 : l < 0.8 ? 2 : 3) * 3 + Math.floor(rnd() * 3);
      });
      this.art = [['#b9597a', '#7d2c4b'], ['#e08aa6', '#a63f66'], ['#f3b3c5', '#c65a80'], ['#fde2e9', '#d97395']].flatMap(([p, h]) => [0, 0.42, 0.84].map((r) => flower(44, p, h, r)));
      this.petals = Array.from({ length: small ? 22 : 46 }, () => ({ x: rnd() * 1500 - 250, y: rnd() * H, s: 4 + rnd() * 5, a: rnd() * TAU, v: 0.5 + rnd(), d: rnd() * TAU }));
      host.addEventListener('pointermove', (e) => { const [x, y] = this.at(e), m = this.m; if (m.x > -900) { m.dx = clamp(x - m.x, -40, 40); m.dy = clamp(y - m.y, -40, 40); } m.x = x; m.y = y; this.wind = clamp(this.wind + m.dx * 0.06, -4, 4); });
      host.addEventListener('pointerleave', () => { this.m.x = this.m.y = -999; });
    }
    at(e) { const r = this.host.getBoundingClientRect(); return [(e.clientX - r.left - this.ox) / this.s, (e.clientY - r.top - this.oy) / this.s]; }

    limb(x, y, a, len, w0, w1, depth) {                  // a bough wanders outward, forking as it thins
      const steps = Math.round(len / 7), bend = gauss() * 0.02; let next = 0.32 + rnd() * 0.1, side = rnd() > 0.5 ? 1 : -1;
      for (let i = 0; i < steps; i++) {
        const k = i / steps, w = w0 + (w1 - w0) * k, out = Math.cos(a) > 0 ? -0.34 : -Math.PI + 0.34; let d = out - a; d = Math.atan2(Math.sin(d), Math.cos(d));
        a += bend + gauss() * 0.13 + d * 0.022; const X = x + Math.cos(a) * 7, Y = y + Math.sin(a) * 7; this.wood.push([x, y, X, Y, w]); x = X; y = Y;
        if (i % 2 === 0 && w < 9) this.sites.push([x, y]);
        if (depth > 0 && k > next) { next += 0.17 + rnd() * 0.12; side = -side; this.limb(x, y, a + side * (0.42 + rnd() * 0.5), len * (0.5 + rnd() * 0.2), w * 0.62, 1.2, depth - 1); }
      }
      this.sites.push([x, y], [x, y]);
    }
    grow() {
      let x = 600, y = H + 20, a = -1.72; const path = [];
      for (let i = 0; i < 46; i++) { const k = i / 46; a += Math.sin(k * 6.4 + 0.5) * 0.045 + gauss() * 0.03; const X = x + Math.cos(a) * 8.6, Y = y + Math.sin(a) * 8.6; this.wood.push([x, y, X, Y, 62 - k * 27 + Math.max(0, 1 - k * 7) * 34]); x = X; y = Y; path.push([x, y]); }
      const [bx, by] = path[27], [cx, cy] = path[36]; this.limb(bx, by, -0.5, 330, 27, 2, 3); this.limb(cx, cy, -2.86, 380, 25, 2, 3); this.limb(x, y, -2.25, 350, 25, 2, 3); this.limb(x, y, -1.42, 300, 23, 2, 3); this.limb(x, y, -0.8, 340, 21, 2, 3);
      const c = this.trunk = document.createElement('canvas'), z = 1.6; c.width = (W + 400) * z; c.height = (H + 100) * z; const q = c.getContext('2d'); q.scale(z, z); q.translate(200, 60); q.lineCap = 'round';
      const pass = (col, f, off) => { q.strokeStyle = col; this.wood.forEach(([x1, y1, x2, y2, w]) => { if (off && w < 5) return; q.lineWidth = Math.max(1, w * f); q.beginPath(); q.moveTo(x1 - w * off, y1 - w * off * 0.4); q.lineTo(x2 - w * off, y2 - w * off * 0.4); q.stroke(); }); };
      pass('#4a3633', 1, 0); pass('#6e5550', 0.66, 0.12); pass('#957566', 0.26, 0.24);      // wood a little lit, so it reads on the night
      q.strokeStyle = 'rgba(30,18,20,.5)'; q.lineWidth = 1.6; this.wood.forEach(([x1, y1, , , w]) => { if (w < 22 || rnd() > 0.75) return; const o = (rnd() - 0.5) * w * 0.6, l = w * 0.14; q.beginPath(); q.moveTo(x1 + o - l, y1); q.quadraticCurveTo(x1 + o, y1 + 3, x1 + o + l, y1 - 1); q.stroke(); });
    }
    resize() {
      const d = this.d = Math.min(devicePixelRatio || 1, 1.5), w = this.w = this.host.clientWidth, h = this.h = this.host.clientHeight, wide = w > 900 || w > h * 1.15; this.c.width = w * d; this.c.height = h * d;
      this.s = wide ? Math.max(Math.min(h / 930, w / 1250), w / 1800) : Math.min(w / 800, h / 900); this.ox = (wide ? w * 0.72 : w * 0.52) - 560 * this.s; this.oy = h - H * this.s; if (this.calm) this.draw();
    }
    shake(x, y, reach = 250) {
      for (let i = 0; i < this.n; i++) {
        const dx = this.x[i] + this.hx[i] - x, dy = this.y[i] + this.hy[i] - y, r = Math.hypot(dx, dy) || 1; if (r > reach || this.fall[i] > 0) continue;
        this.fall[i] = 2.2 + Math.random() * 2.4; const k = (1 - r / reach) * 7 + 1; this.vx[i] += dx / r * k + (Math.random() - 0.5) * 3; this.vy[i] += dy / r * k - Math.random() * 4;
      }
    }
    frame(dt) {
      if (!this.born) { const r = this.host.getBoundingClientRect(); if (r.top > innerHeight * 0.7 || r.bottom - this.s * 900 > innerHeight * 0.8) return; this.born = true; }
      this.t += dt; const s = clamp(dt * 60, 0.3, 2), m = this.m, push = m.x > -900; this.wind += ((0.7 + Math.sin(this.t * 0.3) * 0.5) - this.wind) * ease(dt, 0.8);
      const { hx, hy, x, y, vx, vy, g, wait, fall } = this, fast = Math.hypot(m.dx, m.dy) > 16, damp = Math.pow(0.86, s), glide = Math.pow(0.97, s);
      for (let i = 0; i < this.n; i++) {
        if (wait[i] > 0) { wait[i] -= dt; continue; }
        if (fall[i] > 0) {                               // let go, drift down, then bloom again at home
          fall[i] -= dt; vx[i] = vx[i] * glide + (this.wind * 0.05 + Math.sin(this.t * 3 + i) * 0.07) * s; vy[i] = Math.min(vy[i] * glide + 0.075 * s, 2.7); x[i] += vx[i] * s; y[i] += vy[i] * s;
          if (fall[i] < 0.5) g[i] = Math.max(0, fall[i] * 2); if (fall[i] <= 0) { x[i] = y[i] = vx[i] = vy[i] = g[i] = 0; wait[i] = 0.2 + Math.random() * 1.8; } continue;
        }
        if (g[i] < 1) g[i] = Math.min(1, g[i] + dt * 1.5);
        if (push) {
          const dx = hx[i] + x[i] - m.x, dy = hy[i] + y[i] - m.y, q = dx * dx + dy * dy;
          if (q < 7200) { const k = 1 - q / 7200, l = Math.sqrt(q) || 1; vx[i] += (dx / l * 1.5 + m.dx * 0.05) * k * s; vy[i] += (dy / l * 1.5 + m.dy * 0.05) * k * s; if (fast && Math.random() < 0.012) fall[i] = 3 + Math.random() * 2; }
        }
        const sway = Math.sin(this.t * 1.15 + hx[i] * 0.011 + hy[i] * 0.006) * (this.wind * 1.5 + 1) * (1 - hy[i] / 900);
        vx[i] = (vx[i] + (sway - x[i]) * 0.045 * s) * damp; vy[i] = (vy[i] - y[i] * 0.045 * s) * damp; x[i] += vx[i] * s; y[i] += vy[i] * s;
      }
      m.dx *= 0.6; m.dy *= 0.6;
      this.petals.forEach((p) => { p.x += (this.wind * 0.7 + Math.sin(this.t * 1.3 + p.d) * 0.5) * p.v * s; p.y += (0.55 + Math.cos(this.t * 1.7 + p.d) * 0.3) * p.v * s; p.a += 0.02 * p.v * s; if (p.y > H + 10) { p.y = 150 + Math.random() * 200; p.x = 100 + Math.random() * 900; } });
      this.draw();
    }
    draw() {
      const c = this.q, { d, s } = this; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h);
      c.fillStyle = '#2c1b22'; c.beginPath(); c.arc(this.ox + 610 * s, this.oy + 300 * s, 292 * s, 0, TAU); c.fill();   // a low moon, a blush on the night
      c.translate(this.ox, this.oy); c.scale(s, s); c.drawImage(this.trunk, -200, -60, W + 400, H + 100);
      const { hx, hy, x, y, g, size, k, art } = this; for (let i = 0; i < this.n; i++) { const z = size[i] * g[i]; if (z > 0.6) c.drawImage(art[k[i]], hx[i] + x[i] - z / 2, hy[i] + y[i] - z / 2, z, z); }
      this.petals.forEach((p) => { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, 0.35 + Math.abs(Math.sin(this.t * 2 * p.v + p.d)) * 0.65); c.fillStyle = '#e99ab0'; c.beginPath(); c.ellipse(0, 0, p.s, p.s * 0.62, 0, 0, TAU); c.fill(); c.restore(); });
    }
  };
})();
