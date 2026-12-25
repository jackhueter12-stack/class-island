/* Class Island: the animals and the collection book. An animal moves in when you've built something it likes and got
   enough questions right while looking for it. Everything you can collect says how to get it. */
(function () {
  const { useState } = React;
  const { html, D, A, cx } = QI;

  /* ---------- finding animals ---------- */
  QI.petCount = me => Object.keys(me.pets || {}).length;
  const track = me => me.track || { find: null, n: {} };
  const home = (me, p) => me.island.items.some(it => p.likes.includes(it.id));
  QI.petAble = S => { const o = QI.regionsOpen(S), got = S.me.pets || {}; return D.PETS.filter(p => o.has(p.region) && !got[p.id]); };
  // the one being looked for, or the first one they could look for
  QI.petNow = S => { const list = QI.petAble(S), f = track(S.me).find; return list.find(p => p.id === f) || list[0] || null; };
  QI.petState = (S, p) => { const n = Math.min(p.need, track(S.me).n[p.id] || 0); return { n, left: p.need - n, home: home(S.me, p) }; };
  // call after answers are recorded, or after something is built
  QI.petStep = (s, right = 0, subj = null, twice = false) => {
    if (!s.me || !s.me.island) return null; const p = QI.petNow(s); if (!p) return null;
    const t = s.me.track = s.me.track || { find: null, n: {} }; t.find = p.id;
    if (right) t.n[p.id] = (t.n[p.id] || 0) + right * (p.subj && p.subj === subj ? 2 : 1) * (twice ? 2 : 1);
    if ((t.n[p.id] || 0) < p.need || !home(s.me, p)) return null;
    s.me.pets = { ...(s.me.pets || {}), [p.id]: Date.now() }; s.me.petNew = (s.me.petNew || []).concat(p.id); delete t.n[p.id]; t.find = null; return p.id;
  };

  /* ---------- who is out on the island ---------- */
  QI.roomsOf = me => Math.min(9, 3 + me.island.items.reduce((a, it) => a + (D.kindOf(it.id) === 'home' ? D.powerOf(it.id) : 0), 0));
  QI.crewOf = me => { const off = me.petsOff || [], pets = Object.entries(me.pets || {}).sort((a, b) => b[1] - a[1]).map(([k]) => k).filter(k => D.pet(k) && !off.includes(k)).map(k => 'p_' + k); return [me.blook].concat(me.show.filter(x => x !== me.blook && me.owned[x] > 0), pets).slice(0, QI.roomsOf(me)); };

  /* the moment one moves in */
  QI.PetMoment = function PetMoment() {
    const { S, up, sfx, go } = QI.useApp(), id = (S.me.petNew || [])[0], p = id && D.pet(id), ok = ['play', 'island', 'class', 'practice', 'blooks', 'map', 'market', 'profile', 'garden'].includes(S.route) && !QI.hasNews(S); // one party at a time: the class goes first
    React.useEffect(() => { if (p && ok) sfx('fanfare'); }, [id, ok]);
    if (!p || !ok) return null; const shut = () => up(s => { s.me.petNew = (s.me.petNew || []).slice(1); });
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[79] grid place-items-center p-4 fade-in overflow-y-auto" style=${{ background: 'rgba(12,60,68,.86)' }} role="dialog" aria-modal="true" aria-label=${`A ${p.n.toLowerCase()} moved in`}><${QI.Confetti} n=${50} /><div className="card w-full max-w-md overflow-hidden text-center reveal-pop"><div className="relative h-56 border-b-[3px] border-ink overflow-hidden" style=${{ background: A.themeOf(p.region).sea[0] }}><${QI.Svg} svg=${A.islandScene({ tier: 3, theme: p.region, items: [], blooks: [], seed: 7 }).svg.replace('xMidYMid meet', 'xMidYMid slice')} className="absolute inset-0 w-full h-full scale-150" /><div className="absolute inset-x-0 bottom-3 grid place-items-center"><${QI.Svg} svg=${A.itemSvg(p.pic)} className="w-40 h-40 qi-hop-in" /></div></div>
      <div className="p-5 sm:p-6 grid gap-3 justify-items-center"><h2 className="letter text-4xl sm:text-5xl text-ink leading-none">${/^[aeiou]/i.test(p.n) ? 'An' : 'A'} ${p.n.toLowerCase()} moved in!</h2><p className="text-xl text-ink">${p.fact}</p><div className="flex flex-wrap gap-3 justify-center mt-1"><${QI.Btn} kind="yellow" size="lg" autoFocus=${true} onClick=${() => { shut(); go('island'); }}>Say hello</${QI.Btn}><${QI.Btn} kind="white" size="lg" data-esc="1" onClick=${shut}>Keep going</${QI.Btn}></div></div></div></div>`, document.body);
  };

  const likeText = p => { const l = p.likes.map(x => D.thing(x).n.toLowerCase()).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3); return l.length > 1 ? l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1] : l[0]; }, an = s => (/^[aeiou]/i.test(s) ? 'an ' : /s$/.test(s) && !/ss$/.test(s) ? '' : 'a ') + s;
  const Tick = ({ ok, children }) => html`<li className="flex items-center gap-2.5 text-lg leading-tight text-ink"><span className=${cx('w-8 h-8 shrink-0 rounded-full border-[3px] border-ink grid place-items-center', ok ? 'bg-[#8BD46E]' : 'bg-white')}>${ok && html`<${QI.Icon} n="Check" size=${18} label="Done" />`}</span><span className="flex-1">${children}</span></li>`;
  /* the animal you're looking for right now: used on My Island and in the book */
  QI.PetCard = function PetCard({ wide }) {
    const { S, go, up } = QI.useApp(), p = QI.petNow(S), all = QI.petAble(S);
    if (!p) { const left = D.PETS.length - QI.petCount(S.me); return left ? html`<section className="card p-5 flex items-center gap-4"><${QI.Pic} n="map" size=${60} /><p className="text-lg text-ink">You’ve found every animal in the regions you can reach. Open a new region to find ${left} more.</p></section>` : html`<section className="card p-5 flex items-center gap-4"><${QI.Pic} n="cup" size=${60} /><p className="text-xl text-ink">You found all ${D.PETS.length} animals!</p></section>`; }
    const st = QI.petState(S, p), next = () => { const i = all.findIndex(x => x.id === p.id), q = all[(i + 1) % all.length]; up(s => { s.me.track = { ...(s.me.track || { n: {} }), find: q.id }; }); };
    return html`<section className="card overflow-hidden"><div className=${cx('grid', wide && 'sm:grid-cols-[190px_1fr]')}><div className="relative h-36 sm:h-full min-h-[136px] grid place-items-center border-b-[3px] border-ink sm:border-b-0" style=${{ background: A.themeOf(p.region).top }}><${QI.Svg} svg=${A.itemSvg(p.pic)} className="w-28 h-28 silh-pet" /><span className="absolute right-[24%] top-3 letter text-4xl text-white ink-text">?</span></div>
      <div className="p-4 sm:p-5"><p className="text-slate-600">Someone from ${D.region(p.region).n} wants to move in</p><h2 className="letter text-3xl text-ink leading-none mt-0.5">Find the ${p.n.toLowerCase()}</h2><ul className="grid gap-2 mt-3"><${Tick} ok=${st.home}>${st.home ? 'It likes your ' + D.thing(S.me.island.items.find(it => p.likes.includes(it.id)).id).n.toLowerCase() : html`Build ${an(likeText(p))}`}</${Tick}><${Tick} ok=${!st.left}>${st.left ? html`${st.left} more right ${st.left === 1 ? 'answer' : 'answers'}${p.subj ? html`<span className="block text-base text-slate-600">${p.subj} counts twice</span>` : ''}` : `${p.need} right answers`}</${Tick}></ul><div className="mt-3"><${QI.Bar} pct=${st.n / p.need * 100} color="#55B551" h="h-3.5" label=${`Looking for the ${p.n.toLowerCase()}`} /></div>
        <div className="flex flex-wrap gap-2 mt-3">${st.left ? html`<${QI.Btn} kind="yellow" size="sm" onClick=${() => go('practice')}>Play</${QI.Btn}>` : html`<${QI.Btn} kind="yellow" size="sm" onClick=${() => go('island')}>Build it</${QI.Btn}>`}${all.length > 1 && html`<${QI.Btn} kind="white" size="sm" onClick=${next}>Look for another</${QI.Btn}>`}</div></div></div></section>`;
  };

  // the same thing in one row, for the home page
  QI.PetMini = function PetMini() {
    const { S, go } = QI.useApp(), p = QI.petNow(S); if (!p) return null; const st = QI.petState(S, p);
    return html`<button type="button" onClick=${() => go(st.home || st.left ? st.home ? 'practice' : 'island' : 'island')} className="card overflow-hidden text-left lift focus-ring w-full flex flex-col" aria-label=${`Find the ${p.n.toLowerCase()}. ${st.home ? 'It likes your island already.' : `Build ${an(likeText(p))}.`} ${st.left} more right answers`}><span className="block relative h-24 overflow-hidden w-full" style=${{ background: A.themeOf(p.region).top }}><${QI.Svg} svg=${A.itemSvg(p.pic)} className="absolute left-1/2 -translate-x-1/2 top-2 w-24 h-24 silh-pet" /><span className="absolute left-[calc(50%+44px)] top-3 letter text-4xl text-white ink-text">?</span></span>
      <span className="block p-4 w-full"><span className="block font-display font-bold text-2xl text-ink leading-tight">Find the ${p.n.toLowerCase()}</span><span className="block mt-2"><${QI.Bar} pct=${st.n / p.need * 100} color="#55B551" h="h-4" label=${`Looking for the ${p.n.toLowerCase()}`} /></span><span className="block text-slate-600 mt-1.5 text-base leading-snug">${!st.home ? `Build ${an(likeText(p))} so it wants to stay.` : st.left ? `It likes your island. ${st.left} more right ${st.left === 1 ? 'answer' : 'answers'}.` : 'It’s on the way!'}</span></span></button>`;
  };

  /* ---------- the book ---------- */
  function PetPage() {
    const { S, up, sfx, toast } = QI.useApp(), me = S.me, got = me.pets || {}, open = QI.regionsOpen(S), now = QI.petNow(S), [sel, setSel] = useState(null), p = sel && D.pet(sel), has = p && got[p.id], can = p && open.has(p.region), st = p && QI.petState(S, p), out = p && !(me.petsOff || []).includes(p.id);
    return html`<div className="grid gap-6"><${QI.PetCard} wide />
      ${D.REGIONS.map(r => { const on = open.has(r.id), t = A.themeOf(r.id), n = r.pets.filter(x => got[x]).length; return html`<section key=${r.id} className="inked light p-3 sm:p-5" style=${{ background: `color-mix(in srgb, ${t.top} 40%, #fff)` }}><h2 className="letter text-[28px] sm:text-[34px] leading-none text-ink mb-3 flex items-center justify-between gap-3"><span>${r.n}</span><span className="text-xl sm:text-2xl flex items-center gap-1.5">${n === 3 ? html`<${QI.Pic} n="cup" size=${30} />All found` : on ? `${n} of 3` : html`<${QI.Pic} n="lock" size=${26} />Level ${r.lv}, or sail there`}</span></h2>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">${r.pets.map(id => { const x = D.pet(id), h = got[id]; return html`<button key=${id} type="button" onClick=${() => { sfx('pop'); setSel(id); }} aria-label=${h ? x.n : on ? `${x.n}, not found yet. How to find it` : `An animal from ${r.n}`} className=${cx('rounded-2xl border-[3px] p-2 sm:p-3 text-center focus-ring transition hover:-translate-y-1', h ? 'bg-white border-ink' : 'border-transparent', now && now.id === id && 'ring-4 ring-sun')} style=${h ? undefined : { background: `color-mix(in srgb, ${t.top} 60%, #fff)` }}><${QI.Svg} svg=${A.itemSvg(x.pic)} className=${cx('w-full h-24 sm:h-32', !h && 'silh-pet')} /><span className="block font-bold text-ink text-base sm:text-lg leading-tight mt-1">${h || on ? x.n : '???'}</span>${now && now.id === id && html`<span className="block text-sm text-ink">Looking for it</span>`}</button>`; })}</div></section>`; })}
      <${QI.Modal} open=${!!p} onClose=${() => setSel(null)} title=${p ? (has || can ? p.n : 'Someone new') : ''}>${p && html`<div className="grid gap-4 justify-items-center text-center"><div className="w-56 h-48 rounded-[2rem] border-[3px] border-ink grid place-items-center" style=${{ background: A.themeOf(p.region).top }}><${QI.Svg} svg=${A.itemSvg(p.pic)} className=${cx('w-40 h-40', has ? 'bounce-slow' : 'silh-pet')} /></div>
        <p className="font-bold" style=${{ color: D.PETTIER[p.tier].ink }}>${D.PETTIER[p.tier].n}</p>
        ${has ? html`<p className="text-xl text-ink">${p.fact}</p><p className="text-slate-600">Moved in ${new Date(has).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}. Lives at ${D.region(p.region).n}.</p><${QI.Btn} kind="white" onClick=${() => { up(s => { const l = s.me.petsOff || []; s.me.petsOff = out ? l.concat(p.id) : l.filter(x => x !== p.id); }); toast(out ? 'It’s having a nap indoors.' : 'It’s out on your island.'); }}>${out ? 'Let it rest indoors' : 'Let it out on my island'}</${QI.Btn}>`
        : can ? html`<ul className="grid gap-2 text-left w-full"><${Tick} ok=${st.home}>Have ${an(likeText(p))} on your island</${Tick}><${Tick} ok=${!st.left}>Get ${p.need} questions right while you look for it (${st.n} so far)${p.subj ? html`<span className="block text-base text-slate-600">${p.subj} counts twice</span>` : ''}</${Tick}></ul>${now && now.id === p.id ? html`<p className="font-bold text-ink">You’re looking for this one now.</p>` : html`<${QI.Btn} kind="yellow" size="lg" onClick=${() => { sfx('good'); up(s => { s.me.track = { ...(s.me.track || { n: {} }), find: p.id }; QI.petStep(s); }); setSel(null); }}>Look for this one</${QI.Btn}>`}`
        : html`<p className="text-lg text-ink">It lives at ${D.region(p.region).n}. Get there with your class, or reach level ${D.region(p.region).lv}.</p>`}</div>`}</${QI.Modal}></div>`;
  }
  function LabPage() {
    const { S, go, sfx } = QI.useApp(), got = S.me.lab || {}, n = D.LAB.filter(x => got[x.id]).length, [sel, setSel] = useState(null), x = sel && D.LAB.find(l => l.id === sel);
    return html`<div className="grid gap-5"><div className="card p-5 flex flex-wrap items-center gap-4"><${QI.Pic} n="flask" size=${64} /><div className="flex-1 min-w-[220px]"><h2 className="letter text-3xl text-ink leading-none">${n} of ${D.LAB.length} discoveries</h2><p className="text-lg text-slate-600 mt-1">Play Discovery Lab, mix two things and see what happens. Everything in here is real science.</p></div><${QI.Btn} kind="yellow" size="lg" onClick=${() => go('practice')}>Play</${QI.Btn}></div>
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3">${D.LAB.map(l => { const h = got[l.id]; return html`<button key=${l.id} type="button" onClick=${() => { sfx('pop'); setSel(l.id); }} aria-label=${h ? l.n : 'Not discovered yet. See a hint'} className=${cx('rounded-2xl border-[3px] p-2.5 text-center focus-ring transition hover:-translate-y-1', h ? 'bg-white border-ink' : 'bg-white/45 border-transparent')}><${QI.Svg} svg=${A.itemSvg('l_' + l.id)} className=${cx('w-full h-16 sm:h-20', !h && 'silh-pet')} /><span className="block font-bold leading-tight mt-1.5" style=${{ color: '#2B2A3A' }}>${h ? l.n : '???'}</span></button>`; })}</div>
      <${QI.Modal} open=${!!x} onClose=${() => setSel(null)} title=${x ? (got[x.id] ? x.n : 'Not discovered yet') : ''}>${x && html`<div className="grid gap-4 justify-items-center text-center"><${QI.Svg} svg=${A.itemSvg('l_' + x.id)} className=${cx('w-36 h-32', !got[x.id] && 'silh-pet')} />${got[x.id] ? html`<div className="flex items-center gap-3 text-lg text-ink"><span className="text-center"><${QI.Svg} svg=${A.itemSvg('l_' + x.a)} className="w-14 h-14 mx-auto" />${D.LABN[x.a]}</span><b className="letter text-3xl">+</b><span className="text-center"><${QI.Svg} svg=${A.itemSvg('l_' + x.b)} className="w-14 h-14 mx-auto" />${D.LABN[x.b]}</span></div><p className="text-xl text-ink">${x.why}</p>` : html`<p className="text-xl text-ink">Hint: one of the two things is <b>${D.LABN[x.b].toLowerCase()}</b>.</p>`}</div>`}</${QI.Modal}></div>`;
  }
  function BadgePage() { return html`<div className="card p-5"><${QI.BadgeShelf} some=${0} /></div>`; }

  /* four parts: characters (app-student.js), animals, lab, badges */
  QI.Collection = function Collection() {
    const { S, up, sfx } = QI.useApp(), tab = S.ctx.book || 'chars', me = S.me, badges = QI.earned(me).length, lab = D.LAB.filter(x => (me.lab || {})[x.id]).length, pets = QI.petCount(me), chars = QI.unique(me);
    const all = [['chars', 'Characters', chars, Object.keys(D.BLOOKS).length], ['pets', 'Animals', pets, D.PETS.length], ['lab', 'Lab book', lab, D.LAB.length], ['badges', 'Badges', badges, D.ACH.length]], sum = i => all.reduce((a, x) => a + x[i], 0);
    return html`<${QI.StudentShell}><${QI.PlaceTop} place="blooks" title="Collection" />
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-6" role="group" aria-label="Parts of your collection">${all.map(([k, n, a, b]) => html`<button key=${k} type="button" aria-pressed=${tab === k} onClick=${() => { sfx('pop'); up(s => { s.ctx.book = k; }); }} className=${cx('chip !h-auto !py-2 flex-col !items-start !gap-0 leading-none', tab === k && 'chip-on')}><span className="text-lg sm:text-xl">${n}</span><span className="text-sm font-normal mt-1">${a} of ${b}</span></button>`)}<div className="ml-auto w-44 max-sm:hidden"><p className="text-lg mb-1">${Math.round(sum(2) / sum(3) * 100)}% of everything</p><${QI.Bar} pct=${sum(2) / sum(3) * 100} color="#F2B632" h="h-4" label="Whole collection" /></div></div>
      ${tab === 'pets' ? html`<${PetPage} />` : tab === 'lab' ? html`<${LabPage} />` : tab === 'badges' ? html`<${BadgePage} />` : html`<${QI.Characters} />`}
    </${QI.StudentShell}>`;
  };
})();
