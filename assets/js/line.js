/* ------------------------------------------------------------------
   ONE LINE. A single elastic line that redraws itself for each skill.
   Every drawing is a function of u (0..1 along the line) and t (seconds),
   answering in a space that runs from -1 to 1.
   ------------------------------------------------------------------ */
(() => {
  const { clamp, ease, TAU } = window.RK, N = 340, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const poly = (...p) => {                               // a path through points, at an even pace
    const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return (u) => { const s = u * d[d.length - 1]; let i = 1; while (i < p.length - 1 && d[i] < s) i++; const k = (s - d[i - 1]) / (d[i] - d[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; };
  };
  const arc = (x, y, r, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => [x + cos(a + (b - a) * i / n) * r, y + sin(a + (b - a) * i / n) * r]);
  const CUBE = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], WALK = [0, 1, 2, 3, 0, 4, 5, 1, 5, 6, 2, 6, 7, 3, 7, 4];
  const star = Array.from({ length: 8 }, (_, i) => [cos(i * 3 * TAU / 7 - PI / 2) * 0.8, sin(i * 3 * TAU / 7 - PI / 2) * 0.8]);

  const shapes = {
    'Sound & Visual Design': (u, t) => [u * 2 - 1, sin(u * 34 - t * 3) * sin(u * PI) * (0.34 + 0.3 * sin(u * 9 + t * 1.3))],
    'Graphic Design': poly(...arc(-0.5, 0.05, 0.42, 0, TAU), [-0.08, 0.47], [0.62, 0.47], [0.62, -0.23], [-0.08, -0.23], [-0.08, 0.47], [0.28, -0.75], [0.95, 0.47], [0.62, 0.47]),
    'Experience Design': (u, t) => [u * 1.6 - 0.8 - 0.2 * sin(u * 22), 0.4 * cos(u * 22) * sin(u * PI) + 0.2 * sin(u * 5 + t * 0.8)],
    'UI/UX Design': poly([-0.9, 0.62], [-0.9, -0.62], [0.9, -0.62], [0.9, -0.34], [-0.9, -0.34], [-0.9, 0.62], [0.12, 0.62], [0.12, -0.06], [0.62, 0.42], [0.36, 0.45], [0.5, 0.76], [0.38, 0.82], [0.25, 0.5], [0.12, 0.62]),
    'Team Management': (u, t) => { const a = u * 2 * TAU, r = 0.56 + 0.28 * cos(a * 2.5 + t * 0.5); return [cos(a) * r, sin(a) * r]; },
    'Commercial Photography': poly(...arc(0, 0, 0.8, -PI / 2, PI * 1.5, 70), ...star),
    Cinematography: (u, t) => { const a = u * TAU * 3 + t * 0.5, k = 0.95 - u * 0.5; return [sin(a) * k, sin(a * 2) * 0.55 * k]; },
    '3D Modelling': (u, t, mx, my) => {
      const s = u * (WALK.length - 1), i = Math.min(WALK.length - 2, Math.floor(s)), k = s - i, A = CUBE[WALK[i]], B = CUBE[WALK[i + 1]], p = A.map((v, j) => (v + (B[j] - v) * k) * 0.48);
      const a = t * 0.5 + mx * 1.4, b = 0.5 + my * 0.8, x = p[0] * cos(a) + p[2] * sin(a), z = p[2] * cos(a) - p[0] * sin(a), d = 1 / (1 - (z * cos(b) + p[1] * sin(b)) * 0.22); return [x * d, (p[1] * cos(b) - z * sin(b)) * d];
    },
    'Interactive Installation Design': (u, t) => { const r = u * 0.88 + 0.05 * sin(u * 20 - t * 2.4), a = u * TAU * 5; return [cos(a) * r, sin(a) * r * 0.9]; },
    'Physical Tech Use': (u, t) => [u * 2 - 1, clamp(sin(u * 24 - t * 2) * 9, -1, 1) * 0.42 * clamp(sin(u * PI) * 3)]
  };
  const tool = (k) => (u, t) => { const a = u * TAU; return [sin(a * (2 + k % 4) + t * 0.35) * 0.82, sin(a * (3 + k % 5) + k) * 0.82]; };

  window.RK.Line = class {
    constructor(canvas) {
      this.c = canvas; this.x = canvas.getContext('2d'); this.t = 0; this.p = new Float32Array(N * 4); this.m = [9, 9, 0, 0]; this.color = '#e8e8e2'; this.f = shapes['Sound & Visual Design'];
      for (let i = 0; i < N; i++) this.p[i * 4] = i / N * 2 - 1;
      canvas.addEventListener('pointermove', (e) => this.point(e)); canvas.addEventListener('pointerleave', () => { this.m[0] = this.m[1] = 9; });
      canvas.addEventListener('pointerdown', (e) => {    // a press shakes it loose; it finds its shape again
        this.point(e); for (let i = 0; i < N; i++) { const a = Math.random() * TAU, k = 3 + Math.random() * 5; this.p[i * 4 + 2] += cos(a) * k; this.p[i * 4 + 3] += sin(a) * k; }
      });
      this.resize();
    }
    point(e) { const r = this.c.getBoundingClientRect(); this.m[0] = (e.clientX - r.left - r.width / 2) / this.s; this.m[1] = (e.clientY - r.top - r.height / 2) / this.s; }
    resize() { const d = this.d = Math.min(devicePixelRatio || 1, 2); this.w = this.c.clientWidth || 1; this.h = this.c.clientHeight || 1; this.c.width = this.w * d; this.c.height = this.h * d; this.s = Math.min(this.w * 0.47, this.h * 0.56); }
    show(name, k, color) { this.f = shapes[name] || tool(k); this.color = color; }
    frame(dt, still) {
      this.t += dt; const { p, m, x: c, s } = this, h = Math.min(dt, 0.033), on = m[0] < 5;
      m[2] += ((on ? m[0] : 0) - m[2]) * ease(dt, 4); m[3] += ((on ? m[1] : 0) - m[3]) * ease(dt, 4);
      for (let i = 0; i < N; i++) {
        const j = i * 4; let [X, Y] = this.f(i / (N - 1), this.t, m[2], m[3]);
        const dx = X - m[0], dy = Y - m[1], q = Math.exp(-(dx * dx + dy * dy) / 0.07), l = Math.hypot(dx, dy) || 1; X += dx / l * q * 0.34; Y += dy / l * q * 0.34;       // it leans away from the cursor
        if (still) { p[j] = X; p[j + 1] = Y; continue; }
        p[j + 2] += ((X - p[j]) * 120 - p[j + 2] * 13) * h; p[j + 3] += ((Y - p[j + 1]) * 120 - p[j + 3] * 13) * h; p[j] += p[j + 2] * h; p[j + 1] += p[j + 3] * h;
      }
      c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h); c.translate(this.w / 2, this.h / 2); c.lineJoin = c.lineCap = 'round';
      const run = (a, b) => { c.beginPath(); for (let i = a; i < b; i++) c.lineTo(p[i * 4] * s, p[i * 4 + 1] * s); c.stroke(); };
      c.lineWidth = 1.7; c.strokeStyle = '#e8e8e2'; run(0, N);
      const b = Math.floor((this.t * 0.11 % 1) * (N - 46)), e = (b + 45) * 4; c.strokeStyle = c.fillStyle = this.color; c.lineWidth = 2.6; run(b, b + 46); c.beginPath(); c.arc(p[e] * s, p[e + 1] * s, 5, 0, TAU); c.fill();
    }
  };
})();
