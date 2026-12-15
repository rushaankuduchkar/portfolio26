/* ------------------------------------------------------------------
   THE TIN. Radhe Shyam Bakery, folded out of the flat artwork.

   The lid, back panel and side wrap are cut from the two option files.
   Scrolling folds option one into a real 3D tin, opens it, throws the
   biscuits out, reprints the tin as option two and unfolds it again.

   Units are the artwork's own: the board is 2576 x 1125.
   ------------------------------------------------------------------ */
(() => {
  const { clamp, mix, ease, hash, TAU } = window.RK, PI = Math.PI;
  const smooth = (a, b, v) => { const q = clamp((v - a) / (b - a)); return q * q * (3 - 2 * q); };
  const keys = (v, ...k) => { let i = 0; while (i < k.length - 2 && v > k[i + 1][0]) i++; return mix(k[i][1], k[i + 1][1], smooth(k[i][0], k[i + 1][0], v)); };

  /* when each thing happens, as a share of the scroll */
  const CUE = { fold: [0.05, 0.25], open: [0.4, 0.47], out: [0.43, 0.54], reprint: [0.48, 0.58], back: [0.58, 0.69], shut: [0.67, 0.73], unfold: [0.82, 0.97] };

  const BODY = { w: 820, h: 446, r: 50, d: 201 }, LID = { w: 851, h: 473, r: 57, t: 30 }, BACK = { w: 746, h: 460, r: 47 }, WRAP = { w: 2288, h: 190, a: -372 };
  const PERIM = 2 * (BODY.w + BODY.h) - 8 * BODY.r + TAU * BODY.r, COLS = 260;

  /* the biscuits, packed in layers up to the rim: [across, down, height, how untidy]. The top ones fly out, the rest stay so the tin is never empty */
  const SIZE = 72, PILE = [[5, 2, 0, .05], [6, 3, 34, .12], [5, 2, 66, .22], [6, 2, 88, .4]].flatMap(([nx, ny, z, mess], l) => Array.from({ length: nx * ny }, (_, i) => {
    const s = l * 50 + i, j = (k) => (hash(s, k) - .5) * mess;
    return { x: (i % nx - (nx - 1) / 2) * 133 + j(11) * 60, y: (Math.floor(i / nx) - (ny - 1) / 2) * 148 + j(12) * 60, z: z + hash(s, 13) * 8, rx: j(14) * 1.5, ry: j(15) * 1.5, rz: hash(s, 16) * TAU, flies: l > 1 };
  })); PILE.filter((b) => b.flies).forEach((b, i) => { b.n = i; });

  /* ---------- small matrix kit, column major ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const SC = (s) => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
  const chain = (...m) => m.reduce(mul);

  const VERT = `
    attribute vec3 aP, aN; attribute vec2 aU;
    uniform mat4 uVP, uM; varying vec3 vN, vW; varying vec2 vU;
    void main() { vec4 w = uM * vec4(aP, 1.); vW = w.xyz; vN = mat3(uM) * aN; vU = aU; gl_Position = uVP * w; }`;
  const FRAG = `
    precision highp float;
    uniform sampler2D uA, uB; uniform vec3 uEye; uniform vec2 uHalf; uniform float uKind, uWipe, uFold, uFade, uRad;
    varying vec3 vN, vW; varying vec2 vU;
    float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    float studio(vec3 r) { float a = atan(r.y, r.z + .0001); return .42 + .5 * smoothstep(.2, 1., sin(a * 3. + r.x * 1.6)) + .42 * smoothstep(.55, .95, r.y) + .2 * smoothstep(.2, .9, r.x); }
    void main() {
      vec3 n = normalize(vN), e = normalize(uEye - vW); bool inside = dot(n, e) < 0.; if (inside) n = -n;
      float env = studio(reflect(-e, n)); vec3 steel = mix(vec3(.36, .37, .4), vec3(.95, .95, .97), clamp(env, 0., 1.)), col;
      float lit = .6 + .4 * clamp(n.z * .86 + n.y * .42 + n.x * .12 + .14, 0., 1.);
      if (uKind > 3.5) col = steel;
      else if (uKind > 2.5) {
        vec3 t = texture2D(uA, vU * .47 + .5).rgb; float r = length(vU); vec3 side = vec3(.74, .47, .2);
        col = mix(t, side, smoothstep(.9, 1., r) * .75) * mix(.5, 1.12, clamp(n.z * .6 + n.y * .5 + .35, 0., 1.));
      } else if (inside) { col = steel * mix(.5, .8, clamp(vN.y * -.5 + .5, 0., 1.)); }
      else {
        vec2 uv = vU; float m = 0.;
        if (uKind > .5 && uKind < 1.5) { uv = vU / uHalf * .5; uv.y = -uv.y; uv += .5; m = smoothstep(-1., .6, box(vU, uHalf, uRad)); }
        float edge = (uKind > 1.5 ? uv.x : uv.y) + sin(uv.x * 19. + uv.y * 7.) * .018, w = smoothstep(edge - .004, edge + .004, uWipe * 1.1 - .04);
        vec3 a = texture2D(uA, uv).rgb, b = texture2D(uB, uv).rgb;
        a = mix(a, vec3(.133, .165, .329), m); b = mix(b, vec3(.812, .714, .592), m); col = mix(a, b, w);
        float seam = exp(-abs(edge - uWipe * 1.1 + .04) * 60.) * step(.001, uWipe) * step(uWipe, .999);
        float rim = 0.; if (uKind < .5) { vec2 p = (uv - .5) * vec2(851., 473.); rim = smoothstep(-21., -18., box(p, vec2(425.5, 236.5), 57.)); }
        vec3 print = col * lit + pow(clamp(env - .55, 0., 1.), 2.) * .14;
        col = mix(col, mix(print, col * .35 + steel * .66, rim), uFold); col += vec3(1., .72, .38) * seam;
      }
      gl_FragColor = vec4(col, 1.) * uFade;
    }`;

  let artReady = null;
  function loadArt() {
    return artReady || (artReady = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/js/tin-art.js'; s.onload = ok; s.onerror = no; document.head.append(s); })
      .then(() => Promise.all(Object.entries(window.TIN_ART).map(([k, src]) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok([k, i]); i.onerror = no; i.src = src; }))))
      .then(Object.fromEntries));
  }

  /* a rounded plate lying in xy, with an optional skirt running backwards */
  function plate(w, h, r, uv) {
    const p = [0, 0, 0], n = [0, 0, 1], u = [...uv(0, 0)], idx = [], k = 9; let c = 0;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => { for (let i = 0; i <= k; i++) { const a = (q + i / k) * PI / 2, x = sx * (w / 2 - r) + Math.cos(a) * r, y = sy * (h / 2 - r) + Math.sin(a) * r; p.push(x, y, 0); n.push(0, 0, 1); u.push(...uv(x, y)); c++; } });
    for (let i = 0; i < c; i++) idx.push(0, 1 + i, 1 + (i + 1) % c);
    return { p, n, u, idx };
  }
  function skirt(w, h, r, t) {
    const rim = plate(w, h, r, () => [0, 0]).p.slice(3), p = [], n = [], u = [], idx = [], c = rim.length / 3, k = 9;
    for (let i = 0; i < c; i++) { const a = (Math.floor(i / (k + 1)) + (i % (k + 1)) / k) * PI / 2; for (const z of [0, -t]) { p.push(rim[i * 3], rim[i * 3 + 1], z); n.push(Math.cos(a), Math.sin(a), 0); u.push(0, 0); } const j = (i + 1) % c; idx.push(i * 2, i * 2 + 1, j * 2, j * 2, i * 2 + 1, j * 2 + 1); }
    return { p, n, u, idx };
  }
  function biscuit() {
    const ring = [[0, .2, 0, 1], [.5, .2, .05, 1], [.82, .17, .3, .95], [.96, .09, .8, .6], [1, 0, 1, 0], [.96, -.09, .8, -.6], [.82, -.17, .3, -.95], [0, -.19, 0, -1]], p = [], n = [], u = [], idx = [], k = 44;
    ring.forEach(([r, z, nr, nz]) => { for (let i = 0; i <= k; i++) { const a = i / k * TAU, q = r * (1 + Math.sin(a * 9) * .008 + Math.sin(a * 17 + 1) * .007); p.push(Math.cos(a) * q, Math.sin(a) * q, z); n.push(Math.cos(a) * nr, Math.sin(a) * nr, nz); u.push(Math.cos(a) * r, -Math.sin(a) * r); } });
    for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < k; i++) { const a = j * (k + 1) + i, b = a + k + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    return { p, n, u, idx };
  }

  /* how far the wrap has turned by the time it has travelled u along the tin */
  function turn(u) {
    const s = Math.sign(u), long = BODY.w / 2 - BODY.r, arc = BODY.r * PI / 2, short = BODY.h - 2 * BODY.r; let d = Math.abs(u) - long, a = 0, side = short;
    while (d > 0) { a += clamp(d / arc) * PI / 2; d -= arc + side; side = side === short ? BODY.w - 2 * BODY.r : short; }
    return a * s;
  }

  class Tin {
    /* progress: () => 0..1, or nothing to let the tin play by itself */
    constructor(canvas, { progress, onframe, onready, onfail, size, room } = {}) {
      this.room = room; this.shift = 0;
      this.canvas = canvas; this.size = size; this.progress = progress; this.onframe = onframe; this.t = 0; this.p = progress ? progress() : 0.3; this.born = 0;
      this.look = [0, 0]; this.lookAt = [0, 0]; this.turnBy = [0, 0]; this.spin = [0, 0]; this.grab = null; this.scene = {};
      const gl = this.gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
      if (!gl) { this.dead = true; if (onfail) onfail(); return; }
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; if (onfail && !this.gone) onfail(); });
      this.build(); this.resize();
      loadArt().then((art) => { if (this.dead) return; this.tex = {}; for (const k in art) this.tex[k] = this.texture(art[k]); if (onready) onready(); }).catch(() => { this.dead = true; if (onfail) onfail(); });
    }
    build() {
      const gl = this.gl, pr = this.pr = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); });
      ['aP', 'aN', 'aU'].forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr); gl.useProgram(pr);
      this.u = {}; for (const n of ['uVP', 'uM', 'uA', 'uB', 'uEye', 'uHalf', 'uKind', 'uWipe', 'uFold', 'uFade', 'uRad']) this.u[n] = gl.getUniformLocation(pr, n);
      gl.uniform1i(this.u.uA, 0); gl.uniform1i(this.u.uB, 1); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const m = (d) => { const o = { p: gl.createBuffer(), n: gl.createBuffer(), u: gl.createBuffer(), i: gl.createBuffer(), c: d.idx.length }; this.fill(o, d); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(d.idx), gl.STATIC_DRAW); return o; };
      this.lid = m(plate(LID.w, LID.h, LID.r, (x, y) => [x / LID.w + .5, .5 - y / LID.h])); this.rim = m(skirt(LID.w, LID.h, LID.r, LID.t)); this.bis = m(biscuit());
      this.back = m(plate(BACK.w, BACK.h, BACK.r, (x, y) => [x, y]));
      const w = this.strip = { p: new Float32Array((COLS + 1) * 6), n: new Float32Array((COLS + 1) * 6), u: new Float32Array((COLS + 1) * 4), idx: [] };
      for (let i = 0; i <= COLS; i++) { w.u.set([i / COLS, 0, i / COLS, 1], i * 4); if (i < COLS) w.idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
      this.wrap = m(w);
    }
    fill(o, d) { const gl = this.gl; for (const k of ['p', 'n', 'u']) { gl.bindBuffer(gl.ARRAY_BUFFER, o[k]); gl.bufferData(gl.ARRAY_BUFFER, d[k] instanceof Float32Array ? d[k] : new Float32Array(d[k]), gl.DYNAMIC_DRAW); } }
    texture(im) {
      const gl = this.gl, t = gl.createTexture(), pot = (v) => Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 2 ** Math.round(Math.log2(v))), c = document.createElement('canvas');
      c.width = pot(im.width); c.height = pot(im.height * 1.3); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return t;
    }
    resize() { const c = this.canvas, d = Math.min(devicePixelRatio || 1, 2); [this.w, this.h] = this.size ? this.size() : [c.clientWidth || 1, c.clientHeight || 1]; c.width = Math.round(this.w * d); c.height = Math.round(this.h * d); }
    destroy() { this.gone = this.dead = true; const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }

    /* the hand */
    move(x, y) {
      this.lookAt = [x / this.w - .5, y / this.h - .5];
      if (this.grab) { const dx = x - this.grab[0], dy = y - this.grab[1]; this.grab = [x, y]; this.turnBy[0] += dx * .009; this.turnBy[1] = clamp(this.turnBy[1] + dy * .007, -1.1, 1.1); this.spin = [dx * .009, dy * .004]; }
    }
    press(x, y) { this.grab = [x, y]; }
    lift() { this.grab = null; }

    bend(p, k) {                                         // curl the flat wrap around the tin
      const w = this.strip, len = WRAP.w * k, du = len / COLS, u0 = -len / 2 - WRAP.a * k, h = WRAP.h * k / 2, at = Math.round(-u0 / du), X = [], Z = [];
      X[at] = u0 + at * du; Z[at] = 0;
      for (let i = at; i < COLS; i++) { const a = turn(u0 + (i + .5) * du) * p; X[i + 1] = X[i] + Math.cos(a) * du; Z[i + 1] = Z[i] - Math.sin(a) * du; }
      for (let i = at; i > 0; i--) { const a = turn(u0 + (i - .5) * du) * p; X[i - 1] = X[i] - Math.cos(a) * du; Z[i - 1] = Z[i] + Math.sin(a) * du; }
      for (let i = 0; i <= COLS; i++) { const a = turn(u0 + i * du) * p, s = Math.sin(a), c = Math.cos(a); w.p.set([X[i], h, Z[i], X[i], -h, Z[i]], i * 6); w.n.set([s, 0, c, s, 0, c], i * 6); }
      this.fill(this.wrap, w);
    }
    paint(mesh, M, kind, a, b) {
      const gl = this.gl, u = this.u; gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uKind, kind);
      if (a) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b || a); }
      ['p', 'n', 'u'].forEach((k, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, mesh[k]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i < 2 ? 3 : 2, gl.FLOAT, false, 0, 0); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.i); gl.drawElements(gl.TRIANGLES, mesh.c, gl.UNSIGNED_SHORT, 0);
    }

    frame(dt) {
      this.t += dt; const auto = !this.progress, want = auto ? mix(.3, .76, .5 - .5 * Math.cos(this.t * .32)) : this.progress();
      this.p += (want - this.p) * ease(dt, auto ? 60 : 7); const p = this.p;
      const inK = smooth(CUE.fold[0], CUE.fold[1], p), outK = smooth(CUE.unfold[0], CUE.unfold[1], p), raw = p < .5 ? clamp((p - CUE.fold[0]) / (CUE.fold[1] - CUE.fold[0])) : 1 - clamp((p - CUE.unfold[0]) / (CUE.unfold[1] - CUE.unfold[0])), fold = p < .5 ? inK : 1 - outK;
      const second = p > .5, wipe = smooth(...CUE.reprint, p), open = smooth(...CUE.open, p) * (1 - smooth(...CUE.shut, p)), air = smooth(...CUE.out, p) * (1 - smooth(...CUE.back, p));
      const unit = this.layout(fold, second); this.view *= 1 + open * .16;
      if (this.onframe) this.onframe({ p, wipe, fold, unit });
      if (!this.tex || this.dead) return;
      const e = this.born = Math.min(1, this.born + dt / 1.7);
      const gl = this.gl, u = this.u, k = ease(dt, 5); this.look[0] += (this.lookAt[0] - this.look[0]) * k; this.look[1] += (this.lookAt[1] - this.look[1]) * k;
      if (!this.grab) { this.turnBy[0] += this.spin[0]; this.turnBy[1] += this.spin[1]; const f = Math.exp(-dt * 2.6); this.spin[0] *= f; this.spin[1] *= f; const home = ease(dt, fold > .98 ? .35 : 5); this.turnBy[0] -= (this.turnBy[0] - Math.round(this.turnBy[0] / TAU) * TAU) * home; this.turnBy[1] -= this.turnBy[1] * home; }

      /* the tin as a whole */
      const yaw = keys(p, [CUE.fold[0], 0], [.24, -.55], [.39, TAU - .3], [.48, TAU - .16], [.66, TAU + .2], [.71, TAU + .42], [.77, TAU + .34], [.86, TAU * 2 - .4], [.95, TAU * 2]) + this.look[0] * mix(.1, .5, fold) + this.turnBy[0] * fold;
      const pitch = keys(p, [CUE.fold[0], 0], [.2, -.5], [.31, .12], [.41, -.72], [.68, -.72], [.74, -.12], [.78, -.1], [.86, -.35], [.95, 0]) + this.look[1] * mix(.06, .35, fold) + this.turnBy[1] * fold;
      const bob = Math.sin(this.t * 1.1) * 10 * fold, G = chain(T(0, bob - open * 230, 0), RX(pitch), RY(yaw), RZ(Math.sin(this.t * .7) * .02 * fold));
      const L = this.flat, o = second ? 1 : 0, lift = Math.sin(clamp(raw) * PI), ent = (d) => { const q = 1 - clamp(e * 1.5 - d); return q * q * q; };
      const step = (a, b) => smooth(a, b, raw);

      gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pr);
      const fov = 28 * PI / 180, f = 1 / Math.tan(fov / 2), near = 60, far = 12000, z = this.view / 2 * f, a = this.w / this.h;
      const P = new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
      gl.uniformMatrix4fv(u.uVP, false, mul(P, T(0, this.shift, -z))); gl.uniform3f(u.uEye, 0, -this.shift, z); gl.uniform1f(u.uWipe, wipe); gl.uniform1f(u.uFold, fold); gl.uniform1f(u.uFade, 1); gl.uniform1f(u.uRad, 46);

      /* back panel: turns round and slides behind */
      let q = step(0, .55), grow = step(.35, .75); const bs = mix(1, .93, grow); gl.uniform2f(u.uHalf, BACK.w / 2 * bs, BACK.h / 2 * bs);
      this.fill(this.back, plate(mix(BACK.w, BODY.w, grow), mix(BACK.h, BODY.h, grow), mix(BACK.r, BODY.r, grow), (x, y) => [x, y]));
      let en = ent(.18); this.paint(this.back, chain(G, T(mix(L.back[o][0], 0, q) + en * 2200, mix(L.back[o][1], 0, q) + en * 500, mix(0, -BODY.d / 2, q) - lift * 260 * (1 - step(.55, .9)) + en * 900), RY(q * PI + en * 2.4)), 1, this.tex.back1, this.tex.back2);

      /* side wrap: stands up, then curls round */
      q = step(.1, .6); const ks = mix(L.k, PERIM / WRAP.w, q); this.bend(step(.22, .8), ks); en = ent(.34);
      this.paint(this.wrap, chain(G, T(mix(L.wrap[o][0] + WRAP.a * ks, 0, q), mix(L.wrap[o][1], -BODY.h / 2, q) - en * 1700, en * 700), RX(q * PI / 2 - en * 1.8)), 2, this.tex.strip1, this.tex.strip2);

      /* lid: last on, first off, hinged along its far edge */
      q = step(.3, 1); en = ent(0); const land = q * BODY.d / 2 + Math.sin(q * PI) * 420;
      const M = chain(G, T(mix(L.lid[o][0], 0, q) - en * 2200, mix(L.lid[o][1], 0, q) + en * 300, land + en * 900 + q * 8), RY(-en * 2.6 + Math.sin(q * PI) * .5), T(0, LID.h / 2, 0), RX(-open * 1.95), T(0, -LID.h / 2, 0));
      this.paint(this.lid, M, 0, this.tex.lid1, this.tex.lid2); if (fold > .02 || en > 0) this.paint(this.rim, M, 4);

      /* biscuits: packed, thrown, orbiting, packed again */
      if (open > .01) PILE.forEach((b, i) => {
        const own = b.flies ? clamp(air * 1.5 - hash(i, 2) * .5) : 0, j = own * own * (3 - 2 * own), slot = chain(G, T(b.x, b.y, b.z), RX(b.rx), RY(b.ry), RZ(b.rz));
        const an = (b.n || 0) * 2.39996 + this.t * .34 + p * 7, w = Math.min(this.view * a * .5, 900) * (.5 + hash(i, 5) * .45), h = this.view * (.24 + hash(i, 6) * .19);
        const x = mix(slot[12], Math.cos(an) * w + this.look[0] * -160, j), y = mix(slot[13], Math.sin(an) * h + this.look[1] * 120, j) + Math.sin(j * PI) * 150, zz = mix(slot[14], Math.sin(an * 2 + i) * 330 + 260, j);
        const rest = slot.slice(); rest[12] = rest[13] = rest[14] = 0; const tw = j * (this.t * (.5 + hash(i, 8)) + i);
        this.paint(this.bis, chain(T(x, y, zz), rest, RX(tw), RY(tw * .7), SC(SIZE * mix(1, 1 + hash(i, 9) * .7, j) * smooth(0, .25, open))), 3, this.tex.biscuit);
      });
    }
    /* where the flat pieces lie, and how much of the world the window shows */
    layout(fold, second) {
      const a = this.w / this.h, tall = a < 1;
      this.flat = tall ? { lid: [[0, 300], [0, 300]], back: [[0, -205], [0, -205]], wrap: [[0, -520], [0, -520]], k: .39 }
        : { lid: [[-714, 152], [-687, 147]], back: [[184, 152], [214, 154]], wrap: [[6, -279], [38, -279]], k: 1 };
      let flat = tall ? Math.max(960 / a, 1180) : Math.max(2500 / a, 1330), mid = 0; const solid = Math.max(1180, 1120 / a);
      if (tall && this.room) { const [t, b] = this.room(second), gap = Math.max(120, b - t); flat = Math.max(960 / a, 1120 * this.h / gap); mid = (.5 - (t + b) / 2 / this.h) * flat + 13; }   // the laid-out pieces are 1090 tall, centred on -13
      this.shift = mid * (1 - fold); this.view = mix(flat, solid, fold); return this.h / flat;
    }
  }
  window.RK.Tin = Tin;
})();
