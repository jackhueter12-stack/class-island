/* Class Island: the big-screen moments. Players arriving in the lobby, the results after a game,
   and the row of shells that shows how a run is going. */
(function () {
  const { useState, useEffect, useMemo } = React;
  const { html, D, A, cx, fmt } = QI, K = '#2B2A3A';

  /* a small raft or islet each player stands on while they wait */
  const PAD = [0, 1, 2, 3].map(i => i % 2 ? `<svg viewBox="0 0 120 44" aria-hidden="true"><ellipse cx="60" cy="30" rx="58" ry="12" fill="#5CC6D0"/><g stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M10 14H110L116 27H4Z" fill="#C98B4E"/><path d="M4 27H116V34H4Z" fill="#9A6433"/></g><path d="M34 15L30 27M60 15V27M86 15L90 27" stroke="${K}" stroke-width="2.4"/></svg>`
    : `<svg viewBox="0 0 120 44" aria-hidden="true"><ellipse cx="60" cy="29" rx="59" ry="14" fill="#5CC6D0"/><path d="M8 25Q12 10 60 10T112 25Q108 38 60 38T8 25Z" fill="#F7DA94" stroke="${K}" stroke-width="3"/><path d="M20 21Q28 11 60 11T100 21Q92 30 60 30T20 21Z" fill="${i ? '#8BCB5E' : '#55B551'}" stroke="${K}" stroke-width="3"/></svg>`);
  QI.Float = function Float({ blook, i = 0, className, children }) {
    return html`<span className=${cx('block relative pb-[9%]', className)}><span className="block bob-slow" style=${{ animationDelay: -(i % 5) * 0.55 + 's' }}><${QI.Blook} bare=${1} id=${blook} className="relative z-10 w-[72%] mx-auto aspect-square" /><${QI.Svg} svg=${PAD[i % 4]} className="absolute left-0 right-0 top-[63%] w-full" /></span>${children}</span>`;
  };

  QI.LobbyScene = function LobbyScene({ players, onKick, ask, setAsk, waiting }) {
    return html`<div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-x-4 sm:gap-x-7 gap-y-6 max-w-[1200px] mx-auto">
      ${players.map((p, i) => html`<div key=${p.id} className="splash-in relative">${ask === p.id
        ? html`<div className="card p-3 h-full grid gap-2 content-center text-center"><span className="font-bold text-ink text-lg leading-tight">Remove ${p.n}?</span><${QI.Btn} kind="coral" size="sm" onClick=${() => onKick(p.id)}>Remove</${QI.Btn}><${QI.Btn} kind="white" size="sm" onClick=${() => setAsk(null)}>Keep</${QI.Btn}></div>`
        : html`<button type="button" onClick=${() => setAsk(p.id)} aria-label=${'Remove ' + p.n} className="block w-full focus-ring rounded-2xl group"><${QI.Float} blook=${p.blook} i=${i} /><span className="block mt-1 mx-auto w-fit max-w-full truncate bg-white text-ink text-lg sm:text-xl leading-none px-2.5 py-1.5 rounded-lg border-[3px] border-ink group-hover:bg-[#FFD9CF]">${p.n}</span></button>`}</div>`)}
      ${waiting && html`<div className="opacity-60 grid place-items-center min-h-[110px]" aria-hidden="true"><span className="dots text-xl">Waiting</span></div>`}
    </div>`;
  };

  /* how the run is going: one shell for each question, gold when it was right */
  QI.Track = function Track({ log, streak, total }) {
    const n = total || Math.max(8, log.length + 1), from = Math.max(0, log.length - (total ? total : 9)), cells = Array.from({ length: Math.min(n, total || 10) }, (_, i) => log[from + i]);
    const lvl = streak >= 8 ? 3 : streak >= 5 ? 2 : streak >= 3 ? 1 : 0;
    return html`<div className="flex items-center gap-2.5 px-1" role="img" aria-label=${`${log.filter(a => a.ok).length} of ${log.length} right so far${streak > 1 ? `, ${streak} in a row` : ''}${total ? `, ${total} questions in all` : ''}`}>
      <span className="flex-1 flex gap-1 sm:gap-1.5">${cells.map((a, i) => html`<span key=${i} className=${cx('flex-1 max-w-[46px] h-4 rounded-full border-[3px] border-ink', a ? (a.ok ? 'bg-sun' : 'bg-coral') : from + i === log.length ? 'bg-white track-now' : 'bg-[#0F5F69]', a && from + i === log.length - 1 && 'bump')}></span>`)}</span>
      ${streak >= 2 && html`<span key=${streak} className="flex items-center gap-1 text-xl leading-none bump"><span className=${cx('flame inline-flex', lvl && 'scale-110')}><${QI.Pic} n="flame" size=${[26, 30, 34, 38][lvl]} /></span>${streak} in a row</span>`}</div>`;
  };

  function Count({ to, plus }) {
    const [n, setN] = useState(QI.calm ? to : 0);
    useEffect(() => { if (QI.calm || !to) { setN(to); return; } const t0 = performance.now() + 450; let r; const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / 700)); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, [to]);
    return html`<span aria-label=${(plus ? '+' : '') + to}>${plus ? '+' : ''}${fmt(n)}</span>`;
  }

  /* after a game: your animal on your own island, what you earned, and what it brings you closer to */
  QI.Results = function Results({ res, onAgain, onBack, onFix }) {
    const { S } = QI.useApp(), me = S.me, stu = res.isStudent && !res.guest, seeds = new Set((res.fix || []).map(QI.keyOf)).size, x0 = res.xp0 || 0, x1 = x0 + res.xp, up1 = QI.levelOf(x1) > QI.levelOf(x0), [w, setW] = useState(QI.calm ? x1 % 100 : x0 % 100), next = stu && QI.nextUnlock({ ...me, xp: x1 });
    const fresh = stu ? QI.earned(me).filter(b => !(res.had || []).includes(b)).map(b => D.ACH.find(a => a.id === b)).filter(Boolean) : [];
    const scene = useMemo(() => stu ? QI.myScene(me, { blooks: [], wide: true }) : A.islandScene({ tier: 4, items: ['hut', 'palm', 'tent'].map(id => ({ id })), blooks: [], wide: true, seed: 7 }), []);
    useEffect(() => { if (QI.calm) return; const t = setTimeout(() => setW(up1 ? 100 : x1 % 100), 600), u = up1 && setTimeout(() => setW(x1 % 100), 1500); return () => { clearTimeout(t); clearTimeout(u); }; }, []);
    const pct = res.tries ? res.right / res.tries : 0, cheer = res.win ? null : pct >= 0.8 ? 'Your answers were great, though!' : pct >= 0.5 ? 'More than half right. Keep going!' : 'Every try makes the next one easier.';
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[65] grid place-items-center p-3 sm:p-5 fade-in" style=${{ background: 'rgba(15,60,68,.78)' }} role="dialog" aria-modal="true" aria-label="Game over">
      ${res.win && html`<${QI.Confetti} />`}
      <div className="bg-white border-4 border-ink rounded-[1.7rem] w-full max-w-[620px] max-h-[95vh] overflow-y-auto no-bar shadow-lift reveal-pop text-ink">
        <div className="relative overflow-hidden border-b-4 border-ink h-[176px] sm:h-[214px]" style=${{ background: scene.sea }}>
          <span className="absolute inset-x-0 top-1/2 -translate-y-[38%]"><${QI.Svg} svg=${scene.svg} className="w-full" /></span>
          ${res.win && html`<span className="burst-rays !opacity-20" style=${{ '--rc': '#fff' }} aria-hidden="true"></span>`}
          <${QI.Blook} bare=${1} id=${res.blook} className=${cx('absolute left-1/2 bottom-3 -translate-x-1/2 w-[104px] h-[104px] sm:w-[128px] sm:h-[128px]', res.win && 'bounce-slow')} />
          <h2 className="ink-text letter absolute inset-x-3 top-3 text-center text-[38px] sm:text-[52px] leading-none">${res.title}</h2>
        </div>
        <div className="p-4 sm:p-6 grid gap-4">
          <p className="text-center text-xl leading-snug">${res.sub}${cheer && html`<span className="block text-slate-600">${cheer}</span>`}</p>
          <div className=${cx('grid gap-2.5', stu ? 'grid-cols-3' : 'grid-cols-1 max-w-[220px] mx-auto w-full')}>${[['target', 'right', html`${res.right}<span className="text-slate-600 text-xl sm:text-2xl whitespace-nowrap"> of ${res.tries}</span>`], stu && ['coin', 'coins', html`<${Count} to=${res.tokens} plus />`], stu && ['xp', 'XP', html`<${Count} to=${res.xp} plus />`]].filter(Boolean).map(([p, l, v]) => html`<div key=${l} className="inked bg-foam px-2 py-2.5 flex flex-col sm:flex-row items-center justify-center gap-x-2.5 text-center sm:text-left"><${QI.Pic} n=${p} size=${40} /><span><b className="block text-3xl leading-none tabular-nums">${v}</b><span className="text-slate-600">${l}</span></span></div>`)}</div>
          ${stu && res.mats && res.right > 0 && html`<div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1"><span className="text-lg text-slate-600">To build with</span>${Object.keys(res.mats).filter(k => res.mats[k]).map(k => html`<span key=${k} className="flex items-center gap-1 text-2xl"><${QI.Svg} svg=${A.matSvg(k)} className="w-9 h-9" label=${D.MATS[k].n} />+${res.mats[k]}</span>`)}</div>`}
          ${stu && res.xp > 0 && html`<div className="inked bg-sun p-3.5"><div className="flex items-center gap-3"><b className="text-2xl shrink-0">Lv ${QI.levelOf(x1)}</b><span className="flex-1 h-6 rounded-full border-[3px] border-ink bg-white overflow-hidden"><span className="block h-full bg-brand transition-[width] duration-700 ease-out" style=${{ width: Math.max(4, w) + '%' }}></span></span><span className="text-lg tabular-nums shrink-0">${x1 % 100} of 100</span></div>
            ${next && html`<div className="flex items-center gap-2.5 mt-2.5">${next.svg ? html`<${QI.Svg} svg=${next.svg} className="w-10 h-10 shrink-0" />` : html`<${QI.Pic} n=${next.pic} size=${38} />`}<span className="text-lg leading-tight">Next at level ${next.lv}: <b>${next.n}</b></span></div>`}</div>`}
          ${fresh.length > 0 && html`<div className="flex flex-wrap justify-center gap-4">${fresh.slice(0, 3).map(b => html`<span key=${b.id} className="flex items-center gap-2 pop-in"><${QI.Badge} pic=${b.icon} tier=${b.tier} bg=${b.bg} className="w-14 h-14" /><span className="leading-tight"><b className="block text-xl">${b.n}</b><span className="text-slate-600">New badge</span></span></span>`)}</div>`}
          ${res.note && !res.guest && html`<p className="text-center text-lg text-brand">${res.note}</p>`}
          ${stu && res.saved && seeds > 0 && html`<p className="flex items-center justify-center gap-2 text-lg"><span className="flex">${res.fix.slice(0, Math.min(5, seeds)).map((_, i) => html`<${QI.Plant} key=${i} box=${0} s="Math" className="w-9 h-12 -mt-3" />`)}</span>${seeds === 1 ? '1 seed' : `${seeds} seeds`} for your garden</p>`}
          ${res.fix && res.fix.length > 0 && html`<details className="text-left"><summary className="cursor-pointer text-lg py-1 focus-ring rounded">${res.fix.length === 1 ? 'See the one you missed' : `See the ${res.fix.length} you missed`}</summary><div className="mt-2"><${QI.AnswerList} log=${res.log} onlyWrong /></div></details>`}
          <div className="flex gap-3 justify-center flex-wrap">${!res.live && html`<${QI.Btn} kind="yellow" size="lg" icon="RefreshCw" onClick=${onAgain}>Play again</${QI.Btn}>`}${stu && res.fix.length > 0 && html`<${QI.Btn} kind="teal" size="lg" onClick=${onFix}>Fix mistakes</${QI.Btn}>`}<${QI.Btn} kind="white" size="lg" onClick=${onBack}>Done</${QI.Btn}></div>
        </div>
      </div>
    </div>`, document.body);
  };
})();
