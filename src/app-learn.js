/* Class Island: what a student has learned. Every answer is kept, mistakes come back until they stick,
   and all rewards for playing are worked out here so every game mode pays the same way. */
(function () {
  const { useState, useEffect, useMemo } = React;
  const { html, D, A, cx } = QI;
  const DAY = 86400000;
  const dayNum = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
  QI.dayNum = dayNum;
  const WAIT = [0, 1, 3, 7], CAP = 300;          // days until a fixed mistake comes back; most coins a day from games
  QI.COIN_CAP = CAP;
  const slim = q => ({ q: q.q, a: q.a, c: q.c, t: q.t, type: q.type, x: q.x, lv: q.lv, img: null });

  /* ---------- days and streak ---------- */
  QI.today_ = me => { const k = dayNum(); me.days = me.days || {}; const d = me.days[k] = me.days[k] || { right: 0, tries: 0, games: 0, coins: 0, subj: {} }; const old = Object.keys(me.days).map(Number).sort((a, b) => a - b); while (old.length > 60) { const x = old.shift(); if (me.days[x].right >= 5) me.daysGone = (me.daysGone || 0) + 1; delete me.days[x]; } return d; };
  // a day counts once you get 5 questions right
  QI.streak = me => { const ok = n => ((me.days || {})[n] || {}).right >= 5; let n = dayNum(), c = 0; if (!ok(n)) n--; while (ok(n)) { c++; n--; } return c; };

  // a teacher can ask for a few right answers each day before anyone builds. If you're in several classes, one is enough to ask.
  const EARN = 5;
  QI.buildLock = S => { if (!S.auth || S.auth.role !== 'student') return null; const c = QI.myClasses(S).find(c => c.buildRule === 'earned'), d = (S.me.days || {})[dayNum()], left = EARN - ((d && d.right) || 0); return c && left > 0 ? { c, left, need: EARN } : null; };


  /* ---------- mistakes ---------- */
  QI.due = me => (me.miss || []).filter(m => m.due <= dayNum());
  function track(me, a) {
    const i = me.miss.findIndex(m => QI.keyOf(m.q) === QI.keyOf(a.src)), m = me.miss[i];
    if (!a.ok) { if (m) { m.box = Math.max(0, m.box - 1); m.due = dayNum(); m.n++; } else { me.miss.unshift({ q: slim(a.src), subj: a.subj, box: 0, due: dayNum(), n: 1, at: dayNum() }); me.miss = me.miss.slice(0, 120); } return false; }
    // "I guessed": a right answer that was luck doesn't grow. It comes back tomorrow
    if (a.guess) { if (m) m.due = dayNum() + 1; else { me.miss.unshift({ q: slim(a.src), subj: a.subj, box: 0, due: dayNum() + 1, n: 0, at: dayNum() }); me.miss = me.miss.slice(0, 120); } return false; }
    if (!m || m.due > dayNum()) return false;
    const old = m.at !== dayNum(); // missing something and fixing it in the same breath isn't fixing an old mistake
    m.box++; if (m.box >= WAIT.length) { me.miss.splice(i, 1); me.bloom = { ...(me.bloom || {}), [m.subj]: ((me.bloom || {})[m.subj] || 0) + 1 }; me.tokens += 5; } else m.due = dayNum() + WAIT[m.box];
    return old;
  }

  /* ---------- quests: three small goals a day, all about learning ---------- */
  QI.quests = S => {
    const me = S.me, n = dayNum(); if (me.quest && me.quest.day === n) return me.quest.list;
    let r = (n * 7919 + me.name.length * 131) % 9973; const rnd = k => { r = (r * 9301 + 49297) % 233280; return r % k; };
    const subj = Object.keys(D.SUBJECTS), hw = QI.myClassesOf(S).some(c => QI.todo(S, c.id));
    const pool = [{ k: 'subj', subj: subj[rnd(subj.length)], need: 6 }, { k: 'row', need: 5 }, { k: 'give', need: 3 }, { k: 'games', need: 2 }];
    const list = [{ k: 'right', need: 15 }]; if (hw) list.push({ k: 'hw', need: 1 }); if (QI.due(me).length >= 3) list.push({ k: 'fix', need: 3 });
    while (list.length < 3) { const q = pool.splice(rnd(pool.length), 1)[0]; if (q.k === 'give' && !QI.myClassesOf(S).length) continue; list.push(q); }
    return list.slice(0, 3).map(q => ({ ...q, have: 0 }));
  };
  QI.myClassesOf = S => (S.me.classes || []).map(id => S.classes.find(c => c.id === id)).filter(c => c && !c.archived);
  QI.questText = q => ({ right: `Get ${q.need} questions right`, hw: 'Finish some homework', fix: `Water ${q.need} plants in your garden`, subj: `Get ${q.need} ${q.subj} questions right`, row: `Get ${q.need} right in a row`, give: `Give ${q.need} materials to a class`, games: `Play ${q.need} games` }[q.k]);
  QI.quest = (s, k, n, subj) => {
    const list = QI.quests(s); s.me.quest = { day: dayNum(), list };
    list.forEach(q => { if (q.k !== k || (q.subj && q.subj !== subj) || q.have >= q.need) return; q.have = k === 'row' ? Math.max(q.have, Math.min(n, q.need)) : Math.min(q.need, q.have + n); if (q.have >= q.need) { s.me.tokens += 10; Object.keys(D.MATS).forEach(m => { s.me.mats[m] = (s.me.mats[m] || 0) + 2; }); s.me.questsDone = (s.me.questsDone || 0) + 1; QI._questDone = QI.questText(q); } });
  };

  /* ---------- a class learns together: right answers feed its landmarks, its size and its weekly goal ---------- */
  QI.classLearn = (s, id, subj, n) => {
    const c = s.cls.id === id ? s.cls : s.classes.find(x => x.id === id); if (!c || c.id == null || n <= 0) return;
    QI.tellClass(s, id, { learned: n, subj }); c.marks = c.marks || {}; c.marks[subj] = (c.marks[subj] || 0) + n; c.total = (c.total || 0) + n;
    const g = c.goal; if (g && !g.done && (!g.subj || g.subj === subj)) { g.got += n; if (g.got >= g.need) { g.got = g.need; g.done = Date.now(); c.posts.unshift({ id: 'p' + Date.now(), kind: 'goal', to: '', text: `We did it! ${g.need} right answers${g.subj ? ' in ' + g.subj : ''}.${g.reward ? ' Reward: ' + g.reward : ''}`, at: Date.now() }); if (QI.inClass(s, id) && QI.once(s.me, 'g' + id + g.at)) s.me.tokens += 20; } }
  };

  /* ---------- pay and record: the one place a finished (or left) game turns into progress ---------- */
  QI.payout = (me, { answers, win, best, subject }) => {
    const right = answers.filter(a => a.ok).length, hard = answers.filter(a => a.ok && a.lv === 3).length;
    const got = ((me.days || {})[dayNum()] || {}).coins || 0, raw = right * 3 + hard + (right >= 3 ? (win ? 15 : 4) : 0) + (best >= 3 ? best : 0);
    return { right, tries: answers.length, coins: Math.max(0, Math.min(raw, CAP - got)), capped: raw > CAP - got, xp: right * 10 + hard * 5 + (right >= 3 ? 20 : 0), mats: QI.earnMats(subject, right + hard), streakBonus: best >= 3 ? best : 0 };
  };
  QI.record = (s, { answers, set, mode, win, best, pay, hw, cls, hosted }) => {
    const me = s.me, day = QI.today_(me), subj = set.subject || 'Math'; let fixed = 0;
    answers.forEach(a => { if (track(me, { ...a, subj: a.subj || subj })) fixed++; });
    const first = !day.sailed && mode !== 'visitor', weeks = QI.myClassesOf(s).map(c => QI.weekOf(c.id === s.cls.id ? s.cls : c)).filter(Boolean);
    me.tokens += pay.coins; day.coins += pay.coins; me.xp += pay.xp; const more = weeks.some(w => w.k === 'build') ? 2 : 1; Object.keys(pay.mats).forEach(k => { me.mats[k] = (me.mats[k] || 0) + pay.mats[k] * more; });
    if (pay.right >= 5) me.mats[D.SUBMAT[subj] || 'wood'] += QI.learnBonus(me);
    day.right += pay.right; day.tries += pay.tries; day.games++; day.subj[subj] = (day.subj[subj] || 0) + pay.right;
    me.stats.right += pay.right; me.stats.tries = (me.stats.tries || 0) + pay.tries; me.stats.games++; if (win) me.stats.wins++; me.stats.best = Math.max(me.stats.best, best || 0); me.stats.fixed = (me.stats.fixed || 0) + fixed; day.fixed = (day.fixed || 0) + fixed;
    const log = answers.map(a => ({ q: a.q, pick: a.pick, right: a.right, ok: a.ok, x: a.x, s: a.subj || subj }));
    if (answers.length) { me.results.unshift({ id: 'r' + Date.now(), title: set.title, subj, mode, at: Date.now(), right: pay.right, tries: pay.tries, log: log.slice(0, 40), hw: hw || null }); me.results = me.results.slice(0, 30); }
    QI.quest(s, 'right', pay.right); QI.quest(s, 'subj', pay.right, subj); QI.quest(s, 'row', best || 0); if (pay.right) QI.quest(s, 'games', 1); if (fixed) QI.quest(s, 'fix', fixed);
    // every class this student is in gets the wind from this game, and the animal they're looking for gets closer
    // (a game the teacher hosted for a class already gives that class its wind, from the teacher's screen)
    if (answers.length && mode !== 'visitor') { if (answers.length >= 3) day.sailed = 1; QI.myClassesOf(s).filter(c => c.id !== hosted).forEach(c => QI.sail(s, c.id, QI.windFor({ tries: pay.tries, right: pay.right, fixed, first, subj, week: QI.weekOf(c.id === s.cls.id ? s.cls : c) }), me.name)); }
    QI.petStep(s, pay.right, subj, weeks.some(w => w.k === 'animals'));
    let doneHw = false; const a = hw && s.assign.find(x => x.id === hw);
    if (a) {
      const id = a.cls || 'c1', p = me.hwp[a.id] = me.hwp[a.id] || { log: [] }; p.log = p.log.concat(log);
      QI.addBricks(s, id, pay.right); QI.classLearn(s, id, subj, pay.right);
      if (p.log.length >= a.goal) { doneHw = true; const first = !me.hw[a.id]; s.subs = s.subs || []; s.subs.unshift({ id: QI.newId(s, 'u'), hw: a.id, cls: id, sid: 'me', who: me.name, critter: me.critter, at: Date.now(), right: p.log.filter(l => l.ok).length, tries: p.log.length, log: p.log.slice(0, 60), note: '' }); me.hw[a.id] = true; me.hwp[a.id] = { log: [] }; if (first) { me.tokens += 10; QI.quest(s, 'hw', 1); } }
    } else if (cls && QI.inClass(s, cls)) { QI.addBricks(s, cls, pay.right); QI.classLearn(s, cls, subj, pay.right); }
    return { fixed, doneHw };
  };

  /* ---------- homework ---------- */
  QI.CALM = { id: 'calm', n: 'Quiet practice', d: 'No timer and no rivals. Missed questions come back at the end.', icon: 'Leaf', color: '#18808A', tags: [] };
  QI.ANYMODE = { id: 'any', n: 'Students pick', icon: 'Shuffle', color: '#3F4659', tags: [] };
  QI.GARDENHW = { id: 'garden', n: 'Their own mistakes', d: 'Everyone waters the questions they missed.', icon: 'Leaf', color: '#2F8A4B', tags: [] };
  QI.hwMode = id => id === 'calm' ? QI.CALM : id === 'garden' ? QI.GARDENHW : id === 'any' ? QI.ANYMODE : QI.modeOf(id);
  QI.hwLeft = (S, a) => Math.max(0, a.goal - ((S.me.hwp[a.id] || { log: [] }).log.length));
  QI.startHw = (go, a, back = 'class') => a.mode === 'garden' ? go('study', { study: { kind: 'fix', hw: a.id, back } }) : a.mode === 'any' ? go('soloSelect', { soloSetId: a.setId, soloHw: a.id, soloBack: back }) : a.mode === 'calm' ? go('study', { study: { kind: 'calm', setId: a.setId, hw: a.id, back } }) : go('game', { game: { setId: a.setId, mode: a.mode, solo: true, back, hw: a.id } });
  // the latest work each student handed in
  QI.handedIn = (S, hw) => { const seen = {}, out = []; (S.subs || []).filter(u => u.hw === hw).sort((a, b) => b.at - a.at).forEach(u => { const k = u.who.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(u); } }); return out; };
  /* made-up work for the sample classes, so results pages have something real to show */
  QI.seedSubs = s => {
    const all = s.sets.concat(s.discover); let t = 77; const R = () => { t = (t * 9301 + 49297) % 233280; return t / 233280; }; const out = [];
    s.assign.forEach((a, k) => {
      const c = s.classes.find(x => x.id === (a.cls || 'c1')), set = all.find(x => x.id === a.setId); if (!c || !set || !D.CLASSES.some(x => x.id === c.id)) return;
      const roster = D.CLASSES.find(x => x.id === c.id).roster, qs = set.questions.filter(QI.playable);
      roster.forEach((st, i) => {
        if (st.n === 'Maya' && a.id !== 'a3') return; if (st.n !== 'Maya' && R() > (a.id === 'a3' ? 0.93 : 0.62)) return;
        const log = Array.from({ length: a.goal }, (_, j) => { const q = qs[(i + j) % qs.length], hard = [2, 4, 7].includes((i + j) % qs.length) ? 0.28 : 0, ok = R() < Math.min(0.97, st.acc - hard + 0.05), wrong = QI.isShort(q) ? 'not sure' : QI.isOrder(q) ? q.a.slice().reverse().join(', ') : q.a.filter((x, z) => z !== q.c && x)[Math.floor(R() * (q.a.filter(Boolean).length - 1))]; return { q: q.q, pick: ok ? QI.rightOf(q) : wrong, right: QI.rightOf(q), ok, x: q.x || '' }; });
        out.push({ id: 'u' + k + '_' + i, hw: a.id, cls: c.id, sid: st.id, who: st.n, critter: st.critter, at: Math.min(Date.now() - 3600000, (a.at || Date.now()) + (0.3 + R() * 1.4) * DAY), right: log.filter(l => l.ok).length, tries: log.length, log, note: st.n === 'Maya' ? 'Great work on the adding ones! Take another look at 5/6 \u2212 1/3.' : '' });
      });
    });
    return out;
  };

  /* ---------- the "here's how you did" list used after games, on Profile and in homework ---------- */
  QI.AnswerList = function AnswerList({ log, onlyWrong }) {
    const list = onlyWrong ? log.filter(l => !l.ok) : log;
    return html`<ul className="grid gap-2 text-left">${list.map((l, i) => html`<li key=${i} className="rounded-xl bg-slate-100 px-4 py-3 flex gap-3"><span className=${cx('mt-0.5', l.ok ? 'text-leaf' : 'text-[#C43D3D]')}><${QI.Icon} n=${l.ok ? 'CircleCheck' : 'CircleX'} size=${22} /></span><div className="min-w-0 flex-1"><p className="font-bold text-ink break-words">${l.q}</p><p className="text-sm font-semibold text-slate-600 break-words">${l.ok ? l.pick : html`${l.pick ? html`Answered ${l.pick}. ` : 'No answer. '}<span className="text-leaf">Right answer: ${l.right}</span>`}</p>${!l.ok && l.x && html`<p className="text-sm font-semibold text-ink mt-1 break-words">${l.x}</p>`}</div></li>`)}</ul>`;
  };

  /* ---------- calm study screens: fix mistakes, practice without pressure, flashcards ---------- */
  function Frame({ title, sub, back, children, bar, place = 'g-calm' }) {
    const { go } = QI.useApp();
    return html`<div className="min-h-[100dvh]"><${QI.Ground} route=${place} /><header className="bar bar-wave sticky top-0 z-30"><div className="max-w-3xl mx-auto px-4 h-[68px] flex items-center gap-3"><${QI.Btn} kind="white" icon="X" label="Leave" className="!px-3" onClick=${back} /><div className="min-w-0 flex-1"><h1 className="font-display font-bold text-xl text-ink leading-tight">${title}</h1><p className="text-sm text-slate-600 font-semibold truncate">${sub}</p></div>${bar}</div></header><main className="max-w-3xl mx-auto px-4 py-6 grid gap-4">${children}</main></div>`;
  }
  // garden homework: the thirsty plants first, then the rest of the garden, then easy ones from this class's own sets
  const gardenHw = (S, a) => {
    if (!a) return []; const n = Math.max(1, QI.hwLeft(S, a)), out = S.me.miss.slice().sort((x, y) => x.due - y.due).map(m => m.q), have = new Set(out.map(QI.keyOf));
    if (out.length < n) { const all = S.sets.concat(S.discover), ids = S.assign.filter(x => (x.cls || 'c1') === (a.cls || 'c1')).map(x => x.setId), sets = all.filter(s => ids.includes(s.id)); (sets.length ? sets : all.slice(0, 3)).forEach(s => s.questions.filter(QI.playable).forEach(q => { if (out.length < n && !have.has(QI.keyOf(q))) { have.add(QI.keyOf(q)); out.push(q); } })); }
    return out.slice(0, n);
  };
  QI.Study = function Study() {
    const { S, up, go, sfx, toast } = QI.useApp();
    const st = S.ctx.study || { kind: 'calm', setId: S.discover[0].id }, isStu = S.auth.role === 'student';
    const set = useMemo(() => st.kind === 'fix' ? { title: st.hw ? 'Homework' : 'Questions you missed before', subject: null, questions: st.hw ? gardenHw(S, S.assign.find(a => a.id === st.hw)) : (st.qs || QI.due(S.me).map(m => m.q)).slice(0, 10) } : QI.findSet(S, st.setId), []);
    const hwA = st.hw && S.assign.find(a => a.id === st.hw);
    const want = st.kind === 'fix' ? set.questions.length : Math.min(hwA ? QI.hwLeft(S, hwA) || hwA.goal : 10, Math.max(set.questions.filter(QI.playable).length, hwA ? 99 : 0));
    const [run, setRun] = useState(() => { const deck = QI.makeDeck(set); return { list: Array.from({ length: want }, () => deck()), i: 0, answers: [], again: 0, best: 0, row: 0 }; });
    const [picked, setPicked] = useState(false), [end, setEnd] = useState(null), [plan, setPlan] = useState([]);
    const back = () => { if (run.answers.length && !end) finish(true); else go(st.back || (isStu ? 'practice' : 'sets')); };
    const q = run.list[run.i];
    const onPick = (ok, i, left, typed) => {
      setPicked(true); const r = run, first = !q.retry; r.last = ok; r.row = ok ? r.row + 1 : 0; r.best = Math.max(r.best, r.row);
      if (first) r.answers.push({ src: q.src, q: q.q, pick: typed || (q.opts[i] || {}).t || '', right: q.right, ok, x: q.x, lv: q.lv });
      if (!ok && (q.tries || 0) < 2) r.list.push({ ...QI.deal(q.src), retry: true, tries: (q.tries || 0) + 1 });
      setRun({ ...r });
    };
    const finish = leaving => {
      // a garden mixes subjects, so every answer carries its own
      if (!set.subject) { const all = S.sets.concat(S.discover); run.answers.forEach(a => { const k = QI.keyOf(a.src), m = S.me.miss.find(m => QI.keyOf(m.q) === k), from = !m && all.find(s => s.questions.some(q => QI.keyOf(q) === k)); a.subj = m ? m.subj : from ? from.subject : null; }); }
      const subj = set.subject || (() => { const n = {}; run.answers.forEach(a => { if (a.subj) n[a.subj] = (n[a.subj] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'Math'; })();
      if (isStu) { setPlan(QI.gardenPlan(S.me, run.answers)); const pay = QI.payout(S.me, { answers: run.answers, win: false, best: run.best, subject: subj }); up(s => QI.withTrophies(s, () => QI.record(s, { answers: run.answers, set: { ...set, subject: subj }, mode: st.kind, best: run.best, pay, hw: st.hw }), toast)); setEnd(pay); if (leaving) go(st.back || 'practice'); }
      else setEnd({ right: run.answers.filter(a => a.ok).length, tries: run.answers.length }); sfx('win');
    };
    const next = () => { setPicked(false); run.guess = false; if (run.i + 1 >= run.list.length) finish(); else setRun({ ...run, i: run.i + 1 }); };
    useEffect(() => { if (!picked || end) return; const k = e => { if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); next(); } }; const t = setTimeout(() => addEventListener('keydown', k), 250); return () => { clearTimeout(t); removeEventListener('keydown', k); }; });
    if (!set.questions.length) return html`<${Frame} title="My garden" sub="" back=${() => go('garden')}><${QI.Empty} icon="CircleCheck" title="Nothing to water today">Questions you miss in any game get planted here, and come back later so they stick.</${QI.Empty}></${Frame}>`;
    if (end) return html`<${Frame} title=${st.kind === 'fix' ? 'Watering your garden' : 'Quiet practice'} sub=${set.title} back=${() => go(st.back || (isStu ? 'practice' : 'sets'))}>
      <div className="card p-6 text-center grid gap-4 justify-items-center"><${QI.Critter} id=${isStu ? S.me.critter : 'owl'} className="w-28 h-28" /><h2 className="font-display font-bold text-3xl text-ink">${end.right} of ${end.tries} on the first try</h2>
        ${end.mats && html`<div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-display font-bold text-lg"><span className="text-brand">+${end.xp} XP</span><span className="text-[#8A6100]">+${end.coins} coins</span><${QI.Mats} m=${end.mats} /></div>`}
        ${isStu && plan.length > 0 && html`<${QI.GardenGrew} plan=${plan} />`}
        <${QI.Btn} kind="purple" size="lg" onClick=${() => go(st.back || (isStu ? 'practice' : 'sets'))}>Done</${QI.Btn}></div><${QI.AnswerList} log=${run.answers} /></${Frame}>`;
    return html`<${Frame} title=${st.kind === 'fix' ? 'Watering your garden' : 'Quiet practice'} sub=${set.title} back=${back} bar=${html`<span className="font-display font-bold text-ink tabular-nums">${run.i + 1} of ${run.list.length}</span>`}>
      <${QI.Bar} pct=${run.i / run.list.length * 100} color="#18808A" h="h-3" label="Progress" />
      ${q.retry && html`<p className="font-bold text-ink">Second try at one you missed</p>`}
      <${QI.QuestionCard} key=${q.key} q=${q} onPick=${onPick} />
      ${picked && isStu && run.last && !q.retry && html`<button type="button" aria-pressed=${!!run.guess} onClick=${() => { const r = run, a = r.answers[r.answers.length - 1]; a.guess = r.guess = !r.guess; sfx('pop'); setRun({ ...r }); }} className=${cx('justify-self-center chip', run.guess && 'chip-on')}>${run.guess ? 'Marked as a guess. It comes back tomorrow.' : 'I guessed'}</button>`}
      ${picked && html`<${QI.Btn} kind="yellow" size="lg" className="w-full" onClick=${next}>${run.i + 1 >= run.list.length ? 'Finish' : 'Next'}</${QI.Btn}>`}
      <${QI.Buddy} mood=${!picked ? 'think' : run.last ? 'yes' : 'no'} n=${run.i} />
    </${Frame}>`;
  };
  QI.Cards = function Cards() {
    const { S, go, sfx } = QI.useApp();
    const set = QI.findSet(S, (S.ctx.study || {}).setId), back = () => go((S.ctx.study || {}).back || (S.auth.role === 'student' ? 'practice' : 'sets'));
    const [pile, setPile] = useState(() => QI.shuffle(set.questions.filter(QI.playable))), [flip, setFlip] = useState(false), [known, setKnown] = useState(0);
    const total = useMemo(() => set.questions.filter(QI.playable).length, []), q = pile[0];
    const move = ok => { sfx(ok ? 'good' : 'pop'); setFlip(false); if (ok) setKnown(k => k + 1); setPile(p => ok ? p.slice(1) : p.slice(1).concat(p[0])); };
    useEffect(() => { const k = e => { if (e.target.closest('button')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlip(f => !f); } if (flip && e.key === 'ArrowRight') move(true); if (flip && e.key === 'ArrowLeft') move(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
    return html`<${Frame} place="g-cards" title="Flashcards" sub=${set.title} back=${back} bar=${html`<span className="font-display font-bold text-ink tabular-nums">${known} of ${total} known</span>`}>
      <${QI.Bar} pct=${known / Math.max(1, total) * 100} color="#18808A" h="h-3" label="Cards you know" />
      ${q ? html`<button type="button" onClick=${() => { sfx('pop'); setFlip(f => !f); }} aria-live="polite" className=${cx('card w-full min-h-[320px] p-8 grid place-items-center content-center gap-4 text-center focus-ring', flip && '!bg-[#EAF7EF]')}><span key=${q.q + flip} className="pop-in grid gap-3 justify-items-center">${!flip && q.img && html`<img src=${q.img} alt="" className="max-h-40 rounded-xl" />`}<span className="font-display font-bold text-2xl sm:text-4xl text-ink break-words">${flip ? QI.rightOf(q) : q.q}</span>${flip && q.x && html`<span className="font-semibold text-slate-600 max-w-md">${q.x}</span>`}</span><span className="text-sm font-bold text-slate-600">${flip ? 'Tap to see the question' : 'Tap to flip'}</span></button>
        ${flip ? html`<div className="grid grid-cols-2 gap-3"><${QI.Btn} kind="white" size="lg" onClick=${() => move(false)}>Still learning</${QI.Btn}><${QI.Btn} kind="green" size="lg" onClick=${() => move(true)}>I know it</${QI.Btn}></div>` : html`<p className="text-center text-slate-600 font-semibold">Say the answer in your head first, then flip.</p>`}<${QI.Buddy} mood=${flip ? 'flip' : 'think'} n=${known + total - pile.length} />`
      : html`<div className="card p-8 text-center grid gap-4 justify-items-center"><h2 className="font-display font-bold text-3xl text-ink">You know all ${total}!</h2><p className="text-slate-600 font-semibold">Now try them in a game to earn materials.</p><div className="flex flex-wrap justify-center gap-3"><${QI.Btn} kind="purple" size="lg" icon="Gamepad2" onClick=${() => go('soloSelect', { soloSetId: set.id, soloHw: null })}>Play a game</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${back}>Done</${QI.Btn}></div></div>`}
    </${Frame}>`;
  };
})();
