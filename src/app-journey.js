/* Class Island: the student's home and everything that answers "what next?": the island scene with your level on it,
   the next thing you unlock, three goals for the week, homework, a game to jump into, and the badge shelf.
   Goals only ever add up. A day or a week you miss takes nothing away. */
(function () {
  const { useState, useEffect, useMemo, useRef } = React;
  const { html, D, A, cx, fmt } = QI, H = A.hand;
  const { levelOf } = QI;

  /* ---------- the week ---------- */
  const monday = () => QI.dayNum() - (new Date().getDay() + 6) % 7;
  QI.weekGoals = me => {
    const m = monday(); let right = 0, days = 0; for (let i = 0; i < 7; i++) { const d = (me.days || {})[m + i]; if (d) { right += d.right || 0; if ((d.tries || d.right || 0) >= 5) days++; } }
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    const modes = new Set((me.results || []).filter(r => r.at >= +start && r.right > 0).map(r => r.mode)).size;
    return [{ pic: 'ok', t: 'Get 60 questions right', have: right, need: 60 }, { pic: 'cal', t: 'Answer 5 questions on any 3 days', have: days, need: 3 }, { pic: 'pad', t: 'Play 3 different games', have: modes, need: 3 }].map(g => ({ ...g, have: Math.min(g.have, g.need) }));
  };
  const chestOpen = me => me.week === monday();
  QI.WeekCard = function WeekCard() {
    const { S, up, sfx, toast } = QI.useApp(), goals = QI.weekGoals(S.me), all = goals.every(g => g.have >= g.need), taken = chestOpen(S.me);
    const open = () => { if (!all || taken) return; const ids = D.DPACKS.flatMap(p => p.months && !p.months.includes(new Date().getMonth()) ? [] : p.items.map(i => i[0])), id = ids[Math.floor(Math.random() * ids.length)]; sfx('fanfare'); up(s => QI.withTrophies(s, () => { s.me.week = monday(); s.me.weeks = (s.me.weeks || 0) + 1; s.me.tokens += 50; Object.keys(D.MATS).forEach(k => { s.me.mats[k] = (s.me.mats[k] || 0) + 8; }); s.me.deco[id] = (s.me.deco[id] || 0) + 1; }, toast)); toast(`+50 coins, 8 of every material and a ${D.thing(id).n.toLowerCase()}!`, 'good'); };
    return html`<section className="card p-5 sm:p-6"><h2 className="font-bold text-2xl text-ink">This week</h2><p className="text-slate-600">Finish all three for the chest. New goals every Monday.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_132px] items-center"><ul className="grid gap-3">${goals.map(g => html`<li key=${g.t} className="flex items-center gap-3"><${QI.Pic} n=${g.pic} size=${36} className=${g.have >= g.need || g.pic !== 'ok' ? '' : 'opacity-60 grayscale'} /><span className="flex-1 min-w-0"><span className="flex justify-between gap-2 text-ink text-lg leading-tight"><span>${g.t}</span><b className="tabular-nums">${g.have}/${g.need}</b></span><span className="block mt-1"><${QI.Bar} pct=${g.have / g.need * 100} color=${g.have >= g.need ? '#55B551' : '#18808A'} h="h-3" label=${g.t} /></span></span></li>`)}</ul>
        <button type="button" onClick=${open} disabled=${!all || taken} className=${cx('focus-ring rounded-2xl text-center', all && !taken && 'chest-wiggle')} aria-label=${taken ? 'Chest opened this week' : all ? 'Open the weekly chest' : 'The chest opens when all three goals are done'}><svg viewBox="-56 -92 112 98" className=${cx('w-28 mx-auto', !all && !taken && 'opacity-60')} aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.chest(taken) }}></svg><span className="block text-ink text-lg leading-tight">${taken ? 'Opened! See you Monday.' : all ? 'Open it!' : `${goals.filter(g => g.have >= g.need).length} of 3 done`}</span></button></div></section>`;
  };

  /* ---------- what opens next ---------- */
  QI.nextUnlock = me => {
    const lvl = levelOf(me.xp), c = [];
    D.ITEMS.forEach(it => { if (it.lv > lvl) c.push({ lv: it.lv, n: it.n, k: 'build', svg: A.itemSvg(it.id), t: 'to build on your island' }); });
    Object.values(A.LOOKS).forEach(l => l.opts.forEach(o => { if (o[2] > lvl) c.push({ lv: o[2], n: `${o[1]} ${l.n.toLowerCase()}`, k: 'look', pic: l.pic, t: 'a new look for your island' }); }));
    A.SIZES.forEach(([lv, n], i) => { if (lv > lvl) c.push({ lv, n, k: 'size', pic: 'isle', t: (A.GAINS[i] || 'A bigger island').toLowerCase(), big: 1 }); });
    c.sort((a, b) => a.lv - b.lv || (b.big || 0) - (a.big || 0)); return c[0] || null;
  };

  /* ---------- badges ---------- */
  QI.BadgeShelf = function BadgeShelf({ some }) {
    const { S } = QI.useApp(), me = S.me, st = QI.achStats(me), got = QI.earned(me);
    const rate = a => Math.min(1, (st[a.stat] || 0) / a.need), list = some ? D.ACH.filter(a => !got.includes(a.id)).sort((a, b) => rate(b) - rate(a)).slice(0, Math.max(1, some - Math.min(got.length, some - 2))).concat() : D.ACH;
    const show = some ? D.ACH.filter(a => got.includes(a.id)).slice(-(some - list.length)).concat(list) : list;
    return html`<ul className=${cx('grid gap-x-3 gap-y-5', some ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5')}>${show.map(a => { const ok = got.includes(a.id), have = Math.min(st[a.stat] || 0, a.need); return html`<li key=${a.id} className="text-center group"><${QI.Badge} pic=${a.icon} tier=${a.tier} bg=${a.bg} off=${!ok} className=${cx('w-[88px] mx-auto block', ok && 'qi-hop')} /><span className="block text-lg leading-tight text-ink font-bold mt-1">${a.n}</span><span className="block text-base leading-snug text-slate-600">${a.d}</span>${!ok && html`<span className="flex items-center gap-2 max-w-[150px] mx-auto mt-1"><span className="flex-1"><${QI.Bar} pct=${have / a.need * 100} color="#E9AE36" h="h-2.5" label=${a.n} /></span><span className="text-sm tabular-nums text-slate-600">${fmt(have)}/${fmt(a.need)}</span></span>`}</li>`; })}</ul>`;
  };

  /* ---------- student home ---------- */
  function classArt(c, me) {
    const n = QI.stageOf(c).i, crew = [me].concat(c.roster.map(r => r.critter).filter(b => b !== me)).slice(0, 3), seed = c.name.length + 2;
    let s = H.at(170, 178, 1, H.isle(150, 46, { seed, theme: c.theme || 'tropical' })) + H.at(62, 164, 0.72, H.palm(4 + seed % 4));
    if (c.built.includes('lighthouse') || n >= 2) s += H.at(152, 140, 0.84, H.lighthouse()); s += n >= 1 ? H.at(230, 156, 0.86, H.hut()) : H.at(224, 160, 0.82, H.tent());
    s += H.at(284, 176, 0.62, H.flag(c.color)); crew.forEach((b, i) => { s += A.critterAt([118, 176, 58][i], [206, 212, 200][i], [66, 58, 52][i], b); }); return s;
  }
  const useWide = q => { const [w, setW] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return w; };

  QI.PlayHome = function PlayHome() {
    const { S, up, go, sfx } = QI.useApp(), me = S.me, wide = useWide('(min-width: 1024px)');
    const mine = QI.myClasses(S), lvl = levelOf(me.xp), into = me.xp % 100, size = QI.sizeOf(me.xp), next = QI.nextUnlock(me), part = QI.partOfDay(S), weather = QI.weatherOf(S);
    const crew = useMemo(() => [me.critter].concat(me.show.filter(x => x !== me.critter && me.owned[x] > 0)).slice(0, 4), [me.critter, me.show, me.owned]);
    const scene = useMemo(() => QI.myScene(me, { critters: [], wide: true }), [me.island, me.theme, me.xp]);
    const open = c => { sfx('whoosh'); up(s => QI.setClass(s, c.id)); go('class'); };
    const work = QI.myClassesOf(S).flatMap(c => QI.homework(S, c.id).filter(a => !me.hw[a.id]).map(a => ({ a, c }))).slice(0, 3);
    const startHw = ({ a, c }) => { up(s => QI.setClass(s, c.id)); go('class'); };
    const picks = useMemo(() => { const sets = S.sets.concat(S.discover).filter(s => s.questions.length >= 4 && s.questions.some(QI.playable)), n = QI.dayNum() + me.name.length, last = (me.results[0] || {}).title, a = sets.find(s => s.title === last) || sets[n % sets.length], b = sets[(n * 3 + 1) % sets.length], modes = D.MODES.map(m => m.id); const last2 = (me.results[0] || {}).mode, played = new Set(me.results.map(r => r.mode)), back = modes.includes(last2) ? last2 : modes[n % modes.length], fresh = modes.filter(m => !played.has(m) && m !== back), one = fresh.length ? fresh[n % fresh.length] : modes[(n + 3) % modes.length], rest = ['town', 'peek', 'lab', 'cup', 'stack', 'tower'].filter(m => m !== back && m !== one); const c = sets[(n * 7 + 4) % sets.length]; return [[a, back, me.results.length ? 'Jump back in' : 'Start here'], [b === a ? sets[(n * 3 + 2) % sets.length] : b, one, fresh.length ? 'You haven’t tried this one' : 'Try something new'], [c === a || c === b ? sets[(n * 7 + 5) % sets.length] : c, rest[n % rest.length], 'Today’s pick']]; }, [S.sets.length]);
    const play = (set, mode) => { sfx('whoosh'); up(s => { s.ctx.lastMode = mode; s.ctx.game = { setId: set.id, mode, solo: true, back: 'play' }; }); go('game'); };
    /* Where the island goes. It always fits in the room the sign leaves free: beside it on a wide screen, under it on a
       smaller one. So the sign can never cover the island, whatever size either of them is. */
    const hero = useRef(null), board = useRef(null), [box, setBox] = useState({ w: 0, b: 300 });
    React.useLayoutEffect(() => { const f = () => { const w = hero.current && hero.current.clientWidth, b = board.current && board.current.offsetHeight; if (w && b) setBox(o => o.w === w && o.b === b ? o : { w, b }); }; f(); if (!window.ResizeObserver) { addEventListener('resize', f); return () => removeEventListener('resize', f); } const ro = new ResizeObserver(f); ro.observe(hero.current); ro.observe(board.current); return () => ro.disconnect(); }, []);
    const L = useMemo(() => {
      const g = scene.geo, W = box.w || 1000, side = W >= 980, big = W >= 700, row = big && !side, pad = Math.max(big ? 32 : 16, (W - 1240) / 2 + 32), up = g.ry * 1.36 + 30, down = g.ry * 1.16 + (side ? 6 : 26), half = g.rx * 1.17 + 22, foot = side || row ? 84 : 10;
      const x0 = side ? pad + 430 + 14 : 6, x1 = side ? W - Math.max(10, pad - 110) : W - 6, top = side ? 12 : box.b + (row ? 34 : 84);
      let k = (x1 - x0) / (half * 2), H; if (side) { H = 620; k = Math.min(k, (H - foot - top) / (up + down)); } else { k = Math.min(k, row ? 400 / (up + down) : 9); H = Math.round(top + (up + down) * k + foot); }
      const mid = side ? (top + H - foot) / 2 + (up - down) / 2 * k : top + up * k; return { H, row, w: g.W * k, x: (x0 + x1) / 2 - g.cx * k, y: mid - g.cy * k };
    }, [box, scene]);
    const hud = 'inked bg-white text-ink';
    return html`<${QI.StudentShell} bleed><div className="home text-ink min-h-[calc(100dvh-68px)] seabg">
      <section ref=${hero} className="relative isolate border-b-4 border-ink overflow-hidden" style=${{ background: scene.sea, height: L.H }}>
        <${QI.LiveIsland} scene=${scene} crew=${crew} part=${part} weather=${weather} items=${me.island.items} spot=${{ left: L.x, top: L.y, width: L.w, height: L.w * 0.675 }} mine className="!absolute inset-0" />
        <div className="absolute inset-0 z-[62] pointer-events-none"><div className="h-full max-w-[1240px] mx-auto px-4 sm:px-8 flex flex-col">
          <div ref=${board} className=${cx('pt-7 pointer-events-auto', L.row ? 'max-w-[660px] mx-auto w-full' : 'max-w-[430px]')}><h1 className=${cx('letter text-[50px] leading-none mb-3 text-white ink-text', L.row ? 'text-center' : 'sm:text-[66px]')}>Quick Play</h1><${QI.Sign} part=${part} row=${L.row}><p className=${cx('text-lg mb-2.5 font-semibold', part === 'night' && 'text-[#FFF1D6]')}>Type the number on your teacher\u2019s board.</p><${QI.JoinBox} hand /></${QI.Sign}></div>
          <div className="mt-auto pb-5 hidden lg:flex items-end justify-between gap-4">
            <button type="button" onClick=${() => go('profile')} className=${cx(hud, 'pointer-events-auto pl-3 pr-4 py-2 flex items-center gap-3 text-left focus-ring lift w-[330px]')} aria-label=${`Level ${lvl}. ${into} of 100 XP. Open your profile`}><${QI.LevelMedal} lvl=${lvl} className="w-[52px] h-[68px]" /><span className="flex-1 min-w-0"><span className="flex justify-between text-xl leading-tight"><b>Level ${lvl}</b><span className="tabular-nums">${into}/100 XP</span></span><span className="block mt-1.5"><${QI.Bar} pct=${into} color="#E9AE36" h="h-4" label="XP to the next level" /></span></span></button>
            <div className="flex gap-3 pointer-events-auto"><${QI.Btn} kind="white" size="lg" icon="ZoomOut" onClick=${() => { S.ctx.far = true; up(s => { s.ctx.far = true; }); go('island'); }}>Class island</${QI.Btn}><${QI.Btn} kind="yellow" size="lg" icon="Hammer" onClick=${() => go('island')}>Build</${QI.Btn}></div>
          </div></div></div>
      </section>
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 -mt-1 pt-6 pb-16 grid gap-10">
        <div className="grid gap-4 lg:hidden"><button type="button" onClick=${() => go('profile')} className=${cx(hud, 'px-4 py-3 flex items-center gap-3 text-left focus-ring')} aria-label=${`Level ${lvl}. ${into} of 100 XP. Open your profile`}><${QI.LevelMedal} lvl=${lvl} className="w-[52px] h-[68px]" /><span className="flex-1 min-w-0"><span className="flex justify-between text-xl leading-tight"><b>Level ${lvl}</b><span className="tabular-nums">${into}/100 XP</span></span><span className="block mt-1.5"><${QI.Bar} pct=${into} color="#E9AE36" h="h-4" label="XP to the next level" /></span></span></button><div className="grid grid-cols-2 gap-3"><${QI.Btn} kind="yellow" size="lg" icon="Hammer" onClick=${() => go('island')}>Build</${QI.Btn}><${QI.Btn} kind="white" size="lg" icon="ZoomOut" className="!px-2" onClick=${() => { up(s => { s.ctx.far = true; }); go('island'); }}>Class island</${QI.Btn}></div></div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 items-stretch">
          <${QI.TripCard} where /><${QI.PetMini} />
          ${next && html`<button type="button" onClick=${() => go('island')} className="card overflow-hidden text-left lift focus-ring w-full flex flex-col" aria-label=${`Level ${next.lv} opens ${next.n}. See your island`}><span className="relative h-24 w-full bg-[#FFE7A0] grid place-items-center overflow-hidden">${next.svg ? html`<${QI.Svg} svg=${next.svg} className="w-28 h-20" />` : html`<${QI.Pic} n=${next.pic} size=${70} />`}<span className="absolute left-3 top-3 bg-white border-[3px] border-ink rounded-lg px-2 text-ink text-lg leading-tight py-0.5">Level ${next.lv}</span></span><span className="block p-4 w-full"><span className="block font-display font-bold text-2xl text-ink leading-tight">Next: ${next.n}</span><span className="block mt-2"><${QI.Bar} pct=${into} color="#E9AE36" h="h-4" label="XP to the next level" /></span><span className="block text-slate-600 mt-1.5 text-base leading-snug">${next.k === 'size' ? 'Your island gets ' + next.t : next.t[0].toUpperCase() + next.t.slice(1)}. ${(next.lv - 1) * 10 - Math.floor(me.xp / 10)} right answers to go.</span></span></button>`}
        </section>

        <section><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="letter text-[42px] sm:text-[56px] leading-none text-white">Play a game</h2><${QI.Btn} kind="white" icon="Gamepad2" onClick=${() => go('practice')}>All ${D.MODES.length} games</${QI.Btn}></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${picks.map(([set, id, why], i) => { const m = QI.modeOf(id); return html`<button key=${i} type="button" onClick=${() => play(set, id)} className="card overflow-hidden text-left lift focus-ring group flex flex-col" aria-label=${`Play ${m.n} with ${set.title}`}><span className="block w-full h-[150px] border-b-[3px] border-ink overflow-hidden relative"><${QI.Svg} svg=${A.modeArt(id)} className="w-full h-full mode-crop" /></span><span className="p-4 flex items-center gap-3 w-full"><span className="min-w-0 flex-1"><span className="block text-slate-600 text-base leading-tight">${why}</span><b className="block text-2xl leading-tight">${m.n}</b><span className="block text-base leading-snug text-slate-600 truncate">${set.title}</span></span><span className="w-12 h-12 shrink-0 rounded-full bg-sun border-[3px] border-ink grid place-items-center group-hover:scale-110 transition-transform"><${QI.Icon} n="Play" size=${24} /></span></span></button>`; })}</div></section>

        <${QI.MoveOnline} />
        <section><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="letter text-[42px] sm:text-[56px] leading-none text-white">Your classes</h2></div>
          <div className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">${mine.map((c, i) => { const todo = QI.todo(S, c.id), live = QI.classRoom(S, c.id); return html`<button key=${c.id} type="button" onClick=${() => open(c)} aria-label=${'Open ' + c.name} className="hfocus group block text-left relative" style=${{ marginTop: [0, 18, 6][i % 3] }}>
            <svg viewBox="0 0 340 240" className="w-full overflow-visible transition-transform duration-200 group-hover:-translate-y-1.5" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: classArt(c, me.critter) + H.wave(4, 226, 1, '#7FCBD0') + H.wave(286, 238, 1, '#7FCBD0') }}></svg>
            <${QI.Hand} className="mx-3 -mt-2" style=${{ transform: `rotate(${[-1.2, 0.9, -0.5][i % 3]}deg)` }} draw=${(w, h) => H.plank(w, h, c.color, i + 3, { board: 999, grain: [[0.72, 0.16], [0.6, 0.9]] })}><div className="px-6 py-3 text-white"><span className="letter block text-[30px] leading-tight truncate">${c.name}</span><span className="block text-lg leading-snug truncate font-semibold">${c.teacher}</span></div></${QI.Hand}>
            ${(live || todo > 0) && html`<${QI.Hand} className="w-fit ml-8 mt-1.5" draw=${(w, h) => H.paper(w, h, live ? '#FFD65C' : '#FFFFFF', i + 8)}><span className="flex items-center gap-2 px-4 py-2 text-lg font-bold text-ink"><${QI.Pic} n=${live ? 'pad' : 'pack'} size=${24} />${live ? 'Game on now' : `${todo} homework to do`}</span></${QI.Hand}>`}</button>`; })}
          <button type="button" onClick=${() => { sfx('click'); QI._joinClass(); }} className="hfocus group block text-left relative" aria-label="Join a class"><svg viewBox="0 0 340 240" className="w-full overflow-visible transition-transform duration-200 group-hover:-translate-y-1.5" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.at(170, 188, 1, H.isle(104, 28, { bare: true, seed: 17 })) + H.at(150, 186, 1.1, H.flag('#FFFFFF')) + H.wave(20, 214, 1, '#7FCBD0') + H.wave(270, 226, 1, '#7FCBD0') }}></svg><${QI.Hand} className="mx-3 -mt-2" draw=${(w, h) => H.plank(w, h, '#D29A5B', 9, { board: 999, grain: [[0.7, 0.2], [0.12, 0.92]] })}><div className="px-6 py-3"><span className="letter block text-[30px] leading-tight">${mine.length ? 'Join a class' : 'Join your first class'}</span><span className="block text-lg leading-snug font-semibold">Ask your teacher for the code</span></div></${QI.Hand}></button>
          </div></section>

        <div className="grid gap-5 lg:grid-cols-2 items-start"><${QI.WeekCard} />
          <section className="card p-5 sm:p-6"><h2 className="font-bold text-2xl text-ink">Homework</h2>${work.length ? html`<ul className="mt-3 grid gap-2">${work.map(w => html`<li key=${w.a.id}><button type="button" onClick=${() => startHw(w)} className="w-full flex items-center gap-3 text-left rounded-xl p-2 -mx-2 hover:bg-foam focus-ring"><${QI.Pic} n="pack" size=${40} /><span className="flex-1 min-w-0"><b className="block text-xl leading-tight text-ink truncate">${w.a.title}</b><span className="block text-slate-600 truncate">${w.c.name}, ${QI.dueText(w.a)}</span></span><${QI.Icon} n="ChevronRight" size=${22} className="text-brand" /></button></li>`)}</ul>` : html`<div className="flex items-center gap-4 mt-3"><${QI.Critter} id=${me.critter} className="w-20 h-20" /><p className="text-lg text-slate-600">${mine.length ? 'All done! Nothing to hand in right now.' : 'Homework shows up here once you join a class.'}</p></div>`}</section></div>

        <section className="card p-5 sm:p-6"><div className="flex flex-wrap items-baseline justify-between gap-3 mb-5"><h2 className="font-bold text-2xl text-ink">Badges <span className="text-slate-600 text-lg">${QI.earned(me).length} of ${D.ACH.length}</span></h2><button type="button" onClick=${() => go('profile')} className="text-brand font-bold text-lg underline underline-offset-4 focus-ring rounded">See them all</button></div><${QI.BadgeShelf} some=${4} /></section>
      </div></div></${QI.StudentShell}>`;
  };
})();
