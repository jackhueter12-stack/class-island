/* Class Island: the game modes. Solo games are against computer players. In a hosted game (LV) the others are real,
   and their scores come through app-net.js. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx, fmt, rand, pick, shuffle } = QI;

  /* ---------- shared bits ---------- */
  function Board({ players: all, val, unit, me, max }) {
    // a big class: show the top of the list, and always your own row
    const order = all.slice().sort((a, b) => val(b) - val(a)), mine = order.findIndex(p => p.me), sorted = order.length <= 10 ? order : mine < 9 ? order.slice(0, 9) : order.slice(0, 8).concat(order[mine]), players = all.length <= 10 ? all : sorted, top = max || Math.max(1, val(sorted[0]));
    const ROW = 52, my = all.find(p => p.me);
    if (QI.Net.role === 'player' && QI.Net.opt.pv && my) return html`<div className="flex items-center gap-3 rounded-xl bg-brand/10 ring-2 ring-brand h-14 px-3"><${QI.Critter} id=${my.critter} className="w-10 h-10 shrink-0" /><b className="flex-1 text-xl text-ink">Your score</b><b className="text-2xl text-ink tabular-nums">${fmt(val(my))}${unit && html`<span className="text-base text-slate-600"> ${unit}</span>`}</b></div>`;
    return html`<div className="relative" style=${{ height: sorted.length * ROW + 'px' }}>
      ${players.map(p => { const r = sorted.indexOf(p); return html`<div key=${p.id} className=${cx('lb-row absolute inset-x-0 flex items-center gap-2.5 h-11 px-2.5 rounded-xl', p.me ? 'bg-brand/10 ring-2 ring-brand' : 'bg-slate-50')} style=${{ transform: `translateY(${r * ROW}px)` }}>
        <span className=${cx('w-7 h-7 rounded-lg grid place-items-center font-display font-bold text-sm shrink-0', r === 0 ? 'bg-sun text-ink' : 'bg-white text-slate-600')}>${order.indexOf(p) + 1}</span>
        <${QI.Critter} id=${p.critter} className="w-9 h-9 shrink-0" /><span className="font-bold text-ink flex-1 min-w-0 leading-none line-clamp-2 break-words">${p.me ? 'You' : QI.wrapName(p.n)}</span>
        <span className="font-display font-bold text-ink tabular-nums">${fmt(val(p))}${unit && html`<span className="text-sm text-slate-600"> ${unit}</span>`}</span>
      </div>`; })}
    </div>`;
  }
  QI.Board = Board;
  /* small outlined props for the game scenes */
  const BOAT = c => `<svg viewBox="0 0 64 40" overflow="visible" aria-hidden="true"><g stroke="#2B2A3A" stroke-width="2.4" stroke-linejoin="round"><path d="M30 0 L30 26" stroke-linecap="round"/><path d="M33 3 Q52 14 34 24Z" fill="${c}"/><path d="M2 24 L62 24 Q58 38 44 38 L18 38 Q6 38 2 24Z" fill="#B5793F"/></g><path d="M10 29.5 L52 29.5" stroke="#8A5A2B" stroke-width="2" stroke-linecap="round"/></svg>`;
  const SAILS = ['#D9513F', '#FFD65C', '#FFFFFF', '#F2A93B', '#0F5F69', '#FFD65C', '#2A86C2', '#FFFFFF'];

  QI.GameScreen = function GameScreen() {
    const { S, up, go, toast, sfx } = QI.useApp();
    const G0 = S.ctx.game || { setId: S.discover[0].id, mode: 'classic', solo: true, back: 'play' };
    const set = QI.findSet(S, G0.setId), mode = QI.modeOf(G0.mode), M = mode.id, P = QI.PLUG[M];   // P: a game from app-new-games.js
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
    // a message goes away by itself, so it never holds up the next question
    useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(m => m === msg ? null : m), phase === 'after' || phase === 'show' ? 9000 : 2300); return () => clearTimeout(t); }, [msg, phase]);
    useEffect(() => { if (!popStreak) return; const t = setTimeout(() => setPopStreak(null), 1300); return () => clearTimeout(t); }, [popStreak && popStreak.id]);
    const [, force] = useState(0);
    const st = useRef(null), TOP = 15, GOAL = 12, LOCKQ = 16;
    // "Do you know how to play?" comes first. In a hosted game that's asked while you wait for the teacher
    const [how, setHow] = useState(() => G0.live && S.ctx.asked === G0.code ? '' : 'ask');
    const howDone = () => { setHow(''); if (G0.live && S.ctx.asked !== G0.code) up(s => { s.ctx.asked = G0.code; }); if (M === 'tower' && !g.nd.started) { QI.audioCtx(); g.nd.started = true; refresh(); } };
    /* the question on top of the game, or filling the screen. The teacher's pick for a hosted game, unless you change it */
    const stage = QI.useStage(), both = !['classic', 'tower', 'cup'].includes(M), pref = S.prefs.qfull, full = M === 'classic' || (both && (pref === undefined || pref === null ? !!(LV && net.opt.qf) : !!pref)), [cut, setCut] = useState(false);
    const myCritter = LV && net.me ? net.me.b : isStudent ? S.me.critter : 'owl', myName = LV && net.me ? net.me.n : isStudent ? S.me.name : 'You';
    if (!st.current || st.current.run !== run) {
      const roster = (S.roster.length >= 7 ? S.roster : D.ROSTER).filter(r => r.n !== myName);
      const bots = LV ? [] : (G0.solo ? shuffle(roster).slice(0, 7).map(r => ({ id: r.id, n: QI.funName(), critter: r.critter, acc: 0.55 + Math.random() * 0.35 })) : shuffle(roster).slice(0, 7).map(r => ({ id: r.id, n: r.n, critter: r.critter, acc: r.acc })));
      const me = { id: 'me', n: myName, critter: myCritter, me: true, acc: 1 };
      const all = [me].concat(bots);
      all.forEach(p => { p.score = 0; p.gold = 0; p.pos = 0; p.up = true; p.hit = null; p.h = 0; });
      const s0 = LV ? net.start : 0; me.score = me.gold = me.pos = s0;
      st.current = { run, all, me, bots, right: 0, tries: 0, streak: 0, best: 0, n: 0, left: M === 'treasure' ? 180 : 0, hp: 720, max: 720, shield: 100, charged: false, wave: false, over: false,
        nd: QI.ninjaState(), trek: QI.trekState(), cs: QI.caseState(), tw: QI.stackState(), dv: QI.diveState(s0), cl: QI.climbState(s0), lk: QI.lockState(s0), bank: s0, nr: 0, dmg: 0, boss: QI.bossFor(LV ? net.code || 1 : 0), px: P ? P.state(s0, S.me && S.auth && S.auth.role === 'student' && !S.auth.guest ? S.me.lab : undefined) : null };
      if (LV) { st.current.nd.started = true; st.current.left = net.left; st.current.cs.pts = s0; if (M === 'boss') st.current.hp = st.current.max = 0; }
      if (M === 'trek' && phase === 'q') setPhase('path');
    }
    const slow = !!(S.prefs && S.prefs.slow), g = st.current, me = g.me, refresh = () => force(x => x + 1);
    g.phase = phase;
    const live = useRef(q); live.current = q;
    /* ----- a real game: my score goes out, everyone else's comes in ----- */
    const mine = () => P ? Math.round(P.score(g.px)) : M === 'classic' ? me.score : M === 'trek' ? g.bank + g.trek.loot : M === 'case' ? g.cs.pts : M === 'stack' ? g.bank + g.tw.floors.length : M === 'tower' ? g.bank + g.nd.kills : M === 'race' ? me.pos : M === 'lava' ? g.cl.h : M === 'boss' ? g.bank + g.dmg : M === 'treasure' ? g.dv.bank + g.dv.bag : M === 'hack' ? g.lk.pts : me.gold;
    const share = () => { if (!LV || g.over) return; if (P || ['trek', 'case', 'stack', 'treasure', 'hack'].includes(M)) me.gold = mine(); net.put(mine(), M === 'boss' && me.hit === false ? 0 : 1); };
    useEffect(share);
    useEffect(() => { if (!LV) return; const t = setInterval(share, 1000); return () => clearInterval(t); }, [run]);
    hear.current = ev => {
      if (ev.t === 'board') {
        const old = new Map(g.bots.map(b => [b.id, b]));
        g.bots = net.rows.filter(r => r.id !== net.me.id).map(r => Object.assign(old.get(r.id) || { id: r.id }, { n: r.n, critter: r.critter, score: r.s, gold: r.s, pos: r.s, h: r.s, hit: r.s || !r.x ? !!r.x : null }));
        g.all = [me].concat(g.bots); g.left = net.left; if (net.boss) { g.hp = net.boss.hp; g.max = net.boss.max; g.shield = net.boss.shield; }
      }
      if (g.over) { if (ev.t === 'lobby') { up(s => { s.ctx.joinStep = 'wait'; }); go('join'); } return; }
      if (ev.t === 'end') { const r = ev.rank || g.all.length, of = Math.max(ev.of, 1); if (M === 'boss') finish(ev.won, ev.won ? `${g.boss.n} defeated!` : g.shield <= 0 ? 'The shield broke' : 'Time\u2019s up', ev.won ? g.boss.bye : `${QI.bossSays(g.boss)} got through this time.`); else if (net.opt.pv) { const l = g.answers || [], ok = l.filter(a => a.ok).length; finish(l.length > 0 && ok / l.length >= 0.7, net.opt.n ? 'Thanks!' : 'Nice work!', net.opt.n ? ok === l.length ? `You got all ${ok} right.` : `You got ${ok} of ${l.length}. The ones you missed are in your garden now.` : `You finished with ${fmt(mine())} ${mode.unit}.`); } else finish(r <= 3, placeTitle(r), `You came ${nth(r)} of ${of} with ${fmt(mine())} ${mode.unit}.`); }
      if (ev.t === 'hostgone') finish(false, 'The game ended', 'Your teacher\u2019s page closed or lost its connection. Your answers still count.');
      if (ev.t === 'no') { settle(false); toast(QI.Net.WHY[ev.why], 'bad'); g.over = true; out(); }
      if (ev.t === 'lobby') { settle(false); g.over = true; up(s => { s.ctx.joinStep = 'wait'; }); go('join'); }
    };
    const nth = r => r + (r % 100 > 10 && r % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][r % 10] || 'th');
    const endIn = (f, ms) => { g.ending = true; setTimeout(() => { if (st.current === g) f(); }, ms); };
    // a question you miss comes back a few questions later, which is when trying again helps most
    const deal = () => { if (LV && net.opt.n) return deck(); const i = (g.redo || []).findIndex(r => g.n >= r.at); if (i < 0) return deck(); const r = g.redo.splice(i, 1)[0]; return { ...QI.deal(r.src), again: true }; };
    const nextQ = keep => { if (g.over || g.ending || g.tw.live || (P && g.px.rest)) return; setCut(false); const wipe = () => { if (keep !== true) setMsg(null); }; if (LV && net.opt.n && (g.answers || []).length >= net.opt.n) { setPhase('done'); wipe(); return; } if (P && P.total && !LV && g.n >= P.total) { me.gold = mine(); P.end(api); return; } if (LV && M === 'trek' && (g.trek.at >= 8 || g.trek.sup <= 0)) { g.bank += g.trek.loot; g.trek = QI.trekState(); } setQ(deal()); setPhase(M === 'trek' && !g.trek.cur ? 'path' : 'q'); wipe(); refresh(); };
    // move on after a moment, unless the player already pressed Next; wait longer when there's a reason to read
    const same = (f, ms) => { const k = live.current.key; setTimeout(() => { if (st.current === g && !g.over && live.current.key === k) f(); }, ms); }, SHOW = M === 'classic' ? 2300 : 1300;
    const nextIn = (ms, ok) => { const read = ok ? Math.min(ms, full ? 850 : 1050) : q.x ? Math.max(ms, 1500 + q.x.length * 45) : ms; if (full) { same(() => setCut(true), read); same(nextQ, read + SHOW); } else same(nextQ, read); };
    // you've picked what to do, so the next question comes straight away. With full-screen questions you see it happen first
    const move = () => { if (g.over || g.ending) return; if (full) { setPhase('show'); refresh(); same(() => nextQ(), SHOW); } else nextQ(true); };
    const skip = () => { if (full && !cut && phase === 'after') { setCut(true); return; } nextQ(); };
    const settle = (win, quiet) => {
      const answers = g.answers || []; if (!isStudent || !answers.length || g.paid || (LV && !net.opt.rw)) return null; g.paid = true;
      const keep = P ? s => { if (P.keep) P.keep(s, g.px, win); } : M === 'case' ? s => { s.me.cases = (s.me.cases || 0) + g.cs.solved; } : M === 'stack' ? s => { s.me.stack = Math.max(s.me.stack || 0, g.tw.floors.length); } : () => {};
      const pay = QI.payout(S.me, { answers, win, best: g.best, subject: set.subject });
      up(s => QI.withTrophies(s, () => { keep(s); QI.record(s, { answers, set, mode: M, win, best: g.best, pay, hw: G0.hw, cls: G0.cls, hosted: LV ? (QI.Net.info || {}).c : null }); }, quiet ? null : toast));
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
      setRes({ win, title, sub, right: g.right, tries: g.tries, tokens: pay ? pay.coins : 0, xp: pay ? pay.xp : 0, note, mats: pay && pay.mats, critter: myCritter, saved: !!pay, guest: !!(S.auth && S.auth.guest), log: answers.map(a => ({ q: a.q, pick: a.pick, right: a.right, ok: a.ok, x: a.x })), fix: LV && !net.opt.show ? [] : answers.filter(a => !a.ok).map(a => a.src), live: LV, isStudent, xp0: S.me.xp, had });
    };
    const rank = val => g.all.slice().sort((a, b) => val(b) - val(a)).indexOf(me) + 1;
    const placeTitle = r => r === 1 ? 'You won!' : r === 2 ? '2nd place!' : r === 3 ? '3rd place!' : `${nth(r)} place`;

    // let them see the right answer light up, then ask what they want to do with it
    const choose = () => { setMsg(null); setPhase('after'); setTimeout(() => { if (st.current === g && !g.over && !g.ending) { setCut(false); setPhase('pick'); } }, 800); };
    // same idea for the games that go straight on to something else
    const later = f => { setMsg(null); setPhase('after'); setTimeout(() => { if (st.current === g && !g.over && !g.ending) { setCut(false); f(); refresh(); } }, 800); };
    /* what a game in app-new-games.js can use */
    const api = { g, px: g.px, me, LV, S, set, phase, slow: slow || QI.calm, solo: !!G0.solo, student: isStudent, sfx, refresh, choose, nextQ, rank, nth, finish, setPhase, place: r => placeTitle(r), over: () => g.over || st.current !== g, say: (good, t) => { setMsg({ good, t }); setPhase('after'); refresh(); }, next: (ms, ok) => nextIn(ms, ok), wait: ms => same(nextQ, ms), move };
    /* ----- answers ----- */
    const onPick = (ok, i, left, typed) => {
      g.tries++; g.n++; (g.answers = g.answers || []).push({ src: q.src, q: q.q, pick: typed || (q.opts[i] || {}).t || '', right: q.right, ok, x: q.x, lv: q.lv });
      if (ok) { g.right++; g.streak++; g.best = Math.max(g.best, g.streak); if ([3, 5, 8, 12, 20].includes(g.streak)) { setPopStreak({ n: g.streak, id: Math.random() }); sfx('cheer'); } } else g.streak = 0;
      if (!ok && !(g.redo = g.redo || []).some(r => r.src === q.src)) g.redo.push({ src: q.src, at: g.n + 3 });
      if (LV) net.tell({ t: 'a', i: set.questions.indexOf(q.src), ok });
      const bots = LV ? [] : g.bots;
      if (P) { if (P.bot) bots.forEach(P.bot); P.answer(api, ok); me.gold = mine(); }
      if (M === 'classic') {
        if (ok) me.score += 500 + Math.round(Math.min(1, (left || 0) / q.t) * 500);
        bots.forEach(b => { if (Math.random() < b.acc) b.score += 500 + rand(0, 450); });
        setMsg(ok ? { good: true, t: `+${500 + Math.round(Math.min(1, (left || 0) / q.t) * 500)} points` } : { good: false, t: 'No points for that one.' });
        setPhase('after');
        if (!LV && g.n >= 10) { same(() => setCut(true), ok ? 850 : 1300); endIn(() => { const r = rank(p => p.score); finish(r <= 3, placeTitle(r), `You scored ${me.score.toLocaleString()} points.`); }, 3000); }
        else nextIn(ok ? 850 : 1300, ok);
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
        else { const r = QI.diveMiss(g.dv); setMsg({ good: false, t: r.had ? `Bump! The pufferfish spilled your bag. You kept ${r.kept} of ${r.had} gold.` : 'Not this time. You stay in the boat.' }); setPhase('after'); nextIn(1500, ok); }
        me.gold = mine();
      }
      if (M === 'hack') {
        bots.forEach(b => { if (Math.random() < b.acc * 0.3) b.gold += pick([100, 80, 80, 60]); });
        if (ok) { if (g.lk.open) QI.lockNext(g.lk); choose(); } else { setMsg({ good: false, t: 'No try this time.' }); setPhase('after'); if (!LV && g.n >= LOCKQ) endIn(lockEnd, 1500); else nextIn(1300, ok); }
      }
      if (M === 'race') {
        if (ok && g.wave) { g.wave = false; me.pos += 3; setMsg({ good: true, t: 'Whoosh! The wave took you 3 steps!' }); sfx('win'); setPhase('after'); raceOn(1300, ok); }
        else if (ok) choose();
        else { setMsg({ good: false, t: g.wave ? 'The wave rolled by without you.' : 'Your boat waits a turn.' }); g.wave = false; setPhase('after'); raceOn(1200, ok); }
      }
      if (M === 'lava') {
        const c = g.cl;
        if (ok) { const two = g.streak % 3 === 0; c.h += two ? 2 : 1; c.best = Math.max(c.best, c.h); c.jump = Date.now(); setTimeout(() => sfx('step'), 260); setMsg({ good: true, t: two ? 'Three in a row! Double jump!' : 'Up you go!' }); if (!LV && c.h >= TOP) { c.h = TOP; endIn(() => finish(true, 'You made it to the top!', `You climbed all ${TOP} rocks and the lava never caught you for long.`), 1100); setPhase('after'); refresh(); return; } }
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
    const caseAsk = k => { const c = QI.caseAsk(g.cs, k); sfx('join'); setMsg(null); g.acc = false; setPhase('think'); refresh(); };
    const caseAccuse = id => { const r = QI.caseAccuse(g.cs, id); g.acc = false; sfx(r.ok ? 'fanfare' : 'bad'); if (r.ok) { me.gold = g.cs.pts; setMsg({ good: true, t: `Got them! +${r.p} points` }); } else setMsg({ good: false, t: `It wasn\u2019t ${D.CRITTERS[id].n}. ${r.why}` }); setPhase('think'); refresh(); };
    const caseGo = () => { if (g.cs.done) QI.caseNext(g.cs); if (!LV && (g.cs.solved >= 3 || g.n >= CASEQ)) { caseEnd(); return; } nextQ(); };
    /* ----- Tower Up: the floor lands where you let go ----- */
    const STACKQ = 12, towerDrop = () => { const r = QI.stackDrop(g.tw); if (!r) return; me.gold = g.tw.floors.length; sfx(r.miss ? 'bad' : 'land'); if (r.perfect) setTimeout(() => sfx('coin'), 130); setMsg(r.miss ? { good: false, t: 'Missed! That floor is in the sea.' } : r.perfect ? { good: true, t: r.perfect > 1 ? 'Perfect again! Your tower gets wider.' : 'Perfect! Right on top.' } : { good: true, t: 'It\u2019s up! The edge fell off.' }); setPhase('show'); refresh(); towerNext(0, true); };
    const towerNext = (ms, ok) => { if (LV) { const top = g.tw.floors[g.tw.floors.length - 1]; if (top.w < 40) top.w = 40; } if (!LV && g.n >= STACKQ) endIn(() => { const f = g.tw.floors.length, r = rank(p => p.gold); finish(r <= 3, f >= 12 ? 'What a tower!' : placeTitle(r), `Your tower is ${f} floors high.`); }, (ms || 800) + 300); else ms ? nextIn(ms, ok) : move(); };
    /* ----- Treasure Dive ----- */
    const swimUp = () => { const got = QI.diveUp(g.dv); me.gold = mine(); sfx('coin'); setMsg({ good: true, t: `Safe! ${got} gold is yours.` }); move(); };
    const deeper = () => { sfx('plunge'); nextQ(); };
    /* ----- Island Race: 15 steps to the island ----- */
    const raceOn = (ms, ok) => { if (LV) { const L = 12; if (!net.opt.goal && Math.floor(me.pos / L) > Math.floor((g.was || 0) / L)) setMsg({ good: true, t: `You reached the island! Lap ${Math.floor(me.pos / L) + 1} starts now.` }); g.was = me.pos; ms ? nextIn(ms, ok) : move(); } else if (me.pos >= GOAL) { me.pos = GOAL; endIn(() => finish(true, 'You won the race!', 'You reached the island first.'), 700); } else ms ? nextIn(ms, ok) : move(); };
    const steady = () => { me.pos += 1; sfx('splash'); setMsg({ good: true, t: 'Steady as she goes. 1 step.' }); if (!LV && me.pos >= GOAL) { setPhase('show'); refresh(); } raceOn(0, true); };
    const waitWave = () => { g.wave = true; sfx('whoosh'); nextQ(); };
    /* ----- Boss Battle ----- */
    const HIT = LV ? 10 : 30, BIG = LV ? 30 : 90;
    const bossTurn = (dmg, miss, said) => {
      g.dmg += dmg; g.lastDmg = dmg; g.fx = Date.now(); let team = 0, slips = miss;
      if (!LV) { g.bots.forEach(b => { b.hit = Math.random() < b.acc; if (b.hit) team += 12; else slips++; }); g.hp = Math.max(0, g.hp - dmg - team); g.shield = Math.max(0, g.shield - slips * 4); }
      g.lastMiss = miss; setMsg({ good: !miss, t: LV ? said : `${said} The team hit it for ${team}.` }); setPhase(miss ? 'after' : 'show'); refresh();
      if (!LV && g.hp <= 0) endIn(() => finish(true, `${g.boss.n} defeated!`, g.boss.bye), 1500);
      else if (!LV && g.shield <= 0) endIn(() => finish(false, 'The shield broke', `${QI.bossSays(g.boss)} got through this time. Fix the shield a little sooner.`), 1000);
      else if (miss) nextIn(1500, false); else move();
    };
    const bossPick = what => {
      if (what === 'hit') { const d = g.charged ? BIG : HIT, was = g.charged; g.charged = false; sfx(was ? 'bighit' : 'hit'); bossTurn(d, 0, was ? `Charged strike! ${d} damage!` : `You hit ${g.boss.it} for ${d}.`); }
      if (what === 'charge') { g.charged = true; sfx('charge'); bossTurn(0, 0, 'You\u2019re charged up.'); }
      if (what === 'fix') { if (LV) net.tell({ t: 'fix' }); else g.shield = Math.min(100, g.shield + 20); sfx('build'); bossTurn(0, 0, 'You mended the shield.'); }
    };
    /* ----- Code Breaker ----- */
    const lockEnd = () => { const n = g.lk.opened, r = rank(p => p.gold); finish(n > 0 && r <= 4, n ? `${n} ${n === 1 ? 'safe' : 'safes'} open!` : 'The safe held', n ? `You came ${nth(r)} with ${fmt(g.lk.pts)} points.` : 'You were getting closer. Check which symbols turned green or yellow.'); };
    const lockGo = () => {
      const r = QI.lockTry(g.lk); me.gold = mine(); sfx(r.open ? 'unlock' : 'tick'); setPhase('show');
      setMsg(r.open ? { good: true, t: `Click! The safe is open. +${r.worth} points` } : { good: true, t: r.near ? `${r.near} in the right spot.${r.else ? ` ${r.else} in the wrong spot.` : ''}` : r.else ? `${r.else} in the code, but in the wrong spot.` : 'None of those are in the code. That helps too!' }); refresh();
      const done = !LV && (g.lk.opened >= 3 || g.n >= LOCKQ);
      if (done) { endIn(lockEnd, 1700); return; } if (r.open) { const L = g.lk, n = L.n; setTimeout(() => { if (st.current === g && !g.over && L.open && L.n === n) { QI.lockNext(L); refresh(); } }, 1700); } move();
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
    // games with a clock of their own
    const tick = useRef(null); tick.current = dt => { if (P && P.tick && !g.over && !g.ending && !document.hidden && !paused.current && !res) P.tick(api, dt); };
    useEffect(() => { if (!P || !P.tick) return; let was = performance.now(); const t = setInterval(() => { const n = performance.now(), dt = Math.min(1, (n - was) / 1000); was = n; tick.current(dt); }, P.every || 500); return () => clearInterval(t); }, [run]);
    // the lava only rises while a question is waiting for you, never while you read why an answer was right
    const paused = useRef(false); paused.current = !!how || (LV && (net.paused || net.state === 'lost'));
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
    useEffect(() => { if (run) { setCut(false); setQ(deck()); setPhase(M === 'trek' ? 'path' : 'q'); setMsg(null); } }, [run]);
    // someone who only typed a Game ID goes back to the front page, not into another student's home
    const out = () => { if (LV && S.auth && S.auth.guest) { try { sessionStorage.removeItem('class-island-guest'); } catch (e) { } up(s => { s.auth = null; s.route = 'home'; }); } else go(G0.back || (isStudent ? 'play' : 'sets')); };
    const leave = () => { if (!g.over) { const pay = settle(false); if (pay && pay.right) toast(`Saved: ${pay.right} right, +${pay.xp} XP.`, 'good'); } out(); };

    // Ninja Defense in a real game: when the lanterns go out you start a new garden, and the bots you stopped still count
    const again2 = (won) => { if (Date.now() - (g.re || 0) < 1500) return; g.re = Date.now(); g.bank += g.nd.kills; g.nr++; g.nd = Object.assign(QI.ninjaState(g.nr), { started: true }); toast(won ? 'The lanterns held! Here comes a new garden.' : `The lanterns went dark. New garden!${g.bank ? ' The enemies you stopped still count.' : ''}`, won ? 'good' : undefined); refresh(); };
    useEffect(() => { if (LV && M === 'tower' && g.nd.started) { g.nd.paused = net.paused; refresh(); } }, [net.paused]);

    QI.readAll = !!set.read && !LV;
    /* ----- arena drawings ----- */
    const clockText = LV && net.opt.n ? `${net.opt.n} questions` : g.left === null || g.left === undefined ? `First to ${fmt(net.opt.goal || mode.goal)}` : `${Math.floor(Math.max(0, g.left) / 60)}:${String(Math.max(0, g.left) % 60).padStart(2, '0')}`;
    // the scenes have room for eight animals: you and the seven in front
    const crowd = g.all.length <= 8 ? g.all : [me].concat(g.bots.slice().sort((a, b) => b.pos - a.pos).slice(0, 7));
    const lap = LV && !net.opt.goal ? 12 : 0, raceEnd = LV && net.opt.goal || 12, along = p => lap ? p.pos % 12 / 12 : Math.min(1, p.pos / raceEnd);
    /* the whole-screen picture for each game. bg: what's behind it. hud: numbers in the corner. val: what the score list counts */
    const goalLine = p => lap ? p.pos % 12 / 12 : Math.min(1, p.pos / raceEnd);
    const picture = () => {
      const { fit, w, h } = stage, sz = { w, h };
      if (P) return { val: p => p.me ? Math.round(P.score(g.px)) : p.gold, ...P.scene(api, fit, sz) };
      if (M === 'classic') return { bg: '#BDE7F5', sea: '#2A86C2', hud: [], el: LV && net.opt.pv ? html`<div className="absolute inset-0 grid place-items-center"><div className="text-center"><${QI.Float} critter=${myCritter} className="w-52 mx-auto" /><p className="letter ink-text text-white text-6xl sm:text-8xl leading-none mt-4 tabular-nums">${fmt(me.score)}</p><p className="letter ink-text text-white text-3xl">points</p></div></div>` : html`<div className="absolute inset-x-0 top-0" style=${{ height: h }}><${QI.PillarStage} box players=${g.all} val=${p => p.score} /></div>` };
      if (M === 'trek') return { bg: '#1C9BB5', val: p => p.gold, hud: [['Treasure', g.trek.loot], ['Stop', `${Math.min(g.trek.at + 1, 8)} of 8`], ['Supplies', html`<span className="flex gap-1 py-0.5" role="img" aria-label=${g.trek.sup + ' supplies left'}>${[0, 1, 2, 3, 4].map(i => html`<span key=${i} className=${i < g.trek.sup ? '' : 'opacity-25 grayscale'}><${QI.Pic} n="pack" size=${24} /></span>`)}</span>`]], el: html`<${QI.TrekMap} t=${g.trek} critter=${myCritter} box=${fit(380 / 260, 1100, 4)} />` };
      if (M === 'hack') return { bg: '#0F5F69', val: p => p.gold, hud: [['Points', g.lk.pts]], say: 0.7, el: html`<${QI.LockBoard} L=${g.lk} box=${{ height: h }} />` };
      if (M === 'treasure') return { bg: '#CDEBF0', val: p => p.me ? mine() : p.gold, hud: !LV ? [['Time', clockText, g.left <= 15]] : [], low: true, el: html`<${QI.DiveBoard} dv=${g.dv} critter=${myCritter} box=${fit(400 / 372, 9999, 0)} />` };
      if (M === 'race') { const rows = Math.max(3, Math.min(crowd.length, Math.floor(h / 62))), show = crowd.length <= rows ? crowd : crowd.filter((p, i) => p.me || i < rows); return { bg: '#2FA3B8', cls: 'water', hud: [], el: html`<div className="absolute inset-x-0 top-0 flex flex-col" style=${{ height: h }}>
          <div className="absolute right-[-3%] inset-y-[-6%] w-[15%] rounded-l-[45%] bg-[#F3CF86] border-l-[5px] border-[#81652F]"></div><div className="absolute right-[-2%] inset-y-[6%] w-[9%] rounded-l-[45%] bg-[#6DBE55] border-l-[5px] border-[#28652E]"></div><div className="absolute right-[12%] inset-y-0 w-[8px]" style=${{ background: 'repeating-linear-gradient(180deg,#2B2A3A 0 10px,#fff 10px 20px)' }}></div><div className="absolute right-[1.5%] top-[42%] w-[6.4%] max-w-[90px]"><${QI.Svg} svg=${A.itemSvg('palm')} className="w-full aspect-square" /></div>
          ${show.map((p, i) => html`<div key=${p.id} className=${cx('relative flex-1 border-b-[3px] border-dashed border-white/50 last:border-0', p.me && 'bg-white/20')}><span className=${cx('absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-base sm:text-xl !leading-none max-w-[24%] px-2 py-1.5 rounded-xl border-[3px] border-ink z-10 truncate', p.me ? 'bg-sun text-ink' : 'bg-white text-ink')}>${p.me ? 'You' : QI.wrapName(p.n)}${lap && p.pos >= 12 ? ` (lap ${Math.floor(p.pos / 12) + 1})` : ''}</span>
            <div className="absolute top-[46%] -translate-y-1/2 transition-[left] duration-700 ease-out" style=${{ left: `${w < 640 ? 32 + goalLine(p) * 44 : 22 + goalLine(p) * 61}%` }}><div className="relative" style=${{ width: Math.min(74, h / show.length * 0.8), height: Math.min(74, h / show.length * 0.8) }}><span className="absolute -left-[46%] top-[70%] w-[30%] h-[4px] rounded-full bg-white/80"></span><${QI.Svg} svg=${BOAT(SAILS[i % SAILS.length])} className="absolute -left-[30%] -right-[30%] bottom-[-26%] rock-boat" /><${QI.Critter} bare=${1} id=${p.critter} className="relative w-full h-full bob" /></div></div></div>`)}</div>` }; }
      if (M === 'lava') return { bg: '#4A2B45', val: p => p.me ? g.cl.h : p.h, hud: [], lead: LV, low: true, el: html`<${QI.ClimbBoard} c=${g.cl} critter=${myCritter} others=${g.bots} top=${LV ? 0 : TOP} hearts=${LV ? undefined : 3 - g.cl.splash} box=${{ left: Math.max(0, (w - Math.min(w, h * 1.3)) / 2), width: Math.min(w, h * 1.3), height: h }} />` };
      if (M === 'boss') return { bg: g.boss.sea, hud: [], el: html`<${QI.BossBoard} boss=${g.boss} hp=${g.hp} max=${g.max || g.hp} shield=${Math.round(g.shield)} crew=${g.all} charged=${g.charged} out=${g.max && g.hp <= 0 ? 'won' : ''} box=${(b => ({ ...b, top: Math.max(b.top, h - b.height) }))(fit(400 / 270, 9999, 0))} /><div className="absolute left-1/2 -translate-x-1/2 top-3 z-[5] w-[min(560px,94%)] inked bg-white px-3 sm:px-4 py-2.5 grid gap-2"><${QI.BossBar} label=${g.boss.n} v=${g.hp} max=${g.max} color="#D9513F" /><${QI.BossBar} label="Class shield" v=${Math.round(g.shield)} max=${100} color="#2A86C2" /></div>` };
      if (M === 'case') return { bg: '#2E3A66', hud: [], el: html`<${QI.CaseBoard} c=${g.cs} accuse=${phase === 'think' && g.acc} onAccuse=${caseAccuse} refresh=${refresh} box=${{ height: h }} />` };
      if (M === 'stack') return { bg: '#F9B58E', sea: '#1C9BB5', val: p => p.gold || 1, hud: [['Floors', g.tw.floors.length]], el: html`<${QI.StackBoard} s=${g.tw} onDrop=${towerDrop} box=${(b => ({ ...b, top: h - b.height }))(fit(300 / 400, 9999, 0))} />` };
      if (M === 'tower') return { bg: '#E8CF9A', hud: [], el: html`<div className="absolute inset-x-0 top-0 overflow-y-auto no-bar" style=${{ height: h }}><${QI.NinjaBoard} key=${run + '-' + g.nr} g=${g} onFinish=${LV ? again2 : finish} room=${{ h, w }} /></div>` };
    };

    const pic = picture(), other = P && P.view(api), asking = !other && (phase === 'q' || phase === 'after'), cover = full && asking && !cut, total = LV ? net.opt.n : P ? P.total : { classic: 10, case: CASEQ, stack: STACKQ, hack: LOCKQ }[M], at = g.n + (phase === 'q' ? 1 : 0);
    const nextBtn = (phase === 'after' || (phase === 'show' && full)) && !g.over && !g.ending && !(phase === 'after' && ['hack', 'treasure'].includes(M) && msg && msg.good) && (msg || M === 'classic');
    const panel = other ? other
      : M === 'treasure' && phase === 'pick' ? html`<${QI.DiveChoose} dv=${g.dv} onUp=${swimUp} onDown=${deeper} />`
      : phase === 'done' ? html`<${QI.Pick} title="All done!" sub="Look up at the board. Your teacher will show how the class did."><${QI.Critter} id=${myCritter} className="w-32 h-32 mx-auto qi-hop" /></${QI.Pick}>`
      : M === 'race' && phase === 'pick' ? html`<${QI.RaceChoose} onSteady=${steady} onWave=${waitWave} />`
      : M === 'boss' && phase === 'pick' ? html`<${QI.BossChoose} charged=${g.charged} shield=${Math.round(g.shield)} hit=${HIT} big=${BIG} onPick=${bossPick} />`
      : M === 'hack' && phase === 'pick' ? html`<${QI.LockChoose} L=${g.lk} onTry=${lockGo} refresh=${refresh} />`
      : M === 'case' && phase === 'ask' ? html`<${QI.CaseAsk} c=${g.cs} onAsk=${caseAsk} />`
      : M === 'case' && phase === 'think' ? html`<${QI.CaseThink} refresh=${refresh} c=${g.cs} accuse=${g.acc} onName=${() => { g.acc = true; sfx('pop'); refresh(); }} onCancel=${() => { g.acc = false; refresh(); }} onNext=${caseGo} />`
      : M === 'stack' && phase === 'drop' ? html`<div className="text-center"><button type="button" onPointerDown=${e => { e.preventDefault(); towerDrop(); }} onClick=${e => { if (!e.detail) towerDrop(); }} className="btn btn-yellow !h-20 !px-14 !text-4xl focus-ring">Drop</button><p className="inked bg-white text-ink w-fit mx-auto mt-2.5 px-4 py-1.5 text-lg leading-tight">Wait until it turns green, then press Drop.</p></div>`
      : M === 'trek' && phase === 'path' ? html`<${QI.TrekChoose} t=${g.trek} onPick=${k => { sfx('pop'); QI.trekPick(g.trek, k); setMsg(null); setPhase('q'); refresh(); }} />`
      : asking && !(full && cut) ? html`<${QI.QuestionCard} look=${cover ? 'cover' : 'dock'} q=${q} onPick=${onPick} locked=${phase !== 'q'} timer=${M === 'classic' && !how && !(LV && net.paused)} hide=${LV && !net.opt.show} compact=${M === 'tower'} who=${myCritter} kid=${!!set.read} read=${!!set.read && !LV && !how} onNext=${nextBtn && phase === 'after' ? skip : null} />` : null;
    return html`<div className=${cx('stage', 'stage-' + M, cover && 'stage-cover', stage.side && !cover && 'stage-side')} style=${{ '--dock': stage.H - stage.h + 'px' }}>
      ${popStreak && html`<div key=${popStreak.id} className="fixed inset-x-0 top-24 z-40 grid place-items-center pointer-events-none"><div className="reveal-pop px-6 py-3 inked !border-4 bg-sun text-ink font-display font-bold text-3xl sm:text-5xl flex items-center gap-2"><span className="flame inline-flex"><${QI.Icon} n="Flame" size=${34} /></span>${popStreak.n} in a row!</div></div>`}
      <header className="bar relative z-30 border-b-4 border-ink shrink-0">
        <div className="px-3 sm:px-5 h-[60px] flex items-center gap-2 sm:gap-3">
          <${QI.Btn} kind="white" icon="X" onClick=${leave} label="Leave the game" className="!px-3 !h-11" />
          <span className="max-sm:hidden"><${QI.Pic} n=${mode.icon} size=${38} /></span>
          <div className="min-w-0 flex-1"><h1 className="font-display font-bold text-xl text-ink leading-tight truncate">${LV && net.opt.n ? 'Quick check' : mode.n}</h1><p className="text-sm sm:text-base text-ink/80 leading-none truncate">${total ? `Question ${Math.min(Math.max(1, at), total)} of ${total}` : G0.solo ? set.title : `Game ID ${G0.code || ''}`}</p></div>
          ${LV && html`<span className=${cx('h-11 px-3 rounded-xl border-[3px] border-ink font-display font-bold text-lg flex items-center gap-1.5 tabular-nums shrink-0', g.left !== null && g.left <= 15 ? 'bg-coral text-white' : 'bg-white text-ink')}><${QI.Icon} n=${g.left === null ? 'Target' : 'Timer'} size=${20} />${clockText}</span>`}
          <span className="hidden sm:flex h-11 px-3 rounded-xl bg-white border-[3px] border-ink text-leaf font-display font-bold items-center gap-1.5 tabular-nums"><${QI.Icon} n="Check" />${g.right} right</span>
          ${both && html`<${QI.Btn} kind="white" onClick=${() => { sfx('pop'); setCut(false); up(s => { s.prefs.qfull = !full; }); }} label=${full ? 'Show the game behind the question' : 'Make the question fill the screen'} className="!px-3 !h-11"><${QI.Icon} n=${full ? 'Minimize' : 'Maximize'} size=${22} /></${QI.Btn}>`}
          <${QI.Btn} kind="white" onClick=${() => setHow('help')} label="How to play" className="!px-3 !h-11"><${QI.Icon} n="CircleHelp" size=${22} /></${QI.Btn}>
        </div>
      </header>
      <main ref=${stage.body} className=${cx('relative flex-1 min-h-0 overflow-hidden', pic.cls)} style=${{ background: pic.bg }}>
        ${pic.sea && html`<div className="absolute inset-x-0 bottom-0" style=${{ top: stage.h - 2, background: pic.sea }}></div>`}
        <div className=${cx('absolute inset-0', cover && 'invisible', stage.side && panel && 'overflow-hidden')} style=${stage.side && panel ? { right: '56%' } : undefined} aria-hidden=${cover ? 'true' : undefined}>${pic.el}${!cover && html`<div className=${pic.low ? 'stage-low' : 'contents'}><${QI.StageHud} items=${pic.hud || []} /></div>`}${!cover && pic.val && pic.lead !== false && g.all.length > 1 && stage.h > 250 && html`<${QI.LeadMini} players=${g.all} val=${pic.val} /><${QI.RankChip} players=${g.all} val=${pic.val} />`}</div>
        ${msg && !cover && html`<div className="absolute inset-x-0 z-[8] grid place-items-center px-3 pointer-events-none" style=${{ right: stage.side && panel ? '56%' : 0, top: M === 'classic' ? '9%' : M === 'boss' ? 104 : `calc((100% - var(--dock)) * ${panel ? pic.say || (stage.w < 640 ? 0.36 : 0.12) : 0.3})` }}><div key=${msg.t} role="status" className=${cx('pop-in inked !border-4 px-5 py-2.5 font-display font-bold flex items-center gap-2.5 max-w-[min(720px,100%)] leading-tight', (M === 'classic' || !panel) && M !== 'boss' ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-2xl', msg.good ? 'bg-sun text-ink' : 'bg-white text-ink')}><${QI.Icon} n=${msg.good ? 'CircleCheck' : 'Info'} size=${26} />${msg.t}</div></div>`}
        <div ref=${stage.dock} className=${cx('absolute inset-x-0 bottom-0 z-10', cover ? 'top-0' : 'stage-dock')}>${panel}${!panel && nextBtn && html`<div className="text-center pb-1"><${QI.Btn} kind="white" size="lg" onClick=${skip}>Next question</${QI.Btn}></div>`}</div>
      </main>
      ${LV && !res && (net.paused || net.state === 'lost') && html`<div className="fixed inset-0 z-[60] grid place-items-center p-6 fade-in" style=${{ background: 'rgba(15,60,68,.78)' }} role="alertdialog" aria-label=${net.state === 'lost' ? 'Reconnecting' : 'Paused'}><div className="text-center text-white grid gap-3 justify-items-center"><${QI.Float} critter=${myCritter} className="w-44" /><h2 className="ink-text letter text-5xl sm:text-6xl leading-none">${net.state === 'lost' ? 'Lost the connection' : 'Paused'}</h2><p className="text-2xl dots">${net.state === 'lost' ? 'Trying to get you back in' : 'Waiting for your teacher'}</p></div></div>`}
      ${how && !res && (how === 'help' && M === 'tower' ? html`<${QI.HowTo} mode=${M} onClose=${howDone} />` : html`<${QI.KnowHow} key=${how} mode=${M} live=${LV} start=${how === 'ask' ? 'ask' : 'cards'} last=${how === 'ask' ? 'Play' : 'Back to the game'} onDone=${howDone} />`)}
      ${res && html`<${QI.Results} res=${res} onAgain=${again} onBack=${leave} onFix=${() => go('study', { study: { kind: 'fix', qs: res.fix, back: G0.back || 'practice' } })} />`}
    </div>`;
  };
})();
