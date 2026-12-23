/* Class Island prototype: all drawings, built as SVG strings. */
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
  function blook(id, sil, bare) {
    const key = id + (sil ? '_s' : '') + (bare ? '_' + bare : ''); UID[key] = UID[key] || ++uidN;
    const k = pen(!!sil, UID[key]);
    (CH[id] || CH.chick)(k, bare);
    return `<svg viewBox="-6 -16 112 114" overflow="visible" aria-hidden="true">${k.done()}</svg>`;
  }
  const silhouette = id => blook(id, true).replace('</svg>', `<text x="50" y="68" text-anchor="middle" font-size="34" font-family="Londrina Solid, sans-serif" font-weight="700" fill="#fff">?</text></svg>`);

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
    arcade: { sea: ['#4A3F92', '#352B70'], deep: '#291F5C', foam: '#6EE7FF', edge: '#6B4FD0', sand: '#9A7BFF', rock: '#3B2E86', low: '#1FA882', top: '#3FE0B0', lit: '#7BF2CF', path: '#FFE066', speck: '#FFE066', tuft: '#1FA882', dots: ['#FF5CA8', '#FFE066'], props: ['cabinet', 'blocks'] },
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
  const ROOF = { blue: ['#2A74B0', '#1B5280'], green: ['#2F8A4B', '#1E6233'], gold: ['#E9AE36', '#B57F17'], plum: ['#8A63C7', '#5F3F9B'] }, HOUSES = ['hut', 'treehouse', 'cottage', 'barn', 'house', 'market', 'villa', 'mansion', 'castle', 'cabin'];
  const reroof = (s, id, st) => { const r = st && ROOF[st.roof]; return r && HOUSES.includes(id) ? s.replace(/#D9542F|#FF6B6B/g, r[0]).replace(/#A93A1C|#E04E4E/g, r[1]) : s; };
  /* what each size of island has that the last one didn't */
  const GAINS = ['', 'More room and more trees', 'A pier with a rowing boat', 'A hill at the back', 'A second little island with a bridge', 'A waterfall', 'A lookout island', 'A snowy mountain and a rainbow'];
  const landmarks = (cx, cy, rx, ry, theme, k = 0.33) => themeOf(theme).props.map((id, i) => itemAt(cx + (i ? 0.74 : -0.72) * rx, cy - 0.24 * ry, rx * k, id)).join('');
  const sh = (w = 14) => `<ellipse cx="2" cy="1" rx="${w}" ry="3" fill="#000" opacity=".14"/>`;
  const ITEM = {
    flowers: sh(15) + '<circle cx="-8" cy="-6" r="7" fill="#4CC25A"/><circle cx="6" cy="-7" r="8" fill="#3BAF4C"/><circle cx="-1" cy="-3" r="6" fill="#4CC25A"/>' + [[-10, -10, '#FF6B6B'], [-3, -12, '#FFD166'], [5, -12, '#FF8FC8'], [9, -5, '#FFFFFF'], [-6, -2, '#FF6B6B']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${c}"/>`).join(''),
    rock: sh(15) + '<path d="M-15 0 Q-17 -12 -6 -17 Q6 -21 13 -11 Q18 -3 14 0Z" fill="#AEB6C2"/><path d="M-6 -17 Q6 -21 13 -11 Q4 -12 -6 -17Z" fill="#CDD3DB"/>',
    palm: sh(10) + '<path d="M0 0 Q6 -20 2 -38" stroke="#A0704A" stroke-width="5" fill="none" stroke-linecap="round"/>' + [-160, -120, -60, -20, 20].map((a, i) => `<ellipse cx="2" cy="-38" rx="14" ry="4" fill="${i % 2 ? '#3BAF4C' : '#4CC25A'}" transform="rotate(${a} 2 -38) translate(10 0)"/>`).join('') + '<circle cx="0" cy="-35" r="2.6" fill="#8B5A2B"/><circle cx="4" cy="-34" r="2.6" fill="#8B5A2B"/>',
    umbrella: sh(12) + '<rect x="-1.2" y="-30" width="2.4" height="30" fill="#8B97A7"/><path d="M-18 -28 Q0 -46 18 -28Z" fill="#FF6B6B"/><path d="M-6 -28 Q0 -44 6 -28Z" fill="#FFFFFF"/><path d="M-18 -28 Q-12 -32 -6 -28 Q0 -32 6 -28 Q12 -32 18 -28" fill="none" stroke="#E04E4E" stroke-width="1.2"/>',
    campfire: sh(12) + '<path d="M-11 0 L11 -5 M-11 -5 L11 0" stroke="#A0704A" stroke-width="4" stroke-linecap="round"/><path d="M-7 -4 C-9 -13 -2 -15 0 -24 C2 -15 9 -13 7 -4Z" fill="#FF6B6B"/><path d="M-3.5 -4 C-4.5 -10 0 -12 0 -16 C1 -12 4.5 -10 3.5 -4Z" fill="#FFD166"/>',
    tent: sh(17) + '<path d="M-17 0 L0 -28 L17 0Z" fill="#FFD166"/><path d="M0 -28 L17 0 L0 0Z" fill="#F5B700"/><path d="M-5 0 L0 -12 L5 0Z" fill="#2B2A3A"/><path d="M0 -28 L0 -33" stroke="#A0704A" stroke-width="2"/><path d="M0 -33 L7 -31 L0 -29Z" fill="#FF6B6B"/>',
    chest: sh(14) + '<rect x="-13" y="-16" width="26" height="16" rx="2" fill="#A0704A"/><path d="M-13 -16 Q0 -28 13 -16Z" fill="#B9844F"/><rect x="-13" y="-17" width="26" height="3" fill="#FFD166"/><rect x="-2.5" y="-14" width="5" height="7" rx="1" fill="#FFD166"/>',
    pond: '<ellipse cx="0" cy="-4" rx="19" ry="7.5" fill="#FFFFFF"/><ellipse cx="0" cy="-4" rx="17" ry="6" fill="#5FC9DD"/><ellipse cx="-5" cy="-5" rx="4" ry="1.6" fill="#3BAF4C"/><ellipse cx="6" cy="-3" rx="3" ry="1.2" fill="#3BAF4C"/><circle cx="7" cy="-4" r="1.7" fill="#FF8FC8"/>',
    hut: sh(17) + '<rect x="-14" y="-20" width="28" height="20" fill="#FFF3DE"/><rect x="3" y="-20" width="11" height="20" fill="#F2E2C4"/><rect x="-6" y="-12" width="7" height="12" rx="1.5" fill="#A0704A"/><rect x="5" y="-15" width="6" height="6" rx="1" fill="#8FD8F0"/><path d="M-19 -18 L0 -37 L19 -18Z" fill="#FF6B6B"/><path d="M0 -37 L19 -18 L0 -18Z" fill="#E04E4E"/>',
    boat: sh(15) + '<path d="M-17 -6 L17 -6 L11 0 L-11 0Z" fill="#A0704A"/><rect x="-1" y="-36" width="2" height="30" fill="#2B2A3A"/><path d="M1 -35 L15 -9 L1 -9Z" fill="#FFFFFF"/><path d="M-1 -29 L-12 -9 L-1 -9Z" fill="#4D96FF"/>',
    statue: sh(12) + '<rect x="-9" y="-10" width="18" height="10" rx="1.5" fill="#AEB6C2"/><rect x="-7" y="-14" width="14" height="4" fill="#CDD3DB"/><path d="M0 -42 L4 -32 L14 -31 L6 -24 L9 -14 L0 -20 L-9 -14 L-6 -24 L-14 -31 L-4 -32Z" fill="#FFD166"/><path d="M0 -42 L4 -32 L14 -31 L6 -24 L9 -14 L0 -20Z" fill="#F5B700"/>',
    treehouse: sh(16) + '<rect x="-3" y="-30" width="6" height="30" fill="#A0704A"/><circle cx="0" cy="-37" r="16" fill="#4CC25A"/><circle cx="7" cy="-42" r="11" fill="#3BAF4C"/><rect x="-12" y="-34" width="16" height="11" fill="#FFF3DE"/><path d="M-14 -34 L-4 -42 L6 -34Z" fill="#FF6B6B"/><rect x="-7" y="-31" width="4" height="5" fill="#4D96FF"/><path d="M-6 -23 L-6 -2 M-2 -23 L-2 -2 M-6 -16 L-2 -16 M-6 -9 L-2 -9" stroke="#A0704A" stroke-width="1.4"/>',
    lighthouse: sh(16) + '<circle cx="0" cy="-74" r="15" fill="#FFD166" opacity=".35"/><path d="M-11 0 L11 0 L7 -62 L-7 -62Z" fill="#FFFFFF"/><path d="M-10.3 -10 L10.3 -10 L9.6 -20 L-9.6 -20Z" fill="#FF6B6B"/><path d="M-8.7 -36 L8.7 -36 L8 -46 L-8 -46Z" fill="#FF6B6B"/><rect x="-10" y="-67" width="20" height="5" rx="1.5" fill="#2B2A3A"/><rect x="-6" y="-79" width="12" height="12" fill="#FFD166"/><path d="M-9 -79 L0 -88 L9 -79Z" fill="#FF6B6B"/>',
    windmill: sh(20) + '<path d="M-13 0 L13 0 L8 -44 L-8 -44Z" fill="#FFFFFF"/><path d="M3 0 L13 0 L8 -44 L2 -44Z" fill="#EDEFF3"/><rect x="-4.5" y="-14" width="9" height="14" rx="4.5" fill="#A0704A"/><path d="M-11 -43 L0 -55 L11 -43Z" fill="#4D96FF"/><g transform="translate(0 -48)">' + [20, 110, 200, 290].map(r => `<g transform="rotate(${r})"><rect x="-1.6" y="-28" width="3.2" height="26" fill="#A0704A"/><rect x="1.6" y="-27" width="7.5" height="19" fill="#FFF3DE"/></g>`).join('') + '<circle r="3.2" fill="#2B2A3A"/></g>',
    market: sh(20) + '<rect x="-19" y="-40" width="3" height="24" fill="#A0704A"/><rect x="16" y="-40" width="3" height="24" fill="#A0704A"/><rect x="-20" y="-16" width="40" height="16" rx="2" fill="#B9844F"/>' + [0, 1, 2, 3, 4].map(i => `<rect x="${-22 + i * 9}" y="-48" width="9" height="10" fill="${i % 2 ? '#FFFFFF' : '#00C2CB'}"/><circle cx="${-17.5 + i * 9}" cy="-38" r="4.5" fill="${i % 2 ? '#FFFFFF' : '#00C2CB'}"/>`).join('') + '<circle cx="-10" cy="-19" r="3.4" fill="#FFD166"/><circle cx="-2" cy="-19" r="3.4" fill="#FF6B6B"/><circle cx="6" cy="-19" r="3.4" fill="#2ECC71"/><circle cx="13" cy="-19" r="3.4" fill="#FFD166"/>',
    /* theme landmarks */
    pines: sh(16) + [[-8, 0, 1], [9, 2, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="-8" width="4" height="8" fill="#8A5A35"/><path d="M-13 -6 L0 -24 L13 -6Z M-11 -17 L0 -33 L11 -17Z M-8 -27 L0 -42 L8 -27Z" fill="#2F8F6B"/><path d="M-5 -35.5 L0 -42 L5 -35.5 Q0 -33 -5 -35.5Z M-6 -25 L0 -33 L6 -25 Q0 -22 -6 -25Z" fill="#FFFFFF"/></g>`).join(''),
    snowman: sh(12) + '<circle cx="0" cy="-9" r="10.5" fill="#FFFFFF"/><circle cx="0" cy="-24" r="8" fill="#FFFFFF"/><path d="M-10.5 -9 A10.5 10.5 0 0 0 10.5 -9 Q0 -3 -10.5 -9Z" fill="#D7E6F0"/><rect x="-8" y="-20" width="16" height="4" rx="2" fill="#E8503F"/><rect x="3" y="-19" width="4" height="9" rx="1.6" fill="#C73E30"/><circle cx="-3" cy="-26" r="1.2" fill="#231F29"/><circle cx="3" cy="-26" r="1.2" fill="#231F29"/><path d="M0 -24 L6 -22.6 L0 -21.6Z" fill="#F58A3C"/><rect x="-8" y="-33" width="16" height="2.6" fill="#3B3F58"/><rect x="-5" y="-41" width="10" height="9" fill="#3B3F58"/>',
    torii: sh(18) + '<rect x="-13" y="-34" width="4.4" height="34" fill="#D9412F"/><rect x="8.6" y="-34" width="4.4" height="34" fill="#B93325"/><rect x="-15" y="-28" width="30" height="3.6" fill="#D9412F"/><path d="M-20 -41 Q0 -36 20 -41 L18 -34 Q0 -31 -18 -34Z" fill="#D9412F"/><path d="M-21 -43 Q0 -38 21 -43 L20 -39.6 Q0 -35 -20 -39.6Z" fill="#3B3340"/><rect x="-2.6" y="-34" width="5.2" height="7" fill="#FFD166"/>',
    sakura: sh(12) + '<path d="M0 0 Q-3 -14 2 -26 M1 -16 Q8 -20 10 -28 M-1 -12 Q-8 -18 -9 -26" stroke="#7A4B3A" stroke-width="3.6" fill="none" stroke-linecap="round"/>' + [[-10, -28, 9], [2, -36, 11], [12, -30, 9], [-3, -27, 8], [6, -26, 8]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#FF9FBF"/>`).join('') + [[-12, -31, 5], [0, -40, 6], [11, -33, 5]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#FFC9DA"/>`).join('') + '<circle cx="-8" cy="-2" r="1.5" fill="#FF9FBF"/><circle cx="9" cy="-1" r="1.5" fill="#FF9FBF"/>',
    lollipop: sh(10) + '<rect x="-1.6" y="-26" width="3.2" height="26" fill="#FFFFFF"/><circle cx="0" cy="-33" r="13" fill="#FF6B9D"/><path d="M0 -33 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 5 -5" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>',
    cane: sh(9) + '<path d="M-5 0 V-30 A8 8 0 0 1 11 -30 V-25" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/><path d="M-5 0 V-30 A8 8 0 0 1 11 -30 V-25" fill="none" stroke="#E8503F" stroke-width="7" stroke-dasharray="5 6"/>',
    volcano: sh(20) + '<path d="M-21 0 Q-9 -12 -7 -31 L8 -31 Q10 -12 21 0Z" fill="#57474F"/><path d="M-7 -31 L8 -31 Q10 -12 21 0 H6 Q4 -14 2 -31Z" fill="#43363D"/><ellipse cx=".5" cy="-31" rx="7.6" ry="2.8" fill="#FFD166"/><path d="M-5 -30 Q-6 -18 -9 -11 Q-6 -8 -4 -13 Q-3 -17 -1 -21 Q1 -12 3 -7 Q6 -7 5 -13 Q5 -23 6 -30Z" fill="#FF7A33"/><circle cx="-3" cy="-39" r="3.4" fill="#9A8E95"/><circle cx="3" cy="-45" r="4.6" fill="#B5AAB0"/>',
    vents: sh(14) + '<path d="M-14 0 L-10 -13 L-3 -14 L0 0Z M1 0 L4 -9 L11 -10 L15 0Z" fill="#57474F"/><ellipse cx="-6.5" cy="-13.5" rx="3.6" ry="1.6" fill="#FFD166"/><ellipse cx="7.5" cy="-9.5" rx="3.6" ry="1.6" fill="#FFD166"/><path d="M-9 -15 C-11 -22 -6 -23 -6.5 -30 C-2 -25 -2 -20 -4 -15Z M5 -11 C3 -17 7 -18 7 -23 C11 -19 11 -15 10 -11Z" fill="#FF7A33"/>',
    cabinet: sh(13) + '<path d="M-11 0 V-24 L-8 -28 V-42 H11 V0Z" fill="#FF5CA8"/><path d="M6 0 V-42 H11 V0Z" fill="#C93A80"/><rect x="-6" y="-39" width="11" height="4" fill="#FFE066"/><rect x="-6" y="-33" width="11" height="10" fill="#1B1640"/><path d="M-4 -25 h2 v-2 h2 v-2 h2 v2 h1" stroke="#3FE0B0" stroke-width="1.6" fill="none"/><path d="M-12 -20 L6 -20 L6 -16 L-10 -16Z" fill="#8E6BFF"/><circle cx="-6" cy="-21.5" r="1.8" fill="#E8503F"/><circle cx="1" cy="-19" r="1.4" fill="#FFE066"/>',
    blocks: sh(16) + [[-14, -12, '#FFE066', '#D9A800'], [-2, -12, '#6EE7FF', '#2FA8C4'], [-8, -24, '#FF5CA8', '#C93A80'], [6, -36, '#3FE0B0', '#1FA882']].map(([x, y, c, d]) => `<rect x="${x}" y="${y}" width="12" height="12" fill="${d}"/><rect x="${x}" y="${y}" width="10" height="10" fill="${c}"/>`).join(''),
    lander: sh(15) + '<path d="M-7 -12 L-15 0 M7 -12 L15 0 M0 -12 V-2" stroke="#8A8FA3" stroke-width="2.6" stroke-linecap="round"/><path d="M-10 -12 H10 L8 -20 H-8Z" fill="#E0A93A"/><path d="M-9 -20 Q-9 -34 0 -34 Q9 -34 9 -20Z" fill="#EDEFF5"/><path d="M4 -33 Q9 -31 9 -20 H4Z" fill="#C3C8D6"/><circle cx="-1" cy="-26" r="3.4" fill="#4D96FF"/><path d="M0 -34 V-41 M-4 -41 Q0 -38 4 -41" stroke="#8A8FA3" stroke-width="1.8" fill="none"/>',
    flagpole: sh(8) + '<ellipse cx="9" cy="-1" rx="7" ry="2.4" fill="#8B91A4"/><rect x="-1.2" y="-38" width="2.4" height="38" fill="#EDEFF5"/><path d="M1 -38 H19 V-25 H1Z" fill="#6C5CE7"/><path d="M10 -36.4 l1.4 3 3.2 .4 -2.4 2.2 .7 3.2 -2.9 -1.6 -2.9 1.6 .7 -3.2 -2.4 -2.2 3.2 -.4Z" fill="#FFD166"/>',
    /* decorations, found in packs */
    gnome: sh(9) + '<path d="M-8 0 Q-9 -14 0 -14 Q9 -14 8 0Z" fill="#3E86D8"/><circle cx="0" cy="-17" r="6" fill="#F6CFA8"/><path d="M-7 -15 Q0 -3 7 -15 Q3 -12 0 -13 Q-3 -12 -7 -15Z" fill="#FFFFFF"/><path d="M-8 -19 Q0 -23 8 -19 L1 -40Z" fill="#E8503F"/><circle cx="-2.2" cy="-17" r="1" fill="#231F29"/><circle cx="2.2" cy="-17" r="1" fill="#231F29"/>',
    mailbox: sh(8) + '<rect x="-2" y="-20" width="4" height="20" fill="#A0704A"/><path d="M-11 -20 V-29 A6 6 0 0 1 -5 -35 H5 A6 6 0 0 1 11 -29 V-20Z" fill="#3E86D8"/><path d="M-11 -20 V-29 A6 6 0 0 1 1 -29 V-20Z" fill="#2B65A8"/><rect x="8" y="-38" width="2" height="10" fill="#E8503F"/><rect x="3" y="-38" width="7" height="4.6" fill="#E8503F"/>',
    beehive: sh(12) + '<rect x="-10" y="-4" width="20" height="4" fill="#A0704A"/><path d="M-9 -4 H9 V-10 H-9Z M-10 -10 H10 V-17 H-10Z M-9 -17 H9 V-24 H-9Z M-6 -24 H6 Q5 -31 0 -31 Q-5 -31 -6 -24Z" fill="#F5B93A"/><path d="M-10 -10 H10 M-10 -17 H10 M-9 -24 H9" stroke="#C98A1C" stroke-width="1.6"/><circle cx="0" cy="-8" r="2.6" fill="#4A3226"/><ellipse cx="13" cy="-28" rx="2.6" ry="2" fill="#FFD166"/><ellipse cx="12.4" cy="-30.4" rx="1.8" ry="1.3" fill="#FFFFFF"/><ellipse cx="-14" cy="-20" rx="2.6" ry="2" fill="#FFD166"/><ellipse cx="-13.4" cy="-22.4" rx="1.8" ry="1.3" fill="#FFFFFF"/>',
    birdhouse: sh(8) + '<rect x="-1.8" y="-24" width="3.6" height="24" fill="#8A5A35"/><rect x="-9" y="-38" width="18" height="16" fill="#8FD8C4"/><path d="M-13 -37 L0 -49 L13 -37Z" fill="#E8743B"/><circle cx="0" cy="-31" r="3.6" fill="#33505A"/><rect x="-1" y="-26.5" width="2" height="4" fill="#8A5A35"/>',
    swing: sh(18) + '<path d="M-17 0 L-12 -38 M-7 0 L-12 -38 M17 0 L12 -38 M7 0 L12 -38" stroke="#C0453A" stroke-width="3" stroke-linecap="round"/><path d="M-13 -38 H13" stroke="#C0453A" stroke-width="3.6" stroke-linecap="round"/><path d="M-5 -37 L-3 -12 M5 -37 L7 -12" stroke="#8B97A7" stroke-width="1.3"/><rect x="-6" y="-13" width="16" height="3.4" rx="1.4" fill="#FFD166"/>',
    fountain: sh(19) + '<ellipse cx="0" cy="-5" rx="19" ry="7" fill="#AEB6C2"/><ellipse cx="0" cy="-7" rx="16" ry="5" fill="#5FC9DD"/><rect x="-2.6" y="-24" width="5.2" height="18" fill="#CDD3DB"/><ellipse cx="0" cy="-23" rx="9.5" ry="3.4" fill="#AEB6C2"/><ellipse cx="0" cy="-24" rx="7.4" ry="2.2" fill="#5FC9DD"/><path d="M0 -26 V-40 M0 -40 Q-9 -40 -8 -26 M0 -40 Q9 -40 8 -26 M-10 -22 Q-14 -18 -13 -9 M10 -22 Q14 -18 13 -9" stroke="#BFEFFA" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    balloonride: '<ellipse cx="2" cy="1" rx="9" ry="2.6" fill="#000" opacity=".14"/><path d="M-6 -14 L-10 -27 M6 -14 L10 -27" stroke="#8A5A35" stroke-width="1.4"/><rect x="-6" y="-14" width="12" height="9" rx="2" fill="#B9844F"/><path d="M0 -51 C15 -51 18 -34 8 -25 H-8 C-18 -34 -15 -51 0 -51Z" fill="#E8503F"/><path d="M0 -51 C6 -51 8 -34 4 -25 H-4 C-8 -34 -6 -51 0 -51Z" fill="#FFD166"/>',
    balloons: sh(6) + '<path d="M0 0 L-9 -26 M0 0 L1 -31 M0 0 L10 -25" stroke="#8B97A7" stroke-width="1.3"/><ellipse cx="-10" cy="-32" rx="7" ry="8.4" fill="#E8503F"/><ellipse cx="11" cy="-31" rx="7" ry="8.4" fill="#3E86D8"/><ellipse cx="0" cy="-40" rx="7.4" ry="9" fill="#FFD166"/>',
    pennant: sh(17) + '<rect x="-18" y="-32" width="2.6" height="32" fill="#A0704A"/><rect x="15.4" y="-32" width="2.6" height="32" fill="#A0704A"/><path d="M-17 -31 Q0 -20 17 -31" stroke="#6B7788" stroke-width="1.4" fill="none"/><path d="M-14 -29.4 L-7 -26.4 L-11.6 -19Z" fill="#E8503F"/><path d="M-5 -25.8 L4 -25.7 L-.4 -17Z" fill="#FFD166"/><path d="M6.4 -26 L14 -29.3 L12 -19.4Z" fill="#3E86D8"/>',
    speaker: sh(12) + '<rect x="-10" y="-38" width="20" height="38" rx="3" fill="#3B3F58"/><circle cx="0" cy="-12" r="7.4" fill="#6B7291"/><circle cx="0" cy="-12" r="3.4" fill="#23263A"/><circle cx="0" cy="-28" r="4.8" fill="#6B7291"/><circle cx="0" cy="-28" r="2" fill="#23263A"/><path d="M14 -34 q3 4 0 8 M17.5 -37 q5 7 0 14" stroke="#FF5CA8" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    cake: sh(15) + '<ellipse cx="0" cy="-2" rx="17" ry="4" fill="#E8EDF3"/><path d="M-13 -4 V-15 H13 V-4 Q0 0 -13 -4Z" fill="#F6CFA8"/><path d="M-13 -15 H13 V-11 Q9.7 -7 6.5 -11 Q3 -7 0 -11 Q-3 -7 -6.5 -11 Q-9.7 -7 -13 -11Z" fill="#FF9FBF"/><path d="M-9 -15 V-24 H9 V-15Z" fill="#F6CFA8"/><path d="M-9 -24 H9 V-20 Q6 -17 3 -20 Q0 -17 -3 -20 Q-6 -17 -9 -20Z" fill="#FFFFFF"/><rect x="-1.2" y="-32" width="2.4" height="8" fill="#3E86D8"/><path d="M0 -38 Q3 -34 0 -32 Q-3 -34 0 -38Z" fill="#FFB020"/>',
    discoball: sh(12) + '<path d="M-12 0 L0 -5 L12 0 M0 -5 V-14" stroke="#6B7291" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="0" cy="-27" r="13" fill="#A9B7DE"/><path d="M-13 -27 H13 M-11 -34 H11 M-11 -20 H11 M0 -40 V-14 M-6 -39 Q-10 -27 -6 -15 M6 -39 Q10 -27 6 -15" stroke="#6F7FB5" stroke-width="1.2" fill="none"/><rect x="-5" y="-33" width="4.4" height="5" fill="#FFFFFF"/><rect x="1" y="-26" width="4.4" height="5" fill="#FFC4E1"/><rect x="-10" y="-26" width="3.4" height="5" fill="#BFF4FF"/>',
    bouncy: sh(20) + '<rect x="-19" y="-12" width="38" height="12" rx="4" fill="#E8503F"/><rect x="-19" y="-36" width="9" height="28" rx="4" fill="#FFD166"/><rect x="10" y="-36" width="9" height="28" rx="4" fill="#FFD166"/><rect x="-10" y="-28" width="20" height="17" fill="#3E86D8"/><path d="M-20 -35 L-14.5 -47 L-9 -35Z M9 -35 L14.5 -47 L20 -35Z" fill="#E8503F"/><path d="M-6 -11 V-18 A6 6 0 0 1 6 -18 V-11Z" fill="#23507F"/><path d="M-10 -28 v-4 h4 v4 h4 v-4 h4 v4 h4 v-4 h4 v4" fill="#3E86D8"/>',
    coaster: sh(20) + '<path d="M-15 0 V-12 M-8 0 V-26 M8 0 V-26 M15 0 V-10" stroke="#8B97A7" stroke-width="2.2"/><path d="M-20 -6 Q-13 -8 -9 -20 A12.5 12.5 0 1 1 9 -20 Q3 -8 20 -7" fill="none" stroke="#E8503F" stroke-width="3.6" stroke-linecap="round"/><g transform="translate(-3 -41.5) rotate(-12)"><rect x="-6" y="-5" width="12" height="6" rx="2" fill="#FFD166"/><circle cx="-3" cy="1.4" r="1.6" fill="#3B3F58"/><circle cx="3" cy="1.4" r="1.6" fill="#3B3F58"/></g>',
    board: sh(16) + '<rect x="-15" y="-34" width="3" height="34" fill="#8A5A35"/><rect x="12" y="-34" width="3" height="34" fill="#8A5A35"/><rect x="-18" y="-38" width="36" height="24" rx="2" fill="#B9844F"/><rect x="-15.5" y="-35.5" width="31" height="19" fill="#F3DDB4"/><rect x="-13" y="-33" width="11" height="8" fill="#FFFFFF"/><rect x="2" y="-32" width="10" height="11" fill="#FFE27A"/><rect x="-11" y="-23.6" width="9" height="5" fill="#9BD8F0"/><circle cx="-7.5" cy="-33" r="1.3" fill="#E8503F"/><circle cx="7" cy="-32" r="1.3" fill="#E8503F"/>',
    /* class buildings */
    library: sh(24) + '<rect x="-22" y="-34" width="44" height="34" fill="#E9D5B0"/><rect x="14" y="-34" width="8" height="34" fill="#D2BA8E"/><path d="M-26 -34 L0 -54 L26 -34Z" fill="#8659C9"/><path d="M0 -54 L26 -34 H8Z" fill="#6C45AB"/><rect x="-5" y="-18" width="10" height="18" fill="#7A4B2E"/>' + [-18, -10.5, 7.5, 15].map(x => `<rect x="${x}" y="-29" width="4" height="29" fill="#FFF6E2"/>`).join('') + '<path d="M-7 -41 Q-3 -44 0 -41 Q3 -44 7 -41 V-35.6 Q3 -38 0 -35.6 Q-3 -38 -7 -35.6Z" fill="#FFFFFF"/><rect x="-25" y="-3" width="50" height="4" fill="#C9AE7E"/>',
    clocktower: sh(15) + '<rect x="-11" y="-62" width="22" height="62" fill="#D98A5B"/><rect x="5" y="-62" width="6" height="62" fill="#B96F43"/><rect x="-14" y="-64" width="28" height="5" fill="#FFF3DE"/><path d="M-14 -64 L0 -86 L14 -64Z" fill="#2F8F6B"/><circle cx="0" cy="-48" r="8.6" fill="#FFF8EA"/><circle cx="0" cy="-48" r="8.6" fill="none" stroke="#6B4120" stroke-width="2"/><path d="M0 -48 V-54 M0 -48 L4 -45.6" stroke="#231F29" stroke-width="1.8" stroke-linecap="round"/><path d="M-4 0 V-10 A4 4 0 0 1 4 -10 V0Z" fill="#6B4120"/><rect x="-3" y="-31" width="6" height="9" rx="3" fill="#FFE29A"/>',
    ferris: sh(24) + '<path d="M0 -44 L-15 0 M0 -44 L15 0" stroke="#5F6C82" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-46" r="30" fill="none" stroke="#E8503F" stroke-width="3.4"/>' + [0, 45, 90, 135].map(a => `<path d="M-30 0 H30" transform="translate(0 -46) rotate(${a})" stroke="#F3A79C" stroke-width="1.8"/>`).join('') + [0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => { const q = a * Math.PI / 180, x = Math.cos(q) * 30, y = -46 + Math.sin(q) * 30; return `<path d="M${(x - 5).toFixed(1)} ${y.toFixed(1)} h10 v4 a5 5 0 0 1 -10 0Z" fill="${['#FFD166', '#3E86D8', '#2FA065', '#BC83DA'][i % 4]}"/>`; }).join('') + '<circle cx="0" cy="-46" r="4.6" fill="#FFD166"/>',
    stage: sh(28) + '<rect x="-27" y="-9" width="54" height="9" fill="#8A5A35"/><rect x="-27" y="-11" width="54" height="4" fill="#C08B57"/><rect x="-22" y="-46" width="44" height="36" fill="#4A3470"/><path d="M-26 -50 H26 V-40 Q21.6 -34 17.3 -40 Q13 -34 8.6 -40 Q4.3 -34 0 -40 Q-4.3 -34 -8.6 -40 Q-13 -34 -17.3 -40 Q-21.6 -34 -26 -40Z" fill="#E8503F"/><path d="M-26 -42 Q-18 -26 -26 -10Z M26 -42 Q18 -26 26 -10Z" fill="#C73E30"/><path d="M-9 -30 L-15 -11 H-3Z M9 -30 L3 -11 H15Z" fill="#FFE29A" opacity=".45"/><rect x="-1" y="-24" width="2" height="14" fill="#C8D0DB"/><circle cx="0" cy="-25" r="2.6" fill="#231F29"/>',
    rocket: sh(18) + '<path d="M-9 -22 L-19 -4 V0 L-8 -6Z M9 -22 L19 -4 V0 L8 -6Z" fill="#E8503F"/><path d="M0 -88 C14 -72 13 -34 9 -8 H-9 C-13 -34 -14 -72 0 -88Z" fill="#F4F7FB"/><path d="M0 -88 C14 -72 13 -34 9 -8 H3 C7 -34 8 -70 0 -88Z" fill="#CFD8E4"/><path d="M0 -88 C7 -80 10 -72 11 -64 H-11 C-10 -72 -7 -80 0 -88Z" fill="#E8503F"/><circle cx="0" cy="-50" r="6.4" fill="#4D96FF"/><circle cx="0" cy="-50" r="6.4" fill="none" stroke="#8FA0B8" stroke-width="2.4"/><rect x="-7" y="-9" width="14" height="4" fill="#5F6C82"/><path d="M-5 -5 Q0 9 5 -5Z" fill="#FFB020"/>',
    scaffold: '<rect x="-16" y="-46" width="32" height="46" rx="4" fill="#FFFFFF" fill-opacity=".55" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M-16 -16 L16 -30 M-16 -30 L16 -44" stroke="#A0704A" stroke-width="2"/><rect x="-1" y="-58" width="2" height="12" fill="#A0704A"/><path d="M1 -58 L12 -54 L1 -50Z" fill="#FFD166"/>'
  };
  const BIG = ['lighthouse', 'windmill', 'market', 'library', 'clocktower', 'ferris', 'stage', 'rocket', 'scaffold'].concat(window.QI_MORE.big);
  Object.assign(ITEM, window.QI_MORE.items);
  /* Ink around everything that stands on an island: the same drawing underneath, all dark and a little fatter. */
  const inked = (s, w = 1.7) => { const back = s.replace(/<text[\s\S]*?<\/text>/g, '').replace(/<ellipse[^>]*opacity="\.14"\/>/g, '').replace(/<(path|rect|circle|ellipse)\b([^>]*?)(\/?)>/g, (m, t, at, end) => { if (/opacity="\.[0-5]/.test(at)) return ''; const sw = /stroke="(?!none)/.test(at) ? +((at.match(/stroke-width="([\d.]+)"/) || [0, 1])[1]) : 0, line = /fill="none"/.test(at) || (/stroke=/.test(at) && !/fill=/.test(at)); at = at.replace(/\s(fill|stroke|stroke-width|stroke-linejoin|stroke-linecap|stroke-dasharray)="[^"]*"/g, ''); return `<${t}${at} fill="${line ? 'none' : '#2B2A3A'}" stroke="#2B2A3A" stroke-width="${(sw + w * 2).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"${end}>`; }); const sh = (s.match(/<ellipse[^>]*opacity="\.14"\/>/) || [''])[0]; return sh + `<g>${back}</g>` + s.replace(sh, ''); };
  const setItem = (id, s, w) => { ITEM[id] = inked(s, w); };
  Object.keys(ITEM).forEach(id => { if (id !== 'scaffold' && id !== 'pond') setItem(id, ITEM[id], BIG.includes(id) ? 1.5 : 1.35); });
  const nest = (x, y, w, h, vb, body, extra = '') => `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${vb}" overflow="visible" ${extra}>${body}</svg>`;
  const itemAt = (x, y, w, id, extra) => { const big = BIG.includes(id); const vb = big ? '-30 -90 60 94' : '-20 -52 40 56'; const h = big ? w * 94 / 60 : w * 56 / 40; const top = big ? w * 90 / 60 : w * 52 / 40; return nest(x - w / 2, y - top, w, h, vb, ITEM[id], extra); };
  const inner = id => blook(id, false, true).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const blookAt = (x, y, w, id, extra = '') => nest(x - w / 2, y - w * 0.98, w, w, '-6 -16 112 114', inner(id), extra);
  const SLOTS = [[-0.55, -0.4], [0.05, -0.68], [0.62, -0.35], [-0.8, 0.08], [0.82, 0.05], [-0.3, -0.05], [0.33, -0.1], [-0.55, 0.48], [0.55, 0.5], [0, -0.32], [-0.15, 0.4], [0.2, 0.45], [0.75, -0.6], [-0.28, -0.72], [-0.85, -0.3], [0.38, -0.62], [0.9, 0.38], [-0.88, 0.4], [-0.02, 0.1], [0.62, 0.14], [-0.58, 0.02], [0.34, 0.72]];
  // island sizes, by level: the first few come quickly, the last ones take most of a school year
  const SIZES = [[1, 'Sandbar'], [2, 'Islet'], [4, 'Cay'], [7, 'Cove'], [11, 'Island'], [17, 'Big Island'], [26, 'Grand Island'], [41, 'Paradise']];
  const tierOf = lvl => SIZES.filter(s => lvl >= s[0]).length || 1;
  function islandScene(o) {
    const W = 480, H = 324, tier = o.tier || 1, rx = 140 + tier * 8, ry = rx * 0.54, cx = 240, cy = 184 - tier, th = styled(themeOf(o.theme), o.style), R = rng((o.seed || 7) + 99);
    const P = (u, v) => [cx + u * rx * 0.62, cy - ry * 0.12 + v * ry * 0.56], own = o.big ? 0 : tier;
    let s = `<rect x="-900" y="-400" width="2300" height="1200" fill="${th.sea[1]}"/>` + G.sea(o.wide ? -620 : -120, -60, o.wide ? 1720 : 720, 460, (o.seed || 7) + 5, th);
    for (let k = 0; k < 8; k++) { const x = R() * W, y = R() * H; if (Math.abs(x - cx) < rx * 1.2 && Math.abs(y - cy) < ry * 1.3) continue; s += `<path class="wv" style="animation-delay:-${(k * 0.7).toFixed(1)}s" d="M${x.toFixed(0)} ${y.toFixed(0)} q6 -4 12 0 t12 0" stroke="${th.foam}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
    // little islands off the coast, once the main one is big enough
    const isl = (x, y, a, seed, on) => G.land(x, y, a, a * 0.5, seed, true, th, { plain: true }) + on;
    if (own >= 8) s += G.rainbow(cx + rx * 0.12, cy - ry * 0.42, rx * 0.56);
    if (own >= 7) s += isl(cx - rx * 0.98, cy - ry * 1.06, 40, 41, itemAt(cx - rx * 0.98, cy - ry * 1.12, 26, 'lighthouse'));
    if (own >= 5) s += isl(cx + rx * 0.98, cy + ry * 1.02, 44, 23, '');
    s += G.land(cx, cy, rx, ry, o.seed || 7, true, th);
    if (own >= 5) s += G.bridge(cx + rx * 0.7, cy + ry * 0.5, cx + rx * 0.86, cy + ry * 0.86, 9) + itemAt(cx + rx * 1.02, cy + ry * 0.94, 26, 'umbrella');
    if (own >= 4) s += G.hill(cx - rx * 0.06, cy - ry * 0.68, rx * (own >= 8 ? 0.84 : 0.74), own >= 8 ? 78 : own >= 6 ? 68 : 52, th, { snow: own >= 8 || o.theme === 'snow', fall: own >= 6 });
    if (own >= 3) s += G.dock(cx - rx * 0.62, cy + ry * 0.86, 0.95);
    s += landmarks(cx, cy, rx, ry, o.theme);
    if (th.tree) [[-0.56, -0.98], [0.02, -1.16], [0.5, -1.02], [-0.92, -0.62], [0.9, -0.66]].slice(0, 2 + Math.ceil(tier / 3)).forEach(([u, v], k) => { const [x, y] = P(u, v); const sz = rx / 140 * (0.86 + (k % 3) * 0.14); if (own >= 4 && (k === 1)) return; s += o.style && o.style.trees === 'palm' ? itemAt(x, y, 40 * sz, 'palm') : o.style && o.style.trees === 'pine' ? G.pine(x, y, sz * 0.95, th.tree) : G.tree(x, y, sz, th.tree); });
    for (let k = 0; k < 9; k++) { const a = R() * Math.PI * 2, d = 0.75 + R() * 0.3, [x, y] = P(Math.cos(a) * d, Math.sin(a) * d); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.3" fill="${th.dots[k % 2]}"/>`; }
    [[-1.2, own >= 3 ? 0.2 : 0.62, 1], [1.2, -0.5, 0.8]].forEach(([u, v, q], n) => { const x = cx + u * rx, y = cy + v * ry, r = 9 * q; s += `<ellipse cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="${(r * 1.7).toFixed(1)}" ry="${(r * 0.75).toFixed(1)}" fill="${th.foam}"/><path d="M${(x - r * 1.2).toFixed(1)} ${y.toFixed(1)}L${(x - r * 0.7).toFixed(1)} ${(y - r).toFixed(1)}L${(x + r * 0.1).toFixed(1)} ${(y - r * 1.35).toFixed(1)}L${(x + r * 0.9).toFixed(1)} ${(y - r * 0.7).toFixed(1)}L${(x + r * 1.25).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${(y + r * 0.5).toFixed(1)} ${(x - r * 1.2).toFixed(1)} ${y.toFixed(1)}Z" fill="${shade(th.rock, 0.16)}"/><path d="M${(x + r * 0.1).toFixed(1)} ${(y - r * 1.35).toFixed(1)}L${(x + r * 0.9).toFixed(1)} ${(y - r * 0.7).toFixed(1)}L${(x + r * 1.25).toFixed(1)} ${y.toFixed(1)}L${(x + r * 0.2).toFixed(1)} ${(y + r * 0.2).toFixed(1)}Z" fill="${th.rock}"/>`; });
    if (!o.theme || o.theme === 'tropical' || o.theme === 'japan') s += `<path transform="translate(${(cx + rx * 0.52).toFixed(1)} ${(cy + ry * 0.92).toFixed(1)})" d="M0 -5L1.6 -1.6L5 -1.6L2.4 .8L3.4 4.4L0 2.4L-3.4 4.4L-2.4 .8L-5 -1.6L-1.6 -1.6Z" fill="#EF6A4C" stroke="#A53F28" stroke-width="1" stroke-linejoin="round"/>`;
    const things = [];
    (o.items || []).forEach((it, j) => {
      if (j === o.hide) return;
      const [u, v] = it.pos || (it.id === 'boat' && !o.big ? [1.6, 0.9] : SLOTS[j % SLOTS.length]), [x, y] = P(u, v);
      const ex = o.deco ? `data-drag="${j}" class="drag" tabindex="0" role="button" aria-label="Move the ${it.n || it.id}. Drag it, or use the arrow keys."` : '';
      const w = rx * (o.big ? it.w || 0.27 : 0.36 - tier * 0.012), one = reroof(itemAt(x, y, w, it.id, ex), it.id, o.style);
      things.push({ y, s: it.id && j === o.drop ? `<g class="drop-in">${one}</g>` : one });
    });
    (o.blooks || []).forEach((b, j) => { const spots = [[0.06, 0.9], [-0.42, 0.82], [0.5, 0.86]], [x, y] = P(...spots[j % 3]); things.push({ y, s: blookAt(x, y, Math.min(48, rx * (j ? 0.24 : 0.29)), b) }); });
    if (o.name) { const sx = cx - rx * 0.78, sy = cy + ry * 0.45, lw = Math.max(52, o.name.length * 6.3 + 20); things.push({ y: sy, s: `<rect x="${(sx - 1.6).toFixed(1)}" y="${(sy - 22).toFixed(1)}" width="3.2" height="22" fill="#A0704A"/><rect x="${(sx - lw / 2).toFixed(1)}" y="${(sy - 40).toFixed(1)}" width="${lw.toFixed(1)}" height="20" rx="6" fill="#FFFFFF" stroke="#2B2A3A" stroke-width="2"/><text x="${sx.toFixed(1)}" y="${(sy - 26).toFixed(1)}" text-anchor="middle" font-size="11.5" font-family="Londrina Solid, sans-serif" font-weight="600" fill="#2B2A3A">${esc(o.name)}</text>` }); }
    s += things.sort((a, b) => a.y - b.y).map(t => t.s).join('');
    return { svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-hidden="true">${s}</svg>`, geo: { cx, cy, rx, ry, W, H }, at: (u, v) => { const [x, y] = P(u, v); return [x / W * 100, y / H * 100]; }, sea: th.sea[1] };
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* the class archipelago: class island in the middle, students in a ring */
  function miniWheel() {
    const C = ['#18808A', '#FFD65C', '#2A74B0', '#F0805C', '#2F8A4B', '#FFD65C', '#18808A', '#F0805C']; let p = '';
    C.forEach((c, i) => { const a0 = i / 8 * Math.PI * 2, a1 = (i + 1) / 8 * Math.PI * 2; p += `<path d="M32 32 L${(32 + 28 * Math.cos(a0)).toFixed(1)} ${(32 + 28 * Math.sin(a0)).toFixed(1)} A28 28 0 0 1 ${(32 + 28 * Math.cos(a1)).toFixed(1)} ${(32 + 28 * Math.sin(a1)).toFixed(1)}Z" fill="${c}" stroke="#2B2A3A" stroke-width="1.4" stroke-linejoin="round"/>`; });
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29.5" fill="#FFFFFF" stroke="#2B2A3A" stroke-width="2.4"/>${p}<circle cx="32" cy="32" r="6" fill="#E3E9F0"/><circle cx="31" cy="31" r="5" fill="#FFFFFF"/></svg>`;
  }
  function archipelago(students, cls) {
    const W = 400, H = 270, CX = 200, CY = 132, n = students.length;
    const spots = students.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / n; return [CX + Math.cos(a) * 158, CY + Math.sin(a) * 100]; });
    let s = '';
    const ct = themeOf(cls.theme); s += G.sea(-10, -10, W + 20, H + 20, 31, ct);
    const R = rng(3);
    for (let k = 0; k < 9; k++) s += `<path class="wv" style="animation-delay:-${(k * 0.6).toFixed(1)}s" d="M${(R() * W).toFixed(0)} ${(R() * H).toFixed(0)} q5 -3.5 10 0 t10 0" stroke="${ct.foam}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    // someone who helped the class town gets a real bridge; everyone else is a row of stepping stones
    students.forEach((st, i) => { const [x, y] = spots[i]; if (st.bridge) s += G.bridge(CX, CY, x, y + 2, 7); else for (let k = 1; k < 9; k++) s += `<ellipse cx="${(CX + (x - CX) * k / 9).toFixed(1)}" cy="${(CY + (y - CY) * k / 9 + 2).toFixed(1)}" rx="3" ry="1.8" fill="${ct.sand}" stroke="${ct.edge}" stroke-width=".8"/>`; });
    const nb = Math.min(8, (cls.built || []).length), crx = 62 + nb * 3.6, cry = crx * 0.6;
    s += land(CX, CY, crx, cry, 101, true, cls.theme) + landmarks(CX, CY, crx, cry, cls.theme, 0.34);
    const cb = (cls.built || []).concat(cls.current ? ['scaffold'] : []);
    const cpos = [[-0.44, 0.02], [-0.06, -0.3], [0.36, 0.04], [0.1, 0.36], [-0.26, 0.42], [0.6, -0.24], [0.44, 0.44], [-0.62, 0.34], [0.2, -0.02]];
    cb.map((id, j) => [id, ...cpos[j % 9]]).sort((a, b) => a[2] - b[2]).forEach(([id, dx, dy]) => { s += itemAt(CX + dx * crx, CY + dy * cry, 30, id); });
    students.forEach((st, i) => {
      const [x, y] = spots[i], t = tierOf(1 + Math.floor(st.xp / 100)), rx = 17 + t * 2, ry = rx * 0.6;
      s += land(x, y, rx, ry, i * 31 + 5, true, st.theme) + landmarks(x, y, rx, ry, st.theme, 0.5);
      (st.items || []).slice(0, 2).forEach((id, j) => { s += itemAt(x + (j ? 9 : -10), y - 1 - j * 2, 13, id); });
      s += blookAt(x + 1, y + ry * 0.55, 20, st.blook);
      const lw = st.n.length * 5.6 + 12;
      s += `<rect x="${(x - lw / 2).toFixed(1)}" y="${(y + ry + 3).toFixed(1)}" width="${lw.toFixed(1)}" height="13" rx="4" fill="#FFFFFF" stroke="#2B2A3A" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${(y + ry + 12.6).toFixed(1)}" text-anchor="middle" font-size="10.4" font-family="Londrina Solid, sans-serif" font-weight="900" fill="#2B2A3A">${esc(st.n)}</text>`;
    });
    return { svg: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${s}</svg>`, spots: spots.map(([x, y]) => [x / W * 100, y / H * 100]) };
  }

  // one small island, sized by how far the student has come
  function miniIsland(st) {
    const t = tierOf(1 + Math.floor(st.xp / 100)), rx = 22 + t * 4, th = themeOf(st.theme);
    return `<svg viewBox="0 0 120 84" aria-hidden="true"><rect width="120" height="84" fill="${th.sea[1]}"/>${G.sea(0, 0, 120, 84, st.n.length + 4, th)}${land(60, 50, rx, rx * 0.56, st.n.length * 31 + 5, true, st.theme)}${landmarks(60, 50, rx, rx * 0.56, st.theme, 0.44)}${(st.items || []).slice(0, Math.min(4, t)).map((id, j) => itemAt(60 + [-0.42, 0.42, -0.1, 0.16][j] * rx, 50 + [-0.12, -0.1, -0.3, -0.26][j] * rx, 10 + t * 1.1, id)).join('')}${blookAt(60, 50 + rx * 0.3, 26, st.blook)}</svg>`;
  }
  const MAT = {
    wood: '<path d="M6 15 L19 6 Q25 3 28 8 Q31 13 26 17 L13 26Z" fill="#B97C4A" stroke="#6E4220" stroke-width="2" stroke-linejoin="round"/><ellipse cx="9.5" cy="20.5" rx="4.6" ry="6.6" transform="rotate(-32 9.5 20.5)" fill="#EBC590" stroke="#6E4220" stroke-width="2"/><ellipse cx="9.5" cy="20.5" rx="1.6" ry="2.8" transform="rotate(-32 9.5 20.5)" fill="none" stroke="#A8733F" stroke-width="1.4"/>',
    stone: '<path d="M4 24 L6 13 L14 6 L24 8 L29 17 L27 26 H7Z" fill="#A9B2C0" stroke="#566073" stroke-width="2" stroke-linejoin="round"/><path d="M6 13 L14 6 L24 8 L18 14Z" fill="#CDD4DE"/><path d="M6 13 L18 14 L29 17 M18 14 L17 26" fill="none" stroke="#7B8699" stroke-width="1.4"/>',
    shell: '<path d="M16 27 C5 24 2 13 7 8 C10 5 13 6 16 5 C19 6 22 5 25 8 C30 13 27 24 16 27Z" fill="#FFB59E" stroke="#B5533B" stroke-width="2" stroke-linejoin="round"/><path d="M16 26 V7 M14.5 26 L9.5 9 M17.5 26 L22.5 9" stroke="#D97B60" stroke-width="1.6" fill="none"/><path d="M12 27 H20 L18 30 H14Z" fill="#FFB59E" stroke="#B5533B" stroke-width="2" stroke-linejoin="round"/>'
  };
  const matSvg = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${MAT[id]}</svg>`;

  /* ---------- game art ---------- */
  function cloud(mad) {
    // the storm boss, drawn like the animals: darker outline, one flat fill, plain eyes
    const body = mad ? '#A3ACBA' : '#D3DAE3', ol = '#4F5968';
    const d = 'M-46 28 C-62 28 -64 4 -46 0 C-46 -18 -28 -26 -18 -18 C-10 -38 18 -38 22 -18 C36 -24 50 -12 46 2 C62 6 60 28 44 28Z';
    const eye = x => `<ellipse class="qe" cx="${x}" cy="5" rx="4.6" ry="5.4" fill="${EYEC}"/>`;
    const face = mad ? `<path d="M-23 -7 L-7 -1 M23 -7 L7 -1" stroke="${ol}" stroke-width="4.6" stroke-linecap="round"/><path d="M-13 22 Q0 10 13 22Z" fill="#7A2E3E" stroke="${ol}" stroke-width="3" stroke-linejoin="round"/><path d="M-7 17.4 L-4.4 21.4 L-1.8 15.8 M7 17.4 L4.4 21.4 L1.8 15.8" fill="#fff"/>` : `<path d="M-9 16 Q0 22 9 16" stroke="${ol}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const drops = [-30, -12, 8, 28].map((x, k) => `<path d="M${x} ${35 + (k % 2) * 6} l-3 8" stroke="#4FB5EA" stroke-width="3.6" stroke-linecap="round"/>`).join('');
    return `${drops}<path d="${d}" fill="${body}" stroke="${ol}" stroke-width="3.8" stroke-linejoin="round"/><path d="M-44 25 C-20 20 20 20 43 25" stroke="${shade(body, -0.13)}" stroke-width="5" fill="none" stroke-linecap="round"/>${eye(-14)}${eye(14)}${face}`;
  }
  function modeArt(id) {
    const bg = c => `<rect width="200" height="110" fill="${c}"/>`;
    if (id === 'treasure') return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#FFE7A8')}<circle cx="170" cy="18" r="40" fill="#FFD166" opacity=".5"/>${[[40, 78, 0.9], [100, 70, 1.15], [160, 80, 0.9]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k * 1.5})">${ITEM.chest}</g>`).join('')}${[[70, 40], [130, 34], [100, 26], [56, 60], [146, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#F5B700"/><circle cx="${x}" cy="${y}" r="4" fill="#FFD166"/>`).join('')}</svg>`;
    if (id === 'trek') return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#5FD0E0')}${land(100, 62, 92, 44, 23, false)}<path d="M24 84 Q46 60 66 76 T112 66 T152 48" fill="none" stroke="#FFF3DE" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>${itemAt(64, 54, 34, 'mountain')}${itemAt(100, 58, 24, 'palm')}${itemAt(158, 54, 40, 'temple')}${itemAt(124, 88, 28, 'cave')}${blookAt(48, 88, 30, 'fox')}</svg>`;
    if (id === 'race') return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#7FD8E6')}${[30, 58, 86].map(y => `<path d="M0 ${y} H200" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/>`).join('')}${land(196, 56, 26, 44, 9, false)}${[[60, 26, '#FF6B6B'], [110, 54, '#6C5CE7'], [84, 82, '#FFD166']].map(([x, y, c]) => `<g transform="translate(${x} ${y + 8}) scale(1.2)"><path d="M-14 -5 L14 -5 L9 0 L-9 0Z" fill="#A0704A"/><rect x="-1" y="-26" width="2" height="21" fill="#2B2A3A"/><path d="M1 -25 L12 -8 L1 -8Z" fill="${c}"/></g>`).join('')}</svg>`;
    if (id === 'tower') {
      const bot = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-8" y="-6" width="5" height="7" rx="2" fill="#586079"/><rect x="3" y="-6" width="5" height="7" rx="2" fill="#586079"/><rect x="-10" y="-22" width="20" height="17" rx="5" fill="#E09E1E"/><rect x="-10" y="-22" width="16" height="15.5" rx="5" fill="#F7B731"/><rect x="-9" y="-35" width="18" height="14" rx="5" fill="#AAB4C2"/><rect x="-9" y="-35" width="14.5" height="12.6" rx="5" fill="#C8D0DB"/><rect x="-8" y="-31" width="11" height="6" rx="3" fill="#2B2A3A"/><circle cx="-5" cy="-28" r="1.5" fill="#FF6B6B"/><circle cx="0" cy="-28" r="1.5" fill="#FF6B6B"/><path d="M10 -15 h4 m0 -3 v6" stroke="#E8B44A" stroke-width="2.4" stroke-linecap="round"/></g>`;
      const lan = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 -14 V-9" stroke="#8A6A4A" stroke-width="1.4"/><circle r="12" fill="#FFD166" opacity=".35"/><ellipse rx="6.5" ry="8" fill="#E04E4E"/><ellipse cx="-1.4" cy="-.4" rx="5" ry="7.4" fill="#FF6B6B"/><rect x="-4" y="-10" width="8" height="3" rx="1" fill="#2B2A3A"/><rect x="-4" y="7" width="8" height="3" rx="1" fill="#2B2A3A"/></g>`;
      return `<svg viewBox="0 0 200 110" aria-hidden="true"><defs><linearGradient id="ndsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C6CF6"/><stop offset=".6" stop-color="#FF9F8A"/><stop offset="1" stop-color="#FFD58A"/></linearGradient></defs><rect width="200" height="110" fill="url(#ndsky)"/><circle cx="160" cy="22" r="11" fill="#FFF1B8"/><path d="M0 40 Q40 28 80 38 T160 34 T200 36 V50 H0Z" fill="#9B86F2"/>${[60, 86, 132, 176].map((x, i) => `<rect x="${x}" y="${16 + i * 4}" width="4" height="${30 - i * 4}" rx="1.5" fill="#3BAF4C"/>`).join('')}<rect y="46" width="200" height="64" fill="#97D86E"/>${[0, 1, 2, 3].map(r => Array.from({ length: 7 }, (_, c) => (r + c) % 2 ? `<rect x="${28 + c * 25}" y="${46 + r * 16}" width="25" height="16" fill="#A6E37F"/>` : '').join('')).join('')}<rect x="0" y="40" width="26" height="70" fill="#FF8A7A"/><rect x="-2" y="36" width="30" height="6" rx="3" fill="#C9584A"/>${lan(13, 58)}${lan(13, 92)}${blookAt(66, 76, 30, 'ninjacat')}${blookAt(100, 108, 26, 'ninjafox')}${bot(150, 74, 1.3)}${bot(178, 104, 1.15)}<g transform="translate(122 60) rotate(20)"><path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z" fill="#DDE3EA"/><path d="M0 0 L6 0 L1.6 1.6 L0 6Z" fill="#AEB7C4"/></g></svg>`;
    }
    if (id === 'lava') return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#FFDDCB')}<path d="M0 70 L40 32 L70 60 L110 20 L150 58 L200 30 V110 H0Z" fill="#C08A6A" opacity=".55"/><rect y="84" width="200" height="26" fill="#FF6B3D"/><path d="M0 84 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="#FFB020"/>${[30, 80, 130, 175].map((x, k) => `<rect x="${x - 15}" y="${70 - (k % 2) * 12}" width="30" height="9" rx="4" fill="#8B97A7"/>`).join('')}${blookAt(80, 70, 22, 'frog')}${blookAt(130, 58, 22, 'chick')}</svg>`;
    if (id === 'boss') return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#C9C3FF')}<g transform="translate(100 34) scale(.62)">${cloud(true)}</g><path d="M96 56 L90 72 L100 70 L94 88" stroke="#FFD166" stroke-width="4" fill="none" stroke-linejoin="round"/>${land(100, 106, 72, 16, 5, false)}<path d="M36 106 A64 40 0 0 1 164 106" fill="#4D96FF" fill-opacity=".14" stroke="#4D96FF" stroke-width="2.4"/></svg>`;
    if (id === 'hack') return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#17202E')}${Array.from({ length: 9 }, (_, i) => `<text x="${8 + i * 22}" y="${14 + (i * 37) % 90}" font-family="monospace" font-size="10" fill="#2ECC71" opacity=".55">${['1011', '0110', '1101', '0010', '1110', '0101', '1001', '0111', '1100'][i]}</text>`).join('')}<rect x="70" y="44" width="60" height="46" rx="10" fill="#2ECC71"/><path d="M82 46 V34 A18 18 0 0 1 118 34 V46" stroke="#2ECC71" stroke-width="8" fill="none"/><circle cx="100" cy="62" r="7" fill="#17202E"/><rect x="97" y="64" width="6" height="14" rx="3" fill="#17202E"/><rect x="40" y="94" width="120" height="10" rx="5" fill="#2ECC71" opacity=".3"/><text x="100" y="102.5" text-anchor="middle" font-family="monospace" font-size="8" fill="#B8F5CF">PASSWORD: ******</text></svg>`;
    return `<svg viewBox="0 0 200 110" aria-hidden="true">${bg('#D6E7FF')}<rect x="44" y="18" width="112" height="74" rx="12" fill="#FFFFFF"/><rect x="58" y="30" width="84" height="9" rx="4.5" fill="#2B2A3A" opacity=".85"/>${[['#FF6B6B', 56, 48], ['#4D96FF', 102, 48], ['#FFD166', 56, 68], ['#2ECC71', 102, 68]].map(([c, x, y]) => `<rect x="${x}" y="${y}" width="42" height="15" rx="5" fill="${c}"/>`).join('')}<circle cx="150" cy="22" r="13" fill="#2ECC71"/><path d="M144 22 L148.5 26.5 L156 18" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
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
    const ch = (id, x, y, w, op) => p.deco ? nest(x, y, w, w, '-28 -54 56 60', ITEM[id], op ? `opacity="${op}"` : '') : nest(x, y, w, w, '-6 -16 112 114', blook(id).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), (op ? `opacity="${op}"` : ''));
    const K = '#2B2A3A', zig = y => Array.from({ length: 9 }, (_, i) => `L${14 + (i + 0.5) * 10.4} ${i % 2 ? y : y - 7}`).join(' '), light = ['#0F5F69', '#2B2A3A', '#18808A'].includes(p.dark);
    // a snack bag: crimped at both ends, one round window, inked like everything else
    return `<svg viewBox="0 0 120 152" aria-hidden="true"><g stroke="${K}" stroke-width="3.2" stroke-linejoin="round">
      <path d="M12 14 ${zig(12)} L108 14 L106 38 Q112 76 106 116 L109 140 ${Array.from({ length: 9 }, (_, i) => `L${106 - (i + 0.5) * 10.4} ${i % 2 ? 140 : 147}`).join(' ')} L11 140 L14 116 Q8 76 14 38Z" fill="${p.color}"/>${PRINT[p.id] ? `<g stroke="none"><clipPath id="pk_${p.id}"><path d="M14 32 L106 32 Q112 76 106 116 L107 124 L13 124 L14 116 Q8 76 14 32Z"/></clipPath><g clip-path="url(#pk_${p.id})">${PRINT[p.id]()}</g><path d="M14 38 Q8 76 14 116 M106 38 Q112 76 106 116" fill="none" stroke="${K}" stroke-width="3.2"/></g>` : ''}
      <path d="M12 14 ${zig(12)} L108 14 L106.6 31 Q60 36 13.4 31Z" fill="${p.dark}"/><path d="M13 123 Q60 128 107 123 L109 140 ${Array.from({ length: 9 }, (_, i) => `L${106 - (i + 0.5) * 10.4} ${i % 2 ? 140 : 147}`).join(' ')} L11 140Z" fill="${p.dark}"/>
      <ellipse cx="60" cy="72" rx="39" ry="33" fill="#E4F4F4"/></g>
      ${ch(feat[1], 13, 62, 30)}${ch(feat[2], 77, 62, 30)}${ch(feat[0], 28, 36, 64)}
      <path d="M16 104 Q60 109 104 103 L105 121 Q60 127 15 122Z" fill="#FFFFFF" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><text x="60" y="119" text-anchor="middle" font-size="${p.n.length > 11 ? 11.6 : 13.5}" font-family="Londrina Solid, sans-serif" font-weight="900" fill="${K}">${esc(p.n)}</text>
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
  const VB = {'flowers':[-17.4,-17.4,33.8,22.8],'rock':[-17.7,-20.5,35.9,22.9],'palm':[-17.4,-51.9,45.7,56.6],'umbrella':[-20.4,-39.4,40.8,41.8],'campfire':[-13.4,-26.4,26.8,28.8],'tent':[-18.7,-33.9,39.3,37],'chest':[-20.1,-31.8,39.8,35.6],'pond':[-21.4,-13.9,42.8,19.8],'hut':[-21.3,-38.3,43.7,42.6],'boat':[-20.3,-34.7,42.1,40.8],'statue':[-16.4,-44.4,32.8,46.8],'treehouse':[-18.4,-55.4,38.8,57.8],'lighthouse':[-12.8,-84.1,28.1,87.4],'windmill':[-29.3,-77.3,58.5,79.7],'market':[-24.4,-50.4,49.8,52.8],'pines':[-23.4,-44.4,45.2,48.8],'snowman':[-12.9,-43.4,25.8,47.3],'torii':[-23.4,-45.4,46.8,47.8],'sakura':[-21.4,-49.4,44.8,52.3],'lollipop':[-15.4,-48.4,30.8,50.8],'cane':[-7.4,-40.4,20.8,42.8],'volcano':[-23.4,-52,46.8,54.4],'vents':[-16.4,-32.4,33.8,34.8],'cabinet':[-14.4,-44.4,27.8,46.8],'blocks':[-16.4,-38.4,36.8,40.8],'lander':[-17.4,-43.4,34.8,45.8],'flagpole':[-3.6,-40.4,25,44.2],'gnome':[-10.5,-42.4,21,44.8],'mailbox':[-13.4,-40.4,26.8,42.8],'beehive':[-19,-34.1,37,36.5],'birdhouse':[-15.4,-51.4,30.8,53.8],'swing':[-19.4,-40.4,38.8,42.8],'fountain':[-21.4,-42.4,42.8,46.8],'balloonride':[-16.2,-53.4,32.5,50.8],'balloons':[-19.4,-51.4,39.8,53.8],'pennant':[-20.4,-34.4,40.8,36.8],'speaker':[-12.4,-40.4,34.8,42.8],'cake':[-19.4,-40.4,38.8,44.8],'discoball':[-15.4,-42.4,30.8,44.8],'bouncy':[-22.4,-49.4,44.8,51.8],'coaster':[-22.4,-50,44.8,52.4],'board':[-20.4,-40.4,40.8,42.8],'library':[-28.4,-56.4,56.8,59.8],'clocktower':[-16.4,-88.4,32.8,90.8],'ferris':[-37.4,-78.4,74.8,80.8],'stage':[-29.4,-52.4,58.8,54.8],'rocket':[-21.4,-90.4,42.8,94.8],'scaffold':[-18.4,-60.4,36.8,62.8],'mk_math_0':[-21.4,-36.4,42.8,42.8],'mk_math_1':[-24.4,-20.4,48.8,22.8],'mk_math_2':[-22.4,-35.4,44.8,37.8],'mk_math_3':[-22.4,-50.4,44.8,52.8],'mk_math_4':[-22.4,-65.4,44.8,67.8],'mk_math_5':[-22.4,-90.4,44.8,92.8],'mk_sci_0':[-21.4,-36.4,42.8,42.8],'mk_sci_1':[-21.4,-30.4,49.8,32.8],'mk_sci_2':[-26.4,-46.4,40.8,48.8],'mk_sci_3':[-26.4,-66.8,42.2,69.2],'mk_sci_4':[-26.4,-66.8,56.8,69.2],'mk_sci_5':[-40.4,-68.6,70.8,71],'mk_ela_0':[-21.4,-36.4,42.8,42.8],'mk_ela_1':[-18.5,-43.9,37,46.3],'mk_ela_2':[-23.2,-56,46.4,58.4],'mk_ela_3':[-28.4,-69.4,56.8,71.8],'mk_ela_4':[-31.5,-77.4,63,79.8],'mk_ela_5':[-33.6,-82.8,67.2,85.2],'mk_soc_0':[-21.4,-36.4,42.8,42.8],'mk_soc_1':[-25.4,-35.4,50.8,38.8],'mk_soc_2':[-26.4,-48.4,52.8,51.8],'mk_soc_3':[-26.4,-66.9,52.8,70.3],'mk_soc_4':[-32.4,-66.9,64.8,70.3],'mk_soc_5':[-32.4,-66.9,71.8,70.3],'mk_lang_0':[-21.4,-36.4,42.8,42.8],'mk_lang_1':[-24.4,-60.9,48.8,64.3],'mk_lang_2':[-30.4,-60.9,54.8,64.3],'mk_lang_3':[-30.4,-60.9,63.3,64.3],'mk_lang_4':[-30.4,-60.9,63.3,64.3],'mk_lang_5':[-30.4,-76.9,63.3,80.3],'bench':[-17.4,-25,34.8,27.4],'lamp':[-10.4,-54.4,20.8,56.8],'well':[-20.4,-50.4,40.8,53.8],'farm':[-22.4,-38.4,48.8,40.8],'cottage':[-24.4,-46.4,48.8,49.2],'villa':[-32.4,-62.4,65.8,65.4],'ship':[-29.4,-73.4,59.8,75.8],'mountain':[-31.4,-48.4,62.8,52.8],'cocoa':[-21.4,-50.4,42.8,52.8],'sled':[-18.4,-26.4,42,26.8],'snowglobe':[-18,-41,36,43.4],'skates':[-22.4,-24.4,44.8,28.8],'igloo':[-21.4,-23.4,42.8,25.8],'icecastle':[-23.4,-53.4,46.8,55.8],'cave':[-23.7,-35.4,47.3,37.8],'temple':[-41.9,-71.8,84.6,76.1]};
  window.QI_ART = { LOOKS, GAINS, HOUSES, setItem, sh, THEMES, SIZES, BIG, miniIsland, G, themeOf, matSvg, miniWheel, blook, silhouette, islandScene, archipelago, itemSvg: id => { const b = VB[id]; if (!b) return `<svg viewBox="${BIG.includes(id) ? '-30 -90 60 94' : '-20 -52 40 56'}" overflow="visible" aria-hidden="true">${ITEM[id]}</svg>`; return `<svg viewBox="${b.join(' ')}" preserveAspectRatio="xMidYMax meet" overflow="visible" aria-hidden="true">${ITEM[id]}</svg>`; }, itemIds: () => Object.keys(ITEM),  cloud, modeArt, pack, qr, land, itemAt, blookAt, tierOf, SLOTS };
})();
