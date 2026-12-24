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
        <${QI.Blook} id=${p.blook} className="w-9 h-9 shrink-0" /><span className="font-bold text-ink flex-1 min-w-0 leading-none line-clamp-2 break-words">${p.me ? 'You' : QI.wrapName(p.n)}</span>
        <span className="font-display font-bold text-ink tabular-nums">${fmt(val(p))}${unit && html`<span className="text-sm text-slate-600"> ${unit}</span>`}</span>
      </div>`; })}
    </div>`;
  }
  /* small outlined props for the game scenes */
  const BOAT = c => `<svg viewBox="0 0 64 40" overflow="visible" aria-hidden="true"><g stroke="#2B2A3A" stroke-width="2.4" stroke-linejoin="round"><path d="M30 0 L30 26" stroke-linecap="round"/><path d="M33 3 Q52 14 34 24Z" fill="${c}"/><path d="M2 24 L62 24 Q58 38 44 38 L18 38 Q6 38 2 24Z" fill="#B5793F"/></g><path d="M10 29.5 L52 29.5" stroke="#8A5A2B" stroke-width="2" stroke-linecap="round"/></svg>`;
  const SAILS = ['#D9513F', '#FFD65C', '#FFFFFF', '#F2A93B', '#0F5F69', '#FFD65C', '#2A86C2', '#FFFFFF'];
  /* your own score, shown big above a leaderboard */
  function YouStrip({ me, val, unit, rank, n, bg, mono }) {
    return html`<div className="relative overflow-hidden rounded-2xl mb-4 p-3 pr-4 flex items-center gap-3 text-white" style=${{ background: bg, boxShadow: 'inset 0 -5px 0 rgba(0,0,0,.18), 0 6px 14px -6px rgba(45,48,71,.35)' }}>
      <span className="w-14 h-14 rounded-2xl bg-white/15 grid place-items-center shrink-0"><${QI.Blook} id=${me.blook} className="w-12 h-12 bob" /></span>
      <div className="min-w-0 flex-1"><div className=${cx('text-sm font-bold', mono ? 'text-[#FFD65C]' : 'text-white')}>You</div><div key=${val} className=${cx('font-display font-bold text-3xl leading-none tabular-nums bump w-fit', mono && 'text-[#FFD65C]')}>${fmt(val)} <span className="text-base font-semibold ">${unit}</span></div></div>
      <div className="text-right shrink-0"><div className="font-display font-bold text-3xl leading-none">#${rank}</div><div className="text-sm font-bold text-white">of ${n}</div></div>
    </div>`;
  }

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
    const st = useRef(null), TOP = 15, GOAL = 12, LOCKQ = 16;
    // the first time someone plays a game, show how it works
    const [how, setHow] = useState(() => !G0.live && M !== 'tower' && !(S.prefs.how || {})[M]);
    const howDone = () => { setHow(false); if (!(S.prefs.how || {})[M]) up(s => { s.prefs.how = { ...(s.prefs.how || {}), [M]: 1 }; }); };
    const myBlook = LV && net.me ? net.me.b : isStudent ? S.me.blook : 'owl', myName = LV && net.me ? net.me.n : isStudent ? S.me.name : 'You';
    if (!st.current || st.current.run !== run) {
      const roster = (S.roster.length >= 7 ? S.roster : D.ROSTER).filter(r => r.n !== myName);
      const bots = LV ? [] : (G0.solo ? shuffle(roster).slice(0, 7).map(r => ({ id: r.id, n: QI.funName(), blook: r.blook, acc: 0.55 + Math.random() * 0.35 })) : shuffle(roster).slice(0, 7).map(r => ({ id: r.id, n: r.n, blook: r.blook, acc: r.acc })));
      const me = { id: 'me', n: myName, blook: myBlook, me: true, acc: 1 };
      const all = [me].concat(bots);
      all.forEach(p => { p.score = 0; p.gold = 0; p.pos = 0; p.up = true; p.hit = null; p.h = 0; });
      const s0 = LV ? net.start : 0; me.score = me.gold = me.pos = s0;
      st.current = { run, all, me, bots, right: 0, tries: 0, streak: 0, best: 0, n: 0, left: M === 'treasure' ? 180 : 0, hp: 720, max: 720, shield: 100, charged: false, wave: false, over: false,
        nd: QI.ninjaState(), trek: QI.trekState(), cs: QI.caseState(), tw: QI.stackState(), dv: QI.diveState(s0), cl: QI.climbState(s0), lk: QI.lockState(s0), bank: s0, nr: 0, dmg: 0 };
      if (LV) { st.current.left = net.left; st.current.cs.pts = s0; if (M === 'boss') st.current.hp = st.current.max = 0; }
      if (M === 'trek' && phase === 'q') setPhase('path');
    }
    const slow = !!(S.prefs && S.prefs.slow), g = st.current, me = g.me, refresh = () => force(x => x + 1);
    g.phase = phase;
    const live = useRef(q); live.current = q;
    /* ----- a real game: my score goes out, everyone else's comes in ----- */
    const mine = () => M === 'classic' ? me.score : M === 'trek' ? g.bank + g.trek.loot : M === 'case' ? g.cs.pts : M === 'stack' ? g.bank + g.tw.floors.length : M === 'tower' ? g.bank + g.nd.kills : M === 'race' ? me.pos : M === 'lava' ? g.cl.h : M === 'boss' ? g.bank + g.dmg : M === 'treasure' ? g.dv.bank + g.dv.bag : M === 'hack' ? g.lk.pts : me.gold;
    const share = () => { if (!LV || g.over) return; if (['trek', 'case', 'stack', 'treasure', 'hack'].includes(M)) me.gold = mine(); net.put(mine(), M === 'boss' && me.hit === false ? 0 : 1); };
    useEffect(share);
    useEffect(() => { if (!LV) return; const t = setInterval(share, 1000); return () => clearInterval(t); }, [run]);
    hear.current = ev => {
      if (ev.t === 'board') {
        const old = new Map(g.bots.map(b => [b.id, b]));
        g.bots = net.rows.filter(r => r.id !== net.me.id).map(r => Object.assign(old.get(r.id) || { id: r.id }, { n: r.n, blook: r.blook, score: r.s, gold: r.s, pos: r.s, h: r.s, hit: r.s || !r.x ? !!r.x : null }));
        g.all = [me].concat(g.bots); g.left = net.left; if (net.boss) { g.hp = net.boss.hp; g.max = net.boss.max; g.shield = net.boss.shield; }
      }
      if (g.over) { if (ev.t === 'lobby') { up(s => { s.ctx.joinStep = 'wait'; }); go('join'); } return; }
      if (ev.t === 'end') { const r = ev.rank || g.all.length, of = Math.max(ev.of, 1); if (M === 'boss') finish(ev.won, ev.won ? 'Storm defeated!' : g.shield <= 0 ? 'The shield broke' : 'Time\u2019s up', ev.won ? 'The class blew the storm cloud away.' : 'The storm got through this time.'); else finish(r <= 3, placeTitle(r), `You came ${nth(r)} of ${of} with ${fmt(mine())} ${mode.unit}.`); }
      if (ev.t === 'hostgone') finish(false, 'The game ended', 'Your teacher\u2019s page closed or lost its connection. Your answers still count.');
      if (ev.t === 'no') { settle(false); toast(QI.Net.WHY[ev.why], 'bad'); g.over = true; out(); }
      if (ev.t === 'lobby') { settle(false); g.over = true; up(s => { s.ctx.joinStep = 'wait'; }); go('join'); }
    };
    const nth = r => r + (r % 100 > 10 && r % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][r % 10] || 'th');
    const endIn = (f, ms) => { g.ending = true; setTimeout(() => { if (st.current === g) f(); }, ms); };
    // a question you miss comes back a few questions later, which is when trying again helps most
    const deal = () => { const i = (g.redo || []).findIndex(r => g.n >= r.at); if (i < 0) return deck(); const r = g.redo.splice(i, 1)[0]; return { ...QI.deal(r.src), again: true }; };
    const nextQ = () => { if (g.over || g.ending || g.tw.live) return; if (LV && M === 'trek' && (g.trek.at >= 8 || g.trek.sup <= 0)) { g.bank += g.trek.loot; g.trek = QI.trekState(); } setQ(deal()); setPhase(M === 'trek' && !g.trek.cur ? 'path' : 'q'); setMsg(null); refresh(); };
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

    // let them see the right answer light up, then ask what they want to do with it
    const choose = () => { setMsg(null); setPhase('after'); setTimeout(() => { if (st.current === g && !g.over && !g.ending) setPhase('pick'); }, 1100); };
    // same idea for the games that go straight on to something else
    const later = f => { setMsg(null); setPhase('after'); setTimeout(() => { if (st.current === g && !g.over && !g.ending) { f(); refresh(); } }, 1100); };
    /* ----- answers ----- */
    const onPick = (ok, i, left, typed) => {
      g.tries++; g.n++; (g.answers = g.answers || []).push({ src: q.src, q: q.q, pick: typed || (q.opts[i] || {}).t || '', right: q.right, ok, x: q.x, lv: q.lv });
      if (ok) { g.right++; g.streak++; g.best = Math.max(g.best, g.streak); if ([3, 5, 8, 12, 20].includes(g.streak)) { setPopStreak({ n: g.streak, id: Math.random() }); sfx('cheer'); } } else g.streak = 0;
      if (!ok && !(g.redo = g.redo || []).some(r => r.src === q.src)) g.redo.push({ src: q.src, at: g.n + 3 });
      if (LV) net.tell({ t: 'a', i: set.questions.indexOf(q.src), ok });
      const bots = LV ? [] : g.bots;
      if (M === 'classic') {
        if (ok) me.score += 500 + Math.round(Math.min(1, (left || 0) / q.t) * 500);
        bots.forEach(b => { if (Math.random() < b.acc) b.score += 500 + rand(0, 450); });
        setMsg(ok ? { good: true, t: `+${500 + Math.round(Math.min(1, (left || 0) / q.t) * 500)} points` } : { good: false, t: 'No points for that one.' });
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
        if (ok) { const known = new Set(g.cs.clues.filter(x => !x.not).map(x => x.k)); if (known.size >= 4) later(() => { setMsg({ good: true, t: 'Every witness has told you what they know.' }); g.acc = false; setPhase('think'); }); else later(() => { setPhase('ask'); sfx('pop'); }); } else { setMsg({ good: false, t: 'The witness walked away.' }); setPhase('after'); if (!LV && g.n >= CASEQ) endIn(caseEnd, !ok && q.x ? 1500 + q.x.length * 45 : 1500); else nextIn(1500, ok); }
      }
      if (M === 'stack') {
        bots.forEach(b => { if (!b.gold) b.gold = 1; if (Math.random() < b.acc * 0.86) b.gold++; });
        if (ok) later(() => { QI.stackLoad(g.tw); setPhase('drop'); }); else { const lost = QI.stackGust(g.tw); me.gold = g.tw.floors.length; setMsg({ good: false, t: lost ? 'A gust of wind took the top floor!' : 'A gust of wind! Your tower held.' }); setPhase('after'); towerNext(1400, ok); }
      }
      if (M === 'treasure') {
        if (ok) { const r = QI.diveDown(g.dv); sfx('coin'); if (r.floor) { setMsg({ good: true, t: `You reached the sea floor and brought up ${r.floor} gold!` }); sfx('win'); setPhase('after'); nextIn(1700, ok); } else { choose(); } }
        else { const r = QI.diveMiss(g.dv); setMsg({ good: false, t: r.had ? `Your bag slipped! You kept ${r.kept} of ${r.had} gold.` : 'Not this time. You stay in the boat.' }); setPhase('after'); nextIn(1500, ok); }
        me.gold = mine();
      }
      if (M === 'hack') {
        bots.forEach(b => { if (Math.random() < b.acc * 0.3) b.gold += pick([100, 80, 80, 60]); });
        if (ok) choose(); else { setMsg({ good: false, t: 'No try this time.' }); setPhase('after'); if (!LV && g.n >= LOCKQ) endIn(lockEnd, 1500); else nextIn(1300, ok); }
      }
      if (M === 'race') {
        if (ok && g.wave) { g.wave = false; me.pos += 3; setMsg({ good: true, t: 'Whoosh! The wave took you 3 steps!' }); sfx('win'); setPhase('after'); raceOn(1300, ok); }
        else if (ok) choose();
        else { setMsg({ good: false, t: g.wave ? 'The wave rolled by without you.' : 'Your boat waits a turn.' }); g.wave = false; setPhase('after'); raceOn(1200, ok); }
      }
      if (M === 'lava') {
        const c = g.cl;
        if (ok) { const two = g.streak % 3 === 0; c.h += two ? 2 : 1; c.best = Math.max(c.best, c.h); c.jump = Date.now(); setMsg({ good: true, t: two ? 'Three in a row! Double jump!' : 'Up you go!' }); if (!LV && c.h >= TOP) { c.h = TOP; endIn(() => finish(true, 'You made it to the top!', `You climbed all ${TOP} rocks and the lava never caught you for long.`), 1100); setPhase('after'); refresh(); return; } }
        else setMsg({ good: false, t: 'Not that one. The lava waits while you read.' });
        setPhase('after'); nextIn(ok ? 1200 : 1600, ok);
      }
      if (M === 'boss') {
        me.hit = ok; g.lastDmg = 0; g.lastMiss = 0;
        if (ok) choose(); else { const had = g.charged; g.charged = false; bossTurn(0, 1, had ? 'You missed and lost your charge.' : 'You missed.'); }
      }
      if (M === 'tower') {
        const bonus = ok && g.streak % 3 === 0 ? 25 : 0;
        const chi = ok ? QI.ninjaGain(g.nd, 60 + bonus) : 0;
        setMsg(ok ? { good: true, t: `+${chi} chi${bonus ? ' (streak bonus)' : ''}` } : { good: false, t: 'No chi this time.' });
        setPhase('after'); nextIn(1300, ok);
      }
      refresh();
    };
    /* ----- Detective Cove: ask, think, accuse ----- */
    const CASEQ = 14, caseEnd = () => { const r = rank(p => p.gold); finish(g.cs.solved > 0 && r <= 4, g.cs.solved ? `${g.cs.solved} ${g.cs.solved === 1 ? 'case' : 'cases'} solved!` : 'The thief got away', g.cs.solved ? `${fmt(g.cs.pts)} points. You came ${['1st', '2nd', '3rd'][r - 1] || r + 'th'}.` : 'You\u2019ll catch them next time.'); };
    const caseAsk = k => { const c = QI.caseAsk(g.cs, k); sfx('coin'); setMsg(null); g.acc = false; setPhase('think'); refresh(); };
    const caseAccuse = id => { const r = QI.caseAccuse(g.cs, id); g.acc = false; sfx(r.ok ? 'fanfare' : 'bad'); if (r.ok) { me.gold = g.cs.pts; setMsg({ good: true, t: `Got them! +${r.p} points` }); } else setMsg({ good: false, t: `It wasn\u2019t ${D.BLOOKS[id].n}. ${r.why}` }); setPhase('think'); refresh(); };
    const caseGo = () => { if (g.cs.done) QI.caseNext(g.cs); if (!LV && (g.cs.solved >= 3 || g.n >= CASEQ)) { caseEnd(); return; } nextQ(); };
    /* ----- Tower Up: the floor lands where you let go ----- */
    const STACKQ = 12, towerDrop = () => { const r = QI.stackDrop(g.tw); if (!r) return; me.gold = g.tw.floors.length; sfx(r.miss ? 'bad' : r.perfect ? 'win' : 'coin'); setMsg(r.miss ? { good: false, t: 'Missed! That floor is in the sea.' } : r.perfect ? { good: true, t: r.perfect > 1 ? 'Perfect again! Your tower gets wider.' : 'Perfect! Right on top.' } : { good: true, t: 'It\u2019s up! The edge fell off.' }); setPhase('after'); refresh(); towerNext(1000, true); };
    const towerNext = (ms, ok) => { if (LV) { const top = g.tw.floors[g.tw.floors.length - 1]; if (top.w < 40) top.w = 40; } if (!LV && g.n >= STACKQ) endIn(() => { const f = g.tw.floors.length, r = rank(p => p.gold); finish(r <= 3, f >= 12 ? 'What a tower!' : placeTitle(r), `Your tower is ${f} floors high.`); }, ms + 300); else nextIn(ms, ok); };
    /* ----- Treasure Dive ----- */
    const swimUp = () => { const got = QI.diveUp(g.dv); me.gold = mine(); sfx('coin'); setMsg({ good: true, t: `Safe! ${got} gold is yours.` }); setPhase('after'); refresh(); nextIn(1000, true); };
    const deeper = () => { sfx('whoosh'); nextQ(); };
    /* ----- Island Race: 15 steps to the island ----- */
    const raceOn = (ms, ok) => { if (LV) { const L = 12; if (!net.opt.goal && Math.floor(me.pos / L) > Math.floor((g.was || 0) / L)) setMsg({ good: true, t: `You reached the island! Lap ${Math.floor(me.pos / L) + 1} starts now.` }); g.was = me.pos; nextIn(ms, ok); } else if (me.pos >= GOAL) { me.pos = GOAL; endIn(() => finish(true, 'You won the race!', 'You reached the island first.'), 700); } else nextIn(ms, ok); };
    const steady = () => { me.pos += 1; sfx('pop'); setMsg({ good: true, t: 'Steady as she goes. 1 step.' }); setPhase('after'); refresh(); raceOn(700, true); };
    const waitWave = () => { g.wave = true; sfx('whoosh'); nextQ(); };
    /* ----- Boss Battle ----- */
    const HIT = LV ? 10 : 30, BIG = LV ? 30 : 90;
    const bossTurn = (dmg, miss, said) => {
      g.dmg += dmg; g.lastDmg = dmg; g.fx = Date.now(); let team = 0, slips = miss;
      if (!LV) { g.bots.forEach(b => { b.hit = Math.random() < b.acc; if (b.hit) team += 12; else slips++; }); g.hp = Math.max(0, g.hp - dmg - team); g.shield = Math.max(0, g.shield - slips * 4); }
      g.lastMiss = miss; setMsg({ good: !miss, t: LV ? said : `${said} The team hit it for ${team}.` }); setPhase('after'); refresh();
      if (!LV && g.hp <= 0) endIn(() => finish(true, 'Storm defeated!', 'The team blew the storm cloud away.'), 1000);
      else if (!LV && g.shield <= 0) endIn(() => finish(false, 'The shield broke', 'The storm got through this time. Fix the shield a little sooner.'), 1000);
      else nextIn(1500, !miss);
    };
    const bossPick = what => {
      if (what === 'hit') { const d = g.charged ? BIG : HIT, was = g.charged; g.charged = false; sfx(was ? 'win' : 'coin'); bossTurn(d, 0, was ? `Charged strike! ${d} damage!` : `You hit the storm for ${d}.`); }
      if (what === 'charge') { g.charged = true; sfx('whoosh'); bossTurn(0, 0, 'You\u2019re charged up.'); }
      if (what === 'fix') { if (LV) net.tell({ t: 'fix' }); else g.shield = Math.min(100, g.shield + 20); sfx('good'); bossTurn(0, 0, 'You mended the shield.'); }
    };
    /* ----- Code Breaker ----- */
    const lockEnd = () => { const n = g.lk.opened, r = rank(p => p.gold); finish(n > 0 && r <= 4, n ? `${n} ${n === 1 ? 'safe' : 'safes'} open!` : 'The safe held', n ? `You came ${nth(r)} with ${fmt(g.lk.pts)} points.` : 'You were getting closer. Check which symbols turned green or yellow.'); };
    const lockGo = () => {
      const r = QI.lockTry(g.lk); me.gold = mine(); sfx(r.open ? 'fanfare' : 'pop'); setPhase('after');
      setMsg(r.open ? { good: true, t: `Click! The safe is open. +${r.worth} points` } : { good: true, t: r.near ? `${r.near} in the right spot.${r.else ? ` ${r.else} in the wrong spot.` : ''}` : r.else ? `${r.else} in the code, but in the wrong spot.` : 'None of those are in the code. That helps too!' }); refresh();
      const done = !LV && (g.lk.opened >= 3 || g.n >= LOCKQ);
      setTimeout(() => { if (st.current !== g || g.over) return; if (r.open && !done) QI.lockNext(g.lk); refresh(); if (done) lockEnd(); else nextQ(); }, r.open ? 1900 : 1700);
    };

    /* ----- timers ----- */
    useEffect(() => {
      if (LV || !['treasure', 'race'].includes(M)) return;
      const t = setInterval(() => {
        if (g.over || g.ending || document.hidden || paused.current) return;
        if (M === 'treasure') {
          g.left--;
          g.bots.forEach(b => { if (Math.random() < b.acc * 0.022) b.gold += pick([10, 30, 30, 60, 60, 100]); });
          if (g.left <= 0) { me.gold = mine(); const r = rank(p => p.gold); finish(r <= 3, placeTitle(r), `You brought home ${fmt(me.gold)} gold.`); }
        }
        if (M === 'race') {
          g.bots.forEach(b => { if (Math.random() < b.acc * 0.045) b.pos = Math.min(GOAL, b.pos + (Math.random() < 0.25 ? 3 : 1)); });
          const w = g.bots.find(b => b.pos >= GOAL);
          if (w && !g.over) { const r = rank(p => p.pos); finish(false, placeTitle(r), `${w.n} reached the island first.`); }
        }
        refresh();
      }, 1000);
      return () => clearInterval(t);
    }, [run]);
    // the lava only rises while a question is waiting for you, never while you read why an answer was right
    const paused = useRef(false); paused.current = how || (LV && (net.paused || net.state === 'lost'));
    useEffect(() => {
      if (M !== 'lava') return;
      const avg = Math.max(10, set.questions.reduce((a, x) => a + (x.t || 20), 0) / Math.max(1, set.questions.length));
      let was = performance.now(); const t = setInterval(() => {
        const now = performance.now(), dt = Math.min(0.5, (now - was) / 1000); was = now;
        if (g.over || g.ending || document.hidden || paused.current || g.phase !== 'q') return;
        if (QI.climbRise(g.cl, dt, avg, slow || QI.calm)) { QI.climbSplash(g.cl); sfx('bad'); setMsg({ good: false, t: 'Splash! You swam to a lower rock.' }); if (!LV && g.cl.splash >= 3) finish(false, 'The lava got you', `You climbed as high as rock ${g.cl.best}.`); }
        refresh();
      }, 200);
      return () => clearInterval(t);
    }, [run]);
    useEffect(() => { if (LV || M !== 'lava') return; const t = setInterval(() => { if (g.over || document.hidden || paused.current) return; g.bots.forEach(b => { if (Math.random() < b.acc * 0.1) b.h = Math.min(TOP - 1, b.h + 1); else if (Math.random() < (1 - b.acc) * 0.05) b.h = Math.max(0, b.h - 2); }); }, 1000); return () => clearInterval(t); }, [run]);

    const again = () => { setRes(null); st.current = null; setRun(r => r + 1); };
    useEffect(() => { if (run) { setQ(deck()); setPhase(M === 'trek' ? 'path' : 'q'); setMsg(null); } }, [run]);
    // someone who only typed a Game ID goes back to the front page, not into another student's home
    const out = () => { if (LV && S.auth && S.auth.guest) { try { sessionStorage.removeItem('class-island-guest'); } catch (e) { } up(s => { s.auth = null; s.route = 'home'; }); } else go(G0.back || (isStudent ? 'play' : 'sets')); };
    const leave = () => { if (!g.over) { const pay = settle(false); if (pay && pay.right) toast(`Saved: ${pay.right} right, +${pay.xp} XP.`, 'good'); } out(); };

    // Ninja Defense in a real game: when the lanterns go out you start a new garden, and the bots you stopped still count
    const again2 = (won) => { if (Date.now() - (g.re || 0) < 1500) return; g.re = Date.now(); g.bank += g.nd.kills; g.nr++; g.nd = Object.assign(QI.ninjaState(g.nr), { started: true }); toast(won ? 'The lanterns held! Here comes a new garden.' : `The lanterns went dark. New garden!${g.bank ? ' The enemies you stopped still count.' : ''}`, won ? 'good' : undefined); refresh(); };
    useEffect(() => { if (LV && M === 'tower' && g.nd.started) { g.nd.paused = net.paused; refresh(); } }, [net.paused]);

    QI.readAll = !!set.read && !LV;
    /* ----- arena drawings ----- */
    const clockText = g.left === null || g.left === undefined ? `First to ${fmt(net.opt.goal || mode.goal)}` : `${Math.floor(Math.max(0, g.left) / 60)}:${String(Math.max(0, g.left) % 60).padStart(2, '0')}`;
    // the scenes have room for eight animals: you and the seven in front
    const crowd = g.all.length <= 8 ? g.all : [me].concat(g.bots.slice().sort((a, b) => b.pos - a.pos).slice(0, 7));
    const lap = LV && !net.opt.goal ? 12 : 0, raceEnd = LV && net.opt.goal || 12, along = p => lap ? p.pos % 12 / 12 : Math.min(1, p.pos / raceEnd);
    const arena = () => {
      if (M === 'classic') return html`<div className="card p-5"><${YouStrip} me=${me} val=${me.score} unit="points" rank=${rank(p => p.score)} n=${g.all.length} bg="#18808A" /><div className="flex items-center justify-between mb-3"><h2 className="font-display font-bold text-xl text-ink">Leaderboard</h2><span className="font-bold text-slate-600">Question ${LV ? g.n + (phase === 'q' ? 1 : 0) : Math.min(g.n + (phase === 'q' ? 1 : 0), 10) + ' of 10'}</span></div><${Board} players=${g.all} val=${p => p.score} unit="pts" /></div>`;
      if (M === 'trek') return html`<${QI.TrekMap} t=${g.trek} blook=${myBlook} board=${!G0.solo && html`<div className="px-4 pb-4"><${Board} players=${g.all} val=${p => p.gold} unit="" me=${me} /></div>`} />`;
      if (M === 'hack') return html`<div className="card overflow-hidden"><${QI.LockBoard} L=${g.lk} /><div className="p-4"><${Board} players=${g.all} val=${p => p.gold} unit="points" /></div></div>`;
      if (M === 'treasure') return html`<div className="card overflow-hidden"><${QI.DiveBoard} dv=${g.dv} blook=${myBlook} />
        <div className="p-4 sm:p-5">${!LV && html`<p className=${cx('mb-2 text-lg flex items-center gap-1.5 tabular-nums', g.left <= 15 ? 'text-[#C43D3D]' : 'text-slate-600')}><${QI.Icon} n="Timer" size=${20} />${clockText} left</p>`}<${Board} players=${g.all} val=${p => p.me ? mine() : p.gold} unit="gold" /></div></div>`;
      if (M === 'race') return html`<div className="card p-3 sm:p-4"><div className="relative rounded-2xl overflow-hidden water">
          <div className="absolute right-[-5%] inset-y-[-4%] w-[16%] rounded-l-[45%] bg-[#F3CF86] border-l-4 border-[#81652F]"></div><div className="absolute right-[1%] inset-y-[8%] w-[6%] rounded-l-[40%] bg-[#6DBE55] border-l-4 border-[#28652E]"></div><div className="absolute right-[10.5%] inset-y-0 w-[6px]" style=${{ background: 'repeating-linear-gradient(180deg,#2B2A3A 0 8px,#fff 8px 16px)' }}></div><div className="absolute right-[5%] top-1 w-1 h-9 bg-[#8A5A34] rounded-full"></div><div className="absolute right-[5%] top-1 translate-x-1 w-6 h-4 bg-sun border-2 border-ink rounded-r-md flag"></div>
          ${crowd.map((p, i) => html`<div key=${p.id} className=${cx('relative h-14 sm:h-16 border-b-2 border-dashed border-white/50 last:border-0', p.me && 'bg-white/20')}>
            <span className=${cx('absolute left-1.5 top-1/2 -translate-y-1/2 text-sm sm:text-base !leading-none w-[68px] sm:w-[92px] px-1.5 py-1 rounded-lg border-2 border-ink z-10 max-h-[90%] overflow-hidden line-clamp-2', p.me ? 'bg-sun text-ink' : 'bg-white text-ink')}>${p.me ? 'You' : QI.wrapName(p.n)}${lap && p.pos >= 12 ? ` (lap ${Math.floor(p.pos / 12) + 1})` : ''}</span>
            <div className="absolute top-[44%] -translate-y-1/2 transition-[left] duration-700 ease-out" style=${{ left: `calc(${27 + along(p) * 59}% - 12px)` }}><div className=${cx('w-9 h-9 sm:w-12 sm:h-12 relative')}><span className="absolute -left-[46%] top-[70%] w-[30%] h-[3px] rounded-full bg-white/80"></span><span className="absolute -left-[34%] top-[86%] w-[22%] h-[3px] rounded-full bg-white/60"></span><${QI.Svg} svg=${BOAT(SAILS[i % SAILS.length])} className="absolute -left-[30%] -right-[30%] bottom-[-26%] rock-boat" /><${QI.Blook} bare=${1} id=${p.blook} className="relative w-full h-full bob" /></div></div>
          </div>`)}
        </div><p className="text-lg leading-tight text-ink mt-2 px-1">${lap ? `You\u2019ve sailed ${me.pos} steps. The farthest boat wins when time runs out.` : `First to ${raceEnd} wins.`}${g.wave ? ' A big wave is coming. Get this one right!' : ''}${g.all.length > crowd.length ? ` Showing you and the 7 in front, out of ${g.all.length}.` : ''}</p></div>`;
      if (M === 'lava') return html`<div className="card overflow-hidden"><${QI.ClimbBoard} c=${g.cl} blook=${myBlook} others=${g.bots} top=${LV ? 0 : TOP} hearts=${LV ? undefined : 3 - g.cl.splash} />${LV && html`<div className="p-4"><${Board} players=${g.all} val=${p => p.me ? g.cl.h : p.h} unit="rocks" /></div>`}</div>`;
      if (M === 'boss') return html`<div className="card p-3 sm:p-4"><div className="relative rounded-2xl overflow-hidden aspect-[400/240]" style=${{ background: '#0F5F69' }}>
          <${QI.Svg} svg=${`<svg viewBox="0 0 400 240"><g fill="#fff" opacity=".18"><circle cx="40" cy="40" r="2"/><circle cx="90" cy="22" r="1.5"/><circle cx="330" cy="30" r="2"/><circle cx="370" cy="70" r="1.5"/><circle cx="60" cy="96" r="1.5"/></g><rect y="200" width="400" height="40" fill="#1C9BB5"/><path d="M0 200 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#2B2A3A" stroke-width="3"/>${A.land(200, 226, 150, 30, 101)}${A.itemAt(200, 214, 40, 'lighthouse')}${A.itemAt(146, 222, 34, 'windmill')}<path d="M40 232 A160 120 0 0 1 360 232" fill="#FFD65C" fill-opacity="${0.06 + g.shield / 100 * 0.12}"/><path d="M40 232 A160 120 0 0 1 360 232" fill="none" stroke="#FFD65C" stroke-width="${1.5 + g.shield / 100 * 3.5}"/>${g.shield < 70 ? '<path d="M110 150 l14 12 l-6 10 l12 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}${g.shield < 45 ? '<path d="M290 140 l-12 14 l8 8 l-14 10 M200 113 l4 14 l-8 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}${g.shield < 20 ? '<path d="M70 196 l18 -6 l2 12 l16 -4 M330 196 l-16 -8 l-4 12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`} className="absolute inset-0" />
          <div key=${g.fx} className="absolute left-1/2 top-[4%] w-[48%] -translate-x-1/2 boss-hit"><div className="float blink" style=${{ animationDuration: '3.2s' }}><${QI.Svg} svg=${`<svg viewBox="-60 -42 120 92" overflow="visible">${A.cloud(true)}</svg>`} className="w-full aspect-[120/92]" /></div></div>
          ${g.lastDmg ? html`<${QI.Svg} key=${'z' + g.fx} svg='<svg viewBox="0 0 40 120" preserveAspectRatio="none"><path d="M24 120 L12 70 L24 66 L10 20 L30 62 L18 66 L30 0" fill="#FFE27A"/><path d="M24 120 L12 70 L18 68 Z M10 20 L24 62 L20 64Z" fill="#FFF6CF"/></svg>' className="absolute left-[56%] top-[30%] w-[7%] h-[52%] bolt pointer-events-none" />` : ''}
          ${g.lastDmg ? html`<span key=${'f' + g.fx} className="absolute inset-0 bg-white pointer-events-none flash"></span>` : ''}
          ${g.lastDmg ? html`<span key=${'d' + g.fx} className="absolute right-[14%] top-[8%] font-display font-bold text-3xl text-white float-up" style=${{ textShadow: '0 3px 0 rgba(45,48,71,.55)' }}>-${g.lastDmg}</span>` : ''}
          ${g.charged && html`<span className="absolute left-3 bottom-3 inked bg-sun text-ink px-3 py-1 text-xl">Charged!</span>`}
          ${g.lastMiss ? html`<div key=${'b' + g.fx} className="absolute left-1/2 top-[40%] w-[6%] -translate-x-1/2 bolt"><${QI.Svg} svg='<svg viewBox="0 0 40 60"><path d="M22 0 L8 30 L20 28 L12 60" stroke="#FFD65C" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>' className="w-full aspect-[2/3]" /></div>` : ''}
        </div>
        <div className="grid gap-2 mt-3 px-1">${[['Storm', (g.max ? g.hp / g.max * 100 : 100), '#D9513F', g.hp], ['Class shield', g.shield, '#2A86C2', g.shield]].map(([l, p, c, v]) => html`<div key=${l} className="grid grid-cols-[104px_1fr_44px] items-center gap-2 sm:gap-3 text-lg leading-none"><span className="text-ink">${l}</span><${QI.Bar} pct=${p} color=${c} label=${l} /><span className="text-right tabular-nums text-ink">${v}</span></div>`)}</div>
        <div className="flex flex-wrap gap-2 mt-3 px-1">${g.all.map(p => html`<span key=${p.id} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-50 grid place-items-center" style=${{ boxShadow: `0 0 0 3px ${p.hit === null ? '#E2E8F0' : p.hit ? '#18808A' : '#D9513F'}` }} title=${(p.me ? 'You' : p.n) + (p.hit === null ? '' : p.hit ? ': hit' : ': missed')}><${QI.Blook} id=${p.blook} className="w-6 h-6 sm:w-8 sm:h-8" /></span>`)}</div></div>`;
      if (M === 'case') return html`<div className="grid gap-4"><${QI.CaseBoard} c=${g.cs} accuse=${phase === 'think' && g.acc} onAccuse=${caseAccuse} refresh=${refresh} />${!G0.solo && html`<div className="card p-4"><${Board} players=${g.all} val=${p => p.gold} unit="pts" /></div>`}</div>`;
      if (M === 'stack') return html`<div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_216px] items-start"><${QI.StackBoard} s=${g.tw} onDrop=${towerDrop} /><div className="card p-3 hidden sm:block"><h2 className="font-bold text-xl text-ink mb-2 px-1">Tallest</h2><${Board} players=${g.all} val=${p => p.gold || 1} unit="" /></div></div>`;
      if (M === 'tower') return html`<div className="grid gap-4"><${QI.NinjaBoard} key=${run + '-' + g.nr} g=${g} onFinish=${LV ? again2 : finish} />${LV && html`<div className="card p-4"><${Board} players=${g.all} val=${p => p.me ? mine() : p.gold} unit="stopped" /></div>`}</div>`;
    };

    return html`<div className="min-h-full"><${QI.Ground} route=${'g-' + M} />
      ${popStreak && html`<div key=${popStreak.id} className="fixed inset-x-0 top-24 z-40 grid place-items-center pointer-events-none"><div className="reveal-pop px-6 py-3 inked !border-4 bg-sun text-ink font-display font-bold text-3xl sm:text-5xl flex items-center gap-2"><span className="flame inline-flex"><${QI.Icon} n="Flame" size=${34} /></span>${popStreak.n} in a row!</div></div>`}
      <header className="bar bar-wave sticky top-0 z-30">
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 h-[68px] flex items-center gap-3">
          <${QI.Btn} kind="white" icon="X" onClick=${leave} label="Leave the game" className="!px-3" />
          <span className="max-sm:hidden"><${QI.Pic} n=${mode.icon} size=${42} /></span>
          <div className="min-w-0 flex-1"><h1 className="font-display font-bold text-xl text-ink leading-tight">${mode.n}</h1><p className="text-sm text-slate-600 font-semibold truncate">${set.title}${G0.solo ? (M === 'trek' ? '' : html`<span className="max-sm:hidden">, against computer players</span>`) : `, Game ID ${G0.code || ''}`}</p></div>
          ${LV && html`<span className=${cx('h-11 px-3 rounded-xl border-[3px] border-ink font-display font-bold text-lg flex items-center gap-1.5 tabular-nums shrink-0', g.left !== null && g.left <= 15 ? 'bg-coral text-white' : 'bg-white text-ink')}><${QI.Icon} n=${g.left === null ? 'Target' : 'Timer'} size=${20} />${clockText}</span>`}
          <${QI.Btn} kind="white" onClick=${() => setHow(true)} label="How to play" className="!px-3"><${QI.Icon} n="CircleHelp" size=${22} /></${QI.Btn}>
          <span className="hidden sm:flex h-11 px-3 rounded-xl bg-green/10 text-leaf font-display font-bold items-center gap-1.5 tabular-nums"><${QI.Icon} n="Check" />${g.right} right</span>
          ${M === 'tower' && g.streak >= 2 && html`<span key=${'s' + g.streak} className="max-sm:!hidden h-11 px-3 rounded-xl bg-coral/10 text-[#C43D3D] font-display font-bold flex items-center gap-1 tabular-nums bump" title=${g.streak + ' right in a row'}><span className="flame inline-flex"><${QI.Icon} n="Flame" /></span>${g.streak}</span>`}
        </div>
      </header>
      <main className=${cx('max-w-[1300px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 gap-5 items-start', M === 'tower' ? '!max-w-[1500px] lg:grid-cols-[minmax(0,0.55fr)_minmax(0,1.45fr)]' : 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]')}>
        ${M !== 'tower' && html`<div className="lg:col-span-2 max-lg:order-first -mb-2 min-h-[12px]"><${QI.Track} log=${g.answers || []} streak=${g.streak} total=${LV ? undefined : { classic: 10, case: CASEQ, stack: STACKQ }[M]} /></div>`}
        <div className="grid gap-3">
          ${M === 'treasure' && phase === 'pick' ? html`<${QI.DiveChoose} dv=${g.dv} onUp=${swimUp} onDown=${deeper} />`
          : M === 'race' && phase === 'pick' ? html`<${QI.RaceChoose} onSteady=${steady} onWave=${waitWave} />`
          : M === 'boss' && phase === 'pick' ? html`<${QI.BossChoose} charged=${g.charged} shield=${Math.round(g.shield)} hit=${HIT} big=${BIG} onPick=${bossPick} />`
          : M === 'hack' && phase === 'pick' ? html`<${QI.LockChoose} L=${g.lk} onTry=${lockGo} refresh=${refresh} />`
          : M === 'case' && phase === 'ask' ? html`<${QI.CaseAsk} c=${g.cs} onAsk=${caseAsk} />`
          : M === 'case' && phase === 'think' ? html`<${QI.CaseThink} refresh=${refresh} c=${g.cs} accuse=${g.acc} onName=${() => { g.acc = true; sfx('pop'); refresh(); }} onCancel=${() => { g.acc = false; refresh(); }} onNext=${caseGo} />`
          : M === 'stack' && phase === 'drop' ? html`<${QI.Pick} title="Drop it!" sub="Wait until it turns green, then press Drop."><button type="button" onPointerDown=${e => { e.preventDefault(); towerDrop(); }} onClick=${e => { if (!e.detail) towerDrop(); }} className="btn btn-yellow !h-20 !px-12 !text-3xl focus-ring mx-auto">Drop</button></${QI.Pick}>`
          : M === 'trek' && phase === 'path' ? html`<${QI.TrekChoose} t=${g.trek} onPick=${k => { sfx('pop'); QI.trekPick(g.trek, k); setMsg(null); setPhase('q'); refresh(); }} />`
          : html`<${QI.QuestionCard} q=${q} onPick=${onPick} locked=${phase !== 'q'} timer=${M === 'classic' && !how && !(LV && net.paused)} hide=${LV && !net.opt.show} compact=${M === 'tower'} kid=${!!set.read} read=${!!set.read && !LV && !how} />`}
          ${msg && html`<div key=${msg.t} className=${cx('pop-in inked px-5 py-3.5 font-display font-bold text-lg sm:text-xl flex items-center gap-2', msg.good ? 'bg-sun text-ink' : 'bg-white text-ink')}><${QI.Icon} n=${msg.good ? 'CircleCheck' : 'Info'} />${msg.t}<span className="ml-auto">${phase === 'after' && !g.over && !g.ending && !(['hack', 'treasure'].includes(M) && msg.good) && html`<button type="button" onClick=${nextQ} className="h-10 px-4 rounded-xl border-[3px] border-ink bg-white !text-ink text-base hover:bg-white/35 text-white font-bold text-sm focus-ring">Next</button>`}</span></div>`}
          ${!g.over && html`<${QI.GameGuide} mode=${M} live=${LV} />`}
        </div>
        <div className=${cx('lg:sticky lg:top-[88px]', ((M === 'stack' && phase === 'drop') || (M === 'hack' && phase === 'pick' && g.lk.tries.length > 0) || M === 'lava' || (M === 'case' && phase === 'think')) && 'max-lg:order-first')}>${arena()}</div>
      </main>
      ${LV && !res && (net.paused || net.state === 'lost') && html`<div className="fixed inset-0 z-[60] grid place-items-center p-6 fade-in" style=${{ background: 'rgba(15,60,68,.78)' }} role="alertdialog" aria-label=${net.state === 'lost' ? 'Reconnecting' : 'Paused'}><div className="text-center text-white grid gap-3 justify-items-center"><${QI.Float} blook=${myBlook} className="w-44" /><h2 className="ink-text letter text-5xl sm:text-6xl leading-none">${net.state === 'lost' ? 'Lost the connection' : 'Paused'}</h2><p className="text-2xl dots">${net.state === 'lost' ? 'Trying to get you back in' : 'Waiting for your teacher'}</p></div></div>`}
      ${how && !res && html`<${QI.HowTo} mode=${M} onClose=${howDone} start=${!g.n} />`}
      ${res && html`<${QI.Results} res=${res} onAgain=${again} onBack=${leave} onFix=${() => go('study', { study: { kind: 'fix', qs: res.fix, back: G0.back || 'practice' } })} />`}
    </div>`;
  };
})();
