/* Class Island: Splash, the little game you play while everyone else is joining. You're in the sea. Hold to dive, let go
   and the water pushes you back up and out into the air. Grab shells, stay off the buoys, jellyfish and crates. It costs
   nothing, pays nothing and stops the moment the teacher presses Start. No sound, so a full room of them stays quiet. */
(function () {
  const { useState, useEffect, useRef } = React, { html, A, cx } = QI, C = window.QI_THINGS.C;
  let best = 0;   // for guests, until the page closes. Students who are signed in keep theirs with their save

  /* everything is drawn once as a picture, then stamped on the canvas */
  const K = window.QI_THINGS.K, wrap = (vb, body, w) => { const [, , a, b] = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${w * b / a}">${body}</svg>`; };
  const shot = svg => { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; };
  const ART = {
    shell: ['-14 -14 28 28', () => K.s('M0 11C-4 11 -5 9 -5 7C-12 4 -12 -8 0 -11C12 -8 12 4 5 7C5 9 4 11 0 11Z', C.blossom, { in: K.ln('M0 8V-10M-3 7L-7 -6M3 7L7 -6', C.blossom[1], 1.5) })],
    pearl: ['-14 -14 28 28', () => K.s(K.el(0, 0, 10.4), C.gold, { rgt: 4, in: K.fl(K.el(-3.4, -3.6, 3.2, 2.4), '#fff') }) + K.fl('M0 -6L1.8 -1.8L6 -1.4L2.8 1.4L3.8 5.6L0 3.4L-3.8 5.6L-2.8 1.4L-6 -1.4L-1.8 -1.8Z', C.gold[2])],
    buoy: ['-22 -40 44 64', () => K.rope('M0 -26V-34', C.steel, 2) + K.s(K.el(0, -35, 3.4), C.gold, { w: 1.4 }) + K.s('M-15 6L-7 -26H7L15 6Z', C.red, { rgt: 5, in: K.fl('M-20 -16H20V-7H-20Z', '#fff') }) + K.s('M-19 4H19Q20 18 0 20Q-20 18 -19 4Z', C.red, { low: 11 })],
    jelly: ['-20 -22 40 48', () => K.ln('M-9 2Q-13 9 -8 14T-9 23M0 3Q-4 10 1 15T0 24M9 2Q13 9 8 14T9 23', C.purple[2], 4) + K.ln('M-9 2Q-13 9 -8 14T-9 23M0 3Q-4 10 1 15T0 24M9 2Q13 9 8 14T9 23', C.purple[3], 1.9) + K.s('M-16 3C-17 -16 -8 -20 0 -20C8 -20 17 -16 16 3Q12 7 8 3Q4 7 0 3Q-4 7 -8 3Q-12 7 -16 3Z', C.purple, { rgt: 7 }) + K.eyes(0, -6, 5, 1.8)],
    crate: ['-21 -21 42 42', () => K.s(K.rr(-17, -17, 34, 34, 3), C.wood, { low: 7, in: K.ln('M-17 -6H17M-17 6H17', C.wood[2], 1.4) }) + K.ln('M-14 14L14 -14', C.wood[2], 7) + K.ln('M-14 14L14 -14', C.wood[3], 3.8)],
    gull: ['-24 -14 48 28', () => K.s('M-21 -5Q-11 -13 0 2Q11 -13 21 -5Q11 -4 0 9Q-11 -4 -21 -5Z', C.white, { w: 1.8 }) + K.s('M-1 3L5 5L-1 8Z', C.orange, { w: 1.1 })],
    weed: ['-14 -60 28 64', () => K.ln('M-5 2C-13 -12 3 -20 -5 -34S-3 -50 -5 -56M6 2C0 -8 12 -16 6 -28S8 -38 7 -42', C.leaf[2], 6.4) + K.ln('M-5 2C-13 -12 3 -20 -5 -34S-3 -50 -5 -56M6 2C0 -8 12 -16 6 -28S8 -38 7 -42', C.leaf[0], 3.4)],
    isle: ['0 0 120 60', () => `<path d="M4 58Q18 34 44 36Q58 14 76 32Q104 32 116 58Z" fill="#7CC79A" stroke="#4C9A72" stroke-width="3" stroke-linejoin="round"/>`], cloud: ['0 0 100 50', () => `<path d="M14 44Q2 42 6 31Q10 22 22 25Q26 8 44 11Q58 2 68 17Q86 12 90 27Q100 32 94 42Q90 46 82 44Z" fill="#fff" stroke="#A9CFE0" stroke-width="3" stroke-linejoin="round"/>`]
  }, SIZE = { shell: 30, pearl: 36, buoy: 54, jelly: 50, crate: 48, gull: 56, weed: 44, isle: 150, cloud: 110 };
  let pics = null; const load = () => pics = pics || Object.fromEntries(Object.entries(ART).map(([k, [vb, f]]) => [k, shot(wrap(vb, f(), SIZE[k] * 2))]));
  const W0 = 720, H0 = 330, SEA = 138, FLOOR = H0 - 30;   // the world, in its own units. The canvas scales it to fit

  /* the rules, with no drawing in them, so they can be tested */
  QI.Splash = {
    H: H0, SEA, FLOOR,
    fresh: () => ({ y: SEA + 6, v: 0, x: 0, sp: 178, n: 0, got: [], bad: [], over: false, gap: 520, t: 0, rot: 0, air: 0, fx: [], last: '' }),
    step(g, dt, hold, rnd = Math.random, wide = W0) {
      if (g.over) return; dt = Math.min(dt, 0.04); g.t += dt; g.sp = Math.min(330, 178 + g.t * 2.6); g.x += g.sp * dt;
      const deep = (g.y - SEA) / 60, wet = g.y > SEA;
      // held: swim down. Let go: water lifts you, harder the deeper you are. In the air: plain falling
      g.v += (wet ? (hold ? 1050 : -Math.min(1500, 760 + deep * 420)) : 900) * dt; if (wet) g.v *= Math.pow(0.24, dt); g.v = Math.max(-560, Math.min(470, g.v));
      const was = g.y; g.y += g.v * dt; if (g.y > FLOOR - 24) { g.y = FLOOR - 24; g.v = Math.min(0, g.v); } if (g.y < 20) { g.y = 20; g.v = Math.max(0, g.v); }
      if ((was > SEA) !== (g.y > SEA) && Math.abs(g.v) > 90) g.fx.push({ x: g.x, t: 0, k: Math.min(1, Math.abs(g.v) / 420) }); g.fx = g.fx.filter(f => (f.t += dt) < 0.6);
      g.rot += (Math.max(-0.75, Math.min(0.75, g.v / 460)) - g.rot) * Math.min(1, dt * 10);
      while (g.gap < g.x + wide + 260) this.wave(g, rnd);
      const hit = (o, r) => { const dx = o.x - g.x, dy = o.y - g.y; return dx * dx + dy * dy < r * r; };
      g.got = g.got.filter(o => { if (o.x < g.x - 260) return false; if (hit(o, o.big ? 42 : 37)) { g.n += o.big ? 5 : 1; g.fx.push({ x: o.x, y: o.y, t: 0, pop: o.big ? '+5' : '+1' }); return false; } return true; });
      g.bad = g.bad.filter(o => o.x > g.x - 260); if (g.bad.some(o => { const y = o.y + (o.k === 'jelly' ? Math.sin(g.t * 1.6 + o.x) * 13 : 0); return hit({ x: o.x, y }, o.r + 15); })) g.over = true;
    },
    // one stretch of sea: something in the way, and shells that show the good path past it
    wave(g, rnd) {
      const x = g.gap, hard = Math.min(1, x / 16000), kinds = x < 1500 ? ['shells'] : x < 3200 ? ['buoy', 'shells', 'crate'] : ['buoy', 'crate', 'jelly', 'gull', 'buoy', 'jelly', 'shells']; let k = kinds[Math.floor(rnd() * kinds.length)]; if (k === g.last) k = kinds[Math.floor(rnd() * kinds.length)]; g.last = k;
      const row = (n, x0, f) => { for (let i = 0; i < n; i++) g.got.push({ x: x0 + i * 46, y: f(i / Math.max(1, n - 1)) }); }, arc = t => SEA - 22 - Math.sin(t * Math.PI) * 62, dip = t => SEA + 40 + Math.sin(t * Math.PI) * 74;
      if (k === 'shells') { if (rnd() < 0.5) row(6, x, arc); else row(6, x, dip); if (rnd() < 0.3) g.got.push({ x: x + 330, y: SEA - 92, big: 1 }); g.gap += 430; }
      if (k === 'buoy') { g.bad.push({ k, x: x + 120, y: SEA - 4, r: 17 }); row(5, x + 28, rnd() < 0.55 ? t => SEA + 62 + Math.sin(t * Math.PI) * 44 : t => SEA - 40 - Math.sin(t * Math.PI) * 48); g.gap += 440 - hard * 100; }
      if (k === 'crate') { const y = SEA + 74 + rnd() * 40; g.bad.push({ k, x: x + 120, y, r: 18 }); if (hard > 0.35) g.bad.push({ k, x: x + 166, y: y + 6, r: 18 }); row(5, x + 28, arc); g.gap += 440 - hard * 100; }
      if (k === 'jelly') { const low = rnd() < 0.5; g.bad.push({ k, x: x + 130, y: low ? SEA + 108 : SEA + 48, r: 17 }); row(4, x + 60, low ? () => SEA + 22 : () => SEA + 122); if (hard > 0.5) g.bad.push({ k, x: x + 330, y: low ? SEA + 48 : SEA + 112, r: 17 }); g.gap += hard > 0.5 ? 620 : 450; }
      if (k === 'gull') { g.bad.push({ k, x: x + 130, y: SEA - 74, r: 15 }); row(5, x + 36, t => SEA + 46 + Math.sin(t * Math.PI) * 30); g.gap += 430 - hard * 80; }
    }
  };

  QI.WaitGame = function WaitGame({ critter }) {
    const { S, up } = QI.useApp(), guest = !S.auth || S.auth.guest, box = useRef(null), cv = useRef(null), st = useRef(null), hold = useRef(false), [ui, setUi] = useState({ on: false, over: false, n: 0 }), top = Math.max(best, guest ? 0 : S.me.splash || 0), face = useRef(null);
    useEffect(() => { load(); face.current = shot(A.critter(critter).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" ')); }, [critter]);
    const start = () => { st.current = QI.Splash.fresh(); hold.current = false; setUi({ on: true, over: false, n: 0 }); };
    useEffect(() => {
      const c = cv.current, x = c.getContext('2d'); let raf, was = 0, shown = -1, alive = true, idle = 0;
      const fit = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }; fit(); const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(c);
      const draw = (g, dt) => {
        const k = c.height / H0, wide = c.width / k, me = Math.min(190, wide * 0.26), off = g.x - me, p = pics; x.setTransform(k, 0, 0, k, 0, 0);
        const pic = (n, X, Y, r = 0) => { const i = p[n]; if (!i || !i.complete || !i.naturalWidth) return; const w = SIZE[n], h = w * i.naturalHeight / i.naturalWidth; x.save(); x.translate(X, Y); if (r) x.rotate(r); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); };
        x.fillStyle = '#CDEEF7'; x.fillRect(0, 0, wide, H0);
        for (let i = 0; i < 6; i++) { const s = 0.12, w = 260, X = ((i * w - off * s) % (w * 6) + w * 6) % (w * 6) - 120; pic('cloud', X, 34 + (i % 3) * 20); }
        for (let i = 0; i < 4; i++) { const w = 430, X = ((i * w - off * 0.25) % (w * 4) + w * 4) % (w * 4) - 160; pic('isle', X, SEA - 24); }
        const crest = X => SEA + Math.sin((X + off) * 0.021 + g.t * 1.4) * 4; x.beginPath(); x.moveTo(0, H0); for (let X = 0; X <= wide + 12; X += 12) x.lineTo(X, crest(X)); x.lineTo(wide, H0); x.closePath(); x.fillStyle = '#3DB6CA'; x.fill(); x.fillStyle = '#2A9FB6'; x.fillRect(0, SEA + 70, wide, H0); x.fillStyle = '#1F8CA3'; x.fillRect(0, SEA + 124, wide, H0);
        x.beginPath(); for (let X = 0; X <= wide + 12; X += 12) X ? x.lineTo(X, crest(X)) : x.moveTo(X, crest(X)); x.lineWidth = 4; x.strokeStyle = '#2B2A3A'; x.stroke(); x.beginPath(); for (let X = 0; X <= wide + 12; X += 12) X ? x.lineTo(X, crest(X) + 6) : x.moveTo(X, crest(X) + 6); x.lineWidth = 3; x.strokeStyle = '#BDEDF1'; x.stroke();
        for (let i = 0; i < 9; i++) { const w = 210, X = ((i * w - off) % (w * 9) + w * 9) % (w * 9) - 60; pic('weed', X, FLOOR - 18 + (i % 3) * 5); }
        x.beginPath(); x.moveTo(-5, H0 + 5); for (let X = -5; X <= wide + 20; X += 20) x.lineTo(X, FLOOR + 6 + Math.sin((X + off) * 0.013) * 5); x.lineTo(wide + 5, H0 + 5); x.closePath(); x.fillStyle = '#F7DA94'; x.fill(); x.lineWidth = 3.6; x.strokeStyle = '#A67A2E'; x.stroke();
        g.got.forEach(o => pic(o.big ? 'pearl' : 'shell', o.x - off, o.y + Math.sin(g.t * 3 + o.x) * 3)); g.bad.forEach(o => pic(o.k, o.x - off, o.y + (o.k === 'jelly' ? Math.sin(g.t * 1.6 + o.x) * 13 : o.k === 'buoy' ? Math.sin(g.t * 2 + o.x) * 2 : 0), o.k === 'buoy' ? Math.sin(g.t * 1.7 + o.x) * 0.09 : 0));
        g.fx.forEach(f => { const q = f.t / 0.6, X = f.x - off; if (f.pop) { x.font = "700 24px 'Londrina Solid', sans-serif"; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#2B2A3A'; x.fillStyle = '#FFD65C'; x.lineJoin = 'round'; x.globalAlpha = 1 - q; x.strokeText(f.pop, X, f.y - 22 - q * 26); x.fillText(f.pop, X, f.y - 22 - q * 26); x.globalAlpha = 1; } else for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.2 + i * 0.12), d = 46 * f.k * q; x.beginPath(); x.arc(X + Math.cos(a) * d * 1.2, SEA + Math.sin(a) * d + q * q * 40, 5 * (1 - q), 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#5FA9BC'; x.stroke(); } });
        const i = face.current; if (i && i.complete && i.naturalWidth) { x.save(); x.translate(me, g.y); x.rotate(g.over ? 0.5 : g.rot * 0.7); x.drawImage(i, -33, -35, 66, 66); x.restore(); }
      };
      const loop = t => { if (!alive) return; raf = requestAnimationFrame(loop); if (document.hidden) { was = t; return; } const dt = Math.min(0.05, (t - (was || t)) / 1000); was = t; const g = st.current;
        if (!g) { idle += QI.calm ? 0 : dt; draw({ ...IDLE, t: idle, y: SEA - 6 + Math.sin(idle * 2) * 5, x: idle * 40 }, dt); return; }
        if (!g.over) { QI.Splash.step(g, dt, hold.current, Math.random, c.width / (c.height / H0)); if (g.n !== shown) { shown = g.n; setUi(u => ({ ...u, n: g.n })); } if (g.over) { const n = g.n; best = Math.max(best, n); if (!guest) up(s => { s.me.splash = Math.max(s.me.splash || 0, n); }); setTimeout(() => alive && setUi({ on: false, over: true, n }), 420); } } else { g.y += 60 * dt; }
        draw(g, dt); }; const IDLE = { ...QI.Splash.fresh(), got: [{ x: 520, y: SEA - 60 }, { x: 566, y: SEA - 78 }, { x: 612, y: SEA - 60 }] };
      raf = requestAnimationFrame(loop); return () => { alive = false; cancelAnimationFrame(raf); ro && ro.disconnect(); };
    }, []);
    useEffect(() => {
      const down = e => { if (e.target.closest && e.target.closest('input, textarea')) return; if ([' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { if (!st.current || !ui.on) { if (e.key === ' ' && !(e.target.closest && e.target.closest('button')) && ui.over) { e.preventDefault(); start(); } return; } e.preventDefault(); hold.current = true; } }, upk = e => { if ([' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) hold.current = false; }, off = () => { hold.current = false; };
      addEventListener('keydown', down); addEventListener('keyup', upk); addEventListener('pointerup', off); addEventListener('pointercancel', off); addEventListener('blur', off); return () => { removeEventListener('keydown', down); removeEventListener('keyup', upk); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); removeEventListener('blur', off); };
    }, [ui.on, ui.over]);
    const press = e => { if (!ui.on) return; e.preventDefault(); hold.current = true; }, record = ui.over && ui.n > 0 && ui.n >= top;
    return html`<section ref=${box} className="inked-frame w-full select-none" aria-label="Splash, a game to play while you wait"><div className="relative overflow-hidden rounded-2xl h-[270px] sm:h-[360px]" style=${{ touchAction: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }} onPointerDown=${press} onContextMenu=${e => e.preventDefault()}>
      <canvas ref=${cv} className="absolute inset-0 w-full h-full" aria-hidden="true"></canvas>
      ${ui.on && html`<span className="absolute left-3 top-3 inked bg-white text-ink px-3 py-1 letter text-3xl leading-none tabular-nums" aria-hidden="true">${ui.n}</span>`}${top > 0 && html`<span className="absolute right-3 top-3 inked bg-sun text-ink px-3 py-1.5 text-lg leading-none font-bold">Best ${top}</span>`}
      ${ui.on && ui.n === 0 && html`<span className="absolute inset-x-0 bottom-4 grid place-items-center pointer-events-none"><span className="inked bg-white text-ink px-4 py-2 text-xl font-bold leading-none">Hold to dive. Let go to jump.</span></span>`}
      ${!ui.on && html`<div className="absolute inset-0 grid place-items-center p-4"><div className="grid justify-items-center gap-3 text-center pop-in">${ui.over ? html`<div><p className="letter ink-text text-white text-5xl sm:text-6xl leading-none">${record ? 'New best!' : 'Splash!'}</p><p className="letter ink-text text-white text-3xl mt-1.5">${ui.n} ${ui.n === 1 ? 'shell' : 'shells'}</p></div>` : html`<div><p className="letter ink-text text-white text-5xl sm:text-6xl leading-none">Splash</p></div>`}<${QI.Btn} kind="yellow" size="lg" onClick=${start}>${ui.over ? 'Go again' : 'Play while you wait'}</${QI.Btn}>${!ui.over && html`<p className="inked bg-white text-ink px-3 py-1.5 text-lg leading-tight font-semibold">Hold to dive. Let go to jump out of the water.</p>`}</div></div>`}
    </div></section>`;
  };
})();
