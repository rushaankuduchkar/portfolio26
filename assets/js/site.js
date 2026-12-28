/* ------------------------------------------------------------------
   THE PAGE. One animation loop drives everything; each part only works
   while it is on screen.
   ------------------------------------------------------------------ */
const TUNE = {
  windowEvery: 2.8,       // seconds each landing window stays wide before the next takes its turn
  marqueeSpeed: 70        // px per second at rest
};

(() => {
  const { Stage, Tin, Line, Blossom, Drift, Sound, clamp, mix, ease, hash } = window.RK;
  const WORLDS = window.WORLDS, SKILLS = window.SKILLS, N = WORLDS.length;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = root.classList.contains('calm');
  const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!hover) WORLDS.forEach((w) => { if (w.hint) w.hint = w.hint.replace(/^Click/, 'Tap'); });   // touch screens
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = (id) => WORLDS.find((w) => w.id === id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const pad = (n) => String(n).padStart(2, '0');

  let vw = innerWidth, vh = innerHeight;
  const P = { x: vw * 0.62, y: vh * 0.36, lx: vw * 0.62, ly: vh * 0.36, sx: vw * 0.62, sy: vh * 0.36, pace: 0 };
  const scroll = { y: scrollY, v: 0 };
  const seen = new Map();                               // element -> is it near the viewport?
  const watch = new IntersectionObserver((es) => es.forEach((e) => seen.set(e.target, e.isIntersecting)), { rootMargin: '12% 0px' });
  const track = (e) => { seen.set(e, false); watch.observe(e); return e; };

  /* ================= reveals ================= */
  $$('[data-split]').forEach((h) => {
    let k = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType !== 3) return walk(n);
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) { if (w) f.append(' '); return; }
        const o = el('span', 'w'), i = el('span'); i.textContent = w; i.style.setProperty('--k', k++); o.append(i); f.append(o);
      });
      n.replaceWith(f);
    });
    walk(h);
  });
  const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { threshold: 0.15 });
  $$('[data-split], .rv').forEach((e) => reveal.observe(e));

  /* ================= colour in focus ================= */
  const focusColor = (hex) => root.style.setProperty('--tint', hex);
  /* text laid on a project's colour: near-black where it reads at 4.5:1, bone where the colour is too deep for it */
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const onColor = (hex) => ((lum(hex) + 0.05) / (lum('#0b0b0b') + 0.05) >= 4.5 ? '#0b0b0b' : '#e8e8e2');

  /* ================= landing: a sentence with three live windows in it, one project from each category ================= */
  const SHOWS = ['echoes', 'savy-greentech', 'stillness-sound'];      // interfaces, identities, new media
  const live = (w, canvas, size) => w.tin ? new Tin(canvas, { size, onready: calm ? () => runPile(1) : null }) : new Stage(canvas, w.id, { centred: true, live: false, size });
  const hero = track($('#top')), say = $('#say'), L = { t: 0, at: 0, on: -1, held: false };
  const paneSize = () => { const f = parseFloat(getComputedStyle(say).fontSize); return [Math.round(f * 6.4), Math.round(f * 1.5)]; };
  const wins = $$('.win', say).map((a, i) => {
    const w = byId(SHOWS[i]), c = el('canvas'), k = { w, a, c, own: $$(`[data-w="${i}"]`, say) }; c.setAttribute('aria-hidden', 'true'); a.append(c);
    a.href = '#world/' + w.id; a.dataset.tag = w.title; a.setAttribute('aria-label', `Open ${w.title}, ${w.kind}`); a.style.setProperty('--paper', w.paper); a.style.setProperty('--k', i);
    k.stage = live(w, c, paneSize);
    k.own.forEach((e) => { if (hover) { e.addEventListener('pointerenter', () => { L.held = true; lead(i); }); e.addEventListener('pointerleave', () => { L.held = false; L.at = L.t; lead(i); }); } });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { L.held = true; lead(i); } }); a.addEventListener('blur', () => { L.held = false; L.at = L.t; lead(i); });
    a.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); k.stage.move(e.clientX - r.left, e.clientY - r.top); });
    return k;
  });
  function lead(i) {
    if (i !== L.on) focusColor(wins[i].w.color);
    L.on = i; wins.forEach((k, j) => k.own.forEach((e) => e.classList.toggle('on', j === i))); say.classList.toggle('held', L.held);
  }
  function runHero(dt) {
    L.t += dt; if (!L.held && L.t - L.at > TUNE.windowEvery) { L.at = L.t; lead((L.on + 1) % wins.length); }      // left alone, they take turns to open wide
    wins.forEach((k) => k.stage.frame(dt));
  }
  function sizeHero() { const [w, h] = paneSize(); wins.forEach((k) => { k.c.style.width = w + 'px'; k.c.style.height = h + 'px'; k.stage.resize(); if (calm) for (let i = 0; i < 160; i++) k.stage.frame(0.03); }); }

  /* ================= marquee ================= */
  const mq = $('#marquee'), names = Object.values(SKILLS).flatMap((g) => g.items.map((i) => i[0]));
  mq.innerHTML = [...names, ...names].map((n) => `<span>${esc(n)}</span>`).join(''); track(mq.parentNode);
  let mx = 0, mw = 0;
  function runMarquee(dt) {
    mx += (TUNE.marqueeSpeed + Math.abs(scroll.v) * 0.55) * dt * (scroll.v < -40 ? -1 : 1);
    if (mw) mx = ((mx % mw) + mw) % mw;
    mq.style.transform = `translate3d(${-mx}px,0,0) skewX(${clamp(scroll.v / 160, -14, 14).toFixed(2)}deg)`;
  }

  /* ================= index: a stack of sheets that riffles open ================= */
  const pile = track($('#index-list')), K = { strip: 60, body: 380, open: 2, moving: true, all: true };
  const cards = $$('li', pile).map((li, i) => {
    const w = WORLDS[i], a = $('a', li), c = el('canvas'); li.style.setProperty('--c', w.color); li.style.setProperty('--on', onColor(w.color)); li.style.setProperty('--paper', w.paper); c.setAttribute('aria-hidden', 'true'); a.append(c, el('p', 'sheet-line', esc(w.line)), el('b', 'sheet-go', 'Open project'));
    const card = { li, a, c, w, i, y: 0, v: 0, x: 0, vx: 0, off: false, stage: null };
    if (hover) li.addEventListener('pointerenter', () => openCard(i)); a.addEventListener('focus', () => openCard(i));
    a.addEventListener('pointerdown', () => { card.was = K.open === i; });
    a.addEventListener('click', (e) => { if (!hover && e.detail && !card.was) { e.preventDefault(); e.stopPropagation(); Sound.ui('tap'); openCard(i); placePile(); const y = pile.getBoundingClientRect().top + card.to; if (y < 84 || y + K.strip + K.body > vh) scrollBy({ top: y - 84, behavior: calm ? 'auto' : 'smooth' }); } });      // touch: first tap opens the sheet and keeps it in view
    c.addEventListener('pointermove', (e) => card.stage && card.stage.move(e.offsetX, e.offsetY));
    return card;
  });
  $$('[data-filter]').slice(1).forEach((b) => {          // markers: the first sheet of every topic names it, just left of the kind of project; on phones, where the kind is hidden, as a tab above the sheet
    const c = cards.find((k) => k.li.dataset.cat === b.dataset.filter); if (!c) return;
    const name = esc(b.textContent); $('em', c.a).prepend(el('i', 'mark-in', name)); c.a.append(el('i', 'mark', name)); c.mark = true;
  });
  pile.classList.add('marked');
  function openCard(i) {
    if (cards[i].off || (K.open === i && cards[i].stage)) return; K.open = i; K.moving = true; const k = cards[i];
    cards.forEach((c) => c.li.classList.toggle('open', c.i === i)); if (!k.stage) k.stage = live(k.w, k.c);
    if (seen.get(pile)) focusColor(k.w.color);
    if (calm) runPile(1);
  }
  function sizePile() {
    K.strip = Math.round(clamp(vh * 0.068, 50, 78)); K.body = Math.round(clamp(vh * 0.6, 250, Math.min(vw * 0.86 + 92, 660))); pile.style.setProperty('--strip', K.strip + 'px'); pile.style.setProperty('--body', K.body + 'px');
    K.tab = Math.round(K.strip * 0.5); pile.style.setProperty('--tab', K.tab + 'px');
    cards.forEach((c) => { if (c.stage) c.stage.resize(); }); K.moving = true; placePile(); if (calm) { cards[K.open].stage ? runPile(1) : openCard(K.open); }
  }
  function placePile() { let y = 0; cards.forEach((c) => { if (c.mark && K.all) y += y ? Math.round(K.tab * 0.8) : K.tab; c.to = y; if (!c.off) y += K.strip + (c.i === K.open ? K.body : 0); }); pile.style.height = y + 'px'; }
  function runPile(dt) {
    const top = cards[K.open]; if (!top.stage) return openCard(K.open); if (calm) for (let i = 0; i < 160; i++) top.stage.frame(0.03); else top.stage.frame(dt);
    if (!K.moving) return; placePile(); let far = 0; const h = Math.min(dt, 0.034) / 2;
    cards.forEach((c) => {
      const tx = c.off ? vw * 1.15 * (c.i % 2 ? 1 : -1) : 0; if (calm) { c.y = c.to; c.x = tx; } else for (let n = 0; n < 2; n++) { const lag = 1 / (1 + Math.abs(c.i - K.open) * 0.09); c.v += ((c.to - c.y) * 190 * lag - c.v * 19) * h; c.y += c.v * h; c.vx += ((tx - c.x) * 70 - c.vx * 15) * h; c.x += c.vx * h; }
      far = Math.max(far, Math.abs(c.to - c.y), Math.abs(c.v), Math.abs(tx - c.x)); c.li.style.visibility = c.off && Math.abs(tx - c.x) < vw * 0.12 ? 'hidden' : '';
      c.li.style.transform = `translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0) rotate(${(clamp(c.v * 0.0011, -2.4, 2.4) * (c.i % 2 ? 1 : -1) + c.x * 0.004).toFixed(3)}deg)`;
    });
    K.moving = far > 0.1;
  }
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter; K.all = f === 'all'; pile.classList.toggle('marked', K.all); $$('[data-filter]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    cards.forEach((c) => { c.off = f !== 'all' && c.li.dataset.cat !== f && c.li.dataset.also !== f; c.a.tabIndex = c.off ? -1 : 0; c.li.toggleAttribute('aria-hidden', c.off); if (c.off) c.li.setAttribute('aria-hidden', 'true'); });
    const left = cards.filter((c) => !c.off); $('#count').textContent = f === 'all' ? `${left.length} projects, 2022–2026` : `${left.length} project${left.length === 1 ? '' : 's'}`; K.moving = true;
    if (cards[K.open].off) openCard(left[0].i); else if (calm) runPile(1);
  }));

  /* ================= skills ================= */
  const ink = new Line(track($('#lab-line')));                // the one line that draws every skill (line.js)
  new ResizeObserver(() => { ink.resize(); if (calm) ink.frame(1, true); }).observe(ink.c);
  const groups = Object.keys(SKILLS), list = $('#lab'), LOGOS = window.LOGOS; let group = 0;
  const tabs = groups.map((g, i) => {
    const b = el('button'); b.type = 'button'; b.id = 'lab-tab-' + i; b.textContent = g; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'lab');
    b.addEventListener('click', () => openGroup(i));
    b.addEventListener('keydown', (e) => { const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: groups.length - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); const j = (k + groups.length) % groups.length; openGroup(j); tabs[j].focus(); });
    $('#lab-tabs').append(b); return b;
  });
  const logo = (n) => LOGOS[n] ? `<i class="logo" style="--c:${LOGOS[n].c}">${LOGOS[n].svg}</i>` : '';
  function openGroup(i) {
    group = i; tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    const g = SKILLS[groups[i]], tools = g.items.every((s) => LOGOS[s[0]]);
    list.setAttribute('aria-labelledby', 'lab-tab-' + i); $('#lab-note').textContent = g.note;
    list.className = 'lab-list swap' + (tools ? ' tools' : '');
    list.innerHTML = g.items.map((s, k) => `<button type="button" class="skill" data-k="${k}" style="--k:${k}">${tools ? logo(s[0]) : ''}<span>${esc(s[0])}</span></button>`).join('');
    pick(0);
  }
  function pick(k) {
    const [name, copy, links, apps = []] = SKILLS[groups[group]].items[k], btns = $$('.skill', list);
    if (btns[k].getAttribute('aria-pressed') === 'true') return;
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
    const read = $('.lab-read'); read.classList.remove('swap'); void read.offsetWidth; read.classList.add('swap');
    $('#lab-title').textContent = name; $('#lab-copy').textContent = copy;
    $('#lab-apps').innerHTML = apps.map((a) => `<li>${logo(a)}${esc(a)}</li>`).join('');
    $('#lab-links').innerHTML = links.map((id) => { const w = byId(id); return `<a href="${w ? '#world/' + id : id}"><img src="${w ? w.thumb : 'assets/thumbs/misty-lake.jpg'}" alt=""><span>${w ? esc(w.title) : 'Photography portfolio'}</span></a>`; }).join('');
    const lead = links.map(byId).find(Boolean), own = LOGOS[name] && /^#/.test(LOGOS[name].c) && LOGOS[name].c; ink.show(name, k, lead ? lead.color : own || '#f2a32c'); if (calm) ink.frame(1, true);
  }
  const skillAt = (e) => { const b = e.target.closest('.skill'); if (b) pick(+b.dataset.k); };
  list.addEventListener('click', skillAt); list.addEventListener('focusin', skillAt); if (hover) list.addEventListener('pointerover', skillAt);

  /* ================= cassette ================= */
  const groove = track($('#groovebox')), tapes = $$('.tape i'), reels = $$('.reel'), deck = $('#deck'); let spin = 0;
  const sketch = $('iframe', deck); let asleep = false;
  const letKeysGo = () => { if (document.activeElement === sketch) { sketch.blur(); window.focus(); } };      // the sketch lets wheels and swipes through; its keys come back to the page once it is scrolled past
  new IntersectionObserver(([e]) => { if (e.intersectionRatio < 0.5) letKeysGo(); }, { threshold: 0.5 }).observe(deck);
  function rest(away) {                                     // off screen, the sketch stops drawing unless it is playing its song
    if (away === asleep) return; try { const f = sketch.contentWindow; if (!f.noLoop || (away && f.eval('isAutoplaying'))) return; away ? f.noLoop() : f.loop(); asleep = away; } catch (e) { asleep = away; }
  }
  function runGroove(dt) {
    const r = groove.getBoundingClientRect(), p = clamp((vh - r.top) / (vh * 0.95));
    spin += dt * (18 + scroll.v * 0.32); reels.forEach((e) => { e.style.transform = `rotate(${spin.toFixed(1)}deg)`; });
    tapes.forEach((t, i) => { const q = clamp(p * 1.7 - i * 0.2); t.style.transform = `scaleX(${(1 - (1 - q) ** 3).toFixed(3)})`; });
    const b = deck.getBoundingClientRect(), q = clamp((vh - b.top) / (vh * 0.75)); deck.style.transform = `scale(${(0.82 + q * 0.18).toFixed(4)}) rotate(${((1 - q) * -5).toFixed(2)}deg)`;
  }

  /* ================= photography: a small window opens to the whole view; colour follows the cursor through the mist ================= */
  const photo = track($('#photography')), gate = $('#photo-gate'), spot = { x: 0.5, y: 0.6, t: 0 };
  function runPhoto(dt) {
    const top = photo.getBoundingClientRect().top, p = vw <= 620 ? clamp((vh * 0.8 - top) / (vh * 0.75)) : clamp((vh * 0.3 - top) / (vh * 0.95)),   // phones: fully open by the time it arrives, so the words rest on the picture
      q = p * p * (3 - 2 * p), g = gate.getBoundingClientRect(); spot.t += dt;
    const here = hover && q > 0.2 && P.y > g.top && P.y < g.bottom, tx = here ? (P.x - g.left) / g.width : 0.5 + Math.sin(spot.t * 0.4) * 0.3, ty = here ? (P.y - g.top) / g.height : 0.56 + Math.cos(spot.t * 0.53) * 0.2, k = ease(dt, here ? 6 : 1.6);
    spot.x += (tx - spot.x) * k; spot.y += (ty - spot.y) * k;
    gate.style.clipPath = `inset(${((1 - q) * 25).toFixed(2)}% ${((1 - q) * (vw < 700 ? 14 : 33)).toFixed(2)}% round ${((1 - q) * 16).toFixed(1)}px)`;
    gate.style.setProperty('--z', (1.22 - q * 0.22).toFixed(4)); gate.style.setProperty('--mx', (spot.x * 100).toFixed(2) + '%'); gate.style.setProperty('--my', (spot.y * 100).toFixed(2) + '%');
  }

  /* ================= about: the blossom (blossom.js) ================= */
  const tree = track($('#tree')), blossom = new Blossom(tree, { calm, small: vw < 700 });
  tree.addEventListener('click', (e) => { if (calm) return; const [x, y] = e.detail ? blossom.at(e) : [560, 300]; blossom.shake(x, y, e.detail ? 250 : 900); });

  /* ================= case studies ================= */
  const dlg = $('#case'), box = $('#case-scroll'); let stage = null, panel = null, panelSeen = false, openId = null, viaPage = false, origin = null, shots = [], caseIO = null, partIO = null, stageSeen = true;
  const shotHtml = (im, i) => `<figure class="shot${im.wide ? ' wide' : ''}${im.small ? ' small' : ''}"><button type="button" data-shot="${i}" aria-label="Enlarge: ${esc(im.alt)}"><img src="${im.src}" alt="${esc(im.alt)}" loading="lazy" decoding="async"${im.size ? ` width="${im.size[0]}" height="${im.size[1]}"` : ''}></button><figcaption>${esc(im.caption)}</figcaption></figure>`;
  function layout(images) {                              // first image wide, pairs after, no orphans
    if (images.some((i) => i.wide)) return images;
    return images.map((im, i) => ({ ...im, wide: !im.small && (i === 0 || (i === images.length - 1 && i % 2 === 1)) }));
  }
  /* films play in place, one at a time. Motion Graphics sorts them into parts, and its clients jump to their moment in the films */
  const frameHtml = (f) => `<div class="film-frame" data-film="${esc(f.id || '')}"><video src="${f.src}" poster="${f.poster}" preload="none" playsinline aria-label="${esc(f.title)}"></video><button type="button" class="film-go" aria-label="Play ${esc(f.title)}">Play<br>the film</button></div>`;
  const filmHtml = (f) => `<section class="film${f.tall ? ' tall' : ''}"><div class="film-copy"><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p><p class="film-time">${esc(f.length)}, with sound</p></div>${frameHtml(f)}</section>`;
  const recapHtml = (f) => `<figure class="recap">${frameHtml(f)}<figcaption><h4>${esc(f.title)}</h4><p>${esc(f.text)}</p><p class="film-time">${esc(f.length)}, with sound</p></figcaption></figure>`;
  const partHtml = (p, w) => {
    const names = Object.fromEntries(w.parts.flatMap((q) => [...(q.films || []), ...(q.recaps || [])]).map((f) => [f.id, f.title]));
    const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const moment = (n, [id, t, what]) => `<button type="button" class="moment" data-film="${id}" data-t="${t}" aria-label="${esc(`${what} for ${n}: play it in the ${names[id]}`)}"><span>${esc(what)}</span><small>${esc(names[id])}${t ? `, ${clock(t)}` : ''}</small></button>`;
    /* every brand is a name first; open one to see its pieces (one open at a time, see wireCase) */
    const client = ([n, at], i) => `<li><button type="button" class="client" aria-expanded="false" aria-controls="client-${i}"><span>${esc(n)}<span class="vh">, ${at.length} ${at.length === 1 ? 'piece' : 'pieces'}</span></span></button><div class="client-work" id="client-${i}"><div>${at.map((a) => moment(n, a)).join('')}</div></div></li>`;
    return `<section class="part" data-part="${p.id}" aria-labelledby="part-${p.id}"><header class="part-head"><h3 id="part-${p.id}">${esc(p.title)}</h3><p>${esc(p.text)}</p></header>${(p.films || []).map(filmHtml).join('')}${p.recaps ? `<div class="recaps">${p.recaps.map(recapHtml).join('')}</div>` : ''}${p.clients ? `<ul class="clients" style="--r4:${Math.ceil(p.clients.length / 4)};--r2:${Math.ceil(p.clients.length / 2)}">${p.clients.map(client).join('')}</ul>` : ''}</section>`;
  };
  const brandHtml = (b) => `<section class="brand" aria-label="Brand identity">
        <div class="brand-logo"><figure><img src="${b.logo}" alt="The logo in full: mark and name" width="803" height="964"></figure><div><h3>${esc(b.title)}</h3>${b.text.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>
        <div class="brand-colors">${b.colors.map(([n, hex, p], i) => `<div style="background:${hex};color:${i ? '#fff' : '#0b0b0b'}"><h4>${esc(n)}</h4><code>${hex}</code><p>${esc(p)}</p></div>`).join('')}</div>
        <div class="brand-type"><b aria-hidden="true">Aa</b><div><h4>${esc(b.type[0])}</h4><p>${esc(b.type[1])}</p><p class="abc" aria-hidden="true">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 1234567890</p></div></div></section>`;
  /* Ricardo Ceramica: three products as measured objects. Elevations share one scale, set in CSS as --cm */
  const flat = (f, w, h, alt) => `<img src="assets/ricardo/mockups/flat-${f}.webp" alt="${alt}" style="--w:${w};--h:${h}" loading="lazy" decoding="async">`;
  const dim = (n, up) => `<span class="dim${up ? ' up' : ''}" style="--n:${n}"><b>${n} cm</b></span>`;
  const scaleHtml = (w) => `<section class="scale"><h3>${esc(w.scaleTitle)}</h3><div class="scale-row">
        <figure><div class="scale-set">${dim(17, 1)}<div class="scale-end">${flat('frame', 11.9, 17, 'Photo frame, front view')}${dim(12)}</div><div class="scale-end">${flat('frame-side', 1, 17, 'Photo frame, side view')}${dim(1)}</div></div><figcaption>Photo frame</figcaption></figure>
        <figure><div class="scale-set">${dim(10, 1)}<div class="scale-end">${flat('asterisk', 10, 10, 'Asterisk paperweight, front view')}${dim(10)}</div>${dim(2, 1)}</div><figcaption>Asterisk paperweight</figcaption></figure>
        <figure><div class="scale-set">${dim(17, 1)}<div class="scale-end">${flat('tray', 17, 17, 'Tile playset, from above')}${dim(17)}</div></div><div class="scale-set">${dim(1, 1)}${flat('tray-side', 17, 1, 'Tile playset, front edge')}</div><figcaption>Tile playset</figcaption></figure>
      </div></section>`;
  const giftHtml = (g) => `<section class="gift"><div class="gift-top">
        <div class="gift-copy"><h3>${esc(g.title)}</h3><p>${esc(g.text)}</p><dl class="gift-dims">${g.dims.map(([n, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl><p><b>Finish.</b> ${esc(g.finish)}.</p><p>${esc(g.end)}</p></div>
        <div class="spin" data-spin="${g.spin}" role="slider" tabindex="0" aria-label="Turn the ${esc(g.title.toLowerCase())}" aria-valuemin="0" aria-valuemax="350" aria-valuenow="0" aria-valuetext="0 degrees"><canvas width="760" height="760" aria-hidden="true"></canvas><span aria-hidden="true">Drag to turn</span></div></div>
      <div class="gift-shots">${g.shots.map((i) => shotHtml(shots[i], i)).join('')}</div></section>`;
  let spinOff = null;
  function wireSpins() {
    const ac = new AbortController(), on = { signal: ac.signal }, live = []; spinOff = () => { ac.abort(); io.disconnect(); spinOff = null; };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.load(); } }), { root: box, rootMargin: '60% 0px' });
    $$('.spin', box).forEach((sp) => {
      const cv = $('canvas', sp), c = cv.getContext('2d'), F = 36, im = []; let turn = 0, drawn = -1, from = null;
      const draw = () => {
        const r = sp.getBoundingClientRect(), sway = calm ? 0 : clamp((r.top + r.height / 2) / vh, -0.5, 1.5) * 7 - 3.5;   // scrolling turns it a little
        const k = ((Math.round(turn + sway) % F) + F) % F, i = im[k]; if (k === drawn || !i || !i.naturalWidth) return; drawn = k; c.clearRect(0, 0, 760, 760); c.drawImage(i, 0, 0, 760, 760);
        sp.setAttribute('aria-valuenow', k * 10); sp.setAttribute('aria-valuetext', `${k * 10} degrees`);
      };
      sp.load = () => { for (let k = 0; k < F; k++) { const i = im[k] = new Image(); i.onload = () => { if (!ac.signal.aborted) draw(); }; i.src = `assets/ricardo/spin/${sp.dataset.spin}-${pad(k)}.webp`; } };
      sp.addEventListener('pointerdown', (e) => { if (e.button) return; from = [e.clientX, turn]; sp.setPointerCapture(e.pointerId); sp.classList.add('held'); }, on);
      sp.addEventListener('pointermove', (e) => { if (!from) return; turn = from[1] + (e.clientX - from[0]) / sp.clientWidth * F * 0.8; draw(); }, on);
      ['pointerup', 'pointercancel'].forEach((v) => sp.addEventListener(v, () => { from = null; sp.classList.remove('held'); }, on));
      sp.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); turn += d; draw(); } }, on);
      live.push(draw); io.observe(sp);
    });
    box.addEventListener('scroll', () => live.forEach((d) => d()), { signal: ac.signal, passive: true });
  }
  const dropStage = () => { if (spinOff) spinOff(); [stage, panel].forEach((s) => { if (!s) return; if (s.scene.stop) s.scene.stop(); if (s.destroy) s.destroy(); }); stage = panel = null; panelSeen = false; };

  /* Radhe Shyam Bakery: the two option files, folded into a tin by scrolling (tin.js) */
  const tinHtml = (w) => `
    <section class="tin"><div class="tin-pin">
      <p class="tin-word" aria-hidden="true">${w.tin.options.map(([n]) => `<span>${esc(n)}</span>`).join('')}</p>
      <canvas role="img" aria-label="${esc(w.images.map((i) => i.alt).join('. '))}"></canvas>
      ${w.tin.options.map(([n], i) => `<div class="tin-copy" data-o="${i}"><h3>${esc(n)}</h3><p>${w.tin.note.map(esc).join(' <br>')}</p></div>`).join('')}
      <div class="tin-name"><h2 id="case-title">${esc(w.title)}</h2><p>${esc(w.kind)}</p></div>
    </div></section>
    <div class="boards">${w.images.map((im, i) => `<button type="button" data-shot="${i}" aria-label="Enlarge: ${esc(im.alt)}"><img src="${im.src}" alt="${esc(im.alt)}" width="3600" height="1572" loading="lazy" decoding="async"></button>`).join('')}</div>`;
  function wireTin(w) {
    const sec = $('.tin', box), pin = $('.tin-pin', box), cv = $('canvas', pin), copy = $$('.tin-copy', pin), name = $('.tin-name', pin), word = $('.tin-word', pin);
    const flat = () => { sec.classList.add('flat'); dropStage(); };          // no WebGL or reduced motion: just the two boards
    if (caseIO) caseIO.disconnect(); stageSeen = true; if (calm) return flat();
    const rgb = w.tin.options.map(([, c]) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
    const mine = new Tin(cv, {
      progress: () => clamp(box.scrollTop / Math.max(1, sec.offsetHeight - box.clientHeight)), onfail: () => { if (stage === mine || !stage) flat(); },
      /* tall screens: the gap between the words, in pixels, that the flat artwork has to fit into */
      room: (second) => { const c = copy[second ? 1 : 0]; return [c.offsetTop + c.offsetHeight + 16, second ? pin.clientHeight - 28 : name.offsetTop - 16]; },
      onframe: ({ p, wipe, unit }) => {
        const bg = `rgb(${rgb[0].map((v, i) => Math.round(mix(v, rgb[1][i], wipe))).join(',')})`; pin.style.backgroundColor = bg; pin.style.setProperty('--u', unit + 'px');
        const a = 1 - clamp((p - 0.03) / 0.05), b = clamp((p - 0.93) / 0.05); [a, b].forEach((v, i) => { copy[i].style.opacity = v; copy[i].style.transform = `translateY(${(1 - v) * (vw <= vh ? -12 : i ? 50 : -50)}px)`; });
        name.style.opacity = a; const show = clamp((p - 0.1) / 0.1) * (1 - clamp((p - 0.84) / 0.08)); word.style.opacity = show;
        word.style.transform = `translate3d(${(vw * 0.5 - (word.scrollWidth - vw * 0.2) * clamp((p - 0.12) / 0.76)).toFixed(1)}px,-50%,0)`;
      }
    });
    if (mine.dead) return flat(); stage = mine;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointermove', (e) => mine.move(...at(e)));
    cv.addEventListener('pointerdown', (e) => { if (e.button) return; mine.press(...at(e)); cv.setPointerCapture(e.pointerId); });
    ['pointerup', 'pointercancel'].forEach((v) => cv.addEventListener(v, () => mine.lift(v === 'pointercancel')));
    caseIO = new IntersectionObserver((es) => es.forEach((e) => { stageSeen = e.isIntersecting; $('.case-bar').classList.toggle('on', !e.isIntersecting); }), { root: box }); caseIO.observe(sec);
  }
  function build(w) {
    const nx = WORLDS[(WORLDS.indexOf(w) + 1) % N]; shots = w.trio ? w.images : layout(w.images);
    dlg.style.cssText = `--paper:${w.paper};--ink:${w.ink};--c:${w.color};--launch:${w.launch || w.color};--on:${onColor(w.color)};--launch-on:${onColor(w.launch || w.color)};--accent:${w.accent || (w.light ? w.ink : w.color)}`; dlg.style.colorScheme = w.light ? 'light' : 'dark';
    $('#case-bar-title').textContent = w.title; $('.case-bar').classList.remove('on');
    const pv = WORLDS[(WORLDS.indexOf(w) - 1 + N) % N];   // the bar: the neighbours, this project's parts, and how far down you are
    [[$('#case-prev'), 'Previous', pv], [$('#case-next'), 'Next', nx]].forEach(([b, word, o]) => { b.setAttribute('aria-label', `${word} project: ${o.title}`); b.title = `${word}: ${o.title}`; });
    $('#case-parts').innerHTML = w.parts ? w.parts.map((p) => `<button type="button" data-part="${p.id}">${esc(p.title)}</button>`).join('') : '';
    if (partIO) { partIO.disconnect(); partIO = null; } $('.case-progress').style.transform = 'scaleX(0)';
    dropStage(); if (caseLayer) { drift.drop(caseLayer); caseLayer = null; }
    const next = `<a class="next" href="#world/${nx.id}" style="--np:${nx.color};--ni:${onColor(nx.color)}"><p>Next world</p><strong>${esc(nx.title)}</strong></a>`;
    if (w.tin) { box.innerHTML = tinHtml(w) + next; box.scrollTop = 0; return; }
    box.innerHTML = `
      <section class="case-hero${w.id === 'tune-weaver' ? ' draws' : ''}"><canvas aria-hidden="true"></canvas>
        <div class="case-top"><p class="case-kind">${esc(w.kind)}</p><h2 id="case-title">${esc(w.title)}</h2>
          <div class="case-meta"><div class="modes"></div>${w.hint ? `<p class="case-hint">${esc(w.hint)}</p>` : ''}</div></div></section>
      <div class="case-intro rv2"><h3>${esc(w.intro[0])} <i>${esc(w.intro[1])}</i></h3></div>
      <div class="case-body"><div class="case-side"><ul class="chips">${w.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><div class="play${w.id === 'tune-weaver' ? ' draws' : ''}"><canvas role="img" aria-label="Interactive: ${esc(w.hint || w.title)}"></canvas></div><div class="play-foot"><div class="modes"></div>${w.hint ? `<p>${esc(w.hint)}</p>` : ''}</div></div><div class="case-text">${w.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>
      ${w.stats ? `<div class="stats">${w.stats.map(([n, t]) => `<div><b data-count="${n}">${n}%</b><p>${esc(t)}</p></div>`).join('')}</div>` : ''}
      ${w.brand ? brandHtml(w.brand) : ''}${w.stepsTitle ? `<h3 class="steps-title">${esc(w.stepsTitle)}</h3>` : ''}
      ${w.steps ? `<div class="steps${w.steps.length === 4 ? ' four' : ''}">${w.steps.map(([h, t]) => `<div><h4>${esc(h)}</h4><p>${esc(t)}</p></div>`).join('')}</div>` : ''}
      ${w.note ? `<p class="case-note">${esc(w.note)}</p>` : ''}
      ${w.video ? `<a class="video" href="https://www.youtube.com/watch?v=${w.video.id}" target="_blank" rel="noopener noreferrer"><img src="${w.video.poster}" alt=""><span>Play<br>the film</span></a>` : ''}
      ${w.films ? `<div class="films">${w.films.map(filmHtml).join('')}</div>` : ''}${w.parts ? w.parts.map((p) => partHtml(p, w)).join('') : ''}
      ${w.gifts ? `<div class="gallery lead">${shotHtml(shots[0], 0)}</div>${scaleHtml(w)}${w.gifts.map(giftHtml).join('')}` : w.images.length ? `<div class="gallery${w.trio ? ' trio' : ''}">${shots.map(shotHtml).join('')}</div>` : ''}
      ${w.link ? `<p class="case-link"><a href="${w.link[0]}" target="_blank" rel="noopener noreferrer"><span>${esc(w.link[1])}</span><span aria-hidden="true">↗</span></a></p>` : ''}
      ${next}`;
    box.scrollTop = caseY = 0; caseLayer = drift.add(box); if (calm) drift.draw(caseLayer);
  }
  function wireCase(w) {
    if (w.tin) { wireTin(w); wireNext(); return; }
    const heroEl = $('.case-hero', box), side = $('.play', box); stageSeen = true;
    const wire = (host, cv, opts) => {                   // the same living piece, twice: full screen, and beside the text
      const st = new Stage(cv, w.id, opts), at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; st.quiet = calm;
      const still = () => { if (calm) for (let i = 0; i < 3; i++) st.frame(0.016); };
      host.addEventListener('pointermove', (e) => { st.move(...at(e)); if (st.scene.over) cv.style.cursor = st.scene.over(...at(e)) ? 'pointer' : 'default'; still(); });
      cv.addEventListener('pointerdown', (e) => { st.press(...at(e)); if (e.pointerType === 'mouse' || host.classList.contains('draws')) cv.setPointerCapture(e.pointerId); still(); });
      ['pointerup', 'pointercancel'].forEach((v) => cv.addEventListener(v, () => { st.lift(v === 'pointercancel'); still(); }));
      if (calm) for (let i = 0; i < 160; i++) st.frame(0.03); return st;
    };
    const words = $('.case-top', heroEl); stage = wire(heroEl, $('canvas', heroEl), { floor: () => words.offsetTop }); panel = wire(side, $('canvas', side), { centred: true });
    if (stage.scene.modes) $$('.modes', box).forEach((m) => stage.scene.modes.forEach(([n, d], i) => {
      const b = el('button', '', `${esc(n)}<small>${esc(d)}</small>`); b.type = 'button'; b.dataset.m = i; b.setAttribute('aria-pressed', String(!i));
      b.addEventListener('click', () => { stage.scene.setMode(i); panel.scene.setMode(i, true); $$('.modes button', box).forEach((o) => o.setAttribute('aria-pressed', String(+o.dataset.m === i))); if (calm) for (let k = 0; k < 160; k++) { stage.frame(0.03); panel.frame(0.03); } }); m.append(b);
    }));
    stage.resize(); if (calm) stage.frame(0.016);         // the mode buttons have moved the title up
    if (caseIO) caseIO.disconnect();
    caseIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.target === heroEl) { stageSeen = e.isIntersecting; $('.case-bar').classList.toggle('on', e.intersectionRatio < 0.25); return; }
      if (e.target === side) { panelSeen = e.isIntersecting; return; }
      if (!e.isIntersecting) return; e.target.classList.add('in'); caseIO.unobserve(e.target);
      const n = +e.target.dataset.count; if (n && !calm) { const t0 = performance.now(); (function up(t) { const q = clamp((t - t0) / 1500); e.target.textContent = Math.round(n * (1 - (1 - q) ** 4)) + '%'; if (q < 1) requestAnimationFrame(up); })(t0); }
    }), { root: box, threshold: [0, 0.2, 0.3] });
    caseIO.observe(heroEl); caseIO.observe(side); $$('.shot, [data-count]', box).forEach((s) => caseIO.observe(s));
    if (w.gifts) wireSpins();
    const films = $$('.film-frame', box);                // films play in place, one at a time
    const roll = (fr, t) => {
      const m = $('video', fr); fr.classList.add('on'); m.controls = true; m.focus({ preventScroll: true });
      if (t !== undefined) { try { m.currentTime = t; } catch (e) {} if (m.readyState < 1) m.addEventListener('loadedmetadata', () => { if (Math.abs(m.currentTime - t) > 0.4) m.currentTime = t; }, { once: true }); }
      m.play().catch(() => {});
    };
    films.forEach((fr) => { const m = $('video', fr); $('.film-go', fr).addEventListener('click', () => roll(fr)); m.addEventListener('play', () => films.forEach((o) => { if (o !== fr) $('video', o).pause(); })); });
    $$('.moment', box).forEach((b) => b.addEventListener('click', () => { const fr = films.find((o) => o.dataset.film === b.dataset.film); if (!fr) return; roll(fr, +b.dataset.t); fr.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }));
    const clients = $$('.client', box);                 // a brand opens to show its pieces; opening one closes the last
    clients.forEach((b) => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; clients.forEach((o) => o.setAttribute('aria-expanded', String(o === b && open))); }));
    if (w.parts) {                                       // the bar's part buttons: jump to a part, and show which part you are in
      const pb = $$('#case-parts button'), first = $('.part', box);
      pb.forEach((b) => b.addEventListener('click', () => $(`.part[data-part="${b.dataset.part}"]`, box).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })));
      partIO = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) pb.forEach((b) => b.toggleAttribute('aria-current', b.dataset.part === e.target.dataset.part));
        else if (e.target === first && e.boundingClientRect.top > e.rootBounds.top) pb.forEach((b) => b.removeAttribute('aria-current'));
      }), { root: box, rootMargin: '-35% 0px -64% 0px' });
      $$('.part', box).forEach((s) => partIO.observe(s));
    }
    const v = $('.video', box);
    if (v && location.protocol !== 'file:') v.addEventListener('click', (e) => { e.preventDefault(); const d = el('div', 'video', `<iframe src="https://www.youtube-nocookie.com/embed/${w.video.id}?autoplay=1&playsinline=1" title="${esc(w.title)} project video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`); v.replaceWith(d); });
    wireNext();
  }
  function wireNext() {
    $('.next', box).addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const h = e.currentTarget.getAttribute('href'); history.replaceState(null, '', h); openCase(h.slice(7), e.currentTarget.getBoundingClientRect()); });
  }
  let deckOn = false; dlg.addEventListener('pointerdown', (e) => { deckOn = !!e.target.closest('.case-hero canvas, .play canvas'); }, true); ['wheel', 'touchmove'].forEach((v) => dlg.addEventListener(v, () => { deckOn = false; }, { passive: true }));
  const deckKey = (e) => {                               // the groovebox plays from the keyboard; arrows and space only after a tap on it, until the page is scrolled
    const st = panelSeen ? panel : stage; if (!st || !st.scene.key || e.ctrlKey || e.metaKey || e.altKey || light.open) return; const k = e.key.toLowerCase(), moves = k.length > 1 || k === ' ';
    if (e.type === 'keydown' && moves && (!deckOn || !(stageSeen || panelSeen) || e.target.closest('a, button'))) return; if (st.scene.key(k, e.type === 'keydown') && moves) e.preventDefault();
  };
  dlg.addEventListener('keydown', deckKey); dlg.addEventListener('keyup', deckKey);
  const insetOf =(r) => r ? `inset(${Math.max(0, r.top)}px ${Math.max(0, vw - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 14px)` : `inset(46% 46% 46% 46% round 50%)`;
  function openCase(id, from) {
    const w = byId(id); if (!w) return; if (openId === id) return; const swap = !!openId; openId = id; focusColor(w.color); Sound.ui('open');
    build(w); if (!dlg.open) dlg.showModal(); root.classList.add('locked'); document.title = `${w.title} | Rushaan Kuduchkar`;
    wireCase(w); box.focus({ preventScroll: true });
    if (!calm) {
      dlg.animate([{ clipPath: insetOf(from) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: swap ? 900 : 1050, easing: 'cubic-bezier(.76,0,.18,1)' });
      const top = $('.case-top', box); if (top) top.animate([{ transform: 'translateY(90px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    }
  }
  function closeCase() {
    if (!openId) return; openId = null; Sound.ui('close'); document.title = 'Rushaan Kuduchkar | Interaction Designer'; if (light.open) light.close();
    const done = () => { if (openId) return; dlg.close(); root.classList.remove('locked'); dropStage(); box.innerHTML = ''; if (caseIO) caseIO.disconnect(); if (partIO) partIO.disconnect(); };
    if (calm) return done();
    const r = origin && origin.isConnected ? origin.getBoundingClientRect() : null, ok = r && r.width && r.bottom > 0 && r.top < vh;
    const a = dlg.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: insetOf(ok ? r : null) }], { duration: 700, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'forwards' }); a.onfinish = () => { done(); a.cancel(); };
  }
  function leave() { if (viaPage) history.back(); else { history.replaceState(null, '', location.pathname + location.search); closeCase(); } }
  function route(first) { const m = location.hash.match(/^#world\/([\w-]+)/); if (m && byId(m[1])) { if (!openId) viaPage = first !== true; openCase(m[1], origin && origin.getBoundingClientRect()); } else closeCase(); }
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#world/"]'); if (a) origin = $('img', a) || a; }, true);
  const step = (d, b) => { if (!openId) return; const i = WORLDS.findIndex((x) => x.id === openId), o = WORLDS[(i + d + N) % N]; history.replaceState(null, '', '#world/' + o.id); openCase(o.id, b.getBoundingClientRect()); };
  $('#case-prev').addEventListener('click', (e) => step(-1, e.currentTarget)); $('#case-next').addEventListener('click', (e) => step(1, e.currentTarget));
  const caseBar = $('.case-progress'); let barTick = 0;
  box.addEventListener('scroll', () => { if (barTick) return; barTick = requestAnimationFrame(() => { barTick = 0; const m = box.scrollHeight - box.clientHeight; caseBar.style.transform = `scaleX(${m > 0 ? clamp(box.scrollTop / m).toFixed(4) : 0})`; }); }, { passive: true });
  addEventListener('hashchange', route); $('#case-close').addEventListener('click', leave); let lightShut = 0;       // browsers may hand one Esc to both dialogs
  dlg.addEventListener('cancel', (e) => { if (e.target !== dlg) return; e.preventDefault(); if (!light.open && performance.now() - lightShut > 120) leave(); });
  $$('[data-surprise]').forEach((b) => b.addEventListener('click', () => { origin = b; location.hash = '#world/' + WORLDS[Math.floor(Math.random() * N)].id; }));

  /* ================= lightbox + photo portfolio ================= */
  const light = $('#light'); let shot = 0;
  const show = (i) => { shot = (i + shots.length) % shots.length; const s = shots[shot], im = $('img', light), n = im.cloneNode(); n.src = s.src; n.alt = s.alt; im.replaceWith(n); $('p', light).textContent = s.caption; $$('.light-prev, .light-next', light).forEach((b) => { b.hidden = shots.length < 2; }); };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-shot]'); if (b) { show(+b.dataset.shot); light.showModal(); } });
  $('.light-prev').addEventListener('click', () => show(shot - 1)); $('.light-next').addEventListener('click', () => show(shot + 1));
  light.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(shot - 1); if (e.key === 'ArrowRight') show(shot + 1); });
  light.addEventListener('click', (e) => { if (e.target.tagName === 'IMG' || e.target === light) light.close(); });
  light.addEventListener('close', () => { lightShut = performance.now(); });
  const photos = $('#photos');
  $$('[data-photos]').forEach((b) => b.addEventListener('click', () => {
    $('.sheet-body').innerHTML = location.protocol === 'file:' ? '<p>Local file previews block external embeds. Open the portfolio in a new tab with the link above, or view this page from a web server.</p>' : '<iframe src="https://rushaankuduchkar.github.io/MonoPortfolio26/" title="Rushaan Kuduchkar Photography Portfolio" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    photos.showModal(); root.classList.add('locked'); if (!calm) photos.animate([{ clipPath: 'inset(25% 33% round 16px)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { clipPath: 'inset(0% 0% round 0px)', opacity: 1 }], { duration: 950, easing: 'cubic-bezier(.76,0,.18,1)' });
  }));
  photos.addEventListener('close', () => { $('.sheet-body').innerHTML = ''; root.classList.remove('locked'); });
  $$('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  /* ================= nav, cursor label, magnets ================= */
  const nav = $('#nav'), menu = $('#menu'), navLinks = $$('#nav-links a'), mark = $('.nav-mark');
  /* the way back up on touch screens: it rings with how far down you are, and steps aside at the very end */
  const up = $('#up'); let upOn = null, atEnd = false;
  const upFrame = () => { const m = document.documentElement.scrollHeight - innerHeight, on = scrollY > innerHeight * 0.9 && !atEnd; up.style.setProperty('--p', m > 0 ? clamp(scrollY / m).toFixed(3) : 0); if (on !== upOn) { upOn = on; up.classList.toggle('on', on); up.tabIndex = on ? 0 : -1; up.toggleAttribute('aria-hidden', !on); } };
  new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; upFrame(); }).observe($('.about-hint'));
  addEventListener('scroll', upFrame, { passive: true }); upFrame();
  const setMenu = (o) => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', String(o)); menu.textContent = o ? 'Close' : 'Menu'; root.classList.toggle('locked', o); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  navLinks.forEach((a) => a.addEventListener('click', () => nav.classList.contains('open') && setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  const moveMark = (a) => { mark.style.opacity = a ? 1 : 0; if (a) { mark.style.width = a.offsetWidth + 'px'; mark.style.transform = `translateX(${a.offsetLeft}px)`; } };
  const here = new IntersectionObserver((es) => es.forEach((e) => {
    const id = e.target.id === 'contact' ? 'about' : e.target.id, a = navLinks.find((l) => l.hash === '#' + id);      // the hello sits inside About, so it lights About
    if (e.isIntersecting) {
      navLinks.forEach((l) => l.toggleAttribute('aria-current', l === a)); moveMark(a); if (['skills', 'photography', 'about'].includes(id)) focusColor({ skills: '#e8e8e2', photography: '#b9c0b4', about: '#f3b3c5' }[id]); }
  }), { rootMargin: '-50% 0px -49% 0px' });
  $$('main > section[id], #about, #contact').forEach((s) => here.observe(s));


  const tag = $('#tag'); $('.photo-open').dataset.tag = 'Explore the photographs';
  addEventListener('pointermove', (e) => { P.x = e.clientX; P.y = e.clientY; if (e.pointerType === 'touch') return; const t = e.target.closest && e.target.closest('[data-tag]'); if (t) tag.textContent = t.dataset.tag; tag.classList.toggle('on', !!t && !calm); }, { passive: true });
  root.addEventListener('pointerleave', () => { tag.classList.remove('on'); });
  if (hover && !calm) $$('[data-magnet]').forEach((m) => { const k = +m.dataset.magnet || 0.22; m.addEventListener('pointermove', (e) => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * k}px,${(e.clientY - r.top - r.height / 2) * k}px)`; }); m.addEventListener('pointerleave', () => { m.style.transform = ''; }); });

  /* ================= sound: soft clicks, only on things that take you somewhere ================= */
  document.addEventListener('click', (e) => { const b = e.target.closest('button, a'); if (!b || b.closest('.play, .modes, .tree') || b.matches('#tree, #case-close, #case-prev, #case-next, a[href^="#world/"]')) return; Sound.ui(b.matches('[data-close]') ? 'close' : b.matches('[data-photos], [data-shot]') ? 'open' : 'tap'); });

  /* ================= the backdrop: two slow dials (drift.js) ================= */
  const drift = new Drift(), layers = [['#top'], ['#work'], ['#skills'], ['#groovebox'], ['.photo-pin']].map(([q, a]) => { const o = drift.add($(q), a); track(o.box); return o; }); let caseLayer = null, caseY = 0;
  if (calm) layers.forEach((o) => drift.draw(o));

  /* ================= the loop ================= */
  let last = performance.now(), tilt = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const ms = now - last, dt = Math.min(0.05, ms / 1000); last = now; if (!(dt > 0)) return;
    rest(!seen.get(groove) || dlg.open || photos.open);
    if (dlg.open) { if (stage && stageSeen) stage.frame(dt); if (panel && panelSeen) panel.frame(dt); if (caseLayer) { const y = box.scrollTop; drift.step(dt, y - caseY, hover ? P.x : -999, P.y); caseY = y; if (y > vh * 0.2) drift.draw(caseLayer); } if (!root.classList.contains('locked') || dlg.getAnimations().length === 0) return; }
    if (photos.open) return;
    const sy = scrollY, v = (sy - scroll.y) / dt; scroll.v += (v - scroll.v) * ease(dt, 8); scroll.y = sy;
    drift.step(dt, v * dt, hover ? P.x : -999, P.y); layers.forEach((o) => { if (seen.get(o.box)) drift.draw(o); });
    const k = ease(dt, 7); P.sx += (P.x - P.sx) * k; P.sy += (P.y - P.sy) * k;
    const speed = Math.hypot(P.x - P.lx, P.y - P.ly) / dt; P.lx = P.x; P.ly = P.y;
    const rush = clamp(speed / 2200 + Math.abs(scroll.v) / 5200); P.pace += (rush - P.pace) * ease(dt, rush > P.pace ? 5 : 1.1);
    if (seen.get(hero)) runHero(dt); if (seen.get(pile)) runPile(dt); if (seen.get(mq.parentNode)) runMarquee(dt);
    if (seen.get(groove)) runGroove(dt); if (seen.get(photo)) runPhoto(dt); if (seen.get(tree)) blossom.frame(dt); if (seen.get(ink.c)) ink.frame(dt);
    if (tag.classList.contains('on')) { tilt += (clamp((P.x - P.sx) * 0.16, -16, 16) - tilt) * ease(dt, 10); tag.style.transform = `translate3d(${(P.x + 16).toFixed(1)}px,${(P.y + 16).toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg)`; }
  }
  let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 6) { nav.classList.toggle('away', y > lastY && y > 40 && !nav.classList.contains('open')); /* gone the moment you scroll down, back the moment you scroll up */ lastY = y; } tag.classList.remove('on'); }, { passive: true });

  function size(bar) {
    if (bar === true && !hover && innerWidth === vw && Math.abs(innerHeight - vh) < vh * 0.3) {       // a phone's address bar sliding away is not a new screen: leave the page alone
      if (dlg.open) { if (stage) stage.resize(); if (panel) panel.resize(); } return;
    }
    vw = innerWidth; vh = innerHeight; mw = mq.scrollWidth / 2; blossom.resize(); ink.resize(); drift.resize(); if (calm) layers.forEach((o) => drift.draw(o)); sizeHero(); sizePile();
    if (stage) stage.resize(); if (panel) panel.resize();
    if (calm) { ink.frame(1, true); if (stage) for (let i = 0; i < 60; i++) stage.frame(0.03); }
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => size(true), 120); });
  size(); openGroup(0);
  if (document.fonts) document.fonts.ready.then(() => { size(); });
  if (!calm) requestAnimationFrame(loop);

  route(true);
})();
