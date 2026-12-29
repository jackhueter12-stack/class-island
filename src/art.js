/* Tropiquiz prototype: all drawings, built as SVG strings. */
(function () {
  const INK = '#2B2A3A';
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  };
  /* ---------- characters ----------
     This is the pen. The animals themselves are in art-chars.js: 42 heads built on one shared shape. */
  const SIL = '#CBD3DD', EYEC = '#231F29';
  const n1 = v => +(+v).toFixed(1);
  const el = (cx, cy, rx, ry = rx) => `M${n1(cx - rx)} ${n1(cy)} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
  // a bumpy ring, for wool and manes
  const puff = (cx, cy, rx, ry, n, out = 1.14, rot = 0) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = rot + i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!i) { d += `M${n1(x)} ${n1(y)}`; continue; }
      const m = rot + (i - 0.5) / n * Math.PI * 2;
      d += `Q${n1(cx + Math.cos(m) * rx * out * 1.12)} ${n1(cy + Math.sin(m) * ry * out * 1.12)} ${n1(x)} ${n1(y)}`;
    }
    return d + 'Z';
  };
  function pen(sil, uid) {
    let out = '', defs = '', n = 0, o = '#444';
    const k = {
      ink(c) { o = c; return k; },
      // outlined shape with the darker lower edge; `inner` is drawn clipped inside it, under the outline
      s(d, fill, inner = '', w = 3.7, lift = 4.5) {
        if (sil) { out += `<path d="${d}" fill="${SIL}" stroke="${SIL}" stroke-width="${w}" stroke-linejoin="round"/>`; return k; }
        if (!inner) { out += `<path d="${d}" fill="${fill}" stroke="${o}" stroke-width="${w}" stroke-linejoin="round"/>`; return k; }
        const id = `c${uid}_${n++}`;
        defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
        out += `<path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${o}" stroke-width="${w}" stroke-linejoin="round"/>`;
        return k;
      },
      pair(fn) { const a = out; out = ''; fn(k); const one = out; out = a + one + `<g transform="translate(100 0) scale(-1 1)">${one}</g>`; return k; },
      // ready-made pieces: [outline, fill]. The outline alone is what the silhouette needs.
      raw([edge, fill]) { out += sil ? edge.replace(/(fill|stroke)="#[0-9A-Fa-f]+"/g, `$1="${SIL}"`) : edge + fill; return k; },
      f(d, fill) { if (!sil) out += `<path d="${d}" fill="${fill}"/>`; return k; },
      l(d, w = 3, c) { if (!sil) out += `<path d="${d}" fill="none" stroke="${c || o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; return k; },
      // a thick outlined line (legs, antlers, tentacles): part of the silhouette
      rope(d, c, w = 7, e = 3.4) { out += `<path d="${d}" fill="none" stroke="${sil ? SIL : o}" stroke-width="${w + e * 2}" stroke-linecap="round" stroke-linejoin="round"/>` + (sil ? '' : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`); return k; },
      eyes(y, gap, r = 5, dot) { if (!sil) [-1, 1].forEach(q => { out += `<g class="qe"><ellipse cx="${n1(50 + q * gap)}" cy="${y}" rx="${r}" ry="${n1(r * 1.12)}" fill="${EYEC}"/>${dot ? `<circle cx="${n1(50 + q * gap + r * 0.3)}" cy="${n1(y - r * 0.4)}" r="${n1(r * 0.3)}" fill="#fff"/>` : ''}</g>`; }); return k; },
      done: () => (defs ? `<defs>${defs}</defs>` : '') + out
    };
    return k;
  }
  const inn = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const two = s => s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const CH = window.QI_CHARS({ el, inn, two, puff, shade });
  const UID = {}; let uidN = 0;
  const FOES = window.QI_FOES({ pen, el, inn, two, puff, P: window.QI_CHARS.parts });
  function critter(id, sil, bare) {
    const key = id + (sil ? '_s' : '') + (bare ? '_' + bare : ''); UID[key] = UID[key] || ++uidN;
    const k = pen(!!sil, UID[key]);
    (CH[id] || CH.chick)(k, bare);
    return `<svg viewBox="-6 -16 112 114" overflow="visible" aria-hidden="true">${window.QI_THINGS.keep(key, k.done())}</svg>`;
  }
  const silhouette = id => critter(id, true).replace('</svg>', `<text x="50" y="68" text-anchor="middle" font-size="34" font-family="Londrina Solid, sans-serif" font-weight="700" fill="#fff">?</text></svg>`);

  /* ---------- islands ---------- */
  function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  function blob(cx, cy, rx, ry, seed, amp = 0.08, n = 12) {
    const R = rng(seed), pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (R() * 2 - 1) * amp; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  /* island themes: ground colors, sea, scattered bits, and two landmarks at the back of the island */
  const THEMES = {
    tropical: { sea: ['#3DB6CA', '#1C9BB5'], deep: '#1689A2', foam: '#BDEDF1', edge: '#D9A95A', sand: '#F7DA94', rock: '#6B4A3E', low: '#2F8F45', top: '#55B551', lit: '#78CB5C', path: '#D9CB6E', speck: '#D9A95A', tuft: '#2F8F45', dots: ['#EF6A4C', '#FFD65C'], tree: ['#2C8A44', '#45A64D', '#6CC45A'], props: [] },
    snow: { sea: ['#8CCBE8', '#63AEDB'], deep: '#4E9BCB', foam: '#E3F5FC', edge: '#A9C6DA', sand: '#E1EEF6', rock: '#6F83A0', low: '#B4CFE2', top: '#F7FBFE', lit: '#FFFFFF', speck: '#A9C6DA', tuft: '#B4CFE2', dots: ['#D7E9F4', '#D7E9F4'], props: ['pines', 'snowman'] },
    japan: { sea: ['#6CC0DE', '#3FA3CC'], deep: '#2E90BA', foam: '#D3F0F6', edge: '#C9A974', sand: '#F4E2BC', rock: '#7A5A55', low: '#5C9E4E', top: '#8DCB74', lit: '#ABDB8D', path: '#E8D7A6', speck: '#C9A974', tuft: '#5C9E4E', dots: ['#FF9FBF', '#FFC4D8'], tree: ['#E37FA3', '#F3A0BE', '#FBC3D5'], props: ['torii', 'sakura'] },
    candy: { sea: ['#FFB9D4', '#FB94BD'], deep: '#EF7DAC', foam: '#FFE6F0', edge: '#D79A66', sand: '#F8D3A4', rock: '#8A5140', low: '#5FBFA2', top: '#9BE8CB', lit: '#C0F5E0', path: '#FFE9B8', speck: '#FFFFFF', tuft: '#EF7DAC', dots: ['#FF6B9D', '#FFE066'], tree: ['#E8649A', '#F78DB8', '#FFC0D9'], props: ['lollipop', 'cane'] },
    lava: { sea: ['#FF9A4D', '#EE6A2C'], deep: '#D9521C', foam: '#FFD166', edge: '#3B3038', sand: '#5E5059', rock: '#2F262C', low: '#4A3E46', top: '#7A6A73', lit: '#8F7F88', path: '#94808A', speck: '#FF8A3D', tuft: '#4B3F46', dots: ['#FF8A3D', '#FFD166'], props: ['volcano', 'vents'] },
    arcade: { tiles: 1, sea: ['#4A3F92', '#352B70'], deep: '#291F5C', foam: '#6EE7FF', edge: '#6B4FD0', sand: '#9A7BFF', rock: '#3B2E86', low: '#1FA882', top: '#3FE0B0', lit: '#7BF2CF', path: '#FFE066', speck: '#FFE066', tuft: '#1FA882', dots: ['#FF5CA8', '#FFE066'], props: ['cabinet', 'blocks'] },
    sport: { turf: 1, sea: ['#4DB4E6', '#2A8FCB'], deep: '#2178B4', foam: '#D6F0FC', edge: '#A9461F', sand: '#E0703F', rock: '#7A5A4A', low: '#2F8F45', top: '#55B551', lit: '#67C35C', speck: '#FFFFFF', tuft: '#2F8F45', dots: ['#FFFFFF', '#FFD65C'], tree: ['#2C8A44', '#45A64D', '#6CC45A'], props: ['soccergoal', 'hoop'] },
    forest: { sea: ['#58BFC4', '#2F9FA8'], deep: '#268A94', foam: '#CDF0EC', edge: '#A8854F', sand: '#DDC08A', rock: '#5E4632', low: '#3B7A33', top: '#6DAF45', lit: '#8DC95F', path: '#C9A66B', speck: '#A8854F', tuft: '#3B7A33', dots: ['#E8503F', '#FFFFFF'], tree: ['#2F6E35', '#478F42', '#74B357'], props: ['oak', 'mushrooms'] },
    desert: { sea: ['#5CC8D6', '#2FACBE'], deep: '#2596A8', foam: '#D2F3F4', edge: '#C98B45', sand: '#F6DCA2', rock: '#A65F35', low: '#D69B4C', top: '#F2C877', lit: '#F9DA98', path: '#FBE7B9', speck: '#C98B45', tuft: '#8FAE55', dots: ['#C98B45', '#FFF1D2'], props: ['cactus', 'oasis'] },
    mountain: { sea: ['#7CB9E0', '#5499CC'], deep: '#4387BB', foam: '#DCEFFA', edge: '#8C97A8', sand: '#C9CFD8', rock: '#5B6478', low: '#5E8F5A', top: '#8DB879', lit: '#A9CE92', path: '#D5D2C2', speck: '#8C97A8', tuft: '#5E8F5A', dots: ['#B79DF2', '#FFFFFF'], tree: ['#2B6E56', '#3F8E6F', '#69B592'], props: ['cairn', 'crookpine'] },
    crystal: { sea: ['#7C74D6', '#5A50B8'], deep: '#493F9F', foam: '#D9D2FF', edge: '#6B4FB0', sand: '#C9B6F2', rock: '#4B3B8C', low: '#5E58B8', top: '#8E86E2', lit: '#ABA5F0', path: '#CFC8FA', speck: '#FFFFFF', tuft: '#58C3CE', dots: ['#8FE3E8', '#FFA9C6'], props: ['crystals', 'glowshroom'] },
    story: { sea: ['#9C8CEB', '#7D6BD6'], deep: '#6B59C4', foam: '#F0E6FF', edge: '#D98BB0', sand: '#FFE0EC', rock: '#7A4F86', low: '#4FA88C', top: '#7FD6A8', lit: '#A6E8C4', path: '#FFEFC2', speck: '#D98BB0', tuft: '#4FA88C', dots: ['#FFD65C', '#FF9DC0'], tree: ['#7E5BC9', '#A083E6', '#C6B2F7'], props: ['beanstalk', 'rainbowgate'] },
    moon: { sea: ['#2B3560', '#1A2145'], deep: '#121735', foam: '#8FA3D9', edge: '#7C8296', sand: '#A9AFC0', rock: '#5C6278', low: '#9096A8', top: '#D5D9E3', lit: '#E9ECF2', path: '#C2C7D5', speck: '#868CA0', tuft: '#A3A9BB', dots: ['#B4BACB', '#B4BACB'], props: ['lander', 'flagpole'] }
  };
  const themeOf = id => THEMES[id] || THEMES.tropical;
  const G = window.QI_LAND({ shade, rng, blob });
  const land = (cx, cy, rx, ry, seed, water = true, theme, o) => G.land(cx, cy, rx, ry, seed, water, themeOf(theme), o);
  /* ways to restyle your own island. Each one opens at a level and costs nothing. */
  const LOOKS = {
    lay: { n: 'Path', pic: 'path', opts: [['sand', 'Sand', 1, '#D9CB6E'], ['none', 'Just grass', 1, '#55B551'], ['flowers', 'Flower ring', 3, '#F595AB'], ['cobble', 'Cobbles', 5, '#B7BFC9'], ['boards', 'Boardwalk', 8, '#B07B4C']] },
    trees: { n: 'Trees', pic: 'tree', opts: [['leafy', 'Leafy', 1, '#45A64D'], ['pine', 'Pines', 2, '#2F7D5B'], ['autumn', 'Autumn', 4, '#E08E3C'], ['blossom', 'Blossom', 6, '#F3A0BE'], ['palm', 'Palms', 9, '#3E9B46']] },
    water: { n: 'Water', pic: 'drop', opts: [['own', 'Theme water', 1, '#1C9BB5'], ['mint', 'Mint lagoon', 3, '#35B79A'], ['deep', 'Deep blue', 5, '#2A6FB5'], ['sunset', 'Sunset', 7, '#E8876B'], ['violet', 'Violet bay', 10, '#7C6BC4']] },
    roof: { n: 'Roofs', pic: 'roof', opts: [['coral', 'Coral', 1, '#D9542F'], ['blue', 'Blue', 3, '#2A74B0'], ['green', 'Green', 5, '#2F8A4B'], ['gold', 'Gold', 8, '#E9AE36'], ['plum', 'Plum', 11, '#8A63C7']] }
  };
  const WATER = { mint: ['#6AD3B8', '#35B79A', '#2BA288', '#D2F5EA'], deep: ['#4E94D6', '#2A6FB5', '#215E9E', '#C7E1F7'], sunset: ['#F4AE8E', '#E8876B', '#D97358', '#FFE3CF'], violet: ['#A294E0', '#7C6BC4', '#6959B0', '#DED7F8'] }, TREES = { autumn: ['#B8542A', '#E08E3C', '#F2B95A'], blossom: ['#E37FA3', '#F3A0BE', '#FBC3D5'], pine: ['#1F5E45', '#2F7D5B'] };
  const styled = (th, st) => { if (!st) return th; const w = WATER[st.water], t = TREES[st.trees]; return { ...th, lay: st.lay, ...(w ? { sea: [w[0], w[1]], deep: w[2], foam: w[3] } : {}), ...(t && th.tree ? { tree: t } : {}) }; };
  const ROOF = { blue: ['#3E86D8', '#2B65A8', '#1B4273', '#7FB2EC'], green: ['#3FA35C', '#2B7D43', '#175229', '#7CCB92'], gold: ['#F2B93B', '#D0921C', '#7F5200', '#FFDD8C'], plum: ['#8F6BE0', '#6F4CC0', '#40267E', '#B79DF2'] }, HOUSES = ['hut', 'treehouse', 'cottage', 'villa', 'tv2', 'tv3', 'shop2', 'shop3'];
  const reroof = (s, id, st) => { const r = st && ROOF[st.roof]; return r && HOUSES.includes(id) ? s.replace(/#D9542F/g, r[0]).replace(/#A93A1C/g, r[1]).replace(/#7E2410/g, r[2]).replace(/#EE7C55/g, r[3]) : s; };
  /* what each size of island has that the last one didn't */
  const GAINS = ['', 'More room and more trees', 'A pier with a rowing boat', 'A hill at the back', 'A second little island with a bridge', 'A waterfall', 'A lookout island', 'A snowy mountain and a rainbow'];
  const landmarks = (cx, cy, rx, ry, theme, k = 0.33) => themeOf(theme).props.map((id, i) => itemAt(cx + (i ? 0.74 : -0.72) * rx, cy - 0.24 * ry, rx * k, id)).join('');
  /* everything that stands on an island is drawn in art-things.js */
  const TH = window.QI_THINGS, BIG = TH.big, ITEM = {}, use = id => { if (ITEM[id] === undefined) ITEM[id] = TH.T[id] ? TH.keep(id, TH.build(id)) : ''; return ITEM[id]; };   // each thing is drawn the first time it's needed
  const nest = (x, y, w, h, vb, body, extra = '') => `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${vb}" overflow="visible" ${extra}>${body}</svg>`;
  const itemAt = (x, y, w, id, extra, flip) => { const big = BIG.includes(id); const vb = big ? '-30 -90 60 94' : '-20 -52 40 56'; const h = big ? w * 94 / 60 : w * 56 / 40; const top = big ? w * 90 / 60 : w * 52 / 40; return nest(x - w / 2, y - top, w, h, vb, flip ? `<g transform="scale(-1 1)">${use(id)}</g>` : use(id), extra); };
  const inner = id => critter(id, false, true).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const critterAt = (x, y, w, id, extra = '') => nest(x - w / 2, y - w * 0.98, w, w, '-6 -16 112 114', inner(id), extra);
  const SLOTS = [[-0.55, -0.4], [0.05, -0.68], [0.62, -0.35], [-0.8, 0.08], [0.82, 0.05], [-0.3, -0.05], [0.33, -0.1], [-0.55, 0.48], [0.55, 0.5], [0, -0.32], [-0.15, 0.4], [0.2, 0.45], [0.75, -0.6], [-0.28, -0.72], [-0.85, -0.3], [0.38, -0.62], [0.9, 0.38], [-0.88, 0.4], [-0.02, 0.1], [0.62, 0.14], [-0.58, 0.02], [0.34, 0.72]];
  // island sizes, by level: the first few come quickly, the last ones take most of a school year
  const SIZES = [[1, 'Sandbar'], [2, 'Islet'], [4, 'Cay'], [7, 'Cove'], [11, 'Island'], [17, 'Big Island'], [26, 'Grand Island'], [41, 'Paradise']];
  const tierOf = lvl => SIZES.filter(s => lvl >= s[0]).length || 1;
  /* medals on wooden buoys, on a rope round the back half of the island. The first ones in the list get the best spots */
  function medalRing(list, own, cx, cy, rx, ry, th) {
    const hilly = own >= 4, n = list.length, half = n / 2, X = rx * 1.17, Y = ry * (hilly ? 1.26 : 1.36), size = Math.min(34, 25 + own * 1.1), top = hilly ? 34 : 9, low = -2;
    const deg = Array.from({ length: n }, (_, k) => { const i = k >> 1, t = 90 - top - (90 - top - low) * i / (half - 1); return k % 2 ? 180 + t : 360 - t; });   // 270 is straight up
    const P = d => [cx + Math.cos(d * Math.PI / 180) * X, cy + Math.sin(d * Math.PI / 180) * Y], arc = (a, b) => { let d = ''; for (let k = a; k <= b; k += 3) { const [x, y] = P(k); d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${(y + 6).toFixed(1)}`; } return d; };
    const ds = deg.slice().sort((a, b) => a - b), line = hilly ? arc(ds[0], ds[half - 1]) + arc(ds[half], ds[n - 1]) : arc(ds[0], ds[n - 1]);
    let svg = `<path d="${line}" fill="none" stroke="#7E5230" stroke-width="4.4" stroke-linecap="round"/><path d="${line}" fill="none" stroke="#E2B27C" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="5 4"/>`; const at = [];
    list.map((m, k) => ({ m, d: deg[k] })).sort((a, b) => P(a.d)[1] - P(b.d)[1]).forEach(({ m, d }) => { const [x, y] = P(d), k = size / 40; svg += m.t ? `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><g class="bob-slow">${window.QI_MEDAL.float(m.m, m.t)}</g></g>` : `<g transform="translate(${x.toFixed(1)} ${(y + 6).toFixed(1)})"><ellipse cy="3" rx="8" ry="2.6" fill="#fff" opacity=".5"/><ellipse rx="5.6" ry="4.4" fill="#C98B4E" stroke="#6B3F1A" stroke-width="1.5"/></g>`; if (m.t) at.push({ id: m.id, x, y: y - 2, w: size }); });
    return { svg, at };
  }
  function islandScene(o) {
    const W = 480, H = 324, tier = o.tier || 1, rx = 140 + tier * 8, ry = rx * 0.54, cx = 240, cy = 184 - tier, th = styled(themeOf(o.theme), o.style), R = rng((o.seed || 7) + 99);
    const P = (u, v) => [cx + u * rx * 0.62, cy - ry * 0.12 + v * ry * 0.56], own = o.big ? 0 : tier;
    let s = `<rect x="-900" y="-400" width="2300" height="1200" fill="${th.sea[1]}"/>` + G.sea(o.wide ? -620 : -120, -60, o.wide ? 1720 : 720, 460, (o.seed || 7) + 5, th);
    for (let k = 0; k < 8; k++) { const x = R() * W, y = R() * H; if (Math.abs(x - cx) < rx * 1.2 && Math.abs(y - cy) < ry * 1.3) continue; s += `<path class="wv" style="animation-delay:-${(k * 0.7).toFixed(1)}s" d="M${x.toFixed(0)} ${y.toFixed(0)} q6 -4 12 0 t12 0" stroke="${th.foam}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
    // little islands off the coast, once the main one is big enough
    const isl = (x, y, a, seed, on) => G.land(x, y, a, a * 0.5, seed, true, th, { plain: true }) + on;
    if (own >= 8) s += G.rainbow(cx + rx * 0.12, cy - ry * 0.42, rx * 0.56);
    if (own >= 7) s += isl(cx - rx * 0.98, cy - ry * 1.06, 40, 41, itemAt(cx - rx * 0.98, cy - ry * 1.12, 26, 'lighthouse'));
    s += G.land(cx, cy, rx, ry, o.seed || 7, true, th);
    const ring = o.ring && !o.big ? medalRing(o.ring, own, cx, cy, rx, ry, th) : null; if (ring) s += ring.svg;
    if (own >= 5) { const x = cx + rx * 1.13, y = cy + ry * 0.92; s += isl(x, y, 47, 23, itemAt(x + 17, y - 5, 28, 'umbrella')) + G.bridge(cx + rx * 0.6, cy + ry * 0.22, x - 19, y - 9, 21); }
    if (own >= 4) s += G.hill(cx - rx * 0.06, cy - ry * 0.68, rx * (own >= 8 ? 0.84 : 0.74), own >= 8 ? 78 : own >= 6 ? 68 : 52, th, { snow: own >= 8 || o.theme === 'snow', fall: own >= 6 });
    if (own >= 3) s += G.dock(cx - rx * 0.62, cy + ry * 0.86, 0.95);
    s += landmarks(cx, cy, rx, ry, o.theme);
    if (th.tree) [[-0.56, -0.98], [0.02, -1.16], [0.5, -1.02], [-0.92, -0.62], [0.9, -0.66]].slice(0, 2 + Math.ceil(tier / 3)).forEach(([u, v], k) => { const [x, y] = P(u, v); const sz = rx / 140 * (0.86 + (k % 3) * 0.14); if (own >= 4 && (k === 1)) return; s += o.style && o.style.trees === 'palm' ? itemAt(x, y, 40 * sz, 'palm') : o.style && o.style.trees === 'pine' ? G.pine(x, y, sz * 0.95, th.tree) : G.tree(x, y, sz, th.tree); });
    for (let k = 0; k < 9; k++) { const a = R() * Math.PI * 2, d = 0.75 + R() * 0.3, [x, y] = P(Math.cos(a) * d, Math.sin(a) * d); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.3" fill="${th.dots[k % 2]}"/>`; }
    [[-1.2, o.ring ? 0.5 : own >= 3 ? 0.2 : 0.62, 1], o.ring ? [1.24, own >= 5 ? -0.86 : 0.46, 0.8] : [1.2, -0.5, 0.8]].forEach(([u, v, q]) => { s += G.reef(cx + u * rx, cy + v * ry, 9 * q, th); });
    if (!o.theme || o.theme === 'tropical' || o.theme === 'japan') s += `<path transform="translate(${(cx + rx * 0.52).toFixed(1)} ${(cy + ry * 0.92).toFixed(1)})" d="M0 -5L1.6 -1.6L5 -1.6L2.4 .8L3.4 4.4L0 2.4L-3.4 4.4L-2.4 .8L-5 -1.6L-1.6 -1.6Z" fill="#EF6A4C" stroke="#A53F28" stroke-width="1" stroke-linejoin="round"/>`;
    const things = [];
    (o.items || []).forEach((it, j) => {
      if (j === o.hide) return;
      const [u, v] = it.pos || (it.id === 'boat' && !o.big ? [1.6, 0.9] : SLOTS[j % SLOTS.length]), [x, y] = P(u, v);
      const ex = o.deco ? `data-drag="${j}" class="drag" tabindex="0" role="button" aria-label="Move the ${it.n || it.id}. Drag it, or use the arrow keys."` : '';
      const w = rx * (o.big ? it.w || 0.27 : 0.36 - tier * 0.012), one = reroof(itemAt(x, y, w, it.id, ex, it.f), it.id, o.style);
      things.push({ y, s: it.id && j === o.drop ? `<g class="drop-in">${one}</g>` : one });
    });
    (o.critters || []).forEach((b, j) => { const spots = [[0.06, 0.9], [-0.42, 0.82], [0.5, 0.86]], [x, y] = P(...spots[j % 3]); things.push({ y, s: critterAt(x, y, Math.min(48, rx * (j ? 0.24 : 0.29)), b) }); });
    if (o.name) { const sx = cx - rx * 0.78, sy = cy + ry * 0.45, lw = Math.max(52, o.name.length * 6.3 + 20); things.push({ y: sy, s: `<rect x="${(sx - 1.6).toFixed(1)}" y="${(sy - 22).toFixed(1)}" width="3.2" height="22" fill="#C98B4E" stroke="#6B3F1A" stroke-width="1.2"/><rect x="${(sx - lw / 2).toFixed(1)}" y="${(sy - 40).toFixed(1)}" width="${lw.toFixed(1)}" height="20" rx="6" fill="#FFFFFF" stroke="#2B2A3A" stroke-width="2"/><text x="${sx.toFixed(1)}" y="${(sy - 26).toFixed(1)}" text-anchor="middle" font-size="11.5" font-family="Londrina Solid, sans-serif" font-weight="600" fill="#2B2A3A">${esc(o.name)}</text>` }); }
    s += things.sort((a, b) => a.y - b.y).map(t => t.s).join('');
    return { svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-hidden="true">${s}</svg>`, geo: { cx, cy, rx, ry, W, H, tier: own || 0 }, at: (u, v) => { const [x, y] = P(u, v); return [x / W * 100, y / H * 100]; }, sea: th.sea[1], ring: ring && ring.at.map(r => ({ id: r.id, x: r.x / W * 100, y: r.y / H * 100, w: r.w / W * 100 })) };
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* the class archipelago: class island in the middle, students in a ring */
  function miniWheel() {
    const C = ['#18808A', '#FFD65C', '#2A74B0', '#F0805C', '#2F8A4B', '#FFD65C', '#18808A', '#F0805C']; let p = '';
    C.forEach((c, i) => { const a0 = i / 8 * Math.PI * 2, a1 = (i + 1) / 8 * Math.PI * 2; p += `<path d="M32 32 L${(32 + 28 * Math.cos(a0)).toFixed(1)} ${(32 + 28 * Math.sin(a0)).toFixed(1)} A28 28 0 0 1 ${(32 + 28 * Math.cos(a1)).toFixed(1)} ${(32 + 28 * Math.sin(a1)).toFixed(1)}Z" fill="${c}" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>`; });
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#C98B4E" stroke="#6B3F1A" stroke-width="2.4"/>${p}<circle cx="32" cy="32" r="28" fill="none" stroke="#6B3F1A" stroke-width="1.6"/><circle cx="32" cy="32" r="5.4" fill="#C98B4E" stroke="#6B3F1A" stroke-width="2"/></svg>`;
  }
  function archipelago(students, cls) {
    // up to 13 islands fit in one ring. A bigger class gets a bigger sea with two or three rings
    const n = students.length, rings = n <= 13 ? [[n, 158, 100]] : n <= 27 ? [[Math.round(n * 0.36), 168, 108], [0, 278, 178]] : [[Math.round(n * 0.22), 172, 106], [Math.round(n * 0.33), 278, 174], [0, 372, 243]], k = rings.length === 1 ? 1 : rings.length === 2 ? 1.62 : 2.1, W = 400 * k, H = 270 * k, CX = W / 2, CY = 132 * k;
    if (rings.length > 1) rings[rings.length - 1][0] = n - rings.slice(0, -1).reduce((a, r) => a + r[0], 0);
    const seats = n < 6 ? 6 : 0, round = ([m, a0, b0], turn) => Array.from({ length: m }, (_, i) => { const a = -Math.PI / 2 + (i + turn) * Math.PI * 2 / m; return [CX + Math.cos(a) * a0, CY + Math.sin(a) * b0]; });
    const spots = seats ? round([seats, 146, 92], 0) : []; if (!seats) rings.forEach((r, j) => { let best = round(r, 0), far = 0; if (j) for (let q = 0; q < 24; q++) { const l = round(r, q / 24), d = Math.min(...l.map(p => Math.min(...spots.map(o => Math.hypot((p[0] - o[0]) * 0.8, (p[1] - o[1]) * 1.15))))); if (d > far) { far = d; best = l; } } spots.push(...best); });
    const fs = k === 1 ? 10.4 : k < 2 ? 14 : 17, cut = s => k > 1 && s.length > 9 ? s.slice(0, 8) + '\u2026' : s;
    let s = '';
    const ct = themeOf(cls.theme); s += G.sea(-10, -10, W + 20, H + 20, 31, ct);
    const R = rng(3);
    for (let j = 0; j < 9 * k; j++) s += `<path class="wv" style="animation-delay:-${(j * 0.6 % 5).toFixed(1)}s" d="M${(R() * W).toFixed(0)} ${(R() * H).toFixed(0)} q5 -3.5 10 0 t10 0" stroke="${ct.foam}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    // someone who helped the class town gets a real bridge; everyone else is a row of stepping stones
    students.forEach((st, i) => { const [x, y] = spots[i]; if (st.bridge && i < rings[0][0]) { const q = Math.hypot((x - CX), (y - CY) / 0.6), a = [(x - CX) / q, (y - CY) / q]; s += G.bridge(CX + a[0] * 44, CY + a[1] * 44, x - a[0] * 14, y - a[1] * 14, 9.5, { arch: 3 }); } else if (i < rings[0][0]) for (let q = 1; q < 9; q++) s += `<ellipse cx="${(CX + (x - CX) * q / 9).toFixed(1)}" cy="${(CY + (y - CY) * q / 9 + 2).toFixed(1)}" rx="3" ry="1.8" fill="${ct.sand}" stroke="${ct.edge}" stroke-width=".8"/>`; });
    if (seats && n) spots.slice(n).forEach(([x, y], q) => { s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cy="2.4" rx="19" ry="9.4" fill="${ct.foam}" opacity=".75"/><path d="M-14 1.6C-15 -3.4 -6 -5.4 1 -5.2C9 -5.4 15 -2.4 14 1.8C13 5.8 5 6.4 -2 6.2C-9 6.4 -13.4 5 -14 1.6Z" fill="${ct.sand}" stroke="${ct.edge}" stroke-width="1.4"/><path d="M${q % 2 ? 4 : -3} 0v-13" stroke="#6B3F1A" stroke-width="1.8" stroke-linecap="round"/><path d="M${q % 2 ? 4 : -3} -13l9 2.6l-9 3Z" fill="${['#FFD65C', '#F0805C', '#FFFFFF', '#8FE3E8', '#FF9DB4'][q % 5]}" stroke="#2B2A3A" stroke-width="1.1" stroke-linejoin="round"/></g>`; });
    const nb = Math.min(8, (cls.built || []).length), crx = (62 + nb * 3.6) * (k > 1 ? 1.12 : 1), cry = crx * 0.6;
    s += land(CX, CY, crx, cry, 101, true, cls.theme) + landmarks(CX, CY, crx, cry, cls.theme, 0.34);
    const cb = (cls.built || []).concat(cls.current ? ['scaffold'] : []);
    const cpos = [[-0.44, 0.02], [-0.06, -0.3], [0.36, 0.04], [0.1, 0.36], [-0.26, 0.42], [0.6, -0.24], [0.44, 0.44], [-0.62, 0.34], [0.2, -0.02]];
    cb.map((id, j) => [id, ...cpos[j % 9]]).sort((a, b) => a[2] - b[2]).forEach(([id, dx, dy]) => { s += itemAt(CX + dx * crx, CY + dy * cry, 30, id); });
    students.forEach((st, i) => {
      const [x, y] = spots[i], t = tierOf(1 + Math.floor(st.xp / 100)), rx = (17 + t * 2) * (k > 2 ? 1.25 : k > 1 ? 1.1 : 1), ry = rx * 0.6, name = cut(st.n);
      s += land(x, y, rx, ry, i * 31 + 5, true, st.theme) + landmarks(x, y, rx, ry, st.theme, 0.5);
      (st.items || []).slice(0, 2).forEach((id, j) => { s += itemAt(x + (j ? 9 : -10), y - 1 - j * 2, 13, id); });
      s += critterAt(x + 1, y + ry * 0.55, k > 1 ? 26 : 20, st.critter);
      const lw = name.length * fs * 0.54 + 12;
      s += `<rect x="${(x - lw / 2).toFixed(1)}" y="${(y + ry + 3).toFixed(1)}" width="${lw.toFixed(1)}" height="${(fs * 1.25).toFixed(1)}" rx="4" fill="#FFFFFF" stroke="#2B2A3A" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${(y + ry + 3 + fs * 0.93).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-family="Londrina Solid, sans-serif" font-weight="900" fill="#2B2A3A">${esc(name)}</text>`;
    });
    return { k, svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${s}</svg>`, spots: spots.slice(0, Math.max(n, 1)).map(([x, y]) => [x / W * 100, y / H * 100]) };
  }

  // one small island, sized by how far the student has come
  function miniIsland(st) {
    const t = tierOf(1 + Math.floor(st.xp / 100)), rx = 22 + t * 4, th = themeOf(st.theme);
    return `<svg viewBox="0 0 120 84" aria-hidden="true"><rect width="120" height="84" fill="${th.sea[1]}"/>${G.sea(0, 0, 120, 84, st.n.length + 4, th)}${land(60, 50, rx, rx * 0.56, st.n.length * 31 + 5, true, st.theme)}${landmarks(60, 50, rx, rx * 0.56, st.theme, 0.44)}${(st.items || []).slice(0, Math.min(4, t)).map((id, j) => itemAt(60 + [-0.42, 0.42, -0.1, 0.16][j] * rx, 50 + [-0.12, -0.1, -0.3, -0.26][j] * rx, 10 + t * 1.1, id)).join('')}${critterAt(60, 50 + rx * 0.3, 26, st.critter)}</svg>`;
  }
  const MAT = {
    wood: '<path d="M6 15 L19 6 Q25 3 28 8 Q31 13 26 17 L13 26Z" fill="#B97C4A" stroke="#6E4220" stroke-width="2" stroke-linejoin="round"/><ellipse cx="9.5" cy="20.5" rx="4.6" ry="6.6" transform="rotate(-32 9.5 20.5)" fill="#EBC590" stroke="#6E4220" stroke-width="2"/><ellipse cx="9.5" cy="20.5" rx="1.6" ry="2.8" transform="rotate(-32 9.5 20.5)" fill="none" stroke="#A8733F" stroke-width="1.4"/>',
    stone: '<path d="M4 24 L6 13 L14 6 L24 8 L29 17 L27 26 H7Z" fill="#A9B2C0" stroke="#566073" stroke-width="2" stroke-linejoin="round"/><path d="M6 13 L14 6 L24 8 L18 14Z" fill="#CDD4DE"/><path d="M6 13 L18 14 L29 17 M18 14 L17 26" fill="none" stroke="#7B8699" stroke-width="1.4"/>',
    shell: '<path d="M16 27 C5 24 2 13 7 8 C10 5 13 6 16 5 C19 6 22 5 25 8 C30 13 27 24 16 27Z" fill="#FFB59E" stroke="#B5533B" stroke-width="2" stroke-linejoin="round"/><path d="M16 26 V7 M14.5 26 L9.5 9 M17.5 26 L22.5 9" stroke="#D97B60" stroke-width="1.6" fill="none"/><path d="M12 27 H20 L18 30 H14Z" fill="#FFB59E" stroke="#B5533B" stroke-width="2" stroke-linejoin="round"/>'
  };
  const matSvg = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${MAT[id]}</svg>`;

  // each pack's bag has its own print: gingham, waves, leaves, vines, spots, throwing stars
  const PRINT = {
    farm: () => { let s = ''; for (let i = 0; i < 9; i++) s += `<path d="M${i * 14 + 3} 0V152" stroke="#D9513F" stroke-width="7" opacity=".5"/>`; for (let i = 0; i < 11; i++) s += `<path d="M0 ${i * 14 + 6}H120" stroke="#D9513F" stroke-width="7" opacity=".5"/>`; return s; },
    ocean: () => { let s = ''; for (let i = 0; i < 10; i++) s += `<path d="M${-10 - (i % 2) * 9} ${26 + i * 12}${'q4.5 -7 9 0t9 0'.repeat(8)}" fill="none" stroke="#BDEFF7" stroke-width="3" opacity=".75"/>`; return s; },
    wild: () => { let s = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const X = x * 22 + (y % 2) * 11 + 4, Y = y * 15 + 34, r = (x * 47 + y * 73) % 360; s += `<g transform="translate(${X} ${Y}) rotate(${r})"><path d="M0 -7C6 -4 6 4 0 7C-6 4 -6 -4 0 -7Z" fill="${(x + y) % 2 ? '#2F7A45' : '#A5481F'}"/><path d="M0 -4V9" stroke="#5A2E12" stroke-width="1.3"/></g>`; } return s; },
    jungle: () => { let s = ''; for (let i = 0; i < 7; i++) { const X = i * 19 + 3; s += `<path d="M${X} 20q8 14 0 28t0 28t0 28t0 28" fill="none" stroke="#1F6B3C" stroke-width="3"/>`; for (let j = 0; j < 8; j++) s += `<ellipse cx="${X + (j % 2 ? 8 : -3)}" cy="${30 + j * 13}" rx="6" ry="3" fill="#2F8F45" transform="rotate(${j % 2 ? -30 : 30} ${X + (j % 2 ? 8 : -3)} ${30 + j * 13})"/>`; } return s; },
    arcade: () => { const H = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], S = ['..x..', '..x..', 'xxxxx', '..x..', '..x..'], C = ['#F0479B', '#35D6E8', '#FFD65C']; let s = ''; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const X = x * 22 + (y % 2) * 11 - 4, Y = y * 18 + 30; let d = ''; ((x + y) % 2 ? H : S).forEach((r, j) => [...r].forEach((c, i) => { if (c === 'x') d += `M${X + i * 2.4} ${(Y + j * 2.4).toFixed(1)}h2.5v2.5h-2.5z`; })); s += `<path d="${d}" fill="${C[(x + y * 2) % 3]}"/>`; } return s; },
    ninja: () => { let s = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) s += `<path transform="translate(${x * 26 + (y % 2) * 13 + 4} ${y * 17 + 36}) rotate(${(x * 31 + y * 17) % 90})" d="M0 -8L2.4 -2.4L8 0L2.4 2.4L0 8L-2.4 2.4L-8 0L-2.4 -2.4Z" fill="#8D99BF"/>`; return s; }
  };
  function pack(p) {
    const feat = p.items.slice(-2).map(([id]) => id).concat(p.items[0][0]);
    const ch = (id, x, y, w, op) => p.deco ? nest(x, y, w, w, '-28 -54 56 60', use(id), op ? `opacity="${op}"` : '') : nest(x, y, w, w, '-6 -16 112 114', critter(id).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), (op ? `opacity="${op}"` : ''));
    const K = shade(p.dark, -0.42), zig = y => Array.from({ length: 9 }, (_, i) => `L${14 + (i + 0.5) * 10.4} ${i % 2 ? y : y - 7}`).join(' '), light = ['#0F5F69', '#2B2A3A', '#18808A'].includes(p.dark);
    // a snack bag: crimped at both ends, one round window, inked like everything else
    return `<svg viewBox="0 0 120 152" aria-hidden="true"><g stroke="${K}" stroke-width="3.2" stroke-linejoin="round">
      <path d="M12 14 ${zig(12)} L108 14 L106 38 Q112 76 106 116 L109 140 ${Array.from({ length: 9 }, (_, i) => `L${106 - (i + 0.5) * 10.4} ${i % 2 ? 140 : 147}`).join(' ')} L11 140 L14 116 Q8 76 14 38Z" fill="${p.color}"/>${PRINT[p.id] ? `<g stroke="none"><clipPath id="pk_${p.id}"><path d="M14 32 L106 32 Q112 76 106 116 L107 124 L13 124 L14 116 Q8 76 14 32Z"/></clipPath><g clip-path="url(#pk_${p.id})">${PRINT[p.id]()}</g><path d="M14 38 Q8 76 14 116 M106 38 Q112 76 106 116" fill="none" stroke="${K}" stroke-width="3.2"/></g>` : ''}
      <path d="M12 14 ${zig(12)} L108 14 L106.6 31 Q60 36 13.4 31Z" fill="${p.dark}"/><path d="M13 123 Q60 128 107 123 L109 140 ${Array.from({ length: 9 }, (_, i) => `L${106 - (i + 0.5) * 10.4} ${i % 2 ? 140 : 147}`).join(' ')} L11 140Z" fill="${p.dark}"/>
      <ellipse cx="60" cy="72" rx="39" ry="33" fill="#E4F4F4"/></g>
      ${ch(feat[1], 13, 62, 30)}${ch(feat[2], 77, 62, 30)}${ch(feat[0], 28, 36, 64)}
      <path d="M16 104 Q60 109 104 103 L105 121 Q60 127 15 122Z" fill="#FFFFFF" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><text x="60" y="119" text-anchor="middle" font-size="${p.n.length > 11 ? 11.6 : 13.5}" font-family="Londrina Solid, sans-serif" font-weight="900" fill="${INK}">${esc(p.n)}</text>
      </svg>`;
  }
  function qr(code) {
    const R = rng(+String(code).replace(/\D/g, '') || 1), N = 25; let s = '';
    const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#2B2A3A"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#2B2A3A"/>`;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9), mid = x > 9 && x < 15 && y > 9 && y < 15;
      if (!inF && !mid && R() < 0.5) s += `<rect x="${x}" y="${y}" width="1" height="1" fill="#2B2A3A"/>`;
    }
    return `<svg viewBox="-1 -1 27 27" shape-rendering="crispEdges" aria-hidden="true"><rect x="-1" y="-1" width="27" height="27" fill="#fff"/>${s}${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}<g shape-rendering="auto"><rect x="10" y="10" width="5" height="5" rx="1.2" fill="#18808A"/><circle cx="12.5" cy="12.5" r="1.4" fill="#FFD166"/></g></svg>`;
  }

  // how much room each drawing takes, so every one fills its picture box the same way
  // the box each thing really fills, measured from the drawing
  const VB = {"balloonride":[-17.0,-52.8,34.0,56.0],"balloons":[-19.5,-50.5,39.5,53.8],"beanstalk":[-18.5,-59.5,36.2,63.2],"beehive":[-20.5,-33.2,41.0,37.0],"bench":[-20.0,-25.5,40.0,30.0],"birdhouse":[-14.8,-49.2,29.5,52.8],"blocks":[-17.5,-42.0,37.5,46.5],"board":[-21.0,-40.5,42.0,45.0],"boat":[-20.5,-46.5,41.5,50.5],"bouncy":[-22.5,-49.0,45.0,54.0],"bz1":[-21.0,-42.5,42.0,47.0],"bz2":[-25.2,-51.2,50.8,57.0],"bz3":[-32.2,-64.2,64.5,71.0],"cabinet":[-14.2,-44.5,29.8,48.2],"cactus":[-18.5,-44.2,37.0,47.8],"cairn":[-14.5,-33.8,32.8,37.2],"cake":[-19.5,-44.8,39.0,49.0],"campfire":[-17.8,-33.5,35.5,37.5],"cane":[-15.5,-44.8,31.8,49.2],"cave":[-23.2,-32.2,46.8,37.2],"cg1":[-17.0,-35.0,34.5,39.2],"cg2":[-26.0,-50.0,52.0,55.8],"cg3":[-33.0,-81.2,66.0,88.0],"chest":[-18.0,-32.5,37.5,37.0],"climbwall":[-16.5,-53.5,35.0,57.8],"clocktower":[-18.0,-88.2,36.0,92.2],"clocktower_2":[-30.5,-85.5,61.0,92.2],"clocktower_3":[-33.0,-83.8,66.0,90.5],"coaster":[-23.8,-51.8,47.5,56.8],"cocoa":[-22.0,-51.5,43.8,56.2],"cottage":[-23.0,-56.5,46.0,61.5],"crookpine":[-21.2,-49.5,41.5,53.8],"crystals":[-21.0,-37.0,41.2,41.2],"cs1":[-19.5,-39.8,38.0,44.0],"cs2":[-25.5,-60.2,51.5,65.8],"cs3":[-32.5,-84.5,66.0,91.2],"discoball":[-19.2,-43.2,37.0,46.8],"farm":[-21.0,-39.0,42.5,44.0],"farm2":[-30.0,-37.0,59.5,43.0],"farm3":[-34.5,-47.8,69.2,54.5],"ferris":[-32.8,-77.5,65.5,82.5],"ferris_2":[-30.5,-76.0,61.0,82.8],"ferris_3":[-33.0,-74.2,66.0,81.0],"fg1":[-14.5,-55.8,36.5,59.8],"fg2":[-28.5,-73.0,57.0,79.0],"fg3":[-33.5,-87.0,67.0,93.8],"flagpole":[-7.5,-45.5,29.0,48.8],"flowers":[-20.5,-19.5,40.2,23.8],"fountain":[-21.0,-42.0,42.5,47.0],"g_bud_ela":[-16.5,-37.5,33.0,40.2],"g_bud_langs":[-16.5,-37.5,33.0,40.2],"g_bud_math":[-16.5,-37.5,33.0,40.2],"g_bud_science":[-16.5,-37.5,33.0,40.2],"g_bud_social":[-16.5,-37.5,33.0,40.2],"g_can":[-24.8,-28.0,56.8,29.5],"g_flower_ela":[-16.5,-62.0,33.0,64.8],"g_flower_langs":[-16.5,-59.8,33.0,62.5],"g_flower_math":[-16.5,-59.8,33.0,62.5],"g_flower_science":[-16.5,-60.8,33.0,63.5],"g_flower_social":[-16.5,-59.2,33.0,62.0],"g_open_ela":[-16.5,-47.8,33.0,50.5],"g_open_langs":[-16.5,-46.2,33.0,49.0],"g_open_math":[-16.5,-46.2,33.0,49.0],"g_open_science":[-16.5,-47.0,33.0,49.8],"g_open_social":[-16.5,-46.0,33.0,48.8],"g_seed":[-16.5,-15.0,33.0,17.8],"g_sprout":[-16.5,-18.2,33.0,21.0],"ga1":[-17.0,-53.0,34.5,57.2],"ga2":[-30.5,-74.8,61.0,81.2],"ga3":[-32.2,-83.8,65.0,90.5],"gamepad":[-21.8,-38.8,43.5,43.0],"geode":[-18.5,-27.5,37.0,31.8],"glowshroom":[-19.0,-37.0,38.5,41.8],"gnome":[-12.0,-46.0,24.5,49.2],"gold_bear":[-23.5,-59.5,49.0,65.2],"gold_bug":[-23.5,-53.8,49.0,59.5],"gold_bunny":[-23.5,-60.8,49.0,66.5],"gold_cabinet":[-23.5,-60.5,49.0,66.2],"gold_chick":[-23.5,-55.0,49.0,60.8],"gold_claw":[-23.5,-60.0,49.0,65.8],"gold_cow":[-23.8,-55.0,49.2,60.8],"gold_crab":[-23.8,-53.8,49.8,59.5],"gold_deer":[-23.8,-59.5,49.2,65.2],"gold_dog":[-24.0,-55.0,49.5,60.8],"gold_duck":[-23.5,-55.0,49.0,60.8],"gold_fox":[-23.5,-59.5,49.0,65.2],"gold_frog":[-23.5,-54.0,49.0,59.8],"gold_goldchick":[-23.5,-55.0,49.0,60.8],"gold_koala":[-23.5,-54.0,49.0,59.8],"gold_monkey":[-24.0,-54.5,49.5,60.2],"gold_mouse":[-23.5,-59.5,49.0,65.2],"gold_ninjacat":[-23.5,-51.5,49.0,57.2],"gold_ninjafox":[-23.5,-51.5,49.0,57.2],"gold_ninjafrog":[-23.5,-48.2,49.0,54.0],"gold_ninjagold":[-23.5,-51.5,49.0,57.2],"gold_ninjamonkey":[-24.0,-44.5,49.5,50.2],"gold_ninjapanda":[-23.5,-48.2,49.0,54.0],"gold_ninjawolf":[-23.5,-51.5,49.0,57.2],"gold_octopus":[-24.5,-51.8,50.5,57.5],"gold_owl":[-23.5,-59.5,49.0,65.2],"gold_pad":[-23.5,-61.2,49.0,67.0],"gold_panda":[-23.5,-54.0,49.0,59.8],"gold_parrot":[-23.5,-54.5,49.0,60.2],"gold_penguin":[-23.5,-54.5,49.5,60.2],"gold_pig":[-23.5,-55.0,49.0,60.8],"gold_raccoon":[-23.5,-59.5,49.0,65.2],"gold_seal":[-23.5,-51.8,49.5,57.5],"gold_shark":[-23.5,-57.2,49.5,63.0],"gold_sheep":[-23.8,-55.0,49.2,60.8],"gold_ship":[-23.5,-58.8,49.0,64.5],"gold_slime":[-23.5,-59.8,49.0,65.5],"gold_snake":[-23.5,-54.0,49.0,59.8],"gold_tiger":[-23.5,-54.0,49.0,59.8],"gold_turtle":[-24.2,-54.5,50.2,60.2],"gold_whale":[-23.5,-55.8,49.5,61.5],"gold_wolf":[-23.5,-59.5,49.0,65.2],"hoop":[-16.0,-51.5,34.2,55.0],"hut":[-22.0,-42.8,44.0,47.2],"icecastle":[-23.0,-50.5,46.0,55.5],"icelantern":[-17.8,-31.5,35.8,35.0],"igloo":[-21.0,-26.5,43.5,31.5],"joystick":[-20.0,-50.5,40.0,54.8],"kite":[-12.2,-51.0,31.2,54.2],"kt1":[-11.5,-51.5,25.0,55.0],"kt2":[-28.5,-60.5,57.0,66.2],"kt3":[-33.0,-81.5,66.0,88.2],"l_air":[-17.0,-30.2,34.8,31.5],"l_autumn":[-17.5,-30.5,35.0,33.0],"l_bell":[-19.5,-30.2,39.0,33.2],"l_boat":[-18.5,-32.2,37.0,33.8],"l_bolt":[-17.5,-35.2,35.0,37.8],"l_bubbles":[-15.0,-29.8,29.2,31.0],"l_bulb":[-12.5,-30.5,25.0,30.8],"l_campfire":[-17.8,-33.5,35.5,37.5],"l_carrot":[-11.2,-35.2,21.8,37.8],"l_castle":[-17.5,-34.2,35.0,36.8],"l_cave":[-18.5,-27.5,37.0,29.0],"l_cloud":[-18.8,-23.8,37.5,21.2],"l_cold":[-14.8,-30.8,29.5,33.5],"l_crack":[-16.8,-23.2,33.5,24.8],"l_crystal":[-13.5,-27.2,27.0,28.8],"l_dandelion":[-13.2,-32.2,35.0,35.0],"l_dune":[-18.5,-26.8,37.0,28.2],"l_fog":[-20.0,-26.5,38.5,28.0],"l_fossil":[-16.2,-24.5,32.5,26.0],"l_frost":[-12.8,-29.5,26.5,30.0],"l_glacier":[-17.5,-26.5,35.0,29.0],"l_glass":[-11.5,-28.5,23.0,30.0],"l_greenhouse":[-16.5,-27.5,33.0,29.0],"l_heat":[-11.8,-31.2,23.8,34.2],"l_horseshoe":[-17.2,-29.5,34.5,31.0],"l_hourglass":[-13.2,-31.2,26.5,33.5],"l_ice":[-13.5,-25.5,27.0,27.0],"l_iceberg":[-18.8,-29.5,37.5,33.8],"l_icecream":[-12.0,-33.5,24.0,36.2],"l_iron":[-16.0,-21.5,34.0,23.0],"l_island":[-18.2,-34.2,36.5,36.5],"l_kite":[-18.5,-33.0,32.8,36.5],"l_lava":[-16.5,-27.0,33.0,30.5],"l_obsidian":[-15.2,-25.0,29.5,26.5],"l_oxygen":[-17.0,-29.5,35.0,32.2],"l_paper":[-12.5,-27.5,26.0,29.0],"l_plant":[-16.2,-27.8,32.5,30.2],"l_popcorn":[-15.2,-27.5,31.0,30.2],"l_pot":[-14.5,-30.2,29.0,31.8],"l_prism":[-20.0,-26.5,40.2,28.0],"l_pumice":[-18.5,-23.5,37.0,25.0],"l_rain":[-16.8,-30.8,33.8,33.0],"l_rainbow":[-19.8,-22.8,39.5,23.8],"l_river":[-18.5,-29.0,37.0,30.5],"l_rock":[-16.2,-21.0,32.8,22.5],"l_rust":[-16.0,-29.0,30.8,30.8],"l_salt":[-16.8,-27.8,32.2,30.2],"l_sand":[-17.5,-18.8,35.0,21.2],"l_sea":[-16.5,-23.2,33.0,24.8],"l_seed":[-12.0,-28.5,24.0,29.2],"l_sky":[-17.5,-29.0,35.0,30.5],"l_snow":[-16.8,-30.8,33.8,35.8],"l_soil":[-15.5,-21.2,31.0,22.8],"l_solar":[-18.0,-27.5,36.0,29.8],"l_spark":[-17.8,-31.0,34.8,32.5],"l_steam":[-14.5,-30.8,29.0,32.2],"l_storm":[-17.5,-31.5,35.2,36.5],"l_sun":[-17.0,-31.0,34.0,34.0],"l_sundial":[-17.5,-27.0,35.0,28.5],"l_sunflower":[-14.2,-32.8,27.5,35.5],"l_telescope":[-16.5,-31.2,34.8,33.8],"l_train":[-16.5,-33.5,34.8,35.8],"l_tree":[-15.2,-30.2,30.8,32.8],"l_turbine":[-18.0,-39.2,30.2,40.8],"l_valley":[-18.5,-27.0,37.0,29.0],"l_vault":[-18.5,-28.2,37.0,30.8],"l_water":[-13.8,-32.0,27.5,36.2],"l_waves":[-18.5,-27.8,37.0,29.2],"l_wind":[-17.0,-31.2,34.8,32.5],"lake":[-32.5,-28.8,65.0,33.2],"lamp":[-10.5,-52.5,21.0,55.8],"lander":[-19.5,-47.5,39.0,51.8],"learn1":[-19.5,-45.5,39.0,49.8],"learn2":[-31.0,-61.0,61.8,67.0],"learn3":[-34.8,-83.2,69.5,90.0],"lg1":[-20.5,-50.2,41.2,54.5],"lg2":[-31.5,-64.2,63.0,70.5],"lg3":[-34.5,-81.5,66.0,88.2],"library":[-29.8,-58.5,59.5,64.5],"library_2":[-30.5,-58.8,61.0,65.5],"library_3":[-33.0,-57.5,66.0,64.2],"lighthouse":[-16.5,-91.0,35.0,95.2],"lighthouse_2":[-30.5,-88.0,61.0,94.8],"lighthouse_3":[-33.0,-86.2,66.0,93.0],"log":[-22.0,-20.0,42.5,24.8],"lollipop":[-15.0,-48.0,30.0,51.2],"mailbox":[-14.5,-44.2,32.5,48.0],"market":[-27.5,-56.5,55.0,62.0],"market_2":[-30.5,-57.0,61.0,63.8],"market_3":[-33.0,-55.8,66.0,62.5],"mk_ela_0":[-21.5,-38.5,43.0,43.5],"mk_ela_1":[-16.5,-39.2,32.5,42.5],"mk_ela_2":[-20.5,-49.0,40.5,52.8],"mk_ela_3":[-25.2,-60.2,49.8,64.2],"mk_ela_4":[-28.8,-69.0,56.8,73.2],"mk_ela_5":[-30.8,-74.0,60.8,78.5],"mk_lang_0":[-21.5,-38.5,43.0,43.5],"mk_lang_1":[-25.2,-65.2,50.8,71.0],"mk_lang_2":[-31.8,-65.2,57.2,71.0],"mk_lang_3":[-31.8,-65.2,64.5,71.0],"mk_lang_4":[-31.8,-65.2,64.5,71.0],"mk_lang_5":[-31.8,-82.2,64.5,88.0],"mk_math_0":[-21.5,-38.5,43.0,43.5],"mk_math_1":[-25.0,-20.5,50.5,26.2],"mk_math_2":[-23.5,-35.8,49.0,41.5],"mk_math_3":[-23.5,-51.2,49.0,57.0],"mk_math_4":[-23.5,-66.8,49.0,72.5],"mk_math_5":[-23.5,-90.8,49.0,96.5],"mk_sci_0":[-21.5,-38.5,43.0,43.5],"mk_sci_1":[-23.5,-30.8,60.8,36.0],"mk_sci_2":[-26.5,-48.0,53.0,54.0],"mk_sci_3":[-26.5,-62.2,53.0,68.2],"mk_sci_4":[-26.5,-62.2,56.5,68.2],"mk_sci_5":[-38.0,-68.0,68.0,74.0],"mk_soc_0":[-21.5,-38.5,43.0,43.5],"mk_soc_1":[-26.5,-36.5,55.0,42.8],"mk_soc_2":[-27.0,-49.8,55.5,56.0],"mk_soc_3":[-27.0,-72.8,55.5,79.0],"mk_soc_4":[-31.8,-72.8,63.5,79.0],"mk_soc_5":[-31.8,-72.8,64.5,79.0],"mountain":[-32.2,-49.2,64.8,55.8],"mushrooms":[-19.0,-27.2,39.0,31.5],"oak":[-21.2,-49.8,42.5,53.5],"oasis":[-21.5,-45.0,46.2,48.8],"p_axolotl":[-21.5,-19.5,43.0,22.8],"p_bat":[-21.2,-29.2,42.5,32.5],"p_beaver":[-14.5,-24.5,34.5,27.8],"p_camel":[-19.5,-37.8,39.2,41.0],"p_cheetah":[-12.8,-25.2,35.0,28.5],"p_chimp":[-16.5,-26.5,33.0,29.8],"p_dragon":[-21.2,-27.2,43.5,30.5],"p_fennec":[-18.5,-33.8,38.5,37.0],"p_flamingo":[-16.2,-37.5,33.5,40.8],"p_glowworm":[-20.8,-24.2,39.0,27.5],"p_goat":[-17.2,-29.5,34.5,32.8],"p_hare":[-13.2,-32.5,28.0,35.8],"p_hedgehog":[-17.5,-27.5,35.0,30.8],"p_hermit":[-18.8,-28.8,38.8,32.0],"p_iguana":[-14.5,-29.5,35.0,32.8],"p_maleo":[-12.8,-30.0,31.0,33.2],"p_meerkat":[-11.5,-34.5,23.0,37.8],"p_phoenix":[-16.0,-33.5,37.5,36.8],"p_piggy":[-16.2,-25.8,34.0,29.0],"p_puffin":[-13.8,-25.5,27.5,28.8],"p_rat":[-21.0,-31.8,39.0,35.0],"p_redpanda":[-14.0,-27.2,35.2,30.5],"p_roo":[-13.5,-33.8,35.0,37.0],"p_salamander":[-15.0,-19.5,35.8,22.8],"p_squirrel":[-12.2,-30.8,31.2,34.0],"p_toucan":[-20.2,-26.5,36.5,29.8],"p_unicorn":[-13.0,-36.2,31.2,39.5],"p_walrus":[-17.0,-23.5,34.0,26.8],"p_yak":[-18.0,-29.2,36.0,32.8],"palm":[-15.5,-49.8,40.5,53.0],"pennant":[-20.8,-37.8,41.5,42.2],"pines":[-21.5,-45.0,43.0,49.5],"pixtree":[-16.5,-47.5,33.0,51.2],"play1":[-18.5,-46.5,38.0,50.8],"play2":[-30.8,-42.0,63.5,48.5],"play3":[-31.0,-58.5,70.0,65.2],"pond":[-21.0,-14.2,42.0,17.8],"pumpkins":[-19.8,-23.2,40.2,28.0],"rainbowgate":[-22.8,-41.0,45.5,46.0],"rock":[-18.2,-21.2,37.8,25.5],"rocket":[-20.5,-88.5,41.0,95.0],"rocket_2":[-30.5,-85.8,61.0,92.5],"rocket_3":[-33.0,-84.0,66.0,90.8],"s_bottle":[-29.5,-58.5,61.8,64.2],"s_clam":[-27.5,-64.2,55.0,70.0],"s_cup":[-27.2,-69.5,54.5,75.2],"s_dragon":[-29.2,-76.2,62.8,82.0],"s_owl":[-23.5,-68.5,49.0,74.2],"s_turtle":[-29.0,-65.2,60.5,71.0],"s_whale":[-26.8,-74.2,57.0,80.0],"sakura":[-19.8,-44.5,39.2,48.0],"sandarch":[-21.0,-35.8,41.8,40.5],"sandcastle":[-18.5,-41.5,41.0,46.2],"scaffold":[-20.2,-61.5,40.5,66.0],"ship":[-30.8,-74.5,61.8,79.2],"shop1":[-18.2,-40.2,36.5,44.5],"shop2":[-20.5,-40.5,42.2,45.2],"shop3":[-33.5,-56.5,67.0,63.2],"skates":[-21.5,-28.8,43.0,33.8],"sled":[-19.8,-26.5,42.0,31.2],"snowglobe":[-18.0,-42.8,36.0,46.8],"snowman":[-13.5,-48.5,28.0,52.0],"soccergoal":[-20.5,-34.5,41.5,39.2],"speaker":[-13.5,-41.5,36.2,45.0],"st1":[-20.5,-48.5,42.0,52.8],"st2":[-30.5,-57.5,64.2,64.0],"st3":[-32.0,-75.5,64.0,82.2],"stage":[-30.5,-55.5,61.0,62.0],"stage_2":[-30.5,-56.0,61.0,62.8],"stage_3":[-33.0,-55.0,66.0,61.8],"statue":[-16.0,-45.0,32.0,48.8],"storybook":[-22.2,-44.8,44.5,49.8],"swing":[-21.2,-43.2,42.5,48.0],"temple":[-23.0,-45.0,46.5,50.2],"tent":[-20.5,-39.8,41.0,44.5],"torii":[-23.2,-47.0,46.5,51.5],"tree":[-21.0,-41.8,42.2,45.2],"treehouse":[-18.8,-50.0,38.0,53.8],"tv1":[-20.2,-48.5,39.5,52.0],"tv2":[-35.8,-58.8,68.8,65.0],"tv3":[-39.8,-85.0,78.8,91.8],"umbrella":[-20.8,-49.5,41.8,52.8],"vents":[-20.0,-36.0,40.0,40.2],"villa":[-33.0,-63.5,67.2,70.0],"volcano":[-22.0,-53.8,44.5,58.8],"waterfall":[-20.8,-45.2,42.2,50.2],"well":[-20.5,-50.0,41.0,54.2],"windmill":[-28.5,-76.5,57.0,81.0],"windmill_2":[-30.5,-74.8,61.0,81.5],"windmill_3":[-33.0,-73.2,66.0,80.0]};
  window.QI_ART = { foes: FOES, LOOKS, GAINS, HOUSES, box: id => VB[id], piece: (id, f, style) => { const b = BIG.includes(id); return `<svg viewBox="${b ? '-30 -90 60 94' : '-20 -52 40 56'}" overflow="visible" aria-hidden="true">${reroof(f ? `<g transform="scale(-1 1)">${use(id)}</g>` : use(id), id, style)}</svg>`; }, thing: (id, m) => TH.keep(id + 'x' + m, TH.build(id, m)), THEMES, SIZES, BIG, miniIsland, G, themeOf, matSvg, miniWheel, critter, silhouette, islandScene, archipelago, itemSvg: id => { const b = VB[id]; if (!b) return `<svg viewBox="${BIG.includes(id) ? '-30 -90 60 94' : '-20 -52 40 56'}" overflow="visible" aria-hidden="true">${use(id)}</svg>`; return `<svg viewBox="${b.join(' ')}" preserveAspectRatio="xMidYMax meet" overflow="visible" aria-hidden="true">${use(id)}</svg>`; }, itemIds: () => TH.ids,   pack, qr, land, itemAt, critterAt, tierOf, SLOTS };
})();
