/* Tropiquiz prototype: the student side. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx, fmt, levelOf } = QI;
  const TABS = [['play', 'Home', 'Home', 'Home'], ['todo', 'To do', 'ListTodo', 'To do'], ['island', 'My Island', 'TreePalm', 'Island'], ['map', 'World map', 'globe', 'World'], ['practice', 'Practice', 'Gamepad2', 'Practice'], ['garden', 'My garden', 'Leaf', 'Garden'], ['characters', 'Collection', 'Package', 'Collection'], ['market', 'Market', 'Store', 'Market'], ['profile', 'Profile', 'User', 'Profile']];

  function StudentMenu() {
    const { S, up, go, toast } = QI.useApp();
    const [open, setOpen] = useState(false);
    const [prefs, setPrefs] = useState(false), [files, setFiles] = useState(false), [acc, setAcc] = useState(false);
    return html`<div className="relative">
      <${QI.TopChip} onClick=${() => setOpen(o => !o)} expanded=${open} label=${'Your account: ' + S.me.name}><${QI.Critter} id=${S.me.critter} className="w-10 h-10 -my-1" /><span className="hidden sm:block max-w-[140px] truncate">${S.me.name}</span><${QI.Icon} n="ChevronDown" size=${18} /></${QI.TopChip}>
      ${open && html`<div className="absolute right-0 mt-2 w-60 card p-2 z-40 pop-in" onMouseLeave=${() => setOpen(false)}>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); go('profile'); }}><${QI.Icon} n="User" size=${18} />Profile</button>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); QI._joinClass(); }}><${QI.Icon} n="Plus" size=${18} />${QI.joinWord(S)}</button>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); setPrefs(true); }}><${QI.Icon} n="Settings" size=${18} />Settings</button>
        ${!S.auth.guest && html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); setFiles(true); }}><${QI.Icon} n="Download" size=${18} />Your saved work</button>`}
        ${S.auth.acct && !S.auth.guest && html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); setAcc(true); }}><${QI.Icon} n="KeyRound" size=${18} />Account</button>`}
        <a href="#help" className="menu-item" onClick=${() => setOpen(false)}><${QI.Icon} n="CircleHelp" size=${18} />Help</a>
        ${S.auth.look ? html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); up(s => { delete s.auth.look; s.auth.role = 'teacher'; Object.assign(s, { classes: [], roster: [], assign: [], subs: [] }); s.cls = { id: null }; QI.setClass(s, 'none'); Object.assign(s.on.base, { cls: {}, hw: {}, subs: {} }); s.on.since = 0; s.on.hash = ''; }); go('classes'); setTimeout(() => QI.Cloud.sync({ after: 1, force: 1 }), 60); }}><${QI.Icon} n="GraduationCap" size=${18} />Back to teacher view</button>` : !S.on && html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); up(s => { s.auth = { role: 'teacher', user: 'Ms. Rivera', acct: s.auth.acct, demo: true }; QI.homeClass(s); }); go('classes'); toast('Now looking at the teacher side.'); }}><${QI.Icon} n="GraduationCap" size=${18} />Switch to teacher view</button>`}
        <${QI.SavedLine} /><button type="button" className="menu-item !text-[#C43D3D]" onClick=${() => { setOpen(false); QI.logOut(up); }}><${QI.Icon} n="LogOut" size=${18} />Log out</button>
      </div>`}
      <${QI.SettingsModal} open=${prefs} onClose=${() => setPrefs(false)} />
      ${acc && S.auth && html`<${QI.AccountModal} onClose=${() => setAcc(false)} />`}${files && html`<${QI.DataModal} onClose=${() => setFiles(false)} />`}
    </div>`;
  }

  QI.StudentShell = function StudentShell({ children, bleed }) {
    const { S, up, go } = QI.useApp();
    const [join, setJoin] = useState(false);
    QI._joinClass = c => setJoin(typeof c === 'string' ? c : true);
    const lvl = levelOf(S.me.xp), into = S.me.xp % 100, mine = QI.myClasses(S), spin = S.me.daily !== QI.today(), due = QI.workDue(S).length + (QI.chestReady(S.me) ? 1 : 0);
    // coins earned since this bar was last on screen fly in, so a finished game pays out where you can see it
    const chip = useRef(null), who = (S.auth && S.auth.acct || '') + S.me.name;
    useEffect(() => { const b = QI._purse; QI._purse = { who, n: S.me.tokens }; if (b && b.who === who && S.me.tokens > b.n) QI.flyCoins(chip.current, S.me.tokens - b.n); }, [S.me.tokens]);
    const openClass = id => { up(s => QI.setClass(s, id)); go('class'); };
    const play = () => { go('play'); setTimeout(() => { const el = document.getElementById('gid'); if (el) el.focus(); }, 60); };
    return html`<div className="min-h-full pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-64"><${QI.Ground} route=${S.route} />
      <aside aria-label="Menu" className="side hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col"><div className="flex-1 min-h-0 flex flex-col gap-5 py-6 overflow-y-auto no-bar">
        <button type="button" onClick=${() => go('play')} className="mx-5 w-fit focus-ring rounded-xl" aria-label="Tropiquiz home"><${QI.Logo} light /></button>
        <div className="px-4"><${QI.Btn} kind="yellow" size="lg" icon="Play" className="w-full" onClick=${play}>Play</${QI.Btn}></div>
        <nav className="grid gap-1 px-3" aria-label="Student">${TABS.map(([r, n, ic]) => html`<button key=${r} type="button" onClick=${() => go(r)} aria-current=${S.route === r ? 'page' : undefined} className=${cx('side-item', S.route === r && 'side-on')}><${QI.Pic} n=${ic} size=${28} />${n}${r === 'todo' && due > 0 && html`<span className="ml-auto min-w-[28px] h-7 px-1.5 rounded-full bg-sun border-2 border-ink text-ink text-lg leading-none grid place-items-center tabular-nums" title=${due + ' to do'}>${due}</span>`}${r === 'market' && spin && html`<span className="ml-auto w-2.5 h-2.5 rounded-full bg-sun" title="Daily spin is ready"></span>`}</button>`)}</nav>
        <${QI.SideClasses} list=${mine} active=${S.route === 'class' ? S.cls.id : null} onOpen=${openClass} /></div>
        <div className="shrink-0 px-4 pt-3 pb-4 border-t-[3px] border-ink"><${QI.Btn} kind="white" icon="Plus" className="w-full" onClick=${() => setJoin(true)}>${QI.joinWord(S)}</${QI.Btn}></div>
      </aside>
      <header className=${'bar bar-wave sticky top-0 z-30'}>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-[68px] flex items-center gap-2 sm:gap-3">
          <button type="button" onClick=${() => go('play')} className="lg:hidden focus-ring rounded-xl" aria-label="Tropiquiz home"><${QI.Svg} svg=${A.hand.mark()} className="w-11 h-11" /></button>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <${QI.Bell} />
            <${QI.TopChip} className="lv-chip" onClick=${() => go('profile')} label=${`Lv ${lvl}, ${into} of 100 XP. Open your profile`} title=${`${into} of 100 XP to level ${lvl + 1}`}><span>Lv ${lvl}</span><span className="hidden sm:block w-16 h-3.5 rounded-full bg-[#0F5F69] border-2 border-[#2B2A3A] overflow-hidden"><span className="block h-full bg-sun transition-[width] duration-500" style=${{ width: into + '%' }}></span></span></${QI.TopChip}>
            <span ref=${chip} className="inline-flex"><${QI.TopChip} onClick=${() => go('market')} label=${`${S.me.tokens} coins. Open the Market`} title="Coins. Spend them in the Market."><${QI.Pic} n="coin" size=${26} /><span key=${S.me.tokens} className="bump">${fmt(S.me.tokens)}</span></${QI.TopChip}></span>
            <${StudentMenu} />
          </div>
        </div>
      </header>
      <main key=${S.route} className=${bleed ? 'page-in' : 'max-w-[1240px] mx-auto px-4 sm:px-8 pt-10 pb-10 page-in'}>${children}</main>
      <nav className="side lg:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-6 px-1 pb-[env(safe-area-inset-bottom)] !shadow-none" aria-label="Student">${TABS.filter(x => !['profile', 'garden', 'island'].includes(x[0])).map(([r, n, ic, sh]) => { const on = S.route === r || (r === 'todo' && S.route === 'class') || (r === 'play' && S.route === 'island') || (r === 'practice' && S.route === 'garden'); return html`<button key=${r} type="button" onClick=${() => go(r)} aria-current=${S.route === r ? 'page' : undefined} aria-label=${n} className=${cx('relative h-16 my-1 flex flex-col items-center justify-center gap-0.5 font-bold text-[13px] leading-none rounded-xl focus-ring transition-colors active:scale-95', on ? 'bg-sun text-ink' : 'text-white')}><${QI.Pic} n=${ic} size=${28} /><span className=${sh.length > 8 ? 'text-[11.5px]' : ''}>${sh}</span>${r === 'market' && spin && html`<span className="absolute top-2 right-[28%] w-2.5 h-2.5 rounded-full bg-sun"></span>`}${r === 'todo' && due > 0 && html`<span className="absolute top-0.5 right-[16%] min-w-[22px] h-[22px] px-1 rounded-full bg-sun border-2 border-ink text-ink text-[14px] leading-none grid place-items-center tabular-nums">${due}</span>`}</button>`; })}</nav>
      <${QI.JoinClassModal} open=${join} onClose=${() => setJoin(false)} />
      <${QI.Celebrate} /><${QI.PetMoment} /><${QI.Welcome} />
    </div>`;
  };

  /* ---------- practice: play any set on your own ---------- */
  QI.Practice = function Practice() {
    const { S, go, up } = QI.useApp(), band = S.ctx.band || 'any';
    const [q, setQ] = useState(''), [sub, setSub] = useState('All');
    const all = S.sets.concat(S.discover).filter((s, i, l) => s.questions.length && (s.hw || !l.some(o => o.hw && o.title === s.title))), subs = ['All'].concat([...new Set(all.map(s => s.subject))]);
    const list = all.filter(s => (sub === 'All' || s.subject === sub) && D.inBand(s, band) && s.title.toLowerCase().includes(q.trim().toLowerCase()));
    return html`<${QI.StudentShell}>
      <${QI.PlaceTop} place="practice" title="Practice" /><div className="flex flex-wrap items-end justify-between gap-4 mb-5"><div><p className="text-xl">Pick a set, then a game. You earn coins and XP here too.</p></div>
        <label className="relative w-full sm:w-72"><span className="sr-only">Search sets</span><${QI.Icon} n="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4C5566]" /><input type="search" value=${q} onInput=${e => setQ(e.target.value)} placeholder="Search sets" className="w-full h-12 pl-12 pr-4 rounded-xl bg-white border-2 border-slate-200 font-semibold outline-none focus:border-brand" /></label></div>
      <${QI.QuickPicks} /><${QI.FixCard} />
      <div className="flex gap-2 overflow-x-auto no-bar mb-2.5 -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Grades">${D.BANDS.map(([id, n]) => html`<button key=${id} type="button" aria-pressed=${band === id} onClick=${() => up(s => { s.ctx.band = id; })} className=${cx('chip', band === id && 'chip-on')}>${n}</button>`)}</div>
      <div className="flex gap-2 overflow-x-auto no-bar mb-5 -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Subjects">${subs.map(x => html`<button key=${x} type="button" aria-pressed=${sub === x} onClick=${() => setSub(x)} className=${cx('chip', sub === x && 'chip-on')}>${x}</button>`)}</div>
      ${list.length ? html`<div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">${list.map(s => html`<button key=${s.id} type="button" onClick=${() => go('soloSelect', { soloSetId: s.id, soloHw: null })} className="card overflow-hidden text-left lift flex flex-col justify-start focus-ring">
        <div className="w-full aspect-[320/170] border-b-[3px] border-ink"><${QI.Cover} set=${s} /></div>
        <div className="p-3 sm:p-4"><div className="font-display font-bold text-ink leading-snug line-clamp-2">${s.title}</div><div className="text-sm text-slate-600 font-semibold mt-1">${D.gradeText(s) ? D.gradeText(s) + ', ' : ''}${s.questions.length} questions</div></div></button>`)}</div>` : html`<${QI.Empty} title="No sets match">Try another word, subject or grade.</${QI.Empty}>`}
    </${QI.StudentShell}>`;
  };

  /* ---------- profile: your character, level, stats and trophies ---------- */
  QI.Profile = function Profile() {
    const [allB, setAllB] = useState(false);
    const { S, go } = QI.useApp();
    const me = S.me, lvl = levelOf(me.xp), into = me.xp % 100, st = QI.achStats(me), got = QI.earned(me);
    const rows = [['Target', 'Right answers', me.stats.right, '#178A4C'], ['Gamepad2', 'Games played', me.stats.games, '#18808A'], ['Trophy', 'Games won', me.stats.wins, '#C98A00'], ['Flame', 'Best streak', me.stats.best, '#D9542B'], ['RefreshCw', 'Mistakes fixed', me.stats.fixed || 0, '#18808A'], ['CalendarDays', 'Days in a row', QI.streak(me), '#18808A'], ['Smile', 'Visitors helped', me.visits || 0, '#18808A'], ['Package', 'Characters', `${QI.unique(me)} of ${Object.keys(D.CRITTERS).length}`, '#2A74B0'], ['Gift', 'Packs opened', me.stats.packs, '#18808A']];
    return html`<${QI.StudentShell}>
      <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)] items-start">
        <section className="card overflow-hidden text-center">
          <div className="h-36 overflow-hidden relative border-b-[3px] border-ink"><${QI.Svg} svg=${QI.myScene(me, { name: null, critters: [] }).svg} className="absolute inset-x-0 -top-10 w-full aspect-[400/270]" /></div>
          <div className="px-6 pb-6 -mt-20 relative z-10">
            <button type="button" onClick=${() => go('characters')} className="w-40 h-40 mx-auto rounded-3xl bg-white border-2 border-slate-200 p-3 block focus-ring lift" aria-label="Change your character"><${QI.Critter} id=${me.critter} className="w-full h-full" /></button>
            <h1 className="font-display font-bold text-3xl text-ink mt-3 break-words">${me.name}</h1>
            <div className="mt-4 text-left"><div className="flex items-baseline justify-between"><span className="font-display font-bold text-xl text-ink">Level ${lvl}</span><span className="font-bold text-slate-600 text-sm">${into} of 100 XP</span></div><div className="mt-1.5"><${QI.Bar} pct=${into} color="#18808A" h="h-5" label="XP to the next level" /></div>
              <p className="text-sm text-slate-600 font-semibold mt-2">Every right answer is 10 XP. Right answers also make your island bigger.</p></div>
            <div className="grid gap-2 mt-5"><${QI.Btn} kind="purple" icon="Package" onClick=${() => go('characters')}>Change character</${QI.Btn}><${QI.Btn} kind="white" icon="TreePalm" onClick=${() => go('island')}>My Island</${QI.Btn}></div>
          </div>
        </section>
        <div className="grid gap-8">
          <section><h2 className="font-display font-bold text-2xl text-ink mb-3">Stats</h2>
            <dl className="card grid grid-cols-2 sm:grid-cols-3 gap-px bg-slate-200 overflow-hidden">${rows.map(([ic, l, v, c]) => html`<div key=${l} className="bg-white p-4 sm:p-5 max-sm:last:col-span-2"><dt className="text-sm font-bold text-slate-600 flex items-center gap-2 lg:max-xl:min-h-[2.7em] leading-tight"><${QI.Pic} n=${ic} size=${26} />${l}</dt><dd className="font-display font-bold text-2xl sm:text-3xl text-ink mt-1 tabular-nums">${v}</dd></div>`)}</dl></section>
          <${QI.PastWork} />
          <section><h2 className="font-display font-bold text-2xl text-ink mb-3">Badges <span className="text-slate-600 text-lg">${got.length} of ${D.ACH.length}</span></h2><div className="card p-5 sm:p-6"><${QI.BadgeShelf} some=${allB ? 0 : 8} />${html`<div className="text-center mt-6"><${QI.Btn} kind="white" onClick=${() => setAllB(!allB)}>${allB ? 'Show fewer' : `Show all ${D.ACH.length}`}</${QI.Btn}></div>`}</div></section>
        </div>
      </div>
    </${QI.StudentShell}>`;
  };

  /* ---------- join a hosted game ---------- */
  QI.JoinFlow = function JoinFlow() {
    const { S, up, go, sfx, toast } = QI.useApp(), guest = !S.auth || !!S.auth.guest, code = S.ctx.joinCode || '';
    const step = S.ctx.joinStep || 'name', seat = QI.Net.seat(), back = seat.code === code ? seat : null;
    const [name, setName] = useState(back ? back.n : !guest ? S.me.name : '');
    // guests don't have a collection, so they pick from the common and uncommon animals
    const owned = guest ? Object.keys(D.CRITTERS).filter(k => ['common', 'uncommon'].includes(D.CRITTERS[k].rarity)) : Object.keys(S.me.owned).filter(k => S.me.owned[k] > 0);
    const [pickB, setPickB] = useState(back && owned.includes(back.b) ? back.b : owned.includes(S.me.critter) ? S.me.critter : owned[0]);
    const [why, setWhy] = useState(null), [how, setHow] = useState('');
    const unit = () => S.on && QI.Net.info && QI.inClass(S, QI.Net.info.c) ? S.on.id : undefined;
    const enter = () => { up(s => { s.ctx.joinStep = 'wait'; s.ctx.game = { setId: 'live', mode: QI.Net.mode, solo: false, live: true, code, back: guest ? 'home' : 'play' }; }); go('game'); };
    const N = QI.useNet(ev => { if (ev.t === 'go') { sfx('win'); enter(); } if (ev.t === 'no') setWhy(ev.why); if (ev.t === 'hostgone') setWhy('none'); });
    const look = async () => { setWhy(null); const w = await QI.Net.find(code); if (w) setWhy(w); else if (back) { QI.Net.hello(back.n, back.b, unit()); up(s => { s.ctx.joinStep = 'wait'; }); } else if (step === 'wait') up(s => { s.ctx.joinStep = 'name'; }); };
    useEffect(() => { if (N.role !== 'player' || N.code !== code || N.state === 'over') look(); }, []);
    const quit = () => { QI.Net.close(); try { sessionStorage.removeItem('class-island-guest'); } catch (e) { } if (guest) up(s => { s.auth = null; s.route = 'home'; }); else go('play'); };
    const next = e => { e && e.preventDefault(); const n = name.trim(); if (n.length < 2) { sfx('bad'); toast('Type a nickname with at least 2 letters.', 'bad'); return; } if (QI.Net.rude(n)) { sfx('bad'); toast('Pick a different nickname, please.', 'bad'); return; } up(s => { s.ctx.joinName = n; s.ctx.joinStep = 'critter'; }); };
    const ready = () => { sfx('join'); QI.Net.hello(S.ctx.joinName || name || QI.funName(), pickB, unit()); up(s => { if (!guest) s.me.critter = pickB; s.ctx.joinStep = 'wait'; }); };
    const nice = code ? code.slice(0, 3) + ' ' + code.slice(3) : '';
    if (why) return html`<div className="min-h-[100dvh] text-white grid place-items-center p-6"><div className="grid gap-4 justify-items-center text-center max-w-md pop-in">
      <${QI.Pic} n=${why === 'blocked' ? 'spyglass' : 'lock'} size=${96} />
      <h1 className="letter text-[44px] leading-none">${{ blocked: 'Can\u2019t reach the game', full: 'That game is full', late: 'It already started', out: 'You\u2019re out of this game' }[why] || 'This game isn\u2019t open'}</h1>
      <p className="text-xl">${QI.Net.WHY[why]}</p>
      <div className="flex flex-wrap justify-center gap-3">${why !== 'out' && html`<${QI.Btn} kind="yellow" size="lg" icon="RefreshCw" onClick=${look}>Try again</${QI.Btn}>`}<${QI.Btn} kind="white" size="lg" onClick=${quit}>Back</${QI.Btn}></div>
    </div></div>`;
    if (N.role !== 'player' || N.state === 'finding') return html`<div className="min-h-[100dvh] text-white grid place-items-center p-6"><div className="text-center grid gap-4 justify-items-center"><${QI.Pic} n="spyglass" size=${96} className="bob" /><h1 className="letter text-4xl dots">Looking for game ${nice}</h1><${QI.Btn} kind="white" onClick=${quit}>Cancel</${QI.Btn}></div></div>`;
    return html`<div className="min-h-[100dvh] hero-purple text-white grid place-items-center p-4 relative overflow-hidden">
      <button type="button" onClick=${quit} className="absolute left-4 top-4 h-11 px-4 rounded-2xl bg-white/15 hover:bg-white/25 font-bold flex items-center gap-2 focus-ring"><${QI.Icon} n="ChevronLeft" />Leave</button>
      <div className=${cx('w-full text-center grid gap-6 py-16', step === 'wait' ? 'max-w-4xl' : 'max-w-xl')}>
        <p className="text-xl text-white">Game ID ${nice}${N.info && N.info.title ? `, ${N.info.title}` : ''}</p>
        ${step === 'name' && html`<form onSubmit=${next} className="grid gap-5"><h1 className="font-display font-bold text-4xl sm:text-5xl">What's your nickname?</h1>
          <div className="flex gap-2 p-2 bg-white rounded-3xl shadow-lift"><label className="sr-only" htmlFor="nick">Nickname</label><input id="nick" autoFocus maxLength="16" autoComplete="off" value=${name} onInput=${e => setName(e.target.value)} placeholder="Nickname" className="w-0 flex-1 min-w-0 h-14 px-5 rounded-2xl bg-slate-50 font-display font-bold text-2xl text-ink outline-none focus:ring-4 focus:ring-brand/20" /><${QI.Btn} kind="yellow" size="lg" type="submit" icon="ArrowRight">Go</${QI.Btn}></div>
          <button type="button" onClick=${() => setName(QI.funName())} className="mx-auto h-11 px-4 rounded-2xl bg-white/15 hover:bg-white/25 font-bold flex items-center gap-2 focus-ring"><${QI.Icon} n="Dices" size=${18} />Give me a random name</button><p className="text-white text-lg">Use a nickname, not your full name. Everyone in the game can see it.</p></form>`}
        ${step === 'critter' && html`<div className="grid gap-5"><h1 className="font-display font-bold text-4xl">Pick your character</h1>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto p-1">${owned.map(id => html`<button key=${id} type="button" onClick=${() => { sfx('pop'); setPickB(id); }} aria-pressed=${pickB === id} className=${cx('rounded-2xl p-2 bg-white/10 hover:bg-white/20 focus-ring transition', pickB === id && '!bg-white ring-4 ring-sun')}><${QI.Critter} id=${id} className="w-full aspect-square" /><span className=${cx('block text-sm font-bold truncate', pickB === id ? 'text-ink' : '')}>${D.CRITTERS[id].n}</span></button>`)}</div>
          <${QI.Btn} kind="yellow" size="xl" icon="Check" onClick=${ready} className="mx-auto">I'm ready</${QI.Btn}></div>`}
        ${step === 'wait' && html`<div className="grid gap-5"><div className="flex items-center justify-center gap-3 sm:gap-5 text-left"><${QI.Critter} id=${(N.me && N.me.b) || pickB} className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 bob" /><div className="min-w-0"><h1 className="ink-text letter text-4xl sm:text-6xl leading-none break-words">You\u2019re in, ${(N.me && N.me.n) || name}!</h1><p className="text-xl sm:text-2xl text-white dots mt-1">${N.state === 'lost' ? 'Lost the connection. Trying again' : N.state === 'in' ? 'Waiting for your teacher' : 'Joining'}</p></div></div>
          <${QI.WaitGame} critter=${(N.me && N.me.b) || pickB} />
          ${N.info && html`<div><${QI.Btn} kind="white" icon="CircleHelp" onClick=${() => setHow('cards')}>How to play ${QI.modeOf(N.info.mode).n}</${QI.Btn}></div>`}
          ${N.info && N.state === 'in' && (how || S.ctx.asked !== code) && html`<${QI.KnowHow} key=${how} mode=${N.info.mode} live start=${how || 'ask'} last="Done" onDone=${() => { setHow(''); up(s => { s.ctx.asked = code; }); }} />`}</div>`}
      </div>
    </div>`;
  };

  /* ---------- market ---------- */
  function rollPack(p) {
    const byR = {}; p.items.forEach(([id, r]) => (byR[r] = byR[r] || []).push(id));
    const total = Object.keys(byR).reduce((a, r) => a + D.RARITY[r].w, 0); let x = Math.random() * total;
    for (const r of Object.keys(byR)) { x -= D.RARITY[r].w; if (x <= 0) return QI.pick(byR[r]); }
    return p.items[0][0];
  }
  function odds(p) { const byR = {}; p.items.forEach(([, r]) => (byR[r] = (byR[r] || 0) + 1)); const total = Object.keys(byR).reduce((a, r) => a + D.RARITY[r].w, 0); return Object.keys(byR).map(r => ({ r, pct: D.RARITY[r].w / total * 100 })); }
  /* ---------- opening a pack ----------
     The tide comes in one color at a time: gray, green, blue, purple, gold, red. Each wave lifts the pack a little higher,
     and it stops on the color of what's inside, so you know how rare it is before you see it. What you get is decided
     before the first wave. The waves never hint at something better than what's really in there. Tap to skip ahead. */
  const LADDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'gem'], TIDE = { common: '#9AA5B1', uncommon: '#4DAE57', rare: '#2A86C2', epic: '#8A63C7', legendary: '#F2B93B', gem: '#D9513F' }, WAIT = [620, 640, 720, 840, 1000, 1150];
  const CREST = 'M0 26Q30 -4 60 18T120 18T180 18T240 18T300 18T360 18T420 18T480 18T540 18T600 18T660 18T720 18T780 18T840 18T900 18T960 18T1020 18T1080 18T1140 18T1200 18T1260 18T1320 18T1380 18T1440 18V60H0Z';
  function Opening({ pack, onClose }) {
    const { S, up, sfx, toast } = QI.useApp();
    const deco = !!pack.deco, bag = deco ? 'deco' : 'owned', info = id => deco ? D.DECOR[id] : D.CRITTERS[id];
    const steps = useMemo(() => { const has = new Set(pack.items.map(i => i[1])); return LADDER.filter(r => has.has(r)); }, [pack.id]);
    const [phase, setPhase] = useState('climb'), [at, setAt] = useState(-1), [got, setGot] = useState(null), [wasNew, setWasNew] = useState(false), [turn, setTurn] = useState(0), timers = useRef([]), said = useRef([]);   // badge messages wait, so they can't give it away
    useEffect(() => { if (phase !== 'reveal') return; const t = setTimeout(() => { said.current.splice(0).forEach(a => toast(...a)); }, 1700); return () => { clearTimeout(t); }; }, [phase, turn]);
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; }, later = (f, ms) => timers.current.push(setTimeout(f, ms));
    const show = r => { clear(); setAt(steps.indexOf(r)); setPhase('burst'); sfx('burst'); later(() => { setPhase('reveal'); sfx(['legendary', 'gem'].includes(r) ? 'fanfare' : r === 'epic' ? 'win' : 'prize'); }, QI.calm ? 60 : 480); };
    const open = () => {
      if (S.me.tokens < pack.price) { sfx('bad'); toast('Not enough coins yet. Play a game to earn more!', 'bad'); return; }
      const id = rollPack(pack), r = info(id).rarity, stop = steps.indexOf(r), isNew = !(S.me[bag][id] > 0) && !(deco && S.me.island.items.some(x => x.id === id));
      clear(); setGot(id); setWasNew(isNew); setPhase('climb'); setAt(-1); setTurn(t => t + 1); sfx('open');
      up(s => QI.withTrophies(s, () => { s.me.tokens -= pack.price; s.me[bag][id] = (s.me[bag][id] || 0) + 1; s.me.stats.packs++; }, (...a) => said.current.push(a)));
      if (QI.calm) { later(() => show(r), 350); return; }
      let ms = 520; for (let i = 0; i <= stop; i++) { const k = LADDER.indexOf(steps[i]); later(() => { setAt(i); sfx('climb' + k); }, ms); ms += WAIT[k]; }
      later(() => show(r), ms + 60);
    };
    useEffect(() => { open(); return clear; }, []);
    const b = got && info(got), r = b && D.RARITY[b.rarity], color = at < 0 ? '#18808A' : TIDE[steps[at]], skip = () => { if (phase === 'climb' && b) show(b.rarity); }, wild = phase === 'reveal' && b && b.rarity === 'gem';
    useEffect(() => { const f = e => { if (phase === 'climb' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); skip(); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
    const art = html`<${QI.Svg} svg=${A.pack(pack)} className="w-full aspect-[120/152]" />`;
    return html`<div onClick=${skip} className="fixed inset-0 z-[75] grid place-items-center p-4 fade-in overflow-hidden bg-[#18808A]" role="dialog" aria-modal="true" aria-label=${'Opening the ' + pack.n}>
      ${steps.slice(0, at + 1).map((k, i) => html`<div key=${turn + k} className=${cx('absolute inset-0 pointer-events-none', !QI.calm && 'tide-in')} style=${{ zIndex: i }} aria-hidden="true"><div className="absolute inset-x-0 -top-[58px] bottom-0" style=${{ '--tc': TIDE[k] }}><svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute top-0 left-0 w-full h-[60px]"><path d=${CREST} fill=${TIDE[k]} /><path d=${CREST.replace('V60H0Z', '')} fill="none" stroke=${A.hand.dk(TIDE[k], 0.5)} strokeWidth="5" /></svg><div className="absolute inset-x-0 top-[58px] bottom-0" style=${{ background: TIDE[k] }}></div></div></div>`)}
      ${phase === 'reveal' && html`<span className=${cx('burst-rays', wild && 'rays-wild')} style=${{ '--rc': `color-mix(in srgb, ${color} 72%, #fff)`, zIndex: 8 }} aria-hidden="true"></span>`}
      ${phase !== 'reveal' && html`<div className="relative z-10 grid justify-items-center gap-6 sm:gap-8 select-none"><div className="relative w-48 sm:w-60" style=${{ transform: `translateY(${-Math.max(0, at) * 6}px) scale(${1 + Math.max(0, at) * 0.035})`, transition: 'transform .4s cubic-bezier(.2,1.6,.4,1)' }}>
          ${phase === 'climb' ? html`<div key=${turn + 'p' + at} className=${QI.calm ? '' : at < 0 ? 'pack-land' : 'pack-lift'}>${art}</div>` : html`<div className="relative"><div className="absolute inset-0 pack-top" style=${{ clipPath: 'inset(-5% -5% 76% -5%)' }}>${art}</div><div className="pack-low" style=${{ clipPath: 'inset(24% -5% -5% -5%)' }}>${art}</div></div>`}</div>
        <div className="h-16 grid place-items-center">${at >= 0 && html`<p key=${turn + 'n' + at} className="letter ink-text text-white text-5xl sm:text-6xl leading-none pop-in">${D.RARITY[steps[at]].n}</p>`}</div>
        <div className="flex items-center gap-2.5 rounded-full border-[3px] border-ink bg-white px-4 py-2.5" aria-hidden="true">${steps.map((k, i) => html`<span key=${k} className="rounded-full border-[3px] border-ink transition-all duration-300" style=${{ width: i === at ? 30 : 20, height: i === at ? 30 : 20, background: i <= at ? TIDE[k] : '#E6EDF2' }}></span>`)}</div>
        <p className=${cx('text-white text-lg font-semibold rounded-full px-4 py-1 bg-ink/80', phase !== 'climb' && 'invisible')}>Tap to skip</p></div>`}
      ${phase === 'reveal' && b && html`<div className="relative z-10 grid justify-items-center gap-4 text-center" role="status">
        ${['legendary', 'gem', 'epic'].includes(b.rarity) && html`<${QI.Confetti} n=${b.rarity === 'epic' ? 60 : 130} />`}
        <div className="relative w-[300px] sm:w-[340px] inked !border-[5px] bg-white reveal-pop"><span className="block rounded-t-[1.05rem] border-b-[4px] border-ink py-1.5 letter text-2xl leading-tight" style=${{ background: TIDE[b.rarity], color: b.rarity === 'legendary' ? '#2B2A3A' : '#fff' }}>${r.n}</span>
          ${wasNew && html`<span className="absolute -top-4 -right-4 h-10 px-3 rounded-xl border-[3px] border-ink bg-sun text-ink text-xl grid place-items-center rotate-6">New!</span>`}
          <div className="px-9 pt-2">${deco ? html`<${QI.Svg} svg=${A.itemSvg(got)} className="relative w-full aspect-square" />` : html`<${QI.Critter} id=${got} className="relative w-full aspect-square" />`}</div>
          <div className="px-4 pb-4"><h2 className="letter text-5xl leading-none text-ink">${b.n}</h2><p className="text-slate-600 text-lg leading-snug mt-1.5">${deco ? 'Place it from My Island, or give it to your class.' : wasNew ? 'Added to your characters.' : `You now have ${S.me.owned[got]}. Extra ones can be sold for ${r.sell} coins each.`}</p></div></div>
        <div className="flex gap-3 flex-wrap justify-center"><${QI.Btn} kind="yellow" size="lg" icon="Gift" disabled=${S.me.tokens < pack.price} onClick=${open}>Open another (${pack.price})</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${onClose}>Done</${QI.Btn}></div>
      </div>`}
    </div>`;
  }
  QI.Market = function Market() {
    const { S, up, sfx, toast } = QI.useApp();
    const [sel, setSel] = useState(null);
    const [opening, setOpening] = useState(null);
    const p = sel && D.PACKS.concat(D.DPACKS).find(x => x.id === sel), info = id => p.deco ? D.DECOR[id] : D.CRITTERS[id], has = (pk, id) => pk.deco ? S.me.deco[id] > 0 || S.me.island.items.some(x => x.id === id) : S.me.owned[id] > 0;
    const daily = S.me.daily !== QI.today();
    const [spin, setSpin] = useState(false);
    const packCard = pk => { const have = pk.items.filter(([id]) => has(pk, id)).length; return html`<button key=${pk.id} type="button" onClick=${() => { sfx('pop'); setSel(pk.id); }} aria-label=${`${pk.n}, ${pk.price} coins, ${have} of ${pk.items.length} found`} className="group text-left focus-ring rounded-2xl overflow-hidden border-[3px] lift" style=${{ background: `color-mix(in srgb, ${pk.color} 32%, #fff)`, borderColor: pk.dark }}>
            <div className="pt-4 px-6 pb-3"><${QI.Svg} svg=${A.pack(pk)} className="w-full aspect-[120/152] transition-transform duration-200 group-hover:rotate-[-3deg] group-hover:scale-105" /></div>
            <div className="bg-white px-3 py-2.5 flex items-center justify-between gap-2 font-display font-bold text-ink"><span className="flex items-center gap-1.5 text-lg"><span className="text-[#D99A00]"><${QI.Icon} n="Coins" size=${20} /></span>${pk.price}</span><span className="text-sm text-slate-600 tabular-nums">${have}/${pk.items.length} found</span></div>
          </button>`; };
    return html`<${QI.StudentShell}>
      <${QI.PlaceTop} place="market" title="Market" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px] xl:grid-cols-[minmax(0,1fr)_280px] items-start">
        <div className="grid gap-9 min-w-0">
          <section><h2 className="font-display font-bold text-2xl text-ink">Character packs</h2><p className="text-slate-600 font-semibold mb-3">One random character in each. Every pack has its own look.</p><div className="grid gap-4 sm:gap-5 grid-cols-2 sm:grid-cols-3">${D.PACKS.map(packCard)}</div></section>
          <section><h2 className="font-display font-bold text-2xl text-ink">Decoration packs</h2><p className="text-slate-600 font-semibold mb-3">One decoration for your island in each.</p><div className="grid gap-4 sm:gap-5 grid-cols-2 sm:grid-cols-3">${D.DPACKS.filter(k => !k.months || k.months.includes(new Date().getMonth())).map(packCard)}</div>${D.DPACKS.some(k => k.months && k.months.includes(new Date().getMonth())) && html`<p className="text-sm font-semibold text-slate-600 mt-3">The Winter Pack is here until the end of February, and comes back every December.</p>`}</section>
          <section><h2 className="font-display font-bold text-2xl text-ink">Island themes</h2><p className="text-slate-600 font-semibold mb-3">Buy one once and keep it.</p><${QI.ThemeShop} wide /></section>
        </div>
        <aside className="card p-5 text-center grid gap-3 justify-items-center">
          <h2 className="font-display font-bold text-2xl text-ink">Daily spin</h2>
          <${QI.Svg} svg=${A.miniWheel()} className="w-44 h-44" />
          <p className="text-slate-600 font-semibold">${daily ? 'One free spin a day. Win up to 100 coins.' : 'You already spun today. Come back tomorrow.'}</p>
          <${QI.Btn} kind="yellow" size="lg" className="w-full !px-2 whitespace-nowrap" disabled=${!daily} onClick=${() => setSpin(true)}>${daily ? 'Spin the wheel' : 'Spin used'}</${QI.Btn}>
        </aside>
      </div>
      <${QI.DailyWheel} open=${spin} onClose=${() => setSpin(false)} />
      <p className="text-sm text-slate-600 mt-6">You earn coins by playing games and spinning the wheel. Nobody can buy them with money.</p>
      <${QI.Modal} open=${!!p} onClose=${() => setSel(null)} title=${p ? p.n : ''} footer=${p && html`<${QI.Btn} kind="white" onClick=${() => setSel(null)}>Not now</${QI.Btn}><${QI.Btn} kind="yellow" icon="Coins" disabled=${S.me.tokens < p.price} onClick=${() => { setOpening(p.id); setSel(null); }}>${S.me.tokens < p.price ? `Need ${p.price - S.me.tokens} more` : `Open for ${p.price}`}</${QI.Btn}>`}>
        ${p && html`<div className="grid sm:grid-cols-[150px_1fr] gap-5 items-start">
          <${QI.Svg} svg=${A.pack(p)} className="w-36 mx-auto aspect-[120/152]" />
          <div><h3 className="font-display font-bold text-ink mb-2">What's inside</h3>
            <div className="grid grid-cols-4 gap-2">${p.items.map(([id, r]) => html`<div key=${id} className="rounded-xl bg-slate-50 p-1.5 text-center" style=${{ boxShadow: `inset 0 -3px 0 ${D.RARITY[r].color}` }} title=${info(id).n}>${p.deco ? html`<${QI.Svg} svg=${A.itemSvg(id)} className=${cx('w-full aspect-square', !has(p, id) && 'grayscale opacity-40')} label=${info(id).n} />` : S.me.owned[id] > 0 ? html`<${QI.Critter} id=${id} className="w-full aspect-square" label=${D.CRITTERS[id].n} />` : html`<${QI.Svg} svg=${A.silhouette(id)} className="w-full aspect-square" label="Not found yet" />`}</div>`)}</div>
            <h3 className="font-display font-bold text-ink mt-4 mb-2">Chances</h3>
            <ul className="grid gap-1">${odds(p).map(o => html`<li key=${o.r} className="flex items-center gap-2 text-sm font-bold"><span className="w-3 h-3 rounded-full" style=${{ background: D.RARITY[o.r].color }}></span><span className="flex-1 text-ink">${D.RARITY[o.r].n}</span><span className="text-slate-600 tabular-nums">${o.pct < 1 ? o.pct.toFixed(1) : Math.round(o.pct)}%</span></li>`)}</ul>
          </div></div>`}
      </${QI.Modal}>
      ${opening && ReactDOM.createPortal(html`<${Opening} pack=${D.PACKS.concat(D.DPACKS).find(x => x.id === opening)} onClose=${() => setOpening(null)} />`, document.body)}
    </${QI.StudentShell}>`;
  };

  /* ---------- collection ---------- */
  // what a character costs if you'd rather not leave it to a pack
  const SURE = { common: 60, uncommon: 100, rare: 200, epic: 450, legendary: 900, gem: 1800 };
  QI.Characters = function Characters() {
    const { S, up, sfx, toast } = QI.useApp();
    const [sel, setSel] = useState(null);
    const total = Object.keys(D.CRITTERS).length, have = QI.unique(S.me);
    const b = sel && D.CRITTERS[sel], r = b && D.RARITY[b.rarity], count = sel ? (S.me.owned[sel] || 0) : 0;
    const onIsle = sel && S.me.show.includes(sel);
    const extras = Object.values(S.me.owned).reduce((a, n) => a + Math.max(0, n - 1), 0);
    const extraValue = Object.entries(S.me.owned).reduce((a, [k, n]) => a + Math.max(0, n - 1) * (D.CRITTERS[k] ? D.RARITY[D.CRITTERS[k].rarity].sell : 0), 0);
    const getIt = () => { const p = SURE[b.rarity]; if (S.me.tokens < p) { sfx('bad'); toast(`You need ${QI.fmt(p - S.me.tokens)} more coins. Right answers earn them.`, 'bad'); return; } sfx('fanfare'); up(s => QI.withTrophies(s, () => { s.me.tokens -= p; s.me.owned[sel] = 1; }, toast)); toast(`${b.n} is yours!`, 'good'); };
    const sellExtras = () => { sfx('coin'); up(s => { Object.keys(s.me.owned).forEach(k => { if (s.me.owned[k] > 1) s.me.owned[k] = 1; }); s.me.tokens += extraValue; }); toast(`Sold ${extras} extra ${extras === 1 ? 'character' : 'characters'} for ${extraValue} coins.`, 'good'); };
    return html`<div><div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><p className="text-xl">Open packs in the Market, or tap one you want and get it for sure.</p></div>
        <div className="flex flex-wrap items-center gap-3"><div className="w-48 sm:w-64"><div className="flex justify-between text-sm font-bold text-slate-600 mb-1"><span>Collection</span><span className="tabular-nums">${Math.round(have / total * 100)}%</span></div><${QI.Bar} pct=${have / total * 100} color="#F2B632" h="h-4" label="Collection" /></div>${extras > 0 && html`<${QI.Btn} kind="yellow" icon="Coins" onClick=${sellExtras}>Sell ${extras} ${extras === 1 ? 'extra' : 'extras'} for ${extraValue}</${QI.Btn}>`}</div></div>
      <div className="grid gap-8 stagger">${D.PACKS.map(pk => { const got = pk.items.filter(([id]) => S.me.owned[id] > 0).length; return html`<section key=${pk.id} className="inked light p-3 sm:p-5" style=${{ background: `color-mix(in srgb, ${pk.color} 34%, #fff)` }}>
        <h2 className="letter text-[28px] sm:text-[34px] leading-none text-ink mb-3 flex items-center justify-between gap-3"><span>${pk.n}${pk.gear && html`<span className="block text-lg sm:text-xl font-normal mt-1">${pk.gear}</span>`}</span><span className="text-xl sm:text-2xl flex items-center gap-1.5">${got === pk.items.length ? html`<${QI.Pic} n="cup" size=${30} />All found` : `${got} of ${pk.items.length}`}</span></h2>
        <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-4 xl:grid-cols-8">${pk.items.map(([id, rr]) => { const n = S.me.owned[id] || 0, rc = D.RARITY[rr].color; return n > 0 ? html`<button key=${id} type="button" onClick=${() => { sfx('pop'); setSel(id); }} className=${cx('group card p-2 relative text-center hover:-translate-y-1 active:scale-95 transition focus-ring', S.me.critter === id && 'ring-4 ring-brand', rr === 'gem' && 'gem-ring')} style=${{ boxShadow: `inset 0 -5px 0 ${rc}` }}>
            ${n > 1 && html`<span className="absolute right-1.5 top-1.5 min-w-6 h-6 px-1.5 rounded-full bg-ink text-white text-xs font-bold grid place-items-center">x${n}</span>`}
            <span className="block qi-hop"><${QI.Critter} id=${id} className="w-full aspect-square" /></span><span className="block text-sm font-bold text-ink truncate">${D.CRITTERS[id].n}</span><span className="block text-[15px] leading-tight pb-1" style=${{ color: `color-mix(in srgb, ${D.RARITY[rr].ink} 55%, #17202C)` }}>${D.RARITY[rr].n}</span></button>`
          : html`<button key=${id} type="button" onClick=${() => { sfx('pop'); setSel(id); }} aria-label=${`A ${D.RARITY[rr].n.toLowerCase()} character you haven’t found. See how to get it`} className="rounded-2xl p-2 text-center focus-ring hover:-translate-y-1 transition" style=${{ background: `color-mix(in srgb, ${pk.color} 24%, #fff)`, '--sil': `color-mix(in srgb, ${pk.color} 58%, #6B6F86)` }}><${QI.Svg} svg=${A.silhouette(id)} className="w-full aspect-square silh" /><span className="block text-sm font-bold text-ink">???</span><span className="block text-[15px] leading-tight pb-1" style=${{ color: `color-mix(in srgb, ${D.RARITY[rr].ink} 55%, #17202C)` }}>${D.RARITY[rr].n}</span></button>`; })}</div>
      </section>`; })}</div>
      <${QI.Modal} open=${!!b} onClose=${() => setSel(null)} title=${b ? (count ? b.n : 'Not found yet') : ''}>
        ${b && !count && html`<div className="grid gap-4 justify-items-center text-center"><div className="w-52 rounded-[2rem] p-4" style=${{ background: `color-mix(in srgb, ${D.PACKS.find(x => x.id === b.pack).color} 40%, #fff)`, '--sil': `color-mix(in srgb, ${D.PACKS.find(x => x.id === b.pack).color} 58%, #6B6F86)` }}><${QI.Svg} svg=${A.silhouette(sel)} className="w-full aspect-square silh" /></div><p className="text-lg text-ink">There are two ways to get this ${r.n.toLowerCase()} character. Find it in the <b>${D.PACKS.find(x => x.id === b.pack).n}</b>, or save up and get it for sure.</p>
          <${QI.Btn} kind="yellow" size="lg" icon="Coins" onClick=${getIt}>Get it for ${QI.fmt(SURE[b.rarity])} coins</${QI.Btn}>${S.me.tokens < SURE[b.rarity] && html`<p className="text-slate-600">You have ${QI.fmt(S.me.tokens)}. ${QI.fmt(SURE[b.rarity] - S.me.tokens)} to go.</p>`}</div>`}
        ${b && count > 0 && html`<div className="grid gap-4 justify-items-center text-center">
          <div className=${cx('w-56 rounded-[2rem] p-4 bg-slate-50', b.rarity === 'gem' && 'gem-ring')} style=${{ boxShadow: `0 0 0 5px ${r.color}` }}><${QI.Critter} id=${sel} className="w-full aspect-square bounce-slow" /></div>
          <div className="flex gap-2 flex-wrap justify-center"><span className="h-8 px-3 rounded-full font-bold text-white grid place-items-center" style=${{ background: r.color }}>${r.n}</span><${QI.Pill} color="#64748B">${D.PACKS.find(x => x.id === b.pack).n}</${QI.Pill}><${QI.Pill} color="#18808A">You have ${count}</${QI.Pill}></div>
          <div className="grid sm:grid-cols-3 gap-2 w-full">
            <${QI.Btn} kind=${S.me.critter === sel ? 'white' : 'purple'} className="!px-3" disabled=${S.me.critter === sel} onClick=${() => { up(s => { s.me.critter = sel; }); toast(`${b.n} is your character now.`, 'good'); }}>${S.me.critter === sel ? 'Your character' : 'Use this one'}</${QI.Btn}>
            <${QI.Btn} kind="teal" icon="TreePalm" onClick=${() => { up(s => { if (onIsle) s.me.show = s.me.show.filter(x => x !== sel); else { s.me.show = [sel].concat(s.me.show.filter(x => x !== sel)).slice(0, 2); } }); toast(onIsle ? 'Taken off your island.' : `${b.n} is visiting your island.`); }}>${onIsle ? 'Off my island' : 'On my island'}</${QI.Btn}>
            <${QI.Btn} kind="white" icon="Coins" disabled=${count <= 1 && S.me.critter === sel} onClick=${() => { sfx('coin'); up(s => { s.me.owned[sel]--; s.me.tokens += r.sell; if (!s.me.owned[sel]) { s.me.show = s.me.show.filter(x => x !== sel); } }); toast(`Sold for ${r.sell} coins.`); if (count <= 1) setSel(null); }}>Sell for ${r.sell}</${QI.Btn}>
          </div>
          ${count <= 1 && S.me.critter === sel && html`<p className="text-sm text-slate-600">You can't sell your last one while it's your character.</p>`}
        </div>`}
      </${QI.Modal}>
    </div>`;
  };

  /* ---------- the land your island is made of (the island page itself is in app-build.js) ---------- */
  /* island themes, bought once with coins and switched for free */
  QI.ThemeShop = function ThemeShop({ wide }) {
    const { S, up, sfx, toast } = QI.useApp();
    const me = S.me;
    const open = QI.regionsOpen(S), mine = t => me.themes.includes(t.id) || (t.region && open.has(t.id)), list = D.ISLES.filter(t => !wide || t.price || t.id === 'tropical').concat(!wide && D.OLDPLACE[me.theme] ? [{ id: me.theme, n: me.theme === 'crystal' ? 'Crystal' : 'Mountain', price: 0, region: true }] : []);
    const pick = t => {
      const own = mine(t); if (me.theme === t.id) return;
      if (!own && !t.price) { sfx('pop'); toast(`Open ${D.region(t.id).n} on the world map to use this land.`); return; }
      if (!own && me.tokens < t.price) { sfx('bad'); toast(`You need ${t.price - me.tokens} more coins.`, 'bad'); return; }
      sfx(own ? 'pop' : 'fanfare'); up(s => { if (!own) { s.me.tokens -= t.price; s.me.themes.push(t.id); } s.me.theme = t.id; }); toast(own ? `${t.n} theme on.` : `Your island is ${t.n} now!`, 'good');
    };
    return html`<div className=${cx('grid gap-3', wide ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2')}>${list.map(t => { const own = mine(t), on = me.theme === t.id; return html`<button key=${t.id} type="button" aria-pressed=${on} onClick=${() => pick(t)} className=${cx('rounded-2xl overflow-hidden border-[3px] bg-white text-left focus-ring', on ? 'border-brand' : 'border-slate-200 hover:border-slate-300')}><${QI.Svg} svg=${A.miniIsland({ n: me.name, xp: Math.max(me.xp, 1100), theme: t.id, critter: me.critter, items: [] })} className="w-full aspect-[120/84]" /><span className="px-3 py-2 flex flex-wrap items-center justify-between gap-x-2 font-display font-bold text-ink">${t.n}<span className="text-sm flex items-center gap-1">${on ? html`<span className="text-brand">On</span>` : own ? html`<span className="text-leaf">Yours</span>` : t.price ? html`<span className="text-[#D99A00]"><${QI.Icon} n="Coins" size=${16} /></span>${t.price}` : html`<${QI.Pic} n="lock" size=${20} />`}</span></span></button>`; })}</div>`;
  };

})();
