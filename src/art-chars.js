/* Class Island: the 42 islanders. They are all the same character wearing a different animal: one oval
   head, one pair of eyes, one oval nose piece, one strip of shade under the chin. Those never move and
   never change size. Ears, horns, fins and manes always sit BEHIND the head. Color and marks do the rest.
   Two things say where they're from:
     the wave   every one of them pops up out of the same bit of sea. That is the Class Island look.
     the gear   everyone in a pack wears that pack's thing, in the same spot: straw hats, dive masks, acorn
                caps, leaf crowns, gold crowns, headbands.
   On land and in boats the wave is left off (bare).
   Loaded before art.js, which hands over its pen. Frame: viewBox -6 -16 112 114, chin on y 94. */
window.QI_CHARS = function ({ el, inn, two, puff }) {
  const HEAD = 'M50 26.6 C73.3 26.6 93 42.1 93 64.9 C93 84.8 74.6 94 50 94 C25.4 94 7 84.8 7 64.9 C7 42.1 26.7 26.6 50 26.6Z';
  const OVAL = 'M50 57.7 C61.6 57.7 68.1 62.4 68.1 69.6 C68.1 77 61.4 81.3 50 81.3 C38.6 81.3 31.9 77 31.9 69.6 C31.9 62.4 38.4 57.7 50 57.7Z';
  const BEAK = 'M50 60.6 C58.6 60.6 63.4 64.4 63.4 69.4 C63.4 75 58.4 78.6 50 78.6 C41.6 78.6 36.6 75 36.6 69.4 C36.6 64.4 41.4 60.6 50 60.6Z';
  const W = 3.1, EY = 60.4, GAP = 23.5, ER = 4.4, DARK = '#2B2630';
  let ol = '#444';
  const ink = (k, c) => { ol = c; k.ink(c); };
  const SHADE = () => `<path d="M-2 71 C11 86 31 88.6 50 88.6 C69 88.6 89 86 102 71 V100 H-2Z" fill="${ol}" opacity=".2"/>`;
  // everybody ends with these two, in this order
  const head = (k, c, inner = '') => { k.s(HEAD, c, inner + SHADE(), W); };
  const eyes = k => k.eyes(EY, GAP, ER);
  const oval = (k, c) => k.s(OVAL, c, '', W);
  const beak = (k, c, o, d = BEAK) => { k.ink(o).s(d, c, '', W).l(d === OVAL ? 'M34 70 Q50 75 66 70' : 'M38.5 69.6 Q50 73.6 61.5 69.6', 2.6); k.ink(ol); };
  const nostrils = (k, c) => k.f(el(44.1, 69.4, 2.4, 3.5) + el(55.9, 69.4, 2.4, 3.5), c);
  const nose = (k, c = DARK, w = 5) => k.f(`M${50 - w} 63.6 Q50 60.6 ${50 + w} 63.6 Q${50 + w * 0.8} 69.4 50 69.8 Q${50 - w * 0.8} 69.4 ${50 - w} 63.6Z`, c);
  const mouth = k => k.l('M43.6 73 Q46.8 77 50 73 Q53.2 77 56.4 73', 2.4);
  const smile = (k, w = 9) => k.l(`M${50 - w} 71 Q50 ${71 + w * 0.9} ${50 + w} 71`, 2.8);
  const face = (k, m, n, w) => { oval(k, m); nose(k, n, w); mouth(k); };     // the usual nose piece
  const whiskers = k => k.l('M25 70 L14 68 M25 75 L15 77 M75 70 L86 68 M75 75 L85 77', 2.2);

  /* behind the head: left one drawn, right one mirrored */
  const E = {
    fold: (k, c, c2) => k.pair(p => p.s('M14 52 C5 40 -1 27 2 17 C3.4 12.4 8 11.4 13 12 C28 13.6 42 20 48 33Z', c, `<path d="M-8 4 H36 C34 26 23 34.6 11.6 35.6 C5 36 -8 34 -8 26Z" fill="${c2}" stroke="${ol}" stroke-width="${W}"/>`, W)),
    round: (k, c, i, r = 12.5) => k.pair(p => p.s(el(22, 30, r), c, i ? inn(el(22.6, 30.6, r * 0.55), i) : '', W)),
    big: (k, c, i) => k.pair(p => p.s(el(17, 32, 18), c, i ? inn(el(17.6, 32.6, 10.5), i) : '', W)),
    point: (k, c, i) => k.pair(p => p.s('M12 52 C9 34 10 20 14 13 C16 9.4 19.6 9.6 23 11.4 C33 17 41 24 47 34Z', c, i ? inn('M18 42 C15.6 31 16.2 23 18.4 18.6 C27 23 33 28 38 34Z', i) : '', W)),
    side: (k, c, i) => k.pair(p => p.s('M22 52 C10 50 -1 43 -2.6 35 C-3.4 30 1 28 7 28.6 C17 29.6 25 34 30 42Z', c, i ? inn('M18 46 C10 44 4 40 3 36 C3 33.6 6 33.4 10 34 C16 35 21 38 24 42Z', i) : '', W)),
    tall: (k, c, i) => k.pair(p => p.s('M21 46 C15 24 13 4 20 -7 C24 -13 32 -13 35 -6 C40 6 41 22 41 40Z', c, i ? inn('M27 34 C22.4 18 21.4 4 25 -2.6 C27 -5.6 30 -5 31.2 -1 C34 9 35 20 35 32Z', i) : '', W)),
    flop: (k, c) => k.pair(p => p.s('M34 24 C16 12 -1 25 -3 48 C-4 62 4 70 13 64 L40 42Z', c, '', W)),
    tuft: (k, c) => k.s('M40 34 C33 27 32 18 37 13 C41 14 43 17 45 20 C45 11 49 5 55 3 C59 9 60 15 58.6 20 C61 18 64 17 67 17.6 C68 24 65 30 60 34Z', c, '', W)
  };
  const cheeks = c => two(inn('M-4 66 C14 58 32 60 42 70 L51 78 V100 H-4Z', c));

  /* ninjas: the same cloth band on the same forehead, tied behind the head */
  const cloth = (c, d) => `<path d="M-2 45.5 Q50 37.5 102 45.5 V56 Q50 47 -2 56Z" transform="translate(0 -4)" fill="${c}" stroke="${d}" stroke-width="2.6"/>`;
  const NB = { '#E8503F': '#8E2217', '#3E86D8': '#1D4A85', '#2FA065': '#12563A', '#8659C9': '#472A78', '#D63A4A': '#7E1826' };
  const band = nb => nb ? cloth(nb, NB[nb]) : '';
  const ties = (k, nb) => { if (nb) { k.ink(NB[nb]).s('M84 44 C92 38 97 34 101 26 C105 33 104 41 98 46 C103 50 105 55 104 61 C96 60 89 56 84 52Z', nb, '', 2.8); k.ink(ol); } };

  const chick = (c, o) => k => { ink(k, o);
    E.tuft(k, c);
    head(k, c); eyes(k); beak(k, '#FF9A2B', '#A9540A'); };
  const frog = nb => k => { const c = '#7CC856'; ink(k, '#356D28'); ties(k, nb); E.round(k, c, '#A9DE87'); head(k, c, inn(el(50, 97, 38, 22), '#D9EFB4') + band(nb)); eyes(k); k.f(el(46, 65, 1.6, 2) + el(54, 65, 1.6, 2), ol); k.l('M31 71 Q50 85 69 71', 3); };
  const cat = (c, o, nb, i, m) => k => { ink(k, o); ties(k, nb); E.point(k, c, i); head(k, c, band(nb)); eyes(k); face(k, m, '#D9667C', 3.8); whiskers(k); };
  const fox = nb => k => { ink(k, '#9A4A12'); ties(k, nb); E.point(k, '#F5923F', '#5A3524'); head(k, '#F5923F', cheeks('#FFF3E2') + band(nb)); eyes(k); face(k, '#FFF9F0', DARK); };
  const panda = nb => k => { ink(k, '#3A3541'); ties(k, nb); E.round(k, '#58525F'); head(k, '#FCFAF7', two(inn('M35 52 C39 60 35 70 26 71 C17 71 14 64 17 57 C21 50 30 46 35 52Z', '#8A8493')) + band(nb)); eyes(k); face(k, '#FFFFFF', DARK); };
  const monkey = nb => k => { const c = '#9C6A42', l = '#EFC79C'; ink(k, '#573419'); k.pair(p => p.s(el(9, 56, 12), c, inn(el(9.6, 56.6, 6.6), l), W)); ties(k, nb); if (!nb) E.tuft(k, c); head(k, c, inn('M50 50 C42 40 17 42 15 60 C14.6 68 20 72 21 78 C24 92 76 92 79 78 C80 72 85.4 68 85 60 C83 42 58 40 50 50Z', l) + band(nb)); eyes(k); oval(k, '#F8DDBB'); k.f(el(46.8, 65, 1.6, 2) + el(53.2, 65, 1.6, 2), ol); k.l('M42 72 Q50 78 58 72', 2.4); };
  const wolf = (c, o, light, i, nb) => k => { ink(k, o); ties(k, nb); E.point(k, c, i); head(k, c, cheeks(light) + (nb ? band(nb) : inn('M42 20 H58 L50 50Z', i))); eyes(k); face(k, light, DARK); };
  const lion = (mane, mo, c, o, m) => k => { ink(k, mo); k.s(puff(50, 52, 47, 37, 14, 1.12, -Math.PI / 2 + 0.22), mane, '', W); ink(k, o); head(k, c); eyes(k); face(k, m, '#8A4A2A'); };

  /* ---------- pack gear, always in front, always in the same place ---------- */
  const leaf = (x, y, r, s = 1) => `M${x} ${y}` + [[-8, -7, -8, -19, 0, -27], [8, -19, 8, -7, 0, 0]].map(c => { const a = r * Math.PI / 180, f = (u, v) => `${(x + (u * Math.cos(a) - v * Math.sin(a)) * s).toFixed(1)} ${(y + (u * Math.sin(a) + v * Math.cos(a)) * s).toFixed(1)}`; return ` C${f(c[0], c[1])} ${f(c[2], c[3])} ${f(c[4], c[5])}`; }).join('') + 'Z';
  const GEAR = {
    // a farmer's straw hat; everyone picks their own ribbon
    farm: (k, id) => { const rib = { chick: '#E8503F', pig: '#3E86D8', cow: '#E8503F', sheep: '#8659C9', dog: '#2FA065', bunny: '#E8503F', duck: '#F0567A', goldchick: '#FFFFFF' }[id], gold = id === 'goldchick';
      k.ink('#8F5F10').s('M5 36 C6 27 28 24 50 24 C72 24 94 27 95 36 C95 43 74 46 50 46 C26 46 5 43 5 36Z', gold ? '#FFE680' : '#F6D27A', `<path d="M16 32 L22 41 M28 28 L31 43 M72 28 L69 43 M84 32 L78 41" stroke="#D9A940" stroke-width="2.4" fill="none"/>`, W);
      k.s('M27 33 C25 13 34 2 50 2 C66 2 75 13 73 33 C66 39 34 39 27 33Z', gold ? '#FFE680' : '#F6D27A', `<path d="M36 6 L34 22 M50 2 V22 M64 6 L66 22" stroke="#D9A940" stroke-width="2.4" fill="none"/>` + `<path d="M20 23 Q50 32 80 23 V37 Q50 44 20 37Z" fill="${rib}" stroke="#8F5F10" stroke-width="2.4"/>`, W);
      if (gold) k.ink('#8F5F10').s('M50 17.6 L54 25.4 L62.4 26.6 L56.2 32.4 L57.8 41 L50 36.8 L42.2 41 L43.8 32.4 L37.6 26.6 L46 25.4Z', '#FFC21F', '', 2.6); },
    // a dive mask pushed up on the forehead, with a snorkel
    ocean: k => { k.ink('#A34A12').rope('M93 62 V22 C93 14 100 12 104 14', '#FFD65C', 5.4, 2.8); k.s('M90 8 H101 V19 H90Z'.replace('M90 8 H101 V19 H90Z', 'M88.6 14 C88.6 10 97.4 10 97.4 14 V25 H88.6Z'), '#EF6A4C', '', 2.8);
      k.ink('#1B2B45').s('M6.8 47 Q50 34 93.2 47 L94.4 54 Q50 41 5.6 54Z', '#34507A', '', 2.4);
      k.ink('#A34A12').s('M20 35 C20 26 31 23.4 50 23.4 C69 23.4 80 26 80 35 C80 46 74 52 64.6 52 C57 52 55 46.6 50 46.6 C45 46.6 43 52 35.4 52 C26 52 20 46 20 35Z', '#FF8A3D', '', W);
      k.ink('#A34A12').s('M26 35.4 C26 30.6 35 29 50 29 C65 29 74 30.6 74 35.4 C74 42.6 70 46.6 64.2 46.6 C59 46.6 56.4 41.2 50 41.2 C43.6 41.2 41 46.6 35.8 46.6 C30 46.6 26 42.6 26 35.4Z', '#BDEFF7', inn('M34 27 L44 27 L34 48 L26 48Z M66 27 H71 L63 48 H58Z', '#FFFFFF'), 2.4); },
    // an acorn cap, stem and all
    wild: k => { k.ink('#4A2A10').rope('M50 10 C50 3 53 -2 59 -5', '#9A6A38', 4.6, 2.8);
      k.s('M21 36 C21 18 33 8 50 8 C67 8 79 18 79 36Z', '#8F5B2C', `<path d="M10 20 L34 44 M22 10 L54 42 M38 4 L74 40 M56 4 L92 38 M90 20 L66 44 M78 10 L46 42 M62 4 L26 40 M44 4 L8 38" stroke="#6B3F1A" stroke-width="2.6" fill="none"/>`, W);
      k.s('M16 38 C16 32 32 31 50 31 C68 31 84 32 84 38 C84 44.6 68 46.4 50 46.4 C32 46.4 16 44.6 16 38Z', '#B87C42', inn('M24 35 Q50 31.6 76 35 L75 38 Q50 34.8 25 38Z', '#D29A5E'), W); },
    // a crown of leaves with one big flower
    jungle: k => { k.ink('#174D26'); [[33, 42, -52, 0.92], [67, 42, 52, 0.92], [40, 40, -24, 1.08], [60, 40, 24, 1.08]].forEach(([x, y, r, s], i) => k.s(leaf(x, y, r, s), i < 2 ? '#2F8F45' : '#62C24F', '', W)); k.s(leaf(50, 40, 0, 1.32), '#2F8F45', '', W); k.l('M50 35 V14', 2.2, '#174D26');
      k.ink('#174D26').s('M11.6 43 Q50 32.6 88.4 43 L91 48.6 Q50 39 9 48.6Z', '#8A6530', '', 2.6);
      const P = [0, 72, 144, 216, 288].map(a => { const r = (a - 90) * Math.PI / 180; return el(+(74 + Math.cos(r) * 7).toFixed(1), +(37 + Math.sin(r) * 7).toFixed(1), 5.8); }); k.ink('#9A1F45'); P.forEach(p => k.s(p, '#F0567A', '', 2.4)); k.s(el(74, 37, 4), '#FFD65C', '', 2.2); },
    // a gold crown, one jewel each
    safari: (k, id) => { const gem = { elephant: '#D9513F', hippo: '#35B5CC', zebra: '#E8503F', giraffe: '#2FA065', lion: '#3E86D8', whitelion: '#8659C9' }[id], w = id === 'whitelion';
      k.ink('#8A5200').s('M24 44 L18 13 C17.6 10 20.4 9 22.4 11 L35.6 25 L47 3.4 C48.4 1 51.6 1 53 3.4 L64.4 25 L77.6 11 C79.6 9 82.4 10 82 13 L76 44 Q50 36 24 44Z', w ? '#FFF1B8' : '#FFD65C', `<path d="M10 33 Q50 24 90 33 V37 Q50 28 10 37Z" fill="${w ? '#E9C24A' : '#E9AE36'}"/>`, W);
      [[18.6, 10], [50, 1.4], [81.4, 10]].forEach(([x, y]) => k.s(el(x, y, 4.6), gem, '', 2.6)); k.s(el(50, 33, 5.4, 5), gem, inn(el(48.4, 31.4, 1.8), '#FFFFFF'), 2.4); }
  };
  /* the wave: the same water in front of every chin */
  const wave = k => { const top = y => `M-5.4 ${y}` + 'c5 -7.4 17 -7.4 22.2 0'.repeat(5); k.ink('#0F5F69').s(top(88) + ' C105.6 95.6 80 97.6 50 97.6 C20 97.6 -5.4 95.6 -5.4 88Z', '#2FB4CB', `<path d="${top(91.4)}" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linejoin="round"/>`, W); };
  const packOf = {}; const dress = all => { const D = window.QI_DATA; D.PACKS.forEach(p => p.items.forEach(([id]) => { packOf[id] = p.id; })); const out = {}; Object.keys(all).forEach(id => { out[id] = (k, bare) => { all[id](k); const g = bare !== 'plain' && GEAR[packOf[id]]; if (g) g(k, id); if (!bare) wave(k); }; }); return out; };

  return dress({
    pig(k) { ink(k, '#A2425C'); E.fold(k, '#FFAFBD', '#F793A8'); head(k, '#FFAFBD'); eyes(k); oval(k, '#FF8FA7'); nostrils(k, '#8A2F49'); },
    chick: chick('#FFD23C', '#9C6E00'), goldchick: chick('#F0A81C', '#8A5200'),
    cow(k) { ink(k, '#5F463C'); k.pair(p => p.s('M27 42 C17 32 13 20 17 10 C18.4 7 21 7.4 23 9.4 C30 16 37 22 42 34Z', '#F3E3BE', '', W)); E.side(k, '#94634A', '#F2B5BC'); head(k, '#FCF8F1', inn('M0 20 H46 C48 34 43 42 39 52 C35 66 17 70 0 66Z', '#B07E62')); eyes(k); oval(k, '#F9BDC4'); nostrils(k, '#9A5562'); },
    sheep(k) { ink(k, '#80624A'); E.side(k, '#E3B48B', '#F6D3B4'); k.s(puff(50, 40, 34, 22, 11, 1.18, -Math.PI / 2 + 0.28), '#FFFAF0', '', W); head(k, '#F3CFAB', `<path d="M-2 40 V20 H102 V40 C100 52 88 54 83 47 C79 55 67 55 63 48 C58 55 42 55 37 48 C33 55 21 55 17 47 C12 54 0 52 -2 40Z" fill="#FFFAF0" stroke="${ol}" stroke-width="2.6"/>`); eyes(k); face(k, '#FBE4CC', '#8A5F4A', 4.4); },
    dog(k) { ink(k, '#7A4A28'); E.flop(k, '#A86C3E'); head(k, '#EFC28A', inn(el(76, 58, 17, 19), '#C58A58')); eyes(k); face(k, '#FFF3E0', DARK, 6); },
    bunny(k) { ink(k, '#857A80'); E.tall(k, '#EEE8E8', '#F6B3C0'); head(k, '#EEE8E8'); eyes(k); face(k, '#FFFFFF', '#E27A90', 4.2); },
    duck(k) { ink(k, '#14553B'); E.tuft(k, '#35AC74'); head(k, '#35AC74', inn('M-4 86 Q50 78 104 86 V100 H-4Z', '#FFFFFF')); eyes(k); beak(k, '#FFC63A', '#9A6200', OVAL); },
    crab(k) { ink(k, '#98301F'); k.pair(p => p.s('M20 50 C6 42 -4 30 -2 16 C0 8 7 4 14 5 C11 11 11 17 15 20 C18 14 24 11 30 13 C35 24 33 34 30 42Z', '#F2654E', '', W)); head(k, '#F2654E', two(inn(el(18, 74, 2.6) + el(26, 80, 2.2) + el(38, 38, 2.6) + el(30, 44, 2), '#D24A35'))); eyes(k); smile(k); },
    turtle(k) { ink(k, '#6B4420'); k.s('M2 72 C-6 66 -4 58 0 54 C2 24 23 3 50 3 C77 3 98 24 100 54 C104 58 106 66 98 72Z', '#B8834C', inn('M41 -2 H59 L62 12 L56 21 H44 L38 12Z M16 10 L32 6 L34 18 L22 28 L8 28Z M84 10 L68 6 L66 18 L78 28 L92 28Z M-4 34 L12 33 L12 50 L-6 52Z M104 34 L88 33 L88 50 L106 52Z', '#94633A') + `<path d="M-4 76 C-6 46 16 21 50 21 C84 21 106 46 104 76" fill="#EBCB8E" stroke="#6B4420" stroke-width="2.4"/>`, W); ink(k, '#4B6E2C'); head(k, '#A3D162', two(inn(el(20, 76, 3) + el(28, 82, 2.2), '#84B347'))); eyes(k); smile(k); },
    seal(k) { ink(k, '#566677'); head(k, '#B2C1D0', inn(el(36, 38, 4, 3) + el(64, 38, 4, 3) + el(50, 35, 3.4, 2.6), '#91A3B5')); eyes(k); face(k, '#EDF3F7', DARK, 5.6); whiskers(k); },
    penguin(k) { ink(k, '#22304A'); E.tuft(k, '#4A6190'); head(k, '#4A6190', inn('M50 50 C42 40 17 42 15 60 C14.6 80 34 98 50 98 C66 98 85.4 80 85 60 C83 42 58 40 50 50Z', '#FFFFFF')); eyes(k); beak(k, '#FFA52E', '#A9540A'); },
    shark(k) { ink(k, '#2F536E'); k.s('M32 42 C36 20 46 4 62 -3 C66 -4.4 68 -2 67 1 C63 14 66 28 72 42Z', '#74A5C6', '', W); head(k, '#74A5C6', inn('M-4 72 C14 62 86 62 104 72 V100 H-4Z', '#F3F8FB')); eyes(k); k.s(OVAL, '#7E2F3C', inn('M28 54 V63 L34 71 L39.4 63 L44.7 71 L50 63 L55.3 71 L60.6 63 L66 71 L72 63 V54Z', '#FFFFFF'), W); },
    octopus(k) { ink(k, '#66418F'); k.pair(p => p.s('M30 70 C12 68 -3 74 -4 86 C-4 94 5 97 11 92 C14 98 26 99 32 92Z', '#BC93E4', '', W)); head(k, '#BC93E4', inn(el(34, 40, 5, 4) + el(48, 35, 3.4, 2.8) + el(66, 41, 5.6, 4.4), '#A077D0')); eyes(k); k.s(el(50, 72, 4.6, 5), '#7B3F78', '', 2.6); },
    whale(k) { ink(k, '#235C8C'); k.rope('M50 30 V13 M50 13 C46 2 35 1 32 10 M50 13 C54 2 65 1 68 10', '#7CC8F0', 5, 2.8); head(k, '#649FD8', inn('M-4 78 C20 68 80 68 104 78 V100 H-4Z', '#E3F1FA') + '<path d="M32 77 V96 M44 76 V96 M56 76 V96 M68 77 V96" stroke="#A9C9DF" stroke-width="2.4"/>'); eyes(k); k.l('M42 67 Q50 74 58 67', 2.8); },
    fox: fox(), ninjafox: fox('#2FA065'),
    bear(k) { ink(k, '#5F3A1C'); E.round(k, '#B87E47', '#E0AE78'); head(k, '#B87E47'); eyes(k); face(k, '#EFCB9C', DARK, 5.6); },
    mouse(k) { ink(k, '#66636F'); E.big(k, '#C3C0CB', '#F3B3BE'); head(k, '#C3C0CB'); eyes(k); face(k, '#EFEDF2', '#E27A90', 3.8); whiskers(k); },
    raccoon(k) { ink(k, '#474B57'); E.point(k, '#A3A9B6', '#6A6F7E'); head(k, '#A3A9B6', inn('M-4 54 C16 44 38 48 50 62 C62 48 84 44 104 54 V74 C80 78 62 74 50 68 C38 74 20 78 -4 74Z', '#7B8090') + two(inn('M6 50 C16 42 32 43 40 50 C30 47 16 48 6 56Z', '#F2F3F6'))); eyes(k); face(k, '#F2F3F6', DARK); },
    owl(k) { ink(k, '#5C3B1D'); E.point(k, '#B07C4B', '#8A5B31'); head(k, '#B07C4B', two(inn(el(26.5, 60.4, 17), '#FFF1D2')) + inn('M36 38 L43 44 L50 38 L57 44 L64 38 L57 50 H43Z', '#8A5B31')); eyes(k); beak(k, '#FFB52E', '#96600A'); },
    deer(k) { ink(k, '#6E4522'); k.pair(p => p.rope('M34 38 C30 22 24 12 23 0 M28 18 C21 18 15 13 13 7', '#D3A873', 4.6, 2.8)); E.side(k, '#D0935A', '#F6D9B8'); head(k, '#D0935A', inn(el(41, 40, 2.8) + el(59, 40, 2.8) + el(50, 46, 2.8) + el(50, 34, 2.8), '#F6DFC2')); eyes(k); face(k, '#F8E4CA', DARK, 5.6); },
    wolf: wolf('#98A8BF', '#3D4B62', '#EDF1F6', '#74859E'), ninjawolf: wolf('#707A91', '#262D3B', '#BCC4D2', '#535C72', '#D63A4A'),
    frog: frog(), ninjafrog: frog('#E8503F'), monkey: monkey(), ninjamonkey: monkey('#8659C9'),
    koala(k) { ink(k, '#5D6672'); E.big(k, '#B0BAC5', '#F3E8EC'); head(k, '#B0BAC5'); eyes(k); k.s('M50 56 C55.6 56 58 61 58 66.6 C58 73 55 77 50 77 C45 77 42 73 42 66.6 C42 61 44.4 56 50 56Z', '#565C69', '', W); k.l('M45 81.4 Q50 85 55 81.4', 2.4); },
    parrot(k) { ink(k, '#97261D'); E.tuft(k, '#FFC83A'); head(k, '#EB5B49', two(inn(el(26.5, 60.4, 14), '#FFFFFF')) + inn('M-4 86 Q50 78 104 86 V100 H-4Z', '#3E86D8')); eyes(k); beak(k, '#FFC83A', '#8A5A00'); },
    snake(k) { ink(k, '#3C6B22'); k.l('M50 78 V89 M50 88 L45.6 93 M50 88 L54.4 93', 3); head(k, '#93CE53', inn('M50 30 L58 39 L50 48 L42 39Z M28 35 L35 43 L28 51 L21 43Z M72 35 L79 43 L72 51 L65 43Z', '#68A636')); eyes(k); k.f(el(46, 65, 1.6, 2) + el(54, 65, 1.6, 2), ol); k.l('M60 76 L64 80.5 M64 80.5 L63 84.4 M64 80.5 L68.4 81.4', 3, '#D8364A').l('M31 70 Q50 82 69 70', 3); },
    panda: panda(), ninjapanda: panda('#E8503F'),
    tiger(k) { ink(k, '#8A4A10'); E.round(k, '#F9A34B', '#FFE3BE'); head(k, '#F9A34B', inn('M44.6 22 H55.4 L53 42 H47Z M31 25 L39 25 L40 41 L34.6 40Z M69 25 L61 25 L60 41 L65.4 40Z', '#5A3620') + two(inn('M2 62 L16 65 L3 69Z M4 73 L19 74 L9 81Z', '#5A3620'))); eyes(k); face(k, '#FFF4E2', '#C2564B', 4.6); },
    elephant(k) { ink(k, '#56657C'); k.pair(p => p.s('M34 30 C14 14 -4 24 -4 50 C-4 72 8 82 24 76Z', '#A8B8CC', inn('M26 34 C12 24 2 32 2 50 C2 66 10 74 22 70Z', '#F2BECB'), W)); head(k, '#A8B8CC'); eyes(k); k.s('M36.4 65 C36.4 58.4 42 56 50 56 C58 56 63.6 58.4 63.6 65 C63.6 71 59.6 73 59.2 79 C59 86.4 55.6 89.6 50 89.6 C44.4 89.6 41 86.4 40.8 79 C40.4 73 36.4 71 36.4 65Z', '#B9C7D8', '', W); k.l('M41 66.4 Q50 69 59 66.4 M44 73.4 Q50 75.4 56 73.4 M44.6 80 Q50 82 55.4 80', 2.2); },
    hippo(k) { ink(k, '#5E4A78'); E.round(k, '#AF9DC8', '#EBC2D2', 9.5); head(k, '#AF9DC8'); eyes(k); k.s('M41 78 V86 H47 V78Z M53 78 V86 H59 V78Z', '#FFFFFF', '', 2.4); oval(k, '#CDBFDF'); nostrils(k, '#5E4A78'); },
    zebra(k) { const st = '#4B4553'; ink(k, st); k.s('M34 44 C30 22 38 4 47 -4 C49 -6 51 -6 53 -4 C62 4 70 22 66 44Z', st, '', W); E.point(k, '#FBFAF8', '#A29BA8'); head(k, '#FBFAF8', inn('M46 22 H54 L51.6 48 H48.4Z M30 24 L39 24 L42 44Z M70 24 L61 24 L58 44Z', st) + two(inn('M2 48 L20 47 L4 56Z M2 64 L15 66 L4 71Z M5 78 L22 78 L12 85Z', st))); eyes(k); oval(k, '#8B8393'); nostrils(k, '#2B2630'); },
    giraffe(k) { const sp = '#CB9040'; ink(k, '#85590F'); k.pair(p => { p.rope('M27 44 L20 8', '#F7CE62', 4.6, 2.8); p.s(el(19, 3, 6), '#94643A', '', W); }); E.side(k, '#F7CE62', '#FBE7BC'); head(k, '#F7CE62', inn('M43 24 L57 24 L60 36 L50 43 L40 36Z M16 42 L29 34 L34 45 L22 51Z M84 42 L71 34 L66 45 L78 51Z M2 64 L13 66 L14 76 L4 78Z M98 64 L87 66 L86 76 L96 78Z M22 82 L33 85 L31 94 L20 92Z M78 82 L67 85 L69 94 L80 92Z', sp)); eyes(k); oval(k, '#FDEFCF'); nostrils(k, '#85590F'); },
    lion: lion('#C0743A', '#6B3410', '#F8C660', '#8B5410', '#FFE9BC'), whitelion: lion('#E4D3B4', '#87734F', '#FFFAEE', '#87734F', '#FFFFFF'),
    ninjacat: cat('#A3ACBB', '#465061', '#3E86D8', '#F3B3BE', '#E9EDF2'), ninjagold: cat('#F4BD45', '#855200', '#E8503F', '#FFE3A1', '#FFEFC6')
  });
};
