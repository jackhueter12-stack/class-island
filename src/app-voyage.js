/* Class Island: the world map. A class shares one ship. Every question anyone tries puts wind in its sails, and when it
   gets somewhere new, that region opens for everybody. There is no clock on it, so nobody can hold the class back.
   Also here: the special weeks a teacher can start, and the thing you can earn each season. */
(function () {
  const { useState, useMemo } = React;
  const { html, D, A, cx } = QI, G = A.G, R = D.REGIONS;

  const full = n => Math.round(n).toLocaleString('en-US');
  /* ---------- the voyage ---------- */
  const START = { open: ['tropical'], to: 'forest', got: 0, by: {}, trips: 0 };
  QI.voyOf = c => c.voy || START;
  const nextOf = open => { const r = R.find(r => !open.includes(r.id)); return r ? r.id : null; };
  QI.tripNeed = c => { const v = QI.voyOf(c), n = (c.roster || []).length || 12; return Math.round(D.TRIP[Math.min(v.open.length, 7)] * Math.max(0.35, Math.min(2.4, n / 12)) / 10) * 10; };
  QI.weekOf = c => c && c.week && c.week.until >= QI.dayNum() ? c.week : null;
  const classOf = (s, id) => s.cls.id === id ? s.cls : s.classes.find(x => x.id === id);
  // the class on screen keeps its students in S.roster, not in the class itself
  const sized = (S, c) => c && c.id === S.cls.id ? { ...c, roster: S.roster } : c;
  QI.sail = (s, id, wind, who) => {
    const c = classOf(s, id); if (!c || !(wind > 0)) return null;
    const p = who && s.on && s.on.role === 'teacher' && (s.cls.id === id ? s.roster : c.roster || []).find(r => r.n.toLowerCase() === who.toLowerCase()); QI.tellClass(s, id, { wind, ...(p && QI.Cloud.isId(p.id) ? { who: p.id } : {}) });
    const v = c.voy = c.voy || JSON.parse(JSON.stringify(START)); if (who) v.by[who] = (v.by[who] || 0) + wind;
    if (!v.to) return null; v.got += wind; let got = null;
    while (v.to && v.got >= QI.tripNeed(sized(s, c))) {
      v.got -= QI.tripNeed(sized(s, c)); got = v.to; v.open.push(got); v.trips++; v.by = {}; v.to = nextOf(v.open); if (!v.to) v.got = 0;
      c.posts = [{ id: 'v' + Date.now() + got, kind: 'goal', to: '', text: `Land! We made it to ${D.region(got).n} together.`, at: Date.now() }].concat(c.posts || []).slice(0, 30);
    }
    return got;
  };
  /* Trying counts, getting it right counts more, and fixing an old mistake counts most. The first game of the day gives
     a push of its own, so someone who only plays once a week still moves the ship. */
  QI.windFor = ({ tries, right, fixed, first, subj, week }) => { let w = tries + right + fixed * 2 + (first && tries >= 3 ? 10 : 0); if (week && week.k === 'fix') w += fixed * 4; if (week && week.k === 'focus' && week.subj === subj) w += right; return w; };
  QI.regionsOpen = S => { const o = new Set(['tropical']), lvl = QI.levelOf(S.me.xp); QI.myClassesOf(S).forEach(c => { const k = c.id === S.cls.id ? S.cls : c; QI.voyOf(k).open.forEach(x => o.add(x)); }); R.forEach(r => { if (lvl >= r.lv) o.add(r.id); }); return o; };

  /* ---------- the season ---------- */
  const DAY = 86400000, seasonKey = () => { const d = new Date(), s = D.season(d), y = d.getFullYear() - (s.id === 'winter' && d.getMonth() < 2 ? 1 : 0); return s.id + y; };
  QI.seasonDays = me => { const s = D.season(), now = QI.dayNum(); return Object.keys(me.days || {}).filter(k => now - k < 95 && s.months.includes(new Date(k * DAY).getUTCMonth()) && (me.days[k].tries || me.days[k].right || 0) >= 5).length; };
  QI.SeasonCard = function SeasonCard() {
    const { S, up, sfx, toast } = QI.useApp(), s = D.season(), n = Math.min(3, QI.seasonDays(S.me)), got = (S.me.seasons || {})[seasonKey()], it = D.thing(s.gift);
    const take = () => { sfx('fanfare'); up(x => { x.me.seasons = { ...(x.me.seasons || {}), [seasonKey()]: 1 }; x.me.deco[s.gift] = (x.me.deco[s.gift] || 0) + 1; }); toast(`The ${it.n.toLowerCase()} is in your things now.`, 'good'); };
    return html`<section className="card p-5 flex gap-4 items-center"><${QI.Svg} svg=${A.itemSvg(s.gift)} className="w-20 h-20 shrink-0" /><div className="flex-1 min-w-0"><h2 className="font-display font-bold text-xl text-ink">${s.say}</h2><p className="text-slate-600 text-lg leading-tight">${got ? `You have this ${s.n.toLowerCase()}\u2019s ${it.n.toLowerCase()}.` : `Answer 5 questions on 3 different days this ${s.n.toLowerCase()} and the ${it.n.toLowerCase()} is yours. Right or wrong, they count.`}</p>${!got && (n >= 3 ? html`<${QI.Btn} kind="yellow" className="mt-2" onClick=${take}>Get it</${QI.Btn}>` : html`<p className="flex gap-1.5 mt-2" role="img" aria-label=${`${n} of 3 days`}>${[0, 1, 2].map(i => html`<span key=${i} className=${cx('w-9 h-9 rounded-full border-[3px] border-ink grid place-items-center', i < n ? 'bg-sun' : 'bg-white')}>${i < n && html`<${QI.Icon} n="Check" size=${18} />`}</span>`)}</p>`)}</div></section>`;
  };

  /* ---------- the map ---------- */
  const curve = (a, b, k) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [mx - dy / l * k, my + dx / l * k]; };
  const along = (a, c, b, t) => [0, 1].map(i => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);
  const cloud = (x, y, k, n) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${A.hand.cloud(n)}</g>`;
  function mapSvg({ mob, open, to, pct }) {
    const W = mob ? 400 : 940, H = mob ? 760 : 500, rx = mob ? 66 : 74, ry = rx * 0.5, P = r => mob ? r.mob : r.at, th = A.themeOf('tropical');
    let s = `<rect width="${W}" height="${H}" fill="${th.sea[1]}"/>` + G.sea(-20, -20, W + 40, H + 40, 9, th);
    for (let k = 0; k < 14; k++) s += `<path class="wv" style="animation-delay:-${(k * 0.5).toFixed(1)}s" d="M${(k * 211 + 40) % W} ${(k * 137 + 30) % H}q7 -4.6 14 0t14 0" stroke="${th.foam}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    R.slice(1).forEach((r, i) => { const a = P(R[i]), b = P(r), c = curve(a, b, i % 2 ? 26 : -26), on = open.includes(r.id) && open.includes(R[i].id); s += `<path d="M${a}Q${c} ${b}" fill="none" stroke="${on ? '#FFD65C' : '#FFFFFF'}" stroke-opacity="${on ? 1 : 0.65}" stroke-width="${on ? 5 : 4}" stroke-dasharray="2 13" stroke-linecap="round"/>`; });
    const ti = R.findIndex(r => r.id === to), fromI = to ? Math.max(0, ...R.map((r, i) => open.includes(r.id) && i < ti ? i : 0)) : -1;
    R.map((r, i) => ({ r, i, y: P(r)[1] })).sort((a, b) => a.y - b.y).forEach(({ r, i }) => {
      const [x, y] = P(r), on = open.includes(r.id), t = A.themeOf(r.id), k = r.build.slice(0, -1);
      s += G.land(x, y, rx, ry, 11 + i * 7, true, t, { plain: true });
      const things = [[-0.56, -0.18, 0.44, r.decor[0]], [0.58, -0.1, 0.44, r.decor[1]], [0.02, 0.16, 0.8, k + (i ? '2' : '3')]];
      s += things.map(([u, v, w, id]) => A.itemAt(x + u * rx, y + v * ry, rx * w, id)).join('');
      if (!on) { const near = r.id === to; s += `<g${near ? ' opacity=".93"' : ''} class="fog">` + (near ? cloud(x - rx * 0.62, y - ry * 0.7, 0.42, 1) + cloud(x + rx * 0.6, y - ry * 0.1, 0.44, 2) : cloud(x - rx * 0.5, y - ry * 0.62, 0.66, 1) + cloud(x + rx * 0.5, y - ry * 0.46, 0.64, 2) + cloud(x - rx * 0.1, y + ry * 0.3, 0.8, 1)) + '</g>'; }
    });
    if (to) { const a = P(R[fromI]), b = P(R[ti]), c = curve(a, b, (ti - 1) % 2 ? 26 : -26), t = 0.3 + 0.42 * Math.min(1, pct / 100), [x, y] = along(a, fromI === ti - 1 ? c : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 20], b, t); s += `<g class="rock-slow">${A.itemAt(x, y + 16, mob ? 46 : 54, 'ship')}</g>`; }
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
  }
  QI.WorldChart = function WorldChart({ open, to, pct, onPick, picked, still }) {
    const wide = QI.useWide('(min-width: 768px)'), key = open.join() + to + Math.round(pct / 4) + wide, svg = useMemo(() => mapSvg({ mob: !wide, open, to, pct }), [key]);
    const tags = mob => R.map(r => { const [x, y] = mob ? r.mob : r.at, W = mob ? 400 : 940, H = mob ? 760 : 500, on = open.includes(r.id), go = r.id === to; return html`<${still ? 'span' : 'button'} key=${r.id} type=${still ? undefined : 'button'} onClick=${still ? undefined : () => onPick(r.id)} aria-pressed=${still ? undefined : picked === r.id} aria-label=${`${r.n}, ${on ? 'open' : go ? 'the ship is on its way here' : 'not found yet'}`} className=${cx('absolute rounded-[40%]', !still && 'focus-ring group')} style=${{ left: x / W * 100 + '%', top: y / H * 100 + '%', width: (mob ? 36 : 17.4) + '%', height: (mob ? 13.4 : 25) + '%', transform: 'translate(-50%,-62%)' }}><span className=${cx('absolute left-1/2 top-[94%] -translate-x-1/2 whitespace-nowrap rounded-xl border-[3px] border-ink px-2.5 py-1 leading-none text-ink text-base xl:text-lg transition-transform group-hover:-translate-y-1', go ? 'bg-sun' : 'bg-white')} style=${on || go ? undefined : { background: '#DCEAF2' }}>${on || go ? r.n : html`<span className="inline-flex items-center gap-1 text-ink"><${QI.Pic} n="lock" size=${18} />${r.n}</span>`}</span></${still ? 'span' : 'button'}>`; });
    return html`<div className="inked-frame max-sm:-mx-4 max-sm:!rounded-none max-sm:!border-x-0"><div className="relative overflow-hidden rounded-2xl max-sm:rounded-none"><div className=${cx('relative w-full', wide ? 'aspect-[940/500]' : 'aspect-[400/760]')}><${QI.Svg} svg=${svg} className="absolute inset-0 w-full h-full" />${tags(!wide)}</div></div></div>`;
  };

  /* what's in a region */
  function RegionModal({ id, onClose }) {
    const { S, up, go, sfx, toast } = QI.useApp(), r = id && D.region(id), teacher = S.auth && S.auth.role === 'teacher';
    if (!r) return null;
    const open = teacher ? QI.voyOf(S.cls).open.includes(id) : QI.regionsOpen(S).has(id), k = r.build.slice(0, -1), lvl = QI.levelOf(S.me.xp), mine = S.me.pets || {}, c = S.cls, sailing = c.id && QI.voyOf(c).to === id;
    const use = () => { sfx('fanfare'); up(s => { s.me.theme = id; }); toast(`Your island is ${r.land.toLowerCase()} now.`, 'good'); go('island'); };
    const look = id2 => html`<${QI.Svg} svg=${A.itemSvg(id2)} className="w-full h-20 sm:h-24" />`;
    return html`<${QI.Modal} open=${true} onClose=${onClose} title=${r.n} wide><div className="grid gap-5">
      <div className="rounded-2xl overflow-hidden border-[3px] border-ink relative" style=${{ background: A.themeOf(id).sea[1] }}><${QI.Svg} svg=${A.islandScene({ tier: 5, theme: id, items: [{ id: k + '3', pos: [0.05, 0.1] }, { id: r.decor[2] || r.decor[0], pos: [-0.5, 0.32] }], critters: [], seed: 7 }).svg.replace('xMidYMid meet', 'xMidYMid slice')} className="w-full h-44 sm:h-60" /></div>
      <p className="text-xl text-ink">${r.d}</p>
      <div className="grid sm:grid-cols-2 gap-4"><section><h3 className="font-bold text-lg text-ink mb-1">Only here</h3><div className="grid grid-cols-3 gap-2 items-end bg-foam rounded-2xl p-3">${[1, 2, 3].map(n => html`<div key=${n} className="text-center">${look(k + n)}<span className="block text-ink leading-tight mt-1">${D.thing(k + n).n}</span></div>`)}</div></section>
        <section><h3 className="font-bold text-lg text-ink mb-1">Who lives here</h3><div className="grid grid-cols-3 gap-2 items-end bg-foam rounded-2xl p-3">${r.pets.map(p => { const x = D.pet(p), got = mine[p]; return html`<div key=${p} className="text-center"><${QI.Svg} svg=${A.itemSvg(x.pic)} className=${cx('w-full h-20 sm:h-24', !got && !teacher && 'silh-pet')} /><span className="block text-ink leading-tight mt-1">${got || teacher ? x.n : '???'}</span></div>`; })}</div></section></div>
      ${!teacher && (open ? html`<div className="flex flex-wrap gap-3"><${QI.Btn} kind="yellow" size="lg" disabled=${S.me.theme === id} onClick=${use}>${S.me.theme === id ? 'Your island looks like this' : 'Use this land'}</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => go('island')}>Build something from here</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => { up(s => { s.ctx.book = 'pets'; }); go('characters'); }}>Find the animals</${QI.Btn}></div>`
        : html`<div className="rounded-2xl bg-slate-100 p-4 text-lg text-ink"><b className="block">Two ways to get here</b><p className="mt-1">${sailing ? `${c.name} is sailing here right now. Play anything to help.` : 'Sail here with your class.'}</p><p>Or reach level ${r.lv} on your own. You’re level ${lvl}.</p><div className="mt-2"><${QI.Bar} pct=${Math.min(100, lvl / r.lv * 100)} color="#18808A" h="h-3" label=${`Level ${lvl} of ${r.lv}`} /></div></div>`)}
    </div></${QI.Modal}>`;
  }

  const Rule = ({ pic, t, n }) => html`<li className="flex items-center gap-2.5"><${QI.Pic} n=${pic} size=${34} /><span className="flex-1 text-lg leading-tight text-ink">${t}</span><b className="letter text-2xl text-ink">+${n}</b></li>`;
  QI.WeekNote = function WeekNote({ c, className }) { const w = QI.weekOf(c); if (!w) return null; const W = D.WEEKS[w.k], left = w.until - QI.dayNum() + 1; return html`<div className=${cx('inked bg-sun text-ink p-3 sm:p-4 flex items-center gap-3', className)}><${QI.Pic} n=${W.pic} size=${46} /><p className="flex-1 text-lg leading-tight"><b className="block text-xl">${w.k === 'focus' ? `${w.subj} week` : W.n}</b>${w.k === 'focus' ? `Right answers in ${w.subj} give the ship double wind.` : W.d}</p><span className="text-right leading-tight">${left} ${left === 1 ? 'day' : 'days'} left</span></div>`; };

  /* ---------- the student's page ---------- */
  QI.World = function World() {
    const { S, go, up } = QI.useApp(), [pick, setPick] = useState(null), mine = QI.myClasses(S), c = S.cls, inC = c.id && mine.some(x => x.id === c.id);
    const v = inC ? QI.voyOf(c) : null, need = inC ? QI.tripNeed({ ...c, roster: S.roster }) : 1, open = [...QI.regionsOpen(S)], lvl = QI.levelOf(S.me.xp);
    const alone = R.find(r => !open.includes(r.id)), to = v ? (v.to && !open.includes(v.to) ? v.to : v.to) : alone && alone.id, pct = v ? v.got / need * 100 : alone ? (lvl - 1) / (alone.lv - 1) * 100 : 100;
    const shown = v ? v.open.concat(open.filter(x => !v.open.includes(x))) : open;
    return html`<${QI.StudentShell}>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4"><div><h1 className="letter text-[40px] sm:text-[56px] leading-none text-white">World map</h1><p className="text-xl mt-1">${shown.length} of ${R.length} regions open. Tap one to look around.</p></div></div>
      <${QI.ClassPicker} label="Whose ship" />
      <${QI.WorldChart} open=${shown} to=${to} pct=${pct} onPick=${setPick} picked=${pick} />
      <div className="grid gap-5 mt-5 xl:grid-cols-[1.35fr_1fr] items-start">
        <div className="grid gap-5">${v ? html`<section className="card p-5">${v.to ? html`<h2 className="font-display font-bold text-2xl text-ink leading-tight">${c.name} is sailing to ${D.region(v.to).n}</h2><div className="mt-3"><${QI.Bar} pct=${pct} color="#F2B632" h="h-6" label="The class trip" /></div><p className="flex flex-wrap justify-between gap-x-4 text-lg text-slate-600 mt-1.5"><span>${full(v.got)} of ${full(need)} wind</span><span>${v.by[S.me.name] ? `You’ve added ${v.by[S.me.name]}` : 'You haven’t played on this trip yet'}</span></p>
            <ul className="grid gap-2.5 mt-4"><${Rule} pic="pencil" t="Try a question" n=${1} /><${Rule} pic="ok" t="Get it right" n=${1} /><${Rule} pic="fix" t="Fix an old mistake" n=${QI.weekOf(c) && QI.weekOf(c).k === 'fix' ? 6 : 2} /><${Rule} pic="cal" t="First game of the day" n=${10} /></ul>
            <p className="text-slate-600 text-lg leading-tight mt-3">There’s no time limit. Every try helps, right or wrong.</p><div className="mt-4"><${QI.Btn} kind="yellow" size="lg" icon="Play" onClick=${() => go('practice')}>Play and fill the sails</${QI.Btn}></div>` : html`<div className="flex items-center gap-4"><${QI.Pic} n="globe" size=${70} /><div><h2 className="font-display font-bold text-2xl text-ink">${c.name} has seen the whole world!</h2><p className="text-slate-600 text-lg">All eight regions are open.</p></div></div>`}</section>`
          : html`<section className="card p-5"><h2 className="font-display font-bold text-2xl text-ink leading-tight">${alone ? `${alone.n} opens at level ${alone.lv}` : 'You’ve seen the whole world!'}</h2>${alone && html`<div className="mt-3"><${QI.Bar} pct=${pct} color="#F2B632" h="h-6" label="Your level" /></div><p className="text-lg text-slate-600 mt-1.5">You’re level ${lvl}. In a class, everyone sails together and gets there sooner.</p><div className="flex flex-wrap gap-3 mt-4"><${QI.Btn} kind="yellow" size="lg" onClick=${() => go('practice')}>Play</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => QI._joinClass()}>Join a class</${QI.Btn}></div>`}</section>`}
          ${v && html`<${QI.WeekNote} c=${c} />`}</div>
        <div className="grid gap-5"><${QI.SeasonCard} /></div>
      </div>
      <${RegionModal} id=${pick} onClose=${() => setPick(null)} />
    </${QI.StudentShell}>`;
  };

  /* a small version for the home page and the class page */
  QI.TripCard = function TripCard({ where }) {
    const { S, go } = QI.useApp(), c = S.cls, v = QI.voyOf(c);
    if (where && !QI.myClassesOf(S).length) return html`<button type="button" onClick=${() => QI._joinClass()} className="card overflow-hidden text-left lift focus-ring w-full flex flex-col"><span className="block relative h-24 overflow-hidden w-full" style=${{ background: A.themeOf('tropical').sea[1] }}><span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-24"><${QI.Svg} svg=${A.itemSvg('ship')} className="w-24 h-20 rock-slow" /></span></span><span className="block p-4"><span className="block font-display font-bold text-2xl text-ink leading-tight">Join a class</span><span className="block text-slate-600 mt-1.5 text-base leading-snug">A class shares one ship and sails to new regions together. Ask your teacher for the code.</span></span></button>`;
    if (!c.id || !v.to || !QI.inClass(S, c.id)) return null; const r = D.region(v.to), need = QI.tripNeed({ ...c, roster: S.roster });
    return html`<button type="button" onClick=${() => go('map')} className="card overflow-hidden text-left lift focus-ring w-full" aria-label=${`Class trip to ${r.n}, ${Math.round(v.got / need * 100)} percent there. Open the world map`}><span className="block relative h-24 overflow-hidden" style=${{ background: A.themeOf(r.id).sea[1] }}><${QI.Svg} svg=${A.miniIsland({ n: '', xp: 1100, theme: r.id, critter: null, items: [r.build.slice(0, -1) + '2', r.decor[0]] })} className="absolute right-2 -top-1 w-[150px]" /><span className="absolute left-3 bottom-1 w-20 trip-ship"><${QI.Svg} svg=${A.itemSvg('ship')} className="w-20 h-20 rock-slow" /></span><span className="absolute left-0 right-0 bottom-0 h-3" style=${{ background: A.themeOf(r.id).foam, opacity: 0.5 }}></span></span>
      <span className="block p-4"><span className="block font-display font-bold text-2xl text-ink leading-tight">Sailing to ${r.n}</span><span className="block mt-2"><${QI.Bar} pct=${v.got / need * 100} color="#F2B632" h="h-4" label="Class trip" /></span><span className="block text-slate-600 mt-1.5 text-base leading-snug">${where ? `${c.name} is ${Math.round(v.got / need * 100)}% there. Every question helps.` : `${full(Math.max(0, need - v.got))} more wind to go. Every question helps.`}</span></span></button>`;
  };

  /* the class arrives somewhere new */
  QI.Landfall = function Landfall({ c, id, onClose }) {
    const { go, up, sfx } = QI.useApp(), r = D.region(id), scene = useMemo(() => A.islandScene({ tier: 6, theme: id, items: [{ id: r.build.slice(0, -1) + '3', pos: [0, 0.02] }, { id: r.decor[0], pos: [-0.62, 0.3] }, { id: r.decor[2] || r.decor[1], pos: [0.6, 0.34] }], critters: [], seed: 7 }), [id]);
    React.useEffect(() => { sfx('fanfare'); }, []);
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[78] grid place-items-center p-4 overflow-y-auto fade-in" style=${{ background: A.themeOf(id).deep }} role="dialog" aria-modal="true" aria-label=${`Your class reached ${r.n}`}><span className="burst-rays" style=${{ '--rc': A.themeOf(id).sea[1] }} aria-hidden="true"></span><${QI.Confetti} n=${70} />
      <div className="relative w-full max-w-[720px] text-center text-white"><p className="text-2xl sm:text-3xl">${c.name} found land!</p><h2 className="letter text-5xl sm:text-7xl leading-none ink-text">${r.n}</h2><div className="inked-frame mt-4 relative reveal-pop"><${QI.LiveIsland} scene=${scene} crew=${r.pets.map(p => 'p_' + p)} part="day" weather="clear" className="w-full rounded-2xl" /></div>
        <p className="text-xl sm:text-2xl mt-4">New land for your island, three new buildings and three animals to find.</p><div className="flex flex-wrap justify-center gap-3 mt-4"><${QI.Btn} kind="yellow" size="lg" autoFocus=${true} onClick=${() => { onClose(); up(s => { s.ctx.book = 'pets'; }); go('map'); }}>Look around</${QI.Btn}><${QI.Btn} kind="white" size="lg" data-esc="1" onClick=${onClose}>Keep going</${QI.Btn}></div></div></div>`, document.body);
  };

  /* ---------- the teacher's page ---------- */
  QI.VoyageTab = function VoyageTab() {
    const { S, up, sfx, toast } = QI.useApp(), c = S.cls, v = QI.voyOf(c), need = QI.tripNeed({ ...c, roster: S.roster }), [pick, setPick] = useState(null), [wk, setWk] = useState(null), [subj, setSubj] = useState(Object.keys(D.SUBJECTS)[0]), week = QI.weekOf(c);
    const helped = S.roster.filter(r => v.by[r.n]).length, left = R.filter(r => !v.open.includes(r.id));
    const steer = id => { sfx('whoosh'); up(s => { s.cls.voy = { ...JSON.parse(JSON.stringify(QI.voyOf(s.cls))), to: id }; QI.classPick(s, { heading: id }); }); toast(`The ship is heading to ${D.region(id).n}. The wind you have carries over.`); };
    const start = () => { sfx('fanfare'); up(s => { s.cls.week = { k: wk, subj: wk === 'focus' ? subj : null, until: QI.dayNum() + 6 }; s.cls.posts = [{ id: QI.newId(s, 'w'), kind: 'post', to: '', text: `${wk === 'focus' ? subj + ' week' : D.WEEKS[wk].n} starts today! ${wk === 'focus' ? `Right answers in ${subj} give our ship double wind.` : D.WEEKS[wk].d}`, at: Date.now() }].concat(s.cls.posts || []).slice(0, 30); }); setWk(null); toast('Started. It’s on the class board too.', 'good'); };
    return html`<div className="grid gap-5"><${QI.WorldChart} open=${v.open} to=${v.to} pct=${v.got / need * 100} onPick=${setPick} picked=${pick} />
      <div className="grid gap-5 lg:grid-cols-2 items-start"><section className="card p-5"><h2 className="font-display font-bold text-2xl text-ink">${v.to ? `Sailing to ${D.region(v.to).n}` : 'Every region is open'}</h2>${v.to && html`<div className="mt-3"><${QI.Bar} pct=${v.got / need * 100} color="#F2B632" h="h-6" label="The class trip" /></div><p className="text-lg text-slate-600 mt-1.5">${full(v.got)} of ${full(need)} wind. ${helped ? `${helped} of ${S.roster.length} students have helped on this trip.` : 'Nobody has played on this trip yet.'}</p><p className="text-slate-600 mt-1">Every question a student tries moves the ship, right or wrong. There’s no time limit.</p>${!S.on && html`<p className="text-slate-600 mt-1">Without an online account, that means games you host, plus practice and homework done in this browser.</p>`}
          <h3 className="font-bold text-lg text-ink mt-4 mb-2">Where to next?</h3><div className="flex flex-wrap gap-2" role="group" aria-label="Where to next">${left.map(r => html`<button key=${r.id} type="button" aria-pressed=${v.to === r.id} onClick=${() => v.to !== r.id && steer(r.id)} className=${cx('chip', v.to === r.id && 'chip-on')}>${r.n}</button>`)}</div>
          <div className="mt-4"><${QI.Btn} kind="white" icon="Plus" onClick=${() => { sfx('coin'); let g; if (v.got + 100 >= need) sfx('fanfare'); up(s => { g = QI.sail(s, s.cls.id, 100);  }); const left = need - v.got; toast(left <= 100 ? `Land! ${c.name} reached ${D.region(v.to).n}. Your students get a surprise when they come in.` : 'A fair wind! Added 100.', left <= 100 ? 'good' : undefined); }}>Give 100 bonus wind</${QI.Btn}></div>`}</section>
        <section className="card p-5"><h2 className="font-display font-bold text-2xl text-ink">Special weeks</h2>${week ? html`<div className="mt-3"><${QI.WeekNote} c=${c} /></div><div className="mt-3"><${QI.Btn} kind="white" onClick=${() => { up(s => { s.cls.week = null; }); toast('Ended. Nobody loses anything.'); }}>End it early</${QI.Btn}></div>` : html`<p className="text-lg text-slate-600 mt-1">Start one and it runs for seven days.</p><div className="grid sm:grid-cols-2 gap-3 mt-3">${Object.keys(D.WEEKS).map(k => { const w = D.WEEKS[k], on = wk === k; return html`<button key=${k} type="button" aria-pressed=${on} onClick=${() => { sfx('pop'); setWk(on ? null : k); }} className=${cx('rounded-2xl border-[3px] p-3 text-left focus-ring flex gap-3', on ? 'border-ink bg-sun' : 'border-slate-300 bg-white hover:border-ink')}><${QI.Pic} n=${w.pic} size=${42} /><span className="text-ink"><b className="block text-lg leading-tight">${w.n}</b><span className="block leading-tight mt-0.5">${w.d}</span><span className=${cx('block text-sm mt-1', on ? 'text-ink' : 'text-slate-600')}>${w.tip}</span></span></button>`; })}</div>
          ${wk && html`<div className="flex flex-wrap items-end gap-3 mt-4 pop-in">${wk === 'focus' && html`<label className="field" htmlFor="wksub">Subject<select id="wksub" value=${subj} onChange=${e => setSubj(e.target.value)}>${Object.keys(D.SUBJECTS).map(x => html`<option key=${x}>${x}</option>`)}</select></label>`}<${QI.Btn} kind="yellow" size="lg" onClick=${start}>Start ${wk === 'focus' ? subj + ' week' : D.WEEKS[wk].n.toLowerCase()}</${QI.Btn}></div>`}`}</section></div>
      <${RegionModal} id=${pick} onClose=${() => setPick(null)} /></div>`;
  };
})();
