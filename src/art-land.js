/* Tropiquiz: the land and the water.
   An island is a slab with real height: grass on top with a ragged edge, a rocky cliff cut into facets, a beach around
   the foot of it, and rings of lighter water where the sea gets shallow. The land, the trees and the hill are drawn
   like the things that stand on them (art-things.js): soft corners and one outline in a darker version of their color. */
window.QI_LAND = function ({ shade, rng, blob }) {
  const f = v => (+v).toFixed(1), poly = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z', soft = (p, r) => window.QI_THINGS.pen('soft', 1, k => k.rp(p, r));

  /* a tapered curl of light water */
  const curl = (x, y, l, k, rot, c) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="M${f(-l / 2)} 0Q${f(-l * 0.1)} ${f(-l * k)} ${f(l / 2)} ${f(-l * 0.06)}Q${f(l * 0.02)} ${f(-l * k * 0.45)} ${f(-l / 2)} 0Z" fill="${c}"/>`;
  function sea(x, y, w, h, seed, c) {
    const R = rng(seed), n = Math.round(w * h / 5200); let s = '';
    for (let i = 0; i < n; i++) { const l = 24 + R() * 62, px = x + R() * w, py = y + R() * h; s += curl(px, py, l, 0.2 + R() * 0.16, (R() - 0.5) * 34 + (i % 4 ? 0 : 180), i % 3 ? c.sea[0] : c.deep); }
    return s;
  }

  /* what the clearing in the middle is made of */
  function laid(x, y, a, b, c, R) {
    let s = '';
    if (c.lay === 'cobble') for (let j = -3; j <= 3; j++) for (let i = -6; i <= 6; i++) { const u = (i + (j % 2 ? 0.5 : 0)) / 6.4, v = j / 3.6; if (u * u + v * v < 0.92) s += `<ellipse cx="${f(x + u * a)}" cy="${f(y + v * b)}" rx="${f(a * 0.068)}" ry="${f(b * 0.115)}" fill="${['#A9B2BD', '#B7BFC9', '#9BA5B2'][Math.floor(R() * 3)]}"/>`; }
    if (c.lay === 'boards') for (let j = -4; j <= 4; j++) { const v = j / 4.6, w = Math.sqrt(1 - v * v) * a * 0.96; s += `<path d="M${f(x - w)} ${f(y + v * b)}H${f(x + w)}" stroke="#7E5230" stroke-width="1.3"/><path d="M${f(x - w * 0.4 + (j % 3) * a * 0.2)} ${f(y + v * b)}v${f(b / 4.6)}" stroke="#7E5230" stroke-width="1.3"/>`; }
    if (c.lay === 'flowers') for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283, q = 1.02 + (i % 2) * 0.1, X = x + Math.cos(t) * a * q, Y = y + Math.sin(t) * b * q, col = ['#EF6A4C', '#FFFFFF', '#FFD65C', '#F595AB'][i % 4]; s += `<circle cx="${f(X)}" cy="${f(Y)}" r="3" fill="${c.low}"/><circle cx="${f(X)}" cy="${f(Y - 1.4)}" r="2.1" fill="${col}"/>`; }
    return s;
  }
  // a sports field: stripes from the mower, then the white lines
  function pitch(x, y, a, b, c, plain) {
    const N = 8, w = 2 / N, h = u => Math.sqrt(Math.max(0, 1 - u * u)) * b, X = u => f(x + u * a), pt = (u, k) => `${X(u)} ${f(y + k * h(u))}`; let s = '';
    for (let i = 0; i < N; i += 2) { const u0 = -1 + i * w, u = [0, 1, 2, 3, 4].map(k => u0 + w * k / 4); s += `<path d="M${u.map(q => pt(q, -1)).join('L')}L${u.slice().reverse().map(q => pt(q, 1)).join('L')}Z" fill="${c.lit}"/>`; }
    const l = Math.max(0.9, a * 0.013), st = `fill="none" stroke="#fff" stroke-width="${f(l)}" stroke-linecap="round"`, box = (k, w2) => `<path d="M${X(k)} ${f(y - h(k) * 0.42)}H${X(k + w2)}V${f(y + h(k) * 0.42)}H${X(k)}" ${st}/>`;
    return s + `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a * 0.9)}" ry="${f(b * 0.88)}" ${st}/>` + (plain ? '' : `<path d="M${f(x)} ${f(y - b * 0.88)}V${f(y + b * 0.88)}" ${st}/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a * 0.24)}" ry="${f(b * 0.26)}" ${st}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(l * 1.6)}" fill="#fff"/>` + box(-0.86, 0.22) + box(0.86, -0.22));
  }
  // square tiles, like the floor of an old game
  function tiles(x, y, a, b, c) {
    const n = 7, w = a / n, h = b / (n * 0.62); let s = '';
    for (let j = -7; j <= 7; j++) for (let i = -n; i < n; i++) { if ((i + j) & 1) continue; const far = Math.max(Math.abs(i), Math.abs(i + 1)) * w / a, v = Math.max(Math.abs(j), Math.abs(j + 1)) * h / b; if (far * far + v * v < 1.04) s += `M${f(x + i * w)} ${f(y + j * h)}h${f(w)}v${f(h)}h${f(-w)}Z`; }
    return `<path d="${s}" fill="${c.lit}" opacity=".75"/>`;
  }
  function land(cx, cy, rx, ry, seed, water, c, o = {}) {
    const R = rng(seed * 7 + 3), big = rx > 70, tiny = rx < 30, n = tiny ? 14 : big ? 30 : 20;
    const w1 = R() * 6, w2 = R() * 6, amp = 0.045;
    const ring = (x, y, a, b, jit) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, k = 1 + amp * Math.sin(t * 2 + w1) + amp * 0.8 * Math.sin(t * 3 + w2) + (R() - 0.5) * jit; return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k, t]; });
    const h = Math.max(3, Math.min(ry * 0.36, 30)), ty = cy - ry * 0.2;
    let s = '';
    if (water) s += `<path d="${blob(cx + rx * 0.02, cy + ry * 0.16, rx * 1.16, ry * 1.17, seed + 2, 0.05)}" fill="${c.sea[0]}"/><path d="${blob(cx + rx * 0.02, cy + ry * 0.17, rx * 1.07, ry * 1.05, seed + 4, 0.04)}" fill="${c.foam}"/>`;
    if (water && big) s += [[-1.12, 0.5, 200], [1.14, 0.3, -20], [-0.5, 1.28, 176], [0.62, 1.24, 184]].map(([a, b, r]) => curl(cx + a * rx, cy + b * ry, rx * 0.34, 0.22, r, c.foam)).join('');
    // beach, with a darker wet edge
    s += `<path d="${blob(cx + rx * 0.015, cy + ry * 0.15, rx * 1.0, ry * 0.94, seed, 0.05)}" fill="${c.edge}"/><path d="${blob(cx + rx * 0.01, cy + ry * 0.1, rx * 0.985, ry * 0.92, seed, 0.05)}" fill="${c.sand}"/>`;
    if (!tiny) s += [[-0.72, 0.66], [-0.34, 0.93], [0.3, 0.95], [0.7, 0.68]].map(([a, b]) => `<path d="M${f(cx + a * rx)} ${f(cy + b * ry)}q${f(rx * 0.03)} ${f(-rx * 0.016)} ${f(rx * 0.06)} 0" fill="none" stroke="${c.edge}" stroke-width="${f(Math.max(1, rx * 0.014))}" stroke-linecap="round"/>`).join('');
    // lanes on a running track
    if (c.turf && !tiny) s += [0.955, 0.905].map(k => `<path d="${blob(cx + rx * 0.01, cy + ry * 0.1, rx * 0.985 * k, ry * 0.92 * k, seed, 0.05)}" fill="none" stroke="#fff" stroke-width="${f(Math.max(0.8, rx * 0.009))}"/>`).join('');
    if (o.bare) return s;
    // the cliff: one flat face per bend, light from the left
    const top = ring(cx, ty, rx * 0.86, ry * 0.76, big ? 0.05 : 0.04), low = top.filter(p => p[2] > -0.01 && p[2] < Math.PI + 0.01), drop = low.map((p, i) => h * (0.55 + 0.5 * Math.sin(p[2])) * (0.9 + (i % 2) * 0.16));
    s += `<path d="${poly(low.map((p, i) => [p[0] + rx * 0.015, p[1] + drop[i] + h * 0.16]).concat(low.slice().reverse()))}" fill="${shade(c.edge, -0.16)}"/>`;
    const ol = tiny ? 0.8 : Math.max(1, Math.min(2.1, rx * 0.0135)), ink = shade(c.rock, -0.42), wall = low.map((p, i) => [p[0], p[1] + drop[i]]);
    s += `<path d="${poly(wall.concat(low.slice().reverse()))}${soft(top, rx * 0.05)}" fill="${ink}" stroke="${ink}" stroke-width="${f(ol * 2.6)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < low.length - 1; i++) { const a = low[i], b = low[i + 1], t = (a[2] + b[2]) / 2, col = shade(c.rock, t > 2.1 ? 0.13 : t > 1.35 ? 0.02 : -0.13), q = poly([a, b, [b[0], b[1] + drop[i + 1]], [a[0], a[1] + drop[i]]]); s += `<path d="${q}" fill="${shade(col, i % 2 ? 0.055 : -0.03)}" stroke="${shade(col, i % 2 ? 0.055 : -0.03)}" stroke-width=".7" stroke-linejoin="round"/>`; }
    // grass: the ragged edge hangs over the rock, then the lit top, then lighter and trodden patches
    const fr = []; low.forEach((p, i) => { fr.push([p[0], p[1] + h * (i % 2 ? 0.44 : 0.2)]); if (i < low.length - 1) { const b = low[i + 1]; fr.push([(p[0] + b[0]) / 2, (p[1] + b[1]) / 2 + h * (i % 3 ? 0.1 : 0.32)]); } });
    s += `<path d="${poly(low.slice().reverse().concat(fr))}" fill="${c.low}" stroke="${c.low}" stroke-width="${f(Math.max(0.8, rx * 0.012))}" stroke-linejoin="round"/><path d="${soft(top, rx * 0.05)}" fill="${c.top}" stroke="${c.top}" stroke-width="${f(Math.max(0.6, rx * 0.006))}" stroke-linejoin="round"/>`;
    if (!tiny) {
      s += `<path d="${blob(cx - rx * 0.36, ty - ry * 0.3, rx * 0.3, ry * 0.2, seed + 8, 0.12)}" fill="${c.lit}"/><path d="${blob(cx + rx * 0.45, ty + ry * 0.1, rx * 0.22, ry * 0.2, seed + 9, 0.12)}" fill="${c.lit}"/>`;
      if (c.path && !o.plain && c.lay !== 'none') { const pc = { cobble: '#C9CFD6', boards: '#B07B4C' }[c.lay] || c.path; s += `<path d="${blob(cx + rx * 0.02, ty + ry * 0.24, rx * 0.44, ry * 0.3, seed + 6, 0.1)}" fill="${pc}"/><path d="M${f(cx - rx * 0.1)} ${f(ty + ry * 0.46)}L${f(cx - rx * 0.17)} ${f(ty + ry * 0.72)}L${f(cx + rx * 0.03)} ${f(ty + ry * 0.74)}L${f(cx + rx * 0.1)} ${f(ty + ry * 0.46)}Z" fill="${pc}"/>` + (big ? laid(cx + rx * 0.02, ty + ry * 0.24, rx * 0.42, ry * 0.28, c, R) : ''); }
    }
    if (!tiny && (c.turf || c.tiles)) s += c.turf ? pitch(cx, ty, rx * 0.8, ry * 0.7, c, o.plain) : tiles(cx, ty, rx * 0.8, ry * 0.7, c);
    if (big && !c.turf && !c.tiles) for (let i = 0; i < 16; i++) { const t = R() * 6.283, d = 0.5 + R() * 0.42, x = cx + Math.cos(t) * d * rx * 0.8, y = ty + Math.sin(t) * d * ry * 0.7, k = rx * 0.013; s += `<path d="M${f(x - 2.6 * k)} ${f(y)}L${f(x - 1.6 * k)} ${f(y - 3 * k)}L${f(x - 0.5 * k)} ${f(y - 0.8 * k)}L${f(x + 0.3 * k)} ${f(y - 4 * k)}L${f(x + 1.1 * k)} ${f(y - 0.8 * k)}L${f(x + 2.4 * k)} ${f(y - 2.6 * k)}L${f(x + 2.8 * k)} ${f(y)}Z" fill="${i % 3 ? c.low : c.lit}"/>`; }
    return s;
  }

  /* ---- what an island gains as it grows. Same pen as the things that stand on it (art-things.js) ---- */
  const T = window.QI_THINGS, C = T.C, one = (id, m, d) => T.keep(id, T.pen(id, m, d)), move = (x, y, k, b) => `<g transform="translate(${f(x)} ${f(y)}) scale(${(+k).toFixed(2)})">${b}</g>`;
  // a rocky hill standing on the grass; tall ones have snow on top, and older ones a waterfall
  function hill(x, y, w, h, c, o = {}) {
    const key = 'hill' + [w, h, c.rock, c.top].join('').replace(/[^\w]/g, ''), rock = [shade(c.rock, 0.2), shade(c.rock, 0.02), shade(c.rock, -0.42), shade(c.rock, 0.36)], cap = o.snow ? ['#FFFFFF', '#D3E6F3'] : [c.top, c.low];
    return one(key, 1, k => {
      const X = v => x + w * v, Y = v => y - h * v, P = a => a.map(([u, v]) => [X(u), Y(v)]), q = a => k.rp(P(a), w * 0.05);
      let s = `<ellipse cx="${f(x)}" cy="${f(y + 1)}" rx="${f(w * 0.62)}" ry="${f(w * 0.09)}" fill="#12303A" opacity=".16"/>`;
      s += k.s(q([[-0.58, -0.02], [-0.44, 0.42], [-0.27, 0.56], [-0.13, 0.98], [0.1, 1], [0.22, 0.64], [0.4, 0.5], [0.57, -0.02], [0.4, -0.1], [0, -0.14], [-0.4, -0.1]]), rock, { w: 2.2, in:
        k.fl(`M${f(X(0.1))} ${f(Y(1.1))}L${f(X(0.2))} ${f(Y(0.6))}L${f(X(0.14))} ${f(Y(0.3))}L${f(X(0.3))} ${f(Y(-0.1))}H${f(X(0.7))}V${f(Y(1.1))}Z`, rock[1])
        + k.fl(q([[-0.6, 0.2], [-0.46, 0.5], [-0.24, 0.66], [-0.24, 0.46], [-0.33, 0.4], [-0.38, 0.24], [-0.46, 0.3], [-0.52, 0.14]]), c.top)
        + k.fl(q([[0.17, 0.7], [0.42, 0.58], [0.56, 0.2], [0.47, 0.26], [0.42, 0.38], [0.34, 0.32], [0.28, 0.48]]), c.low)
        + k.fl(q([[-0.3, 1.2], [0.3, 1.2], [0.24, 0.66], [0.13, 0.76], [0.06, 0.66], [-0.02, 0.8], [-0.1, 0.64], [-0.24, 0.74]]), cap[0])
        + k.fl(q([[0.08, 1.2], [0.3, 1.2], [0.24, 0.66], [0.13, 0.76], [0.1, 0.72]]), cap[1])
        + k.ln(`M${f(X(-0.3))} ${f(Y(0.24))}L${f(X(-0.25))} ${f(Y(0.12))}M${f(X(-0.16))} ${f(Y(0.4))}L${f(X(-0.12))} ${f(Y(0.26))}`, rock[1], 2) });
      if (o.fall) { const blue = [c.sea[0], c.sea[1], shade(c.deep, -0.35), c.foam]; s += `<g class="falls">${k.s(`M${f(X(-0.03))} ${f(Y(0.6))}Q${f(X(0.03))} ${f(Y(0.68))} ${f(X(0.09))} ${f(Y(0.6))}L${f(X(0.14))} ${f(Y(-0.03))}H${f(X(-0.08))}Z`, blue, { w: 1.7 })}<path class="fall-line" d="M${f(X(0.015))} ${f(Y(0.56))}L${f(X(-0.02))} ${f(Y(0))}M${f(X(0.055))} ${f(Y(0.56))}L${f(X(0.08))} ${f(Y(0))}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="7 6" fill="none"/></g>` + k.s(k.el(X(0.03), Y(-0.07), w * 0.22, w * 0.058), blue, { w: 1.7 }) + k.ln(`M${f(X(-0.08))} ${f(Y(-0.06))}Q${f(X(0.03))} ${f(Y(-0.13))} ${f(X(0.14))} ${f(Y(-0.06))}`, c.foam, 1.8); }
      return s;
    });
  }
  // a wooden pier with a rowing boat tied to it
  const pier = () => one('pier', 1.15, k => k.rope('M-44 22V37M-24 16V31M-4 9V24', C.wood, 3.4) + k.s(k.rp([[-52, 13], [4, -6], [12, 6], [-44, 26]], 3), C.wood, { in: k.ln('M-41 9L-33 23M-31 5.6L-23 19.4M-21 2.2L-13 16M-11 -1.2L-3 12.4M-1 -4.6L7 9', C.wood[2], 1.3) }) + k.rope('M-49 13V3M9 6V-6', C.wood, 3.4)),
    rowboat = () => one('rowboat', 1.15, k => '<ellipse cx="-62" cy="43" rx="23" ry="4.6" fill="#fff" opacity=".5"/>' + k.s('M-86 29Q-62 37 -38 27Q-39 41 -54 43.6H-70Q-83 43 -86 29Z', C.red, { low: 38 }) + k.s('M-86 29Q-62 21 -38 27Q-62 38.6 -86 29Z', C.bark, { w: 1.5 }) + k.rope('M-76 27L-50 42', C.gold, 2));
  const dock = (x, y, k) => move(x, y, k, pier() + `<g class="rock-slow">${rowboat()}</g>`);
  const rainbow = (x, y, r) => { const arc = (q, c, w) => `<path d="M${f(x - q)} ${f(y)}A${f(q)} ${f(q)} 0 0 1 ${f(x + q)} ${f(y)}" fill="none" stroke="${c}" stroke-width="${w}"/>`; return ['#EF6A4C', '#F2A93B', '#FFD65C', '#55B551', '#4A9BD6', '#9A78D6'].map((c, i) => arc(r - i * 5, c, 5.4)).join('') + arc(r + 2.8, '#A53F28', 1.8) + arc(r - 28, '#5B3FA0', 1.8); };

  /* trees for the back of an island */
  const tid = g => g.join('').replace(/#/g, ''), tree = (x, y, k, g) => move(x, y, k * 0.98, one('tree' + tid(g), 1.05, () => T.leafy(g))), pine = (x, y, k, g) => move(x, y, k * 1.04, one('pine' + tid(g), 1.05, () => T.spruce(g)));
  /* a wooden bridge between two points on the ground: planks laid across, posts along both sides and a rope for a rail.
     w is how wide it is to walk on. It bows up in the middle, and its width leans with the ground like everything else. */
  function bridge(x1, y1, x2, y2, w, o = {}) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), gl = Math.hypot(dx, dy / 0.58) || 1, nx = -(dy / 0.58) / gl * w / 2, ny = dx / gl * w / 2 * 0.58, k = w / 20, up = o.arch === undefined ? len * 0.11 : o.arch, [lit, mid, ink, pale] = [C.wood[0], C.wood[1], C.wood[2], C.wood[3]];
    const P = t => [x1 + dx * t, y1 + dy * t - up * 4 * t * (1 - t)], side = ny > 0.01 || (Math.abs(ny) <= 0.01 && nx > 0) ? 1 : -1, E = (t, s) => { const [x, y] = P(t); return [x + nx * s * side, y + ny * s * side]; };   // s: 1 is the side nearer to you
    const T = Array.from({ length: 13 }, (_, i) => i / 12), run = (s, lift = 0) => T.map(t => { const [x, y] = E(t, s); return [x, y - lift]; }), n = Math.max(4, Math.round(len / (7.4 * k + 1.2))), lw = Math.max(0.8, Math.min(1.7, 1.7 * k)), ol = `stroke="${ink}" stroke-width="${f(lw)}" stroke-linejoin="round"`;
    let s = `<path d="${poly(T.map(t => [x1 + dx * t + nx, y1 + dy * t + Math.abs(ny) + 5 * k]).concat(T.slice().reverse().map(t => [x1 + dx * t - nx, y1 + dy * t - Math.abs(ny) + 5 * k])))}" fill="#12303A" opacity=".2"/>`;
    s += `<path d="${poly(run(1).concat(run(1, -4.6 * k).reverse()))}" fill="${shade(ink, 0.12)}" ${ol}/>`;                    // the beam under the edge
    const posts = Math.max(3, Math.round(len / (30 * k)) + 1), at = Array.from({ length: posts }, (_, i) => 0.03 + 0.94 * i / (posts - 1)), hi = 13 * k;
    const rail = q => { let r = ''; const top = at.map(t => { const [x, y] = E(t, q); return [x, y - hi + 2 * k]; }); top.slice(1).forEach((b, i) => { const a = top[i], d = `M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 5.4 * k)} ${f(b[0])} ${f(b[1])}`; r += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${f(2.2 * k + lw * 0.9)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F3DDA6" stroke-width="${f(Math.max(0.7, 2 * k))}" stroke-linecap="round"/>`; }); at.forEach(t => { const [x, y] = E(t, q), a = 2.1 * k; r += `<rect x="${f(x - a)}" y="${f(y - hi)}" width="${f(a * 2)}" height="${f(hi + 2.6 * k)}" rx="${f(1.3 * k)}" fill="${lit}" ${ol}/><path d="M${f(x + a * 0.35)} ${f(y - hi + 1.6 * k)}V${f(y + 1.4 * k)}" stroke="${mid}" stroke-width="${f(1.3 * k)}"/>`; }); return r; };
    s += rail(-1);
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; s += `<path d="${poly([E(a, -1), E(b, -1), E(b, 1), E(a, 1)])}" fill="${i % 3 === 1 ? pale : i % 3 ? lit : shade(lit, 0.08)}" stroke="${ink}" stroke-width="${f(lw * 0.62)}" stroke-linejoin="round"/>`; }
    s += `<path d="${poly(run(-1).concat(run(1).reverse()))}" fill="none" ${ol}/>`;
    return s + rail(1);
  }
  // a rock in the water, with a ring of foam round it
  const reef = (x, y, r, c) => move(x, y, r / 9, `<ellipse cy="1.4" rx="16.4" ry="7" fill="${c.foam}"/>` + one('reef' + tid([c.rock]), 1, k => k.s('M-12 1C-13 -5 -9 -10 -4 -10.6C0 -14 8 -12 9 -6.6C12 -5 12.6 -1 11.4 1Q0 5 -12 1Z', [shade(c.rock, 0.26), shade(c.rock, 0.06), shade(c.rock, -0.42)], { low: -3.4 })));
  return { land, sea, curl, tree, bridge, hill, dock, rainbow, pine, reef };
};
