/* Class Island: reasons to come back each day that are about learning. A visitor with one question,
   three small quests, a learning streak, and a bell that says what's new. */
(function () {
  const { useState, useMemo } = React;
  const { html, D, cx } = QI;

  /* ---------- the visitor ---------- */
  const HELLO = ['I got stuck on this one. Can you help?', 'My cousin says I\u2019m wrong. What do you think?', 'I rowed all night with this question.', 'Quick, before my boat leaves!', 'I found this in a bottle.', 'Nobody on my island knows this.'];
  QI.visitorOf = S => { const ids = Object.keys(D.BLOOKS), n = QI.dayNum(); let i = (n * 17 + S.me.name.length * 5) % ids.length; if (ids[i] === S.me.blook) i = (i + 1) % ids.length; return { id: ids[i], say: HELLO[n % HELLO.length] }; };
  function visitQuestion(S) {
    const due = QI.due(S.me); if (due.length) return { q: due[0].q, subj: due[0].subj };
    const all = S.sets.concat(S.discover), mine = QI.myClassesOf(S).flatMap(c => QI.homework(S, c.id).map(a => a.setId)), pool = all.filter(s => mine.includes(s.id)), sets = (pool.length ? pool : all).filter(s => s.questions.some(QI.playable)), n = QI.dayNum(), set = sets[n % sets.length], qs = set.questions.filter(QI.playable); return { q: qs[(n * 7) % qs.length], subj: set.subject };
  }
  QI.Visitor = function Visitor() {
    const { S, up, sfx, toast } = QI.useApp();
    const v = QI.visitorOf(S), done = S.me.visitor === QI.today(), [open, setOpen] = useState(false), [res, setRes] = useState(null);
    const vq = useMemo(() => visitQuestion(S), [open]), q = useMemo(() => QI.deal(vq.q), [open]);
    if (done && !open) return null;
    const answer = (ok, i, left, typed) => { setRes(ok ? 'yes' : 'no'); up(s => QI.withTrophies(s, () => { const pay = { right: ok ? 1 : 0, tries: 1, coins: ok ? 10 : 0, xp: ok ? 10 : 0, mats: ok ? { wood: 2, stone: 2, shell: 2 } : { wood: 0, stone: 0, shell: 0 } }; QI.record(s, { answers: [{ src: vq.q, q: q.q, pick: typed || (q.opts[i] || {}).t || '', right: q.right, ok, x: q.x, lv: q.lv }], set: { title: 'Visitor question', subject: vq.subj }, mode: 'visitor', best: ok ? 1 : 0, pay }); s.me.stats.games--; s.me.visitor = QI.today(); s.me.visits = (s.me.visits || 0) + (ok ? 1 : 0); }, toast)); };
    return html`<button type="button" onClick=${() => { sfx('pop'); setRes(null); setOpen(true); }} className="absolute z-[62] left-2 top-2 sm:left-4 sm:top-4 flex items-end gap-1 text-left focus-ring rounded-2xl group" aria-label=${`A ${D.BLOOKS[v.id].n} is visiting with a question`}><${QI.Blook} bare=${1} id=${v.id} className="w-16 h-16 sm:w-24 sm:h-24 qi-hop" /><span className="mb-6 sm:mb-12 bg-white rounded-2xl rounded-bl-none px-3 py-2 border-[3px] border-ink text-ink text-base sm:text-lg leading-none">I have a question!</span></button>
      <${QI.Modal} open=${open} onClose=${() => setOpen(false)} title=${`A ${D.BLOOKS[v.id].n.toLowerCase()} came to visit`}><div className="grid gap-4"><div className="flex items-center gap-3"><${QI.Blook} id=${v.id} className="w-20 h-20 shrink-0" /><p className="bg-slate-100 rounded-2xl rounded-bl-none px-4 py-3 font-bold text-ink">${res === 'yes' ? 'That\u2019s it! Thank you. Take these.' : res === 'no' ? 'Hmm, not that one. Now we both know! I\u2019ll ask you again soon.' : v.say}</p></div>
        <${QI.QuestionCard} q=${{ ...q, t: 0 }} timer=${false} onPick=${answer} compact />
        ${res === 'yes' && html`<div className="flex flex-wrap justify-center items-center gap-4 font-display font-bold text-lg pop-in"><span className="text-[#8A6100]">+10 coins</span><${QI.Mats} m=${{ wood: 2, stone: 2, shell: 2 }} /></div>`}
        ${res && html`<${QI.Btn} kind="purple" size="lg" onClick=${() => setOpen(false)}>${res === 'yes' ? 'Bye!' : 'See you soon'}</${QI.Btn}>`}</div></${QI.Modal}>`;
  };

  /* ---------- today: quests and the week ---------- */
  QI.Today = function Today() {
    const { S, up, go } = QI.useApp();
    const list = QI.quests(S), n = QI.dayNum(), run = QI.streak(S.me), days = S.me.days || {}, dow = (new Date().getDay() + 6) % 7;
    const act = { hw: () => { const c = QI.myClassesOf(S).find(c => QI.todo(S, c.id)); if (c) up(s => QI.setClass(s, c.id)); go('class'); }, fix: () => go('study', { study: { kind: 'fix', back: 'island' } }), give: () => go('class') };
    return html`<section className="card p-5 grid gap-5 md:grid-cols-[1fr_auto] md:gap-8 items-start"><div><h2 className="font-display font-bold text-xl text-ink">Today\u2019s quests</h2><ul className="mt-3 grid gap-2.5">${list.map((q, i) => { const ok = q.have >= q.need; return html`<li key=${i} className="flex items-center gap-3"><${QI.Pic} n=${ok ? 'Check' : 'Star'} size=${36} className="shrink-0" /><span className="flex-1 min-w-0"><span className=${cx('block font-bold', ok ? 'text-slate-600' : 'text-ink')}>${QI.questText(q)}</span>${!ok && q.need > 1 && html`<span className="block mt-1"><${QI.Bar} pct=${q.have / q.need * 100} color="#18808A" h="h-2.5" label=${QI.questText(q)} /></span>`}</span>${ok ? html`<span className="text-sm font-bold text-leaf">Done</span>` : act[q.k] ? html`<${QI.Btn} kind="white" size="sm" onClick=${act[q.k]}>Go</${QI.Btn}>` : html`<span className="text-sm font-bold text-slate-600 tabular-nums">${q.have}/${q.need}</span>`}</li>`; })}</ul><p className="text-sm font-semibold text-slate-600 mt-3">Each one gives 10 coins and 2 of every material.</p></div>
      <div><h2 className="font-display font-bold text-xl text-ink">${run ? `${run} ${run === 1 ? 'day' : 'days'} in a row` : 'This week'}</h2><ol className="mt-3 flex gap-1.5">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => { const k = n - dow + i, ok = (days[k] || {}).right >= 5; return html`<li key=${i} className="text-center"><span className=${cx('w-9 h-9 rounded-full grid place-items-center font-bold text-sm', ok ? 'bg-sun text-ink' : i === dow ? 'bg-white text-ink ring-[3px] ring-inset ring-sun' : 'bg-slate-100 text-slate-600')}>${ok ? html`<${QI.Icon} n="Check" size=${18} label="Done" />` : l}</span></li>`; })}</ol><p className="text-sm font-semibold text-slate-600 mt-2 max-w-[260px]">${(days[n] || {}).right >= 5 ? 'Today counts!' : `${5 - ((days[n] || {}).right || 0)} more right answers and today counts.`}</p></div></section>`;
  };

  /* ---------- the bell ---------- */
  QI.notices = S => {
    const me = S.me, out = [], add = (id, icon, text, sub, to, at) => out.push({ id, icon, text, sub, to, at: at || Date.now() });
    QI.myClasses(S).forEach(c => {
      const cid = c.id;
      QI.homework(S, cid).forEach(a => { if (!me.hw[a.id]) add('hw' + a.id + (QI.isLate(a) ? 'late' : ''), 'CalendarDays', a.title, `Homework, ${QI.dueText(a)}`, { r: 'class', cid }, a.at); });
      (S.subs || []).filter(u => u.cls === cid && u.note && u.who.toLowerCase() === me.name.toLowerCase()).forEach(u => add('note' + u.id + (u.nat || ''), 'Pencil', `${c.teacher} left you a note`, u.note, { r: 'class', cid }, u.nat || u.at));
      (c.asks || []).filter(a => a.a && a.who === me.name).forEach(a => add('ans' + a.id, 'Hand', `${c.teacher} answered your question`, a.a, { r: 'class', cid }, a.aat || a.at));
      (c.posts || []).filter(p => Date.now() - p.at < 7 * 86400000 && (p.kind !== 'shout' || p.to === me.name)).forEach(p => add('post' + p.id, p.kind === 'shout' ? 'Star' : p.kind === 'goal' ? 'Flag' : 'Bell', p.kind === 'shout' ? `Shout-out: ${p.text}` : p.text, c.name, { r: 'class', cid }, p.at));
      (c.ideas || []).filter(i => i.st === 'yes' && i.who === me.name).forEach(i => add('idea' + i.id, 'Lightbulb', 'Your question is in the class set', i.q, { r: 'class', cid }, i.at));
      if (QI.classRoom(S, cid)) add('game' + QI.classRoom(S, cid).code, 'Play', `${c.name} is playing a game now`, 'Tap to join', { r: 'class', cid });
    });
    const due = QI.due(me).length; if (due) add('due' + QI.dayNum(), 'RefreshCw', `${due} ${due === 1 ? 'mistake is' : 'mistakes are'} ready to fix`, 'Practice', { r: 'practice' });
    if (me.visitor !== QI.today()) add('vis' + QI.dayNum(), 'Smile', `A ${D.BLOOKS[QI.visitorOf(S).id].n.toLowerCase()} is visiting your island`, 'It has a question for you', { r: 'island' });
    return out.sort((a, b) => b.at - a.at);
  };
  QI.Bell = function Bell() {
    const { S, up, go } = QI.useApp();
    const [open, setOpen] = useState(false), list = QI.notices(S), seen = S.me.seen || [], fresh = list.filter(x => !seen.includes(x.id)).length, [was, setWas] = useState([]);
    const toggle = () => { if (!open) { setWas(seen); up(s => { s.me.seen = list.map(x => x.id); }); } setOpen(!open); };
    const tap = x => { setOpen(false); if (x.to.cid) up(s => QI.setClass(s, x.to.cid)); go(x.to.r); };
    return html`<div className="relative" onKeyDown=${e => e.key === 'Escape' && setOpen(false)}><${QI.TopChip} onClick=${toggle} expanded=${open} label=${fresh ? `What\u2019s new, ${fresh} unread` : 'What\u2019s new'}><span className=${cx('grid', fresh > 0 && 'ring-bell')}><${QI.Icon} n="Bell" size=${23} /></span></${QI.TopChip}>${fresh > 0 && html`<span key=${fresh} className="bump pointer-events-none absolute -top-1.5 -right-1.5 min-w-[24px] h-6 px-1 rounded-full bg-sun border-[2.5px] border-ink text-ink text-[15px] leading-none font-bold grid place-items-center">${fresh}</span>`}
      ${open && html`<div className="fixed inset-0 z-30" onClick=${() => setOpen(false)}></div><div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-[72px] sm:top-14 sm:w-96 card p-2 z-40 pop-in max-h-[70vh] overflow-y-auto"><h2 className="font-display font-bold text-lg text-ink px-3 py-2">What\u2019s new</h2>${list.length ? html`<ul>${list.slice(0, 15).map(x => html`<li key=${x.id}><button type="button" onClick=${() => tap(x)} className="w-full flex items-start gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-100 focus-ring"><${QI.Pic} n=${x.icon} size=${40} className="shrink-0" /><span className="min-w-0 flex-1"><span className="block font-bold text-ink break-words">${x.text}</span><span className="block text-sm font-semibold text-slate-600 break-words">${x.sub}</span></span>${!was.includes(x.id) && html`<span className="w-2.5 h-2.5 mt-2 rounded-full bg-[#C43D3D] shrink-0"><span className="sr-only">New</span></span>`}</button></li>`)}</ul>` : html`<p className="px-3 pb-3 text-slate-600 font-semibold">You\u2019re all caught up.</p>`}</div>`}</div>`;
  };

  /* ---------- practice page: what to work on, and profile: past work ---------- */
  QI.FixCard = function FixCard() {
    const { S, go } = QI.useApp();
    const due = QI.due(S.me).length, all = S.me.miss.length; if (!all) return null;
    return html`<section className="card p-4 sm:p-5 mb-6 flex flex-wrap items-center gap-4"><${QI.Pic} n="RefreshCw" size=${56} className="shrink-0" /><div className="flex-1 min-w-[200px]"><h2 className="font-display font-bold text-xl text-ink">Fix my mistakes</h2><p className="text-slate-600 font-semibold">${due ? `${due} ready now` : `Nothing ready today. ${all} coming back later`}. Questions you miss come back until you know them.</p></div>${due > 0 && html`<${QI.Btn} kind="purple" size="lg" onClick=${() => go('study', { study: { kind: 'fix', back: 'practice' } })}>Start</${QI.Btn}>`}</section>`;
  };
  QI.PastWork = function PastWork() {
    const { S } = QI.useApp();
    const [see, setSee] = useState(null), [all, setAll] = useState(false), list = S.me.results.filter(r => r.mode !== 'visitor'), r = list.find(x => x.id === see);
    const name = m => m === 'fix' ? 'Fixing mistakes' : m === 'review' ? 'Review' : QI.hwMode(m).n;
    return html`<section><h2 className="font-display font-bold text-2xl text-ink mb-3">Past games</h2>${list.length ? html`<ul className="card divide-y-2 divide-slate-100">${list.slice(0, all ? 30 : 5).map(r => html`<li key=${r.id}><button type="button" onClick=${() => setSee(r.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 focus-ring"><${QI.Pic} n=${(D.SUBJECTS[r.subj] || D.SUBJECTS.Math).icon} size=${40} className="shrink-0" /><span className="flex-1 min-w-0"><span className="block font-bold text-ink truncate">${r.title}</span><span className="block text-sm font-semibold text-slate-600">${name(r.mode)}, ${new Date(r.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></span><span className="font-display font-bold text-ink tabular-nums">${r.right} of ${r.tries}</span><${QI.Icon} n="ChevronRight" size=${18} className="text-slate-600" /></button></li>`)}</ul>${list.length > 5 && html`<button type="button" onClick=${() => setAll(a => !a)} className="mt-2 py-2 font-bold text-brand underline underline-offset-2 focus-ring rounded">${all ? 'Show fewer' : 'Show more'}</button>`}` : html`<p className="card p-5 text-slate-600 font-semibold">Play something and you can look back at your answers here.</p>`}
      ${r && html`<${QI.Modal} open onClose=${() => setSee(null)} title=${r.title}><p className="font-display font-bold text-2xl text-ink mb-4">${r.right} of ${r.tries} right</p><${QI.AnswerList} log=${r.log} /></${QI.Modal}>`}</section>`;
  };
})();
