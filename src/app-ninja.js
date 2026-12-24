/* Class Island: Ninja Defense. Right answers earn chi. Chi puts ninjas in four lanes, and they stop a parade of wind-up
   festival toys from reaching the three lanterns. The drawings are in app-ninja-art.js. */
(function () {
  const { useState, useEffect, useRef } = React, { html, cx } = QI, A = QI.NA;
  const W = 760, H = 430, X0 = 96, Y0 = 68, CW = 92, RH = 86, COLS = 7, ROWS = 4, INK = '#2B2A3A', TAU = Math.PI * 2;
  const cxOf = c => X0 + c * CW + CW / 2, fyOf = r => Y0 + r * RH + RH - 12, R = (a, b) => a + Math.random() * (b - a);
  QI.ninjaGeo = { W, H, X0, Y0, CW, RH, COLS, ROWS };

  /* ---------- the ninjas. job: one or two words. does: exactly what happens. up: what each upgrade changes ---------- */
  const N = {
    ren: { n: 'Star Cat', job: 'Shoots', jc: '#2A5F9E', cost: 100, cd: 3, hp: 240, does: 'Throws stars at everything in its lane.', reach: 'lane', up: [[75, 'Throws faster'], [125, 'Throws two stars at once']], pw: 2, sp: 3, hh: 1 },
    moku: { n: 'Chi Panda', job: 'More chi', jc: '#0F6E66', cost: 50, cd: 4, hp: 180, does: 'Doesn\u2019t fight. Gives you 20 extra chi for every right answer.', reach: 'none', up: [[50, '30 extra chi'], [100, '40 extra chi']], pw: 0, sp: 0, hh: 1 },
    kame: { n: 'Shield Frog', job: 'Blocks', jc: '#2E6B1F', cost: 75, cd: 8, hp: 1800, does: 'Doesn\u2019t shoot. Stands in the way so enemies get stuck.', reach: 'self', up: [[50, 'Thicker shield, all fixed'], [100, 'Much thicker shield, all fixed']], pw: 0, sp: 0, hh: 5 },
    yuki: { n: 'Ice Fox', job: 'Freezes', jc: '#1B6C94', cost: 125, cd: 5, hp: 240, does: 'Throws ice that makes enemies walk at half speed.', reach: 'lane', up: [[75, 'Hits harder'], [125, 'Enemies almost stop']], pw: 1, sp: 2, hh: 1 },
    sora: { n: 'Arrow Monkey', job: 'Hits flyers', jc: '#6B3BB0', cost: 150, cd: 5, hp: 240, does: 'Arrows fly through everyone in the lane. The only one that hits kites.', reach: 'lane', up: [[75, 'Shoots faster'], [125, 'Shoots two arrows']], pw: 3, sp: 2, hh: 1 },
    boro: { n: 'Bomb Wolf', job: 'Explodes', jc: '#A8281F', cost: 125, cd: 10, hp: 400, does: 'Blows up right away and hits every enemy close by. Then it\u2019s gone.', reach: 'blast', up: [], pw: 5, sp: 0, hh: 0 }
  };
  const NK = Object.keys(N);
  QI.NINJAS = N;

  /* ---------- the parade ---------- */
  const F = {
    straw: { n: 'Straw Dummy', does: 'Hops along slowly.', hp: 150, v: 17, dps: 42, g: 9 },
    daruma: { n: 'Daruma', does: 'Rolls fast and crashes into one ninja.', hp: 120, v: 46, dps: 0, g: 9 },
    umb: { n: 'Umbrella Guard', does: 'Its umbrella blocks stars and arrows until it breaks.', hp: 170, sh: 240, v: 14, dps: 44, g: 15 },
    kite: { n: 'Kite Ninja', does: 'Flies over your ninjas. Only Arrow Monkey can hit it.', hp: 80, v: 21, dps: 0, g: 13, fly: 1 },
    shadow: { n: 'Shadow Ninja', does: 'Jumps over the first ninja it meets.', hp: 140, v: 27, dps: 40, g: 13 },
    drum: { n: 'Drummer', does: 'Its drum makes everyone in the lane walk faster.', hp: 240, v: 13, dps: 30, g: 16 },
    twin: { n: 'Kokeshi Doll', does: 'Splits into two little dolls.', hp: 190, v: 17, dps: 40, g: 12 },
    mini: { n: 'Little Doll', does: '', hp: 60, v: 27, dps: 28, g: 5 },
    kettle: { n: 'Healing Kettle', does: 'Heals the others. Stop it first!', hp: 230, v: 14, dps: 22, g: 18 },
    lion: { n: 'Lion Dancer', does: 'Huge and very strong.', hp: 950, v: 10, dps: 120, g: 30 },
    boss: { n: 'Iron Shogun', does: 'The last boss. Its sword strikes the red targets, so move those ninjas.', hp: 4300, v: 4.4, dps: 400, g: 0, boss: 1 }
  };
  QI.NINJA_FOES = F;
  const WAVES = [[14, 'straw'], [9, 'straw daruma'], [12, 'umb straw'], [13, 'kite straw daruma'], [14, 'twin straw shadow'], [15, 'drum straw umb'], [16, 'kettle straw kite straw'], [17, 'shadow twin daruma umb shadow'], [18, 'lion straw kite drum'], [22, 'boss twin shadow kite straw lion']];
  const half = f => F[f.k].boss ? 70 : f.k === 'lion' ? 38 : f.k === 'mini' ? 14 : 24;
  const inRow = (f, r) => F[f.k].boss || f.r === r;
  const LANT = [Y0 + 46, Y0 + 172, Y0 + 298];
  const LV = { ren: [[1.3, 1], [0.9, 1], [0.95, 2]], sora: [[1.7, 1], [1.2, 1], [1.25, 2]], yuki: [[16, 0.5], [26, 0.5], [30, 0.22]], kame: [1800, 2900, 4300], moku: [20, 30, 40] };

  // round: in a live game a new garden starts a bit further into the parade, with stronger enemies
  QI.ninjaState = (round = 0) => { const w0 = Math.min(3, round * 2); return { chi: 200 + w0 * 40, lan: 3, gong: 0, t: 0, u: [], f: [], s: [], w: [], q: [], rk: [], wave: w0, w0, tough: 1 + round * 0.2, next: WAVES[w0][0], cds: {}, wt: 12, id: 1, kills: 0, drip: 0,
    fx: [], pops: [], banner: null, sel: null, pk: null, cur: null, hov: null, started: false, paused: false, shake: 0, ring: 0, note: '', noteT: 0, met: {}, meet: null, mv: 0 }; };
  QI.ninjaWaves = WAVES.length;
  // right answers are what pay for ninjas. Each Chi Panda on the board adds to every one, up to four of them.
  QI.ninjaGain = (nd, v) => { const m = nd.u.filter(u => u.k === 'moku').sort((a, b) => b.lv - a.lv).slice(0, 4); m.forEach(u => { u.at = 0.9; v += LV.moku[u.lv - 1]; nd.pops.push({ x: cxOf(u.c), y: fyOf(u.r) - 96, s: '+' + LV.moku[u.lv - 1], l: 1.2, c: '#0F6E66' }); }); nd.chi += v; nd.pops.push({ s: '+' + v, l: 1.4, hud: 1, id: Math.random() }); return v; };

  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function drawBg(g) {
    // evening sky over the garden wall
    g.fillStyle = '#FFD65C'; g.fillRect(0, 0, W, Y0); A.circ(g, 600, 34, 24); A.fill(g, '#FFF3C4', 3);
    g.fillStyle = '#fff'; for (const [x, y, s] of [[250, 24, 1], [470, 18, 0.8]]) { g.beginPath(); g.ellipse(x, y, 26 * s, 9 * s, 0, 0, TAU); g.ellipse(x + 15 * s, y - 5 * s, 15 * s, 10 * s, 0, 0, TAU); g.fill(); }
    for (let k = 0; k < 17; k++) { const x = 108 + k * 38 + (k * 17) % 15, h = 24 + (k * 13) % 26; rr(g, x, Y0 - 10 - h, 7, h + 8, 3); A.fill(g, k % 2 ? '#3FA05A' : '#5BC24C', 2.2); g.beginPath(); g.ellipse(x + 11, Y0 - 6 - h, 9, 3.6, -0.5, 0, TAU); A.fill(g, '#5BC24C', 1.8); }
    // the garden: a wooden frame around four lanes of raked sand
    rr(g, X0 - 10, Y0 - 10, W - X0 + 30, ROWS * RH + 20, 14); A.fill(g, '#A8713D', 3.4);
    for (let r = 0; r < ROWS; r++) {
      const y = Y0 + r * RH; g.fillStyle = r % 2 ? '#F0DBAE' : '#F7E6C2'; g.fillRect(X0, y, W - X0, RH);
      A.line(g, r % 2 ? '#E0C48C' : '#E9D3A2', 2.4); for (let i = 0; i < 5; i++) { const yy = y + 13 + i * 15; g.beginPath(); for (let x = X0; x <= W; x += 16) g.lineTo(x, yy + Math.sin(x * 0.03 + r * 2) * 2.4); g.stroke(); }
      for (let c = 0; c < COLS; c++) { rr(g, X0 + c * CW + 6, y + 6, CW - 12, RH - 12, 14); g.fillStyle = 'rgba(255,255,255,.30)'; g.fill(); A.line(g, 'rgba(140,105,55,.30)', 2); g.stroke(); }
      if (r) { A.line(g, '#A8713D', 3); g.beginPath(); g.moveTo(X0, y); g.lineTo(W, y); g.stroke(); }
    }
    // the temple wall on the left, where the lanterns hang
    rr(g, 10, Y0 - 8, X0 - 28, ROWS * RH + 14, 8); A.fill(g, '#C0392B', 3.4); g.fillStyle = '#FFF1DC'; g.fillRect(20, Y0 + 8, X0 - 48, ROWS * RH - 18); A.line(g, '#D9A940', 2.2); for (let x = 32; x < X0 - 30; x += 12) { g.beginPath(); g.moveTo(x, Y0 + 8); g.lineTo(x, Y0 + ROWS * RH - 10); g.stroke(); }
    g.beginPath(); g.moveTo(-6, Y0 - 6); g.quadraticCurveTo(10, Y0 - 30, 43, Y0 - 46); g.quadraticCurveTo(76, Y0 - 30, 94, Y0 - 6); g.closePath(); A.fill(g, '#34506A', 3.4); g.beginPath(); g.moveTo(-4, Y0 - 5); g.lineTo(92, Y0 - 5); A.line(g, '#FFD65C', 4); g.stroke(); A.circ(g, 43, Y0 - 48, 6); A.fill(g, '#FFD65C', 3);
  }
  function lantern(g, x, y, on, t, i) {
    if (on) { const gr = g.createRadialGradient(x, y, 6, x, y, 46); gr.addColorStop(0, `rgba(255,190,60,${0.55 + 0.12 * Math.sin(t * 4 + i)})`); gr.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = gr; A.circ(g, x, y, 46); g.fill(); }
    g.save(); g.translate(x, y - 28); g.rotate(on ? Math.sin(t * 1.6 + i) * 0.06 : 0); A.line(g, INK, 3); g.beginPath(); g.moveTo(0, -10); g.lineTo(0, 0); g.stroke();
    g.beginPath(); g.ellipse(0, 26, 20, 23, 0, 0, TAU); A.fill(g, on ? '#F2604E' : '#A9AFBF', 3.2); A.line(g, on ? '#A8281F' : '#7C8298', 2); for (const d of [9, 26, 43]) { g.beginPath(); g.ellipse(0, d, d === 26 ? 20 : 16, 3, 0, 0, Math.PI); g.stroke(); }
    if (on) { g.beginPath(); g.ellipse(0, 27, 7, 10, 0, 0, TAU); g.fillStyle = '#FFF3C4'; g.fill(); } rr(g, -10, -2, 20, 7, 3); A.fill(g, INK, 0); rr(g, -10, 47, 20, 7, 3); A.fill(g, INK, 0); g.restore();
  }
  // the hand that shows where to tap
  function hand(g, x, y, t) { const b = Math.abs(Math.sin(t * 3)) * 10; g.save(); g.translate(x + 6 + b * 0.5, y + 8 + b); g.rotate(-0.35); g.beginPath(); g.moveTo(-6, 4); g.lineTo(-6, 26); g.quadraticCurveTo(-18, 22, -20, 30); g.lineTo(-6, 48); g.quadraticCurveTo(0, 54, 12, 52); g.quadraticCurveTo(24, 50, 24, 36); g.lineTo(24, 26); g.quadraticCurveTo(20, 20, 15, 24); g.quadraticCurveTo(11, 19, 6, 22); g.lineTo(6, 4); g.quadraticCurveTo(0, -6, -6, 4); g.closePath(); A.fill(g, '#fff', 3.4); g.restore(); }
  /* ---------- sound effects ---------- */
  function makeSfx(isOn) {
    const last = {};
    return k => {
      if (!isOn()) return; const ac = QI.audioCtx(); if (!ac) return; const t = ac.currentTime; if (t - (last[k] || -1) < 0.05) return; last[k] = t;
      const tone = (f, at, d, v, ty = 'square', f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0008, t + at + d); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + d + 0.02); };
      const nz = (d, v, fq) => { const b = ac.createBuffer(1, ac.sampleRate * d | 0, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = fq; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start(t); };
      ({ heal: () => { tone(660, 0, 0.1, 0.05, 'triangle'); tone(880, 0.08, 0.14, 0.05, 'triangle'); }, up: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.14, 0.07, 'triangle')), throw: () => tone(900, 0, 0.07, 0.03, 'square', 500), hit: () => tone(240, 0, 0.05, 0.045, 'square', 140), clang: () => tone(1300, 0, 0.06, 0.035, 'triangle', 900),
        place: () => { tone(392, 0, 0.08, 0.07, 'triangle'); tone(587, 0.06, 0.12, 0.07, 'triangle'); }, chi: () => { tone(880, 0, 0.06, 0.05, 'triangle'); tone(1320, 0.05, 0.1, 0.05, 'triangle'); },
        boom: () => { nz(0.6, 0.5, 900); tone(120, 0, 0.4, 0.2, 'triangle', 35); }, ice: () => tone(1500, 0, 0.09, 0.03, 'triangle', 2200), die: () => { nz(0.16, 0.14, 1800); tone(300, 0, 0.18, 0.06, 'square', 70); },
        gong: () => { for (const f of [98, 147, 233, 311]) tone(f, 0, 2, 0.12, 'triangle', f * 0.97); nz(0.3, 0.18, 700); }, bad: () => { tone(300, 0, 0.25, 0.1, 'square', 150); tone(200, 0.2, 0.4, 0.1, 'square', 80); },
        no: () => tone(150, 0, 0.12, 0.08, 'square'), warn: () => { for (let i = 0; i < 3; i++) tone(i % 2 ? 587 : 440, i * 0.16, 0.14, 0.07, 'square'); }, leap: () => tone(300, 0, 0.16, 0.07, 'square', 900),
        win: () => [0, 3, 7, 12, 15, 19].forEach((n, i) => tone(330 * Math.pow(2, n / 12), i * 0.12, 0.3, 0.08, 'triangle')) })[k]?.();
    };
  }

  /* ---------- the board ---------- */
  QI.NinjaBoard = function NinjaBoard({ g, onFinish }) {
    const { S } = QI.useApp();
    const nd = g.nd, cvRef = useRef(null), bgRef = useRef(null), [, force] = useState(0);
    const snd = useRef(true); snd.current = S.sound;
    const sfx = useRef(null); if (!sfx.current) sfx.current = makeSfx(() => snd.current);
    const fin = useRef(onFinish); fin.current = onFinish;
    useEffect(() => { A.warm(); }, []);

    /* game logic */
    const S2 = nd, say = (t, d = 3) => { S2.note = t; S2.noteT = t ? d : 0; }, ui = () => force(x => x + 1);
    const puff = (x, y, n, cols, v = 60) => { for (let i = 0; i < n && S2.fx.length < 260; i++) S2.fx.push({ x, y, vx: R(-v, v), vy: R(-v * 1.4, v * 0.3), l: R(0.3, 0.7), c: cols[i % cols.length], z: R(3, 7) }); };
    const poof = (x, y, z = 1) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; S2.fx.push({ x: x + Math.cos(a) * 12 * z, y: y + Math.sin(a) * 10 * z, vx: Math.cos(a) * 50 * z, vy: Math.sin(a) * 36 * z, l: 0.5, c: '#fff', z: 13 * z, cloud: 1 }); } S2.fx.push({ x, y, vx: 0, vy: -8, l: 0.42, c: '#fff', z: 20 * z, cloud: 1 }); };
    const pop = (x, y, s, c = '#0F6E66') => S2.pops.push({ x, y, s: String(s), l: 1, c });
    const uAt = (r, c) => S2.u.find(u => u.r === r && u.c === c);
    const meet = k => { if (S2.met[k] || !F[k].does) return; S2.met[k] = 1; S2.meet = { k, t: 5.5 }; };
    function spawn(k, r, x) { const d = F[k]; S2.f.push({ id: S2.id++, k, r, y: fyOf(r), x: x || W + 34, hp: d.hp * S2.tough, mx: d.hp * S2.tough, sh: (d.sh || 0) * S2.tough, slow: 0, sf: 1, stun: 0, fl: 0, at: 0, w: R(0, 6), cd: k === 'kettle' ? 3 : 6, vault: 0, buff: 0 }); meet(k); if (d.boss) { S2.banner = { t: 3, s: 'The Iron Shogun is here!' }; sfx.current('gong'); QI.ninjaBoss && QI.ninjaBoss(true); } }
    function lane(k) { if (F[k].boss) return 3; if (S2.wave === 0 && S2.w0 === 0) return 1; const n = [0, 0, 0, 0]; for (const f of S2.f.concat(S2.q)) n[f.r]++; return [0, 1, 2, 3].sort((a, b) => n[a] - n[b] + R(-1.1, 1.1))[0]; }
    function hurt(f, d, ty) {
      if (f.hp <= 0) return;
      if (ty === 'shot' && f.sh > 0) { f.sh -= d; f.shfl = 0.1; sfx.current('clang'); if (f.sh <= 0) { puff(f.x - 28, f.y - 40, 16, ['#F2604E', '#FFF1DC']); pop(f.x - 20, f.y - 92, 'Broken!', '#C2342B'); } return; }
      if (S2.t - (f.lf || 0) > 0.35 || d >= 60) { f.lf = S2.t; f.fl = 0.09; } f.hp -= d;
      if (f.hp <= 0) {
        const D = F[f.k]; S2.kills++; S2.gong = Math.min(100, S2.gong + D.g); sfx.current('die'); poof(f.x, f.y - 34 - (D.fly ? 30 : 0), D.boss ? 3 : f.k === 'lion' ? 1.7 : f.k === 'mini' ? 0.7 : 1); puff(f.x, f.y - 34, D.boss ? 90 : 10, ['#FFD65C', '#F2604E', '#FFF1DC'], D.boss ? 170 : 80);
        if (f.k === 'twin') { spawn('mini', f.r, f.x - 14); spawn('mini', f.r, f.x + 26); }
        if (D.boss) { sfx.current('boom'); S2.shake = 1; S2.q = []; S2.rk = []; QI.ninjaBoss && QI.ninjaBoss(false); for (const o of S2.f) if (o !== f && o.hp > 0) { o.hp = 0; poof(o.x, o.y - 34); } }
      }
    }
    function harm(u, d) { u.hp -= d; if (S2.t - (u.lf || 0) > 0.5 || d > 50) { u.lf = S2.t; u.fl = 0.09; } if (u.hp <= 0) { poof(cxOf(u.c), fyOf(u.r) - 30); if (S2.pk === u.id) S2.pk = null; } }
    function boom(x, r, d) { sfx.current('boom'); S2.shake = 0.6; for (const f of S2.f.slice()) if (Math.abs(f.x - x) < CW * 1.6 + half(f) - 14 && (F[f.k].boss || Math.abs(f.r - r) <= 1)) hurt(f, d, 'bomb'); S2.blast = { x, y: fyOf(r) - 30, t: 0.45 }; puff(x, fyOf(r) - 24, 40, ['#FFD65C', '#FF8A3D', '#F2604E'], 170); }
    function tick(dt) {
      S2.t += dt;
      S2.drip += dt; if (S2.drip >= 12) { S2.drip -= 12; S2.chi += 5; }
      for (const k in S2.cds) S2.cds[k] = Math.max(0, S2.cds[k] - dt);
      S2.noteT = Math.max(0, S2.noteT - dt); if (S2.meet) { S2.meet.t -= dt; if (S2.meet.t <= 0) S2.meet = null; } if (S2.blast) { S2.blast.t -= dt; if (S2.blast.t <= 0) S2.blast = null; }
      if (S2.wave < WAVES.length) {
        // the parade waits for the first ninja, but not forever
        if (S2.wave === 0 && !S2.u.length && S2.t < 45) S2.next = Math.max(S2.next, 7);
        if (S2.wave > S2.w0 && !S2.f.length && !S2.q.length) S2.next = Math.min(S2.next, 3);
        S2.next -= dt;
        if (S2.next <= 0) {
          const ks = WAVES[S2.wave][1].split(' '), last = S2.wave === WAVES.length - 1; let a = S2.t + 2.4;
          for (const k of ks) { S2.q.push({ k, at: a, r: lane(k) }); a += F[k].boss ? 12 : R(2.4, 4); }
          S2.wave++; S2.next = S2.wave < WAVES.length ? WAVES[S2.wave][0] + ks.length * 2.8 : 0;
          S2.banner = { t: 2, s: last ? 'Last wave!' : `Wave ${S2.wave}` }; sfx.current('warn');
        }
      }
      for (const q of S2.q) if (S2.t >= q.at) { q.go = 1; spawn(q.k, q.r); } S2.q = S2.q.filter(q => !q.go);
      S2.wt -= dt; if (S2.wt <= 0) { S2.wt = R(10, 15); S2.w.push({ x: R(X0 + 40, W - 80), y: H - 20, p: R(0, 6), l: 13 }); }
      for (const w of S2.w) { w.l -= dt; w.y -= dt * 24; w.p += dt * 2; } S2.w = S2.w.filter(w => w.l > 0 && w.y > Y0);
      for (const u of S2.u) {
        const x = cxOf(u.c), lv = u.lv - 1; u.fl = Math.max(0, u.fl - dt); u.at = Math.max(0, u.at - dt); u.pop = Math.max(0, (u.pop || 0) - dt); if (u.air > 0) { u.air -= dt; continue; } u.cd -= dt;
        const ahead = fly => S2.f.some(f => f.hp > 0 && inRow(f, u.r) && f.x > x - 10 && f.x - half(f) < W - 4 && (fly || !F[f.k].fly));
        const shot = (k, d, v, n, sf) => { for (let i = 0; i < n; i++) S2.s.push({ k, x: x + 30 - i * 26, y: fyOf(u.r) - (k === 'ice' ? 38 : k === 'arrow' ? 30 : 24) - (n > 1 ? (i ? 12 : -6) : 0), r: u.r, d, v, sf, hit: [] }); };
        if (u.cd > 0) continue;
        if (u.k === 'ren') { if (ahead()) { u.cd = LV.ren[lv][0]; u.at = 0.24; shot('star', 22, 350, LV.ren[lv][1]); sfx.current('throw'); } }
        else if (u.k === 'yuki') { if (ahead()) { u.cd = 1.45; u.at = 0.24; shot('ice', LV.yuki[lv][0], 300, 1, LV.yuki[lv][1]); sfx.current('ice'); } }
        else if (u.k === 'sora') { if (ahead(1)) { u.cd = LV.sora[lv][0]; u.at = 0.28; shot('arrow', 30, 460, LV.sora[lv][1]); sfx.current('throw'); } }
        else if (u.k === 'boro') { boom(x, u.r, 480); u.hp = 0; }
      }
      for (const s of S2.s) {
        s.x += s.v * dt; s.a = (s.a || 0) + dt * 16;
        for (const f of S2.f) {
          if (f.hp <= 0 || f.vault > 0 || !inRow(f, s.r) || (F[f.k].fly && s.k !== 'arrow') || s.hit.includes(f.id)) continue;
          if (s.x > f.x - half(f) && s.x < f.x + half(f) + 8) { const was = f.sh > 0; hurt(f, s.d, 'shot'); puff(s.x, s.y, 5, s.k === 'ice' ? ['#BDEFFF', '#FFFFFF'] : ['#FFFFFF', '#FFD65C'], 60); if (s.k === 'ice' && !was) { f.slow = 3; f.sf = s.sf; } if (!was) sfx.current('hit'); if (s.k === 'arrow' && !was) s.hit.push(f.id); else { s.x = 9999; break; } }
        }
      }
      S2.s = S2.s.filter(s => s.x < W + 20);
      const drums = S2.f.filter(f => f.k === 'drum' && f.hp > 0);
      for (const f of S2.f) {
        if (f.hp <= 0) continue; const D = F[f.k]; f.fl = Math.max(0, f.fl - dt); f.shfl = Math.max(0, (f.shfl || 0) - dt); f.slow = Math.max(0, f.slow - dt); f.at = Math.max(0, f.at - dt);
        if (f.stun > 0) { f.stun -= dt; continue; }
        f.buff = f.k !== 'drum' && drums.some(d => d.r === f.r) ? 1 : 0;
        const rate = (f.slow > 0 ? D.boss ? 0.8 : f.sf : 1) * (f.buff ? 1.45 : 1); f.w += dt * rate * (f.k === 'daruma' ? 2.2 : D.boss ? 2.6 : 5);
        if (f.vault > 0) { f.vault -= dt; f.x -= dt * 175; continue; }
        if (D.boss) { f.cd -= dt; if (f.cd <= 0) { const low = f.hp < f.mx / 2; f.cd = low ? 5 : 7; const list = S2.u.filter(u => u.hp > 0).sort(() => Math.random() - 0.5).slice(0, low ? 2 : 1); for (const u of list) S2.rk.push({ r: u.r, c: u.c, t: 2.6 }); f.at = 0.8; if (list.length) sfx.current('warn'); } }
        if (f.k === 'kettle') { f.cd -= dt; if (f.cd <= 0) { f.cd = 4; const near = S2.f.filter(o => o !== f && o.hp > 0 && o.hp < o.mx && !F[o.k].boss && Math.abs(o.x - f.x) < 220 && Math.abs(o.r - f.r) <= 1); near.forEach(o => { o.hp = Math.min(o.mx, o.hp + 60); pop(o.x, o.y - 96, '+', '#2E8A35'); }); if (near.length) { sfx.current('heal'); f.at = 0.4; } } }
        if (!D.fly) {
          const u = S2.u.find(u => u.hp > 0 && !(u.air > 0) && inRow(f, u.r) && f.x - half(f) - cxOf(u.c) < 22 && f.x - cxOf(u.c) > -18);
          if (u) {
            if (f.k === 'daruma') { harm(u, 400); poof(f.x, f.y - 30); puff(f.x, f.y - 24, 16, ['#E0463C', '#FFF1DC'], 100); sfx.current('boom'); S2.shake = Math.max(S2.shake, 0.25); f.hp = 0; continue; }
            if (f.k === 'shadow' && !f.jumped && u.k !== 'boro') { f.jumped = 1; f.vault = 0.6; sfx.current('leap'); continue; }
            f.at = 0.2; harm(u, D.dps * Math.min(1, rate) * dt); continue;
          }
        }
        f.x -= D.v * rate * dt;
        if (f.x < X0 - 6 + (D.boss ? 50 : 0)) {
          f.hp = 0; if (D.fly) S2.kiteLost = 1; S2.lan = Math.max(0, S2.lan - (D.boss ? 3 : 1)); sfx.current('bad'); S2.shake = 0.7; poof(46, LANT[Math.min(2, S2.lan)]);
          // losing a lantern brings help, so one bad minute doesn't decide the whole game
          if (S2.lan > 0) { S2.chi += 150; S2.gong = 100; S2.tough *= 0.8; for (const o of S2.f) if (o !== f && !F[o.k].boss) o.x = Math.min(W, o.x + 140); say(`A lantern went out! ${S2.lan} left. Here are 150 chi and a full gong to help.`, 5); S2.banner = { t: 1.8, s: 'Lantern out!', bad: 1 }; }
        }
      }
      for (const k of S2.rk) { k.t -= dt; if (k.t <= 0) { const u = uAt(k.r, k.c); if (u && !(u.air > 0)) harm(u, 300); sfx.current('boom'); puff(cxOf(k.c), fyOf(k.r) - 20, 24, ['#FFFFFF', '#FFD65C', '#F2604E'], 120); S2.shake = Math.max(S2.shake, 0.35); } } S2.rk = S2.rk.filter(k => k.t > 0);
      S2.u = S2.u.filter(u => u.hp > 0); S2.f = S2.f.filter(f => f.hp > 0);
      if (S2.lan <= 0) { sfx.current('bad'); return fin.current(false, 'The lanterns went out', S2.kiteLost ? `You stopped ${S2.kills} enemies. Kites fly over ninjas, so put an Arrow Monkey in their lane or ring the gong.` : `You stopped ${S2.kills} enemies. Next time, put a Chi Panda down early and a Shield Frog in front.`); }
      if (S2.wave >= WAVES.length && !S2.q.length && !S2.f.length) { sfx.current('win'); return fin.current(true, 'You saved the lanterns!', `You stopped ${S2.kills} enemies and kept ${S2.lan} of 3 lanterns lit.`); }
    }

    /* player actions */
    const no = t => { say(t); sfx.current('no'); ui(); return false; };
    function place(k, r, c) {
      const D = N[k];
      if (S2.chi < D.cost) return no(`${D.n} costs ${D.cost} chi. Answer questions to get more!`);
      if (S2.cds[k] > 0) return no(`${D.n} needs a few more seconds.`);
      if (uAt(r, c)) return no('A ninja is already standing there.');
      const hp = k === 'kame' ? LV.kame[0] : D.hp; S2.chi -= D.cost; S2.cds[k] = D.cd; S2.u.push({ id: S2.id++, k, r, c, lv: 1, spent: D.cost, hp, mx: hp, cd: k === 'boro' ? 0.8 : 0.4, at: k === 'boro' ? 0.8 : 0, fl: 0, air: 0, pop: 0.35, fx: cxOf(c), fy: fyOf(r) });
      poof(cxOf(c), fyOf(r) - 20, 0.7); sfx.current('place'); S2.sel = null; ui(); return true;
    }
    const upFor = u => N[u.k].up[u.lv - 1];
    function upgrade() { const u = S2.u.find(u => u.id === S2.pk), n = u && upFor(u); if (!n) return; if (S2.chi < n[0]) return no(`That costs ${n[0]} chi.`); S2.chi -= n[0]; u.spent += n[0]; u.lv++; if (u.k === 'kame') u.hp = u.mx = LV.kame[u.lv - 1]; u.pop = 0.4; puff(cxOf(u.c), fyOf(u.r) - 40, 16, ['#FFD65C', '#fff'], 90); pop(cxOf(u.c), fyOf(u.r) - 92, 'Level ' + u.lv + '!', '#8A5200'); sfx.current('up'); ui(); }
    function leap(u, r, c) { if (S2.chi < 25) return no('Moving costs 25 chi.'); S2.chi -= 25; u.fx = cxOf(u.c); u.fy = fyOf(u.r); u.r = r; u.c = c; u.air = 0.4; S2.pk = null; S2.mv = 0; sfx.current('leap'); ui(); }
    const refund = u => Math.max(5, Math.round(u.spent * 0.5 * u.hp / u.mx / 5) * 5);
    function recall() { const u = S2.u.find(u => u.id === S2.pk); if (!u) return; const v = refund(u); S2.chi += v; pop(cxOf(u.c), fyOf(u.r) - 60, '+' + v); poof(cxOf(u.c), fyOf(u.r) - 30); S2.u = S2.u.filter(x => x !== u); S2.pk = null; sfx.current('chi'); ui(); }
    function gong() { if (S2.gong < 100 || g.over) return; S2.gong = 0; S2.ring = 0.8; S2.shake = 0.5; sfx.current('gong'); for (const f of S2.f.slice()) { hurt(f, 70, 'gong'); f.stun = 1.8; f.ice = 0; f.x = Math.min(W + 20, f.x + (F[f.k].boss ? 25 : 100)); } ui(); }
    function act(r, c) {
      if (!S2.started || S2.paused || g.over) return; const u = uAt(r, c);
      if (S2.sel) { place(S2.sel, r, c); return; }
      if (S2.pk != null) { const p = S2.u.find(v => v.id === S2.pk); if (p && !u && S2.mv) { leap(p, r, c); return; } if (p && u === p) { S2.pk = null; ui(); return; } }
      S2.mv = 0; S2.pk = u && u.k !== 'boro' ? u.id : null; if (!u) say('Pick a ninja from the cards first.', 2.5); ui();
    }
    const pickCard = k => { if (!S2.started || S2.paused || g.over) return; QI.audioCtx(); S2.pk = null; S2.mv = 0; S2.sel = S2.sel === k ? null : k; if (S2.sel && S2.chi < N[k].cost) say(`${N[k].n} costs ${N[k].cost} chi. Answer questions to get more!`, 3); ui(); };
    nd.api = { place, upgrade, gong, pick: id => { S2.pk = id; } };   // for the tests that check how hard the game is

    /* what a beginner should do next. card: tap this ninja. cell: tap this square */
    const guide = (() => {
      if (!S2.started || S2.paused || g.over || S2.noteT > 0) return null;
      const has = k => S2.u.some(u => u.k === k), can = k => S2.chi >= N[k].cost && !(S2.cds[k] > 0), front = S2.f.find(f => !F[f.k].fly) || S2.q[0], row = front ? Math.min(front.r, 3) : 1;
      const step = (k, r, c, a, b) => S2.sel === k ? { cell: [r, c], t: b } : S2.sel ? null : { card: k, t: a };
      if (!has('ren')) { if (can('ren')) return step('ren', row, 1, 'Tap Star Cat.', 'Now tap the square with the hand.'); return { t: 'Answer questions to get chi. You need 100 for Star Cat.' }; }
      if (!has('moku') && S2.wave < 4 && can('moku')) { const r = [0, 1, 2, 3].find(r => !uAt(r, 0)); if (r !== undefined) return step('moku', r, 0, 'Tap Chi Panda. It gives you extra chi.', 'Tap this square, back where it\u2019s safe.'); }
      const open = S2.f.find(f => !F[f.k].boss && !F[f.k].fly && f.x < W - 60 && !S2.u.some(u => u.r === f.r && ['ren', 'yuki', 'sora', 'kame'].includes(u.k)));
      if (open && can('ren')) { const c = [1, 2, 0, 3].find(c => !uAt(open.r, c) && cxOf(c) < open.x - 60); if (c !== undefined) return step('ren', open.r, c, `Nobody is guarding lane ${open.r + 1}! Tap Star Cat.`, 'Tap this square.'); }
      const fly = S2.f.concat(S2.q).find(f => f.k === 'kite' && !S2.u.some(u => u.r === f.r && u.k === 'sora')); if (fly && can('sora')) { const c = [0, 1, 2, 3].find(c => !uAt(fly.r, c)); if (c !== undefined) return step('sora', fly.r, c, `A kite is in lane ${fly.r + 1}. Only Arrow Monkey can hit it.`, 'Tap this square.'); }
      return null;
    })();
    const gd = useRef(null); gd.current = guide;

    /* drawing */
    function draw(gx, t) {
      const L = S2, gu = gd.current; gx.save();
      if (L.shake > 0 && !QI.calm) gx.translate(R(-4, 4) * L.shake, R(-4, 4) * L.shake);
      if (bgRef.current) gx.drawImage(bgRef.current, 0, 0, W, H);
      for (let i = 0; i < 3; i++) lantern(gx, 43, LANT[i], i < L.lan, t, i);
      // a lane with someone close and nobody guarding it glows red
      for (let r = 0; r < ROWS; r++) if (L.f.some(f => f.r === r && !F[f.k].boss && f.x < X0 + CW * 3.2) && !L.u.some(u => u.r === r && u.k !== 'moku')) { gx.fillStyle = `rgba(224,70,60,${0.16 + (QI.calm ? 0.06 : 0.1 * Math.abs(Math.sin(t * 4)))})`; gx.fillRect(X0, Y0 + r * RH, W - X0, RH); }
      const aim = L.cur || L.hov, p = L.pk != null && L.u.find(u => u.id === L.pk), kind = L.sel || (p && L.mv && p.k), show = kind || (p && p.k);
      const cellBox = (r, c, m = 5) => rr(gx, X0 + c * CW + m, Y0 + r * RH + m, CW - m * 2, RH - m * 2, 14);
      if (kind) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!uAt(r, c)) { cellBox(r, c, 7); gx.fillStyle = 'rgba(91,194,76,.38)'; gx.fill(); A.line(gx, '#2E8A35', 2.6); gx.stroke(); }
      // where it reaches: down the lane, or all around
      const at = aim && kind && !uAt(...aim) ? aim : p ? [p.r, p.c] : gu && gu.cell;
      if (at && show) { const [r, c] = at, how = N[show].reach; gx.fillStyle = 'rgba(255,214,92,.45)'; if (how === 'lane') { gx.fillRect(cxOf(c) + 26, Y0 + r * RH + 26, W - cxOf(c) - 26, RH - 52); A.line(gx, '#B87600', 4); for (let x = cxOf(c) + 60 + (t * 60 % 46); x < W - 10; x += 46) { gx.beginPath(); gx.moveTo(x - 7, Y0 + r * RH + RH / 2 - 9); gx.lineTo(x + 3, Y0 + r * RH + RH / 2); gx.lineTo(x - 7, Y0 + r * RH + RH / 2 + 9); gx.stroke(); } } if (how === 'blast') { const c0 = Math.max(0, c - 1), c1 = Math.min(COLS - 1, c + 1), r0 = Math.max(0, r - 1), r1 = Math.min(ROWS - 1, r + 1); gx.fillRect(X0 + c0 * CW, Y0 + r0 * RH, (c1 - c0 + 1) * CW, (r1 - r0 + 1) * RH); } }
      if (p) { cellBox(p.r, p.c, 4); A.line(gx, '#FFB21F', 5); gx.stroke(); }
      if (aim) { const [r, c] = aim, occ = uAt(r, c), bad = kind && occ && occ !== p; cellBox(r, c, 4); A.line(gx, bad ? '#C2342B' : '#fff', 5); gx.stroke(); if (kind && !occ) { gx.globalAlpha = 0.65; gx.save(); gx.translate(cxOf(c), fyOf(r)); A.ninja(gx, { k: kind, at: 0, lv: p ? p.lv : 1, hp: 1, mx: 1 }, t); gx.restore(); gx.globalAlpha = 1; } }
      for (const k of L.rk) { const x = cxOf(k.c), y = fyOf(k.r) - 30, z = 22 + k.t * 7; A.line(gx, '#C2342B', 5); A.circ(gx, x, y, z); gx.stroke(); gx.beginPath(); gx.moveTo(x - z - 6, y); gx.lineTo(x - 8, y); gx.moveTo(x + 8, y); gx.lineTo(x + z + 6, y); gx.moveTo(x, y - z - 6); gx.lineTo(x, y - 8); gx.moveTo(x, y + 8); gx.lineTo(x, y + z + 6); gx.stroke(); if (k.t < 0.25) { A.line(gx, '#fff', 14); gx.beginPath(); gx.arc(x, y, 46, -2.6, -2.6 + (0.25 - k.t) * 16); gx.stroke(); } }
      const bar = (x, y, w, f, col) => { rr(gx, x - w / 2 - 2, y - 2, w + 4, 11, 5); gx.fillStyle = INK; gx.fill(); rr(gx, x - w / 2, y, Math.max(3, w * Math.max(0, f)), 7, 3.5); gx.fillStyle = col; gx.fill(); };
      const all = L.u.map(u => ({ o: u, y: fyOf(u.r), n: 1 })).concat(L.f.map(f => ({ o: f, y: f.y + 0.1 }))).sort((a, b) => a.y - b.y || (a.n ? -1 : 1));
      for (const { o, n } of all) {
        if (n) {
          let x = cxOf(o.c) - 4, y = fyOf(o.r), q = 0; if (o.air > 0) { q = o.air / 0.4; x += (o.fx - x) * q; y += (o.fy - y) * q; }
          gx.save(); gx.translate(x, y - Math.sin(Math.PI * q) * 44); A.ninja(gx, o, t); gx.restore(); if (o.hp < o.mx && !(o.air > 0)) bar(x, y + (o.lv > 1 ? 9 : 2), 48, o.hp / o.mx, '#5BC24C');
        } else {
          const D = F[o.k]; gx.save(); gx.translate(o.x, o.y); gx.scale(D.boss ? 1.15 : 1.1, D.boss ? 1.15 : 1.1); A.foe(gx, o, t, D.fly); gx.restore();
          if (o.stun > 0) for (let k = 0; k < 3; k++) A.star(gx, o.x + Math.cos(t * 6 + k * 2.1) * 20, o.y - (D.boss ? 250 : D.fly ? 120 : 92) + Math.sin(t * 6 + k * 2.1) * 5, 7, t * 3);
          if (o.buff && !QI.calm) { gx.fillStyle = '#C0392B'; gx.font = '900 20px "Londrina Solid", sans-serif'; gx.fillText('\u266A', o.x + 26, o.y - 70 - Math.abs(Math.sin(t * 6)) * 10); }
          if (D.boss) { rr(gx, W / 2 - 172, 8, 344, 26, 13); gx.fillStyle = INK; gx.fill(); rr(gx, W / 2 - 167, 13, Math.max(8, 334 * o.hp / o.mx), 16, 8); gx.fillStyle = '#E0463C'; gx.fill(); gx.fillStyle = '#fff'; gx.font = '900 15px "Londrina Solid", sans-serif'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('Iron Shogun', W / 2, 21.5); }
          else if (o.hp < o.mx) bar(o.x, o.y + 3, o.k === 'mini' ? 30 : 48, o.hp / o.mx, '#E0463C');
        }
      }
      for (const s of L.s) {
        gx.globalAlpha = 0.5; A.line(gx, s.k === 'ice' ? '#7FD8FF' : '#fff', 6); gx.beginPath(); gx.moveTo(s.x - 44, s.y); gx.lineTo(s.x - 16, s.y); gx.stroke(); gx.globalAlpha = 1;
        if (s.k === 'star') A.star(gx, s.x, s.y, 14, s.a); else if (s.k === 'ice') A.shard(gx, s.x, s.y, 1.15); else A.arrow(gx, s.x, s.y);
      }
      if (L.blast) { const q = 1 - L.blast.t / 0.45; gx.globalAlpha = 1 - q; A.circ(gx, L.blast.x, L.blast.y, 30 + q * 120); A.fill(gx, '#FF8A3D', 0); A.circ(gx, L.blast.x, L.blast.y, 18 + q * 84); A.fill(gx, '#FFD65C', 0); gx.globalAlpha = 1; }
      for (const p of L.fx) { gx.globalAlpha = Math.min(1, p.l * 3); A.circ(gx, p.x, p.y, p.cloud ? p.z * (1.3 - p.l * 0.6) : p.z); gx.fillStyle = p.c; gx.fill(); if (p.cloud) { A.line(gx, 'rgba(43,42,58,.35)', 2); gx.stroke(); } gx.globalAlpha = 1; }
      for (const w of L.w) { const x = w.x + Math.sin(w.p) * 14, y = w.y; gx.globalAlpha = 0.35; A.circ(gx, x, y, 25); gx.fillStyle = '#5EEAD4'; gx.fill(); gx.globalAlpha = 1; A.circ(gx, x, y, 16); A.fill(gx, '#5EEAD4', 3); gx.fillStyle = INK; gx.font = '900 14px "Londrina Solid", sans-serif'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('+10', x, y + 1); }
      // who is about to walk in, and where
      for (const q of L.q) if (q.at - L.t < 3) { const y = fyOf(q.r) - 32, b = QI.calm ? 0 : Math.sin(t * 7) * 4; gx.save(); gx.translate(W - 26 + b, y); gx.beginPath(); gx.moveTo(14, -20); gx.lineTo(-16, 0); gx.lineTo(14, 20); gx.closePath(); A.fill(gx, '#E0463C', 3.4); gx.fillStyle = '#fff'; gx.font = '900 20px "Londrina Solid", sans-serif'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText('!', 3, 1); gx.restore(); }
      if (L.ring > 0) { const q = (0.8 - L.ring) / 0.8 * 800; A.line(gx, `rgba(255,178,31,${L.ring})`, 14); gx.beginPath(); gx.ellipse(43, H / 2, q, q * 0.75, 0, 0, TAU); gx.stroke(); }
      gx.textAlign = 'center'; gx.textBaseline = 'middle';
      for (const p of L.pops) if (!p.hud) { gx.globalAlpha = Math.min(1, p.l * 2); gx.font = '900 26px "Londrina Solid", sans-serif'; A.line(gx, '#fff', 7); gx.strokeText(p.s, p.x, p.y); gx.fillStyle = p.c; gx.fillText(p.s, p.x, p.y); gx.globalAlpha = 1; }
      if (gu && gu.cell) { const [r, c] = gu.cell; cellBox(r, c, 5 + (QI.calm ? 0 : Math.sin(t * 6) * 2)); A.line(gx, '#FFB21F', 6); gx.stroke(); hand(gx, cxOf(c), Y0 + r * RH + 22, QI.calm ? 0 : t); }
      if (L.banner) { gx.globalAlpha = Math.min(1, L.banner.t * 3); gx.font = '900 40px "Londrina Solid", sans-serif'; const w = gx.measureText(L.banner.s).width + 70; rr(gx, W / 2 - w / 2 + 30, 190, w, 70, 20); A.fill(gx, L.banner.bad ? '#C2342B' : '#FFD65C', 4); gx.fillStyle = L.banner.bad ? '#fff' : INK; gx.fillText(L.banner.s, W / 2 + 30, 227); gx.globalAlpha = 1; }
      gx.restore();
    }

    /* loop and sizing */
    useEffect(() => {
      const cv = cvRef.current; let raf = 0, last = performance.now(), lastUi = 0;
      const size = () => { const d = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 600; cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d); const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height; const bg = b.getContext('2d'); bg.scale(cv.width / W, cv.height / H); drawBg(bg); bgRef.current = b; };
      size(); const ro = new ResizeObserver(size); ro.observe(cv);
      const gx = cv.getContext('2d');
      const frame = now => {
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; const t = now / 1000;
        const running = S2.started && !S2.paused && !g.over && !document.hidden;
        if (running) tick(dt);
        if (running || !S2.started) { for (const p of S2.fx) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.cloud) p.vy += 160 * dt; } S2.fx = S2.fx.filter(p => p.l > 0); for (const p of S2.pops) { p.l -= dt; p.y -= 26 * dt; } S2.pops = S2.pops.filter(p => p.l > 0); if (S2.banner) { S2.banner.t -= dt; if (S2.banner.t <= 0) S2.banner = null; } S2.shake = Math.max(0, S2.shake - dt * 1.6); S2.ring = Math.max(0, S2.ring - dt); }
        gx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); gx.clearRect(0, 0, W, H); draw(gx, t);
        if (now - lastUi > 160) { lastUi = now; force(x => x + 1); }
        if (!g.over) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return () => { cancelAnimationFrame(raf); ro.disconnect(); };
    }, []);

    const pos = e => { const b = cvRef.current.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
    const cell = (x, y) => { const c = Math.floor((x - X0) / CW), r = Math.floor((y - Y0) / RH); return r >= 0 && r < ROWS && c >= 0 && c < COLS ? [r, c] : null; };
    const onDown = e => {
      QI.audioCtx(); S2.cur = null; if (!S2.started || S2.paused || g.over) return; const [x, y] = pos(e);
      const w = S2.w.find(w => Math.hypot(w.x + Math.sin(w.p) * 14 - x, w.y - y) < 34); if (w) { S2.w = S2.w.filter(v => v !== w); S2.chi += 10; pop(w.x, w.y - 8, '+10'); sfx.current('chi'); return; }
      const k = cell(x, y); if (k) act(k[0], k[1]); else { S2.sel = null; S2.pk = null; S2.mv = 0; ui(); }
    };
    const onKey = e => {
      const k = e.key.toLowerCase(); if (!S2.started || g.over) return;
      if (k === 'g') { gong(); e.preventDefault(); }
      else if (k === 'escape') { S2.sel = S2.pk = null; S2.mv = 0; ui(); }
      else if (k.startsWith('arrow')) { const c = S2.cur || [1, 1]; S2.cur = [Math.max(0, Math.min(ROWS - 1, c[0] + (k === 'arrowdown') - (k === 'arrowup'))), Math.max(0, Math.min(COLS - 1, c[1] + (k === 'arrowright') - (k === 'arrowleft')))]; const u = uAt(...S2.cur), f = S2.f.filter(f => inRow(f, S2.cur[0])).length; say(`Lane ${S2.cur[0] + 1}, square ${S2.cur[1] + 1}: ${u ? N[u.k].n : 'empty'}. ${f ? f + (f === 1 ? ' enemy' : ' enemies') + ' in this lane.' : 'No enemies in this lane.'}`, 3); e.preventDefault(); }
      else if ((k === 'enter' || k === ' ') && S2.cur) { act(S2.cur[0], S2.cur[1]); e.preventDefault(); }
    };
    // drag a card onto the board
    const drag = useRef(null), lastDrag = useRef(0);
    useEffect(() => {
      const mv = e => { const d = drag.current; if (!d) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) { d.m = 1; S2.sel = d.k; S2.hov = cell(...pos(e)); } };
      const upE = e => { const d = drag.current; drag.current = null; if (d && d.m) { const k = cell(...pos(e)); if (k) place(d.k, k[0], k[1]); else S2.sel = null; S2.hov = null; lastDrag.current = performance.now(); } };
      addEventListener('pointermove', mv); addEventListener('pointerup', upE);
      return () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upE); };
    }, []);

    const p = S2.pk != null && S2.u.find(u => u.id === S2.pk), info = S2.sel || (p && p.k), D = info && N[info], next = p && upFor(p);
    const boss = S2.f.some(f => f.k === 'boss');
    const coach = !S2.started ? '' : S2.noteT > 0 ? S2.note : guide ? guide.t : S2.gong >= 100 ? 'The gong is ready! Ring it to push every enemy back.' : boss ? 'A red target means a sword is coming. Tap that ninja, then Move.' : S2.chi >= 175 ? 'You have lots of chi. Add a ninja, or tap one to make it stronger.' : 'Answer questions to get more chi.';
    const wl = S2.wave === 0 ? 'Get ready' : S2.wave === WAVES.length ? 'Last wave' : `Wave ${S2.wave} of ${WAVES.length}`, hudPop = S2.pops.filter(p => p.hud).slice(-1)[0];
    const pause = v => { S2.paused = v; ui(); };
    const Pips = ({ n, l }) => html`<span className="flex items-center gap-1.5 text-base"><span className="w-[66px]">${l}</span><span className="flex gap-0.5" role="img" aria-label=${`${l} ${n} of 5`}>${[1, 2, 3, 4, 5].map(i => html`<span key=${i} className=${cx('w-4 h-3 rounded-[4px] border-2 border-ink', i <= n ? 'bg-sun' : 'bg-white')}></span>`)}</span></span>`;
    const chiDot = html`<span className="inline-block w-[1em] h-[1em] rounded-full bg-[#5EEAD4] border-2 border-ink align-[-.12em]" aria-hidden="true"></span>`;

    return html`<div className="card p-2.5 sm:p-4 grid grid-cols-1 gap-2.5 sm:gap-3">
      <div className="flex items-center gap-2">
        <span key=${hudPop ? hudPop.id : 'c'} className=${cx('relative h-12 px-2 sm:px-3 rounded-xl bg-[#DDFBF5] border-[3px] border-ink text-ink letter text-2xl sm:text-3xl shrink-0 leading-none flex items-center gap-2 tabular-nums', hudPop && 'bump')} aria-label=${S2.chi + ' chi'}><span className="text-2xl leading-none">${chiDot}</span>${S2.chi}<span className="text-lg">chi</span>
          ${hudPop && html`<span key=${hudPop.id} className="absolute top-3 left-full ml-1 z-10 px-1.5 rounded-lg bg-white border-2 border-ink letter text-xl leading-tight text-[#0F6E66] float-up">${hudPop.s}</span>`}</span>
        <div className="flex-1 min-w-0 h-12 px-2 sm:px-3 rounded-xl bg-foam grid content-center"><div className="flex justify-between gap-2 text-base leading-none text-ink"><b className="whitespace-nowrap"><span className="max-sm:hidden">${wl}</span><span className="sm:hidden">${wl.replace(' of ', '/')}</span></b><span className="truncate max-sm:hidden">${S2.kills} stopped</span></div><div className="h-2.5 mt-1.5 rounded-full bg-white border-2 border-ink overflow-hidden"><div className="h-full bg-[#E0463C] transition-[width] duration-500" style=${{ width: Math.min(100, S2.wave / WAVES.length * 100) + '%' }}></div></div></div>
        <button type="button" onClick=${gong} disabled=${S2.gong < 100} className=${cx('relative overflow-hidden h-12 px-3 rounded-xl border-[3px] border-ink letter text-xl focus-ring', S2.gong >= 100 ? 'bg-sun text-ink pulse-ring' : 'bg-white text-ink')} aria-label=${S2.gong >= 100 ? 'Ring the gong (G)' : `Gong, ${Math.floor(S2.gong)} percent ready`}><span className="absolute inset-y-0 left-0 bg-sun/60" style=${{ width: S2.gong + '%' }}></span><span className="relative flex items-center gap-1.5"><${QI.Icon} n="Bell" size=${20} /><span className="max-sm:hidden">Gong</span></span></button>
        <button type="button" onClick=${() => pause(!S2.paused)} disabled=${!S2.started} className="w-12 h-12 rounded-xl border-[3px] border-ink grid place-items-center bg-white text-ink focus-ring disabled:opacity-40" aria-label=${S2.paused ? 'Resume' : 'Pause'}><${QI.Icon} n=${S2.paused ? 'Play' : 'Pause'} size=${20} /></button>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:gap-3 lg:grid-cols-[minmax(0,1fr)_236px] items-start"><div className="relative nd-board mx-auto w-full rounded-2xl overflow-hidden border-[3px] border-ink bg-[#F0DBAE]">
        <canvas ref=${cvRef} tabIndex="0" onPointerDown=${onDown} onPointerMove=${e => { S2.hov = e.pointerType === 'touch' ? null : cell(...pos(e)); }} onPointerLeave=${() => { S2.hov = null; }} onKeyDown=${onKey} className="block w-full aspect-[760/430] touch-none cursor-pointer focus-ring" role="application" aria-label="Ninja Defense board, four lanes of seven squares. Arrow keys move, Enter picks a square, G rings the gong."></canvas>
        ${S2.meet && !g.over && html`<div key=${S2.meet.k} className="absolute right-2 top-2 max-w-[62%] sm:max-w-[330px] inked !border-[3px] bg-white text-ink pl-1 pr-3 py-1 flex items-center gap-2 pop-in pointer-events-none" role="status"><${QI.FoePic} k=${S2.meet.k} className="w-12 h-12 sm:w-16 sm:h-16 shrink-0" /><span className="leading-tight min-w-0"><b className="block text-lg sm:text-xl leading-none">${F[S2.meet.k].n}</b><span className="text-sm sm:text-base leading-tight">${F[S2.meet.k].does}</span></span></div>`}
        ${!S2.started && html`<div className="absolute inset-0 grid place-items-center p-2 bg-ink/45 fade-in"><div className="inked !border-4 bg-white p-3 sm:p-6 max-w-md text-center grid gap-2 sm:gap-4 pop-in justify-items-center">
          <h2 className="max-sm:hidden letter text-4xl text-ink leading-none">Ninja Defense</h2>
          <p className="text-lg sm:text-2xl leading-tight text-ink">Right answers give you <b>chi</b>. Use chi to add ninjas. Don\u2019t let the toys reach your lanterns!</p>
          <${QI.Btn} kind="yellow" size="lg" icon="Play" onClick=${() => { QI.audioCtx(); S2.started = true; ui(); cvRef.current && cvRef.current.focus({ preventScroll: true }); }}>Let's go!</${QI.Btn}>
        </div></div>`}
        ${S2.started && S2.paused && !g.over && html`<div className="absolute inset-0 grid place-items-center bg-ink/45"><${QI.Btn} kind="yellow" size="lg" icon="Play" onClick=${() => pause(false)}>Resume</${QI.Btn}></div>`}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-2 gap-2">${NK.map(k => { const c = N[k], poor = S2.chi < c.cost, cd = (S2.cds[k] || 0) / c.cd, on = S2.sel === k, tip = guide && guide.card === k; return html`<button key=${k} type="button" onClick=${() => { if (performance.now() - lastDrag.current > 250) pickCard(k); }} onPointerDown=${e => { drag.current = { k, x: e.clientX, y: e.clientY }; }} aria-label=${`${c.job} ${c.n} ${c.cost} chi. ${c.does}`} aria-pressed=${on} className=${cx('relative rounded-2xl border-[3px] border-ink pb-1 grid justify-items-center content-start text-ink transition focus-ring touch-none', on ? 'bg-sun -translate-y-1' : 'bg-white hover:bg-foam', tip && 'ring-[5px] ring-[#FFB21F] nudge')}>
          <span className="w-full rounded-t-[13px] text-white text-base leading-none py-1 text-center" style=${{ background: c.jc }}>${c.job}</span>
          <${QI.NinjaPic} k=${k} className=${cx('w-11 h-11 sm:w-[60px] sm:h-[60px] nd-pic', poor && !on && 'opacity-60')} />
          <b className="text-base leading-none px-1 text-center">${c.n}</b>
          <span className=${cx('text-lg leading-tight tabular-nums whitespace-nowrap font-bold', poor ? 'text-[#C2342B]' : 'text-[#0F6E66]')}>${chiDot} ${c.cost}</span>
          ${cd > 0 && html`<span className="absolute inset-x-0 bottom-0 bg-ink/45 pointer-events-none rounded-b-[13px]" style=${{ height: cd * 100 + '%' }}></span>`}
          ${tip && html`<span className="absolute -bottom-3 -right-1 text-3xl pointer-events-none nudge" aria-hidden="true"><${QI.Pic} n="hand" size=${46} /></span>`}
        </button>`; })}</div></div>
      ${D ? html`<div className="inked !border-[3px] bg-foam px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-2 pop-in" role="status">
        <${QI.NinjaPic} k=${info} lv=${p ? p.lv : 1} className="w-16 h-16 shrink-0" />
        <div className="flex-1 min-w-[190px]"><b className="letter text-2xl leading-none text-ink">${D.n}</b>${p && html`<span className="ml-2 px-2 py-0.5 rounded-lg bg-sun border-2 border-ink text-base">Level ${p.lv}</span>`}<p className="text-lg leading-tight mt-0.5 text-ink">${D.does}</p><p className="text-lg leading-tight font-bold text-[#8A5200]">${S2.noteT > 0 ? S2.note : p ? (S2.mv ? 'Now tap a green square to move it there.' : '') : guide && guide.cell ? guide.t : 'Now tap a green square.'}</p></div>
        ${p ? html`<div className="flex flex-wrap gap-2">${next ? html`<${QI.Btn} kind="yellow" onClick=${upgrade} disabled=${S2.chi < next[0]}><span className="text-left leading-tight">Upgrade, ${next[0]} chi<span className="block text-sm">${next[1]}</span></span></${QI.Btn}>` : html`<span className="self-center text-lg font-bold">Top level!</span>`}<${QI.Btn} kind="white" onClick=${() => { S2.mv = S2.mv ? 0 : 1; ui(); }}><span className="text-left leading-tight">${S2.mv ? 'Don\u2019t move' : 'Move'}<span className="block text-sm">${S2.mv ? 'Stay here' : '25 chi'}</span></span></${QI.Btn}><${QI.Btn} kind="white" onClick=${recall}><span className="text-left leading-tight">Send home<span className="block text-sm">Get ${refund(p)} chi back</span></span></${QI.Btn}></div>`
        : html`<div className="grid gap-1 text-ink"><${Pips} n=${D.pw} l="Power" /><${Pips} n=${D.sp} l="Speed" /><${Pips} n=${D.hh} l="Strength" /></div>`}</div>`
      : html`<p className=${cx('min-h-[52px] rounded-xl px-3 py-2 flex items-center gap-2 text-lg sm:text-xl leading-tight text-ink', S2.noteT > 0 ? 'bg-[#FFE0D6]' : guide ? 'bg-sun' : 'bg-foam')} aria-live="polite"><button type="button" aria-label="Read this to me" onClick=${() => { try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(coach)); } catch (e) { } }} className="w-9 h-9 shrink-0 rounded-lg grid place-items-center hover:bg-white/50 focus-ring"><${QI.Icon} n="Volume2" size=${20} /></button><b className="font-bold">${coach || 'Press the yellow button to start.'}</b></p>`}
    </div>`;
  };
})();
