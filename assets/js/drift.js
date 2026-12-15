/* ------------------------------------------------------------------
   THE BACKDROP. Two large instrument dials, drawn in hairlines and
   cropped by the edges of the screen, turn slowly behind the whole
   portfolio. Scrolling winds them, the cursor brings out the ring it
   is touching, and one small point of project colour rides each ring.

   LINE   how visible the hairlines are (0 to 1)
   SPEED  how fast the dials turn on their own
   ------------------------------------------------------------------ */
(() => {
  const LINE = 0.2, SPEED = 1, { clamp, ease, TAU } = window.RK;
  /* centre x, centre y, size (all as a share of the screen), then each ring:
     radius, how much of the circle is drawn, turning speed, colour of its point, ticks instead of a line */
  const DIALS = [
    { x: 1.02, y: 0.24, s: 0.74, rings: [[0.34, 0.78, 0.05, '#58b4d6'], [0.5, 0.5, -0.034, '#f2a32c'], [0.56, 1, 0.016, '', 1], [0.74, 0.66, 0.024, '#b4dc0a'], [1, 0.42, -0.015, '#ff7a2e']] },
    { x: -0.06, y: 0.98, s: 0.58, rings: [[0.4, 0.6, -0.045, '#e0453a'], [0.62, 0.82, 0.028, '#5b8cff'], [0.69, 1, -0.014, '', 1], [1, 0.5, 0.018, '#e3a857']] }
  ];
  window.RK.Drift = class {
    constructor() {
      this.w = innerWidth; this.h = innerHeight; this.hosts = []; this.pull = 0; this.look = [0, 0];
      this.dials = DIALS.map((d, i) => ({ ...d, rings: d.rings.map(([r, part, v, col, ticks], j) => ({ r, part, v, col, ticks, a: i * 2 + j * 1.7, lit: 0 })) }));
    }
    add(host, strong) {                                    // put a layer behind a section
      const box = document.createElement('div'), c = document.createElement('canvas'); box.className = 'drift'; box.setAttribute('aria-hidden', 'true'); box.append(c); host.prepend(box);
      const o = { box, c, q: c.getContext('2d'), k: strong || 1, ink: getComputedStyle(host).color }; this.hosts.push(o); this.fit(o); return o;
    }
    drop(o) { this.hosts = this.hosts.filter((h) => h !== o); o.box.remove(); }
    fit(o) { const d = this.d = Math.min(devicePixelRatio || 1, this.w < 900 ? 1.5 : 2); o.w = o.c.clientWidth || this.w; o.h = o.c.clientHeight || this.h; o.c.width = Math.round(o.w * d); o.c.height = Math.round(o.h * d); }   // on phones the layer is as tall as the screen without its address bar
    resize() { this.w = innerWidth; this.h = innerHeight; this.hosts.forEach((o) => this.fit(o)); }
    place(d, i) { const s = Math.max(this.w, this.h) * d.s, m = i ? -1 : 1; return [d.x * this.w + this.look[0] * 26 * m, d.y * this.h + this.look[1] * 18 * m - this.pull * (i ? 0.7 : 1), s]; }
    step(dt, scrolled, mx, my) {
      const on = mx > -900, k = ease(dt, 3), v = clamp(scrolled, -120, 120);
      this.look[0] += ((on ? mx / this.w - 0.5 : 0) - this.look[0]) * k; this.look[1] += ((on ? my / this.h - 0.5 : 0) - this.look[1]) * k;
      this.pull = clamp((this.pull + v * 0.09) * Math.exp(-dt * 2.4), -46, 46);
      this.dials.forEach((d, i) => {
        const [x, y, s] = this.place(d, i), far = on ? Math.hypot(mx - x, my - y) : -1e4;
        d.rings.forEach((r) => { r.a += r.v * SPEED * dt + Math.sign(r.v) * v * (0.0005 + Math.abs(r.v) * 0.006); r.lit += (clamp(1 - Math.abs(far - r.r * s) / 70) - r.lit) * ease(dt, 5); });
      });
    }
    draw(o) {
      const c = o.q, b = o.c.getBoundingClientRect(); c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, o.w, o.h); c.translate(-b.left, -b.top); c.lineCap = 'butt';
      this.dials.forEach((d, i) => {
        const [x, y, s] = this.place(d, i);
        d.rings.forEach((r) => {
          const R = r.r * s; c.globalAlpha = Math.min(1, LINE * o.k * (1 + r.lit * 1.6)); c.strokeStyle = o.ink; c.beginPath();
          if (r.ticks) { c.lineWidth = 7; c.setLineDash([1, TAU * R / 180 - 1]); c.lineDashOffset = -r.a * R; c.arc(x, y, R, 0, TAU); c.stroke(); c.setLineDash([]); return; }
          c.lineWidth = 1; c.arc(x, y, R, r.a, r.a + r.part * TAU); c.stroke();
          c.globalAlpha = 0.9; c.fillStyle = r.col; const e = r.a + r.part * TAU; c.beginPath(); c.arc(x + Math.cos(e) * R, y + Math.sin(e) * R, 2.6 + r.lit * 2.4, 0, TAU); c.fill();
        });
      });
    }
  };
})();
