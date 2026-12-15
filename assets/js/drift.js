/* ------------------------------------------------------------------
   THE BACKDROP. One small piece from each project (a ring, a half moon,
   a tile, a petal, a biscuit...) floats behind the whole portfolio.
   They drift, lag behind the scroll, and step aside for the cursor.

   ROOM   screen area, in square pixels, for each piece (smaller = busier)
   ------------------------------------------------------------------ */
(() => {
  const ROOM = 44000, { clamp, TAU } = window.RK;
  const KIND = [                                          // [colour, drawing inside a circle of radius 1]
    ['#5b8cff', (c) => { c.arc(0, 0, 1, 0, TAU); c.moveTo(0.42, 0); c.arc(0, 0, 0.42, 0, TAU); }],                                 // Echoes: a ring
    ['#b4dc0a', (c) => { c.arc(0, 0, 1, 0, Math.PI); c.closePath(); }],                                                            // Savy Greentech: a half moon
    ['#f7941d', (c) => { c.moveTo(-0.8, -0.8); c.lineTo(0.8, -0.8); c.lineTo(0.8, 0.8); c.lineTo(-0.8, 0.8); c.closePath(); c.lineTo(0.8, 0.8); }],   // Ricardo: a cut tile
    ['#ff7a2e', (c) => { c.moveTo(0, -1.1); c.quadraticCurveTo(0.85, 0, 0, 1.1); c.quadraticCurveTo(-0.85, 0, 0, -1.1); }],         // Stillness in Sound: a petal
    ['#f2a32c', (c) => { c.moveTo(-1.6, 0); c.quadraticCurveTo(0, 0.5, 1.6, 0); c.moveTo(-1.6, 0.35); c.quadraticCurveTo(0, 0.85, 1.6, 0.35); }],     // The Cutting Threshold: two threads
    ['#76b7bd', (c) => { c.rect(-1.2, -0.5, 2.4, 1); c.moveTo(-0.25, 0); c.arc(-0.5, 0, 0.25, 0, TAU); c.moveTo(0.75, 0); c.arc(0.5, 0, 0.25, 0, TAU); }],   // Groovebox: a cassette
    ['#e3a857', (c) => { c.arc(0, 0, 0.9, 0, TAU); [[-0.3, -0.3], [0.35, -0.1], [-0.05, 0.4]].forEach(([x, y]) => { c.moveTo(x + 0.09, y); c.arc(x, y, 0.09, 0, TAU); }); }],   // Radhe Shyam: a biscuit
    ['#e0453a', (c) => { c.moveTo(-1.2, 0.3); c.lineTo(-0.6, -0.4); c.lineTo(0, 0.2); c.lineTo(0.6, -0.6); c.lineTo(1.2, 0.1); }],  // TuneWeaver: a tune
    ['#58b4d6', (c) => { c.moveTo(0.3, -1); c.arc(0, -1, 0.3, 0, TAU); c.moveTo(0.3, 0); c.arc(0, 0, 0.3, 0, TAU); c.moveTo(0.3, 1); c.arc(0, 1, 0.3, 0, TAU); }],   // Resonant Habitat: the node's lights
    ['#a9b04f', (c) => { c.moveTo(0, -1); c.lineTo(1, 0); c.lineTo(0, 1); c.lineTo(-1, 0); c.closePath(); c.moveTo(0.16, 0); c.arc(0, 0, 0.16, 0, TAU); }]          // Leopard of Gummalpur: a kolam knot
  ];
  window.RK.Drift = class {
    constructor() { this.w = innerWidth; this.h = innerHeight; this.hosts = []; this.make(); }
    make() {
      const n = Math.round(clamp(this.w * this.h / ROOM, 10, 34)), cols = Math.max(2, Math.round(Math.sqrt(n * this.w / this.h))), rows = Math.ceil(n / cols);
      this.p = Array.from({ length: n }, (_, i) => {       // spread evenly first, so they never bunch up
        const depth = 0.12 + Math.random() * 0.5;
        return { k: i % KIND.length, x: ((i % cols) + 0.15 + Math.random() * 0.7) / cols * this.w, y: (Math.floor(i / cols) + 0.15 + Math.random() * 0.7) / rows * this.h, vx: 0, vy: 0, a: Math.random() * TAU, va: (Math.random() - 0.5) * 0.35, r: (this.w < 700 ? 6 : 8) + depth * 22, depth, ph: Math.random() * TAU, t: Math.random() * 9 };
      });
    }
    add(host, strong) {                                    // put a layer behind a section
      const box = document.createElement('div'), c = document.createElement('canvas'); box.className = 'drift'; box.setAttribute('aria-hidden', 'true'); box.append(c); host.prepend(box);
      const o = { box, c, q: c.getContext('2d'), alpha: strong || 0.4 }; this.hosts.push(o); this.fit(o); return o;
    }
    drop(o) { this.hosts = this.hosts.filter((h) => h !== o); o.box.remove(); }
    fit(o) { const d = this.d = Math.min(devicePixelRatio || 1, 1.5); o.c.width = Math.round(this.w * d); o.c.height = Math.round(this.h * d); }
    resize() { const w = innerWidth, h = innerHeight; if (w !== this.w) { this.w = w; this.h = h; this.make(); } this.h = h; this.hosts.forEach((o) => this.fit(o)); }
    step(dt, scrolled, mx, my) {
      const s = dt * 60; this.p.forEach((p) => {
        p.t += dt; const dx = p.x - mx, dy = p.y - my, q = dx * dx + dy * dy, R = 150; if (q < R * R && q > 1) { const l = Math.sqrt(q), k = (1 - l / R) * 0.5 * s; p.vx += dx / l * k; p.vy += dy / l * k; p.va += (dx > 0 ? 1 : -1) * k * 0.02; }
        const f = Math.pow(0.95, s); p.vx *= f; p.vy *= f; p.va = clamp(p.va, -1.4, 1.4); p.va += (Math.sign(p.va || 1) * 0.16 - p.va) * 0.012 * s;
        p.x += p.vx * s + Math.sin(p.t * 0.31 + p.ph) * 9 * dt * (1 + p.depth); p.y += p.vy * s - (5 + p.depth * 12) * dt - clamp(scrolled, -160, 160) * p.depth * 0.55; p.a += (p.va + clamp(scrolled, -60, 60) * 0.02) * dt;
        const m = p.r * 2; if (p.y < -m) { p.y += this.h + m * 2; p.x = Math.random() * this.w; } else if (p.y > this.h + m) { p.y -= this.h + m * 2; p.x = Math.random() * this.w; } if (p.x < -m) p.x += this.w + m * 2; else if (p.x > this.w + m) p.x -= this.w + m * 2;
      });
    }
    draw(o) {
      const c = o.q, r = o.c.getBoundingClientRect(); c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h); c.lineCap = c.lineJoin = 'round';
      this.p.forEach((p) => {
        const x = p.x - r.left, y = p.y - r.top; if (y < -60 || y > this.h + 60) return; const [col, path] = KIND[p.k];
        c.save(); c.translate(x, y); c.rotate(p.a); c.scale(p.r, p.r); c.beginPath(); path(c); c.globalAlpha = o.alpha * (this.w < 700 ? 0.68 : 1) * (0.45 + p.depth); c.strokeStyle = col; c.lineWidth = 1.5 / p.r; c.stroke(); c.restore();
      });
    }
  };
})();
