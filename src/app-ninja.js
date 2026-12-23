/* Class Island: Ninja Defense. A lane-defense game mode. Right answers earn chi; chi posts ninjas
   that stop a wind-up army before it snuffs the three temple lanterns. */
(function () {
  const { useState, useEffect, useRef } = React;
  const { html, cx } = QI;

  const W = 720, H = 420, X0 = 84, Y0 = 82, CW = 70, RH = 66, COLS = 9, ROWS = 5, INK = '#2B2A3A';
  const cxOf = c => X0 + c * CW + CW / 2, fyOf = r => Y0 + r * RH + RH - 9;
  const R = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  /* ---------- the ninjas ---------- */
  const N = {
    moku: { b: 'ninjapanda', n: 'Moku', cost: 50, cd: 6, hp: 160, c: '#FF9F43', dk: '#D9771C', band: '#18808A', tip: 'Meditates. Every right answer gives you 20 more chi.' },
    ren: { b: 'ninjacat', n: 'Ren', cost: 100, cd: 4, hp: 220, c: '#4D96FF', dk: '#2F6FD1', band: '#FF6B6B', tip: 'Throws shuriken down the lane.' },
    kame: { b: 'ninjafrog', n: 'Kame', cost: 75, cd: 14, hp: 1700, c: '#2ECC71', dk: '#1E9E56', band: '#FFD166', tip: 'Big shield. Holds bots in place.' },
    boro: { b: 'ninjawolf', n: 'Boro', cost: 150, cd: 18, hp: 400, c: '#8395A7', dk: '#5E6F82', band: '#FF9F43', tip: 'Blows up everything nearby, then is gone.' },
    yuki: { b: 'ninjafox', n: 'Yuki', cost: 150, cd: 7, hp: 220, c: '#9BE4FF', dk: '#5BBCE4', band: '#4D96FF', tip: 'Ice darts slow bots to half speed.' },
    sora: { b: 'ninjamonkey', n: 'Sora', cost: 150, cd: 7, hp: 220, c: '#00C2CB', dk: '#00959C', band: '#FFD166', tip: 'Arrows fly through bots and hit kites.' }
  };
  const NK = Object.keys(N);

  /* ---------- the wind-up army ---------- */
  const F = {
    t: { n: 'Tinbot', hp: 150, v: 15, dps: 42, g: 8 },
    b: { n: 'Barrel roller', hp: 120, v: 42, dps: 0, g: 8 },
    s: { n: 'Screen guard', hp: 190, sh: 300, v: 13, dps: 46, g: 14 },
    y: { n: 'Kite scout', hp: 70, v: 18, dps: 0, g: 12, fly: 1 },
    k: { n: 'War kettle', hp: 950, v: 9.5, dps: 120, g: 30 },
    B: { n: 'Iron Regent', hp: 4200, v: 4, dps: 400, g: 0, boss: 1 }
  };
  const WAVES = [[22, 't'], [16, 't t'], [18, 't b t'], [18, 't y t s'], [20, 'b t s t k'], [22, 't t y b s k t'], [26, 'B t b y s t k t']];
  const half = f => F[f.k].boss ? 52 : f.k === 'k' ? 26 : 18;
  const inRow = (f, r) => F[f.k].boss ? Math.abs(f.r - r) <= 1 : f.r === r;
  const LANT = [Y0 + RH * 0.6, Y0 + RH * 2.5, Y0 + RH * 4.4];

  QI.ninjaState = () => ({ chi: 200, lan: 3, gong: 0, t: 0, u: [], f: [], s: [], w: [], q: [], rk: [], wave: 0, next: WAVES[0][0], cds: {}, wt: 7, id: 1, kills: 0, drip: 0,
    fx: [], pops: [], bolts: [], banner: null, sel: null, pk: null, cur: null, hov: null, started: false, paused: false, shake: 0, ring: 0, note: '', noteT: 0, lost: [] });
  QI.ninjaWaves = WAVES.length;
  // right answers are what pay for ninjas. Each Moku on the grass adds 20 to every one, up to four of them.
  QI.ninjaGain = (nd, v) => { const m = nd.u.filter(u => u.k === 'moku'); m.forEach(u => { u.at = 0.6; }); v += 20 * Math.min(4, m.length); nd.chi += v; nd.pops.push({ x: 150, y: 28, s: '+' + v, l: 1.2, c: '#00C2CB', hud: 1, id: Math.random() }); return v; };

  /* ---------- canvas helpers ---------- */
  /* flat style, same rules as the character roster: no outlines, one darker tone shown as a crescent on the right.
     ell/rr remember the shape they drew so paint() can redraw a lighter copy shifted left and up, clipped to it. */
  const mul = (c, k) => { if (c[0] !== '#' || c.length !== 7) return null; const n = parseInt(c.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); };
  const darker = c => mul(c, 0.87), inkOf = c => mul(c, 0.52);
  const track = g => { if (g.__qiw) return; g.__qiw = 1; const bp = g.beginPath.bind(g); g.beginPath = () => { g.__shape = null; bp(); }; };
  const ell = (g, x, y, rx, ry) => { track(g); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.__shape = ['e', x, y, rx, ry]; };
  const rr = (g, x, y, w, h, r) => { track(g); g.beginPath(); g.roundRect(x, y, w, h, r); g.__shape = ['r', x, y, w, h, r]; };
  // the animals' house style on canvas: flat fill, darker lower edge, outline in a darker shade of the fill
  const paint = (g, fill, lw = 3) => {
    const sh = g.__shape, ol = lw ? inkOf(fill) : null, line = () => { if (ol) { g.strokeStyle = ol; g.lineWidth = Math.min(2.4, lw * 0.8); g.lineJoin = 'round'; g.stroke(); } };
    if (!sh || !ol || Math.min(sh[3], sh[4]) < 5) { g.fillStyle = fill; g.fill(); line(); return; }
    const [t, x, y, a, b, r] = sh, d = Math.max(1.5, Math.min(7, (t === 'e' ? b * 2 : b) * 0.1));
    const shape = dy => { g.beginPath(); if (t === 'e') g.ellipse(x, y + dy, a, b, 0, 0, TAU); else g.roundRect(x, y + dy, a, b, r); };
    g.fillStyle = darker(fill); g.fill(); g.save(); g.clip(); shape(-d); g.fillStyle = fill; g.fill(); g.restore(); shape(0); line(); g.__shape = null;
  };
  function star4(g, x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.36 : r, an = i * Math.PI / 4; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } g.closePath(); g.fillStyle = '#DDE3EA'; g.fill(); g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 2; i++) { const q = i % 2 ? r * 0.36 : r, an = i * Math.PI / 4; g.lineTo(Math.cos(an) * q, Math.sin(an) * q); } g.closePath(); g.fillStyle = '#AEB7C4'; g.fill(); ell(g, 0, 0, r * 0.22, r * 0.22); g.fillStyle = '#5E6F82'; g.fill(); g.restore(); }

  /* each ninja is one of the site's own animals: its head is drawn once at a large size, then reused */
  const heads = {}, waiting = [];
  function headOf(id) {
    if (id in heads) return heads[id];
    heads[id] = null;
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 216; c.getContext('2d').drawImage(im, 0, 0, 216, 216); heads[id] = c; waiting.forEach(f => f()); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(QI.A.blook(id, false, 1).replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -10 112 112" width="216" height="216">'));
    return null;
  }
  function drawNinja(g, k, t, atk, flash) {
    const n = N[k];
    g.fillStyle = 'rgba(45,48,71,.18)'; ell(g, 0, 0, 20, 5); g.fill();
    const b = k === 'moku' ? Math.sin(t * 2) * 1.2 : -Math.abs(Math.sin(t * 4)) * 2;
    g.save(); g.translate(0, b);
    if (k === 'boro' && atk) g.translate(Math.sin(t * 60) * 1.5, 0);
    if (k === 'sora') { g.strokeStyle = '#A0704A'; g.lineWidth = 5; g.beginPath(); g.moveTo(-14, -44); g.lineTo(-20, -16); g.stroke(); g.fillStyle = '#FF6B6B'; g.fillRect(-17, -50, 3, 7); }
    const im = headOf(n.b); if (im) g.drawImage(im, -27, -52, 54, 54);
    if (k === 'moku') { const y = -64 + Math.sin(t * 3) * 2, rr0 = atk ? 9 : 6.5; g.fillStyle = 'rgba(0,194,203,.22)'; ell(g, 0, y, rr0 + 6, rr0 + 6); g.fill(); ell(g, 0, y, rr0, rr0); paint(g, '#5EEAD4', 2.5); }
    if (k === 'ren') star4(g, 21, -20, atk ? 0 : 9, t * (atk ? 20 : 1.5));
    if (k === 'kame') { ell(g, 16, -23, 15, 17); paint(g, '#D9893F'); ell(g, 16, -23, 9, 10.5); paint(g, '#FFD166', 2); g.fillStyle = '#D9893F'; ell(g, 16, -23, 3.5, 3.5); g.fill(); }
    if (k === 'boro') { ell(g, 18, -15, 11, 11); paint(g, '#3B3F58'); g.strokeStyle = '#A0704A'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(21, -25); g.quadraticCurveTo(26, -31, 24, -35); g.stroke(); g.fillStyle = (t * 10 | 0) % 2 ? '#FFD166' : '#FF6B6B'; ell(g, 24, -36, 3.5, 3.5); g.fill(); }
    if (k === 'yuki') { const x = atk ? 26 : 22; g.beginPath(); g.moveTo(x, -36); g.lineTo(x + 6, -26); g.lineTo(x, -14); g.lineTo(x - 6, -26); g.closePath(); paint(g, '#DFF8FF', 2.2); g.fillStyle = '#9BE4FF'; g.fillRect(x - 1, -32, 2, 14); }
    if (k === 'sora') { g.strokeStyle = '#A0704A'; g.lineWidth = 3.5; g.beginPath(); g.arc(12, -24, 17, -1.15, 1.15); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; const px = atk ? 19 : 12; g.beginPath(); g.moveTo(12 + Math.cos(-1.15) * 17, -24 + Math.sin(-1.15) * 17); g.lineTo(px, -24); g.lineTo(12 + Math.cos(1.15) * 17, -24 + Math.sin(1.15) * 17); g.stroke(); if (!atk) { g.strokeStyle = '#F2C46D'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, -24); g.lineTo(px + 20, -24); g.stroke(); } }
    if (flash) { g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 0, -23, 24, 21); g.fill(); }
    g.restore();
  }

  function legs(g, w, col = '#586079', a = -11, b = 4) { const s = Math.sin(w) * 3; rr(g, a + s, -13, 7, 13, 3); paint(g, col, 2.5); rr(g, b - s, -13, 7, 13, 3); paint(g, col, 2.5); }
  function windKey(g, x, y, w, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, 0, -2.5, 7, 5, 2); paint(g, '#E8B44A', 2); const q = Math.cos(w * 1.6); g.save(); g.translate(9, 0); g.scale(Math.max(0.15, Math.abs(q)), 1); ell(g, 0, -6, 3.5, 5); paint(g, '#FFD166', 2); ell(g, 0, 6, 3.5, 5); paint(g, '#FFD166', 2); g.restore(); g.restore(); }
  function bot(g, w, body, dk, atk) {
    g.fillStyle = 'rgba(45,48,71,.18)'; ell(g, 0, 0, 18, 5); g.fill();
    legs(g, w);
    windKey(g, 15, -27, w);
    rr(g, -16, -41, 32, 30, 9); paint(g, body);
    ell(g, 0, -26, 6.5, 6.5); paint(g, dk, 2); g.fillStyle = '#FFE29A'; ell(g, 0, -26, 2, 2); g.fill();
    const ar = atk ? -0.7 : Math.sin(w) * 0.2; g.save(); g.translate(-14, -33); g.rotate(ar); rr(g, -11, -3, 12, 7, 3.5); paint(g, '#C8D0DB', 2.5); g.restore();
    g.strokeStyle = '#8A93A6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(1, -60); g.lineTo(1, -67); g.stroke(); ell(g, 1, -68, 3.5, 3.5); paint(g, '#FF6B6B', 2);
    rr(g, -14, -61, 29, 22, 8); paint(g, '#C8D0DB');
    rr(g, -13, -55, 18, 9, 4.5); g.fillStyle = INK; g.fill();
    g.fillStyle = '#FF6B6B'; ell(g, -8.5, -50.5, 2.6, 2.6); g.fill(); ell(g, -1.5, -50.5, 2.6, 2.6); g.fill();
  }
  function drawFoe(g, f, t) {
    const k = f.k, w = f.w, atk = f.at > 0;
    if (k === 't') bot(g, w, '#F7B731', '#D1901A', atk);
    else if (k === 's') { bot(g, w, '#8395A7', '#5E6F82', atk); if (f.sh > 0) { g.save(); g.translate(-27, 0); rr(g, -7, -60, 14, 56, 4); paint(g, '#FF6B6B'); g.fillStyle = '#FFF1D6'; rr(g, -4, -56, 8, 22, 2); g.fill(); rr(g, -4, -30, 8, 22, 2); g.fill(); g.fillStyle = '#2ECC71'; ell(g, 0, -45, 2.4, 2.4); g.fill(); g.restore(); } }
    else if (k === 'b') {
      g.fillStyle = 'rgba(45,48,71,.18)'; ell(g, 0, 0, 18, 5); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (const y of [-26, -16, -8]) { g.beginPath(); g.moveTo(22 + (y % 3), y); g.lineTo(34, y); g.stroke(); }
      g.save(); g.translate(0, -18); g.rotate(-w); ell(g, 0, 0, 18, 18); paint(g, '#B5793F'); g.fillStyle = '#8A5A2B'; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.fillRect(-2, -17, 4, 34); g.restore(); } ell(g, 0, 0, 7, 7); paint(g, '#E8B44A', 2); g.restore();
      g.fillStyle = '#fff'; ell(g, -8, -22, 4.5, 4.5); g.fill(); ell(g, 3, -22, 4.5, 4.5); g.fill(); g.fillStyle = '#E04E4E'; ell(g, -9, -22, 2.4, 2.4); g.fill(); ell(g, 2, -22, 2.4, 2.4); g.fill();
      g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-13, -29); g.lineTo(-4, -26); g.moveTo(8, -29); g.lineTo(-1, -26); g.stroke();
    } else if (k === 'y') {
      g.fillStyle = 'rgba(45,48,71,.14)'; ell(g, 0, 0, 14, 4); g.fill();
      const fy = -22 + Math.sin(w * 0.8) * 3; g.save(); g.translate(0, fy);
      g.strokeStyle = '#8A93A6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -38); g.lineTo(-3, -48); g.stroke();
      g.strokeStyle = '#FF6B6B'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(14, -44 + Math.sin(t * 6) * 3, 22, -52); g.stroke();
      g.beginPath(); g.moveTo(-3, -82); g.lineTo(13, -64); g.lineTo(-3, -46); g.lineTo(-19, -64); g.closePath(); paint(g, '#FF6B6B'); g.strokeStyle = '#FFF1D6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-3, -80); g.lineTo(-3, -48); g.moveTo(-17, -64); g.lineTo(11, -64); g.stroke();
      rr(g, -11, -40, 22, 20, 7); paint(g, '#C8D0DB'); rr(g, -10, -35, 14, 7, 3.5); g.fillStyle = INK; g.fill(); g.fillStyle = '#FF6B6B'; ell(g, -6, -31.5, 2, 2); g.fill(); ell(g, 0, -31.5, 2, 2); g.fill();
      g.restore();
    } else if (k === 'k') {
      g.fillStyle = 'rgba(45,48,71,.2)'; ell(g, 0, 0, 30, 6); g.fill();
      legs(g, w, '#3B3F58', -18, 10);
      g.strokeStyle = '#6E6480'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -36); g.lineTo(-40, -52); g.stroke();
      g.strokeStyle = '#E8B44A'; g.lineWidth = 4.5; g.beginPath(); g.arc(26, -34, 10, -1.3, 1.3); g.stroke();
      ell(g, 0, -32, 30, 25); paint(g, '#4B4358');
      ell(g, 0, -55, 18, 6); paint(g, '#6E6480'); ell(g, 0, -62, 5, 5); paint(g, '#E8B44A', 2);
      for (const ex of [-11, 7]) { g.fillStyle = 'rgba(255,159,67,.35)'; ell(g, ex, -34, 8, 8); g.fill(); g.fillStyle = '#FF9F43'; ell(g, ex, -34, 5, 5); g.fill(); g.fillStyle = '#FFE29A'; ell(g, ex - 1, -35, 2, 2); g.fill(); }
      rr(g, -12, -24, 22, 4, 2); g.fillStyle = INK; g.fill();
    } else if (k === 'B') {
      g.fillStyle = 'rgba(45,48,71,.22)'; ell(g, 0, 0, 58, 9); g.fill();
      const s = Math.sin(w) * 4; rr(g, -40 + s, -34, 24, 34, 8); paint(g, '#586079'); rr(g, 14 - s, -34, 24, 34, 8); paint(g, '#586079');
      windKey(g, 52, -95, w, 2.2);
      rr(g, -56, -132, 112, 102, 26); paint(g, '#E04E4E');
      g.save(); g.translate(0, -84); g.rotate(t * 1.5); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); rr(g, -4, -27, 8, 9, 2); paint(g, '#E8B44A', 2); g.restore(); } ell(g, 0, 0, 21, 21); paint(g, '#FFD166'); ell(g, 0, 0, 7, 7); paint(g, '#E04E4E', 2); g.restore();
      const ar = f.at > 0 ? -0.9 : Math.sin(w) * 0.15; g.save(); g.translate(-56, -112); g.rotate(ar); rr(g, -30, -9, 34, 18, 9); paint(g, '#8395A7'); ell(g, -32, 0, 11, 11); paint(g, '#3B3F58'); g.restore();
      ell(g, -56, -116, 16, 16); paint(g, '#E8B44A'); ell(g, 56, -116, 16, 16); paint(g, '#E8B44A');
      rr(g, -38, -186, 76, 56, 18); paint(g, '#4B4358');
      rr(g, -34, -170, 50, 18, 9); g.fillStyle = INK; g.fill(); for (const ex of [-24, -4]) { g.fillStyle = 'rgba(255,107,107,.4)'; ell(g, ex, -161, 8, 7); g.fill(); g.fillStyle = '#FF6B6B'; ell(g, ex, -161, 5, 5); g.fill(); g.fillStyle = '#FFE0E0'; ell(g, ex - 1.5, -162.5, 1.6, 1.6); g.fill(); }
      rr(g, -26, -146, 40, 7, 3.5); g.fillStyle = '#FFF1D6'; g.fill(); g.strokeStyle = '#4B4358'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(-26 + i * 8, -146); g.lineTo(-26 + i * 8, -139); g.stroke(); }
      g.beginPath(); g.moveTo(-34, -186); g.lineTo(-30, -206); g.lineTo(-17, -192); g.lineTo(0, -212); g.lineTo(17, -192); g.lineTo(30, -206); g.lineTo(34, -186); g.closePath(); paint(g, '#FFD166'); for (const x of [-30, 0, 30]) { g.fillStyle = '#FF6B6B'; ell(g, x, x ? -205 : -211, 3.5, 3.5); g.fill(); }
    }
    if (f.slow > 0) { g.fillStyle = 'rgba(155,228,255,.35)'; ell(g, 0, k === 'B' ? -100 : -30, k === 'B' ? 64 : 24, k === 'B' ? 100 : 32); g.fill(); }
    if (f.fl > 0) { g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, 0, k === 'B' ? -100 : -30, k === 'B' ? 60 : 20, k === 'B' ? 96 : 28); g.fill(); }
  }
  function lantern(g, x, y, on, t, i) {
    g.strokeStyle = '#6B5A7A'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 28); g.lineTo(x, y - 17); g.stroke();
    if (on) { const a = 0.22 + 0.06 * Math.sin(t * 5 + i * 2), gr = g.createRadialGradient(x, y, 4, x, y, 34); gr.addColorStop(0, `rgba(255,209,102,${a * 2})`); gr.addColorStop(1, 'rgba(255,209,102,0)'); g.fillStyle = gr; ell(g, x, y, 34, 34); g.fill(); }
    const sw = on ? Math.sin(t * 1.6 + i) * 0.05 : 0; g.save(); g.translate(x, y - 17); g.rotate(sw); g.translate(-x, -y + 17);
    ell(g, x, y, 14, 16); paint(g, on ? '#FF6B6B' : '#9AA0B4', 2.5);
    g.strokeStyle = on ? '#E04E4E' : '#7C8298'; g.lineWidth = 1.5; for (const dx of [-6, 0, 6]) { g.beginPath(); g.ellipse(x, y, Math.abs(dx) + 1, 15, 0, 0, TAU); g.stroke(); }
    if (on) { g.fillStyle = '#FFE29A'; ell(g, x, y + 1, 5, 7); g.fill(); }
    rr(g, x - 8, y - 18, 16, 5, 2); paint(g, '#3D4260', 0); rr(g, x - 8, y + 13, 16, 5, 2); paint(g, '#3D4260', 0);
    g.strokeStyle = on ? '#FF6B6B' : '#9AA0B4'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 18); g.lineTo(x, y + 25); g.stroke();
    g.restore();
  }
  function drawBg(g) {
    g.fillStyle = '#FFD65C'; g.fillRect(0, 0, W, Y0 + 6);
    ell(g, 560, 40, 23, 23); paint(g, '#FFF1B8');
    g.fillStyle = '#FFFFFF'; for (const [x, y, s] of [[250, 22, 1], [660, 18, 0.8], [140, 40, 0.7]]) { ell(g, x, y, 22 * s, 8 * s); g.fill(); ell(g, x - 12 * s, y + 2, 12 * s, 7 * s); g.fill(); ell(g, x + 12 * s, y - 3, 14 * s, 9 * s); g.fill(); }
    const hills = (col, base, amp, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, Y0 + 6); for (let x = 0; x <= W; x += 8) g.lineTo(x, base - amp * (Math.sin(x * 0.012 + ph) + 0.5 * Math.sin(x * 0.031 + ph * 2))); g.lineTo(W, Y0 + 6); g.closePath(); g.fill(); };
    hills('#2C9FA9', Y0 - 24, 9, 1);
    g.fillStyle = '#0F5F69'; const px = 420; for (let i = 0; i < 4; i++) { const w = 46 - i * 9, y = Y0 - 16 - i * 14; g.fillRect(px - w / 2 + 6, y - 8, w - 12, 9); g.beginPath(); g.moveTo(px - w / 2 - 5, y - 6); g.quadraticCurveTo(px, y - 16, px + w / 2 + 5, y - 6); g.lineTo(px + w / 2 - 3, y - 11); g.lineTo(px - w / 2 + 3, y - 11); g.closePath(); g.fill(); } g.fillRect(px - 1.5, Y0 - 82, 3, 12);
    hills('#18808A', Y0 - 8, 6, 4);
    for (let k = 0; k < 16; k++) { const x = 96 + k * 41 + (k * 13) % 17; if (x > 380 && x < 460) continue; const h = 30 + (k * 7) % 30; g.fillStyle = k % 2 ? '#3BAF4C' : '#4CC464'; rr(g, x, Y0 - h, 6, h + 4, 2); g.fill(); g.fillStyle = '#2E9E48'; for (let y = Y0 - h + 8; y < Y0; y += 11) g.fillRect(x, y, 6, 2); g.fillStyle = '#6EDC6E'; g.beginPath(); g.ellipse(x + 10, Y0 - h + 6, 9, 3, -0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x - 4, Y0 - h + 12, 8, 2.6, 0.5, 0, TAU); g.fill(); }
    rr(g, X0 - 9, Y0 - 7, W - X0 + 3, ROWS * RH + 14, 18); paint(g, '#C98B4E');
    g.save(); rr(g, X0 - 2, Y0, W - X0 - 10, ROWS * RH, 12); g.clip();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { g.fillStyle = (r + c) % 2 ? '#93CF6C' : '#86C560'; g.fillRect(X0 + c * CW - 2, Y0 + r * RH, CW + 2, RH); }
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = '#6BA94B'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = X0 + rnd() * (W - X0 - 16), y = Y0 + 8 + rnd() * (ROWS * RH - 14); g.beginPath(); g.moveTo(x - 3, y - 4); g.lineTo(x, y); g.lineTo(x + 3, y - 5); g.stroke(); }
    for (let i = 0; i < 12; i++) { const x = X0 + 10 + rnd() * (W - X0 - 36), y = Y0 + 10 + rnd() * (ROWS * RH - 20); g.fillStyle = ['#FFFFFF', '#FFD166', '#9ADCE0'][i % 3]; for (let p = 0; p < 4; p++) { ell(g, x + Math.cos(p * 1.57) * 2.6, y + Math.sin(p * 1.57) * 2.6, 2.2, 2.2); g.fill(); } g.fillStyle = '#FF9F43'; ell(g, x, y, 1.6, 1.6); g.fill(); }
    g.restore();
    rr(g, 8, Y0 - 24, X0 - 26, ROWS * RH + 36, 14); paint(g, '#18808A');
    g.fillStyle = '#0F5F69'; for (let x = 18; x < X0 - 20; x += 12) g.fillRect(x, Y0 - 20, 3, ROWS * RH + 26);
    rr(g, 0, Y0 - 38, X0 - 8, 18, 9); paint(g, '#FFD65C'); rr(g, 4, Y0 - 34, X0 - 16, 6, 3); g.fillStyle = '#E9AE36'; g.fill();
    rr(g, 2, H - 16, X0 - 12, 12, 6); paint(g, '#C98B4E', 2.5);
  }

  /* ---------- ninja music: bamboo flute, koto and taiko over a chip arpeggio ---------- */
  const NM = (() => {
    let ac = null, out = null, dly = null, NB = null, timer = 0, n = 0, nt = 0, boss = false; const cache = {};
    const SC = [0, 2, 3, 7, 8], RT = 62;
    const mid = d => RT + 12 * Math.floor(d / 5) + SC[((d % 5) + 5) % 5], hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const grid = p => { const o = []; let i = 0; for (const [d, l] of p) { o[i] = [d, l]; i += l; } return o; };
    const GA = grid([[5, 4], [6, 2], [7, 2], [8, 6], [7, 2], [6, 4], [5, 4], [7, 8], [3, 4], [4, 4], [5, 4], [6, 4], [5, 16]]);
    const GB = grid([[8, 4], [9, 2], [8, 2], [7, 4], [6, 4], [7, 6], [6, 2], [5, 8], [4, 4], [5, 4], [6, 4], [8, 4], [7, 16]]);
    const GC = grid([[10, 2], [9, 2], [8, 4], [7, 2], [8, 2], [10, 8], [12, 4], [10, 4], [9, 4], [8, 4], [7, 6], [8, 2], [5, 16]]);
    const KOTO = [0, null, 2, 4, null, 2, 5, 4, 0, null, 2, 4, 7, 5, 4, 2], ROOT = [0, 0, 3, 4], TAI = 'D..kD.D.D..kD.kk', TAI2 = 'D.kkD.k.DDk.D.kk';
    function setup(a) { ac = a; out = ac.createGain(); out.gain.value = 0.0001; const comp = ac.createDynamicsCompressor(); out.connect(comp).connect(ac.destination); dly = ac.createDelay(); dly.delayTime.value = 0.33; const fb = ac.createGain(); fb.gain.value = 0.3; const wet = ac.createGain(); wet.gain.value = 0.32; dly.connect(fb).connect(dly); dly.connect(wet).connect(out); }
    function env(t, v, a, hold, rel, dest) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + rel); g.connect(dest || out); return g; }
    function noise(t, v, d, fq, type) { if (!NB) { NB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = env(t, v, 0.002, 0.004, d); s.buffer = NB; f.type = type || 'highpass'; f.frequency.value = fq; s.connect(f).connect(g); s.start(t, Math.random() * 0.5, d + 0.1); }
    function flute(m, t, d) {
      const f = hz(m), g = env(t, 0.1, 0.05, d * 0.82, 0.16); g.connect(dly); const end = t + d + 0.3;
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(d > 0.35 ? f * 0.014 : f * 0.004, t + Math.min(d, 0.5)); lfo.connect(lg); lfo.start(t); lfo.stop(end);
      for (const [k, a, ty] of [[1, 0.9, 'sine'], [1, 0.2, 'triangle'], [2, 0.16, 'sine'], [3, 0.05, 'sine']]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = ty; q.gain.value = a; o.frequency.setValueAtTime(f * k * 0.95, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.06); lg.connect(o.frequency); o.connect(q).connect(g); o.start(t); o.stop(end); }
      noise(t, 0.03, 0.12, Math.min(6000, f * 2), 'bandpass');
    }
    function koto(m, t, v) {
      let b = cache[m];
      if (!b) { const r = ac.sampleRate, len = Math.floor(r * 1.2), p = Math.max(2, Math.round(r / hz(m))); b = cache[m] = ac.createBuffer(1, len, r); const d = b.getChannelData(0); for (let i = 0; i < p; i++) d[i] = (Math.random() * 2 - 1) * (i < p * 0.3 ? 1 : 0.6); for (let i = p; i < len; i++) d[i] = 0.996 * 0.5 * (d[i - p] + (i - p - 1 >= 0 ? d[i - p - 1] : 0)); let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < len; i++) d[i] = d[i] / pk * Math.min(1, (len - i) / (r * 0.08)); }
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(out); const w = ac.createGain(); w.gain.value = 0.4; g.connect(w).connect(dly); s.start(t);
    }
    function osc(type, m, t, d, v, a = 0.004) { const o = ac.createOscillator(), g = env(t, v, a, d * 0.6, 0.08); o.type = type; o.frequency.value = hz(m); o.connect(g); o.start(t); o.stop(t + d + 0.12); }
    function don(t, v, f = 150) { const o = ac.createOscillator(), g = env(t, v, 0.002, 0.03, 0.38); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.38, t + 0.18); o.connect(g); o.start(t); o.stop(t + 0.5); noise(t, v * 0.25, 0.05, 900, 'lowpass'); }
    function ka(t, v) { const o = ac.createOscillator(), g = env(t, v, 0.001, 0.004, 0.05); o.type = 'square'; o.frequency.setValueAtTime(1150, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.05); o.connect(g); o.start(t); o.stop(t + 0.1); noise(t, v * 0.6, 0.03, 3000); }
    function beat(i0, t, sp) {
      const i = i0 % 16, bar = (i0 >> 4) % 4, sec = (i0 >> 6) % 6, hot = boss || sec === 2 || sec === 3 || sec === 5, root = ROOT[bar];
      const mel = boss ? (sec % 2 ? GC : GB) : [GA, GA, GB, GC, GA, GB][sec], ev = mel[i0 % 64];
      if (ev) { flute(mid(ev[0]), t, ev[1] * sp); if (hot) osc('square', mid(ev[0]) + 12, t, ev[1] * sp * 0.7, 0.014); }
      const k = KOTO[i]; if (k != null) koto(mid(k + root) - 12, t, hot ? 0.2 : 0.26);
      if (i % 4 === 0) osc('triangle', mid(root) - 24, t, sp * 3, hot ? 0.2 : 0.15); else if (hot && i % 4 === 2) osc('triangle', mid(root) - 24, t, sp, 0.13);
      const p = (hot ? TAI2 : TAI)[i]; if (p === 'D') don(t, i % 8 === 0 ? 0.55 : 0.34); else if (p === 'k') ka(t, 0.05);
      if (hot && i % 2 === 1) osc('square', mid([5, 7, 8, 10][(i >> 1) % 4] + root) + 12, t, sp * 0.6, 0.018);
      if (hot) noise(t, i % 2 ? 0.012 : 0.026, 0.03, 8000);
      if (i0 % 64 === 0 && i0) noise(t, 0.06, 0.8, 5000);
    }
    return {
      start(a) {
        if (!a) return; if (ac !== a) { if (timer) clearInterval(timer); timer = 0; setup(a); }
        if (timer) return; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.42, ac.currentTime, 0.3); nt = ac.currentTime + 0.08;
        timer = setInterval(() => { if (document.hidden) { nt = ac.currentTime + 0.1; return; } const sp = 60 / (boss ? 150 : 132) / 4; if (nt < ac.currentTime) nt = ac.currentTime + 0.05; while (nt < ac.currentTime + 0.25) { beat(n, nt, sp); n++; nt += sp; } }, 60);
      },
      stop() { if (!timer) return; clearInterval(timer); timer = 0; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); },
      boss(b) { if (b && !boss) n = (Math.floor(n / 64) + 1) * 64; boss = b; },
      reset() { n = 0; boss = false; }
    };
  })();
  QI.ninjaMusic = NM;

  /* ---------- sound effects ---------- */
  function makeSfx(isOn) {
    const last = {};
    return k => {
      if (!isOn()) return; const ac = QI.audioCtx(); if (!ac) return; const t = ac.currentTime; if (t - (last[k] || -1) < 0.05) return; last[k] = t;
      const tone = (f, at, d, v, ty = 'square', f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0008, t + at + d); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + d + 0.02); };
      const nz = (d, v, fq) => { const b = ac.createBuffer(1, ac.sampleRate * d | 0, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = fq; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start(t); };
      ({ throw: () => tone(900, 0, 0.07, 0.03, 'square', 500), hit: () => tone(240, 0, 0.05, 0.045, 'square', 140), clang: () => tone(1300, 0, 0.06, 0.035, 'triangle', 900),
        place: () => { tone(392, 0, 0.08, 0.07, 'triangle'); tone(587, 0.06, 0.12, 0.07, 'triangle'); }, chi: () => { tone(880, 0, 0.06, 0.05, 'triangle'); tone(1320, 0.05, 0.1, 0.05, 'triangle'); },
        boom: () => { nz(0.6, 0.5, 900); tone(120, 0, 0.4, 0.2, 'triangle', 35); }, ice: () => tone(1500, 0, 0.09, 0.03, 'triangle', 2200), die: () => { nz(0.16, 0.14, 1800); tone(300, 0, 0.18, 0.06, 'square', 70); },
        gong: () => { for (const f of [98, 147, 233, 311]) tone(f, 0, 2, 0.12, 'triangle', f * 0.97); nz(0.3, 0.18, 700); }, bad: () => { tone(300, 0, 0.25, 0.1, 'square', 150); tone(200, 0.2, 0.4, 0.1, 'square', 80); },
        no: () => tone(150, 0, 0.12, 0.08, 'square'), warn: () => { for (let i = 0; i < 3; i++) tone(i % 2 ? 587 : 440, i * 0.16, 0.14, 0.07, 'square'); }, leap: () => tone(300, 0, 0.16, 0.07, 'square', 900),
        win: () => [0, 3, 7, 12, 15, 19].forEach((n, i) => tone(330 * Math.pow(2, n / 12), i * 0.12, 0.3, 0.08, 'triangle')) })[k]?.();
    };
  }

  /* ---------- the board ---------- */
  QI.NinjaBoard = function NinjaBoard({ g, onFinish }) {
    const { S, up } = QI.useApp();
    const nd = g.nd, cvRef = useRef(null), bgRef = useRef(null), portraits = useRef({}), [, force] = useState(0);
    const live = useRef({}); live.current = { sound: S.sound, music: S.prefs.ninjaMusic !== false };
    const sfx = useRef(null); if (!sfx.current) sfx.current = makeSfx(() => live.current.sound);
    const musicOn = S.sound && S.prefs.ninjaMusic !== false;
    const fin = useRef(onFinish); fin.current = onFinish;

    useEffect(() => {
      const want = musicOn && nd.started && !nd.paused && !g.over;
      if (want) NM.start(QI.audioCtx()); else NM.stop();
    }, [musicOn, nd.started, nd.paused, g.over]);
    useEffect(() => { NM.reset(); return () => NM.stop(); }, []);

    /* game logic */
    const S2 = nd, say = (t, d = 3) => { S2.note = t; S2.noteT = t ? d : 0; };
    const puff = (x, y, n, cols, v = 60) => { for (let i = 0; i < n && S2.fx.length < 420; i++) S2.fx.push({ x, y, vx: R(-v, v), vy: R(-v * 1.4, v * 0.3), l: R(0.3, 0.75), c: cols[i % cols.length], z: R(2, 5) }); };
    const pop = (x, y, s, c = '#00C2CB') => S2.pops.push({ x, y, s: String(s), l: 1, c });
    const uAt = (r, c) => S2.u.find(u => u.r === r && u.c === c);
    function spawn(k, r) { const d = F[k]; S2.f.push({ id: S2.id++, k, r, y: fyOf(r), x: W + 30, hp: d.hp, sh: d.sh || 0, slow: 0, stun: 0, fl: 0, at: 0, w: R(0, 9), cd: 6 }); if (d.boss) { S2.banner = { t: 3, s: 'The Iron Regent is here!' }; sfx.current('warn'); NM.boss(true); } }
    function lane(k) { if (F[k].boss) return 2; if (k === 'b' || k === 'y') return Math.random() * 5 | 0; const n = [0, 0, 0, 0, 0]; for (const f of S2.f.concat(S2.q)) n[f.r]++; return [0, 1, 2, 3, 4].sort((a, b) => n[a] - n[b] + R(-1.2, 1.2))[0]; }
    function hurt(f, d, ty) {
      if (f.hp <= 0) return; f.fl = 0.08;
      if (ty === 'shot' && f.sh > 0) { f.sh -= d; sfx.current('clang'); if (f.sh <= 0) puff(f.x - 26, f.y - 30, 14, ['#FF6B6B', '#FFF1D6']); return; }
      f.hp -= d;
      if (f.hp <= 0) {
        const D = F[f.k]; S2.kills++; S2.gong = Math.min(100, S2.gong + D.g); sfx.current('die'); puff(f.x, f.y - 30 - (D.fly ? 22 : 0), D.boss ? 140 : 18, ['#FFD166', '#C8D0DB', '#FF9F43', '#8395A7'], D.boss ? 160 : 70);
        if (D.boss) { sfx.current('boom'); S2.shake = 1; S2.q = []; S2.rk = []; NM.boss(false); for (const o of S2.f) if (o !== f && o.hp > 0) { o.hp = 0; puff(o.x, o.y - 30, 14, ['#FFD166', '#C8D0DB']); } }
      }
    }
    function harm(u, d) { u.hp -= d; u.fl = 0.08; if (u.hp <= 0) { puff(cxOf(u.c), fyOf(u.r) - 26, 14, ['#FFFFFF', '#C8D0DB', N[u.k].c], 40); if (S2.pk === u.id) S2.pk = null; } }
    function boom(x, r, d) { sfx.current('boom'); S2.shake = 0.6; for (const f of S2.f) if (Math.abs(f.x - x) < CW * 1.6 + half(f) - 14 && (inRow(f, r) || inRow(f, r - 1) || inRow(f, r + 1))) hurt(f, d, 'bomb'); puff(x, fyOf(r) - 24, 60, ['#FFF2A0', '#FF9F43', '#FF6B6B', '#5E6F82'], 140); }
    function tick(dt) {
      S2.t += dt;
      S2.drip += dt; if (S2.drip >= 12) { S2.drip -= 12; S2.chi += 5; }
      for (const k in S2.cds) S2.cds[k] = Math.max(0, S2.cds[k] - dt);
      S2.noteT = Math.max(0, S2.noteT - dt);
      if (S2.wave < WAVES.length) {
        if (S2.wave && !S2.f.length && !S2.q.length) S2.next = Math.min(S2.next, 4);
        S2.next -= dt;
        if (S2.next <= 0) {
          const ks = WAVES[S2.wave][1].split(' '), last = S2.wave === WAVES.length - 1; let a = S2.t + 2.5;
          for (const k of ks) { S2.q.push({ k, at: a, r: lane(k) }); a += F[k].boss ? 10 : last ? R(1.8, 3.2) : R(2.4, 4.4); }
          S2.wave++; S2.next = S2.wave < WAVES.length ? WAVES[S2.wave][0] + ks.length * 2.6 : 0;
          S2.banner = { t: 2.2, s: last ? 'Final wave!' : `Wave ${S2.wave}` }; sfx.current('warn');
        }
      }
      for (const q of S2.q) if (S2.t >= q.at) { q.go = 1; spawn(q.k, q.r); if (q.k === 'y' && !S2.u.some(u => u.k === 'sora' && u.r === q.r)) say(`A kite is flying in lane ${q.r + 1}! Post a Sora there or ring the gong.`, 5); } S2.q = S2.q.filter(q => !q.go);
      S2.wt -= dt; if (S2.wt <= 0) { S2.wt = R(9, 14); S2.w.push({ x: R(X0 + 40, W - 60), y: H - 20, p: R(0, 6), l: 11 }); }
      for (const w of S2.w) { w.l -= dt; w.y -= dt * 22; w.p += dt * 2; } S2.w = S2.w.filter(w => w.l > 0 && w.y > Y0 - 10);
      for (const u of S2.u) {
        const x = cxOf(u.c); u.fl = Math.max(0, u.fl - dt); u.at = Math.max(0, u.at - dt); if (u.air > 0) { u.air -= dt; continue; } u.cd -= dt;
        const ahead = fly => S2.f.some(f => f.hp > 0 && inRow(f, u.r) && f.x > x - 10 && f.x - half(f) < W - 8 && (fly || !F[f.k].fly));
        const shot = (k, d, v) => S2.s.push({ k, x: x + 22, y: fyOf(u.r) - 24, r: u.r, d, v, hit: [] });
        if (u.cd > 0) continue;
        if (u.k === 'moku') u.cd = 9;
        else if (u.k === 'ren') { if (ahead()) { u.cd = 1.35; u.at = 0.22; shot('star', 20, 330); sfx.current('throw'); } }
        else if (u.k === 'yuki') { if (ahead()) { u.cd = 1.5; u.at = 0.25; shot('ice', 17, 290); sfx.current('ice'); } }
        else if (u.k === 'sora') { if (ahead(1)) { u.cd = 1.8; u.at = 0.3; shot('arrow', 28, 450); sfx.current('throw'); } }
        else if (u.k === 'boro') { boom(x, u.r, 450); u.hp = 0; }
      }
      for (const s of S2.s) {
        s.x += s.v * dt; s.a = (s.a || 0) + dt * 20;
        for (const f of S2.f) {
          if (f.hp <= 0 || !inRow(f, s.r) || (F[f.k].fly && s.k !== 'arrow') || s.hit.includes(f.id)) continue;
          if (s.x > f.x - half(f) && s.x < f.x + half(f) + 6) { const was = f.sh > 0; hurt(f, s.d, 'shot'); puff(s.x, s.y, 4, s.k === 'ice' ? ['#BFF4FF', '#FFFFFF'] : ['#FFFFFF', '#FFD166'], 40); if (s.k === 'ice' && !was) f.slow = 3; if (!was) sfx.current('hit'); if (s.k === 'arrow' && !was) s.hit.push(f.id); else { s.x = 9999; break; } }
        }
      }
      S2.s = S2.s.filter(s => s.x < W + 10);
      for (const f of S2.f) {
        if (f.hp <= 0) continue; const D = F[f.k]; f.fl = Math.max(0, f.fl - dt); f.slow = Math.max(0, f.slow - dt); f.at = Math.max(0, f.at - dt);
        if (f.stun > 0) { f.stun -= dt; continue; }
        const rate = f.slow > 0 ? (D.boss ? 0.8 : 0.5) : 1; f.w += dt * rate * (f.k === 'b' ? 5 : 5);
        if (D.boss) { f.cd -= dt; if (f.cd <= 0) { f.cd = f.hp < D.hp / 2 ? 5 : 7; const n = f.hp < D.hp / 2 ? 2 : 1, list = S2.u.filter(u => u.hp > 0).sort(() => Math.random() - 0.5).slice(0, n); for (const u of list) S2.rk.push({ r: u.r, c: u.c, t: 2.2 }); f.at = 0.5; if (list.length) sfx.current('warn'); } }
        if (!D.fly) {
          const u = S2.u.find(u => u.hp > 0 && !(u.air > 0) && inRow(f, u.r) && f.x - half(f) - cxOf(u.c) < 16 && f.x - cxOf(u.c) > -14);
          if (u) {
            if (f.k === 'b') { harm(u, 380); puff(f.x, f.y - 20, 22, ['#B5793F', '#8A5A2B', '#FF9F43'], 90); sfx.current('boom'); f.hp = 0; continue; }
            f.at = 0.2; harm(u, D.dps * rate * dt); continue;
          }
        }
        f.x -= D.v * rate * dt;
        if (f.x < X0 - 4 + (D.boss ? 40 : 0)) {
          f.hp = 0; if (D.fly) S2.kiteLost = 1; const lost = D.boss ? S2.lan : 1; S2.lan = Math.max(0, S2.lan - lost); sfx.current('bad'); S2.shake = 0.7; puff(42, LANT[Math.min(2, S2.lan)], 26, ['#FF9F43', '#FFE29A', '#8395A7'], 80);
          if (S2.lan > 0) { say(`A ${D.n} snuffed a lantern. ${S2.lan} left.`, 4); S2.banner = { t: 1.6, s: 'Lantern lost!' }; }
        }
      }
      for (const k of S2.rk) { k.t -= dt; if (k.t <= 0) { const u = uAt(k.r, k.c); if (u && !(u.air > 0)) harm(u, 260); sfx.current('boom'); puff(cxOf(k.c), fyOf(k.r) - 16, 30, ['#FFF2A0', '#FF9F43', '#FF6B6B'], 90); S2.shake = Math.max(S2.shake, 0.3); } } S2.rk = S2.rk.filter(k => k.t > 0);
      S2.u = S2.u.filter(u => u.hp > 0); S2.f = S2.f.filter(f => f.hp > 0);
      if (S2.lan <= 0) { sfx.current('bad'); return fin.current(false, 'The lanterns went dark', S2.kiteLost ? `Your ninjas stopped ${S2.kills} bots. Kites fly over ninjas, so post Sora in their lane or ring the gong.` : `Your ninjas stopped ${S2.kills} bots. Post a Moku early for extra chi, and a Kame up front.`); }
      if (S2.wave >= WAVES.length && !S2.q.length && !S2.f.length) { sfx.current('win'); return fin.current(true, 'The lanterns held!', `Your ninjas stopped ${S2.kills} wind-up bots and kept ${S2.lan} of 3 lanterns lit.`); }
    }

    /* player actions */
    function place(k, r, c) {
      const D = N[k];
      if (S2.chi < D.cost) { say(`${D.n} costs ${D.cost} chi. Answer questions to earn more!`); sfx.current('no'); return false; }
      if (S2.cds[k] > 0) { say(`${D.n} is still getting ready.`); sfx.current('no'); return false; }
      if (uAt(r, c)) { say('A ninja already stands there.'); sfx.current('no'); return false; }
      S2.chi -= D.cost; S2.cds[k] = D.cd; S2.u.push({ id: S2.id++, k, r, c, hp: D.hp, mx: D.hp, cd: k === 'moku' ? 5 : k === 'boro' ? 0.9 : 0.4, at: 0, fl: 0, air: 0, fx: cxOf(c), fy: fyOf(r) });
      puff(cxOf(c), fyOf(r) - 10, 12, ['#FFFFFF', N[k].c], 50); sfx.current('place'); S2.sel = null; force(x => x + 1); return true;
    }
    function leap(u, r, c) { if (S2.chi < 25) { say('A leap costs 25 chi.'); sfx.current('no'); return; } S2.chi -= 25; u.fx = cxOf(u.c); u.fy = fyOf(u.r); u.r = r; u.c = c; u.air = 0.4; S2.pk = null; sfx.current('leap'); }
    const refund = u => Math.max(5, Math.round(N[u.k].cost * 0.5 * u.hp / u.mx / 5) * 5);
    function recall() { const u = S2.u.find(u => u.id === S2.pk); if (!u) return; const v = refund(u); S2.chi += v; pop(cxOf(u.c), fyOf(u.r) - 60, '+' + v); puff(cxOf(u.c), fyOf(u.r) - 26, 14, ['#FFFFFF', '#C8D0DB'], 40); S2.u = S2.u.filter(x => x !== u); S2.pk = null; sfx.current('chi'); force(x => x + 1); }
    function gong() { if (S2.gong < 100 || g.over) return; S2.gong = 0; S2.ring = 0.8; S2.shake = 0.5; sfx.current('gong'); for (const f of S2.f) { hurt(f, 70, 'gong'); f.stun = 1.5; f.x = Math.min(W + 20, f.x + (F[f.k].boss ? 25 : 85)); } force(x => x + 1); }
    function act(r, c) {
      if (!S2.started || S2.paused || g.over) return; const u = uAt(r, c);
      if (S2.sel) { place(S2.sel, r, c); return; }
      if (S2.pk != null) { const p = S2.u.find(v => v.id === S2.pk); if (p && !u) { leap(p, r, c); return; } if (p && u === p) { S2.pk = null; force(x => x + 1); return; } }
      S2.pk = u && u.k !== 'boro' ? u.id : null; force(x => x + 1);
    }
    const pickCard = k => { if (!S2.started || S2.paused || g.over) return; QI.audioCtx(); S2.pk = null; S2.sel = S2.sel === k ? null : k; force(x => x + 1); };

    /* drawing */
    function draw(gx, t, dt) {
      const L = S2; gx.save();
      if (L.shake > 0 && !QI.calm) gx.translate(R(-4, 4) * L.shake, R(-4, 4) * L.shake);
      if (bgRef.current) gx.drawImage(bgRef.current, 0, 0, W, H);
      for (let i = 0; i < 3; i++) lantern(gx, 42, LANT[i], i < L.lan, t, i);
      const aim = L.cur || L.hov, p = L.pk != null && L.u.find(u => u.id === L.pk);
      if (L.sel || p) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!uAt(r, c)) { gx.fillStyle = 'rgba(255,255,255,.22)'; rr(gx, X0 + c * CW + 4, Y0 + r * RH + 4, CW - 8, RH - 8, 10); gx.fill(); }
      if (p) { gx.strokeStyle = '#FFD166'; gx.lineWidth = 4; rr(gx, X0 + p.c * CW + 3, Y0 + p.r * RH + 3, CW - 6, RH - 6, 12); gx.stroke(); }
      if (aim) {
        const [r, c] = aim, occ = uAt(r, c), bad = (L.sel || p) && occ && occ !== p; gx.strokeStyle = bad ? '#FF6B6B' : '#FFFFFF'; gx.lineWidth = 3.5; rr(gx, X0 + c * CW + 3, Y0 + r * RH + 3, CW - 6, RH - 6, 12); gx.stroke();
        const gh = L.sel || (p && p.k); if (gh && !bad && !occ) { if (gh === 'boro') { gx.fillStyle = 'rgba(255,159,67,.22)'; gx.fillRect(X0 + Math.max(0, c - 1) * CW, Y0 + Math.max(0, r - 1) * RH, (Math.min(8, c + 1) - Math.max(0, c - 1) + 1) * CW, (Math.min(4, r + 1) - Math.max(0, r - 1) + 1) * RH); } gx.globalAlpha = 0.55; gx.save(); gx.translate(cxOf(c), fyOf(r)); drawNinja(gx, gh, t, false, false); gx.restore(); gx.globalAlpha = 1; }
      }
      for (const k of L.rk) { const x = cxOf(k.c), y = fyOf(k.r) - 22, z = 14 + k.t * 8; if ((t * 8 | 0) % 2 || QI.calm) { gx.strokeStyle = '#FF3B30'; gx.lineWidth = 3; ell(gx, x, y, z, z * 0.8); gx.stroke(); gx.beginPath(); gx.moveTo(x - z - 4, y); gx.lineTo(x + z + 4, y); gx.moveTo(x, y - z - 4); gx.lineTo(x, y + z + 4); gx.stroke(); } if (k.t < 0.45) { const ry = y - k.t * 300; gx.save(); gx.translate(x, ry); rr(gx, -5, -18, 10, 20, 5); paint(gx, '#C8D0DB', 2); gx.fillStyle = '#FF9F43'; ell(gx, 0, -20, 4, 6); gx.fill(); gx.restore(); } }
      const all = L.u.map(u => ({ o: u, y: fyOf(u.r), n: 1 })).concat(L.f.map(f => ({ o: f, y: f.y + (F[f.k].boss ? RH : 0) + 0.1 }))).sort((a, b) => a.y - b.y);
      for (const { o, n } of all) {
        if (n) {
          let x = cxOf(o.c), y = fyOf(o.r), q = 0; if (o.air > 0) { q = o.air / 0.4; x += (o.fx - x) * q; y += (o.fy - y) * q; }
          gx.save(); gx.translate(x, y - Math.sin(Math.PI * q) * 34); drawNinja(gx, o.k, t + o.c * 0.4 + o.r * 0.3, o.at > 0 || (o.k === 'boro'), o.fl > 0); gx.restore();
          if (o.hp < o.mx && !(o.air > 0)) { rr(gx, x - 18, y + 4, 36, 6, 3); gx.fillStyle = 'rgba(45,48,71,.5)'; gx.fill(); rr(gx, x - 17, y + 5, Math.max(2, 34 * o.hp / o.mx), 4, 2); gx.fillStyle = '#2ECC71'; gx.fill(); }
        } else {
          const D = F[o.k], by = o.y + (D.boss ? RH : 0);
          gx.save(); gx.translate(o.x, by); drawFoe(gx, o, t); gx.restore();
          if (o.stun > 0) for (let k = 0; k < 3; k++) { gx.fillStyle = '#FFD166'; ell(gx, o.x + Math.cos(t * 6 + k * 2.1) * 14, by - (D.boss ? 220 : 74) + Math.sin(t * 6 + k * 2.1) * 4, 3, 3); gx.fill(); }
          if (o.k === 'k' && (t * 5 | 0) % 3 === 0 && L.fx.length < 300) L.fx.push({ x: o.x - 40, y: by - 54, vx: R(-14, 0), vy: R(-26, -10), l: 0.6, c: 'rgba(255,255,255,.8)', z: 5 });
          if (D.boss) { rr(gx, W / 2 - 152, 10, 304, 18, 9); paint(gx, 'rgba(45,48,71,.85)', 0); rr(gx, W / 2 - 148, 13, Math.max(0, 296 * o.hp / D.hp), 12, 6); gx.fillStyle = '#FF6B6B'; gx.fill(); gx.fillStyle = '#fff'; gx.font = '700 11px "Londrina Solid", sans-serif'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('IRON REGENT', W / 2, 19.5); }
          else if (o.hp < D.hp || o.sh > 0) { const yb = by + 4; rr(gx, o.x - 18, yb, 36, 6, 3); gx.fillStyle = 'rgba(45,48,71,.5)'; gx.fill(); rr(gx, o.x - 17, yb + 1, Math.max(2, 34 * o.hp / D.hp), 4, 2); gx.fillStyle = '#FF6B6B'; gx.fill(); }
        }
      }
      for (const s of L.s) {
        if (s.k === 'star') star4(gx, s.x, s.y, 8, s.a);
        else if (s.k === 'ice') { gx.save(); gx.translate(s.x, s.y); gx.beginPath(); gx.moveTo(10, 0); gx.lineTo(0, -5); gx.lineTo(-10, 0); gx.lineTo(0, 5); gx.closePath(); paint(gx, '#DFF8FF', 2); gx.restore(); gx.fillStyle = 'rgba(155,228,255,.5)'; ell(gx, s.x - 14, s.y, 6, 2); gx.fill(); }
        else { gx.strokeStyle = '#A0704A'; gx.lineWidth = 3; gx.beginPath(); gx.moveTo(s.x - 20, s.y); gx.lineTo(s.x + 6, s.y); gx.stroke(); gx.fillStyle = '#C8D0DB'; gx.beginPath(); gx.moveTo(s.x + 12, s.y); gx.lineTo(s.x + 4, s.y - 5); gx.lineTo(s.x + 4, s.y + 5); gx.fill(); gx.fillStyle = '#FF6B6B'; gx.fillRect(s.x - 22, s.y - 4, 5, 8); }
      }
      for (const p of L.fx) { gx.fillStyle = p.c; gx.globalAlpha = Math.min(1, p.l * 3); ell(gx, p.x, p.y, p.z, p.z); gx.fill(); gx.globalAlpha = 1; }
      for (const w of L.w) { if (w.l > 2 || (t * 8 | 0) % 2) { const x = w.x + Math.sin(w.p) * 12, y = w.y; gx.fillStyle = 'rgba(94,234,212,.3)'; ell(gx, x, y, 17, 17); gx.fill(); ell(gx, x, y, 11, 11); paint(gx, '#5EEAD4', 2.5); gx.fillStyle = INK; ell(gx, x - 3.5, y - 1, 1.6, 2); gx.fill(); ell(gx, x + 3.5, y - 1, 1.6, 2); gx.fill(); gx.strokeStyle = INK; gx.lineWidth = 1.6; gx.beginPath(); gx.arc(x, y + 2, 3, 0.3, Math.PI - 0.3); gx.stroke(); gx.fillStyle = '#fff'; ell(gx, x - 4, y - 5, 2.2, 1.6); gx.fill(); } }
      for (const q of L.q) if (q.at - L.t < 3 && ((t * 4 | 0) % 2 || QI.calm)) { const y = fyOf(q.r) - 26; gx.save(); gx.translate(W - 22, y); gx.beginPath(); gx.moveTo(10, -12); gx.lineTo(-8, 0); gx.lineTo(10, 12); gx.closePath(); paint(gx, '#FF3B30', 2.5); gx.restore(); }
      if (L.ring > 0) { const q = (0.8 - L.ring) / 0.8 * 760; gx.strokeStyle = `rgba(255,209,102,${L.ring})`; gx.lineWidth = 10; ell(gx, 40, H / 2, q, q * 0.75); gx.stroke(); }
      gx.textAlign = 'center'; gx.textBaseline = 'middle';
      for (const p of L.pops) if (!p.hud) { gx.globalAlpha = Math.min(1, p.l * 2); gx.font = '700 20px "Londrina Solid", sans-serif'; gx.lineWidth = 5; gx.strokeStyle = '#fff'; gx.strokeText(p.s, p.x, p.y); gx.fillStyle = p.c; gx.fillText(p.s, p.x, p.y); gx.globalAlpha = 1; }
      if (L.banner) { gx.globalAlpha = Math.min(1, L.banner.t * 3); gx.font = '700 26px "Londrina Solid", sans-serif'; const w = gx.measureText(L.banner.s).width + 56; rr(gx, W / 2 - w / 2, 34, w, 50, 25); paint(gx, INK, 0); gx.fillStyle = '#FFD166'; gx.fillText(L.banner.s, W / 2, 60); gx.globalAlpha = 1; }
      gx.restore();
    }

    /* loop and sizing */
    useEffect(() => {
      const cv = cvRef.current; let raf = 0, last = performance.now(), lastUi = 0, dpr = 1;
      const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); const w = cv.clientWidth || 600; cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr); const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height; const bg = b.getContext('2d'); bg.scale(cv.width / W, cv.height / H); drawBg(bg); bgRef.current = b; };
      size(); const ro = new ResizeObserver(size); ro.observe(cv);
      const gx = cv.getContext('2d');
      const frame = now => {
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; const t = now / 1000;
        const running = S2.started && !S2.paused && !g.over && !document.hidden;
        if (running) tick(dt);
        if (running || !S2.started) { for (const p of S2.fx) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 140 * dt; } S2.fx = S2.fx.filter(p => p.l > 0); for (const p of S2.pops) { p.l -= dt; p.y -= 26 * dt; } S2.pops = S2.pops.filter(p => p.l > 0); if (S2.banner) { S2.banner.t -= dt; if (S2.banner.t <= 0) S2.banner = null; } S2.shake = Math.max(0, S2.shake - dt * 1.6); S2.ring = Math.max(0, S2.ring - dt); }
        gx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); gx.clearRect(0, 0, W, H); draw(gx, t, dt);
        if (now - lastUi > 160) { lastUi = now; force(x => x + 1); }
        if (!g.over) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return () => { cancelAnimationFrame(raf); ro.disconnect(); };
    }, []);
    useEffect(() => {
      const portraitsNow = () => { for (const k of NK) { const c = portraits.current[k]; if (!c) continue; const d = 2; c.width = 64 * d; c.height = 64 * d; const q = c.getContext('2d'); q.scale(d, d); q.translate(30, 60); q.scale(0.95, 0.95); drawNinja(q, k, 0.3, false, false); } };
      portraitsNow(); if (NK.some(k => !heads[N[k].b])) waiting.push(portraitsNow);
      return () => { const i = waiting.indexOf(portraitsNow); if (i >= 0) waiting.splice(i, 1); };
    }, []);

    const pos = e => { const b = cvRef.current.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    const cell = (x, y) => { const c = Math.floor((x - X0) / CW), r = Math.floor((y - Y0) / RH); return r >= 0 && r < ROWS && c >= 0 && c < COLS ? [r, c] : null; };
    const onDown = e => {
      QI.audioCtx(); S2.cur = null; if (!S2.started || S2.paused || g.over) return; const [x, y] = pos(e);
      const w = S2.w.find(w => Math.hypot(w.x + Math.sin(w.p) * 12 - x, w.y - y) < 24); if (w) { S2.w = S2.w.filter(v => v !== w); S2.chi += 10; pop(w.x, w.y - 8, '+10'); sfx.current('chi'); return; }
      const k = cell(x, y); if (k) act(k[0], k[1]); else { S2.sel = null; S2.pk = null; force(x => x + 1); }
    };
    const onKey = e => {
      const k = e.key.toLowerCase(); if (!S2.started || g.over) return;
      if (k === 'g') { gong(); e.preventDefault(); }
      else if (k === 'escape') { S2.sel = S2.pk = null; force(x => x + 1); }
      else if (k.startsWith('arrow')) { const c = S2.cur || [2, 2]; S2.cur = [Math.max(0, Math.min(4, c[0] + (k === 'arrowdown') - (k === 'arrowup'))), Math.max(0, Math.min(8, c[1] + (k === 'arrowright') - (k === 'arrowleft')))]; e.preventDefault(); }
      else if ((k === 'enter' || k === ' ') && S2.cur) { act(S2.cur[0], S2.cur[1]); e.preventDefault(); }
    };
    // drag a card onto the board
    const drag = useRef(null);
    useEffect(() => {
      const mv = e => { const d = drag.current; if (!d) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) { d.m = 1; S2.sel = d.k; S2.hov = cell(...pos(e)); } };
      const upE = e => { const d = drag.current; drag.current = null; if (d && d.m) { const k = cell(...pos(e)); if (k) place(d.k, k[0], k[1]); else S2.sel = null; S2.hov = null; d.eat = 1; lastDrag.current = performance.now(); } };
      addEventListener('pointermove', mv); addEventListener('pointerup', upE);
      return () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upE); };
    }, []);
    const lastDrag = useRef(0);

    const p = S2.pk != null && S2.u.find(u => u.id === S2.pk);
    const coach = (() => {
      if (!S2.started) return '';
      if (S2.noteT > 0) return S2.note;
      if (p) return `${N[p.k].n}: tap an empty tile to leap there for 25 chi, or recall for chi back.`;
      if (S2.sel) return `${N[S2.sel].n}: ${N[S2.sel].tip} Tap a tile.`;
      if (S2.gong >= 100) return 'The gong is ready! It stuns and pushes back every bot.';
      if (S2.f.some(f => f.k === 'B')) return 'Iron Regent: leap ninjas off the red targets before the rockets land.';
      if (!S2.u.some(u => u.k === 'moku')) return 'Pick Moku, then tap a tile near the temple. Moku makes every right answer worth more.';
      if (!S2.u.some(u => u.k === 'ren')) return 'Now post a Ren in a lane with a red arrow.';
      if (S2.wave >= 3 && !S2.u.some(u => u.k === 'sora')) return 'Kites fly over ninjas. Only Sora\u2019s arrows can reach them.';
      if (S2.t < 60) return 'Tap floating chi spirits for 25 bonus chi.';
      return 'Every right answer earns 50 chi.';
    })();
    const waveN = WAVES.length, wl = S2.wave === 0 ? 'Get ready' : S2.wave === waveN ? 'Final wave' : `Wave ${S2.wave} of ${waveN}`;
    const hudPop = S2.pops.filter(p => p.hud).slice(-1)[0];
    const setMusic = () => up(s => { s.prefs.ninjaMusic = !(s.prefs.ninjaMusic !== false); });
    const pause = v => { S2.paused = v; force(x => x + 1); };

    return html`<div className="card p-3 sm:p-4 grid gap-3">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="relative h-11 pl-2 pr-3 mr-auto sm:mr-0 rounded-xl bg-[#E6FBF8] text-ink font-display font-bold text-xl flex items-center gap-1.5 tabular-nums" aria-label=${S2.chi + ' chi'}><span className="w-7 h-7 rounded-full bg-[#5EEAD4] shadow-[inset_-4px_-3px_0_#2BBFA9] grid place-items-center"><span className="w-2 h-2 rounded-full bg-white -translate-x-0.5 -translate-y-0.5"></span></span>${S2.chi}<span className="text-sm text-slate-600">chi</span>
          ${hudPop && html`<span key=${hudPop.id} className="absolute -top-3 right-0 text-sm font-bold text-lagoon float-up">${hudPop.s}</span>`}</span>
        <span className="h-11 px-2 sm:px-3 rounded-xl bg-slate-50 hidden sm:flex items-center gap-1" role="img" aria-label=${S2.lan + ' lanterns left'}>${[0, 1, 2].map(i => html`<span key=${i} className=${cx('w-4 h-5 rounded-[45%]', i < S2.lan ? 'bg-coral shadow-[inset_-3px_-2px_0_#D94848,0_0_10px_#FFD166]' : 'bg-slate-300')}></span>`)}</span>
        <div className="order-last basis-full sm:order-none sm:basis-auto flex-1 min-w-[120px] h-11 px-3 rounded-xl bg-slate-50 grid content-center"><div className="flex justify-between text-xs font-bold text-slate-600"><span>${wl}</span><span>${S2.kills} stopped</span></div><div className="h-2 mt-1 rounded-full bg-slate-200 overflow-hidden"><div className="h-full rounded-full bg-brand transition-[width] duration-500" style=${{ width: Math.min(100, S2.wave / waveN * 100) + '%' }}></div></div></div>
        <button type="button" onClick=${gong} disabled=${S2.gong < 100} className=${cx('relative overflow-hidden h-11 px-3 sm:px-4 rounded-xl font-display font-bold border-b-4 focus-ring', S2.gong >= 100 ? 'bg-sun border-[#E5A800] text-ink ring-4 ring-sun/40' : 'bg-slate-100 border-slate-200 text-slate-600')} aria-label="Ring the gong (G)"><span className="absolute inset-y-0 left-0 bg-sun/50" style=${{ width: S2.gong + '%' }}></span><span className="relative flex items-center gap-1.5"><${QI.Icon} n="Bell" size=${18} />${S2.gong >= 100 ? html`Ring<span className="hidden sm:inline"> gong!</span>` : html`<span className="hidden sm:inline">Gong </span>${Math.floor(S2.gong)}%`}</span></button>
        <button type="button" onClick=${setMusic} className=${cx('w-11 h-11 rounded-xl grid place-items-center focus-ring', musicOn ? 'bg-brand/10 text-brand' : 'bg-slate-50 text-slate-600')} aria-label=${musicOn ? 'Turn music off' : 'Turn music on'} title=${S.sound ? '' : 'Sound is off in the menu'}><${QI.Icon} n="Music" size=${20} /></button>
        <button type="button" onClick=${() => pause(!S2.paused)} disabled=${!S2.started} className="w-11 h-11 rounded-xl grid place-items-center bg-slate-50 text-ink focus-ring disabled:opacity-40" aria-label=${S2.paused ? 'Resume' : 'Pause'}><${QI.Icon} n=${S2.paused ? 'Play' : 'Pause'} size=${20} /></button>
      </div>
      <div className="relative rounded-2xl overflow-hidden border-[3px] border-ink bg-[#18808A]">
        <canvas ref=${cvRef} tabIndex="0" onPointerDown=${onDown} onPointerMove=${e => { S2.hov = cell(...pos(e)); }} onPointerLeave=${() => { S2.hov = null; }} onKeyDown=${onKey} className="block w-full aspect-[720/420] touch-none cursor-pointer focus-ring" aria-label="Ninja Defense board, five lanes. Arrow keys move, Enter places, G rings the gong."></canvas>
        ${!S2.started && html`<div className="absolute inset-0 grid place-items-center p-3 bg-ink/40 fade-in"><div className="bg-white rounded-3xl p-3 sm:p-6 max-w-sm text-center grid gap-2 sm:gap-3 shadow-lift pop-in">
          <h2 className="hidden sm:block font-display font-bold text-3xl text-ink">Ninja Defense</h2>
          <p className="text-slate-600 font-semibold text-base leading-tight sm:leading-normal"><span className="hidden sm:inline">Wind-up bots are marching on the temple! </span>Answer questions to earn <b className="text-lagoon">chi</b>, then post ninjas in the lanes. Keep the 3 lanterns lit.</p>
          <${QI.Btn} kind="purple" size="lg" icon="Swords" onClick=${() => { QI.audioCtx(); S2.started = true; force(x => x + 1); cvRef.current && cvRef.current.focus({ preventScroll: true }); }}>Let's go!</${QI.Btn}>
        </div></div>`}
        ${S2.started && S2.paused && !g.over && html`<div className="absolute inset-0 grid place-items-center bg-ink/45"><${QI.Btn} kind="yellow" size="lg" icon="Play" onClick=${() => pause(false)}>Resume</${QI.Btn}></div>`}
      </div>
      <div className="flex items-center gap-2 min-h-[44px]"><p className="flex-1 text-sm font-bold text-slate-600" aria-live="polite">${coach}</p>${p && html`<${QI.Btn} kind="white" size="sm" icon="RefreshCw" onClick=${recall}>Recall +${refund(p)}</${QI.Btn}>`}</div>
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">${NK.map(k => { const D = N[k], poor = S2.chi < D.cost, cd = (S2.cds[k] || 0) / D.cd, on = S2.sel === k; return html`<button key=${k} type="button" onClick=${() => { if (performance.now() - lastDrag.current > 250) pickCard(k); }} onPointerDown=${e => { drag.current = { k, x: e.clientX, y: e.clientY }; }} title=${`${D.n}: ${D.tip}`} aria-label=${`${D.n}, ${D.cost} chi. ${D.tip}`} aria-pressed=${on} className=${cx('relative overflow-hidden rounded-2xl border-b-4 pt-1 pb-1.5 grid justify-items-center transition focus-ring touch-none', on ? 'bg-sun border-[#E5A800] -translate-y-1' : poor ? 'bg-slate-100 border-slate-200' : 'bg-white border-slate-200 hover:-translate-y-0.5 shadow-soft')}>
          <canvas ref=${el => { portraits.current[k] = el; }} className=${cx('w-10 h-10 sm:w-14 sm:h-14', poor && !on && 'opacity-50 grayscale')} aria-hidden="true"></canvas>
          <span className="font-display font-bold text-ink text-xs sm:text-sm leading-tight">${D.n}</span>
          <span className=${cx('text-[13px] font-bold tabular-nums whitespace-nowrap', poor ? 'text-[#C43D3D]' : 'text-lagoon')}>${D.cost} chi</span>
          <span className="absolute inset-x-0 bottom-0 bg-ink/40 pointer-events-none" style=${{ height: cd * 100 + '%' }}></span>
        </button>`; })}</div>
    </div>`;
  };
})();
