/* Tropiquiz: how islands grow. Subject landmarks that rise with right answers, class stages from
   camp to capital, and one celebration at a time when something new is finished. */
(function () {
  const { useState } = React;
  const { html, D, A, cx } = QI;
  const MARKS = [['Math', 'math', 'Number Tower'], ['Science', 'sci', 'Observatory'], ['ELA', 'ela', 'Story Tree'], ['Social Studies', 'soc', 'Museum'], ['Languages', 'lang', 'Welcome Arch']];
  const NEED = [0, 25, 100, 250, 600, 1500], STAGES = [[0, 'Camp'], [150, 'Village'], [500, 'Town'], [1200, 'Harbor Town'], [3000, 'City'], [8000, 'Capital']];
  QI.MARKS = MARKS;
  QI.markLv = n => { let v = 0; NEED.forEach((x, i) => { if ((n || 0) >= x) v = i; }); return v; };
  QI.markId = (c, subj) => { const m = MARKS.find(m => m[0] === subj); return `mk_${m[1]}_${QI.markLv((c.marks || {})[subj])}`; };
  QI.stageOf = c => { const n = c.total || 0; let i = 0; STAGES.forEach((s, k) => { if (n >= s[0]) i = k; }); const nx = STAGES[i + 1]; return { i, n: STAGES[i][1], next: nx && nx[1], left: nx ? nx[0] - n : 0, pct: nx ? (n - STAGES[i][0]) / (nx[0] - STAGES[i][0]) * 100 : 100 }; };
  /* everything standing on the plaza: landmarks along the back, class builds in the middle */
  QI.plazaItems = c => {
    const BP = [[-0.58, -0.2], [-0.06, -0.36], [0.5, -0.2], [-0.92, 0.22], [0.9, 0.2], [-0.32, 0.12], [0.36, 0.1], [-0.66, 0.5]], LP = [[-0.98, -0.38], [-0.52, -0.82], [0, -0.98], [0.52, -0.82], [0.98, -0.4]], GP = [[-0.3, 0.72], [0.24, 0.42], [-0.74, 0.16], [0.7, 0.06], [0.24, -0.5], [-0.32, -0.5]];
    return [{ id: 'board', pos: [-0.02, 0.36], w: 0.2 }].concat(MARKS.map((m, i) => ({ id: QI.markId(c, m[0]), pos: LP[i], w: 0.25 })), c.built.map((id, k) => { const lv = (c.lvls || {})[id]; return { id: lv > 1 ? `${id}_${lv}` : id, pos: BP[k], w: lv > 1 ? 0.25 + lv * 0.02 : 0.25 }; }), c.current ? [{ id: 'scaffold', pos: [0.64, 0.5], w: 0.22 }] : [], (c.decos || []).map((d, k) => ({ id: d.id, pos: GP[k], w: 0.2 })));
  };
  QI.Landmarks = function Landmarks() {
    const { S } = QI.useApp();
    const c = S.cls, st = QI.stageOf(c);
    return html`<section className="card p-5"><div className="flex items-baseline justify-between gap-2"><h2 className="font-display font-bold text-xl text-ink">Our plaza is a ${st.n.toLowerCase()}</h2><span className="text-sm font-bold text-slate-600 tabular-nums">${QI.fmt(c.total || 0)} right</span></div>
      <div className="mt-2"><${QI.Bar} pct=${st.pct} color="#18808A" h="h-4" label="Island stage" /></div><p className="text-sm font-semibold text-slate-600 mt-1.5">${st.next ? `${QI.fmt(st.left)} more right answers and it becomes a ${st.next.toLowerCase()}` : 'The biggest there is!'}</p><p className="text-sm text-slate-600 mt-1">Everybody\u2019s right answers count, in class and at home.</p>
      <ul className="mt-4 grid gap-2.5">${MARKS.map(([subj, k, n]) => { const have = (c.marks || {})[subj] || 0, v = QI.markLv(have), nx = NEED[v + 1]; return html`<li key=${k} className="flex items-center gap-3"><${QI.Svg} svg=${A.itemSvg(`mk_${k}_${v}`)} className="w-11 h-16 shrink-0" /><div className="flex-1 min-w-0"><div className="flex justify-between gap-2 font-bold text-ink"><span>${n}</span><span className="text-sm text-slate-600">${v ? `Level ${v}` : 'Not built'}</span></div><div className="mt-1"><${QI.Bar} pct=${nx ? (have - NEED[v]) / (nx - NEED[v]) * 100 : 100} color=${D.SUBJECTS[subj].color} h="h-2.5" label=${n} /></div><p className="text-sm font-semibold text-slate-600 mt-1">${nx ? `${nx - have} more right in ${subj}` : 'All the way up'}</p></div></li>`; })}</ul></section>`;
  };

  /* ---------- celebrations: compare now with what this student saw last ---------- */
  function news(S) {
    const me = S.me, saw = me.saw, z = QI.sizeOf(me.xp).i; if (!saw) return null;
    if (z > (saw.size || 0)) return { k: 'size', from: saw.size || 0, to: z };
    for (const c of QI.myClasses(S)) {
      const w = (saw.cls || {})[c.id]; if (!w) continue;
      if (c.voy && c.voy.open.length > (w.open || c.voy.open.length)) return { k: 'land', c, id: c.voy.open[w.open] };
      if (c.built.length > w.built) return { k: 'built', c, id: c.built[c.built.length - 1] }; if ((c.grew || []).length > (w.grew || 0)) return { k: 'built', c, id: c.grew[c.grew.length - 1] };
      if (QI.stageOf(c).i > w.stage) return { k: 'stage', c };
      const m = MARKS.find(m => QI.markLv((c.marks || {})[m[0]]) > (w.marks[m[0]] || 0)); if (m) return { k: 'mark', c, m };
      if (c.goal && c.goal.done && w.goal !== c.goal.done) return { k: 'goal', c };
    } return null;
  }
  QI.hasNews = news;
  QI.sawNow = s => { const cls = {}; QI.myClasses({ ...s, auth: { role: 'student' } }).forEach(c => { cls[c.id] = { open: QI.voyOf(c).open.length, built: c.built.length, grew: (c.grew || []).length, stage: QI.stageOf(c).i, goal: (c.goal && c.goal.done) || 0, marks: Object.fromEntries(MARKS.map(m => [m[0], QI.markLv((c.marks || {})[m[0]])])) }; }); return { size: QI.sizeOf(s.me.xp).i, cls }; };
  QI.Celebrate = function Celebrate() {
    const { S, up, sfx } = QI.useApp();
    const ids = (S.me.classes || []).join(), n = ['play', 'todo', 'class', 'island', 'profile', 'market', 'practice', 'map', 'characters', 'garden'].includes(S.route) ? news(S) : null;
    // first visit, or a newly joined class: remember how things look now, without a party
    React.useEffect(() => { const saw = S.me.saw; if (!saw || (S.me.classes || []).some(id => !(saw.cls || {})[id])) up(s => { const now = QI.sawNow(s); s.me.saw = s.me.saw ? { size: s.me.saw.size, cls: { ...now.cls, ...s.me.saw.cls } } : now; }); }, [ids]);
    React.useEffect(() => { if (n && n.k !== 'size') sfx('fanfare'); }, [!!n]);
    if (!n) return null;
    const close = () => up(s => { const now = QI.sawNow(s), w = s.me.saw; if (n.k === 'size') w.size = now.size; else { const a = w.cls[n.c.id], b = now.cls[n.c.id]; if (n.k === 'land') a.open = (a.open || 1) + 1; if (n.k === 'built') { a.built = b.built; a.grew = b.grew; } if (n.k === 'stage') a.stage = b.stage; if (n.k === 'mark') a.marks[n.m[0]] = b.marks[n.m[0]]; if (n.k === 'goal') a.goal = b.goal; } });
    if (n.k === 'land') return html`<${QI.Landfall} c=${n.c} id=${n.id} onClose=${close} />`;
    if (n.k === 'size') return html`<${QI.GrowthMoment} show=${{ from: n.from + 1, to: n.to + 1 }} onClose=${close} />`;
    const T = n.k === 'size' ? [`Your island is a ${A.SIZES[n.to][1]} now!`, 'All from questions you got right. There\u2019s more room to build.'] : n.k === 'built' ? [`The ${D.BUILDS[n.id].toLowerCase()} is finished!`, `${n.c.name} built it together.${n.c.reward ? ' Reward: ' + n.c.reward + '.' : ''}`] : n.k === 'stage' ? [`${n.c.name} is a ${QI.stageOf(n.c).n.toLowerCase()} now!`, `${QI.fmt(n.c.total)} right answers, together.`] : n.k === 'goal' ? ['Class goal reached!', `${n.c.name} got ${n.c.goal.need} right.${n.c.goal.reward ? ' Reward: ' + n.c.goal.reward + '.' : ''} Everyone gets 20 coins.`] : [`${n.m[2]}, level ${QI.markLv(n.c.marks[n.m[0]])}!`, `${n.c.name} is getting good at ${n.m[0]}.`];
    const mini = i => A.miniIsland({ n: S.me.name, xp: (A.SIZES[i][0] - 1) * 100, theme: S.me.theme, critter: S.me.critter, items: S.me.island.items.map(x => x.id) });
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[80] grid place-items-center p-4 fade-in" style=${{ background: 'rgba(12,60,68,.82)' }} role="dialog" aria-modal="true" aria-label=${T[0]}><${QI.Confetti} n=${60} /><div className="bg-white rounded-[2rem] w-full max-w-md p-6 sm:p-8 text-center grid gap-4 justify-items-center reveal-pop">
      ${n.k === 'size' ? html`<div className="flex items-center gap-2 w-full"><${QI.Svg} svg=${mini(n.from)} className="w-2/5 rounded-2xl overflow-hidden aspect-[120/84]" /><${QI.Icon} n="ArrowRight" size=${28} className="text-ink shrink-0" /><${QI.Svg} svg=${mini(n.to)} className="flex-1 rounded-2xl overflow-hidden aspect-[120/84]" /></div>` : n.k === 'built' || n.k === 'mark' ? html`<${QI.Svg} svg=${A.itemSvg(n.k === 'built' ? n.id : QI.markId(n.c, n.m[0]))} className="w-36 h-52 drop-in" />` : html`<${QI.Pic} n=${n.k === 'goal' ? 'Flag' : 'Castle'} size=${96} className="shrink-0 drop-in" />`}
      <h2 className="font-display font-bold text-3xl text-ink">${T[0]}</h2><p className="text-slate-600 font-semibold">${T[1]}</p><${QI.Btn} kind="purple" size="lg" autoFocus=${true} data-esc="1" onClick=${close}>Nice!</${QI.Btn}></div></div>`, document.body);
  };

  /* ---------- upgrades ---------- */
  QI.UPS = D.UPS;
  QI.upCost = id => { const to = D.thing(QI.UPS[id]), from = D.thing(id).mats || {}, c = {}; Object.keys(to.mats).forEach(k => { const n = to.mats[k] - (from[k] || 0); if (n > 0) c[k] = n; }); return c; };
})();
