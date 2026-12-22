/* Class Island: the land and the water.
   An island is a slab with real height: grass on top with a ragged edge, a rocky cliff cut into facets, a beach around
   the foot of it, and rings of lighter water where the sea gets shallow. Land has no outline, on purpose. Only things
   you can use or collect are inked, so they stand out from the ground they are on. */
window.QI_LAND = function ({ shade, rng, blob }) {
  const f = v => (+v).toFixed(1), poly = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';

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
    if (o.bare) return s;
    // the cliff: one flat face per bend, light from the left
    const top = ring(cx, ty, rx * 0.86, ry * 0.76, big ? 0.05 : 0.04), low = top.filter(p => p[2] > -0.01 && p[2] < Math.PI + 0.01), drop = low.map((p, i) => h * (0.55 + 0.5 * Math.sin(p[2])) * (0.9 + (i % 2) * 0.16));
    s += `<path d="${poly(low.map((p, i) => [p[0] + rx * 0.015, p[1] + drop[i] + h * 0.16]).concat(low.slice().reverse()))}" fill="${shade(c.edge, -0.16)}"/>`;
    for (let i = 0; i < low.length - 1; i++) { const a = low[i], b = low[i + 1], t = (a[2] + b[2]) / 2, col = shade(c.rock, t > 2.1 ? 0.13 : t > 1.35 ? 0.02 : -0.13), q = poly([a, b, [b[0], b[1] + drop[i + 1]], [a[0], a[1] + drop[i]]]); s += `<path d="${q}" fill="${shade(col, i % 2 ? 0.055 : -0.03)}" stroke="${shade(col, i % 2 ? 0.055 : -0.03)}" stroke-width=".7" stroke-linejoin="round"/>`; }
    // grass: the ragged edge hangs over the rock, then the lit top, then lighter and trodden patches
    const fr = []; low.forEach((p, i) => { fr.push([p[0], p[1] + h * (i % 2 ? 0.44 : 0.2)]); if (i < low.length - 1) { const b = low[i + 1]; fr.push([(p[0] + b[0]) / 2, (p[1] + b[1]) / 2 + h * (i % 3 ? 0.1 : 0.32)]); } });
    s += `<path d="${poly(low.slice().reverse().concat(fr))}" fill="${c.low}" stroke="${c.low}" stroke-width="${f(Math.max(0.8, rx * 0.012))}" stroke-linejoin="round"/><path d="${poly(top)}" fill="${c.top}" stroke="${c.top}" stroke-width="${f(Math.max(0.8, rx * 0.014))}" stroke-linejoin="round"/>`;
    if (!tiny) {
      s += `<path d="${blob(cx - rx * 0.36, ty - ry * 0.3, rx * 0.3, ry * 0.2, seed + 8, 0.12)}" fill="${c.lit}"/><path d="${blob(cx + rx * 0.45, ty + ry * 0.1, rx * 0.22, ry * 0.2, seed + 9, 0.12)}" fill="${c.lit}"/>`;
      if (c.path && !o.plain && c.lay !== 'none') { const pc = { cobble: '#C9CFD6', boards: '#B07B4C' }[c.lay] || c.path; s += `<path d="${blob(cx + rx * 0.02, ty + ry * 0.24, rx * 0.44, ry * 0.3, seed + 6, 0.1)}" fill="${pc}"/><path d="M${f(cx - rx * 0.1)} ${f(ty + ry * 0.46)}L${f(cx - rx * 0.17)} ${f(ty + ry * 0.72)}L${f(cx + rx * 0.03)} ${f(ty + ry * 0.74)}L${f(cx + rx * 0.1)} ${f(ty + ry * 0.46)}Z" fill="${pc}"/>` + (big ? laid(cx + rx * 0.02, ty + ry * 0.24, rx * 0.42, ry * 0.28, c, R) : ''); }
    }
    if (big) for (let i = 0; i < 16; i++) { const t = R() * 6.283, d = 0.5 + R() * 0.42, x = cx + Math.cos(t) * d * rx * 0.8, y = ty + Math.sin(t) * d * ry * 0.7, k = rx * 0.013; s += `<path d="M${f(x - 2.6 * k)} ${f(y)}L${f(x - 1.6 * k)} ${f(y - 3 * k)}L${f(x - 0.5 * k)} ${f(y - 0.8 * k)}L${f(x + 0.3 * k)} ${f(y - 4 * k)}L${f(x + 1.1 * k)} ${f(y - 0.8 * k)}L${f(x + 2.4 * k)} ${f(y - 2.6 * k)}L${f(x + 2.8 * k)} ${f(y)}Z" fill="${i % 3 ? c.low : c.lit}"/>`; }
    return s;
  }

  /* ---- what an island gains as it grows ---- */
  // a rocky hill standing on the grass; tall ones have snow on top, and older ones a waterfall
  function hill(x, y, w, h, c, o = {}) {
    const L = shade(c.rock, 0.16), M = shade(c.rock, 0.04), D = shade(c.rock, -0.1); let s = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * 0.62)}" ry="${f(w * 0.1)}" fill="#000" opacity=".14"/>`;
    s += `<path d="M${f(x - w * 0.56)} ${f(y)}L${f(x - w * 0.42)} ${f(y - h * 0.42)}L${f(x - w * 0.24)} ${f(y - h * 0.6)}L${f(x - w * 0.12)} ${f(y - h * 0.96)}L${f(x + w * 0.08)} ${f(y - h)}L${f(x + w * 0.2)} ${f(y - h * 0.66)}L${f(x + w * 0.4)} ${f(y - h * 0.5)}L${f(x + w * 0.56)} ${f(y)}Q${f(x)} ${f(y + h * 0.12)} ${f(x - w * 0.56)} ${f(y)}Z" fill="${M}"/>`;
    s += `<path d="M${f(x - w * 0.56)} ${f(y)}L${f(x - w * 0.42)} ${f(y - h * 0.42)}L${f(x - w * 0.24)} ${f(y - h * 0.6)}L${f(x - w * 0.12)} ${f(y - h * 0.96)}L${f(x - w * 0.06)} ${f(y - h * 0.5)}L${f(x - w * 0.2)} ${f(y + h * 0.04)}Z" fill="${L}"/><path d="M${f(x + w * 0.08)} ${f(y - h)}L${f(x + w * 0.2)} ${f(y - h * 0.66)}L${f(x + w * 0.4)} ${f(y - h * 0.5)}L${f(x + w * 0.56)} ${f(y)}L${f(x + w * 0.3)} ${f(y + h * 0.05)}L${f(x + w * 0.18)} ${f(y - h * 0.4)}Z" fill="${D}"/>`;
    const cap = o.snow ? '#FFFFFF' : c.top, cap2 = o.snow ? '#D7E9F4' : c.low;
    s += `<path d="M${f(x - w * 0.16)} ${f(y - h * 0.86)}L${f(x - w * 0.12)} ${f(y - h * 0.98)}L${f(x + w * 0.08)} ${f(y - h * 1.02)}L${f(x + w * 0.15)} ${f(y - h * 0.8)}L${f(x + w * 0.08)} ${f(y - h * 0.7)}L${f(x + w * 0.02)} ${f(y - h * 0.82)}L${f(x - w * 0.06)} ${f(y - h * 0.68)}Z" fill="${cap}"/><path d="M${f(x - w * 0.5)} ${f(y - h * 0.24)}L${f(x - w * 0.42)} ${f(y - h * 0.45)}L${f(x - w * 0.26)} ${f(y - h * 0.62)}L${f(x - w * 0.24)} ${f(y - h * 0.46)}L${f(x - w * 0.34)} ${f(y - h * 0.4)}L${f(x - w * 0.36)} ${f(y - h * 0.26)}Z" fill="${c.top}"/><path d="M${f(x + w * 0.2)} ${f(y - h * 0.68)}L${f(x + w * 0.41)} ${f(y - h * 0.52)}L${f(x + w * 0.46)} ${f(y - h * 0.34)}L${f(x + w * 0.32)} ${f(y - h * 0.4)}L${f(x + w * 0.26)} ${f(y - h * 0.52)}Z" fill="${c.low}"/>`;
    if (o.fall) s += `<g class="falls"><path d="M${f(x - w * 0.02)} ${f(y - h * 0.66)}Q${f(x + w * 0.03)} ${f(y - h * 0.7)} ${f(x + w * 0.08)} ${f(y - h * 0.64)}L${f(x + w * 0.13)} ${f(y + h * 0.02)}H${f(x - w * 0.07)}Z" fill="${c.sea[0]}"/><path class="fall-line" d="M${f(x + w * 0.015)} ${f(y - h * 0.6)}L${f(x - w * 0.02)} ${f(y)}M${f(x + w * 0.055)} ${f(y - h * 0.6)}L${f(x + w * 0.075)} ${f(y)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="7 6" fill="none"/></g><ellipse cx="${f(x + w * 0.03)}" cy="${f(y + h * 0.07)}" rx="${f(w * 0.24)}" ry="${f(w * 0.066)}" fill="${c.foam}"/><ellipse cx="${f(x + w * 0.03)}" cy="${f(y + h * 0.075)}" rx="${f(w * 0.2)}" ry="${f(w * 0.05)}" fill="${c.sea[1]}"/>`;
    return s;
  }
  // a wooden pier with a rowing boat tied to it
  function dock(x, y, k) {
    let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * 10) / 10})">`;
    s += '<path d="M-44 22v13M-24 16v13M-4 9v13" stroke="#5F3F27" stroke-width="4" stroke-linecap="round"/><path d="M-50 14L4 -4L10 5L-44 24Z" fill="#B07B4C"/><path d="M-50 14L-44 24L-44 27L-51 17Z" fill="#7E5230"/><path d="M-44 24L10 5V8L-44 27Z" fill="#8A5A34"/><path d="M-41 11L-35 21M-31 8L-25 17.6M-21 4.6L-15 14M-11 1.3L-5 10.6M-1 -2L5 7" stroke="#7E5230" stroke-width="1.4"/>';
    return s + '<g class="rock-slow"><ellipse cx="-62" cy="40" rx="22" ry="5" fill="#fff" opacity=".45"/><path d="M-84 30Q-62 38 -40 28Q-42 42 -56 43H-70Q-80 42 -84 30Z" fill="#D9542F" stroke="#2B2A3A" stroke-width="2.4" stroke-linejoin="round"/><path d="M-81 30.5Q-62 37 -43 29Q-62 26 -81 30.5Z" fill="#7E3A20"/><path d="M-74 29L-50 40" stroke="#E9C48C" stroke-width="2.6" stroke-linecap="round"/></g></g>';
  }
  function rainbow(x, y, r) { return ['#EF6A4C', '#F2A93B', '#FFD65C', '#55B551', '#4A9BD6', '#9A78D6'].map((c, i) => `<path d="M${f(x - r + i * 5)} ${f(y)}A${f(r - i * 5)} ${f(r - i * 5)} 0 0 1 ${f(x + r - i * 5)} ${f(y)}" fill="none" stroke="${c}" stroke-width="5.4"/>`).join(''); }

  /* leafy trees for the back of an island */
  const tree = (x, y, k, g) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * 10) / 10})"><ellipse cx="2" cy="0" rx="12" ry="3.4" fill="#000" opacity=".16"/><path d="M-3 0L-2 -14H3L4 0Z" fill="#6E4A33"/><path d="M-17 -16Q-20 -28 -9 -31Q-8 -43 4 -42Q15 -42 16 -31Q24 -25 17 -15Q10 -9 0 -12Q-11 -8 -17 -16Z" fill="${g[0]}"/><path d="M-14 -20Q-16 -29 -7 -31Q-5 -41 4 -40Q12 -39 12 -31Q6 -24 -2 -26Q-7 -18 -14 -20Z" fill="${g[1]}"/><path d="M-4 -33Q-1 -38 5 -37" stroke="${g[2]}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  const pine = (x, y, k, g) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * 10) / 10})"><ellipse cx="2" cy="0" rx="10" ry="3" fill="#000" opacity=".16"/><path d="M-2.5 0V-8H2.5V0Z" fill="#6E4A33"/><path d="M-15 -7L-5 -22H-11L-3 -34H-8L0 -48L8 -34H3L11 -22H5L15 -7Z" fill="${g[0]}"/><path d="M-13 -8L-4 -22H-9L-2 -34H-6L0 -46L1 -34L-1 -22L-2 -9Z" fill="${g[1]}"/></g>`;
  /* a plank bridge from one point to another */
  function bridge(x1, y1, x2, y2, w) {
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, n = Math.max(3, Math.round(L / 4.2)); let s = '';
    for (let i = 0; i < n; i++) s += `<rect x="${f(i * L / n)}" y="${f(-w / 2 - (i % 3 === 1 ? 0.5 : 0))}" width="${f(L / n - 0.7)}" height="${f(w)}" rx=".7" fill="${i % 2 ? '#B07B4C' : '#9C6A3F'}"/>`;
    return `<g transform="translate(${f(x1)} ${f(y1)}) rotate(${f(a)})"><rect y="${f(-w / 2 + 2)}" width="${f(L)}" height="${f(w)}" fill="#0F5F69" opacity=".3"/>${s}<path d="M0 ${f(-w / 2)}H${f(L)}M0 ${f(w / 2)}H${f(L)}" stroke="#6E4A2C" stroke-width="1.1"/></g>`;
  }
  return { land, sea, curl, tree, bridge, hill, dock, rainbow, pine };
};
