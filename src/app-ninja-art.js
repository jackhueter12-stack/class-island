/* Class Island: everything that's drawn in Ninja Defense. Enemies are small sets of picture parts that move on their own
   joints. Each part is drawn once at a large size and reused, so the board stays quick on slow school laptops. */
(function () {
  const { html } = QI, K = '#2B2A3A', TAU = Math.PI * 2;
  const st = (w = 3.4, c = K) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const p = (d, f = 'none', w, c) => `<path d="${d}" fill="${f}" ${w === 0 ? '' : st(w, c)}/>`, c = (x, y, r, f, w, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w === 0 ? '' : st(w, k)}/>`, e = (x, y, a, b, f, w, k) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${w === 0 ? '' : st(w, k)}/>`;
  const eyes = (x, y, g = 13, r = 4.4) => c(x, y, r, K, 0) + c(x + g, y, r, K, 0) + c(x - 1.4, y - 1.5, 1.4, '#fff', 0) + c(x + g - 1.4, y - 1.5, 1.4, '#fff', 0);
  const angry = (x, y, g = 13) => p(`M${x - 6} ${y - 10} L${x + 4} ${y - 7} M${x + g + 6} ${y - 10} L${x + g - 4} ${y - 7}`, 'none', 3.2);

  /* ---------- the enemies. They face left, feet on y=112, middle on x=55. a: how a part moves ---------- */
  const foot = (x, col, ph) => ({ s: e(x, 107, 10, 6.5, col), a: 'step', ph });
  const key = (x, y) => ({ s: p(`M${x - 8} ${y} H${x + 4}`, 'none', 5) + e(x + 7, y - 7, 5.5, 7, '#FFD65C') + e(x + 7, y + 7, 5.5, 7, '#FFD65C'), a: 'key', x: x + 7, y });
  const hood = (dark, band) => p('M22 62 C18 30 34 14 55 14 C78 14 92 32 88 62 C86 80 74 88 55 88 C36 88 24 80 22 62Z', dark) + p('M27 47 C38 41 66 41 82 47 L83 62 C68 67 40 67 26 62Z', '#FBE3C4', 2.8) + p('M24 34 C38 27 70 27 86 34 L87 42 C70 36 40 36 22 42Z', band, 2.8);
  const ART = {
    straw: [
      { s: p('M50 78 H60 V112 H50Z', '#B5793F'), a: 'hop' },
      { s: p('M14 56 H98', 'none', 9) + p('M14 56 H98', 'none', 4.4, '#B5793F') + p('M8 48 L18 56 L8 64 M12 46 L20 56 L12 66', 'none', 3, '#D9A940') + p('M104 48 L94 56 L104 64 M100 46 L92 56 L100 66', 'none', 3, '#D9A940') +
        p('M32 84 C27 62 30 48 40 44 H72 C82 48 84 62 79 84 C66 90 44 90 32 84Z', '#F6D27A') + p('M42 50 V84 M50 49 V86 M62 49 V86 M70 50 V84', 'none', 2.2, '#D9A940') + p('M31 76 C44 81 68 81 80 76', 'none', 5, '#D9513F') +
        c(55, 63, 10.5, '#fff', 2.8) + c(55, 63, 5, '#D9513F', 0) +
        c(55, 33, 18, '#F6D27A') + p('M45 44 C50 47 60 47 65 44', 'none', 2.6) + eyes(46, 34, 14) + angry(46, 34, 14) + p('M22 20 Q55 -20 88 20 Q55 28 22 20Z', '#C98B4E') + p('M38 8 Q55 14 72 8', 'none', 2.4, '#8A5A2B'), a: 'hopbody' }],
    daruma: [{ s: c(55, 70, 41, '#E0463C') + p('M28 74 C24 52 38 42 55 42 C72 42 86 52 82 74 C74 84 36 84 28 74Z', '#FFF1DC', 3) + c(43, 60, 8.5, '#fff', 2.8) + c(67, 60, 8.5, '#fff', 2.8) + c(42, 61, 4, K, 0) + c(66, 61, 4, K, 0) + p('M32 50 C38 44 46 46 50 51 M78 50 C72 44 64 46 60 51', 'none', 4.4) + p('M44 76 Q55 71 66 76', 'none', 3.4) + p('M22 88 Q28 96 36 94 M88 88 Q82 96 74 94 M46 98 Q55 103 64 98', 'none', 3.6, '#FFD65C'), a: 'roll', x: 55, y: 70 }],
    umb: [foot(42, '#2A5F9E', 0), foot(68, '#2A5F9E', 1), key(96, 70),
      { s: p('M30 66 C30 44 42 36 57 36 C74 36 86 46 86 68 C86 92 76 100 58 100 C40 100 30 90 30 66Z', '#4D96DD') + p('M33 84 C44 92 74 92 84 84', 'none', 3, '#2A5F9E') + eyes(44, 62) + angry(44, 62) + p('M46 74 H58', 'none', 3), a: 'bob' }],
    kite: [
      { s: p('M55 58 Q70 74 60 88 Q50 100 66 112', 'none', 2.8, '#D9513F') + p('M58 84 l9 -5 l1 9z M58 100 l9 -4 l0 9z', '#FFD65C', 2), a: 'tail', x: 55, y: 58 },
      { s: p('M55 -2 L98 34 L55 74 L12 34Z', '#F2604E') + p('M55 -2 L98 34 L55 34Z M12 34 L55 34 L55 74Z', '#FFE2A8') + p('M55 -2 V74 M12 34 H98', 'none', 3), a: 'none' },
      { s: p('M34 88 C34 70 42 60 55 60 C68 60 76 70 76 88 C74 100 66 104 55 104 C44 104 36 100 34 88Z', '#2B2A3A') + p('M38 80 C46 76 64 76 72 80 L72 90 C64 93 46 93 38 90Z', '#FBE3C4', 2.4) + eyes(47, 85, 12, 3.4) + p('M36 68 L30 58 M74 68 L80 58', 'none', 5), a: 'none' }],
    shadow: [
      { s: p('M84 38 C98 30 104 40 112 32 C110 46 100 46 86 46Z', '#D9513F', 2.8), a: 'scarf', x: 84, y: 40 },
      { s: p('M84 16 L98 2 M80 20 L88 12', 'none', 6) + p('M84 16 L98 2', 'none', 3, '#FFD65C') + p('M26 92 L84 18', 'none', 7) + p('M26 92 L84 18', 'none', 3.2, '#C9D3E0'), a: 'none' },
      foot(42, '#23213A', 0), foot(68, '#23213A', 1), { s: hood('#3D3A5C', '#D9513F') + eyes(42, 54, 20) + p('M36 46 L48 49 M74 46 L62 49', 'none', 3.2), a: 'bob' }],
    drum: [foot(56, '#8A5A2B', 0), foot(82, '#8A5A2B', 1),
      { s: p('M46 66 C46 42 56 34 70 34 C86 34 96 44 96 66 C96 90 88 100 70 100 C54 100 46 90 46 66Z', '#F2A33A') + p('M50 46 C60 39 82 39 92 46 L93 53 C82 46 60 46 48 53Z', '#fff', 2.6) + c(71, 46, 3.6, '#D9513F', 0) + eyes(60, 64, 15) + p('M62 76 Q69 82 76 76', 'none', 3), a: 'bob' },
      { s: p('M10 52 H52 V98 H10Z', '#C0392B') + e(10, 75, 9, 23, '#FFF1DC') + p('M7 68 C12 66 14 74 9 76 C5 78 6 84 11 83', 'none', 3) + [[52, 58], [52, 75], [52, 92]].map(([x, y]) => c(x - 5, y, 2.4, '#FFD65C', 0)).join('') + p('M14 104 L22 94 M50 104 L42 94', 'none', 5), a: 'none' },
      { s: p('M58 60 L22 48', 'none', 8) + p('M58 60 L22 48', 'none', 3.6, '#F6D27A') + c(20, 47, 5, '#fff', 2.8), a: 'stick', x: 58, y: 60 }],
    twin: [{ s: p('M32 60 H78 L82 108 C68 114 42 114 28 108Z', '#E0567A') + p('M30 80 C44 86 66 86 80 80 L81 92 C66 97 44 97 29 92Z', '#FFD65C', 2.8) + [0, 72, 144, 216, 288].map(d => { const r = d * Math.PI / 180; return c(55 + Math.sin(r) * 6, 72 - Math.cos(r) * 6, 3.8, '#fff', 0); }).join('') + c(55, 72, 3, '#FFD65C', 0) +
        c(55, 36, 28, '#FBE3C4') + p('M27 36 C24 12 40 6 55 6 C70 6 86 12 83 36 C78 24 68 22 55 22 C42 22 32 24 27 36Z', '#3A2A22') + c(55, 6, 7, '#3A2A22') + eyes(44, 40, 16, 4) + p('M48 50 Q53 54 58 50', 'none', 3, '#C2342B') + c(37, 48, 3.6, '#F6A9A0', 0) + c(68, 48, 3.6, '#F6A9A0', 0), a: 'sway', x: 55, y: 112 }],
    kettle: [foot(40, '#23323A', 0), foot(70, '#23323A', 1),
      { s: p('M86 52 C106 46 108 78 88 84', 'none', 9) + p('M86 52 C106 46 108 78 88 84', 'none', 4, '#8AA0AA') + p('M26 62 L6 46 L16 42 L34 52Z', '#5F7680') + p('M20 66 C20 46 36 40 56 40 C78 40 92 48 92 68 C92 92 78 102 56 102 C34 102 20 90 20 66Z', '#6F8792') + e(56, 41, 24, 7, '#8AA0AA') + c(56, 30, 6, '#FFD65C') + eyes(40, 66, 17) + p('M44 78 Q51 83 58 78', 'none', 3) + p('M70 80 h7 v-7 h7 v7 h7 v7 h-7 v7 h-7 v-7 h-7z', '#5BC24C', 2.4), a: 'bob' }],
    lion: [foot(40, '#D9971E', 0), foot(62, '#D9971E', 1), foot(84, '#D9971E', 0), foot(102, '#D9971E', 1),
      { s: p('M52 60 C70 34 104 38 112 70 L112 100 C96 106 66 106 50 98Z', '#2F9E62') + p('M70 66 q9 -10 14 0 q-4 8 -9 3 M92 78 q9 -10 14 0 q-4 8 -9 3 M72 88 q9 -10 14 0 q-4 8 -9 3', 'none', 3.4, '#FFF1DC') + p('M112 62 C122 54 118 46 124 40', 'none', 5, '#FFF1DC'), a: 'cloth', x: 52, y: 100 },
      { s: p('M8 78 C10 96 54 98 60 78 L58 90 C48 104 18 104 10 90Z', '#A8281F') + p('M14 80 l5 7 l5 -7 l5 7 l5 -7 l5 7 l5 -7 l5 7 l4 -7', '#fff', 2.2), a: 'jaw', x: 58, y: 78 },
      { s: [[14, 30], [30, 18], [50, 16], [66, 30], [70, 50]].map(([x, y]) => c(x, y, 11, '#FFF1DC', 2.8)).join('') + p('M4 58 C2 36 18 26 36 26 C56 26 70 38 68 60 C68 76 56 82 36 82 C16 82 4 76 4 58Z', '#E0463C') + p('M8 44 C16 34 28 36 32 44 M62 44 C56 34 44 36 40 44', 'none', 5, '#FFD65C') + c(22, 54, 9, '#fff') + c(48, 54, 9, '#fff') + c(20, 55, 4.4, K, 0) + c(46, 55, 4.4, K, 0) + p('M26 66 C30 62 40 62 44 66 C42 72 28 72 26 66Z', '#FFD65C', 2.8) + p('M10 78 h50', 'none', 5, '#fff') + p('M10 75 H60 M14 81 H56', 'none', 2.4), a: 'bob' }],
    boss: [
      { s: p('M66 170 H92 V218 H62Z', '#3B3F58'), a: 'step', ph: 0 }, { s: p('M108 170 H134 L138 218 H108Z', '#3B3F58'), a: 'step', ph: 1 },
      { s: p('M172 104 H190', 'none', 9) + e(196, 92, 9, 12, '#FFD65C') + e(196, 116, 9, 12, '#FFD65C'), a: 'key', x: 196, y: 104 },
      { s: p('M50 98 C52 84 148 84 152 98 L162 178 C130 192 70 192 40 178Z', '#B3302A') + p('M48 118 H154 M45 138 H157 M42 158 H160', 'none', 4, '#7A1A17') + p('M84 92 H118 V184 H84Z', '#2B2A5A') + p('M101 106 l5 10 l11 2 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -2z', '#FFD65C', 2.8) + p('M44 176 l14 18 l14 -16 l14 18 l15 -16 l15 16 l14 -18 l14 16 l14 -18', '#E0463C', 3.4) +
        p('M20 88 C26 74 52 76 60 90 L56 128 C40 132 24 128 18 118Z', '#D9513F') + p('M182 88 C176 74 150 76 142 90 L146 128 C162 132 178 128 184 118Z', '#D9513F') + p('M20 102 H58 M144 102 H182 M20 115 H57 M145 115 H183', 'none', 3, '#7A1A17'), a: 'bob' },
      { s: p('M52 58 C50 34 72 24 101 24 C130 24 152 34 150 58 C160 66 166 80 168 90 C150 84 142 82 138 74 H64 C60 82 52 84 34 90 C36 80 42 66 52 58Z', '#2B2A5A') + p('M46 72 L38 80 M156 72 L164 80', 'none', 3, '#6C5FD0') + p('M64 56 H138 V78 C138 94 122 100 101 100 C80 100 64 94 64 78Z', '#8A1F1B') + p('M70 58 H132 V72 H70Z', K, 0) + e(86, 65, 7, 5, '#FFD65C', 0) + e(114, 65, 7, 5, '#FFD65C', 0) + p('M74 56 L94 62 M128 56 L108 62', 'none', 4.4) + p('M82 82 l5 8 l5 -8 l5 8 l5 -8 l5 8 l5 -8 l5 8 l4 -8', '#fff', 2.4) + p('M101 30 C70 26 56 4 62 -10 C70 8 88 14 101 14 C114 14 132 8 140 -10 C146 4 132 26 101 30Z', '#FFD65C') + c(101, 26, 7, '#D9513F'), a: 'bob' },
      { s: p('M30 118 L10 40', 'none', 13) + p('M30 118 L10 40 L4 46Z', '#E8EEF5', 3) + p('M30 118 L10 40', 'none', 6, '#E8EEF5') + p('M20 122 L42 114', 'none', 7) + p('M20 122 L42 114', 'none', 3, '#FFD65C') + p('M32 120 L38 142', 'none', 10) + p('M32 120 L38 142', 'none', 5, '#D9513F') + c(35, 130, 11, '#FBE3C4'), a: 'sword', x: 36, y: 126 }]
  };
  const SHIELD = p('M30 4 C2 18 -8 70 22 104 C30 86 34 40 30 4Z', '#F2604E') + p('M30 4 C14 26 8 74 22 104 M30 4 C22 30 18 76 22 104', 'none', 2.6, '#FFF1DC') + p('M4 38 C12 34 20 34 31 38 M2 68 C10 64 18 64 28 70', 'none', 5, '#FFF1DC') + p('M31 54 H60', 'none', 7) + p('M31 54 H60', 'none', 3, '#B5793F');
  const box = k => k === 'boss' ? [-20, -16, 236, 240] : [-14, -14, 144, 134];
  const wrap = (k, s) => { const [x, y, w, h] = box(k); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * 2}" height="${h * 2}">${s}</svg>`; };

  /* ---------- pictures: load once, plus a paler copy for the moment something is hit and a blue one for ice. You can always still see who it is ---------- */
  const pics = {}, waiting = [];
  function pic(id, svg) {
    if (pics[id]) return pics[id]; const o = pics[id] = { c: null, w: null, i: null }, im = new Image();
    im.onload = () => { const mk = (tint, a) => { const v = document.createElement('canvas'); v.width = im.width; v.height = im.height; const g = v.getContext('2d'); g.drawImage(im, 0, 0); if (tint) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = tint; g.fillRect(0, 0, v.width, v.height); } return v; }; o.c = mk(); o.w = mk('#fff', 0.5); o.i = mk('#4FC3F7', 0.38); waiting.slice().forEach(f => f()); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return o;
  }
  const head = id => pic('h' + id, QI.A.blook(id, false, 1).replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -16 120 118" width="300" height="295">'));

  /* ---------- draw an enemy standing at 0,0. z: size. w: walk clock ---------- */
  const SIZE = { straw: 0.78, daruma: 0.68, umb: 0.76, kite: 0.76, shadow: 0.76, drum: 0.78, twin: 0.76, mini: 0.46, kettle: 0.78, lion: 0.95, boss: 1.12 };
  function foe(g, f, t, fly) {
    const k = f.k === 'mini' ? 'twin' : f.k, z = SIZE[f.k], w = f.w, hit = f.at > 0, [bx, by, bw, bh] = box(k), cx = k === 'boss' ? 101 : 55, gy = k === 'boss' ? 220 : 112;
    g.fillStyle = 'rgba(43,42,58,.18)'; g.beginPath(); g.ellipse(0, 0, (k === 'boss' ? 78 : k === 'lion' ? 50 : 32) * z, (k === 'boss' ? 12 : 7) * z, 0, 0, TAU); g.fill();
    g.save(); g.scale(z, z);
    const hop = Math.abs(Math.sin(w * 0.9)); let dy = 0, sq = 1;
    if (k === 'straw') { dy = -hop * 13; sq = 1 + (hop < 0.2 ? -(0.2 - hop) * 0.6 : 0); }
    if (fly) dy = -30 + Math.sin(t * 2.4 + f.id) * 5; if (f.vault > 0) dy -= Math.sin(Math.PI * f.vault / 0.6) * 64;
    if (hit && k !== 'boss') g.translate(-7 * Math.abs(Math.sin(t * 14)), 0);
    g.translate(0, dy); g.scale(2 - sq, sq); if (f.vault > 0) g.rotate(-f.vault / 0.6 * TAU * 0); g.translate(-cx, -gy);
    ART[k].forEach((q, i) => {
      const im = pic(k + i, wrap(k, q.s)), src = f.fl > 0 ? im.w : f.slow > 0 || (f.stun > 0 && f.ice) ? im.i : im.c; if (!src) return; g.save(); const X = q.x || cx, Y = q.y || gy, turn = a => { g.translate(X, Y); g.rotate(a); g.translate(-X, -Y); };
      if (q.a === 'step') g.translate(Math.cos(w + q.ph * Math.PI) * 5, -Math.max(0, Math.sin(w + q.ph * Math.PI)) * 8);
      else if (q.a === 'bob') g.translate(0, -Math.abs(Math.sin(w)) * (k === 'boss' ? 3 : 4));
      else if (q.a === 'key') { g.translate(X, Y); g.scale(1, Math.max(0.12, Math.abs(Math.cos(w * 1.4)))); g.translate(-X, -Y); }
      else if (q.a === 'roll') turn(-w * 1.1);
      else if (q.a === 'tail') turn(Math.sin(t * 5 + f.id) * 0.25);
      else if (q.a === 'scarf') turn(Math.sin(t * 9 + f.id) * 0.22);
      else if (q.a === 'stick') turn(hit || f.buff ? Math.sin(t * 16) * 0.4 : Math.sin(w * 1.6) * 0.28);
      else if (q.a === 'sway') turn(Math.sin(w) * 0.11);
      else if (q.a === 'cloth') turn(Math.sin(w * 1.2) * 0.04);
      else if (q.a === 'jaw') turn(hit ? -Math.abs(Math.sin(t * 12)) * 0.35 : -Math.abs(Math.sin(t * 2.5)) * 0.08);
      else if (q.a === 'sword') turn(hit ? -0.75 + Math.sin(t * 12) * 0.5 : Math.sin(w * 0.8) * 0.06);
      g.drawImage(src, bx, by, bw, bh); g.restore();
    });
    if (k === 'umb' && f.sh > 0) { const im = pic('umbs', wrap(k, SHIELD)), src = f.shfl > 0 ? im.w : im.c; if (src) { g.save(); g.translate(-Math.max(0, f.shfl || 0) * -40, Math.sin(w) * 2); g.drawImage(src, bx, by, bw, bh); g.restore(); } }
    if (f.slow > 0 || f.stun > 0 && f.ice) { const B = k === 'boss' ? 1.7 : 1; for (const [x, h, s] of [[-30, 20, -0.25], [-10, 14, 0.1], [12, 17, -0.05], [31, 22, 0.28]]) { g.save(); g.translate(cx + x * B, gy + 4); g.rotate(s); g.scale(B, B); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-5, -h * 0.7); g.lineTo(0, -h); g.lineTo(6, -h * 0.65); g.lineTo(8, 0); g.closePath(); fill(g, '#BDEFFF', 2.6); g.restore(); } }
    g.restore();
  }
  // the same enemy as a still picture for cards and lists
  const foeSvg = k => { const kk = k === 'mini' ? 'twin' : k, [x, y, w, h] = box(kk); return `<svg viewBox="${x} ${y} ${w} ${h}">${ART[kk].map(q => q.s).join('')}${kk === 'umb' ? SHIELD : ''}</svg>`; };

  /* ---------- the ninjas: the site's own animals, each holding the thing it uses ---------- */
  const line = (g, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; };
  const fill = (g, col, w = 2.6) => { g.fillStyle = col; g.fill(); if (w) { line(g, K, w); g.stroke(); } };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  function star(g, x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.4 : r, an = i * Math.PI / 4; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } g.closePath(); fill(g, '#E4EBF3'); circ(g, 0, 0, r * 0.2); g.fillStyle = K; g.fill(); g.restore(); }
  function shard(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(15, 0); g.lineTo(-3, -8); g.lineTo(-14, 0); g.lineTo(-3, 8); g.closePath(); fill(g, '#BDEFFF'); g.beginPath(); g.moveTo(9, 0); g.lineTo(-3, -4); g.lineTo(-9, 0); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); }
  function arrow(g, x, y) { line(g, K, 6); g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 8, y); g.stroke(); line(g, '#C98B4E', 2.6); g.stroke(); g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 6, y - 7); g.lineTo(x + 6, y + 7); g.closePath(); fill(g, '#E4EBF3', 2.4); g.beginPath(); g.moveTo(x - 28, y - 7); g.lineTo(x - 14, y); g.lineTo(x - 28, y + 7); g.closePath(); fill(g, '#F2604E', 2.2); }
  function bomb(g, x, y, r, t) { circ(g, x, y, r); fill(g, '#3B3F58', 3); circ(g, x - r * 0.35, y - r * 0.35, r * 0.24); g.fillStyle = '#8E97B8'; g.fill(); line(g, K, 5); g.beginPath(); g.moveTo(x + r * 0.5, y - r * 0.9); g.quadraticCurveTo(x + r * 0.9, y - r * 1.5, x + r * 0.5, y - r * 1.8); g.stroke(); line(g, '#C98B4E', 2.4); g.stroke(); star(g, x + r * 0.5, y - r * 1.9, 6 + Math.sin(t * 30) * 2, t * 8); }
  function ninja(g, u, t) {
    const k = u.k, atk = u.at > 0, lv = u.lv || 1, im = head(NIN[k].b), ph = (u.id || 0) * 1.7;
    g.fillStyle = 'rgba(43,42,58,.18)'; g.beginPath(); g.ellipse(0, 0, 27, 6.5, 0, 0, TAU); g.fill();
    const br = Math.sin(t * 3 + ph) * 0.02; g.save(); if (u.pop > 0) { const s = 1 + Math.sin(u.pop * 12) * u.pop * 0.6; g.scale(s, 2 - s); }
    if (k === 'boro' && atk) { const s = 1 + Math.abs(Math.sin(t * 18)) * 0.12; g.scale(s, s); }
    g.save(); g.translate(atk && ['ren', 'yuki', 'sora'].includes(k) ? 6 : 0, 0); g.scale(1 - br, 1 + br); const src = u.fl > 0 ? im.w : im.c;
    if (k === 'moku') { const r = 32 + Math.sin(t * 2.4) * 3 + (atk ? 14 : 0); g.globalAlpha = 0.28; circ(g, 0, -34, r); g.fillStyle = '#5EEAD4'; g.fill(); g.globalAlpha = 1; }
    if (src) g.drawImage(src, -41, -74, 82, 80.6); g.restore();
    if (k === 'moku') { const y = -84 + Math.sin(t * 3 + ph) * 3; circ(g, 0, y, atk ? 14 : 10); fill(g, '#5EEAD4', 2.8); circ(g, -3, y - 3, 3); g.fillStyle = '#fff'; g.fill(); }
    if (k === 'ren' && !(atk && u.at > 0.08)) star(g, 33, -20, 15, t * 2.2);
    if (k === 'kame') { const y = -26, s = u.fl > 0 ? 1.08 : 1; circ(g, 27, y, 25 * s); fill(g, '#C98B4E', 3.4); circ(g, 27, y, 16 * s); fill(g, '#FFD65C', 2.8); circ(g, 27, y, 5); fill(g, '#C98B4E', 2.4); if (u.hp < u.mx * 0.55) { line(g, K, 2.6); g.beginPath(); g.moveTo(36, y - 22); g.lineTo(28, y - 10); g.lineTo(36, y - 2); g.stroke(); } if (u.hp < u.mx * 0.28) { g.beginPath(); g.moveTo(12, y + 14); g.lineTo(22, y + 6); g.lineTo(18, y - 6); g.stroke(); } }
    if (k === 'boro') bomb(g, 27, -20, 17, t);
    if (k === 'yuki') { line(g, K, 7); g.beginPath(); g.moveTo(33, 0); g.lineTo(33, -34); g.stroke(); line(g, '#C98B4E', 3); g.stroke(); g.save(); g.translate(33, -46); g.rotate(-Math.PI / 2); shard(g, 0, 0, atk ? 1.35 : 1.1); g.restore(); }
    if (k === 'sora') { line(g, K, 7); g.beginPath(); g.arc(18, -28, 26, -1.15, 1.15); g.stroke(); line(g, '#C98B4E', 3.4); g.stroke(); const px = atk ? 28 : 16; line(g, K, 1.8); g.beginPath(); g.moveTo(18 + Math.cos(1.15) * 26, -28 - Math.sin(1.15) * 26); g.lineTo(px, -28); g.lineTo(18 + Math.cos(1.15) * 26, -28 + Math.sin(1.15) * 26); g.stroke(); if (!atk) arrow(g, 34, -28); }
    for (let i = 1; i < lv; i++) { const x = (i - lv / 2) * 17; g.save(); g.translate(x, 4); g.beginPath(); for (let j = 0; j < 10; j++) { const q = j % 2 ? 3.6 : 8, a = -Math.PI / 2 + j * Math.PI / 5; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); fill(g, '#FFD65C', 2.2); g.restore(); }
    g.restore();
  }
  const NIN = { ren: { b: 'ninjacat' }, moku: { b: 'ninjapanda' }, kame: { b: 'ninjafrog' }, yuki: { b: 'ninjafox' }, sora: { b: 'ninjamonkey' }, boro: { b: 'ninjawolf' } };
  QI.NA = { foe, foeSvg, ninja, star, shard, arrow, circ, fill, line, NIN, waiting, warm: () => { Object.values(NIN).forEach(n => head(n.b)); Object.keys(ART).forEach(k => ART[k].forEach((q, i) => pic(k + i, wrap(k, q.s)))); pic('umbs', wrap('umb', SHIELD)); } };
  QI.NinjaPic = function NinjaPic({ k, className, lv = 1 }) {
    const ref = React.useRef(null);
    React.useEffect(() => { const draw = () => { const c = ref.current; if (!c) return; c.width = 220; c.height = 220; const g = c.getContext('2d'); g.scale(2.05, 2.05); g.translate(46, 99); ninja(g, { k, lv, at: 0, hp: 1, mx: 1 }, 0.35); }; draw(); waiting.push(draw); return () => { const i = waiting.indexOf(draw); if (i >= 0) waiting.splice(i, 1); }; }, [k, lv]);
    return html`<canvas ref=${ref} className=${className} aria-hidden="true"></canvas>`;
  };
  QI.FoePic = ({ k, className }) => html`<${QI.Svg} svg=${foeSvg(k)} className=${className} />`;
})();
