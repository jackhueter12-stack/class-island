/* Class Island: everything that's drawn in Ninja Defense. Enemies come from art-foes.js as layers that move on their own
   joints. Each part is drawn once at a large size and reused, so the board stays quick on slow school laptops. */
(function () {
  const { html } = QI, K = '#2B2A3A', TAU = Math.PI * 2;
  const FO = QI.A.foes;
  // room round the head for hats, keys and kites. The boss gets a wider frame for his sword.
  const box = k => k === 'boss' ? [-62, -50, 200, 170] : [-46, -52, 196, 186];
  const wrap = (k, s) => { const [x, y, w, h] = box(k), z = k === 'boss' ? 2.6 : 1.7; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * z}" height="${h * z}">${s}</svg>`; };
  const ALL = ['straw', 'daruma', 'umb', 'umbs', 'kite', 'shadow', 'drum', 'twin', 'kettle', 'lion', 'boss'];

  /* ---------- pictures: load once, plus a paler copy for the moment something is hit and a blue one for ice. You can always still see who it is ---------- */
  const pics = {}, waiting = [];
  function pic(id, svg) {
    if (pics[id]) return pics[id]; const o = pics[id] = { c: null, w: null, i: null }, im = new Image();
    im.onload = () => { const mk = (tint, a) => { const v = document.createElement('canvas'); v.width = im.width; v.height = im.height; const g = v.getContext('2d'); g.drawImage(im, 0, 0); if (tint) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = tint; g.fillRect(0, 0, v.width, v.height); } return v; }; o.c = mk(); o.w = mk('#fff', 0.5); o.i = mk('#4FC3F7', 0.38); waiting.slice().forEach(f => f()); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return o;
  }
  const head = id => pic('h' + id, QI.A.critter(id, false, 1).replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -16 120 118" width="300" height="295">'));

  /* ---------- draw an enemy standing at 0,0. w: walk clock ---------- */
  const SIZE = { straw: 0.7, daruma: 0.62, umb: 0.7, kite: 0.62, shadow: 0.7, drum: 0.7, twin: 0.7, mini: 0.44, kettle: 0.7, lion: 0.84, boss: 1.62 };
  const HOPS = { straw: 15, daruma: 0, kite: 0, boss: 4, lion: 7, mini: 12 };
  function foe(g, f, t, fly) {
    const k = f.k === 'mini' ? 'twin' : f.k, z = SIZE[f.k], w = f.w, hit = f.at > 0, big = k === 'boss', [bx, by, bw, bh] = box(k);
    g.fillStyle = 'rgba(43,42,58,.18)'; g.beginPath(); g.ellipse(0, 0, 42 * z, 8 * z, 0, 0, TAU); g.fill();
    g.save(); g.scale(z, z);
    // everybody hops along on their chin: up with a stretch, down with a squash
    const up = Math.abs(Math.sin(w)), H = HOPS[f.k] === undefined ? 9 : HOPS[f.k]; let dy = -up * H, sq = H ? 1 + (up < 0.3 ? -(0.3 - up) * 0.34 : (up - 0.3) * 0.05) : 1;
    if (fly) { dy = -44 + Math.sin(t * 2.4 + f.id) * 6; sq = 1; } if (f.vault > 0) dy -= Math.sin(Math.PI * f.vault / 0.6) * 90;
    if (hit && !big) g.translate(-10 * Math.abs(Math.sin(t * 14)), 0);
    g.translate(0, dy); if (f.vault > 0) { g.translate(0, -34); g.rotate(-(1 - f.vault / 0.6) * TAU); g.translate(0, 34); } g.scale(2 - sq, sq); g.translate(-50, -94);
    const parts = FO.layers(k), draw = (q, i, id) => {
      const im = pic(id + i, wrap(k, q.s)), src = f.fl > 0 ? im.w : f.slow > 0 || (f.stun > 0 && f.ice) ? im.i : im.c; if (!src) return; g.save(); const X = q.x || 50, Y = q.y || 94, turn = a => { g.translate(X, Y); g.rotate(a); g.translate(-X, -Y); };
      if (q.a === 'key') { if (q.big) { g.translate(4, -4); } g.translate(X, Y); g.scale(1, Math.max(0.14, Math.abs(Math.cos(w * 0.9)))); g.translate(-X, -Y); }
      else if (q.a === 'roll') { g.translate(50, 60); g.rotate(-w * 1.1); g.translate(-50, -60); }
      else if (q.a === 'tail') turn(Math.sin(t * 5 + f.id) * 0.22);
      else if (q.a === 'stickL') turn(Math.max(0, Math.sin(t * (f.buff || hit ? 18 : 9))) * 0.62);
      else if (q.a === 'stickR') turn(-Math.max(0, -Math.sin(t * (f.buff || hit ? 18 : 9))) * 0.62);
      else if (q.a === 'lid') g.translate(0, -Math.max(0, Math.sin(t * 7 + f.id)) * 5);
      else if (q.a === 'mane') turn(Math.sin(w * 1.2) * 0.07);
      else if (q.a === 'sway') turn(Math.sin(w) * 0.1);
      else if (q.a === 'sword') turn(hit ? -0.7 + Math.sin(t * 12) * 0.5 : Math.sin(w * 0.8) * 0.06);
      else if (q.a === 'shield') g.translate((f.shfl || 0) * 40, Math.sin(w * 2) * 2);
      if (id === 'umbs' && f.shfl > 0 && im.w) g.drawImage(im.w, bx, by, bw, bh); else g.drawImage(src, bx, by, bw, bh); g.restore();
    };
    parts.forEach((q, i) => draw(q, i, k)); if (k === 'umb' && f.sh > 0) FO.layers('umbs').forEach((q, i) => draw(q, i, 'umbs'));
    if (f.slow > 0 || f.stun > 0 && f.ice) for (const [x, h, s] of [[-37, 24, -0.25], [-12, 17, 0.1], [14, 20, -0.05], [38, 26, 0.28]]) { g.save(); g.translate(50 + x, 97); g.rotate(s); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-6, -h * 0.7); g.lineTo(0, -h); g.lineTo(7, -h * 0.65); g.lineTo(10, 0); g.closePath(); fill(g, '#BDEFFF', 2.8, INKS.ice); g.restore(); }
    g.restore();
  }
  // the same enemy as a still picture for cards and lists
  const foeSvg = k => FO.svg(k === 'mini' ? 'twin' : k === 'umb' ? 'umb+umbs' : k, false, k === 'boss' ? '-52 -36 180 142' : k === 'kite' ? '-26 -48 152 180' : k === 'umb' ? '-44 -16 172 132' : '-30 -20 160 124');

  /* ---------- the ninjas: the site's own animals, each holding the thing it uses ---------- */
  const INKS = { wood: '#6B3F1A', steel: '#46556B', ice: '#24708F', chi: '#0E7C72', red: '#8E2217', gold: '#8A5200', bomb: '#1D2236' };
  const line = (g, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; };
  const fill = (g, col, w = 2.6, ink = K) => { g.fillStyle = col; g.fill(); if (w) { line(g, ink, w); g.stroke(); } };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  function spark(g, x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, an = i * Math.PI / 5; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } g.closePath(); fill(g, '#FFD65C', 2.2, INKS.gold); g.restore(); }
  function star(g, x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.4 : r, an = i * Math.PI / 4; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } g.closePath(); fill(g, '#E4EBF3', 2.8, INKS.steel); circ(g, 0, 0, r * 0.2); g.fillStyle = INKS.steel; g.fill(); g.restore(); }
  function shard(g, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(15, 0); g.lineTo(-3, -8); g.lineTo(-14, 0); g.lineTo(-3, 8); g.closePath(); fill(g, '#BDEFFF', 2.8, INKS.ice); g.beginPath(); g.moveTo(9, 0); g.lineTo(-3, -4); g.lineTo(-9, 0); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); }
  function arrow(g, x, y) { line(g, INKS.wood, 6.4); g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 8, y); g.stroke(); line(g, '#C98B4E', 2.6); g.stroke(); g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 6, y - 7); g.lineTo(x + 6, y + 7); g.closePath(); fill(g, '#E4EBF3', 2.4, INKS.steel); g.beginPath(); g.moveTo(x - 28, y - 7); g.lineTo(x - 14, y); g.lineTo(x - 28, y + 7); g.closePath(); fill(g, '#F2604E', 2.4, INKS.red); }
  function bomb(g, x, y, r, t) { circ(g, x, y, r); fill(g, '#565D80', 3, INKS.bomb); circ(g, x - r * 0.35, y - r * 0.35, r * 0.24); g.fillStyle = '#8E97B8'; g.fill(); line(g, INKS.wood, 5.4); g.beginPath(); g.moveTo(x + r * 0.5, y - r * 0.9); g.quadraticCurveTo(x + r * 0.9, y - r * 1.5, x + r * 0.5, y - r * 1.8); g.stroke(); line(g, '#C98B4E', 2.4); g.stroke(); spark(g, x + r * 0.5, y - r * 1.9, 8 + Math.sin(t * 30) * 2, t * 8); }
  function ninja(g, u, t) {
    const k = u.k, atk = u.at > 0, lv = u.lv || 1, im = head(NIN[k].b), ph = (u.id || 0) * 1.7;
    g.fillStyle = 'rgba(43,42,58,.18)'; g.beginPath(); g.ellipse(0, 0, 27, 6.5, 0, 0, TAU); g.fill();
    const br = Math.sin(t * 3 + ph) * 0.02; g.save(); if (u.pop > 0) { const s = 1 + Math.sin(u.pop * 12) * u.pop * 0.6; g.scale(s, 2 - s); }
    if (k === 'boro' && atk) { const s = 1 + Math.abs(Math.sin(t * 18)) * 0.12; g.scale(s, s); }
    g.save(); g.translate(atk && ['ren', 'yuki', 'sora'].includes(k) ? 6 : 0, 0); g.scale(1 - br, 1 + br); const src = u.fl > 0 ? im.w : im.c;
    if (k === 'moku') { const r = 32 + Math.sin(t * 2.4) * 3 + (atk ? 14 : 0); g.globalAlpha = 0.28; circ(g, 0, -34, r); g.fillStyle = '#5EEAD4'; g.fill(); g.globalAlpha = 1; }
    if (src) g.drawImage(src, -41, -74, 82, 80.6); g.restore();
    if (k === 'moku') { const y = -84 + Math.sin(t * 3 + ph) * 3; circ(g, 0, y, atk ? 14 : 10); fill(g, '#5EEAD4', 2.8, INKS.chi); circ(g, -3, y - 3, 3); g.fillStyle = '#fff'; g.fill(); }
    if (k === 'ren' && !(atk && u.at > 0.08)) star(g, 33, -20, 15, t * 2.2);
    if (k === 'kame') { const x = 35, y = -20, s = u.fl > 0 ? 1.1 : 1; circ(g, x, y, 21 * s); fill(g, '#C98B4E', 3, INKS.wood); circ(g, x, y, 13 * s); fill(g, '#FFD65C', 2.6, INKS.wood); circ(g, x, y, 4.4); fill(g, '#C98B4E', 2.2, INKS.wood); if (u.hp < u.mx * 0.55) { line(g, INKS.wood, 2.8); g.beginPath(); g.moveTo(x + 8, y - 18); g.lineTo(x + 1, y - 8); g.lineTo(x + 8, y - 1); g.stroke(); } if (u.hp < u.mx * 0.28) { g.beginPath(); g.moveTo(x - 13, y + 11); g.lineTo(x - 4, y + 5); g.lineTo(x - 8, y - 5); g.stroke(); } }
    if (k === 'boro') bomb(g, 34, -16, 15, t);
    if (k === 'yuki') { line(g, INKS.wood, 7.4); g.beginPath(); g.moveTo(33, 0); g.lineTo(33, -34); g.stroke(); line(g, '#C98B4E', 3); g.stroke(); g.save(); g.translate(33, -46); g.rotate(-Math.PI / 2); shard(g, 0, 0, atk ? 1.35 : 1.1); g.restore(); }
    if (k === 'sora') { g.save(); g.translate(13, 3); line(g, INKS.wood, 7.4); g.beginPath(); g.arc(18, -28, 26, -1.15, 1.15); g.stroke(); line(g, '#C98B4E', 3.4); g.stroke(); const px = atk ? 28 : 16; line(g, INKS.steel, 1.8); g.beginPath(); g.moveTo(18 + Math.cos(1.15) * 26, -28 - Math.sin(1.15) * 26); g.lineTo(px, -28); g.lineTo(18 + Math.cos(1.15) * 26, -28 + Math.sin(1.15) * 26); g.stroke(); if (!atk) arrow(g, 30, -28);  g.restore(); }
    for (let i = 1; i < lv; i++) { const x = (i - lv / 2) * 17; g.save(); g.translate(x, 4); g.beginPath(); for (let j = 0; j < 10; j++) { const q = j % 2 ? 3.6 : 8, a = -Math.PI / 2 + j * Math.PI / 5; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); fill(g, '#FFD65C', 2.4, INKS.gold); g.restore(); }
    g.restore();
  }
  const NIN = { ren: { b: 'ninjacat' }, moku: { b: 'ninjapanda' }, kame: { b: 'ninjafrog' }, yuki: { b: 'ninjafox' }, sora: { b: 'ninjamonkey' }, boro: { b: 'ninjawolf' } };
  QI.NA = { INKS, spark, foe, foeSvg, ninja, star, shard, arrow, circ, fill, line, NIN, waiting, warm: () => { Object.values(NIN).forEach(n => head(n.b)); ALL.forEach(k => FO.layers(k).forEach((q, i) => pic(k + i, wrap(k === 'umbs' ? 'umb' : k, q.s)))); } };
  QI.NinjaPic = function NinjaPic({ k, className, lv = 1 }) {
    const ref = React.useRef(null);
    React.useEffect(() => { const draw = () => { const c = ref.current; if (!c) return; c.width = 220; c.height = 220; const g = c.getContext('2d'); g.scale(2.05, 2.05); g.translate(46, 99); ninja(g, { k, lv, at: 0, hp: 1, mx: 1 }, 0.35); }; draw(); waiting.push(draw); return () => { const i = waiting.indexOf(draw); if (i >= 0) waiting.splice(i, 1); }; }, [k, lv]);
    return html`<canvas ref=${ref} className=${className} aria-hidden="true"></canvas>`;
  };
  QI.FoePic = ({ k, className }) => html`<${QI.Svg} svg=${foeSvg(k)} className=${className} />`;
})();
