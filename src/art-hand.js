/* Class Island: the drawn world on the home pages, the game covers and the logo. The things on it (palms, huts, boats,
   chests) are the same drawings that stand on islands, from art-things.js. Signs, paper and buttons keep a line with a
   little shake in it, worked out point by point, so they look cut out by hand. Loaded after art.js. */
(function () {
  const A = window.QI_ART, f = n => n.toFixed(1);
  const rng = s => { let t = (s * 7919 + 13) >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
  const dk = (h, k = 0.5) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k + (i === 5 ? 14 : 6)).toString(16).padStart(2, '0')).join('');
  const jit = (p, a, R) => p.map(([x, y]) => [x + (R() - 0.5) * a * 2, y + (R() - 0.5) * a * 2]);
  /* a soft curve through points */
  const curve = (p, shut = true) => { const n = p.length, g = i => shut ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < (shut ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + (shut ? 'Z' : ''); };
  /* straight edges drawn without a ruler */
  const edges = (p, a, R, shut = true) => { let d = `M${f(p[0][0])} ${f(p[0][1])}`; const n = p.length; for (let i = 1; i <= (shut ? n : n - 1); i++) { const [x0, y0] = p[i - 1], [x, y] = p[i % n], L = Math.hypot(x - x0, y - y0), b = (R() - 0.5) * Math.min(a * 2.4, L * 0.09), ox = -(y - y0) / (L || 1) * b, oy = (x - x0) / (L || 1) * b; d += ` Q${f((x0 + x) / 2 + ox)} ${f((y0 + y) / 2 + oy)} ${f(x)} ${f(y)}`; } return d + (shut ? 'Z' : ''); };
  const stroke = (d, c, w, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  /* one inked shape: paint first (a touch off), then the line */
  const S = (p, fill, o = {}) => { const R = rng(o.seed || p.length * 31 + Math.round(p[0][0] * 7 + p[0][1])), a = o.a === undefined ? 1.6 : o.a, w = o.w || 3.4, mk = o.hard ? (q => edges(q, a, R)) : (q => curve(q)), off = o.off === undefined ? 1.8 : o.off; return `<g transform="translate(${off} ${off * 0.8})"><path d="${mk(jit(p, a, R))}" fill="${fill}"/></g>` + (o.in || '') + stroke(mk(jit(p, a, R)), o.line || dk(fill), w); };
  const B = (x, y, w, h, fill, o = {}) => S([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, { hard: true, ...o });
  const line = (p, c, w = 3, seed = 1, a = 1.2) => stroke(curve(jit(p, a, rng(seed)), false), c, w);
  const ring = (cx, cy, rx, ry, n = 14, amp = 0.05, seed = 1) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, k = 1 + (R() - 0.5) * 2 * amp; return [cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]; }); };
  /* crayon shading: quick strokes that don't stay in a box */
  const hatch = (x, y, w, h, c, n = 7, seed = 3, sw = 3) => { const R = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x0 = x + w * t + (R() - 0.5) * 5, l = h * (0.65 + R() * 0.4), y0 = y + (h - l) * R(); d += `M${f(x0)} ${f(y0 + l)}q${f(2 + R() * 4)} ${f(-l * 0.55)} ${f(5 + R() * 5)} ${f(-l)}`; } return stroke(d, c, sw); };
  const at = (x, y, k, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${s}</g>`;

  /* ---------- things. Each stands on 0,0 ---------- */
  const thing = (id, k, m) => `<g transform="scale(${k})">${A.thing(id, m)}</g>`, T = window.QI_THINGS, C = T.C, one = (id, d) => T.keep(id, T.pen(id, 2, d));
  const palm = () => thing('palm', 3.9, 0.62), hut = () => thing('hut', 2.9, 0.78), tent = () => thing('tent', 2.8, 0.8), lighthouse = () => thing('lighthouse', 1.84, 1.05), temple = () => thing('temple', 2.7, 0.8), volcano = () => thing('volcano', 3.4, 0.68);
  const boat = c => { const b = thing('boat', 2.4, 0.86); return c === '#D9542F' ? b.replace(/#FFD65C/g, C.red[0]).replace(/#EDB02E/g, C.red[1]).replace(/#8A5200/g, C.red[2]).replace(/\btboatx86/g, 'tboatred') : b; };
  const cloud = (seed = 1) => one('cloud' + seed % 2, k => k.s(seed % 2 ? 'M-62 10C-84 10 -84 -20 -58 -20C-58 -46 -26 -54 -14 -40C-4 -66 44 -62 44 -32C70 -38 88 -4 64 8Q0 14 -62 10Z' : 'M-50 8C-72 8 -72 -20 -46 -20C-46 -46 -4 -52 6 -32C22 -44 48 -34 46 -16C70 -16 70 8 48 9Q0 13 -50 8Z', ['#FFFFFF', '#DCEAF2', '#5B8294'], { low: -7, bow: 5 }));
  const chest = open => open ? thing('chest', 2.65, 0.82) : one('shut', k => k.s('M-41 -34C-44 -62 -26 -70 0 -70C26 -70 44 -62 41 -34Z', C.wood, { in: k.fl('M-32 -80H-20V-20H-32Z M20 -80H32V-20H20Z', C.gold[1]) }) + k.s(k.rr(-44, -38, 88, 39, 8), C.wood, { low: -11, bow: 4, in: k.fl('M-32 -50H-20V10H-32Z M20 -50H32V10H20Z', C.gold[1]) }) + k.s(k.rr(-10, -46, 20, 22, 6), C.gold, { w: 1.6 }) + k.fl(k.el(0, -37, 3.2) + 'M-2 -36H2L3 -29H-3Z', C.gold[2]));
  const board = () => one('sums', k => k.rope('M-34 0L-30 -84M34 0L30 -84', C.wood, 7, 1.7) + k.s(k.rr(-54, -100, 108, 70, 9), C.wood) + k.s(k.rr(-44, -90, 88, 50, 5), ['#2F6D5C', '#25574A', '#143B31'], { low: -49 }) + k.txt(0, -53, '7 x 8', 34, '#FFFFFF'));
  const lantern = () => one('lantern', k => k.ln('M0 -100V-80', C.wood[2], 4) + k.s('M0 -78C22 -78 28 -62 28 -47C28 -30 20 -16 0 -16C-20 -16 -28 -30 -28 -47C-28 -62 -22 -78 0 -78Z', C.red, { rgt: 12, in: k.ln('M-9 -78Q-20 -47 -9 -16M9 -78Q20 -47 9 -16', C.red[2], 2.4) }) + k.s(k.rr(-15, -85, 30, 11, 4), C.navy, { w: 1.6 }) + k.s(k.rr(-13, -21, 26, 10, 4), C.navy, { w: 1.6 }) + k.rope('M0 -10V6', C.gold, 4, 1.4));
  const flag = (c = '#D9542F') => one('flag' + c.slice(1), k => k.rope('M0 2V-74', C.wood, 4.4, 1.6) + k.s('M3 -75Q20 -64 32 -70Q42 -75 52 -72Q43 -62 45 -56Q47 -48 52 -40Q38 -44 28 -38Q16 -32 3 -42Z', [c, dk(c, 0.82), dk(c, 0.5)], { low: -48, bow: -6 }));
  const tuft = (x, y, s = 1) => stroke(`M${x - 8 * s} ${y - 9 * s}Q${x - 5 * s} ${y - 4 * s} ${x - 3 * s} ${y}M${x} ${y - 14 * s}Q${x + 1 * s} ${y - 6 * s} ${x} ${y}M${x + 9 * s} ${y - 10 * s}Q${x + 5 * s} ${y - 5 * s} ${x + 3 * s} ${y}`, '#2F6B33', 3);
  const wave = (x, y, k = 1, c = '#FFFFFF') => stroke(`M${f(x)} ${f(y)}q${f(9 * k)} ${f(-9 * k)} ${f(18 * k)} ${f(-1 * k)}q${f(8 * k)} ${f(8 * k)} ${f(19 * k)} ${f(-1 * k)}`, c, 3.2);
  /* a patch of land seen from the side and a little above */
  const isle = (rx, ry, o = {}) => { const t = A.themeOf(o.theme); return A.G.land(0, 0, rx, Math.max(ry, rx * 0.2), o.seed || 2, o.water !== false, { ...t, ...(o.sand && !o.theme ? { sand: o.sand, edge: dk(o.sand, 0.8) } : {}) }, { bare: o.bare, plain: o.plain }); };
  const sun = () => { const R = rng(5); let d = 'M0 0'; for (let i = 1; i < 150; i++) { const t = i * 0.25, r = i * 0.4; d += `L${f(Math.cos(t) * r + (R() - 0.5) * 1.6)} ${f(Math.sin(t) * r + (R() - 0.5) * 1.6)}`; } return `<path d="${curve(ring(3, 3, 64, 62, 13, 0.03, 2))}" fill="#FFF6D6"/>` + stroke(d, '#F08A2C', 5) + Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283 + 0.2, r = 78 + (i % 3) * 3, l = 18 + (i % 2) * 12; return line([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.03) * (r + l), Math.sin(a + 0.03) * (r + l)]], '#F08A2C', 6, i); }).join(''); };
  /* the top edge of the sea, every wave a different size */
  const shore = (w, y, seed = 3) => { const R = rng(seed), p = [[-20, y]]; let x = 0; while (x < w + 40) { const l = 46 + R() * 44, h = 9 + R() * 9; p.push([x + l * 0.35, y - h], [x + l, y + 3 + R() * 4]); x += l; } return p; };
  const seaTop = (w, h, c, seed, ink) => { const p = shore(w, 24, seed), d = curve(p, false); return `<path d="${d}L${w + 60} ${h}L-20 ${h}Z" fill="${c}"/>` + (ink ? stroke(d, ink, 4) : ''); };

  /* a plank for signs and boxes, stretched to fit whatever is inside it */
  const plank = (w, h, c = '#C98B4E', seed = 2, o = {}) => { const R = rng(seed + 40), n = Math.max(1, Math.round(h / (o.board || 64))); let g = ''; for (let i = 1; i < n; i++) { const y = h * i / n; g += line([[6, y + R() * 3], [w * 0.5, y - 3 + R() * 6], [w - 5, y + R() * 3]], dk(c, 0.56), 3, seed + i); } (o.grain || []).forEach(([u, v]) => { const x = w * u, y = h * v; g += stroke(`M${f(x)} ${f(y)}q${f(18 + R() * 20)} ${f(-3 + R() * 6)} ${f(40 + R() * 50)} 0`, dk(c, 0.78), 2.4); }); const nails = [[13, 13], [w - 14, 14], [14, h - 14], [w - 13, h - 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#4A3324"/>`).join(''); return S([[3, 5], [w * 0.3, 2], [w * 0.7, 6], [w - 5, 3], [w - 2, h * 0.5], [w - 6, h - 5], [w * 0.55, h - 2], [w * 0.2, h - 6], [4, h - 3], [6, h * 0.45]], c, { hard: true, seed, w: 4, in: g }) + (o.plain ? '' : nails); };
  const paper = (w, h, c = '#FFFBEF', seed = 2) => S([[4, 6], [w * 0.4, 3], [w - 6, 7], [w - 3, h * 0.6], [w - 7, h - 5], [w * 0.5, h - 2], [6, h - 6], [3, h * 0.4]], c, { hard: true, seed, w: 3.6, line: '#2B2A3A' });

  /* the drawn wordmark: a little island, no app-icon box around it */
  const mark = () => `<svg viewBox="-52 -92 104 108" overflow="visible" aria-hidden="true">${isle(46, 13, { seed: 3, wet: '#0E7C86' })}${at(-5, -4, 1.62, A.thing('palm', 0.95))}</svg>`;

  /* one picture per game. The front page uses them loose on the sea; everywhere else they get a sky. */
  const spot = (body, o) => at(150, 152, 1, isle(128, 34, o)) + body, bl = (x, y, w, id) => A.blookAt(x, y, w, id),
    // somebody to play against, chin on y
    fo = (x, y, w, id) => A.foes.svg(id).replace(/^<svg[^>]*>/, `<g transform="translate(${x} ${y}) scale(${w / 90}) translate(-50 -94)">`).replace(/<\/svg>$/, '</g>');
  const floor = i => one('floor' + i, k => k.s(k.rr(-42, -27, 84, 27, 5), [C.teal, C.red, C.gold, C.pink][i], { rgt: 26 }) + [-26, 0, 26].map(x => k.s(k.rr(x - 6.5, -20.5, 13, 13, 3), C.glass, { w: 1.3 })).join(''));
  const STOPS = {
    treasure: () => spot(at(140, 146, 1.2, chest(true)) + at(228, 138, 0.55, palm(6)), { bare: true, seed: 3 }),
    trek: () => spot(at(172, 138, 0.98, temple()) + bl(74, 160, 62, 'fox'), { seed: 6 }),
    race: () => at(92, 140, 1.15, boat('#D9542F')) + at(214, 168, 0.95, boat('#FFD65C')) + wave(10, 160, 1.1, '#9ADCE0') + wave(130, 186, 1.1, '#9ADCE0') + wave(240, 128, 0.9, '#9ADCE0'),
    tower: () => spot(at(58, 138, 0.9, lantern()) + fo(226, 160, 74, 'straw') + fo(262, 176, 46, 'daruma') + bl(136, 168, 84, 'ninjacat'), { seed: 8 }),
    lava: () => spot(at(150, 142, 0.92, volcano()) + fo(232, 166, 64, 'lava') + bl(66, 168, 60, 'frog'), { sand: '#8C6B66', bare: true, seed: 5 }),
    boss: () => spot(bl(82, 172, 54, 'bear') + bl(218, 172, 54, 'duck') + bl(150, 180, 54, 'bunny'), { seed: 11 }) + fo(150, 106, 82, 'storm'),
    hack: () => spot(fo(182, 152, 92, 'safe') + bl(82, 168, 74, 'raccoon'), { seed: 13 }),
    classic: () => spot(at(172, 146, 1.1, board()) + bl(74, 166, 72, 'owl'), { seed: 15 })
  };
  Object.assign(STOPS, { case: () => spot(at(200, 142, 0.82, lighthouse()) + bl(92, 166, 74, 'fox') + `<g transform="translate(104 104) scale(1.5)">${window.QI_PICS_ART.lens}</g>`, { seed: 21, plain: true }), stack: () => spot([0, 1, 2, 3].map(k => `<g transform="translate(${150 + [0, 5, -4, 3][k]} ${146 - k * 27})">${floor(k)}</g>`).join('') + bl(238, 168, 54, 'chick'), { seed: 4, plain: true }) });

  A.stops = STOPS;
  const V = (c, x = '') => `<rect x="-120" y="-60" width="540" height="300" fill="${c}"/>${x}`, SEA = (c, y = 96, n = 3) => `<g transform="translate(-80 ${y})">${seaTop(500, 160, c, n, dk(c, 0.55))}</g>`, cl = (x, y, k, n = 1) => at(x, y, k, cloud(n)), star = (x, y) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff"/>`;
  const SKIES = {
    treasure: () => V('#FFD65C', `<circle cx="44" cy="44" r="21" fill="#FFF1B8" stroke="#B9771A" stroke-width="3.4"/>`) + SEA('#1C9BB5'),
    trek: () => V('#BDE39A', '<path d="M-60 120Q-20 40 40 70Q80 20 140 62Q190 26 236 64Q290 34 380 90V230H-60Z" fill="#7DC56A"/><path d="M-60 132Q0 84 60 110Q120 76 190 108Q250 84 380 124V230H-60Z" fill="#4E9F54"/><path d="M-40 6Q-6 34 -28 74M330 6Q300 40 322 80" stroke="#2F7A45" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-30 30q18 -4 20 12q-16 4 -20 -12ZM-24 56q20 0 18 16q-16 -1 -18 -16ZM318 32q-18 -2 -20 14q18 2 20 -14Z" fill="#2F7A45"/>') + SEA('#2FA7A0', 118),
    race: () => V('#BDE7F5') + cl(40, 60, 0.42) + cl(240, 48, 0.5, 2) + SEA('#2A86C2', 100, 6),
    tower: () => V('#33427C', `<circle cx="244" cy="50" r="24" fill="#FFF1B8" stroke="#B9771A" stroke-width="3.4"/>${[[10, 30], [60, 20], [110, 42], [178, 26], [300, 96], [-14, 70]].map(p => star(...p)).join('')}<path d="M-60 118L10 78L70 112L140 70L214 116L290 82L380 120V230H-60Z" fill="#24305E"/>`) + SEA('#1F6F94', 112),
    lava: () => V('#4A2B38', '<path d="M-60 6H380V34L344 74L322 40L290 60L262 30L214 48L170 26L128 52L92 30L56 64L24 36L-10 70L-60 34Z" fill="#33202B"/><path d="M-60 110Q60 92 150 108T380 104V230H-60Z" fill="#E9762B" stroke="#8E3F0C" stroke-width="4"/><path d="M-30 134q14 -8 28 0M60 126q14 -8 28 0M230 130q14 -8 28 0" stroke="#FFD65C" stroke-width="4" fill="none" stroke-linecap="round"/>'),
    boss: () => V('#56648F', `<path d="M-20 20l-12 34M34 12l-12 34M88 20l-9 26M216 16l-12 34M268 24l-12 34M314 14l-12 34" stroke="#AFC1E0" stroke-width="3.4" stroke-linecap="round"/>`) + SEA('#2B5C86', 104, 5),
    hack: () => V('#0F5F69', '<path d="M-34 30H60V70H110M334 24H250V64H214M-34 100H20V74M334 96H280V120" stroke="#2C9FA9" stroke-width="4" fill="none"/><g fill="#FFD65C" stroke="#8A5200" stroke-width="2.4"><circle cx="110" cy="70" r="6"/><circle cx="214" cy="64" r="6"/><circle cx="20" cy="74" r="6"/><circle cx="280" cy="120" r="6"/></g>') + SEA('#18808A', 116),
    classic: () => V('#F7DA94', ['#EF6A4C', '#2C9FA9', '#FFFFFF', '#55B551', '#4A9BD6', '#F595AB', '#EF6A4C', '#2C9FA9'].map((c, k) => `<path d="M${-30 + k * 46} ${18 + Math.sin(k) * 5}h34l-17 28z" fill="${c}" stroke="${dk(c, 0.55)}" stroke-width="3" stroke-linejoin="round"/>`).join('') + '<path d="M-40 16Q150 36 340 16" stroke="#6B3F1A" stroke-width="3" fill="none"/>') + SEA('#1C9BB5', 108),
    case: () => V('#2E3A66', `<circle cx="40" cy="48" r="19" fill="#FFF1B8" stroke="#B9771A" stroke-width="3.4"/>${[[80, 26], [130, 44], [260, 30], [300, 64], [-10, 20]].map(p => star(...p)).join('')}<path d="M208 30L380 -18V74Z" fill="#FFE9A3" opacity=".5"/>`) + SEA('#25557E', 110, 4) + '<path d="M-60 128Q20 116 90 126T240 122T400 128V148Q300 140 200 148T-60 146Z" fill="#fff" opacity=".22"/>',
    stack: () => V('#F9B58E', '<rect x="-120" y="-60" width="540" height="124" fill="#F595AB"/><circle cx="50" cy="84" r="24" fill="#FFF1B8" stroke="#B9771A" stroke-width="3.4"/>') + cl(252, 50, 0.46) + cl(24, 40, 0.34, 2) + SEA('#1C9BB5', 112, 7)
  };
  A.modeArt = id => `<svg viewBox="-34 6 368 202" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(SKIES[id] || SKIES.classic)()}${(STOPS[id] || STOPS.classic)()}</svg>`;

  window.QI_ART.hand = { S, B, line, ring, curve, hatch, at, palm, hut, tent, boat, cloud, lighthouse, chest, temple, volcano, board, lantern, flag, tuft, wave, isle, sun, shore, seaTop, plank, paper, mark, stroke, rng, dk };
})();
