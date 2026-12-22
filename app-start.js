/* Class Island: the first few minutes. A short hello for new students, and a checklist for new teachers. */
(function () {
  const { useState } = React;
  const { html, D, A, cx } = QI;

  QI.Welcome = function Welcome() {
    const { S, up, sfx } = QI.useApp();
    const [step, setStep] = useState(0), [name, setName] = useState(''), own = Object.keys(S.me.owned).filter(k => S.me.owned[k] > 0).slice(0, 3);
    if (!S.me.fresh || (S.auth && S.auth.guest)) return null;
    const next = () => { sfx('pop'); setStep(step + 1); }, done = () => { sfx('fanfare'); up(s => { delete s.me.fresh; if (name.trim()) s.me.island.name = name.trim(); }); };
    const how = [['check', 'Get questions right', 'Every right answer makes your island bigger and gives you materials.'], ['hut', 'Build with materials', 'Wood, stone and shells turn into huts, ships and more.'], ['mk_ela_4', 'Grow with your class', 'Your class has an island too. Everybody\u2019s answers build it.']];
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[78] grid place-items-center p-4 fade-in" style=${{ background: 'rgba(12,60,68,.86)' }} role="dialog" aria-modal="true" aria-label="Welcome"><div key=${step} className="bg-white border-4 border-ink rounded-[1.7rem] w-full max-w-lg max-h-[94vh] overflow-y-auto p-6 sm:p-8 grid gap-5 text-center reveal-pop">
      ${step === 0 && html`<h2 className="font-display font-bold text-3xl text-ink">Hi ${S.me.name}! Pick your animal</h2><div className="grid grid-cols-3 gap-3">${own.map(id => html`<button key=${id} type="button" aria-pressed=${S.me.blook === id} onClick=${() => { sfx('pop'); up(s => { s.me.blook = id; }); }} className=${cx('rounded-2xl p-3 border-[3px] focus-ring', S.me.blook === id ? 'border-brand bg-brand/5' : 'border-slate-200')}><${QI.Blook} id=${id} className="w-full aspect-square" /><span className="block font-display font-bold text-ink mt-1">${D.BLOOKS[id].n}</span></button>`)}</div><p className="text-slate-600 font-semibold">There are ${Object.keys(D.BLOOKS).length} to find. You can change any time.</p><${QI.Btn} kind="purple" size="lg" onClick=${next}>Next</${QI.Btn}>`}
      ${step === 1 && html`<h2 className="font-display font-bold text-3xl text-ink">This is your island</h2><${QI.LiveIsland} scene=${A.islandScene({ tier: 1, theme: 'tropical', items: [], blooks: [], name: name.trim() || S.me.name + '\u2019s island', seed: 7 })} crew=${[S.me.blook]} part="day" weather="clear" className="rounded-2xl border-[3px] border-ink" /><form className="grid gap-4 text-left" onSubmit=${e => { e.preventDefault(); next(); }}><label className="field" htmlFor="wname">What will you call it?<input id="wname" autoFocus maxLength="20" value=${name} placeholder=${S.me.name + '\u2019s island'} onInput=${e => setName(e.target.value)} autoComplete="off" /></label><${QI.Btn} kind="purple" size="lg" type="submit">Next</${QI.Btn}></form>`}
      ${step === 2 && html`<h2 className="font-display font-bold text-3xl text-ink">How it works</h2><ul className="grid gap-4 text-left">${how.map(([a, h, d]) => html`<li key=${h} className="flex items-center gap-4"><span className="w-16 h-16 rounded-2xl bg-slate-100 grid place-items-center shrink-0 overflow-hidden">${a === 'check' ? html`<${QI.Pic} n="ok" size=${48} />` : html`<${QI.Svg} svg=${A.itemSvg(a)} className="w-14 h-16" />`}</span><span><span className="block font-display font-bold text-xl text-ink">${h}</span><span className="block font-semibold text-slate-600">${d}</span></span></li>`)}</ul><${QI.Btn} kind="purple" size="lg" onClick=${done}>Let\u2019s go</${QI.Btn}>`}
      <div className="flex justify-center gap-2" aria-label=${`Step ${step + 1} of 3`}>${[0, 1, 2].map(i => html`<span key=${i} className=${cx('h-2.5 rounded-full', i === step ? 'w-7 bg-brand' : 'w-2.5 bg-slate-300')}></span>`)}</div></div></div>`, document.body);
  };

  QI.StartList = function StartList() {
    const { S, up, go } = QI.useApp();
    const mine = QI.myClasses(S), key = QI.ownerKey(S), c = mine[0]; if ((S.startOff || {})[key]) return null;
    const steps = [
      ['Make a class', 'Give it a name and an island.', mine.length > 0, 'New class', () => QI._newClass()],
      ['Share the class code', c ? `Students type ${c.code} once and stay in all year.` : 'You get a code when you make a class.', mine.some(c => c.roster.length > 0), 'See the code', c && (() => { up(s => { QI.setClass(s, c.id); s.ctx.ctab = 'setup'; }); go('class'); })],
      ['Make a question set', 'Paste a list, use the math facts maker, or copy one from Discover.', S.sets.some(s => /^s\d{6,}/.test(s.id)), 'New set', () => QI._newSet()],
      ['Give homework or host a game', 'Every right answer builds the class island.', S.assign.some(a => mine.some(m => m.id === a.cls)) || S.history.some(h => mine.some(m => m.id === h.cls)), 'Pick a set', () => go('sets')]
    ], left = steps.filter(s => !s[2]).length; if (!left) return null;
    const off = () => up(s => { s.startOff = { ...(s.startOff || {}), [key]: true }; });
    return html`<section className="card p-5 sm:p-6 mb-7"><div className="flex items-start justify-between gap-3"><div><h2 className="font-display font-bold text-2xl text-ink">Getting started</h2><p className="text-slate-600 font-semibold">${steps.length - left} of ${steps.length} done</p></div><button type="button" onClick=${off} className="py-2 px-1 font-bold text-slate-600 underline underline-offset-2 focus-ring rounded">Hide</button></div>
      <ol className="mt-4 grid gap-3">${steps.map(([h, d, ok, b, f], i) => html`<li key=${h} className="flex items-center gap-3"><span className=${cx('w-10 h-10 rounded-xl grid place-items-center font-display font-bold shrink-0', ok ? '' : 'bg-slate-100 text-ink')}>${ok ? html`<${QI.Pic} n="ok" size=${36} />` : i + 1}</span><span className="flex-1 min-w-0"><span className="block font-bold text-ink">${h}</span><span className="block text-sm font-semibold text-slate-600">${d}</span></span>${!ok && f && html`<${QI.Btn} kind=${steps.findIndex(s => !s[2]) === i ? 'purple' : 'white'} size="sm" onClick=${f}>${b}</${QI.Btn}>`}</li>`)}</ol></section>`;
  };
})();
