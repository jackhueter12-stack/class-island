/* Tropiquiz: the class archipelago with zoom-in island visits, the student Tropiquiz page,
   and the daily spin wheel. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx, fmt } = QI;
  const SEA = '#18808A';

  /* Everyone in the class: the teacher's roster, with this browser's student swapped in once they've joined. */
  QI.classList = S => {
    const me = S.me, joined = me && QI.inClass(S, S.cls.id);
    const mine = { id: 'me', n: me.name, critter: me.critter, xp: me.xp, acc: me.stats && me.stats.tries >= 5 ? Math.min(1, me.stats.right / Math.max(me.stats.right, me.stats.tries)) : 0.84, items: me.island.items.map(it => it.id), theme: me.theme, bridge: me.island.items.length >= 4, me: true };
    if (!joined) return S.roster.map(r => ({ ...r }));
    const list = S.roster.map(r => r.n.toLowerCase() === me.name.toLowerCase() ? mine : { ...r });
    if (!list.some(r => r.me)) list.push(mine);
    return list;
  };

  function Cloud({ n = 1, className, style }) {
    return html`<div className=${cx('absolute pointer-events-none', className)} style=${style} aria-hidden="true"><svg viewBox="-84 -68 172 88" className="w-full h-auto" dangerouslySetInnerHTML=${{ __html: A.hand.cloud(n) }}></svg></div>`;
  }

  /* The zooming archipelago. Click an island: the camera flies to it, then the close-up fades in. */
  /* a student's own island, drawn the same way on My Island and on the class map */
  QI.myScene = (me, extra) => A.islandScene({ tier: A.tierOf(QI.levelOf(me.xp)), theme: me.theme, style: me.island.style, items: me.island.items.map(it => ({ ...it, n: D.thing(it.id).n })), critters: [me.critter].concat(me.show.filter(x => x !== me.critter && me.owned[x] > 0)), name: me.island.name || me.name + '\u2019s island', seed: 7, ring: QI.ringOf(me), ...extra });
  QI.IslandWorld = function IslandWorld({ list, cls, openRef, onOpen, from, onHome, homeRef }) {
    const { S, sfx } = QI.useApp();
    const [sel, setSel] = useState(from === undefined ? null : from);
    const [phase, setPhase] = useState(from === undefined ? 'map' : 'detail');
    const [cheers, setCheers] = useState([]);
    const timers = useRef([]);
    const arch = useMemo(() => A.archipelago(list, cls), [list.map(s => s.id + s.xp + s.items.length + s.critter + s.theme).join(), cls.id, cls.built.length, cls.current, cls.theme]);
    const later = (fn, ms) => { timers.current.push(setTimeout(fn, QI.calm ? 0 : ms)); };
    useEffect(() => () => timers.current.forEach(clearTimeout), []);
    // My Island hands its island over here, already up close, and then we pull back to show the whole class
    useEffect(() => { if (from !== undefined) { const t = setTimeout(() => close(), 90); return () => clearTimeout(t); } }, []);
    const open = i => {
      if (phase !== 'map') return;
      if (onHome && i >= 0 && list[i].me) { sfx('whoosh'); setSel(i); setPhase('zoom'); later(() => onHome(), 700); return; }
      sfx('whoosh'); setSel(i); setPhase('zoom'); onOpen && i >= 0 && onOpen(list[i]);
      later(() => setPhase('detail'), 620);
    };
    const close = () => {
      sfx('zoomout'); setPhase('out');
      later(() => setPhase('back'), 180);
      later(() => { setPhase('map'); setSel(null); }, 820);
    };
    if (homeRef) homeRef.current = () => { if (phase === 'map') open(list.findIndex(s => s.me)); else onHome(); };
    if (openRef) openRef.current = i => { if (phase === 'map') open(i); };
    useEffect(() => { if (phase !== 'detail') return; const k = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [phase]);
    const plaza = sel === -1, st = plaza ? { id: 'plaza', n: cls.name, items: [], critter: 'owl', xp: 0 } : sel != null ? list[sel] : null, spot = plaza ? [50, 48.9] : sel != null ? arch.spots[sel] : [50, 50];
    const teacher = S.auth && S.auth.role === 'teacher';
    const zoomed = phase === 'zoom' || phase === 'detail' || phase === 'out';
    const scene = useMemo(() => plaza ? A.islandScene({ tier: 8, big: true, theme: cls.theme, items: QI.plazaItems(cls), critters: [], seed: 101 }) : st && st.me && !teacher ? QI.myScene(S.me, { critters: [] }) : st ? A.islandScene({ theme: st.theme, tier: A.tierOf(QI.levelOf(st.xp)), items: st.items.map(id => ({ id })), critters: [], name: st.me ? 'Your island' : st.n + '\u2019s island', seed: (sel + 1) * 31 + 5 }) : null, [cls.total, cls.built.length, st && st.id, st && st.items.length, st && st.critter, st && st.theme, cls.theme, cls.built.length, (cls.decos || []).length]);
    const cheer = () => { sfx('cheer'); const id = Math.random(); setCheers(c => [...c.slice(-6), id]); setTimeout(() => setCheers(c => c.filter(x => x !== id)), 1300); };

    return html`<div className="relative rounded-2xl overflow-hidden select-none" style=${{ background: `linear-gradient(180deg, ${A.THEMES[cls.theme || 'tropical'].sea.join(', ')})` }}>
      ${list.length === 0 && html`<div className="absolute inset-x-0 bottom-4 z-10 grid place-items-center"><span className="px-4 py-2 rounded-xl bg-white font-display font-bold text-ink">Islands show up here as students join</span></div>`}
      <div className="relative will-change-transform aspect-[400/270]" style=${{ transformOrigin: `${spot[0]}% ${spot[1]}%`, transform: zoomed ? `translate(${50 - spot[0]}%, ${50 - spot[1]}%) scale(2.7)` : 'none', transition: 'transform .7s cubic-bezier(.65,0,.25,1)' }}>
        <${QI.Svg} svg=${arch.svg} className="w-full aspect-[400/270]" label="The class archipelago" />
        <button type="button" disabled=${phase !== 'map'} onClick=${() => open(-1)} className="group absolute left-1/2 top-[48.9%] aspect-[1/0.62] -translate-x-1/2 -translate-y-1/2 rounded-full focus-ring" style=${{ width: 38 / Math.min(1.75, arch.k) + '%' }} aria-label="Visit the plaza"><span className="absolute inset-0 rounded-full ring-4 ring-white/0 group-hover:ring-white/70 transition"></span><span className="absolute left-1/2 bottom-0 translate-y-1/3 -translate-x-1/2 px-3 py-1 rounded-lg bg-white text-ink text-xs sm:text-base font-display font-bold">Plaza</span></button>
        ${list.map((s, i) => html`<button key=${s.id} type="button" disabled=${phase !== 'map'} onClick=${() => open(i)} className="group absolute aspect-[1/0.8] -translate-x-1/2 -translate-y-1/2 rounded-full focus-ring" style=${{ width: 13 / Math.sqrt(arch.k * arch.k * 0.72 + 0.28) + '%', left: arch.spots[i][0] + '%', top: arch.spots[i][1] + '%' }} aria-label=${s.me && !teacher ? 'Visit your island' : 'Visit ' + s.n + '\u2019s island'}>
          <span className="absolute inset-0 rounded-full ring-4 ring-white/0 group-hover:ring-white/70 group-hover:scale-110 transition"></span>
          ${s.me && !teacher && html`<span className="absolute left-1/2 -top-1 -translate-x-1/2 -translate-y-full px-2 py-0.5 rounded-full bg-sun text-ink text-[13px] font-display font-bold shadow-soft bob whitespace-nowrap">You</span>`}
        </button>`)}
      </div>
      <${Cloud} className="w-[15%] top-[3%] left-[4%] sea-sway" />
      <${Cloud} n=${2} className="w-[12%] bottom-[4%] right-[2%] sea-sway" style=${{ animationDelay: '-3s' }} />
      ${(phase === 'detail' || phase === 'out') && st && html`<div className=${cx('absolute inset-x-0 top-0 aspect-[400/270] grid', phase === 'out' ? 'opacity-0 transition-opacity duration-200' : 'fade-in')} style=${{ background: A.THEMES[(plaza ? cls.theme : st.theme) || 'tropical'].sea[1] }}>
        <div className=${cx('absolute inset-0', phase === 'detail' && 'reveal-pop')}>${scene && html`<${QI.LiveIsland} scene=${scene} crew=${plaza ? [...new Set(['owl'].concat(list.map(s => s.critter)))].slice(0, 6) : st.me && !teacher ? QI.crewOf(S.me).slice(0, 6) : [st.critter]} items=${plaza ? QI.plazaItems(cls) : st.me && !teacher ? S.me.island.items : st.items.map(id => ({ id }))} part=${QI.partOfDay(S)} weather=${QI.weatherOf(S)} className="w-full h-full" />`}</div>
        <div className="absolute z-[62] left-2 top-2 right-2 sm:left-3 sm:top-3 sm:right-3 flex items-center gap-2 flex-wrap">
          <${QI.Btn} kind="white" size="sm" icon="ChevronLeft" onClick=${close}>Zoom out</${QI.Btn}>
          <span className="h-10 px-3 rounded-xl bg-white border-[3px] border-ink flex items-center gap-2 text-lg text-ink"><${QI.Critter} id=${st.critter} className="w-7 h-7" />${plaza ? 'The Plaza' : st.me && !teacher ? 'You' : st.n}</span>
        </div>
      </div>`}
      ${phase === 'detail' && st && html`<div className="relative z-[62] p-3 bg-white sm:bg-transparent sm:p-0 sm:absolute sm:left-3 sm:right-3 sm:bottom-3 flex items-end justify-between gap-2 flex-wrap">
          ${plaza ? html`<${QI.PlazaBar} />` : html`<div className="flex gap-1.5 sm:gap-2 flex-wrap">${[['xp', 'Level', QI.levelOf(st.xp)], ...(teacher || st.me ? [['ok', 'Right answers', Math.floor(st.xp / 10)]] : []), ['isle', 'Size', QI.sizeOf(st.xp).name]].concat(teacher ? [['target', 'Accuracy', Math.round(st.acc * 100) + '%']] : []).map(([ic, l, v]) => html`<span key=${l} title=${l} className="h-8 sm:h-11 px-2 sm:px-3 rounded-xl bg-white border-[3px] border-ink flex items-center gap-1.5 sm:gap-2 text-sm font-bold text-slate-600"><${QI.Pic} n=${ic} size=${24} /><span className="hidden sm:inline">${l}</span> <b className="font-display text-ink text-sm sm:text-base">${v}</b></span>`)}</div>`}
          ${!st.me && !plaza && html`<div className="relative"><${QI.Btn} kind="yellow" size="sm" icon="Hand" onClick=${cheer}>High five</${QI.Btn}>${cheers.map((id, k) => html`<span key=${id} className="absolute left-1/2 -top-2 font-display font-bold text-[#C43D3D] float-up pointer-events-none" style=${{ marginLeft: (k % 3 - 1) * 14 + 'px' }}><${QI.Icon} n="Star" size=${20} /></span>`)}</div>`}
        </div>`}
    </div>`;
  };

  /* ---------- class cards, the sidebar list and the class picker (both sides use these) ---------- */
  QI.ClassCard = function ClassCard({ c, onOpen, foot }) {
    const { S } = QI.useApp();
    const n = c.roster.length + (S.auth && S.auth.role === 'student' && !c.roster.some(r => r.n.toLowerCase() === S.me.name.toLowerCase()) ? 1 : 0);
    const thumb = useMemo(() => A.archipelago(c.roster.slice(0, 8), c).svg, [c.id, c.theme, c.built.length, c.roster.length]);
    const live = S.auth.role === 'student' && QI.classRoom(S, c.id);
    return html`<button type="button" onClick=${onOpen} className="card overflow-hidden text-left lift focus-ring group flex flex-col" aria-label=${'Open ' + c.name}>
      <div className="p-4 text-white flex items-center gap-3" style=${{ background: c.color }}><span className="w-11 h-11 shrink-0 grid place-items-center"><${QI.Pic} n=${c.icon} size=${36} /></span><span className="min-w-0"><span className="block font-display font-bold text-xl leading-tight truncate">${c.name}</span><span className="block font-bold text-sm truncate">${c.teacher}</span></span></div>
      <div className="h-36 relative overflow-hidden w-full" style=${{ background: A.THEMES[c.theme || 'tropical'].sea[1] }}>${live && html`<span className="absolute z-10 right-3 top-3 px-3 py-1 rounded-lg bg-sun text-ink font-display font-bold">Game on now</span>`}<${QI.Svg} svg=${thumb} className="absolute inset-0 w-full h-full scale-[1.3] group-hover:scale-[1.42] transition-transform duration-300" /></div>
      <div className="px-4 py-3 w-full flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-bold"><span className="text-slate-600">${n} ${n === 1 ? 'student' : 'students'}</span>${foot}</div>
    </button>`;
  };
  QI.joinWord = S => QI.myClasses(S).length ? 'Join another class' : 'Join a class';
  QI.SideClasses = function SideClasses({ list, active, onOpen, onAdd, addLabel }) {
    return html`<section className="px-3" aria-label="Classes"><h2 className="px-4 mb-1 font-display font-bold text-white/90 text-sm">Classes</h2>
      <div className="grid gap-1">${list.map(c => html`<button key=${c.id} type="button" onClick=${() => onOpen(c.id)} aria-current=${active === c.id ? 'page' : undefined} className=${cx('side-item !text-base', active === c.id && 'side-on')}><span className="w-7 h-7 shrink-0 rounded-lg grid place-items-center text-white border-2 border-white" style=${{ background: c.color }}><${QI.Pic} n=${c.icon} size=${20} /></span><span className="truncate">${c.name}</span></button>`)}
      ${onAdd && html`<button type="button" onClick=${onAdd} className="side-item !text-base"><span className="w-7 h-7 shrink-0 rounded-lg grid place-items-center border-2 border-white/70"><${QI.Icon} n="Plus" size=${15} /></span>${addLabel}</button>`}</div></section>`;
  };
  QI.ClassPicker = function ClassPicker({ label = 'Pick a class', join }) {
    const { S, up, sfx } = QI.useApp();
    const list = QI.myClasses(S);
    if (join ? !list.length : list.length < 2) return null;
    return html`<div className="flex gap-2 overflow-x-auto no-bar mb-5 py-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap" role="group" aria-label=${label}>${list.map(c => { const on = c.id === S.cls.id; return html`<button key=${c.id} type="button" aria-pressed=${on} onClick=${() => { if (on) return; sfx('pop'); up(s => QI.setClass(s, c.id)); }} className=${cx('chip !h-11 !text-lg', on && 'chip-on')}><span><${QI.Icon} n=${c.icon} size=${18} /></span>${c.name}</button>`; })}${join && html`<button type="button" onClick=${() => { sfx('click'); QI._joinClass(); }} aria-label=${QI.joinWord(S)} className="chip !h-11 !text-lg !border-dashed max-sm:order-first"><${QI.Icon} n="Plus" size=${18} /><span className="sm:hidden">Join class</span><span className="max-sm:hidden">${QI.joinWord(S)}</span></button>`}</div>`;
  };

  /* ---------- joining a class with its code ---------- */
  function JoinClassForm({ onDone, start }) {
    const { S, up, go, sfx, toast } = QI.useApp();
    const [code, setCode] = useState(start || ''), [err, setErr] = useState(''), [found, setFound] = useState(null), [busy, setBusy] = useState(false);
    const mine = QI.myClasses(S), box = useRef(null), sent = useRef(false);
    useEffect(() => { if (!S.on) QI.Cloud.ready(); const el = box.current; if (start && !sent.current) { sent.current = true; join(); } else if (el) setTimeout(() => el.focus(), 60); }, []);
    const yes = async () => { if (busy) return; setBusy(true); const r = await QI.Cloud.findClass(found.code, true); setBusy(false); if (r.err) { sfx('bad'); setFound(null); setErr(r.err); return; } sfx('win'); toast(`You joined ${r.c.name}!`, 'good'); go('class'); onDone && onDone(); };
    const join = async e => {
      if (e) e.preventDefault(); if (busy) return;
      const c = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      // six numbers is a Game ID, so take them to that game instead of saying no
      if (/^\d{6}$/.test(c)) { onDone && onDone(); go('play'); setTimeout(() => QI._enterGame && QI._enterGame(c), 150); return; }
      if (c.length !== 6) { sfx('bad'); setErr('Class codes have 4 letters and 2 numbers, like ISLE42.'); return; }
      if (S.on) { setErr(''); setBusy(true); const r = await QI.Cloud.findClass(c); setBusy(false); if (r.err) { sfx('bad'); setErr(r.err); } else { sfx('pop'); setFound({ ...r.c, code: c }); } return; }
      const k = QI.allClasses(S).find(x => x.code === c);
      if (!k) { sfx('bad'); setErr(QI.Cloud.known() ? 'To join your teacher\u2019s class, log in or make an account first. The menu under your name has Log out, and then you can sign up.' : 'No class in this browser has that code. Class codes don\u2019t work between devices yet. Ask your teacher for a Game ID instead.'); return; }
      if (QI.inClass(S, k.id)) { sfx('bad'); setErr(`You\u2019re already in ${k.name}.`); return; }
      sfx('win'); up(s => { s.me.classes = (s.me.classes || []).concat(k.id); QI.setClass(s, k.id); }); toast(`You joined ${k.name}!`, 'good'); go('class'); onDone && onDone();
    };
    const tip = S.on ? [] : QI.allClasses(S).filter(c => !QI.inClass(S, c.id)).slice(-3);
    if (found) return html`<div className="grid gap-4 text-center justify-items-center"><span className="w-24 h-24 rounded-[1.6rem] border-4 border-ink grid place-items-center" style=${{ background: /^#[0-9a-f]{6}$/i.test(found.color) ? found.color : '#18808A' }}><${QI.Pic} n=${found.icon} size=${64} /></span><div><p className="font-display font-bold text-3xl text-ink leading-tight">${found.name}</p><p className="text-xl text-slate-600">${found.teacher}</p></div>
      <p className="text-ink max-w-sm">Is this your class? Your teacher will see your username and how you do in games and homework, and can give you a new password if you forget yours. Classmates see your first name, your character and your island.</p>
      <div className="flex flex-wrap justify-center gap-3"><${QI.Btn} kind="yellow" size="lg" onClick=${yes}>${busy ? 'Joining\u2026' : 'Yes, join'}</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => { setFound(null); setCode(''); }}>No</${QI.Btn}></div></div>`;
    return html`<form onSubmit=${join} className="grid gap-4">
      <p className="text-slate-600 font-semibold">${mine.length ? `You can be in more than one class. Your island comes with you, and you stay in ${mine.length === 1 ? mine[0].name : 'your other classes'}.` : 'Every class has its own group of islands, and yours goes on it.'} Type the class code from your teacher.</p>
      <div className="flex gap-2"><label className="sr-only" htmlFor="ccode">Class code</label><input id="ccode" ref=${box} value=${code} maxLength="8" autoComplete="off" autoCapitalize="characters" onInput=${e => { setCode(e.target.value); setErr(''); }} placeholder="Class code" aria-invalid=${!!err} className="w-0 flex-1 h-14 px-4 rounded-xl bg-white border-2 border-slate-300 font-display font-bold text-2xl tracking-[0.15em] uppercase text-ink placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-500 outline-none focus:border-brand" /><${QI.Btn} kind="purple" size="lg" type="submit">${busy ? 'Looking' : 'Join'}</${QI.Btn}></div>
      ${err && html`<p role="alert" className="text-[#C43D3D] font-bold flex items-center gap-2"><${QI.Icon} n="Info" size=${18} />${err}</p>`}
      ${tip.length > 0 && html`<p className="text-sm text-slate-600">Trying the demo? ${tip.map((c, i) => html`<span key=${c.id}>${i ? ', ' : ''}<button type="button" className="font-bold text-brand underline underline-offset-2 focus-ring rounded" onClick=${() => { setCode(c.code); setErr(''); }}>${c.code}</button> is ${c.name}</span>`)}.</p>`}
    </form>`;
  }
  QI.JoinClassModal = function JoinClassModal({ open, onClose }) {
    const { S } = QI.useApp();
    return html`<${QI.Modal} open=${!!open} onClose=${onClose} title=${QI.joinWord(S)}><${JoinClassForm} onDone=${onClose} start=${typeof open === 'string' ? open : ''} /></${QI.Modal}>`;
  };

  /* ---------- student side: one class ---------- */
  QI.StudentClass = function StudentClass() {
    const { S, up, go, sfx, toast } = QI.useApp();
    const openRef = useRef(null);
    const [leave, setLeave] = useState(false);
    const c = S.cls, list = QI.classList(S);
    if (!QI.inClass(S, c.id)) return html`<${QI.StudentShell}><div className="max-w-xl mx-auto card p-6 sm:p-8 grid gap-4"><h1 className="font-display font-bold text-3xl text-ink">Join a class</h1><${JoinClassForm} /></div></${QI.StudentShell}>`;
    const mineIdx = list.findIndex(s => s.me);
    const visit = i => { window.scrollTo({ top: 0, behavior: 'smooth' }); openRef.current && openRef.current(i); };
    const quit = () => { sfx('pop'); setLeave(false); up(s => { s.me.classes = s.me.classes.filter(x => x !== c.id); QI.homeClass(s); }); toast(`You left ${c.name}.`); go('play'); };
    return html`<${QI.StudentShell}>
      <${QI.ClassPicker} join />
      <div key=${c.id} className="page-in">
      <${QI.GameOn} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr] items-start">
        <div className="grid gap-7 min-w-0"><div className="card overflow-hidden max-sm:-mx-4 max-sm:!rounded-none max-sm:!border-x-0"><div className="text-white px-4 sm:px-5 py-3.5 flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b-[3px] border-ink" style=${{ background: c.color }}><${QI.Pic} n=${c.icon} size=${50} /><div className="flex-1 min-w-[170px]"><h1 className="ink-text letter text-[34px] sm:text-[46px] leading-none">${c.name}</h1><p className="text-lg leading-tight mt-1.5">${c.teacher}, ${list.length} ${list.length === 1 ? 'student' : 'students'}</p></div><div className="flex gap-2"><${QI.Btn} kind="yellow" icon="TreePalm" onClick=${() => openRef.current && openRef.current(mineIdx)}>My island</${QI.Btn}><${QI.Btn} kind="white" icon="LogOut" className="!px-3.5" label=${'Leave ' + c.name} onClick=${() => setLeave(true)} /></div></div><div className="map-square"><${QI.IslandWorld} list=${list} cls=${c} openRef=${openRef} /></div><p className="text-slate-600 px-4 py-3">Tap an island to visit it. The plaza in the middle is for everyone.</p></div>
          <div className="hidden xl:grid gap-7"><${QI.Progress} list=${list} onVisit=${visit} /><div className="grid grid-cols-2 gap-5 items-start"><${QI.Landmarks} /><${QI.ClassBuild} /></div></div></div>
        <div className="grid gap-5">
          <${QI.MyHomework} />
          <${QI.WeekNote} c=${c} /><${QI.TripCard} />
          <${QI.ClassGoal} />
          <${QI.MyGrowth} />
          <div className="xl:hidden grid gap-5"><${QI.Landmarks} /><${QI.ClassBuild} /></div>
          <${QI.ClassBoard} list=${list} />
          <div className="xl:hidden"><${QI.Progress} list=${list} onVisit=${visit} /></div>
        </div>
      </div>
      </div>
      <${QI.Modal} open=${leave} onClose=${() => setLeave(false)} title=${'Leave ' + c.name + '?'} footer=${html`<${QI.Btn} kind="white" onClick=${() => setLeave(false)}>Stay</${QI.Btn}><${QI.Btn} kind="coral" onClick=${quit}>Leave class</${QI.Btn}>`}><p className="text-slate-600 font-semibold">It comes off your To do page. Your island and characters stay with you, and you can join again with the class code.</p></${QI.Modal}>
    </${QI.StudentShell}>`;
  };

  /* Daily spin wheel. One spin a day, prizes from 10 to 100 coins. */
  const PRIZES = [20, 10, 50, 15, 100, 25, 30, 15];
  const WCOL = ['#18808A', '#FFD65C', '#2A74B0', '#F0805C', '#2F8A4B', '#FFD65C', '#18808A', '#F0805C'];
  function wheelSvg() {
    const n = PRIZES.length, r = 100; let s = '';
    PRIZES.forEach((p, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const x0 = 110 + r * Math.cos(a0), y0 = 110 + r * Math.sin(a0), x1 = 110 + r * Math.cos(a1), y1 = 110 + r * Math.sin(a1);
      s += `<path d="M110 110 L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${WCOL[i]}" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"/>`;
      const am = (a0 + a1) / 2, tx = 110 + 64 * Math.cos(am), ty = 110 + 64 * Math.sin(am), deg = am * 180 / Math.PI + 90;
      s += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-family="Londrina Solid, sans-serif" font-weight="900" font-size="${p >= 100 ? 28 : 31}" fill="${i % 2 ? '#2B2A3A' : '#fff'}">${p}</text>`;
    });
    return `<svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="107" fill="#C98B4E" stroke="#6B3F1A" stroke-width="5"/>${s}<circle cx="110" cy="110" r="97" fill="none" stroke="#6B3F1A" stroke-width="4"/><circle cx="110" cy="110" r="17" fill="#C98B4E" stroke="#6B3F1A" stroke-width="4"/><circle cx="106" cy="106" r="5" fill="#E2B27C"/></svg>`;
  }
  QI.DailyWheel = function DailyWheel({ open, onClose }) {
    const { S, up, sfx } = QI.useApp();
    const [rot, setRot] = useState(0);
    const [state, setState] = useState('ready');
    const [prize, setPrize] = useState(null);
    const svg = useMemo(wheelSvg, []);
    const can = S.me.daily !== QI.today();
    useEffect(() => { if (open) { setState(can ? 'ready' : 'done'); setPrize(null); } }, [open]);
    const spin = () => {
      if (state !== 'ready' || !can) return;
      const n = PRIZES.length, i = Math.floor(Math.random() * n), seg = 360 / n;
      const target = 360 * 6 + (360 - (i * seg + seg / 2)) + (Math.random() * seg * 0.5 - seg * 0.25);
      setState('spin'); setRot(r => r - (r % 360) + target);
      const dur = QI.calm ? 0 : 4200; let t = 0, gap = 50;
      const tick = () => { if (t > dur - 200) return; sfx('tick'); t += gap; gap = Math.min(380, gap * 1.07); setTimeout(tick, gap); }; if (dur) tick();
      setTimeout(() => { const p = PRIZES[i]; setPrize(p); setState('won'); sfx(p >= 50 ? 'fanfare' : 'win'); up(s => { s.me.tokens += p; s.me.daily = QI.today(); }); }, dur + 150);
    };
    return html`<${QI.Modal} open=${open} onClose=${() => state !== 'spin' && onClose()} title="Daily spin">
      <div className="grid justify-items-center gap-5 py-2">
        <div className="relative w-[min(300px,72vw)] aspect-square">
          <div className="absolute left-1/2 -top-3 -translate-x-1/2 z-10 w-0 h-0 border-x-[14px] border-x-transparent border-t-[26px] border-t-coral drop-shadow"></div>
          <div className="w-full h-full" style=${{ transform: `rotate(${rot}deg)`, transition: state === 'spin' ? 'transform 4.2s cubic-bezier(.12,.8,.12,1)' : 'none' }}><${QI.Svg} svg=${svg} className="w-full h-full" /></div>
          ${state === 'won' && html`<div className="absolute inset-0 grid place-items-center pointer-events-none"><div className="reveal-pop px-5 py-3 rounded-3xl bg-white shadow-lift text-center"><div className="font-display font-bold text-4xl text-ink flex items-center gap-2"><span className="text-[#E5A800]"><${QI.Icon} n="Coins" size=${34} /></span>+${prize}</div><div className="text-sm font-bold text-slate-600">coins</div></div></div>`}
        </div>
        ${state === 'won' && prize >= 50 && html`<${QI.Confetti} />`}
        ${state === 'ready' && html`<${QI.Btn} kind="yellow" size="xl" icon="Sparkles" onClick=${spin} className="pulse-big">Spin!</${QI.Btn}>`}
        ${state === 'spin' && html`<p className="font-display font-bold text-xl text-ink dots">Spinning</p>`}
        ${state === 'won' && html`<${QI.Btn} kind="purple" size="lg" onClick=${onClose}>Collect</${QI.Btn}>`}
        ${state === 'done' && html`<p className="font-bold text-slate-600 text-center">You already spun today. Come back tomorrow for another spin!</p>`}
      </div>
    </${QI.Modal}>`;
  };
})();
