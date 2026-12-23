/* Class Island: the game modes. Solo games are against computer players. In a hosted game (LV) the others are real,
   and their scores come through app-net.js. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx, fmt, rand, pick, shuffle } = QI;

  /* ---------- shared bits ---------- */
  function Board({ players: all, val, unit, me, max }) {
    // a big class: show the top of the list, and always your own row
    const order = all.slice().sort((a, b) => val(b) - val(a)), mine = order.findIndex(p => p.me), sorted = order.length <= 10 ? order : mine < 9 ? order.slice(0, 9) : order.slice(0, 8).concat(order[mine]), players = all.length <= 10 ? all : sorted, top = max || Math.max(1, val(sorted[0]));
    const ROW = 52;
    return html`<div className="relative" style=${{ height: sorted.length * ROW + 'px' }}>
      ${players.map(p => { const r = sorted.indexOf(p); return html`<div key=${p.id} className=${cx('lb-row absolute inset-x-0 flex items-center gap-2.5 h-11 px-2.5 rounded-xl', p.me ? 'bg-brand/10 ring-2 ring-brand' : 'bg-slate-50')} style=${{ transform: `translateY(${r * ROW}px)` }}>
        <span className=${cx('w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-sm shrink-0', r === 0 ? 'bg-sun text-ink' : 'bg-white text-slate-600')}>${order.indexOf(p) + 1}</span>
        <${QI.Blook} id=${p.blook} className="w-9 h-9 shrink-0" /><span className="font-bold text-ink truncate flex-1 min-w-0">${p.me ? 'You' : p.n}</span>
        <span className="font-display font-bold text-ink tabular-nums">${fmt(val(p))}<span className="text-xs text-slate-600"> ${unit}</span></span>
      </div>`; })}
    </div>`;
  }
  /* small outlined props for the game scenes */
  const ROCK = '<svg viewBox="-2 -2 64 30" aria-hidden="true"><path d="M4 18 Q2 8 14 5 Q22 0 34 3 Q50 2 56 12 Q60 22 48 24 L12 24 Q5 24 4 18Z" fill="#9AA5B4" stroke="#3E4757" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 10 Q22 6 32 7.5" fill="none" stroke="#C6CED8" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const BOAT = c => `<svg viewBox="0 0 64 40" overflow="visible" aria-hidden="true"><g stroke="#2B2A3A" stroke-width="2.4" stroke-linejoin="round"><path d="M30 0 L30 26" stroke-linecap="round"/><path d="M33 3 Q52 14 34 24Z" fill="${c}"/><path d="M2 24 L62 24 Q58 38 44 38 L18 38 Q6 38 2 24Z" fill="#B5793F"/></g><path d="M10 29.5 L52 29.5" stroke="#8A5A2B" stroke-width="2" stroke-linecap="round"/></svg>`;
  const SAILS = ['#D9513F', '#FFD65C', '#FFFFFF', '#F2A93B', '#0F5F69', '#FFD65C', '#2A86C2', '#FFFFFF'];
  function chestSvg(open, good) {
    /* flat chest: each part is a base tone with a darker right/bottom side, no outlines */
    const glow = open ? `<circle cx="40" cy="38" r="30" fill="${good ? '#FFD65C' : '#FF8A7A'}" opacity=".35"/>` + (good ? [0, 1, 2, 3, 4].map(k => `<path d="M${22 + k * 9} 30 l-3 -${10 + (k % 2) * 6}" stroke="#FFF1B8" stroke-width="3" stroke-linecap="round"/>`).join('') : '') : '';
    const lid = open ? `<g transform="rotate(-24 14 34)"><path d="M10 34 Q10 14 40 14 Q70 14 70 34Z" fill="#A86E3E"/><path d="M10 34 Q10 14 37 14 Q63 14 64 34Z" fill="#C98B4E"/><rect x="36" y="26" width="8" height="8" rx="2" fill="#F5B700"/><rect x="36" y="26" width="6.5" height="6.8" rx="2" fill="#FFD65C"/></g>` : `<path d="M10 36 Q10 16 40 16 Q70 16 70 36Z" fill="#A86E3E"/><path d="M10 36 Q10 16 37 16 Q63 16 64 36Z" fill="#C98B4E"/><path d="M18 30 Q38 21 56 28" stroke="#E3AE72" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="35" y="30" width="10" height="11" rx="2.4" fill="#F5B700"/><rect x="35" y="30" width="8.2" height="9.6" rx="2.4" fill="#FFD65C"/>`;
    const inside = open ? `<ellipse cx="40" cy="38" rx="27" ry="6" fill="#5A3A2A"/>` + (good ? `<circle cx="30" cy="36" r="5" fill="#F5B700"/><circle cx="29" cy="35" r="4" fill="#FFD65C"/><circle cx="40" cy="33" r="5" fill="#F5B700"/><circle cx="39" cy="32" r="4" fill="#FFD65C"/><circle cx="50" cy="36" r="5" fill="#F5B700"/><circle cx="49" cy="35" r="4" fill="#FFD65C"/>` : `<path d="M34 34 q6 -8 12 0" stroke="#2B2A3A" stroke-width="2.6" fill="none" stroke-linecap="round"/>`) : '';
    return `<svg viewBox="0 0 80 72" overflow="visible" aria-hidden="true">${glow}<ellipse cx="40" cy="68" rx="30" ry="3.5" fill="#000" opacity=".14"/><rect x="10" y="36" width="60" height="30" rx="5" fill="#7E5233"/><rect x="10" y="36" width="55" height="26" rx="5" fill="#A0704A"/><path d="M12 46 H66" stroke="#7E5233" stroke-width="2.4"/><rect x="18" y="36" width="7" height="30" fill="#FFD65C"/><rect x="55" y="36" width="7" height="30" fill="#F5B700"/>${inside}${lid}</svg>`;
  }
  /* your own score, shown big above a leaderboard */
  function YouStrip({ me, val, unit, rank, n, bg, mono }) {
    return html`<div className="relative overflow-hidden rounded-2xl mb-4 p-3 pr-4 flex items-center gap-3 text-white" style=${{ background: bg, boxShadow: 'inset 0 -5px 0 rgba(0,0,0,.18), 0 6px 14px -6px rgba(45,48,71,.35)' }}>
      <span className="w-14 h-14 rounded-2xl bg-white/15 grid place-items-center shrink-0"><${QI.Blook} id=${me.blook} className="w-12 h-12 bob" /></span>
      <div className="min-w-0 flex-1"><div className=${cx('text-sm font-bold', mono ? 'text-[#FFD65C]' : 'text-white/80')}>You</div><div key=${val} className=${cx('font-display font-bold text-3xl leading-none tabular-nums bump w-fit', mono && 'text-[#FFD65C]')}>${fmt(val)} <span className="text-base font-semibold opacity-80">${unit}</span></div></div>
      <div className="text-right shrink-0"><div className="font-display font-bold text-3xl leading-none">#${rank}</div><div className="text-sm font-bold text-white/75">of ${n}</div></div>
    </div>`;
  }
  /* Treasure Dive: a beach whose gold pile grows with your gold */
  function treasureScene(gold, blook) {
    const lv = gold <= 0 ? 0 : Math.min(6, 1 + Math.floor(Math.log2(1 + gold / 40)));
    let coins = '';
    const rows = [[7, 0], [5, 1], [4, 2], [3, 3], [2, 4], [1, 5]].slice(0, lv);
    rows.forEach(([n, r]) => { for (let k = 0; k < n; k++) { const x = 200 + (k - (n - 1) / 2) * 15, y = 150 - r * 9; coins += `<ellipse cx="${x}" cy="${y + 1.2}" rx="9" ry="5.5" fill="#FFD65C" stroke="#7A5200" stroke-width="1.8"/><ellipse cx="${x - 1}" cy="${y}" rx="4.4" ry="2.2" fill="none" stroke="#C48A12" stroke-width="1.2"/>`; } });
    const top = 150 - Math.max(0, lv - 1) * 9 - (lv ? 4 : -4);
    const gems = lv >= 3 ? `<path d="M168 ${152 - 9} l6 -7 l6 7 l-6 7Z" fill="#FF6B6B"/><path d="M174 ${152 - 16} l6 7 l-6 7Z" fill="#D94848"/><path d="M226 ${152 - 18} l5 -6 l5 6 l-5 6Z" fill="#2A86C2"/><path d="M231 ${152 - 24} l5 6 l-5 6Z" fill="#2F74D8"/>` : '';
    const waves = Array.from({ length: 20 }, (_, i) => `q10 -5 20 0`).join(' ');
    const K = '#2B2A3A';
    return `<svg viewBox="0 0 400 170" aria-hidden="true"><rect width="400" height="170" fill="#FFD65C"/><circle cx="330" cy="40" r="22" fill="#FFF1B8" stroke="${K}" stroke-width="3"/>
      <g transform="translate(110 44) scale(.42)">${A.hand.cloud(1)}</g>
      <path d="M-6 92 ${waves} V140 H-6Z" fill="#1C9BB5" stroke="${K}" stroke-width="3"/><path d="M60 106 q8 -5 16 0 t16 0 M250 104 q8 -5 16 0 t16 0" fill="none" stroke="#9ADCE0" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-10 174 L-10 129 Q80 110 200 118 Q320 110 410 132 L410 174Z" fill="#F3CF86" stroke="#81652F" stroke-width="3"/>
      <path d="M58 152 q4 -3 8 0 M108 160 q4 -3 8 0 M286 156 q4 -3 8 0 M346 162 q4 -3 8 0" stroke="#A8864A" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${A.itemAt(52, 140, 58, 'palm')}${A.itemAt(350, 148, 46, 'chest')}
      ${coins}${gems}${A.blookAt(200, top, lv ? 50 : 56, blook)}
    </svg>`;
  }
  /* ---------- treasure chests ---------- */
  function chestOptions(me, bots, right, kind) {
    const richest = bots.slice().sort((a, b) => b.gold - a.gold)[0] || {}, other = pick(bots) || {}, alone = !bots.length || !richest.gold;
    const base = () => Math.round((20 + right * 9) * (0.6 + Math.random() * 0.9) / 5) * 5;
    const pool = [[50, () => ({ t: 'gain', v: base() })], [50, () => ({ t: 'gain', v: base() })], [12, () => ({ t: 'double' })], [14, () => ({ t: 'steal', who: richest.id, n: richest.n })], [7, () => ({ t: 'swap', who: other.id, n: other.n })], [8, () => ({ t: 'lose' })], [9, () => ({ t: 'none' })]].filter(x => !(kind || alone) || !['steal', 'swap'].includes(x[1]().t));
    const out = [];
    while (out.length < 3) { const total = pool.reduce((a, p) => a + p[0], 0); let x = Math.random() * total; for (const p of pool) { x -= p[0]; if (x <= 0) { out.push(p[1]()); break; } } }
    if (!out.some(o => ['gain', 'double', 'steal'].includes(o.t))) out[0] = { t: 'gain', v: base() };
    return shuffle(out);
  }
  const chestText = o => o.t === 'gain' ? `+${o.v} gold` : o.t === 'double' ? 'Double gold!' : o.t === 'steal' ? `Take 25% from ${o.n}` : o.t === 'swap' ? `Swap gold with ${o.n}` : o.t === 'lose' ? 'Lose 25%' : 'Nothing';
  const PW = ['PICKLE', 'TACO', 'WAFFLE', 'ROCKET', 'PENGUIN', 'COOKIE', 'DRAGON', 'PIZZA', 'BANANA', 'MUFFIN', 'LLAMA', 'GALAXY', 'NOODLE', 'PUMPKIN', 'CACTUS', 'BUBBLES', 'TURTLE', 'COMET', 'NACHO', 'PIXEL'];
  const pw = () => pick(PW) + rand(10, 99);
  const chestGood = o => ['gain', 'double', 'steal'].includes(o.t) || (o.t === 'swap');

  const LAVA_PADS = Array.from({ length: 8 }, (_, k) => [10 + k * 11.4, k % 2 ? 47 : 56]);

  QI.GameScreen = function GameScreen() {
    const { S, up, go, toast, sfx } = QI.useApp();
    const G0 = S.ctx.game || { setId: S.sets[0].id, mode: 'classic', solo: true, back: 'play' };
    const set = QI.findSet(S, G0.setId), mode = QI.modeOf(G0.mode), M = mode.id;
    const isStudent = S.auth && S.auth.role === 'student';
    // LV: a real game, with the other players and the clock coming from the teacher's page
    const LV = !!G0.live, net = QI.useNet(ev => LV && hear.current(ev)), hear = useRef(() => {});
    const [run, setRun] = useState(0);
    const deck = useMemo(() => QI.makeDeck(set), [run]);
    const [q, setQ] = useState(() => deck());
    const [phase, setPhase] = useState('q');
    const [msg, setMsg] = useState(null);
    const [res, setRes] = useState(null);
    const [popStreak, setPopStreak] = useState(null);
    useEffect(() => { if (!popStreak) return; const t = setTimeout(() => setPopStreak(null), 1300); return () => clearTimeout(t); }, [popStreak && popStreak.id]);
    const [, force] = useState(0);
    QI.useMusic(!res && M !== 'tower');
    const st = useRef(null);
    const myBlook = LV && net.me ? net.me.b : isStudent ? S.me.blook : 'owl', myName = LV && net.me ? net.me.n : isStudent ? S.me.name : 'You';
    if (!st.current || st.current.run !== run) {
      const roster = (S.roster.length >= 7 ? S.roster : D.ROSTER).filter(r => r.n !== myName);
      const bots = LV ? [] : (G0.solo ? shuffle(roster).slice(0, 7).map(r => ({ id: r.id, n: QI.funName(), blook: r.blook, acc: 0.55 + Math.random() * 0.35 })) : shuffle(roster).slice(0, 7).map(r => ({ id: r.id, n: r.n, blook: r.blook, acc: r.acc })));
      const me = { id: 'me', n: myName, blook: myBlook, me: true, acc: 1 };
      const all = [me].concat(bots);
      all.forEach(p => { p.score = 0; p.gold = 0; p.pos = 0; p.up = true; p.hit = null; p.pw = pw(); });
      me.pw = null; const s0 = LV ? net.start : 0; me.score = me.gold = me.pos = s0;
      st.current = { run, all, me, bots, right: 0, tries: 0, streak: 0, best: 0, n: 0, left: M === 'treasure' || M === 'hack' ? 120 : 0, hk: null, pwOpts: [pw(), pw(), pw()], round: 1, lava: 82, hp: 720, max: 720, shield: 100, chest: null, over: false,
        nd: QI.ninjaState(), trek: QI.trekState(), cs: QI.caseState(), tw: QI.stackState(), bank: s0, nr: 0, dmg: 0 };
      if (LV) { st.current.left = net.left; st.current.cs.pts = s0; if (M === 'boss') st.current.hp = st.current.max = 0; }
      if (M === 'trek' && phase === 'q') setPhase('path');
    }
    const kind = LV ? net.opt.ns : QI.noSteal(S), g = st.current, me = g.me, refresh = () => force(x => x + 1);
    const live = useRef(q); live.current = q;
    /* ----- a real game: my score goes out, everyone else's comes in ----- */
    const mine = () => M === 'classic' ? me.score : M === 'trek' ? g.bank + g.trek.loot : M === 'case' ? g.cs.pts : M === 'stack' ? g.bank + g.tw.floors.length : M === 'tower' ? g.bank + g.nd.kills : M === 'race' ? me.pos : M === 'lava' ? g.bank + g.right : M === 'boss' ? g.bank + g.dmg : me.gold;
    const share = () => { if (!LV || g.over) return; if (['trek', 'case', 'stack'].includes(M)) me.gold = mine(); net.put(mine(), M === 'lava' ? (me.up ? 1 : 0) : M === 'boss' ? (me.hit === false ? 0 : 1) : 1, M === 'hack' ? me.pw : undefined); };
    useEffect(share);
    useEffect(() => { if (!LV) return; const t = setInterval(share, 1000); return () => clearInterval(t); }, [run]);
    hear.current = ev => {
      if (ev.t === 'board') {
        const old = new Map(g.bots.map(b => [b.id, b]));
        g.bots = net.rows.filter(r => r.id !== net.me.id).map(r => Object.assign(old.get(r.id) || { id: r.id }, { n: r.n, blook: r.blook, score: r.s, gold: r.s, pos: r.s, up: !!r.x, hit: r.s || !r.x ? !!r.x : null, pw: r.pw }));
        g.all = [me].concat(g.bots); g.left = net.left; if (net.boss) { g.hp = net.boss.hp; g.max = net.boss.max; g.shield = net.boss.shield; }
      }
      if (g.over) { if (ev.t === 'lobby') { up(s => { s.ctx.joinStep = 'wait'; }); go('join'); } return; }
      if (ev.t === 'lost') { const v = Math.min(ev.v, me.gold); me.gold -= v; if (v) { sfx('bad'); toast(`${ev.by} took ${fmt(v)} ${M === 'hack' ? 'bits' : 'gold'} from you!`, 'bad'); } share(); }
      if (ev.t === 'setto') { me.gold = ev.v; toast(`${ev.by} swapped gold with you! You have ${fmt(ev.v)} now.`); share(); }
      if (ev.t === 'end') { const r = ev.rank || g.all.length, of = Math.max(ev.of, 1); if (M === 'boss') finish(ev.won, ev.won ? 'Storm defeated!' : g.shield <= 0 ? 'The shield broke' : 'Time\u2019s up', ev.won ? 'The class blew the storm cloud away.' : 'The storm got through this time.'); else finish(r <= 3, placeTitle(r), `You came ${nth(r)} of ${of} with ${fmt(mine())} ${mode.unit}.`); }
      if (ev.t === 'hostgone') finish(false, 'The game ended', 'Your teacher\u2019s page closed or lost its connection. Your answers still count.');
      if (ev.t === 'no') { settle(false); toast(QI.Net.WHY[ev.why], 'bad'); g.over = true; out(); }
      if (ev.t === 'lobby') { settle(false); g.over = true; up(s => { s.ctx.joinStep = 'wait'; }); go('join'); }
    };
    const nth = r => r + (r % 100 > 10 && r % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][r % 10] || 'th');
    const endIn = (f, ms) => { g.ending = true; setTimeout(() => { if (st.current === g) f(); }, ms); };
    // a question you miss comes back a few questions later, which is when trying again helps most
    const deal = () => { const i = (g.redo || []).findIndex(r => g.n >= r.at); if (i < 0) return deck(); const r = g.redo.splice(i, 1)[0]; return { ...QI.deal(r.src), again: true }; };
    const nextQ = () => { if (g.over || g.ending || g.tw.live) return; if (LV && M === 'trek' && (g.trek.at >= 8 || g.trek.sup <= 0)) { g.bank += g.trek.loot; g.trek = QI.trekState(); } setQ(deal()); setPhase(M === 'trek' && !g.trek.cur ? 'path' : 'q'); setMsg(null); if (M === 'lava') g.round++; refresh(); };
    // move on after a moment, unless the player already pressed Next; wait longer when there's a reason to read
    const nextIn = (ms, ok) => { const k = live.current.key; setTimeout(() => { if (st.current === g && live.current.key === k) nextQ(); }, !ok && q.x ? Math.max(ms, 1500 + q.x.length * 45) : ms); };
    const settle = (win, quiet) => {
      const answers = g.answers || []; if (!isStudent || !answers.length || g.paid || (LV && !net.opt.rw)) return null; g.paid = true;
      const keep = M === 'case' ? s => { s.me.cases = (s.me.cases || 0) + g.cs.solved; } : M === 'stack' ? s => { s.me.stack = Math.max(s.me.stack || 0, g.tw.floors.length); } : () => {};
      const pay = QI.payout(S.me, { answers, win, best: g.best, subject: set.subject });
      up(s => QI.withTrophies(s, () => { keep(s); QI.record(s, { answers, set, mode: M, win, best: g.best, pay, hw: G0.hw, cls: G0.cls }); }, quiet ? null : toast));
      return pay;
    };

    const finish = (win, title, sub) => {
      if (g.over) return; g.over = true; const had = QI.earned(S.me);
      let note = 'Teacher preview: no rewards are saved.'; const answers = g.answers || [], pay = settle(win, true);
      if (isStudent) {
        const bits = []; if (pay) {
          const lv0 = QI.levelOf(S.me.xp), lv1 = QI.levelOf(S.me.xp + pay.xp);
          if (pay.streakBonus) bits.push(`Best streak: ${g.best} in a row.`);
          if (lv1 > lv0) bits.push(A.tierOf(lv1) > A.tierOf(lv0) ? `Level ${lv1}! Your island is now a ${A.SIZES[A.tierOf(lv1) - 1][1]}!` : `Level up! You're level ${lv1}.`);
          if (pay.capped) bits.push('You reached today\u2019s coin limit. XP and materials still count.');
          const hw = G0.hw && S.assign.find(x => x.id === G0.hw); if (hw) { const left = QI.hwLeft(S, hw) - answers.length; bits.push(left > 0 ? `Homework: ${left} more ${left === 1 ? 'question' : 'questions'} to go.` : 'Homework done!'); }
        } if (LV && !net.opt.rw) bits.push('Your teacher turned island rewards off for this game.'); note = bits.join(' ');
      }
      if (win && QI.calm !== true) setTimeout(() => sfx('fanfare'), 250);
      sfx(win ? 'win' : 'pop');
      setRes({ win, title, sub, right: g.right, tries: g.tries, tokens: pay ? pay.coins : 0, xp: pay ? pay.xp : 0, note, mats: pay && pay.mats, blook: myBlook, log: answers.map(a => ({ q: a.q, pick: a.pick, right: a.right, ok: a.ok, x: a.x })), fix: LV && !net.opt.show ? [] : answers.filter(a => !a.ok).map(a => a.src), live: LV, isStudent, xp0: S.me.xp, had });
    };
    const rank = val => g.all.slice().sort((a, b) => val(b) - val(a)).indexOf(me) + 1;
    const placeTitle = r => r === 1 ? 'You won!' : r === 2 ? '2nd place!' : r === 3 ? '3rd place!' : `${nth(r)} place`;

    /* ----- answers ----- */
    const onPick = (ok, i, left, typed) => {
      g.tries++; g.n++; (g.answers = g.answers || []).push({ src: q.src, q: q.q, pick: typed || (q.opts[i] || {}).t || '', right: q.right, ok, x: q.x, lv: q.lv });
      if (ok) { g.right++; g.streak++; g.best = Math.max(g.best, g.streak); if ([3, 5, 8, 12, 20].includes(g.streak)) { setPopStreak({ n: g.streak, id: Math.random() }); sfx('cheer'); } } else g.streak = 0;
      if (!ok && !(g.redo = g.redo || []).some(r => r.src === q.src)) g.redo.push({ src: q.src, at: g.n + 3 });
      if (LV) net.tell({ t: 'a', i: set.questions.indexOf(q.src), ok });
      const bots = LV ? [] : g.bots;
      if (M === 'classic') {
        if (ok) me.score += 500 + Math.round((left || 0) / q.t * 500);
        bots.forEach(b => { if (Math.random() < b.acc) b.score += 500 + rand(0, 450); });
        setMsg(ok ? { good: true, t: `Right! +${500 + Math.round((left || 0) / q.t * 500)} points` } : { good: false, t: 'Not this time.' });
        setPhase('after');
        if (!LV && g.n >= 10) endIn(() => { const r = rank(p => p.score); finish(r <= 3, placeTitle(r), `You scored ${me.score.toLocaleString()} points.`); }, 1300);
        else nextIn(1800, ok);
      }
      if (M === 'trek') {
        const r = QI.trekAnswer(g.trek, ok); me.gold = g.trek.loot; bots.forEach(b => { if (Math.random() < b.acc) b.gold += rand(6, 20); });
        setMsg(r); setPhase('after');
        if (LV) {
          // everyone keeps exploring until the teacher's clock runs out
          if (r.won || r.over || g.trek.at >= 8) { const got = g.trek.loot; setMsg({ good: !r.over, t: r.over ? `Out of supplies! Your ${got} treasure is safe. Setting off again.` : `You reached the temple with ${got} treasure! Setting off again.` }); const trip = g.trek; setTimeout(() => { if (st.current === g && !g.over && g.trek === trip) nextQ(); }, 1900); }
          else nextIn(1400, ok);
        } else if (r.won || r.over) endIn(() => finish(!!r.won || g.trek.at >= 8, r.over ? 'Out of supplies!' : 'You crossed the island!', `You found ${g.trek.loot} treasure and reached ${g.trek.at >= 8 ? 'the temple' : `stop ${g.trek.at} of 8`}.`), !ok && q.x ? 1500 + q.x.length * 45 : 1500);
        else if (!ok && g.trek.at >= 8) endIn(() => finish(true, 'You reached the temple!', `You found ${g.trek.loot} treasure.`), 1800);
        else nextIn(1400, ok);
      }
      if (M === 'case') {
        bots.forEach(b => { if (Math.random() < b.acc * 0.3) b.gold += rand(60, 110); });
        if (ok) { const known = new Set(g.cs.clues.filter(x => !x.not).map(x => x.k)); if (known.size >= 4) { setMsg({ good: true, t: 'Every witness has told you what they know.' }); g.acc = false; setPhase('think'); } else { setMsg(null); setPhase('ask'); sfx('pop'); } } else { setMsg({ good: false, t: 'The witness walked away.' }); setPhase('after'); if (!LV && g.n >= CASEQ) endIn(caseEnd, !ok && q.x ? 1500 + q.x.length * 45 : 1500); else nextIn(1500, ok); }
      }
      if (M === 'stack') {
        bots.forEach(b => { if (!b.gold) b.gold = 1; if (Math.random() < b.acc * 0.86) b.gold++; });
        if (ok) { QI.stackLoad(g.tw); setMsg(null); setPhase('drop'); } else { const lost = QI.stackGust(g.tw); me.gold = g.tw.floors.length; setMsg({ good: false, t: lost ? 'A gust of wind took the top floor!' : 'A gust of wind! Your tower held.' }); setPhase('after'); towerNext(1400, ok); }
      }
      if (M === 'treasure') {
        if (ok) { g.chest = { opts: chestOptions(me, g.bots, g.right, kind), picked: null }; setPhase('chest'); }
        else { setMsg({ good: false, t: 'No chest this time.' }); setPhase('after'); nextIn(1300, ok); }
      }
      if (M === 'hack') {
        if (ok) { const v = () => Math.round((40 + g.right * 14) * (0.6 + Math.random() * 0.9) / 5) * 5; g.hk = { stage: 'pick', opts: shuffle([{ t: 'gain', v: v() }, { t: 'gain', v: v() }, g.bots.some(b => b.pw) ? { t: 'hack' } : { t: 'gain', v: v() }]) }; setPhase('chest'); }
        else { setMsg({ good: false, t: 'No bits this time.' }); setPhase('after'); nextIn(1300, ok); }
      }
      if (M === 'race') {
        if (ok) { me.pos += 1 + (g.streak % 3 === 0 ? 1 : 0); }
        setMsg(ok ? { good: true, t: g.streak % 3 === 0 ? 'Right! Streak boost: +2' : 'Right! +1' } : { good: false, t: 'Your boat waits a turn.' });
        setPhase('after');
        if (LV) { if (ok && !net.opt.goal && me.pos > 0 && me.pos % 12 < 1 + (g.streak % 3 === 0 ? 1 : 0)) setMsg({ good: true, t: `You reached the island! Lap ${Math.floor(me.pos / 12) + 1} starts now.` }); nextIn(1100, ok); }
        else if (me.pos >= 12) { me.pos = 12; endIn(() => finish(true, 'You won the race!', 'You reached the island first.'), 700); }
        else nextIn(1100, ok);
      }
      if (M === 'lava') {
        const was = me.up; if (was && !ok) me.up = false; else if (!was && ok) me.up = true;
        let fell = 0, climbed = 0;
        bots.forEach(b => { if (b.up && Math.random() > b.acc * 0.9) { b.up = false; fell++; } else if (!b.up && Math.random() < b.acc * 0.7) { b.up = true; climbed++; } });
        g.lava = Math.max(60, g.lava - 2.6);
        const mine = was ? (ok ? 'You stayed on your rock!' : 'You fell in the lava!') : (ok ? 'You climbed out!' : 'Still in the lava.');
        setMsg({ good: ok, t: `${mine}${fell ? ` ${fell} fell in.` : ''}${climbed ? ` ${climbed} climbed out.` : ''}` });
        setPhase('after');
        const standing = g.all.filter(p => p.up).length;
        if (LV) nextIn(1300, ok); else if (!standing) endIn(() => finish(false, 'The lava won', 'Everyone fell in at once.'), 900);
        else if (g.round >= 8) endIn(() => finish(me.up, me.up ? 'You survived!' : 'So close!', `${standing} of ${g.all.length} were still on the rocks.`), 900);
        else nextIn(1500, ok);
      }
      if (M === 'boss') {
        if (LV) { const d = ok ? 10 + (g.streak % 3 === 0 ? 5 : 0) : 0; g.dmg += d; me.hit = ok; g.lastDmg = d; g.lastMiss = ok ? 0 : 1; g.fx = Date.now(); setMsg(ok ? { good: true, t: `You hit the storm for ${d}!` } : { good: false, t: 'You missed, so the class shield took a hit.' }); setPhase('after'); nextIn(1300, ok); refresh(); return; }
        let dmg = ok ? 30 : 0, miss = ok ? 0 : 1; me.hit = ok;
        bots.forEach(b => { b.hit = Math.random() < b.acc; if (b.hit) dmg += 12; else miss++; });
        g.hp -= dmg; g.shield -= miss * 5; g.lastDmg = dmg; g.lastMiss = miss; g.fx = Date.now();
        setMsg({ good: ok, t: `The class hit the storm for ${dmg}.${miss ? ` ${miss} missed, so the shield took ${miss * 5}.` : ''}` });
        setPhase('after');
        if (g.hp <= 0) { g.hp = 0; endIn(() => finish(true, 'Storm defeated!', 'The class blew the storm cloud away.'), 900); }
        else if (g.shield <= 0) { g.shield = 0; endIn(() => finish(false, 'The shield broke', 'The storm got through this time.'), 900); }
        else nextIn(1500, ok);
      }
      if (M === 'tower') {
        const bonus = ok && g.streak % 3 === 0 ? 25 : 0;
        if (ok) QI.ninjaGain(g.nd, 50 + bonus);
        setMsg(ok ? { good: true, t: bonus ? 'Right! +75 chi (streak bonus)' : 'Right! +50 chi' } : { good: false, t: 'No chi this time.' });
        setPhase('after'); nextIn(900, ok);
      }
      refresh();
    };
    /* ----- Detective Cove: ask, think, accuse ----- */
    const CASEQ = 14, caseEnd = () => { const r = rank(p => p.gold); finish(g.cs.solved > 0 && r <= 4, g.cs.solved ? `${g.cs.solved} ${g.cs.solved === 1 ? 'case' : 'cases'} solved!` : 'The thief got away', g.cs.solved ? `${fmt(g.cs.pts)} points. You came ${['1st', '2nd', '3rd'][r - 1] || r + 'th'}.` : 'You\u2019ll catch them next time.'); };
    const caseAsk = k => { const c = QI.caseAsk(g.cs, k); sfx('coin'); setMsg({ good: true, t: c.text }); g.acc = false; setPhase('think'); refresh(); };
    const caseAccuse = id => { const r = QI.caseAccuse(g.cs, id); g.acc = false; sfx(r.ok ? 'fanfare' : 'bad'); if (r.ok) { me.gold = g.cs.pts; setMsg({ good: true, t: `Got them! +${r.p} points` }); } else setMsg({ good: false, t: `It wasn\u2019t ${D.BLOOKS[id].n}. ${r.why}` }); setPhase('think'); refresh(); };
    const caseGo = () => { if (g.cs.done) QI.caseNext(g.cs); if (!LV && (g.cs.solved >= 3 || g.n >= CASEQ)) { caseEnd(); return; } nextQ(); };
    /* ----- Tower Up: the floor lands where you let go ----- */
    const STACKQ = 12, towerDrop = () => { const r = QI.stackDrop(g.tw); if (!r) return; me.gold = g.tw.floors.length; sfx(r.miss ? 'bad' : r.perfect ? 'win' : 'coin'); setMsg(r.miss ? { good: false, t: 'Missed! That floor is in the sea.' } : r.perfect ? { good: true, t: r.perfect > 1 ? 'Perfect again! Your tower gets wider.' : 'Perfect! Right on top.' } : { good: true, t: 'It\u2019s up! The edge fell off.' }); setPhase('after'); refresh(); towerNext(1000, true); };
    const towerNext = (ms, ok) => { if (LV) { const top = g.tw.floors[g.tw.floors.length - 1]; if (top.w < 40) top.w = 40; } if (!LV && g.n >= STACKQ) endIn(() => { const f = g.tw.floors.length, r = rank(p => p.gold); finish(r <= 3, f >= 12 ? 'What a tower!' : placeTitle(r), `Your tower is ${f} floors high.`); }, ms + 300); else nextIn(ms, ok); };
    const openChest = k => {
      const c = g.chest; if (!c || c.picked !== null) return;
      c.picked = k; const o = c.opts[k];
      if (o.t === 'gain') me.gold += o.v;
      if (o.t === 'double') me.gold = Math.max(me.gold * 2, 20);
      if (o.t === 'lose') me.gold = Math.round(me.gold * 0.75);
      if (o.t === 'steal') { const b = g.all.find(p => p.id === o.who) || { gold: 0 }, take = Math.round(b.gold * 0.25); b.gold -= take; me.gold += take; o.got = take; if (LV) net.tell({ t: 'steal', to: o.who, v: take }); }
      if (o.t === 'swap') { const b = g.all.find(p => p.id === o.who); if (b) { if (LV) net.tell({ t: 'swap', to: o.who, v: me.gold }); [b.gold, me.gold] = [me.gold, b.gold]; } }
      sfx(chestGood(o) ? 'coin' : 'bad'); refresh();
      setTimeout(() => { if (st.current === g) { g.chest = null; nextQ(); } }, 1500);
    };

    const hackPick = o => {
      if (o.t === 'gain') { me.gold += o.v; sfx('coin'); setMsg({ good: true, t: `+${o.v} bits` }); g.hk = null; setPhase('after'); refresh(); nextIn(900, true); return; }
      g.hk = { stage: 'target' }; sfx('pop'); refresh();
    };
    const hackTarget = b => { g.hk = { stage: 'guess', target: b, guesses: shuffle([b.pw, pw(), pw()]) }; sfx('pop'); refresh(); };
    const hackGuess = w => {
      const b = g.hk.target;
      if (w === b.pw) { const take = Math.max(10, Math.round(b.gold * 0.2)); if (!kind) { b.gold = Math.max(0, b.gold - take); if (LV) net.tell({ t: 'steal', to: b.id, v: take }); } me.gold += take; sfx('win'); setMsg({ good: true, t: `Hacked! ${b.n}\u2019s password was ${b.pw}. ${kind ? `You earned ${take} bits, and nobody lost any.` : `You took ${take} bits.`}` }); }
      else { sfx('bad'); setMsg({ good: false, t: `Wrong password. ${b.n}\u2019s bits are safe.` }); }
      g.hk = null; setPhase('after'); refresh(); nextIn(1600, true);
    };

    /* ----- timers ----- */
    useEffect(() => {
      if (LV || (M !== 'treasure' && M !== 'race' && M !== 'hack')) return;
      const t = setInterval(() => {
        if (g.over || document.hidden) return;
        if (M === 'hack' && g.me.pw) {
          g.left--;
          g.bots.forEach(b => { if (Math.random() < b.acc * 0.4) b.gold += Math.round((30 + Math.random() * 60) * (1 + g.n / 12)); });
          if (!kind && Math.random() < 0.06 && me.gold > 60) { const b = pick(g.bots); if (Math.random() < 0.33) { const take = Math.round(me.gold * 0.15); me.gold -= take; b.gold += take; toast(`${b.n} guessed your password and took ${take} bits!`, 'bad'); } else toast(`${b.n} tried to hack you. Your password held!`, 'good'); }
          if (g.left <= 0) { const r = rank(p => p.gold); finish(r <= 3, placeTitle(r), `You ended with ${me.gold.toLocaleString()} bits.`); }
        }
        if (M === 'treasure') {
          g.left--;
          g.bots.forEach(b => { if (Math.random() < b.acc * 0.4) b.gold += Math.round((15 + Math.random() * 45) * (1 + g.n / 12)); });
          if (!kind && Math.random() < 0.05 && me.gold > 40) { const b = pick(g.bots), take = Math.round(me.gold * 0.15); me.gold -= take; b.gold += take; toast(`${b.n} took ${take} gold from you!`, 'bad'); }
          if (g.left <= 0) { const r = rank(p => p.gold); finish(r <= 3, placeTitle(r), `You ended with ${me.gold.toLocaleString()} gold.`); }
        }
        if (M === 'race') {
          g.bots.forEach(b => { if (Math.random() < b.acc * 0.22) b.pos = Math.min(12, b.pos + 1); });
          const w = g.bots.find(b => b.pos >= 12);
          if (w && !g.over) { const r = rank(p => p.pos); finish(false, placeTitle(r), `${w.n} reached the island first.`); }
        }
        refresh();
      }, 1000);
      return () => clearInterval(t);
    }, [run]);

    const again = () => { setRes(null); st.current = null; setRun(r => r + 1); };
    useEffect(() => { if (run) { setQ(deck()); setPhase(M === 'trek' ? 'path' : 'q'); setMsg(null); } }, [run]);
    // someone who only typed a Game ID goes back to the front page, not into another student's home
    const out = () => { if (LV && S.auth && S.auth.guest) { try { sessionStorage.removeItem('class-island-guest'); } catch (e) { } up(s => { s.auth = null; s.route = 'home'; }); } else go(G0.back || (isStudent ? 'play' : 'sets')); };
    const leave = () => { if (!g.over) { const pay = settle(false); if (pay && pay.right) toast(`Saved: ${pay.right} right, +${pay.xp} XP.`, 'good'); } out(); };

    // Ninja Defense in a real game: when the lanterns go out you start a new garden, and the bots you stopped still count
    const again2 = (won) => { if (Date.now() - (g.re || 0) < 1500) return; g.re = Date.now(); g.bank += g.nd.kills; g.nd = Object.assign(QI.ninjaState(), { chi: 200 }); g.nr++; toast(won ? 'The lanterns held! Here comes a new garden.' : `The lanterns went dark. New garden!${g.bank ? ' The bots you stopped still count.' : ''}`, won ? 'good' : undefined); refresh(); };
    useEffect(() => { if (LV && M === 'tower' && g.nd.started) { g.nd.paused = net.paused; refresh(); } }, [net.paused]);

    /* ----- arena drawings ----- */
    const clockText = g.left === null || g.left === undefined ? `First to ${fmt(net.opt.goal || mode.goal)}` : `${Math.floor(Math.max(0, g.left) / 60)}:${String(Math.max(0, g.left) % 60).padStart(2, '0')}`;
    // the scenes have room for eight animals: you and the seven in front
    const crowd = g.all.length <= 8 ? g.all : [me].concat(g.bots.slice().sort((a, b) => b.pos - a.pos).slice(0, 7));
    const lap = LV && !net.opt.goal ? 12 : 0, raceEnd = LV && net.opt.goal || 12, along = p => lap ? p.pos % 12 / 12 : Math.min(1, p.pos / raceEnd);
    const arena = () => {
      if (M === 'classic') return html`<div className="card p-5"><${YouStrip} me=${me} val=${me.score} unit="points" rank=${rank(p => p.score)} n=${g.all.length} bg="#18808A" /><div className="flex items-center justify-between mb-3"><h2 className="font-display font-bold text-xl text-ink">Leaderboard</h2><span className="font-bold text-slate-600">Question ${LV ? g.n + (phase === 'q' ? 1 : 0) : Math.min(g.n + (phase === 'q' ? 1 : 0), 10) + ' of 10'}</span></div><${Board} players=${g.all} val=${p => p.score} unit="pts" /></div>`;
      if (M === 'trek') return html`<${QI.TrekMap} t=${g.trek} blook=${myBlook} board=${!G0.solo && html`<div className="px-4 pb-4"><${Board} players=${g.all} val=${p => p.gold} unit="" me=${me} /></div>`} />`;
      if (M === 'hack') return html`<div className="card p-4 sm:p-5"><div className="relative overflow-hidden rounded-2xl mb-4 bg-[#0B3F47] border-[3px] border-ink h-24 sm:h-28 scanlines" aria-hidden="true">
          ${[6, 18, 30, 44, 58, 70, 84, 94].map((x, k) => html`<span key=${k} className="absolute top-0 font-mono text-[11px] leading-[13px] text-[#FFD65C]/60 whitespace-pre code-rain" style=${{ left: x + '%', animationDelay: (k * -0.9) + 's', animationDuration: (5 + (k % 3)) + 's' }}>${'10110100101101001011'.split('').map((c, j) => (j * 7 + k) % 3 ? c : (1 - c)).join('\n')}</span>`)}
          <div className="absolute inset-0 grid place-items-center"><div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0B3F47]/85 border-2 border-[#FFD65C]/60"><span className="text-[#FFD65C] blink-cursor"><${QI.Icon} n="Lock" size=${20} /></span><span className="text-[#FFD65C] text-sm sm:text-base">${me.pw ? 'PASSWORD: ' + me.pw : 'PICK A PASSWORD'}<span className="blink-cursor">_</span></span></div></div>
        </div><${YouStrip} me=${me} val=${me.gold} unit="bits" rank=${rank(p => p.gold)} n=${g.all.length} bg="#0F5F69" mono /><div className="flex items-center justify-between mb-2"><h2 className="font-display font-bold text-xl text-ink">Bits</h2><span className=${cx('font-display font-bold text-xl tabular-nums flex items-center gap-1', g.left !== null && g.left <= 15 ? 'text-[#C43D3D]' : 'text-ink')}><${QI.Icon} n="Timer" />${clockText}</span></div><${Board} players=${g.all} val=${p => p.gold} unit="bits" /></div>`;
      if (M === 'treasure') return html`<div className="card overflow-hidden">
        <div className="relative">
          <${QI.Svg} svg=${treasureScene(me.gold, me.blook)} className="w-full aspect-[400/170] blink" label=${'Your treasure: ' + me.gold + ' gold'} />
          <span key=${'g' + me.gold} className="absolute left-3 top-3 h-11 sm:h-12 px-3 rounded-2xl bg-white border-[3px] border-ink flex items-center gap-1.5 font-display font-bold text-2xl text-ink tabular-nums bump"><span className="text-[#E5A800]"><${QI.Icon} n="Coins" size=${24} /></span>${fmt(me.gold)}</span>
          ${!LV && html`<span className=${cx('absolute right-3 top-3 h-11 sm:h-12 px-3 rounded-2xl border-[3px] border-ink flex items-center gap-1 font-display font-bold text-xl tabular-nums', g.left !== null && g.left <= 15 ? 'bg-coral text-white' : 'bg-white text-ink')}><${QI.Icon} n="Timer" size=${20} />${clockText}</span>`}
          <span className="absolute right-3 bottom-3 h-9 px-3 rounded-xl bg-ink/80 text-white font-display font-bold text-sm grid place-items-center">#${rank(p => p.gold)} of ${g.all.length}</span>
        </div>
        <div className="p-4 sm:p-5"><${Board} players=${g.all} val=${p => p.gold} unit="gold" /></div></div>`;
      if (M === 'race') return html`<div className="card p-3 sm:p-4"><div className="relative rounded-2xl overflow-hidden water">
          <div className="absolute right-[-5%] inset-y-[-4%] w-[16%] rounded-l-[45%] bg-[#F3CF86] border-l-4 border-[#81652F]"></div><div className="absolute right-[1%] inset-y-[8%] w-[6%] rounded-l-[40%] bg-[#6DBE55] border-l-4 border-[#28652E]"></div><div className="absolute right-[10.5%] inset-y-0 w-[6px]" style=${{ background: 'repeating-linear-gradient(180deg,#2B2A3A 0 8px,#fff 8px 16px)' }}></div><div className="absolute right-[5%] top-1 w-1 h-9 bg-[#8A5A34] rounded-full"></div><div className="absolute right-[5%] top-1 translate-x-1 w-6 h-4 bg-sun border-2 border-ink rounded-r-md flag"></div>
          ${crowd.map((p, i) => html`<div key=${p.id} className=${cx('relative h-14 sm:h-16 border-b-2 border-dashed border-white/50 last:border-0', p.me && 'bg-white/20')}>
            <span className=${cx('absolute left-1.5 top-1/2 -translate-y-1/2 text-sm sm:text-base leading-tight w-[68px] sm:w-[92px] truncate px-2 py-0.5 rounded-lg border-2 border-ink z-10', p.me ? 'bg-sun text-ink' : 'bg-white text-ink')}>${p.me ? 'You' : p.n}${lap && p.pos >= 12 ? `, lap ${Math.floor(p.pos / 12) + 1}` : ''}</span>
            <div className="absolute top-[44%] -translate-y-1/2 transition-[left] duration-700 ease-out" style=${{ left: `calc(${27 + along(p) * 59}% - 12px)` }}><div className=${cx('w-9 h-9 sm:w-12 sm:h-12 relative')}><span className="absolute -left-[46%] top-[70%] w-[30%] h-[3px] rounded-full bg-white/80"></span><span className="absolute -left-[34%] top-[86%] w-[22%] h-[3px] rounded-full bg-white/60"></span><${QI.Svg} svg=${BOAT(SAILS[i % SAILS.length])} className="absolute -left-[30%] -right-[30%] bottom-[-26%] rock-boat" /><${QI.Blook} id=${p.blook} className="relative w-full h-full bob" /></div></div>
          </div>`)}
        </div><p className="text-sm text-slate-600 font-semibold mt-2 px-1">${lap ? `You\u2019ve sailed ${me.pos} steps. The farthest boat wins when time runs out.` : `First to ${raceEnd} wins.`} Three right in a row gives a boost.${g.all.length > crowd.length ? ` Showing you and the 7 in front, out of ${g.all.length}.` : ''}</p></div>`;
      if (M === 'lava') return html`<div className="card p-3 sm:p-4"><div className="relative rounded-2xl overflow-hidden aspect-[400/240]" style=${{ background: '#FFD65C' }}>
          <${QI.Svg} svg=${'<svg viewBox="0 0 400 240" preserveAspectRatio="none"><g stroke="#2B2A3A" stroke-width="3" stroke-linejoin="round"><circle cx="346" cy="38" r="22" fill="#FFF1B8"/><path d="M-6 134 L60 56 L110 104 L180 34 L250 98 L306 58 L406 118 V246 H-6Z" fill="#2C9FA9"/><path d="M60 56 L78 74 L66 71 L56 82 L45 74Z M180 34 L202 55 L188 53 L176 66 L162 52Z" fill="#FFFFFF"/><path d="M-6 172 L90 120 L170 160 L260 118 L340 150 L406 130 V246 H-6Z" fill="#0F5F69"/></g><path d="M40 170 l26 -14 M210 168 l28 -14 M330 172 l24 -10" stroke="#18808A" stroke-width="4" stroke-linecap="round"/></svg>'} className="absolute inset-0" />
          ${LAVA_PADS.map(([x, y], i) => html`<${QI.Svg} key=${i} svg=${ROCK} className="absolute w-[12%] -translate-x-1/2 -translate-y-[30%]" style=${{ left: x + '%', top: y + '%' }} />`)}
          <div className="absolute inset-x-0 bottom-0 transition-[top] duration-700 lava" style=${{ top: g.lava + '%' }}></div>
          ${[12, 34, 58, 80].map((x, k) => html`<span key=${'b' + k} className="absolute w-2.5 h-2.5 rounded-full bg-[#FFD65C] bubble pointer-events-none" style=${{ left: x + '%', top: (g.lava + 4) + '%', animationDelay: k * 0.7 + 's' }}></span>`)}
          ${crowd.map((p, i) => { const [x, y] = LAVA_PADS[i]; return html`<div key=${p.id} className=${cx('absolute w-[9%] -translate-x-1/2 -translate-y-full transition-[top] duration-700', p.up ? 'ease-out' : 'ease-in')} style=${{ left: x + '%', top: (p.up ? y + 1 : g.lava + 7) + '%', zIndex: p.up ? 2 : 3 }}>
            ${p.me && html`<span className="absolute left-1/2 -top-1 -translate-x-1/2 -translate-y-full px-1.5 rounded-full bg-sun shadow-[inset_0_-2px_0_#E5A800] text-[10px] font-display font-bold text-ink whitespace-nowrap">You</span>`}
            <div className=${p.up ? 'bob' : 'lava-bob'}>${!p.up && html`<span className="absolute inset-x-[-14%] bottom-[2%] h-[34%] rounded-full bg-[#FF6B6B]" style=${{ boxShadow: 'inset -6px -4px 0 #D04242, inset 0 0 0 5px #fff' }}></span>`}<${QI.Blook} id=${p.blook} className="relative w-full aspect-square" /></div></div>`; })}
        </div><div className="flex justify-between text-sm font-bold text-slate-600 mt-2 px-1"><span>${LV ? `You survived ${mine()} ${mine() === 1 ? 'round' : 'rounds'}` : `Round ${Math.min(g.round, 8)} of 8`}</span><span>${g.all.filter(p => p.up).length} of ${g.all.length} on the rocks</span></div></div>`;
      if (M === 'boss') return html`<div className="card p-3 sm:p-4"><div className="relative rounded-2xl overflow-hidden aspect-[400/240]" style=${{ background: '#0F5F69' }}>
          <${QI.Svg} svg=${`<svg viewBox="0 0 400 240"><g fill="#fff" opacity=".18"><circle cx="40" cy="40" r="2"/><circle cx="90" cy="22" r="1.5"/><circle cx="330" cy="30" r="2"/><circle cx="370" cy="70" r="1.5"/><circle cx="60" cy="96" r="1.5"/></g><rect y="200" width="400" height="40" fill="#1C9BB5"/><path d="M0 200 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#2B2A3A" stroke-width="3"/>${A.land(200, 226, 150, 30, 101)}${A.itemAt(200, 214, 40, 'lighthouse')}${A.itemAt(146, 222, 34, 'windmill')}<path d="M40 232 A160 120 0 0 1 360 232" fill="#FFD65C" fill-opacity="${0.06 + g.shield / 100 * 0.12}"/><path d="M40 232 A160 120 0 0 1 360 232" fill="none" stroke="#FFD65C" stroke-width="${1.5 + g.shield / 100 * 3.5}"/>${g.shield < 70 ? '<path d="M110 150 l14 12 l-6 10 l12 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}${g.shield < 45 ? '<path d="M290 140 l-12 14 l8 8 l-14 10 M200 113 l4 14 l-8 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}${g.shield < 20 ? '<path d="M70 196 l18 -6 l2 12 l16 -4 M330 196 l-16 -8 l-4 12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`} className="absolute inset-0" />
          <div key=${g.fx} className="absolute left-1/2 top-[4%] w-[48%] -translate-x-1/2 boss-hit"><div className="float blink" style=${{ animationDuration: '3.2s' }}><${QI.Svg} svg=${`<svg viewBox="-60 -42 120 92" overflow="visible">${A.cloud(true)}</svg>`} className="w-full aspect-[120/92]" /></div></div>
          ${g.lastDmg ? html`<${QI.Svg} key=${'z' + g.fx} svg='<svg viewBox="0 0 40 120" preserveAspectRatio="none"><path d="M24 120 L12 70 L24 66 L10 20 L30 62 L18 66 L30 0" fill="#FFE27A"/><path d="M24 120 L12 70 L18 68 Z M10 20 L24 62 L20 64Z" fill="#FFF6CF"/></svg>' className="absolute left-[56%] top-[30%] w-[7%] h-[52%] bolt pointer-events-none" />` : ''}
          ${g.lastDmg ? html`<span key=${'f' + g.fx} className="absolute inset-0 bg-white pointer-events-none flash"></span>` : ''}
          ${g.lastDmg ? html`<span key=${'d' + g.fx} className="absolute right-[14%] top-[8%] font-display font-bold text-3xl text-white float-up" style=${{ textShadow: '0 3px 0 rgba(45,48,71,.55)' }}>-${g.lastDmg}</span>` : ''}
          ${g.lastMiss ? html`<div key=${'b' + g.fx} className="absolute left-1/2 top-[40%] w-[6%] -translate-x-1/2 bolt"><${QI.Svg} svg='<svg viewBox="0 0 40 60"><path d="M22 0 L8 30 L20 28 L12 60" stroke="#FFD65C" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>' className="w-full aspect-[2/3]" /></div>` : ''}
        </div>
        <div className="grid gap-2 mt-3 px-1">${[['Storm', (g.max ? g.hp / g.max * 100 : 100), '#D9513F', g.hp], ['Class shield', g.shield, '#2A86C2', g.shield]].map(([l, p, c, v]) => html`<div key=${l} className="grid grid-cols-[96px_1fr_44px] items-center gap-3 font-bold text-sm"><span className="text-ink">${l}</span><${QI.Bar} pct=${p} color=${c} label=${l} /><span className="text-right tabular-nums text-ink">${v}</span></div>`)}</div>
        <div className="flex flex-wrap gap-1.5 mt-3 px-1">${g.all.map(p => html`<span key=${p.id} className="w-10 h-10 rounded-full bg-slate-50 grid place-items-center" style=${{ boxShadow: `0 0 0 3px ${p.hit === null ? '#E2E8F0' : p.hit ? '#18808A' : '#D9513F'}` }} title=${(p.me ? 'You' : p.n) + (p.hit === null ? '' : p.hit ? ': hit' : ': missed')}><${QI.Blook} id=${p.blook} className="w-8 h-8" /></span>`)}</div></div>`;
      if (M === 'case') return html`<div className="grid gap-4"><${QI.CaseBoard} c=${g.cs} accuse=${phase === 'think' && g.acc} onAccuse=${caseAccuse} refresh=${refresh} />${!G0.solo && html`<div className="card p-4"><${Board} players=${g.all} val=${p => p.gold} unit="pts" /></div>`}</div>`;
      if (M === 'stack') return html`<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px] items-start"><${QI.StackBoard} s=${g.tw} onDrop=${towerDrop} /><div className="card p-3 hidden sm:block"><h2 className="font-bold text-xl text-ink mb-2 px-1">Tallest</h2><${Board} players=${g.all} val=${p => p.gold || 1} unit="" /></div></div>`;
      if (M === 'tower') return html`<div className="grid gap-4"><${QI.NinjaBoard} key=${run + '-' + g.nr} g=${g} onFinish=${LV ? again2 : finish} />${LV && html`<div className="card p-4"><${Board} players=${g.all} val=${p => p.me ? mine() : p.gold} unit="stopped" /></div>`}</div>`;
    };

    const chest = g.chest;
    return html`<div className="min-h-full"><${QI.Ground} route=${'g-' + M} />
      ${popStreak && html`<div key=${popStreak.id} className="fixed inset-x-0 top-24 z-40 grid place-items-center pointer-events-none"><div className="reveal-pop px-6 py-3 inked !border-4 bg-sun text-ink font-display font-bold text-3xl sm:text-5xl flex items-center gap-2"><span className="flame inline-flex"><${QI.Icon} n="Flame" size=${34} /></span>${popStreak.n} in a row!</div></div>`}
      <header className="bar bar-wave sticky top-0 z-30">
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 h-[68px] flex items-center gap-3">
          <${QI.Btn} kind="white" icon="X" onClick=${leave} label="Leave the game" className="!px-3" />
          <${QI.Pic} n=${mode.icon} size=${42} />
          <div className="min-w-0 flex-1"><h1 className="font-display font-bold text-xl text-ink leading-tight">${mode.n}</h1><p className="text-sm text-slate-600 font-semibold truncate">${set.title}${G0.solo ? (M === 'trek' ? '' : ', against computer players') : `, Game ID ${G0.code || ''}`}</p></div>
          ${LV && html`<span className=${cx('h-11 px-3 rounded-xl border-[3px] border-ink font-display font-bold text-lg flex items-center gap-1.5 tabular-nums shrink-0', g.left !== null && g.left <= 15 ? 'bg-coral text-white' : 'bg-white text-ink')}><${QI.Icon} n=${g.left === null ? 'Target' : 'Timer'} size=${20} />${clockText}</span>`}
          <span className="hidden sm:flex h-11 px-3 rounded-xl bg-green/10 text-leaf font-display font-bold items-center gap-1.5 tabular-nums"><${QI.Icon} n="Check" />${g.right} right</span>
          ${M === 'tower' && g.streak >= 2 && html`<span key=${'s' + g.streak} className="h-11 px-3 rounded-xl bg-coral/10 text-[#C43D3D] font-display font-bold flex items-center gap-1 tabular-nums bump" title=${g.streak + ' right in a row'}><span className="flame inline-flex"><${QI.Icon} n="Flame" /></span>${g.streak}</span>`}
        </div>
      </header>
      <main className=${cx('max-w-[1300px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 gap-5 items-start', M === 'tower' ? 'lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.3fr)]' : 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]')}>
        <div className="grid gap-3">
          ${M === 'hack' && !me.pw ? html`<div className="card p-6 grid gap-4 text-center"><${QI.Pic} n="KeyRound" size=${64} className="shrink-0 mx-auto" /><h2 className="font-display font-bold text-3xl text-ink">Pick your secret password</h2><p className="text-slate-600 font-semibold">Other players will try to guess it. Pick one and keep it secret!</p>
            <div className="grid sm:grid-cols-3 gap-3">${g.pwOpts.map(w => html`<button key=${w} type="button" onClick=${() => { me.pw = w; sfx('join'); refresh(); }} className="h-16 rounded-2xl bg-[#0F5F69] text-[#FFD65C] text-2xl hover:-translate-y-0.5 transition focus-ring shadow-[0_4px_0_#0B1018]">${w}</button>`)}</div></div>`
          : M === 'hack' && g.hk ? html`<div className="card p-6 grid gap-4 text-center">
            ${g.hk.stage === 'pick' && html`<h2 className="font-display font-bold text-3xl text-ink">Pick one</h2><div className="grid grid-cols-3 gap-2 sm:gap-3">${g.hk.opts.map((o, k) => html`<button key=${k} type="button" onClick=${() => hackPick(o)} className=${cx('rounded-3xl p-4 border-b-[6px] hover:-translate-y-1 transition focus-ring grid justify-items-center gap-2', o.t === 'hack' ? 'bg-[#0F5F69] border-black text-[#FFD65C]' : 'bg-green/10 border-green text-ink')}><${QI.Icon} n=${o.t === 'hack' ? 'KeyRound' : 'Coins'} size=${36} /><span className="font-display font-bold text-base sm:text-xl leading-tight break-words">${o.t === 'hack' ? 'Hack someone' : `+${o.v} bits`}</span></button>`)}</div>`}
            ${g.hk.stage === 'target' && html`<h2 className="font-display font-bold text-3xl text-ink">Who do you want to hack?</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">${g.bots.filter(b => b.pw).sort((a, b) => b.gold - a.gold).slice(0, 6).map(b => html`<button key=${b.id} type="button" onClick=${() => hackTarget(b)} className="card p-3 flex items-center gap-2 hover:-translate-y-0.5 hover:shadow-lift transition focus-ring text-left border-2 border-slate-100"><${QI.Blook} id=${b.blook} className="w-10 h-10 shrink-0" /><span className="min-w-0"><span className="block font-bold text-ink truncate">${b.n}</span><span className="block text-sm text-slate-600 font-bold tabular-nums">${fmt(b.gold)} bits</span></span></button>`)}</div>`}
            ${g.hk.stage === 'guess' && html`<h2 className="font-display font-bold text-3xl text-ink">Guess ${g.hk.target.n}\u2019s password</h2><p className="text-slate-600 font-semibold">One of these is right. ${kind ? 'Guess it and you earn a bonus. Nobody loses bits.' : 'Guess it and you take 20% of their bits.'}</p><div className="grid sm:grid-cols-3 gap-3">${g.hk.guesses.map(w => html`<button key=${w} type="button" onClick=${() => hackGuess(w)} className="h-16 rounded-2xl bg-[#0F5F69] text-[#FFD65C] text-2xl hover:-translate-y-0.5 transition focus-ring shadow-[0_4px_0_#0B1018]">${w}</button>`)}</div>`}
          </div>`
          : chest ? html`<div className="card p-6 grid gap-4 text-center"><h2 className="font-display font-bold text-3xl text-ink">${chest.picked === null ? 'Pick a chest!' : chestText(chest.opts[chest.picked])}</h2>
            <div className="grid grid-cols-3 gap-3">${chest.opts.map((o, k) => { const shown = chest.picked !== null; return html`<button key=${k} type="button" disabled=${shown} onClick=${() => openChest(k)} className=${cx('rounded-3xl p-3 border-b-[6px] transition focus-ring', shown ? (k === chest.picked ? (chestGood(o) ? 'bg-green/15 border-green' : 'bg-coral/15 border-coral') : 'bg-slate-50 border-slate-200 opacity-60') : 'bg-sun/20 border-[#E8B44A] hover:-translate-y-1 chest-wiggle')} style=${{ animationDelay: k * 0.15 + 's' }}>
              <${QI.Svg} svg=${chestSvg(shown, shown && chestGood(o))} className=${cx('w-full aspect-[80/72]', shown && k === chest.picked && 'reveal-pop')} /><span className="block font-display font-bold text-ink min-h-[3rem] leading-tight">${shown ? chestText(o) : 'Chest ' + (k + 1)}</span></button>`; })}</div>
            <p className="text-slate-600 font-semibold">${chest.picked === null ? 'Each chest hides something different.' : 'Here\u2019s what the other chests had.'}</p></div>`
          : M === 'case' && phase === 'ask' ? html`<${QI.CaseAsk} c=${g.cs} onAsk=${caseAsk} />`
          : M === 'case' && phase === 'think' ? html`<${QI.CaseThink} c=${g.cs} accuse=${g.acc} onName=${() => { g.acc = true; sfx('pop'); refresh(); }} onCancel=${() => { g.acc = false; refresh(); }} onNext=${caseGo} />`
          : M === 'stack' && phase === 'drop' ? html`<div className="card p-6 text-center grid gap-4 justify-items-center"><h2 className="letter text-4xl sm:text-5xl text-ink">Drop it!</h2><p className="text-lg text-slate-600">Wait until the floor is right over your tower.</p><button type="button" onPointerDown=${e => { e.preventDefault(); towerDrop(); }} onClick=${e => { if (!e.detail) towerDrop(); }} className="btn btn-yellow !h-20 !px-12 !text-3xl focus-ring">Drop</button></div>`
          : M === 'trek' && phase === 'path' ? html`<${QI.TrekChoose} t=${g.trek} onPick=${k => { sfx('pop'); QI.trekPick(g.trek, k); setMsg(null); setPhase('q'); refresh(); }} />`
          : html`${M !== 'tower' && html`<${QI.Track} log=${g.answers || []} streak=${g.streak} total=${LV ? undefined : { classic: 10, case: CASEQ, stack: STACKQ, lava: 8 }[M]} />`}<${QI.QuestionCard} q=${q} onPick=${onPick} locked=${phase !== 'q'} timer=${M === 'classic' && !(LV && net.paused)} hide=${LV && !net.opt.show} compact=${M === 'tower'} />`}
          ${msg && html`<div key=${msg.t} className=${cx('pop-in inked px-5 py-3.5 font-display font-bold text-lg sm:text-xl flex items-center gap-2', msg.good ? 'bg-sun text-ink' : 'bg-coral text-white')}><${QI.Icon} n=${msg.good ? 'CircleCheck' : 'Info'} />${msg.t}<span className="ml-auto">${phase === 'after' && !g.over && !g.ending && html`<button type="button" onClick=${nextQ} className="h-10 px-4 rounded-xl border-[3px] border-ink bg-white !text-ink text-base hover:bg-white/35 text-white font-bold text-sm focus-ring">Next</button>`}</span></div>`}
        </div>
        <div className=${cx('lg:sticky lg:top-24', ((M === 'stack' && phase === 'drop') || (M === 'case' && phase === 'think' && g.acc)) && 'max-lg:order-first')}>${arena()}</div>
      </main>
      ${LV && !res && (net.paused || net.state === 'lost') && html`<div className="fixed inset-0 z-[60] grid place-items-center p-6 fade-in" style=${{ background: 'rgba(15,60,68,.78)' }} role="alertdialog" aria-label=${net.state === 'lost' ? 'Reconnecting' : 'Paused'}><div className="text-center text-white grid gap-3 justify-items-center"><${QI.Float} blook=${myBlook} className="w-44" /><h2 className="ink-text letter text-5xl sm:text-6xl leading-none">${net.state === 'lost' ? 'Lost the connection' : 'Paused'}</h2><p className="text-2xl dots">${net.state === 'lost' ? 'Trying to get you back in' : 'Waiting for your teacher'}</p></div></div>`}
      ${res && html`<${QI.Results} res=${res} onAgain=${again} onBack=${leave} onFix=${() => go('study', { study: { kind: 'fix', qs: res.fix, back: G0.back || 'practice' } })} />`}
    </div>`;
  };
})();
