// The title scene: one evening, golden light to night, then the night stays. Drawn at the art's own pixel size on a
// small canvas and enlarged by a whole number of screen pixels. ?t=<seconds> shows one moment, still.
(() => {
  const cv = document.getElementById('titleCanvas'), box = cv.parentElement, g = cv.getContext('2d', { alpha: false });
  const ST = ['g', 'd', 'n'], X0 = 440, Y0 = 240, AW = 1280, AH = 600, VAN_TOP = 132;
  const HOLD = 7, DUSK = 17, STAY = 22, NIGHT = 34;           // seconds: golden until 7, dusk 17 to 22, night from 34
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const at = new URLSearchParams(location.search).get('t');
  const PARTS = ['sky', 'far', 'land', 'sea', 'edge', 'van', 'gold', 'red', 'bush', 'pampas', 'fern', 'red_right', 'pampas_right', 'cats',
    'cloud0', 'cloud1', 'cloud2', 'cloud3', 'cloud4'];
  const im = {};
  const load = (n, tries = 4) => new Promise((ok, no) => {
    const i = im[n] = new Image(); i.onload = ok; i.src = '/images/title2/' + n + '.webp';
    i.onerror = () => tries > 1 ? setTimeout(() => load(n, tries - 1).then(ok, no), 400) : no(new Error('title picture ' + n));
  });
  const CLOUDS = [[0, 30, 4], [1, 330, -2], [3, 290, -150], [4, 190, -42], [2, 470, -70], [2, 15, -205], [4, 570, -190], [0, -330, 8], [3, -300, -120], [1, 690, -100]]
    .map(([i, x, y]) => ({ i, x, y }));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const stars = [...Array(140)].map(() => [rnd(0, AW) | 0, rnd(Y0 - 200, Y0 + 150) | 0, rnd(0, 6.28), rnd(.6, 2.2)]);
  const flies = [...Array(12)].map(() => [rnd(300, 640), rnd(200, 330), rnd(0, 6.28), rnd(.4, 1)]);
  const LEAF = ['#e35c48', '#fe9a83', '#b42c35', '#d3752c', '#de9e4a', '#b25026'];
  const leaf = old => { const l = { x: rnd(440, 640), y: rnd(80, 210), vx: -rnd(6, 14), vy: rnd(7, 13), p: rnd(0, 6.28), c: LEAF[rnd(0, 6) | 0], w: Math.random() < .35 ? 2 : 1, end: rnd(300, 345), rest: 0 };
    if (old) { const s = rnd(0, 12); l.x += l.vx * s; l.y = Math.min(l.y + l.vy * s, l.end); } return l; };
  const leaves = [...Array(16)].map(() => leaf(true));
  const BULB = ['#ffd27a', '#ff9a8a', '#fff1c4', '#9ad8c8', '#ffb85c'];
  const smooth = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };

  let vw = 0, vh = 0, cx = 0, cy = 0, buf, b2;
  function fit() {
    const dpr = window.devicePixelRatio || 1, w = Math.round(box.clientWidth * dpr);
    const bar = box.clientWidth <= 640 && document.getElementById('omg-consent');   // phones: stand on top of the cookie bar
    const h = Math.round((box.clientHeight - (bar ? bar.offsetHeight : 0)) * dpr);
    let n = Math.max(1, Math.floor(Math.min(w / 640, h / 360)), Math.ceil(h / 560), Math.ceil(w / AW)), low = 0;
    if (box.clientWidth <= 640) {                               // phones: the van stands clear below the buttons
      const logo = box.querySelector('.logo'), acts = box.querySelector('.hero-copy .hero-actions');
      const above = acts.offsetTop + acts.offsetHeight - logo.offsetHeight + 10;   // all the text without the logo
      low = 24;                                                 // art rows of grass cut below the cats and the fire
      const room = k => (h - (360 - low - VAN_TOP) * k) / dpr - above;
      const least = Math.max(1, Math.ceil(.66 * dpr));
      n = Math.max(least, Math.floor(w / 255));
      while (n > least && room(n) < 120) n--;
      box.style.setProperty('--logo-h', Math.round(Math.min(168, Math.max(64, room(n)))) + 'px');
    }
    vw = Math.ceil(w / n); vh = Math.ceil(h / n);
    cv.width = vw; cv.height = vh; cv.style.width = vw * n / dpr + 'px'; cv.style.height = vh * n / dpr + 'px';
    buf = document.createElement('canvas'); buf.width = vw; buf.height = vh; b2 = buf.getContext('2d', { alpha: false });
    // the van and the cats stay in the picture: phones centre on them, wide windows keep the title's right edge
    cx = vw < 640 ? Math.round(X0 + 466 - vw / 2) : Math.min(AW - vw, Math.max(0, Math.round(X0 + 640 - vw + Math.max(0, vw - 860) / 2)));
    cx = Math.max(0, Math.min(AW - vw, cx)); cy = AH - vh - low;
  }

  const disc = (c, x, y, r) => { for (let i = -r; i < r; i++) { const w = Math.round(Math.sqrt(r * r - (i + .5) * (i + .5))); c.fillRect(x - w, y + i, w * 2, 1); } };

  // one state of the evening, everything on whole art pixels
  function scene(c, s, t, dark) {
    const k = ST[s], I = n => im[n + '_' + k], ox = X0 - cx, oy = Y0 - cy;
    const strip = (n, x, y, step, off) => { const i = I(n), w = i.width / 8; c.drawImage(i, (Math.floor(t / step) + off) % 8 * w, 0, w, i.height, x + ox, y + oy, w, i.height); };
    c.drawImage(I('sky'), -cx, -cy);
    if (cy < 0) c.drawImage(I('sky'), 0, 0, AW, 1, -cx, 0, AW, -cy);   // tall phones: the top sky row goes on up
    if (s) { c.fillStyle = '#fff7e0'; for (const p of stars) { c.globalAlpha = (.55 + .45 * Math.sin(t * p[3] + p[2])) * (s === 2 ? 1 : .35); c.fillRect(p[0] - cx, p[1] - cy, 1, 1); } c.globalAlpha = 1; }
    if (dark.sun < 1 && s < 2) {
      const sy = Math.round(212 + 39 * dark.sun), top = sy - 29;
      if (top < 221) c.drawImage(im.sun, 0, 0, 59, Math.min(59, 221 - top), 63 + ox, top + oy, 59, Math.min(59, 221 - top));
    }
    for (const q of CLOUDS) c.drawImage(I('cloud' + q.i), Math.round(q.x) + ox, q.y + oy);
    c.drawImage(I('far'), -cx, oy);
    const sea = I('sea');
    for (let y = 0; y < 140; y++) {
      const d = y / 140, o = Math.floor(Math.sin(t * .9 + (y + 220) * .73) * (.6 + 1.4 * d) + Math.sin(t * .333 + (y + 220) * .21) * .6 + .5);
      if (o) c.drawImage(sea, Math.max(0, cx), y, vw, 1, Math.max(0, -cx) - o, y + 220 + oy, vw, 1);
    }
    if (s < 2 && dark.sun < 1) {
      const tick = Math.floor(t * 5); c.fillStyle = '#ffedb8';
      for (let y = 222; y < 356; y += 2) { const hw = 3 + (y - 220) * .5, h = Math.sin(y * 12.99 + tick * 7.3) * 43758.5, f = h - Math.floor(h);
        if (f > .5 + .4 * dark.sun) { const x = 92 + ((f * 97 % 1) * 2 - 1) * hw; if (x < 180) c.fillRect(Math.round(x) + ox, y + oy, 3, 1); } }
    }
    c.drawImage(I('land'), -cx, oy);
    strip('gold', 436, 44, .2, 0);
    { const i = I('red_right'); c.drawImage(i, Math.floor(t / .2) % 8 * 94, 0, 94, 165, 640 + ox, 40 + oy, 94, 165); }
    strip('red', 500, 28, .2, 0);
    c.drawImage(I('edge'), 560 + ox, oy);
    strip('bush', 574, 226, .37, 3); strip('pampas', 584, 276, .26, 0);
    { const i = I('pampas_right'), w = i.width / 8; c.drawImage(i, Math.floor(t / .26) % 8 * w, 0, w, i.height, 640 + ox, 360 - i.height + oy, w, i.height); }
    c.drawImage(I('van'), ox, 130 + oy);
    const breathe = (n, per, ph) => { if ((t / per + ph) % 1 < .42) c.drawImage(I('cats'), n * 90, 0, 90, 30, 445 + ox, 290 + oy, 90, 30); };
    breathe(0, 3.4, 0); breathe(1, 4.1, .55);
    for (let x = 499; x <= 566; x++) { const f = (x - 499) / 67, y = 214 + Math.round(Math.abs(Math.sin(f * Math.PI * 3)) * 3); c.fillStyle = '#3a2a3a'; c.fillRect(x + ox, y + oy, 1, 1); }
    for (let i = 1; i < 13; i++) { const x = Math.round(499 + 67 * i / 13), y = 215 + Math.round(Math.abs(Math.sin(i / 13 * Math.PI * 3)) * 3), on = (s === 2 ? 1 : s ? .25 : 0) * (.8 + .2 * Math.sin(t * 1.7 + i * 2.1));
      c.fillStyle = '#6a5a6a'; c.fillRect(x + ox, y + oy, 1, 1); c.fillStyle = BULB[i % 5]; c.globalAlpha = on; c.fillRect(x + ox, y + oy, 1, 1);
      c.globalAlpha = .35 * on; c.fillRect(x - 1 + ox, y + oy, 3, 1); c.fillRect(x + ox, y - 1 + oy, 1, 3); c.globalAlpha = 1; }
    if (s) {
      const beat = Math.floor(t / .11), fl = 1 - .14 * (.5 + .3 * Math.sin(beat * 1.9) + .2 * Math.sin(beat * .73 + 1.1));
      c.globalAlpha = (s === 2 ? .9 : .35) * fl; c.drawImage(im.firelight, ox, oy);
      c.globalAlpha = s === 2 ? .5 : .41; c.globalCompositeOperation = 'lighter'; c.drawImage(im.windows, ox, oy); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';                   // the fire's own glow, four soft steps
      for (let r = 4; r; r--) { c.globalAlpha = .045 * fl; c.fillStyle = '#ff9947'; disc(c, 346 + ox, 316 + oy, r * 11); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.drawImage(im.fire, beat % 8 * 40, 0, 40, 40, 326 + ox, 292 + oy, 40, 40);
    }
    strip('fern', 286, 312, .31, 5);
    for (const l of leaves) { c.globalAlpha = l.rest ? Math.max(0, l.rest / 3) : 1; if (s) c.globalAlpha *= s === 2 ? .35 : .7; c.fillStyle = l.c; c.fillRect(Math.round(l.x + Math.sin(t * 1.7 + l.p) * 2.5) + ox, Math.round(l.y) + oy, l.w, 1); }
    if (s) for (const f of flies) { const a = Math.min(1, Math.max(0, Math.sin(t * .9 + f[2]) * 2 - .6)); if (!a) continue;
      const x = Math.round(f[0] + Math.sin(t * f[3] + f[2]) * 14) + ox, y = Math.round(f[1] + Math.cos(t * f[3] * 1.3 + f[2]) * 6) + oy;
      c.fillStyle = '#fff4a8'; c.globalAlpha = a; c.fillRect(x, y, 1, 1); c.globalAlpha = a * .3; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
    c.globalAlpha = 1;
  }

  function draw(t) {
    const d = smooth((t - HOLD) / (DUSK - HOLD)), n = smooth((t - STAY) / (NIGHT - STAY)), sun = { sun: smooth((t - 3) / (DUSK - 3)) };
    const a = n > 0 ? 1 : 0, mix = n > 0 ? n : d;
    if (mix >= 1) scene(g, a + 1, t, sun);
    else { scene(g, a, t, sun); if (mix > 0) { scene(b2, a + 1, t, sun); g.globalAlpha = mix; g.drawImage(buf, 0, 0); g.globalAlpha = 1; } }
  }

  let t = 0, last = 0, seen = true, raf = 0;
  function tick(now) {
    raf = 0; const dt = Math.min(.1, (now - last) / 1000);
    if (dt >= 1 / 31) {                                         // 30 pictures a second is plenty for this art
      last = now; t += dt;
      for (const q of CLOUDS) { const w = im['cloud' + q.i + '_g'].width; q.x += (w > 200 ? 1.5 : w < 80 ? 4 : 2.5) * dt; if (q.x > 842) q.x = -X0 - w - 2; }
      leaves.forEach((l, i) => { if (l.rest) { l.rest -= dt; if (l.rest <= 0) leaves[i] = leaf(); return; }
        l.x += l.vx * dt; l.y += l.vy * dt; if (l.y >= l.end && l.x > 186) l.rest = 3; if (l.y > 380) leaves[i] = leaf(); });
      draw(t);
    }
    go();
  }
  const go = () => { if (seen && !document.hidden && !raf && !still && at === null) raf = requestAnimationFrame(tick); };
  fit();
  if (document.fonts) document.fonts.ready.then(() => dispatchEvent(new Event('resize')));   // the text's real height
  Promise.all([load('sun'), load('fire'), load('firelight'), load('windows'), ...PARTS.map(p => load(p + '_g'))]).then(() => {
    const show = () => draw(at !== null ? +at : still ? DUSK + 1 : t);
    const rest = Promise.all(PARTS.flatMap(p => [load(p + '_d'), load(p + '_n')]));
    if (at === null && !still) { draw(0); }
    rest.then(() => { show(); last = performance.now(); const refit = () => { fit(); show(); }; refit(); addEventListener('resize', refit); new MutationObserver(refit).observe(document.body, { childList: true }); go(); document.documentElement.dataset.title = 'ready'; });
    new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); go(); }).observe(box);
    document.addEventListener('visibilitychange', () => { last = performance.now(); go(); });
  });
})();
