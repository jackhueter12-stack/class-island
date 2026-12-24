/* Class Island prototype: the student side. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx, fmt, levelOf } = QI;
  const TABS = [['play', 'Home', 'Home', 'Home'], ['island', 'My Island', 'TreePalm', 'Island'], ['practice', 'Practice', 'Gamepad2', 'Practice'], ['blooks', 'Characters', 'Package', 'Characters'], ['market', 'Market', 'Store', 'Market'], ['profile', 'Profile', 'User', 'Profile']];

  function StudentMenu() {
    const { S, up, go, toast } = QI.useApp();
    const [open, setOpen] = useState(false);
    const [prefs, setPrefs] = useState(false), [files, setFiles] = useState(false), [acc, setAcc] = useState(false);
    return html`<div className="relative">
      <${QI.TopChip} onClick=${() => setOpen(o => !o)} expanded=${open} label=${'Your account: ' + S.me.name}><${QI.Blook} id=${S.me.blook} className="w-10 h-10 -my-1" /><span className="hidden sm:block max-w-[140px] truncate">${S.me.name}</span><${QI.Icon} n="ChevronDown" size=${18} /></${QI.TopChip}>
      ${open && html`<div className="absolute right-0 mt-2 w-60 card p-2 z-40 pop-in" onMouseLeave=${() => setOpen(false)}>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); go('profile'); }}><${QI.Icon} n="User" size=${18} />Profile</button>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); setPrefs(true); }}><${QI.Icon} n="Settings" size=${18} />Settings</button>
        ${!S.auth.guest && html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); setFiles(true); }}><${QI.Icon} n="Download" size=${18} />Your saved work</button>`}
        ${S.auth.acct && !S.auth.guest && html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); setAcc(true); }}><${QI.Icon} n="KeyRound" size=${18} />Account</button>`}
        <a href="#help" className="menu-item" onClick=${() => setOpen(false)}><${QI.Icon} n="CircleHelp" size=${18} />Help</a>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); up(s => { s.auth = { role: 'teacher', user: 'Ms. Rivera', acct: s.auth.acct, demo: true }; QI.homeClass(s); }); go('classes'); toast('Now looking at the teacher side.'); }}><${QI.Icon} n="GraduationCap" size=${18} />Switch to teacher view</button>
        <button type="button" className="menu-item !text-[#C43D3D]" onClick=${() => { setOpen(false); up(s => { s.auth = null; s.route = 'home'; }); }}><${QI.Icon} n="LogOut" size=${18} />Log out</button>
      </div>`}
      <${QI.SettingsModal} open=${prefs} onClose=${() => setPrefs(false)} />
      ${acc && S.auth && html`<${QI.AccountModal} onClose=${() => setAcc(false)} />`}${files && html`<${QI.DataModal} onClose=${() => setFiles(false)} />`}
    </div>`;
  }

  QI.StudentShell = function StudentShell({ children, bleed }) {
    const { S, up, go } = QI.useApp();
    const [join, setJoin] = useState(false);
    QI._joinClass = () => setJoin(true);
    const lvl = levelOf(S.me.xp), into = S.me.xp % 100, mine = QI.myClasses(S), spin = S.me.daily !== QI.today();
    // coins earned since this bar was last on screen fly in, so a finished game pays out where you can see it
    const chip = useRef(null), who = (S.auth && S.auth.acct || '') + S.me.name;
    useEffect(() => { const b = QI._purse; QI._purse = { who, n: S.me.tokens }; if (b && b.who === who && S.me.tokens > b.n) QI.flyCoins(chip.current, S.me.tokens - b.n); }, [S.me.tokens]);
    const openClass = id => { up(s => QI.setClass(s, id)); go('class'); };
    const play = () => { go('play'); setTimeout(() => { const el = document.getElementById('gid'); if (el) el.focus(); }, 60); };
    return html`<div className="min-h-full pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-64"><${QI.Ground} route=${S.route} />
      <aside aria-label="Menu" className="side hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col gap-5 py-6 overflow-y-auto no-bar">
        <button type="button" onClick=${() => go('play')} className="mx-5 w-fit focus-ring rounded-xl" aria-label="Class Island home"><${QI.Logo} light /></button>
        <div className="px-4"><${QI.Btn} kind="yellow" size="lg" icon="Play" className="w-full" onClick=${play}>Play</${QI.Btn}></div>
        <nav className="grid gap-1 px-3" aria-label="Student">${TABS.map(([r, n, ic]) => html`<button key=${r} type="button" onClick=${() => go(r)} aria-current=${S.route === r ? 'page' : undefined} className=${cx('side-item', S.route === r && 'side-on')}><${QI.Pic} n=${ic} size=${28} />${n}${r === 'market' && spin && html`<span className="ml-auto w-2.5 h-2.5 rounded-full bg-sun" title="Daily spin is ready"></span>`}</button>`)}</nav>
        <${QI.SideClasses} list=${mine} active=${S.route === 'class' ? S.cls.id : null} onOpen=${openClass} onAdd=${() => setJoin(true)} addLabel="Join a class" />
      </aside>
      <header className=${'bar bar-wave sticky top-0 z-30'}>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-[68px] flex items-center gap-2 sm:gap-3">
          <button type="button" onClick=${() => go('play')} className="lg:hidden focus-ring rounded-xl" aria-label="Class Island home"><${QI.Svg} svg=${A.hand.mark()} className="w-11 h-11" /></button>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <${QI.Bell} />
            <${QI.TopChip} onClick=${() => go('profile')} label=${`Lv ${lvl}, ${into} of 100 XP. Open your profile`} title=${`${into} of 100 XP to level ${lvl + 1}`}><span>Lv ${lvl}</span><span className="hidden sm:block w-16 h-3.5 rounded-full bg-[#0F5F69] border-2 border-[#2B2A3A] overflow-hidden"><span className="block h-full bg-sun transition-[width] duration-500" style=${{ width: into + '%' }}></span></span></${QI.TopChip}>
            <span ref=${chip} className="inline-flex"><${QI.TopChip} onClick=${() => go('market')} label=${`${S.me.tokens} coins. Open the Market`} title="Coins. Spend them in the Market."><${QI.Pic} n="coin" size=${26} /><span key=${S.me.tokens} className="bump">${fmt(S.me.tokens)}</span></${QI.TopChip}></span>
            <${StudentMenu} />
          </div>
        </div>
      </header>
      <main key=${S.route} className=${bleed ? 'page-in' : 'max-w-[1240px] mx-auto px-4 sm:px-8 pt-10 pb-10 page-in'}>${children}</main>
      <nav className="side lg:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-6 px-1 pb-[env(safe-area-inset-bottom)] !shadow-none" aria-label="Student">${TABS.map(([r, n, ic, sh]) => { const on = S.route === r || (r === 'play' && S.route === 'class'); return html`<button key=${r} type="button" onClick=${() => go(r)} aria-current=${S.route === r ? 'page' : undefined} aria-label=${n} className=${cx('relative h-16 my-1 flex flex-col items-center justify-center gap-0.5 font-bold text-[13px] leading-none rounded-xl focus-ring transition-colors active:scale-95', on ? 'bg-sun text-ink' : 'text-white')}><${QI.Pic} n=${ic} size=${28} /><span className=${sh.length > 8 ? 'text-[11.5px]' : ''}>${sh}</span>${r === 'market' && spin && html`<span className="absolute top-2 right-[28%] w-2.5 h-2.5 rounded-full bg-sun"></span>`}</button>`; })}</nav>
      <${QI.JoinClassModal} open=${join} onClose=${() => setJoin(false)} />
      <${QI.Celebrate} /><${QI.Welcome} />
    </div>`;
  };

  /* ---------- practice: play any set on your own ---------- */
  QI.Practice = function Practice() {
    const { S, go, up } = QI.useApp(), band = S.ctx.band || 'any';
    const [q, setQ] = useState(''), [sub, setSub] = useState('All');
    const all = S.sets.concat(S.discover).filter(s => s.questions.length), subs = ['All'].concat([...new Set(all.map(s => s.subject))]);
    const list = all.filter(s => (sub === 'All' || s.subject === sub) && D.inBand(s, band) && s.title.toLowerCase().includes(q.trim().toLowerCase()));
    return html`<${QI.StudentShell}>
      <${QI.PlaceTop} place="practice" title="Practice" /><div className="flex flex-wrap items-end justify-between gap-4 mb-5"><div><p className="text-xl">Pick a set, then a game. You earn coins and XP here too.</p></div>
        <label className="relative w-full sm:w-72"><span className="sr-only">Search sets</span><${QI.Icon} n="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4C5566]" /><input type="search" value=${q} onInput=${e => setQ(e.target.value)} placeholder="Search sets" className="w-full h-12 pl-12 pr-4 rounded-xl bg-white border-2 border-slate-200 font-semibold outline-none focus:border-brand" /></label></div>
      <${QI.FixCard} />
      <div className="flex gap-2 overflow-x-auto no-bar mb-2.5 -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Grades">${D.BANDS.map(([id, n]) => html`<button key=${id} type="button" aria-pressed=${band === id} onClick=${() => up(s => { s.ctx.band = id; })} className=${cx('chip', band === id && 'chip-on')}>${n}</button>`)}</div>
      <div className="flex gap-2 overflow-x-auto no-bar mb-5 -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Subjects">${subs.map(x => html`<button key=${x} type="button" aria-pressed=${sub === x} onClick=${() => setSub(x)} className=${cx('chip', sub === x && 'chip-on')}>${x}</button>`)}</div>
      ${list.length ? html`<div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">${list.map(s => html`<button key=${s.id} type="button" onClick=${() => go('soloSelect', { soloSetId: s.id, soloHw: null })} className="card overflow-hidden text-left lift focus-ring">
        <div className="aspect-[320/170] border-b-[3px] border-ink"><${QI.Cover} set=${s} /></div>
        <div className="p-3 sm:p-4"><div className="font-display font-bold text-ink leading-snug line-clamp-2">${s.title}</div><div className="text-sm text-slate-600 font-semibold mt-1">${D.gradeText(s) ? D.gradeText(s) + ', ' : ''}${s.questions.length} questions</div></div></button>`)}</div>` : html`<${QI.Empty} title="No sets match">Try another word, subject or grade.</${QI.Empty}>`}
    </${QI.StudentShell}>`;
  };

  /* ---------- profile: your character, level, stats and trophies ---------- */
  QI.Profile = function Profile() {
    const [allB, setAllB] = useState(false);
    const { S, go } = QI.useApp();
    const me = S.me, lvl = levelOf(me.xp), into = me.xp % 100, st = QI.achStats(me), got = QI.earned(me);
    const rows = [['Target', 'Right answers', me.stats.right, '#178A4C'], ['Gamepad2', 'Games played', me.stats.games, '#18808A'], ['Trophy', 'Games won', me.stats.wins, '#C98A00'], ['Flame', 'Best streak', me.stats.best, '#D9542B'], ['RefreshCw', 'Mistakes fixed', me.stats.fixed || 0, '#18808A'], ['CalendarDays', 'Days in a row', QI.streak(me), '#18808A'], ['Smile', 'Visitors helped', me.visits || 0, '#18808A'], ['Package', 'Characters', `${QI.unique(me)} of ${Object.keys(D.BLOOKS).length}`, '#2A74B0'], ['Gift', 'Packs opened', me.stats.packs, '#18808A']];
    return html`<${QI.StudentShell}>
      <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)] items-start">
        <section className="card overflow-hidden text-center">
          <div className="h-36 overflow-hidden relative border-b-[3px] border-ink"><${QI.Svg} svg=${QI.myScene(me, { name: null, blooks: [] }).svg} className="absolute inset-x-0 -top-10 w-full aspect-[400/270]" /></div>
          <div className="px-6 pb-6 -mt-20 relative z-10">
            <button type="button" onClick=${() => go('blooks')} className="w-40 h-40 mx-auto rounded-3xl bg-white border-2 border-slate-200 p-3 block focus-ring lift" aria-label="Change your character"><${QI.Blook} id=${me.blook} className="w-full h-full" /></button>
            <h1 className="font-display font-bold text-3xl text-ink mt-3 break-words">${me.name}</h1>
            <div className="mt-4 text-left"><div className="flex items-baseline justify-between"><span className="font-display font-bold text-xl text-ink">Level ${lvl}</span><span className="font-bold text-slate-600 text-sm">${into} of 100 XP</span></div><div className="mt-1.5"><${QI.Bar} pct=${into} color="#18808A" h="h-5" label="XP to the next level" /></div>
              <p className="text-sm text-slate-600 font-semibold mt-2">Every right answer is 10 XP. Right answers also make your island bigger.</p></div>
            <div className="grid gap-2 mt-5"><${QI.Btn} kind="purple" icon="Package" onClick=${() => go('blooks')}>Change character</${QI.Btn}><${QI.Btn} kind="white" icon="TreePalm" onClick=${() => go('island')}>My Island</${QI.Btn}></div>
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
    const owned = guest ? Object.keys(D.BLOOKS).filter(k => ['common', 'uncommon'].includes(D.BLOOKS[k].rarity)) : Object.keys(S.me.owned).filter(k => S.me.owned[k] > 0);
    const [pickB, setPickB] = useState(back && owned.includes(back.b) ? back.b : owned.includes(S.me.blook) ? S.me.blook : owned[0]);
    const [why, setWhy] = useState(null);
    const enter = () => { up(s => { s.ctx.joinStep = 'wait'; s.ctx.game = { setId: 'live', mode: QI.Net.mode, solo: false, live: true, code, back: guest ? 'home' : 'play' }; }); go('game'); };
    const N = QI.useNet(ev => { if (ev.t === 'go') { sfx('win'); enter(); } if (ev.t === 'no') setWhy(ev.why); if (ev.t === 'hostgone') setWhy('none'); });
    const look = async () => { setWhy(null); const w = await QI.Net.find(code); if (w) setWhy(w); else if (back) { QI.Net.hello(back.n, back.b); up(s => { s.ctx.joinStep = 'wait'; }); } else if (step === 'wait') up(s => { s.ctx.joinStep = 'name'; }); };
    useEffect(() => { if (N.role !== 'player' || N.code !== code || N.state === 'over') look(); }, []);
    const quit = () => { QI.Net.close(); try { sessionStorage.removeItem('class-island-guest'); } catch (e) { } if (guest) up(s => { s.auth = null; s.route = 'home'; }); else go('play'); };
    const next = e => { e && e.preventDefault(); const n = name.trim(); if (n.length < 2) { sfx('bad'); toast('Type a nickname with at least 2 letters.', 'bad'); return; } if (QI.Net.rude(n)) { sfx('bad'); toast('Pick a different nickname, please.', 'bad'); return; } up(s => { s.ctx.joinName = n; s.ctx.joinStep = 'blook'; }); };
    const ready = () => { sfx('join'); QI.Net.hello(S.ctx.joinName || name || QI.funName(), pickB); up(s => { if (!guest) s.me.blook = pickB; s.ctx.joinStep = 'wait'; }); };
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
      <div className="w-full max-w-xl text-center grid gap-6 py-16">
        <p className="text-xl text-white">Game ID ${nice}${N.info && N.info.title ? `, ${N.info.title}` : ''}</p>
        ${step === 'name' && html`<form onSubmit=${next} className="grid gap-5"><h1 className="font-display font-bold text-4xl sm:text-5xl">What's your nickname?</h1>
          <div className="flex gap-2 p-2 bg-white rounded-3xl shadow-lift"><label className="sr-only" htmlFor="nick">Nickname</label><input id="nick" autoFocus maxLength="16" autoComplete="off" value=${name} onInput=${e => setName(e.target.value)} placeholder="Nickname" className="w-0 flex-1 min-w-0 h-14 px-5 rounded-2xl bg-slate-50 font-display font-bold text-2xl text-ink outline-none focus:ring-4 focus:ring-brand/20" /><${QI.Btn} kind="yellow" size="lg" type="submit" icon="ArrowRight">Go</${QI.Btn}></div>
          <button type="button" onClick=${() => setName(QI.funName())} className="mx-auto h-11 px-4 rounded-2xl bg-white/15 hover:bg-white/25 font-bold flex items-center gap-2 focus-ring"><${QI.Icon} n="Dices" size=${18} />Give me a random name</button><p className="text-white text-lg">Use a nickname, not your full name. Everyone in the game can see it.</p></form>`}
        ${step === 'blook' && html`<div className="grid gap-5"><h1 className="font-display font-bold text-4xl">Pick your character</h1>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto p-1">${owned.map(id => html`<button key=${id} type="button" onClick=${() => { sfx('pop'); setPickB(id); }} aria-pressed=${pickB === id} className=${cx('rounded-2xl p-2 bg-white/10 hover:bg-white/20 focus-ring transition', pickB === id && '!bg-white ring-4 ring-sun')}><${QI.Blook} id=${id} className="w-full aspect-square" /><span className=${cx('block text-sm font-bold truncate', pickB === id ? 'text-ink' : '')}>${D.BLOOKS[id].n}</span></button>`)}</div>
          <${QI.Btn} kind="yellow" size="xl" icon="Check" onClick=${ready} className="mx-auto">I'm ready</${QI.Btn}></div>`}
        ${step === 'wait' && html`<div className="grid gap-4 justify-items-center"><${QI.Float} blook=${(N.me && N.me.b) || pickB} className="w-56" /><h1 className="ink-text letter text-5xl sm:text-6xl leading-none">You\u2019re in, ${(N.me && N.me.n) || name}!</h1><p className="text-2xl text-white dots">${N.state === 'lost' ? 'Lost the connection. Trying again' : N.state === 'in' ? 'Waiting for your teacher' : 'Joining'}</p>${N.info && html`<div className="card p-4 sm:p-6 mt-2 text-ink w-full max-w-xl"><h2 className="letter text-3xl mb-3">How to play ${QI.modeOf(N.info.mode).n}</h2><${QI.HowList} mode=${N.info.mode} live /></div>`}</div>`}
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
  function Opening({ pack, onClose }) {
    const { S, up, sfx, toast } = QI.useApp();
    const deco = !!pack.deco, bag = deco ? 'deco' : 'owned', info = id => deco ? D.DECOR[id] : D.BLOOKS[id];
    const [phase, setPhase] = useState('shake');
    const [got, setGot] = useState(null);
    const [wasNew, setWasNew] = useState(false);
    const [shake, setShake] = useState(1300);
    const open = () => {
      if (S.me.tokens < pack.price) { sfx('bad'); toast('Not enough coins yet. Play a game to earn more!', 'bad'); return; }
      const id = rollPack(pack), isNew = !(S.me[bag][id] > 0) && !(deco && S.me.island.items.some(x => x.id === id));
      setGot(id); setWasNew(isNew); setPhase('shake'); sfx('open');
      up(s => QI.withTrophies(s, () => { s.me.tokens -= pack.price; s.me[bag][id] = (s.me[bag][id] || 0) + 1; s.me.stats.packs++; }, toast));
      // Rarer characters take longer to come out, like Blooket's packs.
      const r0 = info(id).rarity, dur = QI.calm ? 300 : ({ common: 1100, uncommon: 1300, rare: 1700, epic: 2200, legendary: 2800, chroma: 3200 })[r0] || 1300;
      setShake(dur);
      if (dur > 1500) { const ts = []; for (let t = 400; t < dur; t += 380) ts.push(setTimeout(() => sfx('tick'), t)); }
      setTimeout(() => setPhase('burst'), dur);
      setTimeout(() => { setPhase('reveal'); sfx(['legendary', 'chroma'].includes(r0) ? 'fanfare' : r0 === 'epic' ? 'win' : 'coin'); }, dur + 350);
    };
    useEffect(() => { open(); }, []);
    const b = got && info(got), r = b && D.RARITY[b.rarity];
    return html`<div className="fixed inset-0 z-[75] grid place-items-center p-4 fade-in overflow-hidden bg-[#18808A]" role="dialog" aria-modal="true" aria-label=${'Opening the ' + pack.n}>
      <span className="burst-rays" style=${{ '--rc': phase === 'reveal' && r ? (r.color === '#0F5F69' || r.color === '#2C9FA9' ? '#2C9FA9' : r.color) : '#1F8E98' }} aria-hidden="true"></span>
      ${phase !== 'reveal' && html`<div className=${cx('w-56 sm:w-64', phase === 'shake' ? 'pack-shake' : 'pack-burst')} style=${{ animationDuration: phase === 'shake' ? shake + 'ms' : undefined }}><${QI.Svg} svg=${A.pack(pack)} className="w-full aspect-[120/152]" /></div>`}
      ${phase === 'reveal' && b && html`<div className="relative grid justify-items-center gap-4 text-center text-white">
        ${['legendary', 'chroma', 'epic'].includes(b.rarity) && html`<${QI.Confetti} n=${80} />`}
        <div className=${cx('relative w-64 sm:w-72 inked !border-[5px] px-6 pt-2 pb-8 bg-white reveal-pop')}>
          ${wasNew && html`<span className="absolute -top-3 -right-3 h-9 px-3 rounded-xl border-[3px] border-ink bg-sun text-ink text-xl grid place-items-center rotate-6">New!</span>`}
          ${deco ? html`<${QI.Svg} svg=${A.itemSvg(got)} className="relative w-full aspect-square" />` : html`<${QI.Blook} id=${got} className="relative w-full aspect-square" />`}
        </div>
        <span className="h-10 px-4 rounded-xl border-[3px] border-ink text-xl grid place-items-center bg-white" style=${{ color: r.ink }}>${r.n}</span>
        <h2 className="letter text-6xl leading-none">${b.n}</h2>
        <p className="text-white text-lg">${deco ? 'Place it from My Island, or give it to a class island.' : wasNew ? 'Added to your characters.' : `You now have ${S.me.owned[got]}. Extra ones can be sold for ${r.sell} coins each.`}</p>
        <div className="flex gap-3 flex-wrap justify-center"><${QI.Btn} kind="yellow" size="lg" icon="Gift" disabled=${S.me.tokens < pack.price} onClick=${open}>Open another (${pack.price})</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${onClose}>Done</${QI.Btn}></div>
      </div>`}
    </div>`;
  }
  QI.Market = function Market() {
    const { S, up, sfx, toast } = QI.useApp();
    const [sel, setSel] = useState(null);
    const [opening, setOpening] = useState(null);
    const p = sel && D.PACKS.concat(D.DPACKS).find(x => x.id === sel), info = id => p.deco ? D.DECOR[id] : D.BLOOKS[id], has = (pk, id) => pk.deco ? S.me.deco[id] > 0 || S.me.island.items.some(x => x.id === id) : S.me.owned[id] > 0;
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
            <div className="grid grid-cols-4 gap-2">${p.items.map(([id, r]) => html`<div key=${id} className="rounded-xl bg-slate-50 p-1.5 text-center" style=${{ boxShadow: `inset 0 -3px 0 ${D.RARITY[r].color}` }} title=${info(id).n}>${p.deco ? html`<${QI.Svg} svg=${A.itemSvg(id)} className=${cx('w-full aspect-square', !has(p, id) && 'grayscale opacity-40')} label=${info(id).n} />` : S.me.owned[id] > 0 ? html`<${QI.Blook} id=${id} className="w-full aspect-square" label=${D.BLOOKS[id].n} />` : html`<${QI.Svg} svg=${A.silhouette(id)} className="w-full aspect-square" label="Not found yet" />`}</div>`)}</div>
            <h3 className="font-display font-bold text-ink mt-4 mb-2">Chances</h3>
            <ul className="grid gap-1">${odds(p).map(o => html`<li key=${o.r} className="flex items-center gap-2 text-sm font-bold"><span className="w-3 h-3 rounded-full" style=${{ background: D.RARITY[o.r].color }}></span><span className="flex-1 text-ink">${D.RARITY[o.r].n}</span><span className="text-slate-600 tabular-nums">${o.pct < 1 ? o.pct.toFixed(1) : Math.round(o.pct)}%</span></li>`)}</ul>
          </div></div>`}
      </${QI.Modal}>
      ${opening && ReactDOM.createPortal(html`<${Opening} pack=${D.PACKS.concat(D.DPACKS).find(x => x.id === opening)} onClose=${() => setOpening(null)} />`, document.body)}
    </${QI.StudentShell}>`;
  };

  /* ---------- collection ---------- */
  QI.Blooks = function Blooks() {
    const { S, up, sfx, toast } = QI.useApp();
    const [sel, setSel] = useState(null);
    const total = Object.keys(D.BLOOKS).length, have = QI.unique(S.me);
    const b = sel && D.BLOOKS[sel], r = b && D.RARITY[b.rarity], count = sel ? (S.me.owned[sel] || 0) : 0;
    const onIsle = sel && S.me.show.includes(sel);
    const extras = Object.values(S.me.owned).reduce((a, n) => a + Math.max(0, n - 1), 0);
    const extraValue = Object.entries(S.me.owned).reduce((a, [k, n]) => a + Math.max(0, n - 1) * (D.BLOOKS[k] ? D.RARITY[D.BLOOKS[k].rarity].sell : 0), 0);
    const sellExtras = () => { sfx('coin'); up(s => { Object.keys(s.me.owned).forEach(k => { if (s.me.owned[k] > 1) s.me.owned[k] = 1; }); s.me.tokens += extraValue; }); toast(`Sold ${extras} extra ${extras === 1 ? 'character' : 'characters'} for ${extraValue} coins.`, 'good'); };
    return html`<${QI.StudentShell}>
      <${QI.PlaceTop} place="blooks" title="Characters" /><div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><p className="text-xl">${have} of ${total} found. Open packs in the Market to find more.</p></div>
        <div className="flex flex-wrap items-center gap-3"><div className="w-48 sm:w-64"><div className="flex justify-between text-sm font-bold text-slate-600 mb-1"><span>Collection</span><span className="tabular-nums">${Math.round(have / total * 100)}%</span></div><${QI.Bar} pct=${have / total * 100} color="#F2B632" h="h-4" label="Collection" /></div>${extras > 0 && html`<${QI.Btn} kind="yellow" icon="Coins" onClick=${sellExtras}>Sell ${extras} ${extras === 1 ? 'extra' : 'extras'} for ${extraValue}</${QI.Btn}>`}</div></div>
      <div className="grid gap-8 stagger">${D.PACKS.map(pk => { const got = pk.items.filter(([id]) => S.me.owned[id] > 0).length; return html`<section key=${pk.id} className="inked light p-3 sm:p-5" style=${{ background: `color-mix(in srgb, ${pk.color} 34%, #fff)` }}>
        <h2 className="letter text-[28px] sm:text-[34px] leading-none text-ink mb-3 flex items-center justify-between gap-3"><span>${pk.n}${pk.gear && html`<span className="block text-lg sm:text-xl font-normal mt-1">${pk.gear}</span>`}</span><span className="text-xl sm:text-2xl flex items-center gap-1.5">${got === pk.items.length ? html`<${QI.Pic} n="cup" size=${30} />All found` : `${got} of ${pk.items.length}`}</span></h2>
        <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-4 xl:grid-cols-8">${pk.items.map(([id, rr]) => { const n = S.me.owned[id] || 0, rc = D.RARITY[rr].color; return n > 0 ? html`<button key=${id} type="button" onClick=${() => { sfx('pop'); setSel(id); }} className=${cx('group card p-2 relative text-center hover:-translate-y-1 active:scale-95 transition focus-ring', S.me.blook === id && 'ring-4 ring-brand', rr === 'chroma' && 'chroma-ring')} style=${{ boxShadow: `inset 0 -5px 0 ${rc}` }}>
            ${n > 1 && html`<span className="absolute right-1.5 top-1.5 min-w-6 h-6 px-1.5 rounded-full bg-ink text-white text-xs font-bold grid place-items-center">x${n}</span>`}
            <span className="block qi-hop"><${QI.Blook} id=${id} className="w-full aspect-square" /></span><span className="block text-sm font-bold text-ink truncate">${D.BLOOKS[id].n}</span><span className="block text-[15px] leading-tight pb-1" style=${{ color: `color-mix(in srgb, ${D.RARITY[rr].ink} 55%, #17202C)` }}>${D.RARITY[rr].n}</span></button>`
          : html`<div key=${id} className="rounded-2xl p-2 text-center" style=${{ background: `color-mix(in srgb, ${pk.color} 24%, #fff)`, '--sil': `color-mix(in srgb, ${pk.color} 58%, #6B6F86)` }} title="Not found yet"><${QI.Svg} svg=${A.silhouette(id)} className="w-full aspect-square silh" /><span className="block text-sm font-bold text-ink">???</span><span className="block text-[15px] leading-tight pb-1" style=${{ color: `color-mix(in srgb, ${D.RARITY[rr].ink} 55%, #17202C)` }}>${D.RARITY[rr].n}</span></div>`; })}</div>
      </section>`; })}</div>
      <${QI.Modal} open=${!!b} onClose=${() => setSel(null)} title=${b ? b.n : ''}>
        ${b && html`<div className="grid gap-4 justify-items-center text-center">
          <div className=${cx('w-56 rounded-[2rem] p-4 bg-slate-50', b.rarity === 'chroma' && 'chroma-ring')} style=${{ boxShadow: `0 0 0 5px ${r.color}` }}><${QI.Blook} id=${sel} className="w-full aspect-square bounce-slow" /></div>
          <div className="flex gap-2 flex-wrap justify-center"><span className="h-8 px-3 rounded-full font-bold text-white grid place-items-center" style=${{ background: r.color }}>${r.n}</span><${QI.Pill} color="#64748B">${D.PACKS.find(x => x.id === b.pack).n}</${QI.Pill}><${QI.Pill} color="#18808A">You have ${count}</${QI.Pill}></div>
          <div className="grid sm:grid-cols-3 gap-2 w-full">
            <${QI.Btn} kind=${S.me.blook === sel ? 'white' : 'purple'} className="!px-3" disabled=${S.me.blook === sel} onClick=${() => { up(s => { s.me.blook = sel; }); toast(`${b.n} is your character now.`, 'good'); }}>${S.me.blook === sel ? 'Your character' : 'Use this one'}</${QI.Btn}>
            <${QI.Btn} kind="teal" icon="TreePalm" onClick=${() => { up(s => { if (onIsle) s.me.show = s.me.show.filter(x => x !== sel); else { s.me.show = [sel].concat(s.me.show.filter(x => x !== sel)).slice(0, 2); } }); toast(onIsle ? 'Taken off your island.' : `${b.n} is visiting your island.`); }}>${onIsle ? 'Off my island' : 'On my island'}</${QI.Btn}>
            <${QI.Btn} kind="white" icon="Coins" disabled=${count <= 1 && S.me.blook === sel} onClick=${() => { sfx('coin'); up(s => { s.me.owned[sel]--; s.me.tokens += r.sell; if (!s.me.owned[sel]) { s.me.show = s.me.show.filter(x => x !== sel); } }); toast(`Sold for ${r.sell} coins.`); if (count <= 1) setSel(null); }}>Sell for ${r.sell}</${QI.Btn}>
          </div>
          ${count <= 1 && S.me.blook === sel && html`<p className="text-sm text-slate-600">You can't sell your last one while it's your character.</p>`}
        </div>`}
      </${QI.Modal}>
    </${QI.StudentShell}>`;
  };

  /* ---------- island ---------- */
  /* island themes, bought once with coins and switched for free */
  QI.ThemeShop = function ThemeShop({ wide }) {
    const { S, up, sfx, toast } = QI.useApp();
    const me = S.me;
    const pick = t => {
      const own = me.themes.includes(t.id); if (me.theme === t.id) return;
      if (!own && me.tokens < t.price) { sfx('bad'); toast(`You need ${t.price - me.tokens} more coins.`, 'bad'); return; }
      sfx(own ? 'pop' : 'fanfare'); up(s => { if (!own) { s.me.tokens -= t.price; s.me.themes.push(t.id); } s.me.theme = t.id; }); toast(own ? `${t.n} theme on.` : `Your island is ${t.n} now!`, 'good');
    };
    return html`<div className=${cx('grid gap-3', wide ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2')}>${D.ISLES.map(t => { const own = me.themes.includes(t.id), on = me.theme === t.id; return html`<button key=${t.id} type="button" aria-pressed=${on} onClick=${() => pick(t)} className=${cx('rounded-2xl overflow-hidden border-[3px] bg-white text-left focus-ring', on ? 'border-brand' : 'border-slate-200 hover:border-slate-300')}><${QI.Svg} svg=${A.miniIsland({ n: me.name, xp: Math.max(me.xp, 1100), theme: t.id, blook: me.blook, items: [] })} className="w-full aspect-[120/84]" /><span className="px-3 py-2 flex flex-wrap items-center justify-between gap-x-2 font-display font-bold text-ink">${t.n}<span className="text-sm flex items-center gap-1">${on ? html`<span className="text-brand">On</span>` : own ? html`<span className="text-leaf">Yours</span>` : html`<span className="text-[#D99A00]"><${QI.Icon} n="Coins" size=${16} /></span>${t.price}`}</span></span></button>`; })}</div>`;
  };
  QI.MyIsland = function MyIsland() {
    const { S, up, go, sfx, toast } = QI.useApp();
    const me = S.me, lvl = levelOf(me.xp), tier = A.tierOf(lvl), slots = 4 + tier * 2, size = QI.sizeOf(me.xp);
    const [tab, setTab] = useState('build');
    const [deco, setDeco] = useState(false);
    const [selIdx, setSelIdx] = useState(null), [drop, setDrop] = useState(-1);
    const [works, setWorks] = useState(null);
    // buildings go up behind a scaffold; decorations are simply put down
    const isNew = (i, build) => { if (build && !QI.calm) { const it = me.island.items[i], k = Date.now(); setTimeout(() => { const sc = QI.myScene(up2.current), t = up2.current.island.items[i]; if (!t) return; const [u, v] = t.pos || (t.id === 'boat' ? [1.6, 0.9] : A.SLOTS[i % A.SLOTS.length]); setWorks({ k, i, at: sc.at(u, v) }); [150, 430, 710].forEach(ms => setTimeout(() => sfx('tick'), ms)); setTimeout(() => { setWorks(null); sfx('win'); }, 1250); }, 30); return; } setDrop(i); setTimeout(() => setDrop(-1), 900); };
    const up2 = useRef(me); up2.current = me;
    const box = useRef(null), drag = useRef(null), home = useRef(null);
    const part = QI.partOfDay(S), weather = QI.weatherOf(S), crew = useMemo(() => [me.blook].concat(me.show.filter(x => x !== me.blook && me.owned[x] > 0)).slice(0, 4), [me.blook, me.show, me.owned]);
    const scene = useMemo(() => QI.myScene(me, { deco, drop, hide: works ? works.i : -1, ...(deco ? {} : { blooks: [] }) }), [works, drop, me.island, me.blook, me.show, me.theme, tier, deco]);
    const mine = QI.myClasses(S), [far, setFar] = useState(!!S.ctx.far && mine.length > 0), mates = far ? QI.classList(S) : [], myAt = mates.findIndex(x => x.me);
    useEffect(() => { if (S.ctx.far) { up(s => { s.ctx.far = false; if (mine.length && !s.me.classes.includes(s.cls.id)) QI.homeClass(s); }); if (!mine.length) QI._joinClass(); } }, []);
    const zoomOut = id => { if (!mine.length) { QI._joinClass(); return; } setDeco(false); setSelIdx(null); up(s => { if (id) QI.setClass(s, id); else if (!s.me.classes.includes(s.cls.id)) QI.homeClass(s); }); setFar(true); };
    const toUV = (x, y) => { const { cx: ccx, cy, rx, ry } = scene.geo; let u = (x - ccx) / (rx * 0.62), v = (y - (cy - ry * 0.12)) / (ry * 0.56); const d = Math.hypot(u, v * 0.9), wet = drag.current && (me.island.items[drag.current.i] || {}).id === 'boat'; if (d > 1.05 && !wet) { u *= 1.05 / d; v *= 1.05 / d; } return [+u.toFixed(3), +v.toFixed(3)]; };
    const svgPt = e => { const sv = box.current.querySelector('svg'), p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };
    const down = e => { const t = e.target.closest('[data-drag]'); if (!t || !deco) return; e.preventDefault(); setSelIdx(+t.dataset.drag); drag.current = { el: t, i: +t.dataset.drag, w: +t.getAttribute('width'), h: +t.getAttribute('height') }; t.setPointerCapture && t.setPointerCapture(e.pointerId); };
    const move = e => { const d = drag.current; if (!d) return; const p = svgPt(e); const big = d.h / d.w > 1.5; d.el.setAttribute('x', (p.x - d.w / 2).toFixed(1)); d.el.setAttribute('y', (p.y - (big ? d.w * 90 / 60 : d.w * 52 / 40)).toFixed(1)); d.uv = toUV(p.x, p.y); };
    const upEv = () => { const d = drag.current; drag.current = null; if (d && d.uv) up(s => { s.me.island.items[d.i].pos = d.uv; }); };
    const key = e => { const t = e.target.closest('[data-drag]'); if (!t || !deco || !e.key.startsWith('Arrow')) return; e.preventDefault(); const i = +t.dataset.drag; setSelIdx(i); const it = me.island.items[i], [u, v] = it.pos || A.SLOTS[i % A.SLOTS.length]; const du = e.key === 'ArrowLeft' ? -0.08 : e.key === 'ArrowRight' ? 0.08 : 0, dv = e.key === 'ArrowUp' ? -0.08 : e.key === 'ArrowDown' ? 0.08 : 0; up(s => { s.me.island.items[i].pos = [u + du, v + dv]; }); setTimeout(() => { const el = box.current.querySelector(`[data-drag="${i}"]`); el && el.focus(); }, 30); };
    const full = () => { if (me.island.items.length < slots) return false; sfx('bad'); toast(size.next ? `No room left. It grows after ${size.left} more right answers, or put something away.` : 'No room left. Put something away first.', 'bad'); return true; };
    const buy = it => {
      if (it.lv > lvl) { sfx('bad'); toast(`${it.n} opens at level ${it.lv}.`, 'bad'); return; }
      if (full()) return;
      if (!QI.canPay(me, it.mats)) { sfx('bad'); toast('Not enough materials yet. Right answers give you more.', 'bad'); return; }
      sfx('coin'); up(s => QI.withTrophies(s, () => { Object.keys(it.mats).forEach(k => { s.me.mats[k] -= it.mats[k]; }); s.me.island.items.push({ id: it.id }); }, toast)); isNew(me.island.items.length, true); toast(`${it.n} built! Use Move things to put it where you like.`);
    };
    const place = id => { if (full()) return; sfx('pop'); up(s => QI.withTrophies(s, () => { s.me.deco[id]--; s.me.island.items.push({ id }); }, toast)); isNew(me.island.items.length); };
    const upgrade = i => { const id = me.island.items[i].id, to = D.thing(QI.UPS[id]), cost = QI.upCost(id); if (to.lv > lvl) { sfx('bad'); toast(`${to.n} opens at level ${to.lv}.`, 'bad'); return; } if (!QI.canPay(me, cost)) { sfx('bad'); toast('Not enough materials yet. Right answers give you more.', 'bad'); return; } sfx('fanfare'); up(s => { Object.keys(cost).forEach(k => { s.me.mats[k] -= cost[k]; }); s.me.island.items[i].id = to.id; }); isNew(i, true); toast(`Your ${D.thing(id).n.toLowerCase()} is a ${to.n.toLowerCase()} now!`, 'good'); };
    const ups = me.island.items.map((it, i) => ({ i, id: it.id, to: QI.UPS[it.id] })).filter((x, k, a) => x.to && a.findIndex(y => y.id === x.id) === k);
    const remove = () => {
      if (selIdx == null) return; const it = me.island.items[selIdx], dec = D.DECOR[it.id], cost = (D.thing(it.id).mats) || {};
      up(s => { s.me.island.items.splice(selIdx, 1); if (dec) s.me.deco[it.id] = (s.me.deco[it.id] || 0) + 1; else Object.keys(cost).forEach(k => { s.me.mats[k] += Math.floor(cost[k] / 2); }); });
      setSelIdx(null); toast(dec ? 'Back in your decorations.' : 'Taken down. You got half the materials back.');
    };
    const mineDeco = Object.keys(me.deco || {}).filter(k => me.deco[k] > 0);
    return html`<${QI.StudentShell}>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] items-start">
        <section className="grid grid-cols-1 gap-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h1 className="letter text-[40px] sm:text-[52px] leading-none text-ink truncate">${far ? S.cls.name : me.island.name || 'My Island'}</h1><p className="text-lg text-slate-600 mt-1">${far ? `${mates.length} islands. Tap one to visit.` : `${size.name}, ${me.island.items.length} of ${slots} spots used`}</p></div>
            <div className="flex gap-2 flex-wrap">${far ? html`<${QI.Btn} kind="yellow" icon="ZoomIn" onClick=${() => home.current && home.current()}>Back to my island</${QI.Btn}>` : html`<${QI.Btn} kind=${deco ? 'purple' : 'white'} icon="Move" aria-pressed=${deco} onClick=${() => { setDeco(d => !d); setSelIdx(null); }}>${deco ? 'Done moving' : 'Move things'}</${QI.Btn}>${deco && html`<${QI.Btn} kind="coral" icon="Trash2" disabled=${selIdx == null} onClick=${remove}>Put away</${QI.Btn}>`}`}</div></div>
          <div className="inked-frame max-sm:-mx-4 max-sm:!rounded-none max-sm:!border-x-0">
          ${far && myAt >= 0 ? html`<${QI.IslandWorld} key=${S.cls.id} list=${mates} cls=${S.cls} from=${myAt} onHome=${() => setFar(false)} homeRef=${home} />` : html`<div ref=${box} onPointerDown=${down} onPointerMove=${move} onPointerUp=${upEv} onKeyDown=${key} className=${cx('overflow-hidden relative rounded-2xl', deco && 'touch-none')} style=${{ background: A.THEMES[me.theme || 'tropical'].sea[1] }}>
            ${deco ? html`<${QI.Svg} svg=${scene.svg} className="w-full aspect-[400/270]" />` : html`<${QI.LiveIsland} scene=${scene} crew=${crew} works=${works} part=${part} weather=${weather} items=${me.island.items} />`}
            ${deco && html`<p className="absolute left-3 top-3 px-3 py-2 rounded-xl bg-white border-[3px] border-ink text-ink text-base leading-tight">Drag things around, or tab to one and use the arrow keys.</p>`}
            ${!deco && html`<${QI.Visitor} />`}
            ${!deco && html`<div className="absolute hidden sm:block right-5 bottom-5 z-[62]"><${QI.Btn} kind="yellow" size="lg" icon="ZoomOut" onClick=${() => zoomOut()}>${mine.length ? 'See class island' : 'Join a class island'}</${QI.Btn}></div>`}
          </div>`}</div>
          ${!far && !deco && html`<${QI.Btn} kind="yellow" size="lg" icon="ZoomOut" className="sm:!hidden w-full" onClick=${() => zoomOut()}>${mine.length ? 'See class island' : 'Join a class island'}</${QI.Btn}>`}
          ${far && html`<div className="flex flex-wrap items-center justify-between gap-3 slide-in"><div className="min-w-0 [&>div]:!mb-0"><${QI.ClassPicker} label="Whose class island" /></div><${QI.Btn} kind="white" icon="Users" onClick=${() => go('class')}>Open class page</${QI.Btn}></div>`}
          <${QI.Today} />
          <div className="card p-5"><div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="font-display font-bold text-xl text-ink">${size.next ? `Next size: ${size.next}` : 'Biggest size reached'}</h2><span className="font-bold text-slate-600">${size.next ? `${size.left} right answers to go` : ''}</span></div><div className="mt-2"><${QI.Bar} pct=${size.pct} color="#18808A" h="h-5" label="Progress to the next island size" /></div>
            <ol tabIndex="0" aria-label="Island sizes" className="mt-3 flex gap-1.5 overflow-x-auto no-bar focus-ring rounded">${A.SIZES.map(([l, n], k) => html`<li key=${n} className=${cx('flex-1 min-w-[68px] rounded-lg px-1 py-1.5 text-center text-sm font-bold', k === size.i ? 'bg-sun text-ink' : k < size.i ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600')} aria-current=${k === size.i ? 'step' : undefined}>${n}</li>`)}</ol></div>
          <div className="card p-5 grid sm:grid-cols-[1fr_auto] gap-4 items-end">
            <label className="field" htmlFor="iname">Island name<input id="iname" maxLength="20" value=${me.island.name} placeholder=${me.name + '\u2019s island'} onInput=${e => up(s => { s.me.island.name = e.target.value; })} /></label>
            <div className="flex items-center gap-3"><span className="text-sm font-bold text-slate-600">Visiting:</span>${me.show.filter(x => me.owned[x] > 0).length ? me.show.filter(x => me.owned[x] > 0).map(id => html`<${QI.Blook} key=${id} id=${id} className="w-10 h-10" />`) : html`<span className="text-sm text-slate-600">Add characters from the Characters tab.</span>`}</div>
          </div>
        </section>
        ${QI.buildLock(S) ? html`<aside className="card p-6 text-center grid gap-3 justify-items-center"><${QI.Pic} n="lock" size=${76} /><h2 className="letter text-3xl text-ink leading-none">${QI.buildLock(S).left} more right to build today</h2><div className="w-full"><${QI.Bar} pct=${(1 - QI.buildLock(S).left / QI.buildLock(S).need) * 100} color="#F2B632" h="h-5" label="Right answers today" /></div><p className="text-slate-600 text-lg">${QI.buildLock(S).c.teacher} opens building after ${QI.buildLock(S).need} right answers a day. You can still move things and visit classmates.</p><${QI.Btn} kind="yellow" size="lg" onClick=${() => go('practice')}>Practice now</${QI.Btn}></aside>` : html`<aside className="card p-5">
          <div className="tabs !grid grid-cols-4 mb-4" role="group" aria-label="Island shop">${[['build', 'Build'], ['deco', 'Things'], ['look', 'Look'], ['theme', 'Theme']].map(([v, n]) => html`<button key=${v} type="button" aria-pressed=${tab === v} onClick=${() => setTab(v)} className="!px-2 focus-ring">${n}</button>`)}</div>
          ${tab === 'build' && html`<div className="rounded-xl bg-slate-100 px-3 py-2 mb-3 flex items-center justify-between gap-2"><span className="font-bold text-slate-600">You have</span><${QI.Mats} m=${me.mats} all size="w-7 h-7" /></div>
          ${ups.length > 0 && html`<h3 className="font-display font-bold text-ink mb-2">Make it bigger</h3><div className="grid gap-2 mb-4">${ups.map(u => { const to = D.thing(u.to), cost = QI.upCost(u.id), lock = to.lv > lvl; return html`<button key=${u.id} type="button" onClick=${() => upgrade(u.i)} aria-label=${`Turn your ${D.thing(u.id).n} into a ${to.n}`} className=${cx('rounded-2xl p-2 flex items-center gap-2 text-left focus-ring border-2 transition active:scale-[.98]', !lock && QI.canPay(me, cost) ? 'bg-white border-slate-300 hover:border-brand' : 'bg-slate-50 border-slate-100')}><${QI.Svg} svg=${A.itemSvg(u.id)} className="w-10 h-12 shrink-0" /><${QI.Icon} n="ArrowRight" size=${18} className="text-slate-600 shrink-0" /><${QI.Svg} svg=${A.itemSvg(u.to)} className="w-11 h-14 shrink-0" /><span className="min-w-0 flex-1"><span className="block font-bold text-ink text-sm">${to.n}</span>${lock ? html`<span className="text-sm font-bold text-slate-600">Level ${to.lv}</span>` : html`<${QI.Mats} m=${cost} have=${me.mats} size="w-5 h-5" />`}</span></button>`; })}</div><h3 className="font-display font-bold text-ink mb-2">Build something new</h3>`}
          <div className="grid grid-cols-3 gap-2">${D.ITEMS.slice().sort((a, b) => (a.lv || 0) - (b.lv || 0)).filter((it, i, l) => !(it.lv > lvl) || l.filter(x => x.lv > lvl).indexOf(it) < 2).map(it => { const lock = it.lv > lvl, ok = !lock && QI.canPay(me, it.mats); return html`<button key=${it.id} type="button" onClick=${() => buy(it)} className=${cx('rounded-xl p-2 text-center focus-ring border-2 transition active:scale-95 flex flex-col items-center justify-end', ok ? 'bg-white border-slate-300 hover:border-brand' : 'bg-slate-50 border-slate-100')}>
            <${QI.Svg} svg=${A.itemSvg(it.id)} className=${cx('w-14 h-14 mx-auto', !ok && 'opacity-60')} /><span className="flex-1 grid place-items-center font-bold text-ink text-base leading-none my-1.5">${it.n}</span>${lock ? html`<span className="text-sm font-bold text-slate-600">Level ${it.lv}</span>` : html`<${QI.Mats} m=${it.mats} have=${me.mats} size="w-5 h-5" />`}</button>`; })}</div>
          <p className="text-sm text-slate-600 font-semibold mt-3">Math and social studies give stone, science gives shells, and reading and languages give wood. You always get a little of each.</p>`}
          ${tab === 'deco' && html`${mineDeco.length ? html`<div className="grid grid-cols-2 gap-2.5">${mineDeco.map(id => html`<button key=${id} type="button" onClick=${() => place(id)} className="rounded-2xl bg-white border-2 border-slate-300 hover:border-brand p-3 text-center focus-ring active:scale-95 transition"><${QI.Svg} svg=${A.itemSvg(id)} className="w-14 h-16 mx-auto" /><span className="block font-bold text-ink text-sm mt-1">${D.thing(id).n}${me.deco[id] > 1 ? ` x${me.deco[id]}` : ''}</span><span className="text-sm font-bold" style=${{ color: D.RARITY[D.DECOR[id].rarity].ink }}>${D.RARITY[D.DECOR[id].rarity].n}</span></button>`)}</div>` : html`<p className="text-slate-600 font-semibold">You don\u2019t have any decorations to place.</p>`}<${QI.Btn} kind="yellow" icon="Store" className="w-full mt-4" onClick=${() => go('market')}>Get decoration packs</${QI.Btn}>`}
          ${tab === 'look' && html`<${QI.LookShop} />`}
          ${tab === 'theme' && html`<${QI.ThemeShop} />`}
        </aside>`}
      </div>
    </${QI.StudentShell}>`;
  };

})();
