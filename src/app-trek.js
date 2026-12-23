/* Class Island: Expedition (choose your own way across an island) and Team Islands (one screen, no devices). */
(function () {
  const { useState, useMemo, useRef } = React;
  const { html, D, A, cx, rand, shuffle } = QI;

  /* ---------- Expedition ----------
     Eight stops. At each one the player picks a trail: safer trails hold less treasure. A miss uses up one
     supply but the trip goes on, so a wrong answer costs a little and never ends things by itself. */
  const T = {
    beach: { n: 'Beach path', art: 'palm', d: '1 question', loot: [10, 10], need: 1, tag: '10 treasure' },
    cliff: { n: 'Cliff climb', art: 'mountain', d: '2 questions in a row', loot: [32, 32], need: 2, tag: '32 treasure' },
    cave: { n: 'Dark cave', art: 'cave', d: '1 question', loot: [4, 30], need: 1, tag: '4 to 30 treasure' },
    camp: { n: 'Camp', art: 'tent', d: '1 question', loot: [4, 4], need: 1, tag: '1 supply back' },
    temple: { n: 'Lost temple', art: 'temple', d: '2 questions in a row', loot: [60, 60], need: 2, tag: '60 treasure' }
  };
  const STOPS = 8, XY = [[58, 206], [92, 158], [142, 186], [186, 142], [238, 176], [282, 128], [250, 82], [318, 74]];
  QI.trekState = () => { const cols = Array.from({ length: STOPS - 1 }, (_, i) => shuffle(['beach', 'cliff', 'cave', 'camp']).slice(0, i === 0 ? 2 : 3)); cols.push(['temple']); return { cols, at: 0, sup: 4, loot: 0, cur: null, left: 0, past: [] }; };
  QI.trekPick = (t, k) => { t.cur = k; t.left = T[k].need; };
  /* returns what happened, and whether the player goes on to another question on the same trail */
  QI.trekAnswer = (t, ok) => {
    const k = t.cur, x = T[k];
    if (!ok) { t.sup--; t.past.push(k); t.at++; t.cur = null; return { good: false, t: t.sup ? `You lost a supply. ${t.sup} left.` : 'That was your last supply.', over: t.sup <= 0 }; }
    t.left--; if (t.left > 0) return { good: true, t: 'Right! One more to get through.', more: true };
    const l = rand(x.loot[0], x.loot[1]); t.loot += l; t.past.push(k); t.at++; t.cur = null; if (k === 'camp') t.sup = Math.min(5, t.sup + 1);
    return { good: true, t: k === 'camp' ? `Rested up. +1 supply and ${l} treasure.` : `You found ${l} treasure!`, won: t.at >= STOPS };
  };
  QI.TrekChoose = function TrekChoose({ t, onPick }) {
    return html`<div className="card p-5 sm:p-6 grid gap-4 text-center"><h2 className="font-display font-bold text-3xl text-ink">${t.at === 0 ? 'Where to first?' : t.at === STOPS - 1 ? 'You found the temple!' : 'Which way now?'}</h2>
      <div className=${cx('grid gap-3', t.cols[t.at].length > 1 && 'grid-cols-2', t.cols[t.at].length === 3 && 'sm:grid-cols-3')}>${t.cols[t.at].map((k, i) => html`<button key=${k} type="button" onClick=${() => onPick(k)} className=${cx('rounded-2xl border-[3px] border-slate-200 bg-white p-3 grid justify-items-center content-start gap-1 lift focus-ring hover:border-brand', t.cols[t.at].length === 3 && i === 2 && 'col-span-2 sm:col-span-1')}><${QI.Svg} svg=${A.itemSvg(T[k].art)} className="w-20 h-24" /><span className="font-display font-bold text-xl text-ink">${T[k].n}</span><span className="text-sm font-semibold text-slate-600">${T[k].d}</span><span className="font-bold text-[#8A6100]">${T[k].tag}</span></button>`)}</div>
      <p className="text-slate-600 font-semibold">A wrong answer uses up one supply. You keep your treasure either way.</p></div>`;
  };
  QI.TrekMap = function TrekMap({ t, blook, board }) {
    const svg = useMemo(() => {
      const L = `M20 236 Q44 226 ${XY[0]}` + XY.slice(1).map((p, i) => { const a = XY[i]; return ` Q${(a[0] + p[0]) / 2 + (i % 2 ? 12 : -12)} ${(a[1] + p[1]) / 2} ${p}`; }).join('');
      let s = `<rect width="380" height="260" fill="#1C9BB5"/>` + A.G.sea(0, 0, 380, 260, 12, A.themeOf()); for (let i = 0; i < 9; i++) s += `<path d="M${(i * 97) % 360} ${(i * 61) % 250} q6 -4 12 0 t12 0" stroke="#9ADCE0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      s += A.land(192, 138, 168, 104, 23, true, null, { plain: true }) + `<path d="${L}" fill="none" stroke="#FFF3DE" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 12"/>`;
      s += A.itemAt(150, 112, 44, 'palm') + A.itemAt(60, 130, 34, 'palm') + A.itemAt(306, 178, 40, 'pines') + A.itemAt(196, 218, 34, 'flowers') + A.itemAt(196, 88, 60, 'mountain');
      XY.map((p, i) => ({ p, i })).sort((a, b) => a.p[1] - b.p[1]).forEach(({ p: [x, y], i }) => { const done = i < t.at, now = i === t.at, k = done ? t.past[i] : i === STOPS - 1 ? 'temple' : null; s += `<ellipse cx="${x}" cy="${y}" rx="15" ry="7.5" fill="${done ? '#2C9FA9' : now ? '#FFD65C' : '#FFFFFF'}" stroke="#2B2A3A" stroke-width="2"/>`; if (k) s += A.itemAt(x, y - 1, k === 'cliff' ? 34 : 30, T[k].art); else s += `<text x="${x}" y="${y + 4.6}" text-anchor="middle" font-family="Londrina Solid, sans-serif" font-weight="900" font-size="14" fill="#2B2A3A">${i + 1}</text>`; });
      const [bx, by] = t.at ? XY[Math.min(t.at, STOPS) - 1] : [26, 232]; s += A.itemAt(18, 244, 40, 'boat') + `<g class="bump">${A.blookAt(bx + (t.at ? 12 : 14), by + 7, 40, blook)}</g>`;
      return `<svg viewBox="0 0 380 260" role="img" aria-label="Stop ${Math.min(t.at + 1, STOPS)} of ${STOPS}">${s}</svg>`;
    }, [t.at, blook]);
    return html`<div className="card overflow-hidden"><${QI.Svg} svg=${svg} className="w-full aspect-[380/260]" /><div className="p-4 flex items-center justify-between gap-3"><div><div className="text-sm font-bold text-slate-600">Treasure</div><div key=${t.loot} className="font-display font-bold text-3xl text-ink tabular-nums bump w-fit">${t.loot}</div></div><div className="text-center"><div className="text-sm font-bold text-slate-600">Stop</div><div className="font-display font-bold text-3xl text-ink tabular-nums">${Math.min(t.at + 1, STOPS)}/${STOPS}</div></div><div className="text-right"><div className="text-sm font-bold text-slate-600">Supplies</div><div className="flex gap-1 mt-1.5 justify-end" role="img" aria-label=${t.sup + ' supplies left'}>${[0, 1, 2, 3, 4].map(i => html`<span key=${i} className=${cx('w-7 h-7 rounded-lg grid place-items-center', i < t.sup ? 'bg-[#F2A93B] text-white' : 'bg-slate-100 text-slate-300')}><${QI.Icon} n="Package" size=${17} /></span>`)}</div></div></div>${board}</div>`;
  };

  /* ---------- Team Islands ----------
     The teacher runs it from one screen. Teams talk it over and say an answer out loud. A right answer lets the
     team pick what to do next; a miss gives the next team a chance to help themselves. */
  const TEAMS = [['Turtles', 'turtle', '#178A4C', '#E3F5EA'], ['Foxes', 'fox', '#9A6400', '#FFF1C4'], ['Penguins', 'penguin', '#18808A', '#E3EDFB'], ['Elephants', 'elephant', '#0F5F69', '#D8ECEE']];
  const PARTS = ['palm', 'tent', 'flowers', 'campfire', 'hut', 'pond', 'boat', 'chest', 'umbrella', 'statue', 'treehouse', 'fountain', 'windmill', 'lighthouse'], GOAL = 8;
  QI.TeamGame = function TeamGame() {
    const { S, up, go, sfx } = QI.useApp();
    const set = QI.findSet(S, S.ctx.hostSetId), cls = S.ctx.quick || !S.cls.id ? null : S.cls;
    const [n, setN] = useState(3), [g, setG] = useState(null), [q, setQ] = useState(null), [ph, setPh] = useState('q'), [say, setSay] = useState(''), [saved, setSaved] = useState(false);
    const deck = useMemo(() => QI.makeDeck({ questions: set.questions }), []), names = useMemo(() => cls ? shuffle(S.roster.map(r => r.n)) : [], []), [mix, setMix] = useState(names);
    const split = Array.from({ length: n }, (_, i) => mix.filter((_, k) => k % n === i));
    const begin = () => { sfx('fanfare'); setG({ turn: 0, who: 0, right: 0, asked: 0, teams: TEAMS.slice(0, n).map((t, i) => ({ n: t[0], b: t[1], c: t[2], bg: t[3], kids: split[i], parts: [] })) }); setQ(deck()); setPh('q'); setSay(''); };
    const add = (t, k) => { for (let i = 0; i < k; i++) if (t.parts.length < GOAL) t.parts.push(PARTS[(t.parts.length * 3 + t.n.length) % PARTS.length]); };
    const lose = (t, k) => { t.parts.splice(-k, k); };
    const answer = ok => { const h = QI.clone(g); h.asked++; if (ok) { h.right++; sfx('good'); setPh('pick'); } else { sfx('bad'); setPh(ph === 'steal' || h.teams.length < 2 ? 'miss' : 'pass'); } setG(h); };
    const steal = () => { const h = QI.clone(g); h.who = (h.who + 1) % h.teams.length; setG(h); setQ({ ...q, tried: (q.tried || []).concat(q.last) }); setPh('steal'); };
    const choose = k => {
      const h = QI.clone(g), t = h.teams[h.who], low = h.teams.filter(x => x !== t).sort((a, b) => a.parts.length - b.parts.length)[0];
      if (k === 'build') { add(t, 1); setSay(`${t.n} built 1 thing.`); sfx('coin'); }
      if (k === 'storm') { if (Math.random() < 0.5) { add(t, 2); setSay(`The storm missed! ${t.n} built 2 things.`); sfx('win'); } else { setSay(`Oh no, the storm hit. ${t.n} built nothing this time.`); sfx('bad'); } }
      if (k === 'share') { add(t, 1); add(low, 1); setSay(`${t.n} built 1 thing and helped the ${low.n} build 1 too.`); sfx('cheer'); }
      setG(h); setPh(h.teams.some(x => x.parts.length >= GOAL) ? 'end' : 'did');
    };
    const next = () => { const h = QI.clone(g); h.turn++; h.who = h.turn % h.teams.length; setG(h); setQ(deck()); setSay(''); setPh('q'); };
    const save = () => { if (cls && g && g.right && !saved) { up(s => { QI.addBricks(s, cls.id, g.right * 2); QI.classLearn(s, cls.id, set.subject, g.right); }); setSaved(true); } };
    const done = () => { save(); go(cls ? 'class' : 'sets'); };
    React.useEffect(() => { if (ph === 'end') { sfx('fanfare'); save(); } }, [ph]);
    const head = html`<header className="bar bar-wave sticky top-0 z-30"><div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[68px] flex items-center gap-3"><${QI.Btn} kind="white" icon="X" label="Leave the game" className="!px-3" onClick=${() => g ? done() : go('hostSelect')} /><div className="min-w-0 flex-1"><h1 className="font-display font-bold text-xl text-ink leading-tight">Team Islands</h1><p className="text-sm text-slate-600 font-semibold truncate">${set.title}</p></div>${g && ph !== 'end' && html`<${QI.Btn} kind="white" size="sm" onClick=${() => { if (g.right) setPh('end'); else done(); }}>End game</${QI.Btn}>`}</div></header>`;
    if (!g) return html`<div className="min-h-[100dvh] bg-bg">${head}<main className="max-w-4xl mx-auto px-4 py-8 grid gap-6"><div><h2 className="font-display font-bold text-4xl text-ink">One screen, no devices</h2><p className="text-slate-600 font-semibold text-lg mt-2">Put this on the board. Teams take turns, talk it over and say their answer out loud. You tap what they said. The first team with ${GOAL} things on its island wins.</p></div>
      <div><div className="font-bold text-ink mb-2">Teams</div><${QI.Seg} label="Teams" value=${n} onChange=${setN} options=${[[2, '2'], [3, '3'], [4, '4']]} /></div>
      <div className="grid gap-4 sm:grid-cols-2">${TEAMS.slice(0, n).map((t, i) => html`<div key=${t[0]} className="rounded-2xl p-4 flex gap-4 items-start border-[3px]" style=${{ background: t[3], borderColor: t[2] }}><${QI.Blook} id=${t[1]} className="w-16 h-16 shrink-0" /><div className="min-w-0"><h3 className="font-display font-bold text-xl text-ink">${t[0]}</h3><p className="font-semibold text-ink">${split[i].length ? split[i].join(', ') : 'Pick who sits where'}</p></div></div>`)}</div>
      <div className="flex flex-wrap gap-3">${mix.length > 0 && html`<${QI.Btn} kind="white" size="lg" icon="Shuffle" onClick=${() => { sfx('pop'); setMix(shuffle(mix)); }}>Mix up the teams</${QI.Btn}>`}<${QI.Btn} kind="purple" size="lg" icon="Play" onClick=${begin}>Start</${QI.Btn}></div></main></div>`;
    const t = g.teams[g.who], asking = ph === 'q' || ph === 'steal', win = g.teams.slice().sort((a, b) => b.parts.length - a.parts.length), top = win.filter(x => x.parts.length === win[0].parts.length);
    if (ph === 'end') return html`<div className="min-h-[100dvh] bg-bg">${head}<main className="max-w-5xl mx-auto px-4 py-8 grid gap-6 text-center"><${QI.Confetti} n=${70} /><h2 className="font-display font-bold text-4xl sm:text-5xl text-ink">${top.length > 1 ? `${top.map(x => x.n).join(' and ')} tie!` : `The ${win[0].n} win!`}</h2><p className="text-xl font-semibold text-slate-600">Together you got ${g.right} right.${cls ? ` ${cls.name} gets ${g.right * 2} bricks.` : ''}</p><div className=${cx('grid gap-4', g.teams.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : g.teams.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>${win.map(x => html`<${TeamIsland} key=${x.n} t=${x} />`)}</div><div className="flex flex-wrap justify-center gap-3"><${QI.Btn} kind="purple" size="lg" icon="RefreshCw" onClick=${() => { setG(null); setSaved(false); }}>Play again</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${done}>Done</${QI.Btn}></div></main></div>`;
    return html`<div className="min-h-[100dvh] bg-bg">${head}<main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 grid gap-5">
      <div className=${cx('grid gap-3', g.teams.length === 4 ? 'grid-cols-2 lg:grid-cols-4' : g.teams.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>${g.teams.map((x, i) => html`<${TeamIsland} key=${x.n} t=${x} on=${i === g.who} />`)}</div>
      <section className="card p-5 sm:p-8 grid gap-5 text-center border-[4px]" style=${{ borderColor: t.c }} aria-live="polite">
        <p className="font-display font-bold text-xl" style=${{ color: t.c }}>${ph === 'steal' ? `${t.n}, can you get it?` : ph === 'pick' ? `Right! ${t.n}, what will you do?` : `${t.n}, it\u2019s your turn`}</p>
        ${ph === 'pick' ? html`<div className="grid gap-3 sm:grid-cols-3">${[['build', 'hut', 'Build', '1 thing for your island'], ['storm', 'boat', 'Race the storm', '2 things or nothing, 50/50'], g.teams.length > 1 && ['share', 'campfire', 'Build together', '1 for you, 1 for the team with least']].filter(Boolean).map(([k, a, h, d]) => html`<button key=${k} type="button" onClick=${() => choose(k)} className="rounded-2xl border-[3px] border-slate-200 bg-white p-4 grid justify-items-center gap-1 lift focus-ring hover:border-brand"><${QI.Svg} svg=${A.itemSvg(a)} className="w-20 h-24" /><span className="font-display font-bold text-2xl text-ink">${h}</span><span className="font-semibold text-slate-600">${d}</span></button>`)}</div>`
        : html`${q.img && html`<img src=${q.img} alt="" className="mx-auto max-h-56 rounded-xl" />`}<h2 className="font-display font-bold text-3xl sm:text-5xl text-ink break-words">${q.q}</h2>
          ${['short', 'order'].includes(q.type) ? asking ? html`${q.type === 'order' && html`<ul className="flex flex-wrap justify-center gap-3">${q.opts.map(o => html`<li key=${o.t} className="inked bg-foam px-5 py-3 text-2xl text-ink">${o.t}</li>`)}</ul>`}<div className="flex flex-wrap justify-center gap-3">${q.shown ? html`<p className="w-full font-display font-bold text-3xl text-leaf">${q.right}</p><${QI.Btn} kind="green" size="lg" onClick=${() => answer(true)}>They got it</${QI.Btn}><${QI.Btn} kind="coral" size="lg" onClick=${() => answer(false)}>Not this time</${QI.Btn}>` : html`<${QI.Btn} kind="purple" size="lg" onClick=${() => setQ({ ...q, shown: true })}>Show the answer</${QI.Btn}>`}</div>` : html`<p className="font-display font-bold text-3xl text-leaf">${q.right}</p>`
          : html`<div className="grid gap-3 sm:grid-cols-2">${q.opts.map((o, i) => { const out = (q.tried || []).includes(i) || (!asking && q.last === i && !o.ok), show = ['did', 'miss'].includes(ph) && o.ok; return html`<button key=${i} type="button" disabled=${!asking || out} onClick=${() => { q.last = i; answer(o.ok); }} className=${cx('min-h-[72px] px-5 py-3 rounded-2xl text-white font-display font-bold text-xl sm:text-2xl flex items-center gap-3 text-left focus-ring transition', out && 'opacity-40 line-through', !asking && !show && !out && 'opacity-60')} style=${{ background: show ? '#0E7440' : ['#2A74B0', '#18808A', '#0F5F69', '#18808A'][i], boxShadow: 'inset 0 -5px 0 rgba(0,0,0,.2)' }}><span className="w-9 h-9 rounded-lg bg-black/20 grid place-items-center shrink-0">${'ABCD'[i]}</span>${o.t}</button>`; })}</div>`}
          ${ph === 'pass' && html`<div className="grid gap-3 justify-items-center"><p className="font-bold text-ink text-lg">Not that one. The ${g.teams[(g.who + 1) % g.teams.length].n} can try.</p><div className="flex gap-3">${!['short', 'order'].includes(q.type) && html`<${QI.Btn} kind="purple" size="lg" onClick=${steal}>Pass it on</${QI.Btn}>`}<${QI.Btn} kind="white" size="lg" onClick=${() => setPh('miss')}>Show the answer</${QI.Btn}></div></div>`}
          ${(ph === 'did' || ph === 'miss') && html`<div className="grid gap-3 justify-items-center">${say && html`<p className="font-display font-bold text-2xl text-ink">${say}</p>`}${q.x && html`<p className="rounded-xl bg-slate-100 px-5 py-3 text-lg font-semibold text-ink max-w-2xl">${q.x}</p>`}<${QI.Btn} kind="purple" size="lg" onClick=${next}>Next team</${QI.Btn}></div>`}`}
      </section></main></div>`;
  };
  function TeamIsland({ t, on }) {
    const svg = useMemo(() => A.islandScene({ tier: 4, theme: 'tropical', items: t.parts.map(id => ({ id })), blooks: [t.b], drop: t.parts.length - 1, seed: t.n.length * 9 }).svg, [t.parts.length]);
    return html`<div className=${cx('rounded-2xl overflow-hidden border-[4px] border-ink bg-white transition', on === false && 'opacity-75', on && 'ring-4 ring-sun')}><div className="aspect-[400/220] overflow-hidden grid items-center"><${QI.Svg} svg=${svg} className="w-full" /></div><div className="relative px-3 py-2 flex items-center justify-between text-white text-base sm:text-xl border-t-[3px] border-ink" style=${{ background: t.c }}><span className="truncate">${t.n}</span><span className="tabular-nums shrink-0">${t.parts.length}/${GOAL}</span></div></div>`;
  }
})();
